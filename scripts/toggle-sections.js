document.querySelectorAll('[data-toggle-section]').forEach((button) => {
  const content = document.getElementById(button.getAttribute('aria-controls'));
  if (!content) return;

  button.addEventListener('click', () => {
    const isOpen = button.getAttribute('aria-expanded') === 'true';
    content.hidden = isOpen;
    button.setAttribute('aria-expanded', String(!isOpen));
    button.textContent = isOpen ? button.dataset.openLabel : button.dataset.closeLabel;
  });
});
