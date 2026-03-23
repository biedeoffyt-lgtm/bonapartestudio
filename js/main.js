/* ══════════════════════════════════════════════════════
   BONAPARTE STUDIO — main.js
   Shared engine: cursor, stars, audio, particles, HUD
══════════════════════════════════════════════════════ */

// ══════════════════════════════════════════
// CURSEUR CUSTOM
// ══════════════════════════════════════════
const curEl = document.getElementById('cur');
const dotEl = document.getElementById('cur-dot');
let mx = window.innerWidth / 2, my = window.innerHeight / 2;
let cx = mx, cy = my;

document.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  dotEl.style.left = mx + 'px'; dotEl.style.top = my + 'px';
});
document.addEventListener('mousedown', () => curEl.classList.add('click'));
document.addEventListener('mouseup',   () => curEl.classList.remove('click'));

document.querySelectorAll('button,a,.card,.proj-card,.contact-link,.nav-links a,.footer-links a').forEach(el => {
  el.addEventListener('mouseenter', () => curEl.classList.add('big'));
  el.addEventListener('mouseleave', () => curEl.classList.remove('big'));
});

(function animCursor() {
  cx += (mx - cx) * 0.1;
  cy += (my - cy) * 0.1;
  curEl.style.left = (cx - 9) + 'px';
  curEl.style.top  = (cy - 9) + 'px';
  requestAnimationFrame(animCursor);
})();

// ══════════════════════════════════════════
// AUDIO ENGINE (WebAudio — zéro fichier ext)
// ══════════════════════════════════════════
let ac = null;
function getAC() {
  if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
function tone(freq, type, dur, vol, delay = 0, attack = 0.01) {
  try {
    const a = getAC();
    const o = a.createOscillator(), g = a.createGain();
    o.connect(g); g.connect(a.destination);
    o.type = type; o.frequency.setValueAtTime(freq, a.currentTime + delay);
    g.gain.setValueAtTime(0, a.currentTime + delay);
    g.gain.linearRampToValueAtTime(vol, a.currentTime + delay + attack);
    g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + delay + dur);
    o.start(a.currentTime + delay);
    o.stop(a.currentTime + delay + dur + 0.05);
  } catch(e) {}
}
function nz(dur, vol, delay = 0, freq = 200) {
  try {
    const a = getAC();
    const buf = a.createBuffer(1, a.sampleRate * dur, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1);
    const src = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter();
    src.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.5;
    src.connect(f); f.connect(g); g.connect(a.destination);
    g.gain.setValueAtTime(vol, a.currentTime + delay);
    g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + delay + dur);
    src.start(a.currentTime + delay);
    src.stop(a.currentTime + delay + dur + 0.05);
  } catch(e) {}
}

// Bibliothèque de sons
window.BS = {
  warn:    () => { tone(220,'sawtooth',.4,.18); tone(200,'sawtooth',.4,.18,.5); tone(220,'sawtooth',.4,.18,1); },
  enter:   () => { tone(600,'sine',.12,.18); tone(800,'sine',.15,.16,.1); tone(1000,'sine',.12,.14,.22); },
  sysOk:   () => tone(660,'sine',.1,.09),
  drum:    () => { tone(80,'sawtooth',.07,.25); nz(.06,.15); },
  intro: () => {
    tone(55,'sine',2.5,.12); tone(110,'sine',2.5,.08);
    tone(82,'sine',1.8,.1,1.0); tone(110,'sine',1.8,.08,1.2);
    tone(165,'sine',1.2,.1,1.8); tone(220,'sine',1,.1,2.2);
    tone(330,'sine',.8,.12,2.7); tone(440,'sine',.6,.14,3.1);
    tone(550,'sine',.4,.14,3.5); tone(660,'sine',.5,.16,3.8);
    nz(.12,.2,3.75);
    [440,550,660,880].forEach((f,i) => tone(f,'sine',1.5,.14,4.0+i*.04));
  },
  success: () => [440,550,660,880].forEach((f,i) => tone(f,'sine',.25,.14,i*.1)),
  nav:     () => tone(500,'sine',.08,.1),
  click:   () => { tone(400,'square',.06,.12); nz(.05,.08); },
  hover:   () => tone(800,'sine',.04,.04),
  beep:    (f=440) => tone(f,'sine',.12,.1),
  error:   () => { tone(220,'sawtooth',.15,.18); tone(180,'sawtooth',.2,.15,.1); },
  submit:  () => { tone(660,'sine',.15,.15); tone(880,'sine',.2,.15,.12); tone(1100,'sine',.3,.18,.26); },
  swipe:   () => { tone(300,'sine',.06,.08); tone(500,'sine',.08,.06,.05); },
  whoosh:  () => nz(.25,.12,0,400),
  rise:    () => { for(let i=0;i<8;i++) tone(200+i*60,'sine',.2,.08,i*.06); },
  chord:   () => [261,329,392,523].forEach((f,i) => tone(f,'sine',.8,.1,i*.02)),
};

// Activer l'audio au 1er clic
document.addEventListener('click', () => { try { getAC(); } catch(e) {} }, { once: true });

// ══════════════════════════════════════════
// CANVAS ÉTOILES 3D
// ══════════════════════════════════════════
const sc = document.getElementById('space-canvas');
const sctx = sc.getContext('2d');
let SW, SH, stars = [], nebulas = [];
let smx = window.innerWidth / 2, smy = window.innerHeight / 2;

document.addEventListener('mousemove', e => { smx = e.clientX; smy = e.clientY; });

function initStars() {
  SW = sc.width = window.innerWidth;
  SH = sc.height = window.innerHeight;
  stars = [];
  for (let i = 0; i < 380; i++) {
    stars.push({
      x: (Math.random() - .5) * SW * 3,
      y: (Math.random() - .5) * SH * 3,
      z: Math.random() * SW,
      pz: 0,
      sz: Math.random() * 1.8 + 0.2,
      gold: Math.random() < 0.18,
      spd: Math.random() * 0.5 + 0.15
    });
  }
  nebulas = [];
  for (let i = 0; i < 7; i++) {
    nebulas.push({
      x: Math.random() * SW, y: Math.random() * SH,
      r: Math.random() * 180 + 80,
      op: Math.random() * 0.032 + 0.007,
      hue: Math.random() < .5 ? 45 : 35
    });
  }
}
window.addEventListener('resize', initStars);
initStars();

let lastT = 0, fc = 0, fpsN = 60;
function drawStars(ts) {
  const dt = ts - lastT; lastT = ts;
  if (++fc % 30 === 0) { fpsN = Math.round(1000 / Math.max(1, dt)); }
  const hf = document.getElementById('hfps');
  const hp = document.getElementById('hparts');
  if (hf) hf.textContent = fpsN;
  if (hp) hp.textContent = stars.length;

  sctx.fillStyle = 'rgba(5,4,0,.22)';
  sctx.fillRect(0, 0, SW, SH);

  nebulas.forEach(n => {
    const g = sctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
    g.addColorStop(0, `hsla(${n.hue},65%,30%,${n.op})`);
    g.addColorStop(1, 'transparent');
    sctx.fillStyle = g; sctx.beginPath(); sctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); sctx.fill();
    n.x += Math.sin(ts * .00015 + n.y) * .12;
    n.y += Math.cos(ts * .00015 + n.x) * .09;
  });

  const ocx = SW / 2 + (smx - SW / 2) * .025;
  const ocy = SH / 2 + (smy - SH / 2) * .025;
  stars.forEach(s => {
    s.pz = s.z; s.z -= s.spd * (dt * .04);
    if (s.z <= 0) { s.z = SW; s.x = (Math.random() - .5) * SW * 3; s.y = (Math.random() - .5) * SH * 3; }
    const sx = ((s.x / s.z) * SW * .5) + ocx, sy = ((s.y / s.z) * SH * .5) + ocy;
    const px = ((s.x / s.pz) * SW * .5) + ocx, py = ((s.y / s.pz) * SH * .5) + ocy;
    const size = Math.max(0.1, (1 - s.z / SW) * s.sz * 3);
    const alpha = Math.min(1, (1 - s.z / SW) * 1.5);
    sctx.strokeStyle = s.gold ? `rgba(212,175,55,${alpha * .9})` : `rgba(200,190,165,${alpha * .55})`;
    sctx.lineWidth = size;
    sctx.beginPath(); sctx.moveTo(px, py); sctx.lineTo(sx, sy); sctx.stroke();
  });
  requestAnimationFrame(drawStars);
}
requestAnimationFrame(drawStars);

// ══════════════════════════════════════════
// PARTICULES CLIC
// ══════════════════════════════════════════
document.addEventListener('click', e => {
  BS.click();
  for (let i = 0; i < 18; i++) {
    const p = document.createElement('div');
    p.className = 'xp';
    const a = Math.random() * Math.PI * 2, d = Math.random() * 100 + 20;
    const sz = Math.random() * 4 + 1;
    p.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;width:${sz}px;height:${sz}px;background:${Math.random() < .6 ? '#D4AF37' : '#F5E17A'};transition:all ${.35 + Math.random() * .45}s ease-out;transform:translate(-50%,-50%);`;
    document.body.appendChild(p);
    requestAnimationFrame(() => {
      p.style.left = (e.clientX + Math.cos(a) * d) + 'px';
      p.style.top  = (e.clientY + Math.sin(a) * d) + 'px';
      p.style.opacity = '0';
      p.style.transform = 'translate(-50%,-50%) scale(0.1)';
    });
    setTimeout(() => p.remove(), 900);
  }
});

// Son hover sur tous les boutons
document.querySelectorAll('button, a').forEach(el => {
  el.addEventListener('mouseenter', () => BS.hover());
});

// ══════════════════════════════════════════
// FLASH
// ══════════════════════════════════════════
function flashW() {
  const f = document.getElementById('flash');
  f.style.transition = 'none'; f.style.opacity = '.8';
  setTimeout(() => { f.style.transition = 'opacity .25s'; f.style.opacity = '0'; }, 80);
}
function flashG() {
  const f = document.getElementById('flashgold');
  f.style.opacity = '.15';
  setTimeout(() => f.style.opacity = '0', 500);
}
window.flashW = flashW; window.flashG = flashG;

// ══════════════════════════════════════════
// HORLOGE + DATE
// ══════════════════════════════════════════
function updateTime() {
  const n = new Date();
  const t = n.toLocaleTimeString('fr-FR');
  const d = n.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
  ['hclock', 'lclock'].forEach(id => { const el = document.getElementById(id); if (el) el.textContent = t; });
  const hd = document.getElementById('hdate'); if (hd) hd.textContent = d;
}
updateTime(); setInterval(updateTime, 1000);

// ══════════════════════════════════════════
// TOAST
// ══════════════════════════════════════════
function showToast(msg, duration = 3000) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), duration);
}
window.showToast = showToast;

// ══════════════════════════════════════════
// SCROLL TOP BUTTON
// ══════════════════════════════════════════
window.addEventListener('scroll', () => {
  const btn = document.getElementById('topBtn');
  if (btn) btn.classList.toggle('show', window.scrollY > 300);
});

// ══════════════════════════════════════════
// SCROLL OBSERVER (sections + timeline)
// ══════════════════════════════════════════
function initScrollObserver() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.1 });
  document.querySelectorAll('.section, .tl-item, .fade-in').forEach(el => obs.observe(el));
}
window.initScrollObserver = initScrollObserver;

// ══════════════════════════════════════════
// COMPTEURS ANIMÉS
// ══════════════════════════════════════════
function initCounters(scope = document) {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.querySelectorAll('[data-target]').forEach(el => {
        const target = +el.dataset.target, suf = el.dataset.suffix || '';
        let s = null;
        (function anim(ts) {
          if (!s) s = ts;
          const prog = Math.min((ts - s) / 1800, 1);
          const ease = prog < .5 ? 2 * prog * prog : -1 + (4 - 2 * prog) * prog;
          el.textContent = Math.round(ease * target) + suf;
          if (prog < 1) requestAnimationFrame(anim);
          else BS.beep(440 + Math.random() * 200);
        })(performance.now());
      });
      obs.unobserve(e.target);
    });
  }, { threshold: 0.3 });
  scope.querySelectorAll('.stat-box, .counter-trigger').forEach(el => obs.observe(el));
}
window.initCounters = initCounters;

// ══════════════════════════════════════════
// NAV — ACTIVE LINK
// ══════════════════════════════════════════
function setActiveNav() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href') || '';
    if (href.includes(path) || (path === 'index.html' && href === 'index.html')) {
      a.classList.add('active');
    }
  });
}
setActiveNav();

// ══════════════════════════════════════════
// EAGLESVG (réutilisable)
// ══════════════════════════════════════════
window.EAGLE_SVG = `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <filter id="eg"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <linearGradient id="gg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#8B6914"/><stop offset="50%" stop-color="#D4AF37"/>
      <stop offset="75%" stop-color="#F5E17A"/><stop offset="100%" stop-color="#D4AF37"/>
    </linearGradient>
  </defs>
  <g filter="url(#eg)">
    <ellipse cx="50" cy="56" rx="13" ry="17" fill="url(#gg)"/>
    <circle cx="50" cy="33" r="10" fill="url(#gg)"/>
    <polygon points="50,38 43,44 50,47 57,44" fill="#5a3e00"/>
    <circle cx="54" cy="30" r="2.4" fill="#050400"/>
    <circle cx="54.7" cy="29.4" r="0.8" fill="#F5E17A"/>
    <path d="M37 50 Q6 26 1 55 Q16 50 30 63 Q34 57 37 50Z" fill="url(#gg)"/>
    <path d="M37 50 Q10 34 3 62 Q18 55 33 66Z" fill="#8B6914" opacity="0.5"/>
    <path d="M63 50 Q94 26 99 55 Q84 50 70 63 Q66 57 63 50Z" fill="url(#gg)"/>
    <path d="M63 50 Q90 34 97 62 Q82 55 67 66Z" fill="#8B6914" opacity="0.5"/>
    <path d="M43 73 Q50 83 57 73 Q53 78 50 80 Q47 78 43 73Z" fill="url(#gg)"/>
    <path d="M44 74 Q40 84 36 87 M44 74 Q43 85 40 89 M44 74 Q46 85 45 89" stroke="#8B6914" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M56 74 Q60 84 64 87 M56 74 Q57 85 60 89 M56 74 Q54 85 55 89" stroke="#8B6914" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M42 24 L44 16 L47 21 L50 14 L53 21 L56 16 L58 24Z" fill="url(#gg)"/>
    <circle cx="50" cy="14" r="2.2" fill="#F5E17A"/>
  </g>
</svg>`;
