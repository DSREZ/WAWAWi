// ИИ: Codex написал переключение блюд. Запись №1 в README. Структура модулей — запись №3.
// ИИ: Codex добавил анимации. Запись №4 в README.

import { recipes } from '../pages/recipes/recipesData.js';
import { showCard } from './card.js';
import { slideCard } from './motion.js';

// В карусели блюда идут по номерам, в результатах первым остаётся тост.
const slides = [...recipes].sort((a, b) => Number(a.number) - Number(b.number));
let current = 0;

function showSlide(index, announce = true) {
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

export function previewDinner(matches) {
  const index = slides.findIndex(recipe => matches.includes(recipe));
  if (index >= 0) showSlide(index, false);
}

export function initSlider() {
  const slider = document.querySelector('.O_slider');
  const dots = slider.querySelector('.C_slider_dots');

  slides.forEach((recipe, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', recipe.name);
    dot.addEventListener('click', () => showSlide(index));
    dots.append(dot);
  });

  slider.querySelector('.A_previous').addEventListener('click', () => showSlide(current - 1));
  slider.querySelector('.A_next').addEventListener('click', () => showSlide(current + 1));

  slider.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const onCard = event.target.closest('.O_recipe_card');
    showSlide(current + (event.key === 'ArrowLeft' ? -1 : 1));
    if (onCard) slider.querySelector('.O_recipe_card').focus({ preventScroll: true });
    if (dots.contains(event.target)) dots.children[current].focus({ preventScroll: true });
  });

  showSlide(0, false);
}
