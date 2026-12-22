// ИИ: Codex. Карусель и синхронизация с подбором. Записи №1, №3, №4 и №7 в README.

import { recipes } from '../pages/recipes/recipesData.js';
import { showCard } from './card.js';
import { slideCard } from './motion.js';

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

export function previewDinner(matches) {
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

export function initSlider() {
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
