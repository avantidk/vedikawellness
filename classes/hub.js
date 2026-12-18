/* Health Classes index: search, category filter and your own progress (kept only in your browser) */
(function () {
  'use strict';
  var grid = document.getElementById('hcGrid');
  if (!grid) return;
  var cards = [].slice.call(grid.querySelectorAll('.hc-card'));
  var chips = [].slice.call(document.querySelectorAll('.hc-chips button'));
  var q = document.getElementById('hcSearch');
  var count = document.getElementById('hcCount');
  var empty = document.getElementById('hcEmpty');
  var cat = 'all';
  var progress = {};
  try { progress = JSON.parse(localStorage.getItem('vw-class-progress-v1') || '{}'); } catch (e) {}

  cards.forEach(function (c) {
    var p = progress[c.getAttribute('data-slug')];
    if (!p) return;
    var bar = c.querySelector('.hc-prog i');
    if (bar && p.total) bar.style.width = Math.min(100, Math.round((p.seen || 0) / p.total * 100)) + '%';
    if (p.done) {
      c.classList.add('is-done');
      var best = c.querySelector('.hc-best');
      if (best) best.textContent = (p.best || 0) + '/' + (p.quizTotal || 5);
    }
  });

  function apply() {
    var term = (q.value || '').trim().toLowerCase(), shown = 0;
    cards.forEach(function (c) {
      var ok = (cat === 'all' || c.getAttribute('data-cat') === cat) && (!term || c.getAttribute('data-search').indexOf(term) > -1);
      c.hidden = !ok;
      if (ok) shown++;
    });
    count.textContent = shown + ' / ' + cards.length;
    empty.style.display = shown ? 'none' : 'block';
  }
  chips.forEach(function (b) {
    b.addEventListener('click', function () {
      cat = b.getAttribute('data-cat');
      chips.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      apply();
    });
  });
  q.addEventListener('input', apply);
  apply();
})();
