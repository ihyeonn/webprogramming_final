// Reveal the banner once; hover scales only the inner text.
(() => {
  const gallery = document.querySelector('#gallery.gallery');
  if (!gallery) return;

  // Keep photo pairs aligned after font loading and responsive resizing.
  const canvas = gallery.querySelector('.gallery-canvas');
  const share = gallery.querySelector('.gallery-word.share');
  const korea = gallery.querySelector('.gallery-word.korea');
  function alignPhotos() {
    canvas.style.setProperty('--share-width', share.getBoundingClientRect().width + 'px');
    canvas.style.setProperty('--korea-width', korea.getBoundingClientRect().width + 'px');
  }
  const wordObserver = new ResizeObserver(alignPhotos);
  wordObserver.observe(share);
  wordObserver.observe(korea);
  alignPhotos();

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const words = gallery.querySelectorAll('.gallery-word span');
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    word.addEventListener('mouseover', () => {
      if (!reducedMotion.matches) word.style.transform = 'scale(1.07)';
    });
    word.addEventListener('mouseout', () => {
      word.style.transform = 'scale(1)';
    });
  }

  if (reducedMotion.matches) return;
  gallery.classList.add('gallery-motion-ready');

  function revealGallery() {
    const bounds = gallery.getBoundingClientRect();
    if (bounds.top < window.innerHeight * 0.85 && bounds.bottom > 0) {
      gallery.classList.add('gallery-visible');
      window.removeEventListener('scroll', revealGallery);
      window.removeEventListener('resize', revealGallery);
    }
  }

  window.addEventListener('scroll', revealGallery, { passive: true });
  window.addEventListener('resize', revealGallery);
  // Flush the initial hidden state so direct navigation also transitions.
  gallery.getBoundingClientRect();
  revealGallery();
})();

// Native dialog supplies focus trapping and Escape-to-close behavior.
(() => {
  const dialog = document.querySelector('.gallery-dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const expanded = dialog.querySelector('.gallery-expanded');
  const caption = dialog.querySelector('figcaption');
  let opener;
  const links = document.querySelectorAll('.gallery-photo');
  for (let i = 0; i < links.length; i++) {
    const link = links[i];
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      const photo = link.querySelector('img');
      expanded.src = link.href;
      expanded.alt = photo.alt;
      caption.textContent = photo.alt;
      dialog.showModal();
      document.documentElement.classList.add('gallery-modal-open');
    });
  }
  dialog.querySelector('.gallery-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    const bounds = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('gallery-modal-open');
    if (opener) {
      opener.focus({ preventScroll: true });
    }
  });
})();
