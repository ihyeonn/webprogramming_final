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
