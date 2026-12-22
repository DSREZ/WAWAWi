// ИИ: Codex. Проверка готовых страниц в Chrome. Записи №7 и №8 в README.

const { before, after, test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');

const desktop = { width: 1440, height: 840 };
const mobile = { width: 390, height: 844 };
const landscape = { width: 640, height: 390 };
let browser;

before(async () => {
  browser = await chromium.launch({ channel: 'chrome' });
});

after(async () => {
  await browser?.close();
});

function scenario(url, name, check, viewport = desktop) {
  test(url + ' · ' + name, async (t) => {
    const context = await browser.newContext({ viewport, offline: true, reducedMotion: 'reduce' });
    t.after(() => context.close());
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    const base = pathToFileURL(path.join(__dirname, 'index.html'));
    await page.goto(new URL(url, base).href);
    await page.evaluate(() => document.fonts.ready);
    await check(page);
    assert.deepEqual(errors, []);
  });
}

async function checkFocus(target) {
  assert.ok(
    await target.evaluate((node) => document.activeElement === node),
    'Нет фокуса на ' + target
  );
}

async function search(page, query, expected) {
  const field = page.locator('#kitchen .A_search_input');
  await field.fill(query);
  await field.press('Enter');
  await checkFocus(page.locator('#kitchen ' + expected));
}

async function filterRecipes(page) {
  const slider = page.locator('#kitchen .O_slider');
  const card = slider.locator('.O_recipe_card');
  const dishes = page.locator('#recipes .C_dishes a:visible');
  const submit = page.locator('#kitchen form button[type="submit"]');
  const controls = slider.locator(
    '.A_previous:visible, .A_next:visible, .C_slider_dots button:visible'
  );
  const number = async () =>
    (await card.locator('.A_card_number').innerText()).replace(/^№\s*/, '');

  await page.locator('#kitchen input[name="method"][value="cold"] + span').click();
  await submit.click();
  assert.equal(await dishes.count(), 1);
  assert.match(await dishes.getAttribute('href'), /#recipe-tomato$/);
  assert.ok(await slider.isVisible());
  assert.equal(await number(), '06', 'Для «Без плиты» нужен рецепт № 06');
  assert.equal(await controls.count(), 0, 'У единственного рецепта видны стрелки или точки');
  await card.press('ArrowLeft');
  assert.equal(await number(), '06', 'ArrowLeft перелистывает единственный рецепт');

  await page.locator('#kitchen [data-product="cheese"]').click();
  await submit.click();
  assert.equal(await dishes.count(), 0);
  assert.ok(await page.locator('#recipes .M_no_recipes').isVisible());
  assert.ok(await slider.isHidden(), 'Слайдер остался видимым при пустом результате');

  await page.locator('#recipes .reset_filters').click();
  assert.ok(await slider.isVisible(), 'После сброса слайдер не появился');
  assert.equal(await dishes.count(), 3);
  assert.equal(await controls.count(), 5, 'После сброса нужны две стрелки и три точки');
  const restored = [await number()];
  for (let i = 0; i < 2; i++) {
    await card.press('ArrowLeft');
    restored.push(await number());
  }
  assert.deepEqual(restored.sort(), ['01', '02', '06'], 'Сброс не восстановил набор рецептов');
}

async function navigate(page) {
  await page.locator('header nav a[href="#recipes"]').press('Enter');
  await page.waitForURL(/#recipes$/);
  await page.keyboard.press('Tab');
  await checkFocus(page.locator('#recipes .C_dishes a').first());
  await page.keyboard.press('Enter');
  await page.locator('#detail .A_back_link[href="#kitchen"]').press('Enter');
  await page.waitForURL(/#kitchen$/);
  await page.locator('#kitchen').waitFor();
  await page.keyboard.press('Tab');
  await checkFocus(page.locator('#kitchen .A_search_input'));
}

async function readInstructions(page) {
  await page.evaluate(() =>
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })
  );
  await page
    .locator('#detail')
    .getByRole('button', { name: 'Готовить по шагам', exact: true })
    .click();
  const steps = page.locator(
    '#detail .O_recipe_card[aria-pressed="true"] .M_card_back[aria-hidden="false"] .C_instructions'
  );
  await steps.waitFor();
  const rect = await steps.boundingBox();
  assert.ok((await steps.innerText()).trim(), 'Инструкции пусты');
  assert.ok(
    rect.x >= -1 &&
      rect.y >= -1 &&
      rect.x + rect.width <= landscape.width + 1 &&
      rect.y + rect.height <= landscape.height + 1,
    `Инструкции выходят за границы экрана 640×390 — ${JSON.stringify(rect)}`
  );
}

for (const file of ['index.html', 'ui-kit.html']) {
  scenario(file, 'Без плиты, пустая выдача и сброс', filterRecipes);
  scenario(file, 'Enter при нескольких совпадениях', (page) =>
    search(page, 'то', '[data-product="tomato"]')
  );
  scenario(file, 'Enter без совпадений', (page) => search(page, 'киви', '.M_no_product button'));
}

scenario('index.html', 'Переход к рецептам и обратно с клавиатуры', navigate);
scenario(
  'index.html#recipe-eggs',
  'Шаги приготовления в альбомной ориентации',
  readInstructions,
  landscape
);

scenario(
  'index.html',
  'Коллекция после перезагрузки',
  async (page) => {
    const toast = page.locator('#recipes [data-save="toast"]');
    await toast.click();
    await page.reload();
    assert.equal(await toast.getAttribute('aria-pressed'), 'true');
    await page.locator('header a[href="#collection"]').click();
    await page.locator('#collection [data-save="toast"]').click();
    await page.reload();
    await page.locator('#collection').waitFor();
    assert.equal(await page.locator('#collection [data-save="toast"]').count(), 0);
  },
  mobile
);

scenario(
  'ui-kit.html',
  'Меню закрывается при переходе к следующей ссылке',
  async (page) => {
    const menu = page.locator('.A_kit_menu');
    await menu.click();
    assert.equal(await menu.getAttribute('aria-expanded'), 'true');
    await page.locator('#kit-nav a').last().press('Tab');
    await checkFocus(page.locator('.A_kit_site'));
    assert.equal(await menu.getAttribute('aria-expanded'), 'false');
  },
  mobile
);

scenario(
  'styleguide.html',
  'Управление галереей помещается на экране',
  async (page) => {
    const link = page.locator('.C_cases a').first();
    await link.click();
    await page.locator('dialog[open]').waitFor();
    for (const selector of ['.A_exit', '.M_pager']) {
      const rect = await page.locator(selector).boundingBox();
      assert.ok(
        rect && rect.y >= 0 && rect.y + rect.height <= page.viewportSize().height,
        selector
      );
    }
    await page.keyboard.press('Escape');
    await checkFocus(link);
  },
  { width: 568, height: 320 }
);

scenario(
  'index.html',
  'Ссылка на приложение и возврат к рецептам',
  async (page) => {
    await page.locator('.A_app_link').click();
    await page.waitForURL('**/404.html?from=app');
    assert.equal(await page.locator('#error-title').textContent(), 'Приложение ещё готовится');
    await page.getByRole('link', { name: 'К рецептам', exact: true }).click();
    await page.waitForURL('**/index.html#recipes');
    assert.equal(await page.locator('#recipes .M_dish').count(), 3);
    await checkFocus(page.locator('#recipes-title'));
  },
  mobile
);

scenario('index.html', 'Неизвестный рецепт открывает 404', async (page) => {
  await page.evaluate(() => {
    location.hash = 'recipe-missing';
  });
  await page.waitForURL('**/404.html');
  assert.equal(await page.locator('#error-title').textContent(), 'Страница не найдена');
  await page.locator('.C_error_actions .A_pick_link').click();
  await page.waitForURL('**/index.html');
  assert.ok(await page.locator('.O_hero').isVisible());
});

scenario(
  '404.html',
  'Изображения и кнопки на низком экране',
  async (page) => {
    await page.evaluate(() => Promise.all(Array.from(document.images, (image) => image.decode())));
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      page.viewportSize().width
    );
    for (const link of await page.locator('.C_error_actions a').all()) {
      const rect = await link.boundingBox();
      assert.ok(rect && rect.y >= 0 && rect.y + rect.height <= page.viewportSize().height);
    }
  },
  { width: 568, height: 320 }
);
