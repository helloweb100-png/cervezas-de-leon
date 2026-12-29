/* =========================================================
   Cervezas de León · «Nivel de tarro»
   Un solo bucle rAF, revelados con respaldo por geometría,
   WhatsApp en una sola constante.
   ========================================================= */
(function () {
  'use strict';

  /* ---------- Constante única de WhatsApp ---------- */
  const WHATSAPP_NUMBER = "524771543162";

  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const wideMQ = window.matchMedia('(min-width: 900px)');
  const hasAnime = () => typeof window.anime === 'function';

  let vh = window.innerHeight;
  let vw = window.innerWidth;
  let docH = document.documentElement.scrollHeight;

  /* ---------- WhatsApp ---------- */
  function waLink(texto) {
    return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(texto);
  }
  function initWA() {
    if (!WHATSAPP_NUMBER) { root.classList.add('no-wa'); return; }
    $$('a[data-wa]').forEach(a => {
      a.href = waLink(a.dataset.waText || 'Hola, vi su página web.');
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }

  /* ---------- Estado abierto / cerrado (America/Mexico_City) ---------- */
  const HORARIOS = { 0: [12, 18], 1: [12, 21], 2: null, 3: [12, 21], 4: [12, 21], 5: [12, 22], 6: [12, 22] };
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const WK = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const hh = n => String(n).padStart(2, '0') + ':00';

  function mxNow() {
    try {
      const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
      const o = {};
      parts.forEach(p => { o[p.type] = p.value; });
      return { d: WK[o.weekday] ?? new Date().getDay(), h: (parseInt(o.hour, 10) % 24) + parseInt(o.minute, 10) / 60 };
    } catch (e) {
      const n = new Date();
      return { d: n.getDay(), h: n.getHours() + n.getMinutes() / 60 };
    }
  }
  function statusInfo() {
    const { d, h } = mxNow();
    const hoy = HORARIOS[d];
    if (hoy && h >= hoy[0] && h < hoy[1]) {
      return { open: true, text: 'Abierto ahora · cierra a las ' + hh(hoy[1]), d, h };
    }
    if (hoy && h < hoy[0]) {
      return { open: false, text: 'Cerrado ahora · abre hoy a las ' + hh(hoy[0]), d, h };
    }
    for (let k = 1; k <= 7; k++) {
      const nd = (d + k) % 7;
      const hs = HORARIOS[nd];
      if (hs) {
        const label = k === 1 ? 'mañana' : 'el ' + DIAS[nd];
        return { open: false, text: 'Cerrado ahora · abre ' + label + ' a las ' + hh(hs[0]), d, h };
      }
    }
    return { open: false, text: 'Cerrado ahora', d, h };
  }
  let nowLine = null;
  function updateStatus() {
    const s = statusInfo();
    $$('[data-status]').forEach(el => {
      el.textContent = s.text;
      const pill = el.closest('.pill');
      if (pill) { pill.classList.toggle('is-open', s.open); pill.classList.toggle('is-closed', !s.open); }
    });
    $$('#rows .row').forEach(r => r.classList.toggle('today', Number(r.dataset.d) === s.d));
    const row = $('#rows .row.today');
    if (row && HORARIOS[s.d]) {
      const track = $('.track', row);
      track.classList.add('has-now');
      if (!nowLine) { nowLine = document.createElement('i'); nowLine.className = 'now-line'; }
      if (nowLine.parentNode !== track) track.appendChild(nowLine);
      nowLine.style.left = (clamp((s.h - 12) / 10) * 100).toFixed(1) + '%';
      nowLine.style.display = (s.h >= 12 && s.h <= 22) ? '' : 'none';
    } else if (nowLine && nowLine.parentNode) {
      nowLine.parentNode.removeChild(nowLine);
    }
  }

  /* ---------- Ráfaga de burbujas (clic en CTA) ---------- */
  function burst(x, y) {
    if (reduce) return;
    for (let i = 0; i < 10; i++) {
      const b = document.createElement('span');
      const s = 5 + Math.random() * 9;
      b.className = 'pop';
      b.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + s + 'px;height:' + s + 'px';
      document.body.appendChild(b);
      const ang = Math.random() * Math.PI * 2;
      const dist = 40 + Math.random() * 70;
      const dx = Math.cos(ang) * dist;
      const dy = Math.sin(ang) * dist - 30;
      if (b.animate) {
        const an = b.animate([
          { transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 },
          { transform: 'translate(calc(-50% + ' + dx + 'px),calc(-50% + ' + dy + 'px)) scale(1)', opacity: 1, offset: .6 },
          { transform: 'translate(calc(-50% + ' + dx * 1.15 + 'px),calc(-50% + ' + (dy - 20) + 'px)) scale(1.6)', opacity: 0 }
        ], { duration: 700 + Math.random() * 300, easing: 'cubic-bezier(.16,1,.3,1)' });
        an.onfinish = () => b.remove();
      } else { b.remove(); }
    }
  }
  document.addEventListener('click', e => {
    const btn = e.target.closest && e.target.closest('.btn');
    if (btn) burst(e.clientX || btn.getBoundingClientRect().left + 20, e.clientY || btn.getBoundingClientRect().top + 20);
  });

  /* ---------- Cargador ---------- */
  const loader = $('#loader');
  let finished = false;
  function finishLoader() {
    if (finished) return;
    finished = true;
    if (loader) {
      loader.classList.add('done');
      setTimeout(() => { loader.style.display = 'none'; }, 700);
    }
    root.classList.add('ready');
    onReady();
  }
  function runLoader() {
    if (!loader) { finishLoader(); return; }
    const num = $('#ld-num'), msg = $('#ld-msg');
    const t0 = performance.now();
    const DUR = 1700;
    function step(now) {
      if (finished) return;
      const el = now - t0;
      const pct = Math.min(100, Math.round(el / DUR * 100));
      if (num) num.textContent = pct;
      if (msg) msg.textContent = pct <= 33 ? 'Destapando…' : pct <= 66 ? 'Enfriando…' : 'Sirviendo…';
      if (pct >= 100 && (document.readyState === 'complete' || el >= 1900)) { finishLoader(); return; }
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
    setTimeout(finishLoader, 2100);
  }

  function onReady() {
    // Subrayado SVG del hero con anime.js (si no hay anime.js queda visible)
    const path = $('#ul-path');
    if (path && hasAnime() && !reduce) {
      try {
        window.anime({ targets: path, strokeDashoffset: [window.anime.setDashoffset, 0], duration: 1300, delay: 500, easing: 'easeInOutSine', complete: () => { path.style.strokeDasharray = 'none'; path.style.strokeDashoffset = '0'; } });
      } catch (e) { /* sin animación */ }
    }
    setTimeout(sweepReveal, 60);
    setTimeout(sweepReveal, 900);
  }

  /* ---------- Revelados ---------- */
  const revealEls = $$('[data-reveal]');
  const revealed = new Set();
  function canReveal(el) {
    return !(el.closest('.hero') && !root.classList.contains('ready'));
  }
  function reveal(el) {
    if (revealed.has(el) || !canReveal(el)) return;
    revealed.add(el);
    el.classList.add('is-in');
    if (el.classList.contains('b-a')) startTemp();
  }
  function sweepReveal() {
    for (let i = 0; i < revealEls.length; i++) {
      const el = revealEls[i];
      if (revealed.has(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.94 && r.bottom > 0) reveal(el);
    }
  }
  let sweepQueued = false;
  function queueSweep() {
    if (sweepQueued) return;
    sweepQueued = true;
    requestAnimationFrame(() => { sweepQueued = false; sweepReveal(); });
  }
  function initReveal() {
    if (reduce) { revealEls.forEach(el => { el.classList.add('is-in'); revealed.add(el); }); startTemp(); return; }
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        entries.forEach(en => { if (en.isIntersecting) { reveal(en.target); } });
      }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
      revealEls.forEach(el => io.observe(el));
    }
    window.addEventListener('scroll', queueSweep, { passive: true });
    window.addEventListener('resize', queueSweep);
    setTimeout(sweepReveal, 2000);
    setTimeout(sweepReveal, 3500);
    sweepReveal();
  }

  /* ---------- Contador de temperatura (bento A) ---------- */
  let tempStarted = false;
  function startTemp() {
    if (tempStarted) return;
    tempStarted = true;
    const el = $('#temp-num');
    if (!el) return;
    if (reduce) { el.textContent = '04'; return; }
    const obj = { v: 25 };
    const paint = () => { el.textContent = String(Math.round(obj.v)).padStart(2, '0'); };
    if (hasAnime()) {
      window.anime({ targets: obj, v: 4, duration: 2000, easing: 'easeOutExpo', update: paint, complete: () => { obj.v = 4; paint(); } });
    } else {
      const t0 = performance.now();
      (function s(n) {
        const t = clamp((n - t0) / 2000);
        obj.v = lerp(25, 4, easeOutCubic(t)); paint();
        if (t < 1) requestAnimationFrame(s);
      })(t0);
    }
  }

  /* ---------- Manifiesto: palabras ---------- */
  let words = [];
  function splitWords() {
    const el = $('#mf-text');
    if (!el || reduce) return;
    const frag = document.createDocumentFragment();
    el.childNodes.forEach(n => {
      const hl = n.nodeType === 1 && n.tagName === 'STRONG';
      (n.textContent || '').split(/(\s+)/).forEach(tok => {
        if (!tok) return;
        if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(' ')); return; }
        const s = document.createElement('span');
        s.className = 'w' + (hl ? ' hl' : '');
        s.textContent = tok;
        frag.appendChild(s);
        words.push(s);
      });
    });
    el.textContent = '';
    el.appendChild(frag);
  }

  /* ---------- Modos fijados (sticky) ---------- */
  const secManifesto = $('#manifiesto');
  const secArrive = $('#llegada');
  const secFam = $('#familias');
  const secTour = $('#tour');
  let famCur = -1;
  function applyModes() {
    const wide = wideMQ.matches && !reduce;
    if (secManifesto) secManifesto.classList.toggle('pinmode', !reduce);
    if (secArrive) secArrive.classList.toggle('pinmode', !reduce);
    if (secFam) { const was = secFam.classList.contains('pinmode'); secFam.classList.toggle('pinmode', wide); if (wide && !was) { famCur = -1; } if (!wide) { $$('.chap', secFam).forEach(c => c.classList.remove('on', 'cur')); } }
    if (secTour) { secTour.classList.toggle('pinmode', wide); if (!wide) { const ring = $('#ring'); if (ring) ring.style.transform = ''; } }
    docH = document.documentElement.scrollHeight;
  }

  /* ---------- Progresos ---------- */
  function pinProgress(el) {
    const r = el.getBoundingClientRect();
    const d = r.height - vh;
    return d > 0 ? clamp(-r.top / d) : 0;
  }
  function viewProgress(el) {
    const r = el.getBoundingClientRect();
    return clamp((vh - r.top) / (vh + r.height));
  }

  /* ---------- Familias ---------- */
  const famChaps = secFam ? $$('.chap', secFam) : [];
  const famIdx = secFam ? $$('.fam-index li', secFam) : [];
  const famCounter = $('#fam-counter');
  const famSweep = $('.fam-sweep');
  const famPin = $('#fam-pin');
  function setFam(idx) {
    famChaps.forEach((c, i) => { c.classList.toggle('on', i <= idx); c.classList.toggle('cur', i === idx); });
    if (famCounter) famCounter.textContent = '0' + (idx + 1) + '/03';
    if (famSweep) { famSweep.classList.remove('go'); void famSweep.offsetWidth; famSweep.classList.add('go'); }
    famCur = idx;
  }
  function updateFam() {
    if (!secFam || !secFam.classList.contains('pinmode') || !famPin) return;
    const r = famPin.getBoundingClientRect();
    if (r.bottom < -vh || r.top > vh * 2) return;
    const p = pinProgress(famPin);
    const idx = p < 1 / 3 ? 0 : p < 2 / 3 ? 1 : 2;
    if (idx !== famCur) setFam(idx);
    famIdx.forEach((li, i) => li.style.setProperty('--f', clamp(p * 3 - i).toFixed(3)));
  }

  /* ---------- Tour 3D ---------- */
  const ring = $('#ring');
  const panels = ring ? $$('.panel', ring) : [];
  const tourPin = $('#tour-pin');
  const tourCap = $('#tour-cap');
  let frontIdx = -1;
  panels.forEach((p, i) => p.style.setProperty('--i', i));
  function updateTour(t) {
    if (!secTour || !secTour.classList.contains('pinmode') || !tourPin) return;
    const r = tourPin.getBoundingClientRect();
    if (r.bottom < -vh * 0.5 || r.top > vh * 1.5) return;
    const p = pinProgress(tourPin);
    const ang = -p * 300 + (t / 1000) * 2.5;
    ring.style.transform = 'rotateX(-6deg) rotateY(' + ang.toFixed(2) + 'deg)';
    let best = 0, bestD = 999;
    panels.forEach((pn, i) => {
      const a = (((i * 45 + ang) % 360) + 540) % 360 - 180;
      const d = Math.abs(a);
      pn.style.setProperty('--o', (0.28 + 0.72 * Math.max(0, Math.cos(a * Math.PI / 180))).toFixed(2));
      if (d < bestD) { bestD = d; best = i; }
    });
    if (best !== frontIdx) {
      frontIdx = best;
      panels.forEach((pn, i) => pn.classList.toggle('front', i === best));
      if (tourCap) tourCap.textContent = '0' + (best + 1) + ' / 08 — ' + panels[best].dataset.cap;
    }
  }
  function initTourDots() {
    const dots = $('#tour-dots');
    if (!dots || !ring) return;
    panels.forEach(() => { dots.appendChild(document.createElement('i')); });
    const ds = $$('i', dots);
    if (ds[0]) ds[0].classList.add('on');
    ring.addEventListener('scroll', () => {
      if (secTour.classList.contains('pinmode')) return;
      const first = panels[0], second = panels[1];
      const step = second.offsetLeft - first.offsetLeft || 1;
      const idx = clamp(Math.round(ring.scrollLeft / step), 0, panels.length - 1);
      ds.forEach((d, i) => d.classList.toggle('on', i === idx));
    }, { passive: true });
  }

  /* ---------- Llegada (zoom de fachada) ---------- */
  const arriveStage = secArrive ? $('.arrive-stage', secArrive) : null;
  function updateArrive() {
    if (!secArrive || !secArrive.classList.contains('pinmode')) return;
    const r = secArrive.getBoundingClientRect();
    if (r.bottom < -vh || r.top > vh * 2) return;
    const p = pinProgress(secArrive);
    const e = easeOutCubic(clamp(p / 0.8));
    const ixMax = vw < 700 ? 11 : 28;
    arriveStage.style.setProperty('--iy', ((1 - e) * 22).toFixed(2) + '%');
    arriveStage.style.setProperty('--ix', ((1 - e) * ixMax).toFixed(2) + '%');
    arriveStage.style.setProperty('--r', ((1 - e) * 40).toFixed(1) + 'px');
    arriveStage.style.setProperty('--zs', (1.25 - 0.25 * e).toFixed(3));
    arriveStage.style.setProperty('--ti', clamp(1 - p / 0.4).toFixed(3));
    arriveStage.style.setProperty('--inf', clamp((p - 0.7) / 0.2).toFixed(3));
  }

  /* ---------- Scrub genérico ---------- */
  const scrubEls = $$('[data-scrub]');
  const scrubLast = new WeakMap();
  function updateScrub() {
    scrubEls.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -vh * 0.5 || r.top > vh * 1.5) return;
      const mode = el.dataset.scrub;
      let p = 0;
      if (mode === 'out') p = clamp(-r.top / Math.max(1, r.height));
      else if (mode === 'pin') p = pinProgress(el);
      else p = viewProgress(el);
      const k = Math.round(p * 1000);
      if (scrubLast.get(el) === k) return;
      scrubLast.set(el, k);
      el.style.setProperty('--p', (k / 1000).toString());
      if (el.id === 'inicio') el.style.setProperty('--hp', (k / 1000).toString());
      if (el === secManifesto) updateWords(p);
    });
  }
  function updateWords(p) {
    if (!words.length || !secManifesto.classList.contains('pinmode')) return;
    const N = words.length;
    words.forEach((w, i) => {
      const t = clamp((p * 1.15 * N - i) / 2);
      w.style.opacity = (0.14 + 0.86 * t).toFixed(3);
      w.style.transform = 'translateY(' + ((1 - t) * 6).toFixed(2) + 'px)';
    });
    const cta = $('#mf-cta');
    if (cta) cta.classList.toggle('show', p > 0.9);
  }

  /* ---------- Marquesinas aceleradas por scroll ---------- */
  let mqAnims = [];
  function initMarquee() {
    if (reduce) return;
    $$('[data-mq]').forEach(t => {
      if (t.getAnimations) {
        const a = t.getAnimations()[0];
        if (a) mqAnims.push(a);
      }
    });
  }
  let curRate = 1;
  function updateMarquee(vel) {
    if (!mqAnims.length) return;
    const target = 1 + Math.min(Math.abs(vel), 90) * 0.05;
    curRate = lerp(curRate, target, 0.12);
    if (Math.abs(curRate - 1) < 0.01 && target === 1) curRate = 1;
    mqAnims.forEach(a => { try { a.updatePlaybackRate ? a.updatePlaybackRate(curRate) : (a.playbackRate = curRate); } catch (e) { /* ignorar */ } });
  }

  /* ---------- Header, nav, tubo ---------- */
  const hdr = $('#hdr');
  const navLinks = $$('.nav a');
  const navInd = $('.nav-ind');
  const navSecs = navLinks.map(a => $(a.getAttribute('href')));
  let navActive = -2;
  function updateNav() {
    hdr.classList.toggle('scrolled', window.scrollY > 40);
    let act = -1;
    navSecs.forEach((s, i) => {
      if (!s) return;
      const r = s.getBoundingClientRect();
      if (r.top <= vh * 0.4 && r.bottom > vh * 0.4) act = i;
    });
    if (act !== navActive) {
      navActive = act;
      navLinks.forEach((a, i) => a.classList.toggle('active', i === act));
      if (navInd) {
        if (act >= 0 && navLinks[act].offsetWidth) {
          navInd.style.width = navLinks[act].offsetWidth + 'px';
          navInd.style.transform = 'translateX(' + navLinks[act].offsetLeft + 'px)';
        } else navInd.style.width = '0px';
      }
    }
  }
  const tubeLabel = $('#tube-label');
  let lastPct = -1;

  /* ---------- Burbujas del hero (canvas) ---------- */
  const cv = $('#bubbles');
  const ctx = cv && cv.getContext ? cv.getContext('2d') : null;
  const hero = $('#inicio');
  let parts = [], cw = 0, ch = 0, dpr = 1;
  const mouse = { x: -999, y: -999 };
  let sprite = null;
  function makeSprite() {
    sprite = document.createElement('canvas');
    sprite.width = sprite.height = 64;
    const g = sprite.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,247,220,.95)');
    gr.addColorStop(.45, 'rgba(255,231,176,.5)');
    gr.addColorStop(.8, 'rgba(245,166,35,.22)');
    gr.addColorStop(1, 'rgba(245,166,35,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
  }
  function sizeCanvas() {
    if (!ctx || !hero) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = hero.clientWidth; ch = hero.clientHeight;
    cv.width = cw * dpr; cv.height = ch * dpr;
    const n = vw < 700 ? 32 : 70;
    parts = [];
    for (let i = 0; i < n; i++) {
      const r = 2 + Math.random() * 7;
      parts.push({ x: Math.random() * cw, y: Math.random() * ch, r, vy: 14 + r * 4 + Math.random() * 10, ph: Math.random() * 6.28, amp: 8 + Math.random() * 22, sp: .4 + Math.random() * .8, ox: 0, oy: 0, depth: r / 9 });
    }
  }
  let lastT = 0;
  function drawBubbles(t, dt) {
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    const sy = window.scrollY;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      p.y -= p.vy * dt;
      if (p.y < -20) { p.y = ch + 20; p.x = Math.random() * cw; }
      let tx = 0, ty = 0;
      const px = p.x + Math.sin(t * 0.001 * p.sp + p.ph) * p.amp;
      const py = p.y + sy * p.depth * 0.15;
      const dx = px - mouse.x, dy = py - mouse.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < 16900 && d2 > 1) {
        const d = Math.sqrt(d2);
        const f = (130 - d) / 130;
        tx = dx / d * f * 60; ty = dy / d * f * 60;
      }
      p.ox = lerp(p.ox, tx, 0.08); p.oy = lerp(p.oy, ty, 0.08);
      const size = p.r * 5;
      ctx.globalAlpha = 0.45 + p.depth * 0.5;
      ctx.drawImage(sprite, px + p.ox - size / 2, py + p.oy - size / 2, size, size);
    }
    ctx.globalAlpha = 1;
  }

  /* ---------- Cursor, magnetismo, brillo de tarjetas ---------- */
  let halo = null, hx = 0, hy = 0, mx = 0, my = 0;
  function initPointer() {
    if (!finePointer || reduce) return;
    halo = document.createElement('div');
    halo.className = 'halo';
    halo.setAttribute('aria-hidden', 'true');
    document.body.appendChild(halo);
    window.addEventListener('pointermove', e => {
      mx = e.clientX; my = e.clientY;
      if (hero) {
        const r = hero.getBoundingClientRect();
        mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
        const tilt = $('#glass-tilt');
        if (tilt && r.bottom > 0 && r.top < vh) {
          const nx = (e.clientX / vw - .5) * 2, ny = (e.clientY / vh - .5) * 2;
          tilt.style.setProperty('--ry', (nx * 10).toFixed(2) + 'deg');
          tilt.style.setProperty('--rx', (-ny * 8).toFixed(2) + 'deg');
        }
      }
      const g = e.target.closest && e.target.closest('.glow');
      if (g) {
        const r = g.getBoundingClientRect();
        g.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        g.style.setProperty('--my', (e.clientY - r.top) + 'px');
      }
      const m = e.target.closest && e.target.closest('.magnetic');
      if (m) {
        const r = m.getBoundingClientRect();
        const dx = clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2), -1, 1) * 8;
        const dy = clamp((e.clientY - (r.top + r.height / 2)) / (r.height / 2), -1, 1) * 8;
        m.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
      }
      const hov = e.target.closest && e.target.closest('a,button,.plan');
      halo.classList.toggle('big', !!hov);
    }, { passive: true });
    document.addEventListener('pointerout', e => {
      const m = e.target.closest && e.target.closest('.magnetic');
      if (m) m.style.transform = '';
    });
    document.addEventListener('mouseleave', () => { mouse.x = mouse.y = -999; });
  }

  /* ---------- Bucle principal ---------- */
  let lastY = window.scrollY, vel = 0;
  let frame = 0;
  function tick(t) {
    const dt = Math.min(0.05, (t - lastT) / 1000 || 0.016);
    lastT = t;
    const y = window.scrollY;
    const raw = y - lastY; lastY = y;
    vel = lerp(vel, raw, 0.2);
    const sp = clamp(y / Math.max(1, docH - vh));
    root.style.setProperty('--sp', sp.toFixed(4));
    const pct = Math.round(sp * 100);
    if (pct !== lastPct) { lastPct = pct; if (tubeLabel) tubeLabel.textContent = 'NIVEL ' + pct + ' %'; }

    updateScrub();
    updateFam();
    updateTour(t);
    updateArrive();
    updateMarquee(vel);
    if (frame % 6 === 0) updateNav();
    if (frame % 3 === 0 && footBig) {
      const r = footBig.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) footBig.style.setProperty('--p', clamp((vh - r.top) / (vh * 0.7 + r.height)).toFixed(3));
    }
    if (ctx && hero && sprite) {
      const hr = hero.getBoundingClientRect();
      if (hr.bottom > 0 && hr.top < vh) drawBubbles(t, dt);
    }
    if (halo) {
      hx = lerp(hx, mx, 0.12); hy = lerp(hy, my, 0.12);
      halo.style.transform = 'translate(' + hx.toFixed(1) + 'px,' + hy.toFixed(1) + 'px)';
    }
    frame++;
    requestAnimationFrame(tick);
  }
  const footBig = $('#foot-big');

  /* ---------- Menú móvil ---------- */
  function initMenu() {
    const burger = $('#burger'), menu = $('#menu');
    if (!burger || !menu) return;
    const set = open => {
      root.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      menu.setAttribute('aria-hidden', String(!open));
    };
    burger.addEventListener('click', () => set(!root.classList.contains('menu-open')));
    $$('a', menu).forEach(a => a.addEventListener('click', () => set(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
    window.addEventListener('resize', () => { if (window.innerWidth >= 1024) set(false); });
  }

  /* ---------- Rotador de palabras (bento B) ---------- */
  function initRot() {
    const spans = $$('#rot span');
    if (spans.length < 2 || reduce) return;
    let i = 0;
    setInterval(() => {
      const prev = spans[i];
      i = (i + 1) % spans.length;
      prev.classList.remove('on'); prev.classList.add('out');
      spans[i].classList.add('on');
      setTimeout(() => {
        prev.style.transition = 'none';
        prev.classList.remove('out');
        void prev.offsetWidth;
        prev.style.transition = '';
      }, 760);
    }, 2400);
  }

  /* ---------- Elige tu plan ---------- */
  const PLANES = {
    carnita: { nombre: 'Carnita con los cuates', t: 'Lager clara, bien fría.', p: 'Ligeras, refrescantes y fáciles de compartir. Lo que primero se acaba en la mesa.', m: ['Tecate', 'Indio', 'Dos Equis', 'Carta Blanca'], c: '#FFD36B' },
    partido: { nombre: 'Partido y botana', t: 'Ligeras en lata.', p: 'Para aguantar los noventa minutos y el tiempo extra.', m: ['Miller Lite', 'Amstel Ultra', 'Tecate Light'], c: '#FFC24A' },
    cena: { nombre: 'Cena o plan tranquilo', t: 'Importadas con buen paso.', p: 'Más cuerpo y carácter para acompañar la plática.', m: ['Heineken', 'Estrella Galicia', 'Blue Moon con naranja'], c: '#F5A623' },
    probar: { nombre: 'Quiero probar algo nuevo', t: 'Artesanal, para descubrir.', p: 'Sabores que no vienen en la lata de siempre. Pregúntanos cuáles tenemos hoy.', m: ['Picudo (American Pale Ale)', 'La repisa artesanal'], c: '#9A5510' }
  };
  let typeTimer = null;
  function initElige() {
    const radios = $$('input[name="plan"]');
    if (!radios.length) return;
    const title = $('#res-title'), text = $('#res-text'), chips = $('#res-chips'), cta = $('#res-cta');
    const liq = $('#mg-liq'), glass = $('.mini-glass');
    radios.forEach(r => r.addEventListener('change', () => {
      const pl = PLANES[r.value];
      if (!pl) return;
      title.textContent = pl.t;
      chips.innerHTML = '';
      pl.m.forEach(m => { const li = document.createElement('li'); li.textContent = m; chips.appendChild(li); });
      liq.style.fill = pl.c;
      liq.style.transform = 'translateY(6%)';
      glass.classList.add('full');
      clearInterval(typeTimer);
      if (reduce) { text.textContent = pl.p; }
      else {
        text.textContent = '';
        let i = 0;
        typeTimer = setInterval(() => {
          i++;
          text.textContent = pl.p.slice(0, i);
          if (i >= pl.p.length) clearInterval(typeTimer);
        }, 18);
      }
      if (WHATSAPP_NUMBER) {
        cta.hidden = false;
        cta.dataset.waText = 'Hola, vi su página. Mi plan: ' + pl.nombre + '. ¿Tienen ' + pl.m.join(', ') + ' hoy?';
        cta.href = waLink(cta.dataset.waText);
        cta.target = '_blank'; cta.rel = 'noopener';
      }
    }));
  }

  /* ---------- Preguntas ---------- */
  function initFaq() {
    $$('#faq .qa').forEach(qa => {
      const btn = $('button', qa);
      btn.addEventListener('click', () => {
        const open = !qa.classList.contains('open');
        qa.classList.toggle('open', open);
        btn.setAttribute('aria-expanded', String(open));
      });
    });
  }

  /* ---------- Formulario → WhatsApp ---------- */
  function initForm() {
    const form = $('#form');
    if (!form) return;
    const nombre = $('#f-nombre'), tipo = $('#f-tipo'), plan = $('#f-plan');
    const err = $('#err-nombre'), status = $('#form-status'), send = $('#f-send');
    nombre.addEventListener('input', () => { nombre.closest('.field').classList.remove('invalid'); err.textContent = ''; });
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!WHATSAPP_NUMBER) return;
      const n = nombre.value.trim();
      if (n.length < 2) {
        nombre.closest('.field').classList.add('invalid');
        err.textContent = 'Dinos tu nombre para saludarte bien.';
        nombre.focus();
        return;
      }
      const extra = plan.value.trim();
      const msg = 'Hola, soy ' + n + '. Me interesa: ' + tipo.value + '. ' + (extra ? extra + '. ' : '') + 'Vi su página web.';
      const r = send.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2);
      status.textContent = '¡Listo! Abriendo WhatsApp…';
      const url = waLink(msg);
      setTimeout(() => {
        const w = window.open(url, '_blank', 'noopener');
        if (!w) window.location.href = url;
      }, 700);
    });
  }

  /* ---------- WhatsApp flotante: burbuja ---------- */
  function initFab() {
    const tip = $('#wa-tip');
    if (!tip || !WHATSAPP_NUMBER) return;
    setTimeout(() => tip.classList.add('show'), 4000);
    setTimeout(() => tip.classList.remove('show'), 10000);
  }

  /* ---------- Pie ---------- */
  function initFoot() {
    const y = $('#year');
    if (y) y.textContent = new Date().getFullYear();
    const top = $('#to-top');
    if (top) top.addEventListener('click', e => {
      const r = top.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2);
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  }

  /* ---------- Resize ---------- */
  let rzT = null;
  window.addEventListener('resize', () => {
    clearTimeout(rzT);
    rzT = setTimeout(() => {
      vh = window.innerHeight; vw = window.innerWidth;
      applyModes();
      sizeCanvas();
      scrubEls.forEach(el => scrubLast.delete(el));
      updateNav();
    }, 120);
  });
  window.addEventListener('load', () => { docH = document.documentElement.scrollHeight; sizeCanvas(); queueSweep(); });

  /* ---------- Arranque ---------- */
  function init() {
    initWA();
    updateStatus();
    setInterval(updateStatus, 60000);
    splitWords();
    applyModes();
    initReveal();
    initMarquee();
    initTourDots();
    initMenu();
    initRot();
    initElige();
    initFaq();
    initForm();
    initFab();
    initFoot();
    initPointer();
    if (ctx && hero) {
      makeSprite();
      sizeCanvas();
      if (reduce) drawBubbles(0, 0);
    }
    if (!reduce) requestAnimationFrame(tick);
    else {
      // Movimiento reducido: un solo cálculo estático
      updateScrub(); updateNav();
      window.addEventListener('scroll', () => { updateScrub(); updateNav(); }, { passive: true });
    }
    runLoader();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
