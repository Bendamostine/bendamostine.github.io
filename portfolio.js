(() => {
  'use strict';

  const header = document.querySelector('.header');
  const menuToggle = document.querySelector('.menu-toggle');
  if (header && menuToggle) {
    header.classList.add('nav-ready');
    menuToggle.hidden = false;

    function closeMenu() {
      header.classList.remove('menu-open');
      menuToggle.setAttribute('aria-expanded', 'false');
    }

    menuToggle.addEventListener('click', () => {
      const isOpen = header.classList.toggle('menu-open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });
    document.getElementById('main-nav').addEventListener('click', (event) => {
      if (event.target.closest('a')) closeMenu();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && header.classList.contains('menu-open')) {
        closeMenu();
        menuToggle.focus();
      }
    });
    window.matchMedia('(max-width: 820px)').addEventListener('change', closeMenu);
  }

  const images = [
    {
      file: 'boto-one-way-edge.webp',
      title: 'One-way edge transport around a conducting obstacle',
      technique: 'BOTO · One-way edge transport',
      alt: 'BOTO’s computed gyromagnetic edge field, with and without a conducting obstacle. Arrows show local energy-flow direction.',
      page: 'boto.html',
      project: 'BOTO',
      scientificCover: true
    },
    {
      file: 'graphene-pickup.webp',
      title: 'Graphene under the transfer microscope',
      technique: 'Optical microscopy',
      alt: 'A graphene flake and its marked boundaries in an optical microscope image during transfer.',
      page: 'twisted-graphene.html',
      project: 'twisted bilayer graphene'
    },
    {
      file: 'spectroscopy-lamp.webp',
      title: 'Discharge lamp at the spectrometer entrance',
      technique: 'Atomic spectroscopy',
      alt: 'A glowing laboratory discharge tube positioned opposite the spectrometer entrance slit.',
      page: 'spectroscopy.html',
      project: 'atomic and solar spectroscopy'
    }
  ];
  const controls = document.getElementById('viewer-controls');
  if (controls) {
    let selected = 0;
    const photo = document.getElementById('hero-image');
    const photoLink = document.getElementById('hero-photo-link');
    const captionLink = document.getElementById('hero-caption-link');
    function move(offset) {
      selected = (selected + offset + images.length) % images.length;
      const image = images[selected];
      photo.src = 'assets/' + image.file;
      photo.alt = image.alt;
      photoLink.href = image.page;
      photoLink.classList.toggle('scientific-cover', Boolean(image.scientificCover));
      photoLink.setAttribute('aria-label', 'Open the ' + image.project + ' case study');
      captionLink.href = image.page;
      document.getElementById('hero-caption').textContent = image.title;
      document.getElementById('hero-code').textContent = image.technique;
    }
    controls.hidden = false;
    document.getElementById('prev-image').addEventListener('click', () => move(-1));
    document.getElementById('next-image').addEventListener('click', () => move(1));
  }

  const filters = document.getElementById('filters');
  if (filters) {
    filters.hidden = false;
    const buttons = [...filters.querySelectorAll('button')];
    const cards = [...document.querySelectorAll('.project-grid .project-card')];
    filters.addEventListener('click', (event) => {
      const selected = event.target.closest('button');
      if (!selected) return;
      const group = selected.dataset.filter;
      for (const button of buttons) button.setAttribute('aria-pressed', String(button === selected));
      for (const card of cards) card.hidden = group !== 'All' && card.dataset.group !== group;
      const count = cards.filter(card => !card.hidden).length;
      document.getElementById('filter-status').textContent = count + (count === 1 ? ' project shown.' : ' projects shown.');
    });
  }

  const dialog = document.getElementById('figure-dialog');
  if (dialog && typeof dialog.showModal === 'function') {
    const largeImage = dialog.querySelector('img');
    const caption = dialog.querySelector('p');
    for (const link of document.querySelectorAll('[data-zoom]')) {
      link.addEventListener('click', (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        largeImage.src = link.href;
        largeImage.alt = link.querySelector('img').alt;
        caption.textContent = largeImage.alt;
        dialog.showModal();
      });
    }
    dialog.querySelector('button').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    });
  }
})();
