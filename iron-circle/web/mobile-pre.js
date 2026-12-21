// Runs before the game engine. On phones and tablets it marks the page as touch
// and widens the battle canvas to the screen's shape, so the arena fills a
// landscape phone instead of sitting in a 16:10 box with black bars.
(function () {
  var ua = navigator.userAgent || '';
  var touch = /Android|iPhone|iPad|iPod|Mobile/i.test(ua) ||
    (window.matchMedia && matchMedia('(pointer:coarse)').matches);
  window.MOBILE_TOUCH = !!touch;
  if (!touch) return;
  document.documentElement.classList.add('touch');
  var canvas = document.getElementById('gameCanvas');
  if (!canvas) return;
  var w = Math.max(innerWidth, innerHeight), h = Math.min(innerWidth, innerHeight);
  if (!w || !h) return;
  // Height stays 600 (the game's view height); width follows the screen, 960..1400.
  canvas.width = Math.round(Math.min(1400, Math.max(960, 600 * w / h)));
})();
