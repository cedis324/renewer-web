document.addEventListener('DOMContentLoaded', () => {
  const modeBadge = document.querySelector('[data-storage-mode]');
  if (!modeBadge) return;

  fetch('/health')
    .then((res) => res.json())
    .then(({ mode }) => {
      modeBadge.textContent = mode === 'mongo' ? 'MongoDB' : 'In-Memory';
    })
    .catch(() => {
      modeBadge.textContent = '알 수 없음';
    });
});
