// ИИ: Codex написал вывод списка блюд. Запись №1 в README. Структура модулей — запись №3.
// ИИ: Codex добавил анимации. Запись №4 в README.

import { updateSaveButton } from '../pages/collection/collection.js';

export function showDishes(section, recipes) {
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
