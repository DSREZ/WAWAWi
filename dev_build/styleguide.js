/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
// ИИ: Codex. Навигация, копирование цветов и просмотр носителей. Запись №6 в README.


function navigation() {
  const menu = document.querySelector('.A_brand_menu');
  const nav = document.querySelector('#sections');
  const links = [...nav.querySelectorAll('a')];
  const sections = links.map(link => document.querySelector(link.hash));
  const open = state => menu.setAttribute('aria-expanded', String(state));

  menu.addEventListener('click', () => open(menu.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) open(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      open(false);
      menu.focus();
    }
  });
  document.addEventListener('focusin', event => {
    if (event.target !== menu && !nav.contains(event.target)) open(false);
  });

  let active;
  function highlight() {
    const next =
      sections.filter(section => section.getBoundingClientRect().top <= window.innerHeight * 0.32).length - 1;
    if (active === next) return;
    links[active]?.removeAttribute('aria-current');
    links[next]?.setAttribute('aria-current', 'location');
    active = next;
  }
  window.addEventListener('scroll', highlight, { passive: true });
  window.addEventListener('resize', highlight);
  highlight();
}

function palette() {
  const status = document.querySelector('.A_copy_result');
  let timer;
  document.querySelectorAll('[data-tone]').forEach(button => {
    const hex = button.querySelector('span').textContent;
    button.addEventListener('click', async () => {
      clearTimeout(timer);
      try {
        await navigator.clipboard.writeText(hex);
        status.textContent = hex + ' скопирован';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(button.querySelector('span'));
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = 'Код выделен. Нажмите ⌘C или Ctrl+C';
      }
      timer = setTimeout(() => {
        status.textContent = '';
      }, 2400);
    });
  });
}

function gallery() {
  const gallery = document.querySelector('.C_cases');
  const items = [...gallery.querySelectorAll('a')];
  const filters = document.querySelector('.C_case_filters');
  const dialog = document.querySelector('.O_lightbox');
  const image = dialog.querySelector('img');
  const label = dialog.querySelector('p');
  let visible = items;
  let index;

  filters.hidden = false;
  filters.addEventListener('click', event => {
    const choice = event.target.closest('button');
    if (!choice) return;
    const group = choice.dataset.filter;
    filters.querySelector('[aria-pressed=true]').setAttribute('aria-pressed', 'false');
    choice.setAttribute('aria-pressed', 'true');
    gallery.dataset.group = group;
    visible = items.filter(item => {
      item.hidden = group !== 'all' && item.dataset.kind !== group;
      return !item.hidden;
    });
  });

  function show(position) {
    index = (position + visible.length) % visible.length;
    const current = visible[index];
    image.src = current.href;
    image.alt = current.querySelector('img').alt;
    label.textContent = current.textContent.trim() + ' · ' + (index + 1) + ' / ' + visible.length;
  }

  if (!dialog.showModal) return;
  items.forEach(item =>
    item.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show(visible.indexOf(item));
      dialog.showModal();
    })
  );
  dialog.addEventListener('click', event => {
    const { step } = event.target.dataset;
    if (step) show(index + Number(step));
    if (event.target === dialog || event.target.closest('.A_exit')) dialog.close();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') show(index + 1);
    if (event.key === 'ArrowLeft') show(index - 1);
  });
  let start;
  image.addEventListener(
    'touchstart',
    event => {
      start = event.touches[0].clientX;
    },
    { passive: true }
  );
  image.addEventListener('touchend', event => {
    const dx = event.changedTouches[0].clientX - start;
    if (Math.abs(dx) > 48) show(index - Math.sign(dx));
  });
}

navigation();
palette();
gallery();

/******/ })()
;