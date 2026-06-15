(function () {
  try {
    var isLight = localStorage.getItem('blij-theme') === 'light';
    if (isLight) {
      document.documentElement.setAttribute('data-theme', 'light');
    }
    var meta = document.getElementById('theme-color-meta');
    if (meta) {
      meta.setAttribute('content', isLight ? '#f3ede3' : '#0a0a0b');
    }
  } catch (e) {}
})();
