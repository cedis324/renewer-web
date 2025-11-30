document.addEventListener('DOMContentLoaded', () => {
  const storageIndicator = document.querySelector('[data-storage-mode]');
  if (storageIndicator) {
    fetch('/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (payload && payload.status === 'ok') {
          storageIndicator.textContent = payload.mode === 'mongo' ? 'MongoDB' : '메모리';
        } else {
          storageIndicator.textContent = '알 수 없음';
        }
      })
      .catch(() => {
        storageIndicator.textContent = '알 수 없음';
      });
  }

  const currentPath = window.location.pathname;
  const navLinks = document.querySelectorAll('.site-nav a');
  navLinks.forEach((link) => {
    const href = link.getAttribute('href');
    if (!href) return;
    if (href === '/' && currentPath === '/') {
      link.classList.add('active');
      return;
    }
    if (href !== '/' && currentPath.startsWith(href)) {
      link.classList.add('active');
    }
  });
});
