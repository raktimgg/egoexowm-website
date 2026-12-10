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

// ---------- robustness explorer (Table 3: OGBench Cube lift, mean, std over 5 planning seeds) ----------
var ROB = {
  gain: { title: 'Controller gains', labels: ['0.5×', '1×', '2×', '4×'], train: 1,
    m: { 'LeWM': [[.02, .01], [.02, .02], [.02, .01], [.02, .01]],
         'INTACT': [[.01, .01], [.03, .01], [.06, .03], [.07, .01]],
         'AD-WM': [[.14, .02], [.35, .03], [.48, .03], [.42, .05]],
         'EgoExoWM': [[.85, .04], [.89, .03], [.87, .02], [.82, .02]] } },
  freq: { title: 'Control frequency', labels: ['10 Hz', '15 Hz', '20 Hz', '25 Hz'], train: 2,
    m: { 'LeWM': [[.03, .01], [.02, .01], [.02, .02], [.01, .01]],
         'INTACT': [[.08, .02], [.06, .02], [.03, .01], [.01, .01]],
         'AD-WM': [[.27, .01], [.41, .04], [.35, .03], [.18, .02]],
         'EgoExoWM': [[.86, .04], [.91, .02], [.89, .03], [.84, .02]] } }
};
var exp = document.querySelector('.explorer');
if (exp) {
  var state = { mode: 'gain', idx: 0 };
  var bars = exp.querySelector('.bars');
  Object.keys(ROB.gain.m).forEach(function (name) {
    var row = document.createElement('div');
    row.className = 'bar-row' + (name === 'EgoExoWM' ? ' ours' : '');
    row.innerHTML = '<div class="name">' + name + '</div><div class="track"><div class="fill"></div><div class="train-mark" title="training setting"></div></div><div class="val"></div>';
    row.dataset.name = name;
    bars.appendChild(row);
  });
  function renderButtons() {
    ['gain', 'freq'].forEach(function (mode) {
      var box = exp.querySelector('.seg[data-mode="' + mode + '"]');
      box.innerHTML = '';
      ROB[mode].labels.forEach(function (lab, i) {
        var b = document.createElement('button');
        b.innerHTML = lab + (i === ROB[mode].train ? ' <span class="tr">(train)</span>' : '');
        if (state.mode === mode && state.idx === i) { b.className = 'on'; }
        b.addEventListener('click', function () { state.mode = mode; state.idx = i; renderButtons(); renderBars(); });
        box.appendChild(b);
      });
    });
  }
  function renderBars() {
    var d = ROB[state.mode];
    bars.querySelectorAll('.bar-row').forEach(function (row) {
      var v = d.m[row.dataset.name][state.idx], tr = d.m[row.dataset.name][d.train][0];
      row.querySelector('.fill').style.width = (v[0] * 100) + '%';
      row.querySelector('.train-mark').style.left = 'calc(' + (tr * 100) + '% - 1px)';
      var dl = Math.round((v[0] - tr) * 100), txt = '';
      if (state.idx !== d.train) { txt = '<span class="delta' + (dl < 0 ? ' down' : '') + '">' + (dl > 0 ? '+' : (dl < 0 ? '−' : '±')) + Math.abs(dl) + ' pts vs. train</span>'; }
      row.querySelector('.val').innerHTML = v[0].toFixed(2) + '<span class="std"> ±' + v[1].toFixed(2) + '</span>' + txt;
    });
  }
  renderButtons(); renderBars();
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
