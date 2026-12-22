// ИИ: Codex написал переключение экранов. Запись №1 в README. Структура модулей — запись №3.
// ИИ: Codex добавил анимации. Запись №4 в README.

import './stylesheets/style.css';
import './index.css';
import './pages/recipes/recipes.css';
import './pages/collection/collection.css';
import './stylesheets/motion.css';

import { recipes } from './pages/recipes/recipesData.js';
import { showRecipe } from './pages/recipes/recipes.js';
import { getSavedRecipes, initCollection } from './pages/collection/collection.js';
import { showDishes } from './javascripts/dishes.js';
import { initKitchen } from './javascripts/kitchen.js';
import { initSlider } from './javascripts/slider.js';
import { changeView, scrollToSection } from './javascripts/motion.js';

function showCollection() {
  const collection = document.querySelector('#collection');
  const list = getSavedRecipes();
  showDishes(collection, list);
  collection.querySelector('.M_empty').hidden = list.length > 0;
}

// На главной прокручиваем страницу. При смене экрана сразу показываем нужный раздел.
function route(animate = true) {
  const home = document.querySelector('#home');
  const detail = document.querySelector('#detail');
  const collection = document.querySelector('#collection');
  const anchor = location.hash.slice(1);
  const recipe = recipes.find(item => 'recipe-' + item.id === anchor);
  const onHome = !recipe && anchor !== 'collection';
  const destination = document.getElementById(anchor);
  const section = home.contains(destination) ? destination : null;

  if (onHome && !home.hidden) {
    scrollToSection(section, animate);
    return;
  }

  function render() {
    // Пока браузер готовил переход, пользователь мог выбрать другую ссылку.
    if (location.hash.slice(1) !== anchor) return;
    home.hidden = !onHome;
    detail.hidden = !recipe;
    collection.hidden = anchor !== 'collection';

    if (recipe) {
      showRecipe(recipe);
      document.title = 'WAWAWi — ' + recipe.name;
    } else if (!collection.hidden) {
      showCollection();
      document.title = 'WAWAWi — Коллекция';
    } else {
      document.title = 'WAWAWi — Ужин из того, что есть дома';
    }

    scrollToSection(section, false);
  }

  if (animate) changeView(render);
  else render();
}

// pushState сохраняет ссылку и историю без мгновенного скачка к якорю.
function navigate(hash) {
  if (location.hash !== hash) history.pushState(null, '', hash);
  route();
}

document.addEventListener('DOMContentLoaded', () => {
  initSlider();
  initKitchen(navigate);
  initCollection(showCollection);

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.button !== 0) return;
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(link.hash);
  });

  history.scrollRestoration = 'manual';
  window.addEventListener('hashchange', () => route());
  route(false);
});
