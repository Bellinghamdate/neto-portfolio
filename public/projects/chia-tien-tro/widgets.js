// Lucian UX/UI Prompt #417 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#417

(function () {
  var root = document.querySelector('.u417');
  var pl = root.querySelector('.u417-pl'), tg = root.querySelector('.u417-tg'), sb = root.querySelector('.u417-sb');
  var its = Array.prototype.slice.call(root.querySelectorAll('.u417-it'));
  var uid = 'u417-' + Math.random().toString(36).slice(2, 7);
  var rail = false, act = its[0];
  sb.id = uid + '-sb'; tg.setAttribute('aria-controls', sb.id);
  function slide() { pl.style.setProperty('--py', act.parentNode.offsetTop + 'px'); }
  its.forEach(function (a, i) {
    a.setAttribute('title', a.querySelector('.u417-lb').textContent);
    a.addEventListener('click', function (e) {
      act.removeAttribute('aria-current');
      act = a; a.setAttribute('aria-current', 'page');
      slide();
    });
    a.addEventListener('keydown', function (e) {
      var to = e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowUp' ? i - 1 : null;
      if (to === null || !its[to]) return;
      e.preventDefault(); its[to].focus();
    });
  });
  tg.addEventListener('click', function () {
    rail = !rail;
    root.classList.toggle('is-rail', rail);
    tg.setAttribute('aria-expanded', String(!rail));
    tg.setAttribute('aria-label', rail ? 'Mở rộng menu' : 'Thu gọn menu');
  });
  function sync(){act.removeAttribute('aria-current');act=its.find(link=>link.hash===location.hash) || its[0];act.setAttribute('aria-current','page');slide();}window.addEventListener('hashchange',sync);sync();pl.style.transition = 'none'; slide(); void pl.offsetWidth; pl.style.transition = '';
})();

// Lucian UX/UI Prompt #431 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#431

(function () {
  var root = document.querySelector('.u431');
  var q = function (s) { return root.querySelector(s); };
  var hdT = q('.u431-hd b'), navs = root.querySelectorAll('.u431-nav'), wk = q('.u431-wk'), grid = q('.u431-g'), selEl = q('.u431-sel'), live = q('.u431-live');
  var rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var T = { head: '{M} {y}', aria: '{W}, {M} {d}, {y}', today: ', hôm nay' };
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var WD = ['CN','T2','T3','T4','T5','T6','T7'];
  var WDF = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  var first=new Date(1900,0,1), last=new Date(9999,11,31);
  var sel = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 2), view = new Date(sel.getFullYear(), sel.getMonth(), 1);
  wk.innerHTML = WD.map(function (w) { return '<span>' + w + '</span>'; }).join('');
  function key(d) { return d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate(); }
  function fill(t, d) { return t.replace('{y}', d.getFullYear()).replace('{M}', MON[d.getMonth()]).replace('{d}', d.getDate()).replace('{W}', WDF[d.getDay()]); }
  function btn(day) { return grid.querySelector('[data-day="' + day + '"]'); }
  function inView(d) { return !!d && d.getFullYear() === view.getFullYear() && d.getMonth() === view.getMonth(); }
  function moveSel(jump) {
    var b = inView(sel) ? btn(sel.getDate()) : null;
    selEl.classList.toggle('is-jump', !!jump);
    if (b) { selEl.style.setProperty('--sx', b.offsetLeft + 'px'); selEl.style.setProperty('--sy', b.offsetTop + 'px'); }
    selEl.style.setProperty('--ss', b ? 1 : 0);
    if (jump) { void selEl.offsetWidth; selEl.classList.remove('is-jump'); }
  }
  function render(dir) {
    var y = view.getFullYear(), m = view.getMonth(), off = new Date(y, m, 1).getDay(), n = new Date(y, m + 1, 0).getDate(), html = '';
    for (var i = 0; i < 42; i++) {
      var day = i - off + 1;
      if (day < 1 || day > n) { html += '<span role="gridcell"></span>'; continue; }
      var d = new Date(y, m, day), isT = key(d) === key(today), ok = key(d) >= key(first) && key(d) <= key(last), isS = !!sel && key(d) === key(sel);
      html += '<button type="button" role="gridcell" class="u431-d" data-day="' + day + '" tabindex="-1" aria-selected="' + isS + '"' + (isT ? ' aria-current="date"' : '') + ' aria-label="' + d.toLocaleDateString('vi-VN') + (isT ? T.today : '') + '"' + (ok ? '' : ' disabled') + '>' + day + '</button>';
    }
    grid.innerHTML = html;
    var focusDay = inView(sel) ? sel.getDate() : (inView(today) ? today.getDate() : 1), fb = btn(focusDay);
    if (fb && !fb.disabled) fb.tabIndex = 0; else { var en = grid.querySelector('.u431-d:not(:disabled)'); if (en) en.tabIndex = 0; }
    hdT.textContent = view.toLocaleDateString('vi-VN',{month:'long',year:'numeric'});
    navs[0].disabled = key(view) <= key(first);
    navs[1].disabled = view.getFullYear() * 12 + m >= last.getFullYear() * 12 + last.getMonth();
    grid.classList.remove('is-l', 'is-r');
    if (dir && !rm) { void grid.offsetWidth; grid.classList.add(dir > 0 ? 'is-l' : 'is-r'); }
    moveSel(true);
  }
  function pick(d, focus) {
    var prev = sel;
    sel = d;
    Array.prototype.forEach.call(grid.querySelectorAll('.u431-d'), function (b) { var on = +b.dataset.day === d.getDate(); b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; });
    moveSel(!inView(prev));
    if (!rm) { selEl.animate([{ borderRadius: '50%', filter: 'brightness(1.15)' }, { borderRadius: '50%', filter: 'none' }], { duration: 400 }); }
    live.textContent = d.toLocaleDateString('vi-VN');
    if (focus) btn(d.getDate()).focus({ preventScroll: true });
  }
  function shift(n) {
    var nv = new Date(view.getFullYear(), view.getMonth() + n, 1);
    if (key(nv) < key(first) || key(nv) > key(last)) return false;
    view = nv; render(n); return true;
  }
  navs[0].addEventListener('click', function () { shift(-1); });
  navs[1].addEventListener('click', function () { shift(1); });
  grid.addEventListener('click', function (e) { var b = e.target.closest('.u431-d'); if (b && !b.disabled) pick(new Date(view.getFullYear(), view.getMonth(), +b.dataset.day), false); });
  grid.addEventListener('keydown', function (e) {
    var b = e.target.closest('.u431-d');
    if (!b) return;
    var cur = new Date(view.getFullYear(), view.getMonth(), +b.dataset.day), nd = null;
    var mv = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[e.key];
    if (mv) nd = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() + mv);
    else if (e.key === 'PageDown' || e.key === 'PageUp') nd = new Date(cur.getFullYear(), cur.getMonth() + (e.key === 'PageDown' ? 1 : -1), Math.min(cur.getDate(), 28));
    else return;
    e.preventDefault(); e.stopPropagation();
    if (key(nd) < key(first)) nd = new Date(first);
    if (key(nd) > key(last)) nd = new Date(last);
    var dir = (nd.getFullYear() * 12 + nd.getMonth()) - (view.getFullYear() * 12 + view.getMonth());
    if (dir) { view = new Date(nd.getFullYear(), nd.getMonth(), 1); render(dir); }
    pick(nd, true);
  });
  function sync(){const value=document.getElementById('month').value;if(!value)return;
    document.getElementById('dateLabel').textContent=value.split('-').reverse().join('/');
    if(sel && key(sel)===Number(value.replaceAll('-','')) && grid.children.length)return;
    sel=new Date(value+'T12:00:00');view=new Date(sel.getFullYear(),sel.getMonth(),1);render(0);}
  const trigger=document.getElementById('dateLabel'), panel=document.getElementById('calendar');
  function toggle(open){
    panel.inert=!open; panel.classList.toggle('expanded',open);
    trigger.setAttribute('aria-expanded',String(open));
    if(open){
      sel=new Date(document.getElementById('month').value+'T12:00:00');
      view=new Date(sel.getFullYear(),sel.getMonth(),1);render(0);
      btn(sel.getDate()).focus({preventScroll:true});
    }
  }
  trigger.onclick=()=>toggle(panel.inert);
  panel.onkeydown=e=>{if(e.key==='Escape'){toggle(false);trigger.focus();}};
  document.getElementById('applyDate').onclick=()=>{
    const input=document.getElementById('month');
    input.value=[sel.getFullYear(),String(sel.getMonth()+1).padStart(2,'0'),String(sel.getDate()).padStart(2,'0')].join('-');
    input.dispatchEvent(new Event('change'));
    toggle(false);trigger.focus({preventScroll:true});
  };
  window.addEventListener('room-date',()=>{if(panel.inert)sync();else trigger.textContent=document.getElementById('month').value.split('-').reverse().join('/');});
  window.addEventListener('hashchange',()=>toggle(false));sync();
})();

// Lucian UX/UI Prompt #462 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#462

(function () {
  var root = document.querySelector('.u462');
  var tr = root.querySelector('.u462-tr'), th = root.querySelector('.u462-th'), live = root.querySelector('.u462-live');
  var rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var T = { done: 'Đã tính tiền phòng' };
  var W = 280, TH = 52, PAD = 4, MAX = W - TH - PAD * 2, DONE_W = 172;
  var x = 0, v = 0, target = 0, raf = 0, drag = null, done = false, tBack = 0, tIdle = 0;
  function paint(xr) {
    var px = Math.max(0, Math.min(MAX, xr)), q = Math.min(0.16, Math.max(0, -xr) / 36);
    var p = px / MAX;
    root.style.setProperty('--u462-x', px.toFixed(2) + 'px');
    root.style.setProperty('--u462-p', p.toFixed(3));
    th.style.setProperty('--u462-qx', (1 - q).toFixed(3));
    th.style.setProperty('--u462-qy', (1 + q * 0.5).toFixed(3));
    th.setAttribute('aria-valuenow', String(Math.round(p * 100)));
  }
  function frame() {
    raf = 0;
    if (!root.isConnected) return;
    for (var i = 0; i < 4; i++) { var a = 260 * (target - x) - 15 * v; v += a / 240; x += v / 240; }
    paint(x);
    if (target >= MAX && !drag && !done && x >= MAX - 0.5) { finish(); return; }
    if (Math.abs(target - x) < 0.05 && Math.abs(v) < 0.05) { x = target; v = 0; paint(x); onRest(); return; }
    raf = requestAnimationFrame(frame);
  }
  function go(t) {
    target = t;
    if (rm) { x = t; v = 0; paint(x); onRest(); return; }
    if (!raf) raf = requestAnimationFrame(frame);
  }
  function onRest() { if (target >= MAX && !done && !drag) finish(); }
  function finish() {
    if(document.getElementById('copy').disabled){drag=null;reset();return;}
    document.getElementById('bill').hidden=false;
    window.dispatchEvent(new Event('room-calculated'));
    done = true;
    cancelAnimationFrame(raf); raf = 0;
    root.classList.remove('is-run');
    root.classList.add('is-done');
    x = DONE_W - TH - PAD * 2;
    paint(x);
    th.setAttribute('aria-valuetext', 'done');
    live.textContent = T.done;
    clearTimeout(tBack);
    tBack = setTimeout(reset, rm ? 1600 : 2800);
  }
  function reset() {
    if (!root.isConnected) return;
    done = false;
    root.classList.remove('is-done');
    root.classList.add('is-back');
    x = 0; v = 0; target = 0;
    paint(0);
    th.removeAttribute('aria-valuetext');
    live.textContent = '';
    setTimeout(function () { if (root.isConnected) root.classList.remove('is-back'); }, rm ? 0 : 700);
  }
  th.addEventListener('pointerdown', function (e) {
    if (e.button !== 0 || done) return;
    var r = root.getBoundingClientRect();
    drag = { x0: e.clientX, b: x, k: root.offsetWidth / (r.width || 1), lx: e.clientX, lt: performance.now(), vel: 0 };
    cancelAnimationFrame(raf); raf = 0; v = 0;
    root.classList.add('is-run');
    clearTimeout(tIdle);
    try { th.setPointerCapture(e.pointerId); } catch (er) {  }
  });
  th.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var now = performance.now(), dt = Math.max(1, now - drag.lt);
    drag.vel = drag.vel * 0.6 + ((e.clientX - drag.lx) * drag.k / dt) * 0.4;
    drag.lx = e.clientX; drag.lt = now;
    var raw = drag.b + (e.clientX - drag.x0) * drag.k;
    x = raw < 0 ? raw * 0.25 : raw > MAX ? MAX + (raw - MAX) * 0.15 : raw;
    paint(x);
    if (raw >= MAX) { drag = null; target = x; go(MAX); }
  });
  function up() {
    if (!drag) return;
    var fling = drag.vel * 160;
    drag = null;
    root.classList.remove('is-run');
    if (x + fling >= MAX * 0.9) go(MAX); else go(0);
  }
  th.addEventListener('pointerup', up);
  th.addEventListener('pointercancel', up);
  th.addEventListener('keydown', function (e) {
    if (done) return;
    var k = e.key, step = MAX / 4;
    if (k === 'Enter' || k === ' ' || k === 'End') { e.preventDefault(); go(MAX); return; }
    if (k === 'ArrowRight' || k === 'ArrowUp') { e.preventDefault(); go(Math.min(MAX, target + step)); }
    else if (k === 'ArrowLeft' || k === 'ArrowDown' || k === 'Home') { e.preventDefault(); go(k === 'Home' ? 0 : Math.max(0, target - step)); }
    else return;
    clearTimeout(tIdle);
    tIdle = setTimeout(function () { if (root.isConnected && !done && target < MAX) go(0); }, 1600);
  });
  paint(0);
})();

