document.documentElement.classList.add('js');

// ---------- tabs (planning clips) ----------
document.querySelectorAll('.tab').forEach(function (tab) {
  tab.addEventListener('click', function () {
    var target = tab.getAttribute('data-tab');
    document.querySelectorAll('.tab').forEach(function (t) { t.classList.toggle('active', t === tab); });
    document.querySelectorAll('.tab-panel').forEach(function (panel) {
      var on = panel.getAttribute('data-panel') === target;
      panel.classList.toggle('active', on);
      panel.querySelectorAll('video[autoplay]').forEach(function (v) {
        if (on) { v.currentTime = 0; v.play().catch(function () {}); } else { v.pause(); }
      });
    });
  });
});

// ---------- play muted clips only while visible ----------
var vio = new IntersectionObserver(function (entries) {
  entries.forEach(function (e) {
    var v = e.target, panel = v.closest('.tab-panel');
    if (e.isIntersecting && (!panel || panel.classList.contains('active'))) { v.play().catch(function () {}); }
    else { v.pause(); }
  });
}, { threshold: 0.2 });
document.querySelectorAll('video[autoplay]').forEach(function (v) { vio.observe(v); });

// ---------- reveal on scroll ----------
var rio = new IntersectionObserver(function (entries) {
  entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach(function (el) { rio.observe(el); });

// ---------- sticky nav + scrollspy ----------
var nav = document.querySelector('.nav'), hero = document.querySelector('.hero');
var links = Array.prototype.slice.call(document.querySelectorAll('.nav-links a'));
function onScroll() {
  nav.classList.toggle('show', window.scrollY > hero.offsetHeight - 120);
  var y = window.scrollY + 120, current = null;
  links.forEach(function (a) {
    var s = document.querySelector(a.getAttribute('href'));
    if (s && s.offsetTop <= y) { current = a; }
  });
  links.forEach(function (a) { a.classList.toggle('active', a === current); });
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ---------- count-up numbers ----------
var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var cio = new IntersectionObserver(function (entries) {
  entries.forEach(function (e) {
    if (!e.isIntersecting) { return; }
    var el = e.target, to = parseFloat(el.dataset.count), pre = el.dataset.prefix || '', t0 = null;
    cio.unobserve(el);
    if (reduce) { el.textContent = pre + to; return; }
    function step(ts) {
      if (!t0) { t0 = ts; }
      var u = Math.min(1, (ts - t0) / 1100), k = 1 - Math.pow(1 - u, 3);
      el.textContent = pre + Math.round(k * to);
      if (u < 1) { requestAnimationFrame(step); }
    }
    requestAnimationFrame(step);
  });
}, { threshold: 0.6 });
document.querySelectorAll('[data-count]').forEach(function (el) { cio.observe(el); });

// ---------- components explorer (Table 4: OGBench Cube, means over 5 planning seeds) ----------
var ABL = {
  tasks: ['Lift', 'Place', 'Pick and place', 'Average'],
  comps: ['Agent state', 'Ego model', 'Agent loss'],
  rows: [
    { name: 'EgoExoWM',       ours: true, has: [1, 1, 1], v: [.89, .65, .85, .80] },
    { name: 'w/o agent loss',             has: [1, 1, 0], v: [.00, .22, .00, .08] },
    { name: 'w/o agent',                  has: [1, 0, 1], v: [.56, .64, .79, .66] },
    { name: 'AD-WM',                      has: [0, 0, 0], v: [.35, .64, .62, .54] }
  ]
};
var exp = document.querySelector('.explorer.abl');
if (exp) {
  var cur = 3, bars = exp.querySelector('.bars'), seg = exp.querySelector('.seg');
  ABL.rows.forEach(function (r) {
    var row = document.createElement('div');
    row.className = 'bar-row' + (r.ours ? ' ours' : '');
    var chips = ABL.comps.map(function (c, i) {
      return '<span class="comp ' + (r.has[i] ? 'yes' : 'no') + '">' + (r.has[i] ? '✓' : '✗') + ' ' + c + '</span>';
    }).join('');
    row.innerHTML = '<div class="name">' + r.name + '<div class="comps">' + chips + '</div></div>' +
      '<div class="track"><div class="fill"></div>' + (r.ours ? '' : '<div class="train-mark" title="full EgoExoWM"></div>') + '</div><div class="val"></div>';
    bars.appendChild(row);
  });
  function render() {
    seg.innerHTML = '';
    ABL.tasks.forEach(function (t, i) {
      var b = document.createElement('button'); b.textContent = t; if (i === cur) { b.className = 'on'; }
      b.addEventListener('click', function () { cur = i; render(); });
      seg.appendChild(b);
    });
    var full = ABL.rows[0].v[cur];
    bars.querySelectorAll('.bar-row').forEach(function (row, k) {
      var v = ABL.rows[k].v[cur], mark = row.querySelector('.train-mark');
      row.querySelector('.fill').style.width = (v * 100) + '%';
      if (mark) { mark.style.left = 'calc(' + (full * 100) + '% - 1px)'; }
      var dl = Math.round((v - full) * 100), txt = '';
      if (k > 0) { txt = '<span class="delta' + (dl < 0 ? ' down' : '') + '">' + (dl > 0 ? '+' : (dl < 0 ? '−' : '±')) + Math.abs(dl) + ' pts vs. EgoExoWM</span>'; }
      row.querySelector('.val').innerHTML = v.toFixed(2) + txt;
    });
  }
  render();
}

// ---------- copy BibTeX ----------
var cp = document.querySelector('.copy');
if (cp) {
  cp.addEventListener('click', function () {
    var txt = document.querySelector('.bib code').innerText;
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () {
      cp.textContent = 'Copied'; setTimeout(function () { cp.textContent = 'Copy'; }, 1600);
    }).catch(function () {
      var r = document.createRange(); r.selectNodeContents(document.querySelector('.bib code'));
      var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
    });
  });
}
