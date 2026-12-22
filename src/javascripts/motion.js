// ИИ: Codex написал переходы между страницами и анимацию списков. Запись №4 в README.

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const easeOut = 'cubic-bezier(0.22, 0.8, 0.28, 1)';
let transition;

export function scrollToSection(section, smooth) {
  if (smooth) transition?.skipTransition();
  const behavior = smooth && !reduced.matches ? 'smooth' : 'instant';
  if (section) section.scrollIntoView({ behavior });
  else window.scrollTo({ top: 0, behavior });
}

// Браузер снимает текущий экран до того, как мы заменим его содержимое.
export function changeView(update, listOnly = false) {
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
export function slideCard(previous, card, direction) {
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
export function filterGrid(grid, update) {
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

export function revealResults(section) {
  if (reduced.matches) return;
  const items = section.querySelectorAll('.M_dish, .M_no_recipes:not([hidden])');
  items.forEach((item, index) => {
    item.animate(
      { opacity: [0, 1], transform: ['translateY(14px)', 'none'] },
      { duration: 340, delay: 65 + index * 55, easing: easeOut, fill: 'backwards' }
    );
  });
}
