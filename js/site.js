(function () {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
  var grid = document.getElementById('tract-grid');
  if (!grid) return;
  var fetched = new Set();
  function prefetch(url) {
    if (fetched.has(url)) return;
    fetched.add(url);
    fetch(url, { priority: 'low' }).catch(function () { fetched.delete(url); });
  }
  function warm(card) {
    var match = card && card.id.match(/^tract-card-([1-6])$/);
    if (!match) return;
    var n = match[1];
    ['play.html?t=' + n, 'css/style.css?v=1.1.2', 'js/lang.js?v=2', 'js/player.js?v=1.1.2', 'data/t' + n + '.json', 'img/t' + n + '_front.webp'].forEach(prefetch);
  }
  var ready = false, pending = new Set();
  function schedule(card) { if (ready) warm(card); else if (card) pending.add(card); }
  ['mouseover', 'focusin', 'touchstart', 'pointerdown'].forEach(function (type) {
    grid.addEventListener(type, function (event) { schedule(event.target.closest('.tract-card')); }, { passive: true });
  });
  function idleStart() {
    ready = true;
    pending.forEach(warm);
    pending.clear();
    var cards = grid.querySelectorAll('.tract-card');
    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) { if (entry.isIntersecting) { warm(entry.target); observer.unobserve(entry.target); } });
      }, { rootMargin: '200px' });
      cards.forEach(function (card) { observer.observe(card); });
    } else { cards.forEach(warm); }
  }
  window.addEventListener('load', function () {
    if ('requestIdleCallback' in window) requestIdleCallback(idleStart, { timeout: 3000 });
    else setTimeout(idleStart, 1000);
  });
})();
