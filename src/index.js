// ИИ: Codex. Навигация, переходы и фокус. Записи №1, №3, №4, №7 и №8 в README.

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

function focusDestination(target) {
  target.tabIndex = -1;
  target.focus({ preventScroll: true });
}

function route(animate = true) {
  const home = document.querySelector('#home');
  const detail = document.querySelector('#detail');
  const collection = document.querySelector('#collection');
  const anchor = location.hash.slice(1);
  const recipe = recipes.find(item => 'recipe-' + item.id === anchor);
  const onHome = !recipe && anchor !== 'collection';
  const destination = document.getElementById(anchor);
  const section = home.contains(destination) ? destination : null;
  if (onHome && anchor && anchor !== 'top' && !section) {
    location.replace('404.html');
    return;
  }
  const homeTarget = section?.querySelector('h2') || section || document.querySelector('header');

  if (onHome && !home.hidden) {
    if (animate) {
      focusDestination(homeTarget);
    } else if (section) {
      // При загрузке по прямой ссылке браузер сам переходит к якорю после DOMContentLoaded.
      window.addEventListener(
        'load',
        () => {
          if (location.hash === '#' + anchor && document.activeElement === document.body) {
            focusDestination(homeTarget);
          }
        },
        { once: true }
      );
    }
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

    focusDestination(onHome ? homeTarget : recipe ? detail : collection);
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
