// ИИ: Codex написал страницу рецепта. Запись №1 в README. Структура модулей — запись №3.

import { showCard } from '../../javascripts/card.js';
import { updateSaveButton } from '../collection/collection.js';

export function showRecipe(recipe) {
  const detail = document.querySelector('#detail');
  const method = recipe.cold ? 'Без плиты' : 'Сковорода';
  const info = [recipe.minutes + ' мин', method, '1 порция'];

  showCard(detail, recipe);
  detail.querySelector('h1').textContent = recipe.name;
  detail.querySelector('.A_recipe_info').textContent = info.join('   ·   ');
  detail.querySelector('.A_ingredients').textContent = recipe.amount.join(' и ');
  detail.querySelector('.M_tip p').textContent = recipe.tip;
  updateSaveButton(detail.querySelector('.A_save_button'), recipe);
}
