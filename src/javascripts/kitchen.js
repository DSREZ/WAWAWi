// ИИ: Codex. Поиск, фильтрация и управление с клавиатуры. Записи №1, №3, №4 и №7 в README.

import { products, recipes } from '../pages/recipes/recipesData.js';
import { previewDinner } from './slider.js';
import { showDishes } from './dishes.js';
import { filterGrid, revealResults } from './motion.js';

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

export function initKitchen(navigate) {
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
