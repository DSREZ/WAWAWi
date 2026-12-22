// ИИ: Codex. Компоненты UI-кита и навигация. Записи №5 и №7 в README.
import './ui-kit.css';
import { recipes, products } from '../recipes/recipesData.js';
import { initSlider } from '../../javascripts/slider.js';
import { initKitchen } from '../../javascripts/kitchen.js';

const find = selector => document.querySelector(selector);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function navigation() {
  const menu = find('.A_kit_menu');
  const nav = find('#kit-nav');
  function toggle(open) {
    menu.setAttribute('aria-expanded', open);
    nav.classList.toggle('is-open', open);
  }
  menu.addEventListener('click', () => toggle(!nav.classList.contains('is-open')));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) toggle(false);
  });
  document.addEventListener('focusin', event => {
    if (!nav.contains(event.target) && !menu.contains(event.target)) toggle(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      toggle(false);
      menu.focus();
    }
  });
  const links = [...nav.querySelectorAll('a')];
  let active;
  function highlight() {
    const current = links.filter(a => find(a.hash).getBoundingClientRect().top <= 148).pop();
    const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
    const link = bottom ? links[links.length - 1] : current;
    if (active === link) return;
    active?.removeAttribute('aria-current');
    link?.setAttribute('aria-current', 'location');
    active = link;
  }
  window.addEventListener('scroll', highlight, { passive: true });
  window.addEventListener('resize', highlight);
  highlight();
}

function cover() {
  for (const link of document.querySelectorAll('.C_kit_fan a')) {
    const recipe = recipes.find(item => link.hash === '#recipe-' + item.id);
    const photo = document.createElement('img');
    photo.src = 'images/' + recipe.id + '.jpg';
    photo.alt = '';
    const name = document.createElement('span');
    name.textContent = recipe.name.replace(' ', '\n');
    const number = document.createElement('small');
    number.textContent = '№ ' + recipe.number;
    const time = document.createElement('b');
    time.className = 'A_time';
    time.textContent = recipe.minutes + ' мин';
    link.append(photo, name, number, time);
  }
}

const colors = [
  ['paper', 'Бумага', 'Фон страницы'],
  ['tofu', 'Тофу', 'Подсказки'],
  ['yellow', 'Желток', 'Выбор продуктов'],
  ['coral', 'Коралл', 'Акценты'],
  ['green', 'Матча', 'Выделение текста'],
  ['ink', 'Нори', 'Текст и кнопки']
];
const states = [
  ['#414D40', 'Кнопка', 'Наведение'],
  ['#F5D594', 'Коллекция', 'Наведение'],
  ['#F6C96F', 'Выбор', 'Наведение'],
  ['#9E432D', 'Ссылка', 'Наведение'],
  ['#975021', 'Обводка', 'Фокус'],
  ['#DCD7CD', 'Разделитель', 'Мобильный']
];
let copyTimer;

async function copyValue(value, label) {
  let copied = false;
  try {
    await navigator.clipboard.writeText(value);
    copied = true;
  } catch {
    // Локальный файл может открыться без доступа к Clipboard API.
    const input = document.createElement('textarea');
    const active = document.activeElement;
    input.className = 'visually_hidden';
    input.value = value;
    document.body.append(input);
    input.select();
    try {
      copied = document.execCommand('copy');
    } catch {
      copied = false;
    }
    input.remove();
    active?.focus({ preventScroll: true });
  }
  const note = find('#copy-status');
  note.textContent = copied ? label : 'Выдели и скопируй текст вручную';
  note.classList.add('visible');
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => note.classList.remove('visible'), 1800);
}

function palette(container, list) {
  const css = getComputedStyle(document.documentElement);
  list.forEach(([key, name, usage]) => {
    const hex = key.startsWith('#')
      ? key
      : css
          .getPropertyValue('--' + key)
          .trim()
          .toUpperCase();
    const button = document.createElement('button');
    button.className = 'A_swatch';
    button.setAttribute('aria-label', name + '. ' + usage + '. Скопировать ' + hex);
    button.style.setProperty('--swatch', hex);
    button.innerHTML = '<span></span><strong></strong><code></code><small></small>';
    button.querySelector('strong').textContent = name;
    button.querySelector('code').textContent = hex;
    button.querySelector('small').textContent = usage;
    button.addEventListener('click', () => copyValue(hex, 'Скопировано ' + hex));
    container.append(button);
  });
}

function switcher(selector, onChange) {
  const buttons = [...document.querySelectorAll(selector)];
  buttons.forEach(button =>
    button.addEventListener('click', () => {
      buttons.forEach(item => item.setAttribute('aria-pressed', item === button));
      onChange(button);
    })
  );
}

// Размер, высота строки и межбуквенный интервал на ширинах 1440 и 390.
const scale = [
  ['Заголовок H1', 'Ужин дома', 900, [92, 96, -0.045], [50, 64, -0.04]],
  ['Заголовок H2', 'Как это работает', 900, [56, 66, -0.04], [33, 40, -0.02]],
  ['Заголовок H3', 'Отметь продукты', 900, [33, 43, -0.03], [23, 29, -0.025]],
  ['Название блюда', 'Яичница с томатом', 900, [20, 26, 0], [20, 26, 0]],
  ['Вводный текст', 'Что приготовить на ужин?', 500, [22, 32, -0.01], [17, 24, -0.01]],
  ['Основной текст', 'Ви тоже учится готовить.', 500, [16, 24, -0.01], [16, 24, -0.01]],
  ['Кнопка', 'Подобрать ужин', 700, [14, 20, 0], [16, 20, 0]]
];

function typography() {
  const field = find('.M_type_input input');
  const reset = find('.M_type_input button');
  const list = find('.C_specimens');
  let small = window.matchMedia('(max-width: 740px)').matches;
  function render() {
    list.replaceChildren();
    reset.disabled = !field.value;
    for (const [title, example, weight, desktop, mobile] of scale) {
      const [size, line, spacing] = small ? mobile : desktop;
      const row = document.createElement('div');
      row.innerHTML = '<div><b></b><small></small></div><p></p><span></span>';
      row.querySelector('b').textContent = title;
      row.querySelector('small').textContent =
        (weight === 900 ? 'Zen Maru Gothic' : 'Manrope') + ' · ' + weight;
      const preview = row.querySelector('p');
      preview.textContent = field.value.trim() || example;
      if (weight === 900) preview.style.fontFamily = 'var(--heading)';
      preview.style.fontWeight = weight;
      preview.style.fontSize = 'min(' + size + 'px, 13.5cqw)';
      preview.style.lineHeight = line / size;
      preview.style.letterSpacing = spacing + 'em';
      row.querySelector('span').textContent = size + ' / ' + line + ' px';
      list.append(row);
    }
  }
  switcher('[data-width]', button => {
    small = button.dataset.width === 'small';
    render();
  });
  field.addEventListener('input', render);
  reset.addEventListener('click', () => {
    field.value = '';
    render();
    field.focus();
  });
  find(small ? '[data-width="small"]' : '[data-width="wide"]').click();
}

function controls() {
  for (const gap of [4, 8, 12, 16, 20, 24, 32, 40, 48]) {
    const item = document.createElement('span');
    item.style.setProperty('--space', gap + 'px');
    item.textContent = gap;
    find('.C_kit_spacing').append(item);
  }
  switcher('[data-view]', button => {
    find('.C_kit_examples').dataset.preview = button.dataset.view;
  });
  const examples = document.querySelectorAll('.C_kit_examples > div > div > *');
  for (const element of examples) {
    const row = document.createElement('div');
    const code = document.createElement('code');
    const copy = document.createElement('button');
    const template = element.cloneNode(true);
    template.removeAttribute('data-example');
    code.textContent = template.outerHTML;
    copy.className = 'A_text_link';
    copy.textContent = 'Копировать';
    copy.setAttribute('aria-label', 'Скопировать HTML · ' + element.textContent);
    copy.addEventListener('click', () => copyValue(code.textContent, 'HTML скопирован'));
    row.append(code, copy);
    find('.C_kit_code').append(row);
  }
  const button = find('[data-example]');
  button.addEventListener('click', () =>
    setSave(button, button.getAttribute('aria-pressed') !== 'true')
  );
}

function setSave(button, saved) {
  button.setAttribute('aria-pressed', saved);
  button.textContent = saved ? 'В коллекции' : 'Сохранить';
}

function recipeExamples() {
  const grid = find('#recipes .C_dishes');
  const reset = find('#reset-selection');
  const empty = find('#empty-toggle');
  const collection = find('.M_kit_collection');
  // Коллекция UI-кита хранится в памяти до перезагрузки страницы.
  const saved = new Set(['eggs']);

  function sync() {
    grid.querySelectorAll('.M_dish').forEach(tile => {
      const button = tile.querySelector('[data-save]');
      const id = button.dataset.save;
      tile.querySelector('a').href = 'index.html#recipe-' + id;
      setSave(button, saved.has(id));
      button.setAttribute(
        'aria-label',
        (saved.has(id) ? 'Убрать из коллекции' : 'Сохранить') +
          ' «' +
          tile.querySelector('h3').textContent +
          '»'
      );
    });
    reset.hidden = !grid.childElementCount;
    empty.textContent = saved.size ? 'Очистить' : 'Вернуть яичницу';
    collection.replaceChildren();
    if (!saved.size) {
      collection.innerHTML =
        '<img src="images/vi-empty.svg" alt="" /><div><strong>Пока здесь пусто</strong><p>Нажми «Сохранить» на карточке блюда.</p></div>';
      return;
    }
    recipes
      .filter(item => saved.has(item.id))
      .forEach(recipe => {
        const link = document.createElement('a');
        link.href = 'index.html#recipe-' + recipe.id;
        const image = new Image();
        image.src = 'images/' + recipe.id + '.jpg';
        image.alt = '';
        link.append(image, recipe.name);
        collection.append(link);
      });
  }

  initSlider();
  initKitchen(hash => {
    const target = find(hash);
    target.scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  });
  find('#kitchen form').addEventListener('submit', sync);
  const clear = find('.reset_filters');
  clear.addEventListener('click', sync);
  reset.addEventListener('click', () => clear.click());
  grid.addEventListener('click', event => {
    const button = event.target.closest('[data-save]');
    if (!button) return;
    const id = button.dataset.save;
    if (saved.has(id)) saved.delete(id);
    else saved.add(id);
    sync();
  });
  empty.addEventListener('click', () => {
    if (saved.size) saved.clear();
    else saved.add('eggs');
    sync();
  });
  sync();
}

function assets(selector, items) {
  const parent = find(selector);
  for (const [name, title, type = 'svg'] of items) {
    const link = document.createElement('a');
    link.href = 'images/' + name + '.' + type;
    link.download = name + '.' + type;
    link.setAttribute('aria-label', 'Скачать ' + title + ', ' + type.toUpperCase());
    const icon = new Image();
    icon.src = link.href;
    icon.alt = '';
    const label = document.createElement('span');
    label.textContent = title;
    link.append(icon, label);
    parent.append(link);
  }
}

function animationSamples() {
  const button = find('#replay');
  const container = find('.C_kit_motion');
  function play() {
    container.classList.remove('playing');
    void container.offsetWidth;
    container.classList.add('playing');
  }
  button.addEventListener('click', play);
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(
    entries => {
      if (entries.some(item => item.isIntersecting)) {
        play();
        observer.disconnect();
      }
    },
    { threshold: 0.4 }
  );
  observer.observe(container);
}

cover();
palette(find('.C_swatch_list'), colors);
palette(find('.C_swatch_list.compact'), states);
typography();
controls();
recipeExamples();
assets('.C_kit_marks', [
  ['wawawi', 'Логотип'],
  ['wordmark', 'Надпись'],
  ['vi-big', 'Кот Ви']
]);
assets(
  '.C_kit_icons.products',
  Object.entries(products).map(([id, product]) => [id, product.name])
);
assets('.C_kit_icons.actions', [
  ['add', 'Добавить'],
  ['check', 'Выбрать'],
  ['arrow', 'Дальше'],
  ['collection', 'Сохранить'],
  ['clock', 'Время'],
  ['flip-dark', 'Перевернуть'],
  ['skillet', 'Сковорода'],
  ['cold', 'Без плиты']
]);
assets('.illustrations', [
  ['choose', 'Выбор продуктов'],
  ['compare', 'Сравнение блюд'],
  ['pan', 'Готовка']
]);
assets(
  '.C_kit_photos',
  recipes.map(item => [item.id, item.name + ' · JPG', 'jpg'])
);
navigation();
animationSamples();
