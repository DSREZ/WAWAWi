/******/ (() => { // webpackBootstrap
/******/ 	"use strict";

;// ./src/pages/recipes/recipesData.js
// ИИ: Codex. Данные рецептов по макету в Figma. Записи №1 и №3 в README.

const products = {
  egg: { name: 'Яйца', missing: 'яиц', aliases: 'яйцо яиц яйцами' },
  tomato: { name: 'Помидор', missing: 'помидора', aliases: 'помидоры томаты' },
  bread: { name: 'Хлеб', missing: 'хлеба', aliases: 'батон тосты' },
  cheese: { name: 'Сыр', missing: 'сыра', aliases: 'моцарелла' },
  rice: { name: 'Рис', aliases: 'рисовая крупа' },
  mushrooms: { name: 'Грибы', aliases: 'шампиньоны вешенки' },
  pepper: { name: 'Перец', aliases: 'перцы чили болгарский' },
  herbs: { name: 'Зелень', aliases: 'укроп петрушка базилик' }
};

const recipes = [
  {
    id: 'toast',
    name: 'Сырный тост',
    number: '02',
    minutes: 5,
    needs: ['bread', 'cheese'],
    amount: ['2 ломтика хлеба', '40 г сыра'],
    tip: 'Готовь на слабом огне, чтобы сыр расплавился, а хлеб не подгорел.',
    steps: [
      'Нарежь сыр тонкими ломтиками.',
      'Выложи сыр на хлеб и накрой вторым ломтиком.',
      'Подрумянь тост с двух сторон на сухой сковороде. Слегка прижми лопаткой, чтобы сыр расплавился.'
    ]
  },
  {
    id: 'eggs',
    name: 'Яичница с томатом',
    number: '01',
    minutes: 10,
    needs: ['egg', 'tomato'],
    amount: ['2 яйца', '1 помидор'],
    tip: 'Если томат сухой, добавь на сковороду ложку воды.',
    steps: [
      'Нарежь помидор небольшими кубиками.',
      'Потуши его на антипригарной сковороде 2–3 минуты, пока не появится сок.',
      'Сделай два углубления и разбей в них яйца. Накрой крышкой и готовь до плотного белка и желтка.'
    ]
  },
  {
    id: 'tomato',
    name: 'Томат с сыром',
    number: '06',
    minutes: 3,
    cold: true,
    needs: ['tomato', 'cheese'],
    amount: ['1 помидор', '40 г сыра'],
    tip: 'Для этого блюда подойдёт моцарелла или другой мягкий сыр.',
    steps: [
      'Нарежь помидор кружочками.',
      'Нарежь сыр тонкими ломтиками. Подойдёт моцарелла или любой мягкий сыр.',
      'Выложи помидор и сыр на тарелку, чередуя слои.'
    ]
  }
];

;// ./src/javascripts/card.js
// ИИ: Codex. Карточка рецепта и переход к шагам. Записи №1, №3 и №7 в README.



function showCard(section, recipe) {
  const template = document.querySelector('#card-template');
  const card = template.content.firstElementChild.cloneNode(true);
  const method = recipe.cold ? 'Без плиты' : 'Сковорода';
  const stickers = card.querySelector('.C_stickers');
  const instructions = card.querySelector('.C_instructions');

  card.querySelector('.A_card_photo').src = './images/' + recipe.id + '.jpg';
  card.querySelector('.A_card_title').textContent = recipe.name.replace(' ', '\n');
  card.querySelector('.A_card_number').textContent = '№ ' + recipe.number;
  card.querySelector('.A_time').textContent = recipe.minutes + ' мин';
  card.querySelector('.A_method').textContent = method;
  card.querySelector('.A_method').classList.toggle('cold', Boolean(recipe.cold));

  const equipment = recipe.cold ? 'cold' : 'pan';
  for (const id of [...recipe.needs, equipment]) {
    const sticker = new Image();
    sticker.src = './images/card-' + id + '.svg';
    sticker.alt = products[id]?.name || method;
    stickers.append(sticker);
  }

  card.querySelector('.M_card_back strong').textContent = recipe.name;
  card.querySelector('.A_amount').textContent = recipe.amount.join(' · ');

  recipe.steps.forEach(step => {
    const line = document.createElement('span');
    line.textContent = step;
    instructions.append(line);
  });

  // Одна и та же карточка работает в подборе и на странице рецепта.
  const action = section.querySelector('.A_button[data-flip]');
  const front = card.querySelector('.M_card_front');
  const back = card.querySelector('.M_card_back');
  const summary = recipe.name + '. ' + recipe.minutes + ' мин. ' + method + '.';
  const steps = recipe.steps.map((step, index) => 'Шаг ' + (index + 1) + '. ' + step);
  const description = [recipe.name, recipe.amount.join(' и '), '1 порция'].join('. ');

  function showSide(reading) {
    card.setAttribute('aria-pressed', reading);
    front.setAttribute('aria-hidden', reading);
    back.setAttribute('aria-hidden', !reading);
    const label = reading ? recipe.name + '. К фотографии' : summary + ' Показать шаги';
    card.setAttribute('aria-label', label);
    if (action) action.textContent = reading ? 'К фотографии' : 'Готовить по шагам';
  }

  function flip() {
    const reading = card.getAttribute('aria-pressed') !== 'true';
    showSide(reading);
    const status = document.querySelector('#status');
    status.textContent = reading ? description + '. ' + steps.join(' ') : summary;
  }

  showSide(false);
  card.addEventListener('click', flip);
  // При смене рецепта кнопка остаётся на странице, поэтому заменяем обработчик.
  if (action) {
    action.onclick = () => {
      flip();
      const bounds = card.getBoundingClientRect();
      if (bounds.top >= 0 && bounds.bottom <= window.innerHeight) return;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      card.focus({ preventScroll: true });
      card.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'center' });
    };
  }
  section.querySelector('.W_card').replaceChildren(card);
}

;// ./src/javascripts/motion.js
// ИИ: Codex. Анимация экранов и списков. Запись №4 в README.

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const easeOut = 'cubic-bezier(0.22, 0.8, 0.28, 1)';
let transition;

function scrollToSection(section, smooth) {
  if (smooth) transition?.skipTransition();
  const behavior = smooth && !reduced.matches ? 'smooth' : 'instant';
  if (section) section.scrollIntoView({ behavior });
  else window.scrollTo({ top: 0, behavior });
}

// Браузер снимает текущий экран до того, как мы заменим его содержимое.
function changeView(update, listOnly = false) {
  transition?.skipTransition();
  if (reduced.matches) return update();

  if (!document.startViewTransition) {
    update();
    const target = listOnly ? '.O_collection' : '.O_main';
    document.querySelector(target).animate({ opacity: [0.35, 1] }, 230);
    return;
  }

  const root = document.documentElement;
  root.classList.toggle('updating-list', listOnly);
  const next = document.startViewTransition(update);
  // Быстрый повторный переход отменяет снимок, но сохраняет изменение данных.
  next.ready.catch(() => {});
  transition = next;
  next.finished.finally(() => {
    if (transition === next) {
      root.classList.remove('updating-list');
      transition = null;
    }
  });
}

// В стопке всегда одна рабочая карточка. Повторный клик сразу убирает старую.
function slideCard(previous, card, direction) {
  if (!direction || reduced.matches || !card.offsetWidth) return;
  const face = previous.querySelector('[aria-hidden="false"]');
  face.classList.add('leaving');
  face.setAttribute('aria-hidden', 'true');
  card.after(face);

  const exit = face.animate(
    [
      { opacity: 1, translate: '0 0', rotate: '0deg' },
      { opacity: 0, translate: -direction * 17 + '% -2%', rotate: -direction * 6 + 'deg' }
    ],
    { duration: 280, easing: easeOut }
  );
  exit.onfinish = exit.oncancel = () => face.remove();

  card.animate(
    [
      { translate: direction * 7 + '% 1%', rotate: direction * 2.5 + 'deg', scale: 0.965 },
      { translate: '0 0', rotate: '0deg', scale: 1 }
    ],
    { duration: 390, easing: easeOut }
  );
}

// При поиске сохраняем положение кнопок перед перестроением сетки.
function filterGrid(grid, update) {
  if (reduced.matches || !grid.offsetWidth) return update();
  const buttons = [...grid.children];
  const before = buttons.map(button => button.getBoundingClientRect());
  const height = grid.offsetHeight;
  grid.getAnimations().forEach(animation => animation.cancel());
  update();

  const newHeight = grid.offsetHeight;
  buttons.forEach(button => {
    button.getAnimations().filter(animation => animation.id === 'filter').forEach(a => a.cancel());
  });
  const after = buttons.map(button => button.getBoundingClientRect());
  if (newHeight !== height) {
    grid.animate({ height: [height + 'px', newHeight + 'px'] }, { duration: 250, easing: easeOut });
  }
  buttons.forEach((button, i) => {
    if (button.hidden) return;
    const rect = after[i];
    const x = before[i].left - rect.left;
    const y = before[i].top - rect.top;
    if (before[i].width && !x && !y) return;
    const start = before[i].width ? 'translate(' + x + 'px,' + y + 'px)' : 'translateY(8px)';
    button.animate(
      { transform: [start, 'none'], opacity: [before[i].width ? 1 : 0, 1] },
      { id: 'filter', duration: 250, easing: easeOut }
    );
  });
}

function revealResults(section) {
  if (reduced.matches) return;
  const items = section.querySelectorAll('.M_dish, .M_no_recipes:not([hidden])');
  items.forEach((item, index) => {
    item.animate(
      { opacity: [0, 1], transform: ['translateY(14px)', 'none'] },
      { duration: 340, delay: 65 + index * 55, easing: easeOut, fill: 'backwards' }
    );
  });
}

;// ./src/javascripts/slider.js
// ИИ: Codex. Карусель и синхронизация с подбором. Записи №1, №3, №4 и №7 в README.





let slides = [];
let current = 0;

function showSlide(index, announce = true) {
  if (!slides.length) return;
  const slider = document.querySelector('.O_slider');
  const dots = slider.querySelectorAll('.C_slider_dots button');
  const previous = slider.querySelector('.O_recipe_card');
  const direction = Math.sign(index - current);
  current = (index + slides.length) % slides.length;

  showCard(slider, slides[current]);
  if (previous) slideCard(previous, slider.querySelector('.O_recipe_card'), direction);
  dots.forEach((dot, i) => dot.setAttribute('aria-current', i === current));
  if (announce) document.querySelector('#status').textContent = slides[current].name;
}

function previewDinner(matches) {
  const slider = document.querySelector('.O_slider');
  const dots = slider.querySelector('.C_slider_dots');
  // Порядок карточек в карусели независим от порядка в списке результатов.
  slides = [...matches].sort((a, b) => Number(a.number) - Number(b.number));
  dots.replaceChildren();
  slider.hidden = !slides.length;
  slider.querySelector('.M_slider_controls').hidden = slides.length < 2;
  if (slider.hidden) {
    slider.querySelector('.W_card').replaceChildren();
    return;
  }

  slides.forEach((recipe, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', recipe.name);
    dot.addEventListener('click', () => showSlide(index));
    dots.append(dot);
  });
  showSlide(0, false);
}

function initSlider() {
  const slider = document.querySelector('.O_slider');
  const dots = slider.querySelector('.C_slider_dots');
  slider.querySelector('.A_previous').addEventListener('click', () => showSlide(current - 1));
  slider.querySelector('.A_next').addEventListener('click', () => showSlide(current + 1));

  slider.addEventListener('keydown', event => {
    if (slides.length < 2 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const onCard = event.target.closest('.O_recipe_card');
    showSlide(current + (event.key === 'ArrowLeft' ? -1 : 1));
    if (onCard) slider.querySelector('.O_recipe_card').focus({ preventScroll: true });
    if (dots.contains(event.target)) dots.children[current].focus({ preventScroll: true });
  });

  previewDinner(recipes);
}

;// ./src/pages/collection/collection.js
/* unused harmony import specifier */ var collection_recipes;
/* unused harmony import specifier */ var collection_changeView;
// ИИ: Codex. Сохранение рецептов в браузере. Записи №1, №3 и №4 в README.




const storageKey = 'wawawi.collection.v1';
let saved = readCollection();

function readCollection() {
  try {
    const ids = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(ids)) {
      return new Set(ids.filter(id => recipes.some(recipe => recipe.id === id)));
    }
  } catch {
    // В приватном окне браузер может запретить чтение хранилища.
  }

  // Только при первом открытии показываем пример из макета.
  return new Set(['eggs']);
}

function updateSaveButton(button, recipe) {
  const active = saved.has(recipe.id);
  const action = active ? 'Убрать из коллекции' : 'Сохранить';
  button.dataset.save = recipe.id;
  button.setAttribute('aria-pressed', active);
  button.setAttribute('aria-label', action + ' «' + recipe.name + '»');
  button.textContent = active ? 'В коллекции' : 'Сохранить';
}

function getSavedRecipes() {
  return collection_recipes.filter(recipe => saved.has(recipe.id));
}

function toggleSaved(recipe) {
  if (saved.has(recipe.id)) saved.delete(recipe.id);
  else saved.add(recipe.id);

  const status = document.querySelector('#status');
  const action = saved.has(recipe.id) ? ' добавлен в коллекцию.' : ' удалён из коллекции.';
  status.textContent = 'Рецепт «' + recipe.name + '»' + action;
  try {
    localStorage.setItem(storageKey, JSON.stringify([...saved]));
  } catch {
    status.textContent += ' Браузер сохранит выбор только до перезагрузки.';
  }
}

function initCollection(showCollection) {
  const collection = document.querySelector('#collection');

  function syncButtons() {
    document.querySelectorAll('[data-save]').forEach(button => {
      const recipe = collection_recipes.find(item => item.id === button.dataset.save);
      if (recipe) updateSaveButton(button, recipe);
    });
    if (!collection.hidden) showCollection();
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('[data-save]');
    if (!button) return;
    const recipe = collection_recipes.find(item => item.id === button.dataset.save);
    if (!recipe) return;

    const buttons = [...collection.querySelectorAll('[data-save]')];
    const index = buttons.indexOf(button);
    toggleSaved(recipe);
    if (index < 0) {
      syncButtons();
      return;
    }

    // Если блюдо убрали с экрана коллекции, переносим фокус на соседнее.
    collection_changeView(() => {
      syncButtons();
      const remaining = collection.querySelectorAll('[data-save]');
      const next = remaining[index] || remaining[index - 1] || collection.querySelector('a');
      next.focus({ preventScroll: true });
    }, true);
  });

  window.addEventListener('storage', event => {
    if (event.key !== storageKey && event.key !== null) return;
    saved = readCollection();
    syncButtons();
  });
}

;// ./src/javascripts/dishes.js
// ИИ: Codex. Список блюд. Записи №1, №3 и №4 в README.



function showDishes(section, recipes) {
  const grid = section.querySelector('.C_dishes');
  const template = document.querySelector('#dish-template');
  grid.replaceChildren();

  recipes.forEach(recipe => {
    const dish = template.content.cloneNode(true);
    if (section.id === 'collection') {
      dish.querySelector('.M_dish').style.viewTransitionName = 'saved-' + recipe.id;
    }
    const photo = dish.querySelector('img');
    photo.src = './images/' + recipe.id + '.jpg';
    photo.dataset.food = recipe.id;
    dish.querySelector('a').href = '#recipe-' + recipe.id;
    dish.querySelector('h3').textContent = recipe.name;
    dish.querySelector('.A_time').textContent = recipe.minutes + ' мин';
    updateSaveButton(dish.querySelector('.A_save_button'), recipe);
    grid.append(dish);
  });
}

;// ./src/javascripts/kitchen.js
// ИИ: Codex. Поиск, фильтрация и управление с клавиатуры. Записи №1, №3, №4 и №7 в README.






const initialProducts = ['egg', 'tomato', 'bread', 'cheese'];
const selected = new Set(initialProducts);
const titles = ['Пока нет совпадений', 'Одна идея на ужин', 'Две идеи на ужин', 'Три идеи на ужин'];

function createProductButton(id, product) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.product = id;
  button.setAttribute('aria-pressed', selected.has(id));

  const icon = new Image();
  icon.src = './images/' + id + '.svg';
  icon.alt = '';
  button.append(icon, product.name);

  button.addEventListener('click', () => {
    if (selected.has(id)) selected.delete(id);
    else selected.add(id);
    button.setAttribute('aria-pressed', selected.has(id));
  });
  return button;
}

// При поиске скрываем кнопки, сохраняя выбранные продукты.
function initSearch(form, grid) {
  const search = form.querySelector('input[type="search"]');
  const empty = form.querySelector('.M_no_product');
  const clear = empty.querySelector('button');

  function filterProducts() {
    const query = search.value.trim().toLowerCase().replaceAll('ё', 'е');
    for (const button of grid.children) {
      const product = products[button.dataset.product];
      const words = (product.name + ' ' + product.aliases).toLowerCase();
      button.hidden = !words.includes(query);
    }
    empty.hidden = Boolean(grid.querySelector('button:not([hidden])'));
  }

  const animateSearch = () => filterGrid(grid, filterProducts);
  search.addEventListener('input', animateSearch);
  search.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.isComposing || !search.value.trim()) return;
    event.preventDefault();
    const first = grid.querySelector('button:not([hidden])');
    (first || clear).focus();
  });
  clear.addEventListener('click', () => {
    search.value = '';
    animateSearch();
    search.focus();
  });
  filterProducts();
  return filterProducts;
}

function missingProducts(available) {
  if (!available.length) return 'Попробуй увеличить время на готовку.';

  const options = available.map(recipe => ({
    name: recipe.name,
    missing: recipe.needs.filter(id => !selected.has(id))
  }));
  options.sort((a, b) => a.missing.length - b.missing.length);
  const best = options[0];
  const names = best.missing.map(id => products[id].missing).join(' и ');
  return 'Для блюда «' + best.name + '» не хватает ' + names + '.';
}

function pickDinner(form, results) {
  const cold = form.elements.method.value === 'cold';
  const limit = Number(form.elements.time.value);
  const available = recipes.filter(recipe => (!cold || recipe.cold) && recipe.minutes <= limit);
  const matches = available.filter(recipe => recipe.needs.every(id => selected.has(id)));

  results.querySelector('h2').textContent = titles[matches.length];
  showDishes(results, matches);
  const empty = results.querySelector('.M_no_recipes');
  empty.hidden = matches.length > 0;
  if (!matches.length) empty.querySelector('p').textContent = missingProducts(available);
  previewDinner(matches);
}

function initKitchen(navigate) {
  const form = document.querySelector('#kitchen form');
  const grid = form.querySelector('.C_products');
  const results = document.querySelector('#recipes');

  for (const [id, product] of Object.entries(products)) {
    grid.append(createProductButton(id, product));
  }
  const filterProducts = initSearch(form, grid);
  showDishes(results, recipes);

  form.addEventListener('submit', event => {
    event.preventDefault();
    pickDinner(form, results);
    navigate('#recipes');
    revealResults(results);
    results.querySelector('h2').focus({ preventScroll: true });
  });

  results.querySelector('.reset_filters').addEventListener('click', () => {
    form.reset();
    selected.clear();
    initialProducts.forEach(id => selected.add(id));
    for (const button of grid.children) {
      button.setAttribute('aria-pressed', selected.has(button.dataset.product));
    }
    filterProducts();
    pickDinner(form, results);
    revealResults(results);
    results.querySelector('h2').focus({ preventScroll: true });
  });
}

;// ./src/pages/ui-kit/ui-kit.js
// ИИ: Codex. Компоненты UI-кита и навигация. Записи №5 и №7 в README.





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

/******/ })()
;