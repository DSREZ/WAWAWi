// ИИ: Codex. Карточка рецепта и переход к шагам. Записи №1, №3 и №7 в README.

import { products } from '../pages/recipes/recipesData.js';

export function showCard(section, recipe) {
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
