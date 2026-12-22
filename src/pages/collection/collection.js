// ИИ: Codex написал сохранение рецептов. Запись №1 в README. Структура модулей — запись №3.
// ИИ: Codex добавил анимации. Запись №4 в README.

import { recipes } from '../recipes/recipesData.js';
import { changeView } from '../../javascripts/motion.js';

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

export function updateSaveButton(button, recipe) {
  const active = saved.has(recipe.id);
  const action = active ? 'Убрать из коллекции' : 'Сохранить';
  button.dataset.save = recipe.id;
  button.setAttribute('aria-pressed', active);
  button.setAttribute('aria-label', action + ' «' + recipe.name + '»');
  button.textContent = active ? 'В коллекции' : 'Сохранить';
}

export function getSavedRecipes() {
  return recipes.filter(recipe => saved.has(recipe.id));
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

export function initCollection(showCollection) {
  const collection = document.querySelector('#collection');

  function syncButtons() {
    document.querySelectorAll('[data-save]').forEach(button => {
      const recipe = recipes.find(item => item.id === button.dataset.save);
      if (recipe) updateSaveButton(button, recipe);
    });
    if (!collection.hidden) showCollection();
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('[data-save]');
    if (!button) return;
    const recipe = recipes.find(item => item.id === button.dataset.save);
    if (!recipe) return;

    const buttons = [...collection.querySelectorAll('[data-save]')];
    const index = buttons.indexOf(button);
    toggleSaved(recipe);
    if (index < 0) {
      syncButtons();
      return;
    }

    // Если блюдо убрали с экрана коллекции, переносим фокус на соседнее.
    changeView(() => {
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
