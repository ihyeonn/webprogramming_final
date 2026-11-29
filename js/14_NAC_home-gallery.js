// Native dialog supplies focus trapping and Escape-to-close behavior.
(() => {
  const dialog = document.querySelector('.gallery-dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const expanded = dialog.querySelector('.gallery-expanded');
  const caption = dialog.querySelector('figcaption');
  let opener;
  document.querySelectorAll('.gallery-photo').forEach((link) => {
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
  });
  dialog.querySelector('.gallery-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    const bounds = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('gallery-modal-open');
    opener?.focus({ preventScroll: true });
  });
})();
