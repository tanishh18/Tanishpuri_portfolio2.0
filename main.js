const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const isMobile = () => innerWidth <= 900;
const ICON = (slug) => `https://cdn.simpleicons.org/${slug}/2a1d14`;

const mouse = { x: innerWidth / 2, y: innerHeight / 2, nx: 0, ny: 0 };
addEventListener('pointermove', (e) => {
  mouse.x = e.clientX; mouse.y = e.clientY;
  mouse.nx = (e.clientX / innerWidth) * 2 - 1; mouse.ny = (e.clientY / innerHeight) * 2 - 1;
}, { passive: true });

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- split hero letters (hover makes them hop) ---------- */
let chi = 0;
$$('.hero-title .split').forEach((el) => {
  el.innerHTML = [...el.textContent].map((c) => `<span class="ch" style="--i:${chi++}">${c}</span>`).join('');
});
$$('.hero-title .ch').forEach((c) => {
  c.addEventListener('pointerenter', () => { if (!document.body.classList.contains('intro-done')) return; c.classList.remove('hop'); void c.offsetWidth; c.classList.add('hop'); });
  c.addEventListener('animationend', () => c.classList.remove('hop'));
});

/* ---------- split section headings into words ---------- */
$$('.split-words').forEach((h) => {
  let wi = 0;
  const walk = (node) => [...node.childNodes].forEach((n) => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(' '); return; }
        const w = document.createElement('span'); w.className = 'w';
        w.innerHTML = `<span style="--wi:${wi++}">${part}</span>`; frag.append(w);
      });
      n.replaceWith(frag);
    } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
  });
  walk(h);
});

/* ---------- loader -> intro ---------- */
const loader = $('#loader');
const startIntro = () => {
  document.body.classList.add('ready');
  setTimeout(() => document.body.classList.add('intro-done'), 1900);
};
(async () => {
  const fonts = Promise.race([document.fonts?.ready ?? Promise.resolve(), wait(1500)]);
  if (reduce) { loader.classList.add('gone'); await fonts; startIntro(); return; }
  const ldNum = $('#ldNum'), t0 = performance.now(), D = 1150;
  const step = () => {
    const k = clamp((performance.now() - t0) / D, 0, 1);
    ldNum.textContent = String(Math.round(k * 100)).padStart(2, '0');
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  await wait(D);
  await fonts;
  loader.classList.add('done');
  setTimeout(startIntro, 300);
  setTimeout(() => loader.classList.add('gone'), 1200);
})();
$('#year').textContent = new Date().getFullYear();

/* ---------- ticker: duplicate for a seamless loop ---------- */
const tt = $('#tickerTrack'); tt.innerHTML += tt.innerHTML;

/* ---------- kit data ---------- */
const KIT = [
  ['Languages & frameworks', [['Python', 'python'], ['Java', 'openjdk'], ['C++', 'cplusplus'], ['JavaScript', 'javascript'], ['React', 'react'], ['Node.js', 'nodedotjs'], ['Express', 'express'], ['FastAPI', 'fastapi'], ['Spring Boot', 'springboot'], ['HTML', 'html5'], ['CSS', 'css']]],
  ['AI & data stores', [['Gemini API', 'googlegemini'], ['RAG'], ['ChromaDB'], ['pgvector'], ['PostgreSQL', 'postgresql'], ['MongoDB', 'mongodb'], ['MySQL', 'mysql']]],
  ['Data & analytics', [['Pandas', 'pandas'], ['NumPy', 'numpy'], ['SciPy', 'scipy'], ['Matplotlib'], ['Tableau'], ['Power BI'], ['Excel']]],
  ['Tools', [['Git', 'git'], ['GitHub', 'github'], ['Docker', 'docker'], ['Figma', 'figma'], ['Postman', 'postman'], ['VS Code']]],
  ['CS fundamentals', [['DSA'], ['OOP'], ['DBMS'], ['Computer Networks'], ['Operating Systems']]],
];
const icon = (slug) => slug
  ? `<img src="${ICON(slug)}" alt="" loading="lazy" onerror="this.outerHTML='<svg><use href=&quot;#i-code&quot;/></svg>'">`
  : `<svg><use href="#i-code"/></svg>`;
$('#kitList').innerHTML = KIT.map(([g, items]) => `
  <div class="kit-group"><h4>${g}</h4><div class="kit-items">${items.map(([n, s]) => `<span class="kit-item">${icon(s)}${n}</span>`).join('')}</div></div>`).join('');

/* ---------- nav ---------- */
const nav = $('#nav'), menuBtn = $('#menuBtn');
const navLinks = $$('.links a');
menuBtn.addEventListener('click', () => { const o = nav.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', o); });
navLinks.forEach((a) => a.addEventListener('click', () => { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false); }));
const sio = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-45% 0px -54% 0px' });
$$('main section[id]').forEach((s) => sio.observe(s));

/* ---------- reveal + counters ---------- */
const rio = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); }
}), { threshold: 0.12 });
$$('[data-reveal]').forEach((el, i) => { el.style.transitionDelay = ((i % 3) * 0.08) + 's'; rio.observe(el); });

const cio = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  cio.unobserve(e.target);
  const end = +e.target.dataset.count, t0 = performance.now() + 500;
  const step = (t) => {
    const k = clamp((t - t0) / 1400, 0, 1);
    e.target.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))).toLocaleString('en-US');
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}), { threshold: 0.6 });
$$('[data-count]').forEach((el) => cio.observe(el));

/* ---------- pointer: ball cursor, magnetic, tilt ---------- */
const ballCursor = $('#ballCursor');
if (finePointer) {
  document.body.classList.add('has-cursor');
  document.addEventListener('pointerover', (e) => ballCursor.classList.toggle('big', !!e.target.closest('a,button,.kit-item')));
}
$$('.magnetic').forEach((b) => {
  b.addEventListener('pointermove', (e) => {
    const r = b.getBoundingClientRect();
    b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
  });
  b.addEventListener('pointerleave', () => (b.style.transform = ''));
});
if (finePointer) $$('[data-tilt]').forEach((c) => {
  const base = getComputedStyle(c).transform === 'none' ? '' : c.classList.contains('player-card') ? ' rotate(-3deg)' : '';
  c.addEventListener('pointermove', (e) => {
    const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
    c.style.transform = `perspective(1000px) rotateX(${-py * 8}deg) rotateY(${px * 10}deg)${base}`;
  });
  c.addEventListener('pointerleave', () => (c.style.transform = ''));
});

/* ---------- copy email + clock ---------- */
$('#copyEmail').addEventListener('click', async (e) => {
  const btn = e.currentTarget, label = btn.querySelector('span'), use = $('#copyIc use');
  try {
    await navigator.clipboard.writeText(btn.dataset.email);
    label.textContent = 'Copied!'; use.setAttribute('href', '#i-check');
    setTimeout(() => { label.textContent = btn.dataset.email; use.setAttribute('href', '#i-copy'); }, 1800);
  } catch { location.href = 'mailto:' + btn.dataset.email; }
});
const clock = $('#clock');
const tickClock = () => (clock.textContent = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }));
tickClock(); setInterval(tickClock, 15000);

addEventListener('scroll', () => nav.classList.toggle('solid', scrollY > 40), { passive: true });

/* ---------- text scramble helper ---------- */
const scrambler = (el) => {
  const glyphs = '!<>-_\\/[]{}=+*^?#01';
  let raf = 0;
  return (to) => {
    if (el.textContent === to) return;
    cancelAnimationFrame(raf);
    if (reduce) { el.textContent = to; return; }
    const from = el.textContent, len = Math.max(from.length, to.length), t0 = performance.now(), D = 700;
    const tick = () => {
      const k = (performance.now() - t0) / D;
      let out = '';
      for (let i = 0; i < len; i++) {
        const r = i / len;
        out += k > r + 0.25 ? (to[i] || '') : k > r ? (to[i] === ' ' ? ' ' : glyphs[(Math.random() * glyphs.length) | 0]) : (from[i] || '');
      }
      el.textContent = out;
      if (k < 1.3) raf = requestAnimationFrame(tick); else el.textContent = to;
    };
    tick();
  };
};

/* ---------- rotating word in the hero ---------- */
(() => {
  const set = scrambler($('#rot').firstElementChild);
  const words = ['RAG pipelines', 'payment systems', 'ML research tools', 'full-stack products', 'data dashboards'];
  let i = 0;
  if (!reduce) setInterval(() => { i = (i + 1) % words.length; set(words[i]); }, 2600);
})();

/* ---------- orange hero tag follows the photo: engineer <-> player ---------- */
const setRoleTag = (() => {
  const set = scrambler($('#roleTag')), ic = $('#roleIc');
  const tags = $$('.hero-visual .tag[data-alt]').map((el) => ({ set: scrambler(el), a: el.textContent, b: el.dataset.alt }));
  return (athlete) => {
    ic.textContent = athlete ? '🏓' : '💻'; set(athlete ? 'National-level player' : 'Software Engineer');
    tags.forEach((t) => t.set(athlete ? t.b : t.a));
  };
})();

/* ---------- page index next to the wordmark ---------- */
(() => {
  const ids = [['top', 'Home'], ['player', 'Player'], ['career', 'Career'], ['highlights', 'Highlights'], ['kit', 'Kit'], ['trophies', 'Offline'], ['contact', 'Contact']];
  const secs = ids.map(([id, name]) => ({ el: document.getElementById(id), name })).filter((s) => s.el);
  const box = $('#pgIndex'), num = $('#pgNum'), name = $('#pgName');
  let cur = -1;
  const update = () => {
    let i = 0;
    secs.forEach((s, k) => { if (s.el.getBoundingClientRect().top <= innerHeight * 0.4) i = k; });
    if (i === cur) return;
    cur = i;
    box.classList.add('swap');
    num.textContent = String(i + 1).padStart(2, '0'); name.textContent = secs[i].name;
    requestAnimationFrame(() => requestAnimationFrame(() => box.classList.remove('swap')));
  };
  addEventListener('scroll', update, { passive: true }); update();
})();

/* ---------- section wipe on nav clicks ---------- */
(() => {
  const wipe = $('#wipe'), label = $('#wipeLabel');
  let busy = false;
  $$('a[data-wipe]').forEach((a) => a.addEventListener('click', async (e) => {
    const id = a.getAttribute('href'), target = $(id);
    if (!target) return;
    e.preventDefault();
    nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false);
    const jump = () => { const y = target.getBoundingClientRect().top + scrollY - (id === '#top' ? 0 : 70); scrollTo({ top: y, behavior: 'instant' }); };
    if (reduce || busy) { jump(); return; }
    busy = true; label.textContent = a.dataset.wipe;
    wipe.className = 'wipe in'; await wait(620);
    jump(); history.replaceState(null, '', id); await wait(160);
    wipe.className = 'wipe out'; await wait(650);
    wipe.className = 'wipe'; busy = false;
  }));
})();

/* ---------- scroll + pointer driven effects ---------- */
const fx = (() => {
  const prog = $('#progress'), hero = $('.hero'), heroCopy = $('#heroCopy');
  const depthEls = $$('.hero [data-depth]').map((el) => ({ el, d: +el.dataset.depth }));
  const clips = $$('.paper, .contact'); clips.forEach((c) => c.classList.add('clipper'));
  const stack = $('#stack'), cards = $$('.card', stack);
  cards.forEach((c, i) => c.style.setProperty('--i', i));
  const sizeStack = () => stack.classList.toggle('flat', isMobile() || innerHeight < 640);
  sizeStack(); addEventListener('resize', sizeStack);
  const S = () => parseFloat(getComputedStyle(stack).getPropertyValue('--stick')) || 96;
  const catLinks = $$('#catNav a'); let curCat = '';
  const setCat = (cat) => { if (cat === curCat) return; curCat = cat; catLinks.forEach((a) => a.classList.toggle('on', a.dataset.cat === cat));
    const nav = $('#catNav'), on = $('a.on', nav); if (on && nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: on.offsetLeft - 16, behavior: 'smooth' }); };
  catLinks.forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const anchor = $(a.getAttribute('href')), i = cards.indexOf(anchor.nextElementSibling);
    const off = stack.classList.contains('flat') ? 130 : S() + i * 14;
    scrollTo({ top: anchor.getBoundingClientRect().top + scrollY - off, behavior: reduce ? 'auto' : 'smooth' });
  }));
  const p = { x: 0, y: 0, gx: 72, gy: 42 };
  return () => {
    const H = innerHeight, max = document.documentElement.scrollHeight - H;
    prog.style.setProperty('--p', max > 0 ? (scrollY / max).toFixed(4) : 0);

    if (scrollY < H * 1.1) {
      const k = clamp(scrollY / (H * 0.85), 0, 1);
      heroCopy.style.transform = reduce ? '' : `translateY(${scrollY * 0.28}px)`;
      heroCopy.style.opacity = (1 - k * 0.9).toFixed(3);
      if (finePointer && !reduce) {
        p.x = lerp(p.x, mouse.nx, 0.07); p.y = lerp(p.y, mouse.ny, 0.07);
        depthEls.forEach(({ el, d }) => { el.style.setProperty('--tx', (p.x * d).toFixed(2) + 'px'); el.style.setProperty('--ty', (p.y * d * 0.6).toFixed(2) + 'px'); });
        const hr = hero.getBoundingClientRect();
        p.gx = lerp(p.gx, ((mouse.x - hr.left) / hr.width) * 100, 0.05); p.gy = lerp(p.gy, ((mouse.y - hr.top) / hr.height) * 100, 0.05);
        hero.style.setProperty('--gx', p.gx.toFixed(1) + '%'); hero.style.setProperty('--gy', p.gy.toFixed(1) + '%');
      }
    }

    if (!isMobile()) clips.forEach((c) => {
      const t = c.getBoundingClientRect().top;
      if (t > H || t < -H) return;
      c.style.setProperty('--c', (1 - clamp((H - t) / (H * 0.8), 0, 1)).toFixed(3));
    });

    if (!stack.classList.contains('flat')) {
      const st = S(), tops = cards.map((c) => c.getBoundingClientRect().top);
      cards.forEach((c, i) => {
        let total = 0;
        for (let j = i + 1; j < cards.length; j++) total += clamp((H - tops[j]) / (H - (st + j * 14)), 0, 1);
        c.style.transform = `scale(${(1 - 0.045 * total).toFixed(4)})`;
        c.style.setProperty('--dim', Math.min(total * 0.32, 0.6).toFixed(3));
        c.style.setProperty('--py', clamp((tops[i] - st) * 0.1, -30, 70).toFixed(1) + 'px');
        c.style.setProperty('--in', clamp((H - tops[i]) / (H - (st + i * 14)) * 1.25 - 0.25, 0, 1).toFixed(3));
      });
      let active = 0;
      tops.forEach((t, i) => { if (t <= st + i * 14 + H * 0.35) active = i; });
      setCat(cards[active].dataset.cat);
    } else {
      let active = 0;
      cards.forEach((c, i) => { if (c.getBoundingClientRect().top < H * 0.5) active = i; });
      setCat(cards[active].dataset.cat);
    }
  };
})();

/* ---------- hero ball flying along the dashed trajectory ---------- */
const heroBall = (() => {
  const hero = $('.hero'), arc = $('#arc');
  const ball = document.createElement('div'); ball.className = 'hero-ball'; hero.appendChild(ball);
  let t = 0, visible = true;
  const trail = [...Array(6)].map((_, i) => { const d = document.createElement('i'); d.className = 'hero-trail'; d.style.opacity = (0.32 - i * 0.05).toFixed(2); hero.appendChild(d); return d; });
  const hist = [];
  new IntersectionObserver((es) => (visible = es[0].isIntersecting)).observe(hero);
  return () => {
    if (!visible || reduce) return;
    t = (t + 0.0032) % 1;
    const len = arc.getTotalLength(), p = arc.getPointAtLength(t * len), m = arc.getScreenCTM(), hr = hero.getBoundingClientRect();
    const x = p.x * m.a + m.e - hr.left, y = p.y * m.d + m.f - hr.top;
    const bounce = Math.abs(Math.sin(t * Math.PI * 6)) * 0.25 + 0.85;
    ball.style.transform = `translate(${x}px,${y}px) scale(${bounce})`;
    hist.unshift([x, y]); if (hist.length > 30) hist.pop();
    trail.forEach((d, i) => { const h = hist[(i + 1) * 4]; if (h) d.style.transform = `translate(${h[0]}px,${h[1]}px) scale(${(0.9 - i * 0.12).toFixed(2)})`; });
  };
})();

/* ---------- skills sphere ---------- */
const sphere = (() => {
  const el = $('#sphere');
  const items = KIT.flatMap(([, i]) => i).slice(0, 32);
  const n = items.length, pts = [];
  items.forEach(([name, slug], i) => {
    const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = Math.PI * (3 - Math.sqrt(5)) * i;
    const s = document.createElement('span');
    s.innerHTML = (slug ? `<img src="${ICON(slug)}" alt="" loading="lazy" onerror="this.remove()">` : '') + name;
    el.appendChild(s);
    pts.push({ x: Math.cos(th) * r, y, z: Math.sin(th) * r, el: s });
  });
  let ax = 0.003, ay = 0.005, visible = false;
  new IntersectionObserver((es) => (visible = es[0].isIntersecting)).observe(el);
  return () => {
    if (!visible) return;
    const r = el.getBoundingClientRect();
    const near = mouse.x > r.left - 80 && mouse.x < r.right + 80 && mouse.y > r.top - 80 && mouse.y < r.bottom + 80;
    ax = lerp(ax, reduce ? 0 : near ? ((mouse.y - r.top - r.height / 2) / r.height) * 0.03 : 0.003, 0.06);
    ay = lerp(ay, reduce ? 0 : near ? -((mouse.x - r.left - r.width / 2) / r.width) * 0.03 : 0.005, 0.06);
    const R = r.width * 0.3, cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay);
    pts.forEach((p) => {
      const y1 = p.y * cx - p.z * sx, z1 = p.y * sx + p.z * cx;
      const x2 = p.x * cy + z1 * sy, z2 = -p.x * sy + z1 * cy;
      p.x = x2; p.y = y1; p.z = z2;
      p.el.style.transform = `translate(-50%,-50%) translate3d(${x2 * R}px,${y1 * R}px,0) scale(${0.62 + (z2 + 1) * 0.33})`;
      p.el.style.opacity = (0.14 + (z2 + 1) * 0.43).toFixed(2);
      p.el.style.zIndex = z2 > 0 ? 3 : 0;
      p.el.classList.toggle('hot', z2 > 0.72);
    });
  };
})();

/* ---------- table tennis mini-game ---------- */
const rally = (() => {
  const cv = $('#rallyCanvas'), ctx = cv.getContext('2d'), ui = $('#rallyUi'), startBtn = $('#rallyStart');
  const nowEl = $('#rallyNow'), bestEl = $('#rallyBest');
  let W = 0, H = 0, playing = false, visible = false, count = 0, best = 0;
  try { best = +(localStorage.getItem('tt-best') || 0); } catch {}
  bestEl.textContent = best;
  const ball = { x: 0, y: 0, vx: 0, vy: 0, r: 6 }, me = { x: 0, w: 72 }, cpu = { x: 0, w: 60 };
  const trail = [], sparks = [];
  const burst = (x, y, dir) => {
    for (let i = 0; i < 14; i++) {
      const a = (Math.random() - 0.5) * 2.4 + (dir < 0 ? -Math.PI / 2 : Math.PI / 2);
      sparks.push({ x, y, vx: Math.cos(a) * (1 + Math.random() * 3), vy: Math.sin(a) * (1 + Math.random() * 3), life: 1 });
    }
  };
  const bump = (el) => { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); };
  const size = () => {
    const dpr = Math.min(devicePixelRatio, 2), r = cv.getBoundingClientRect();
    if (!r.width) return;
    W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    me.x = cpu.x = W / 2; if (!playing) { ball.x = W / 2; ball.y = H / 2; } draw();
  };
  const serve = () => { ball.x = W / 2; ball.y = 30; const a = (Math.random() - 0.5) * 0.9; ball.vx = Math.sin(a) * 4; ball.vy = Math.cos(a) * 4; };
  const setX = (e) => { const r = cv.getBoundingClientRect(); me.x = clamp(e.clientX - r.left, me.w / 2, W - me.w / 2); };
  cv.addEventListener('pointermove', setX); cv.addEventListener('pointerdown', setX);
  startBtn.addEventListener('click', () => { size(); count = 0; nowEl.textContent = 0; playing = true; ui.classList.add('hide'); serve(); });
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible && !W) size(); }).observe(cv);
  addEventListener('resize', size);

  function draw() {
    if (!W) return;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#0f3554'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2; ctx.strokeRect(10, 10, W - 20, H - 20);
    ctx.beginPath(); ctx.moveTo(W / 2, 10); ctx.lineTo(W / 2, H - 10); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.stroke();
    ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(4, H / 2); ctx.lineTo(W - 4, H / 2); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
    const paddle = (x, y, w, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(x - w / 2, y, w, 8, 4); ctx.fill(); };
    paddle(cpu.x, 14, cpu.w, '#3a7bd5'); paddle(me.x, H - 22, me.w, '#d8392f');
    trail.forEach((p, i) => {
      ctx.globalAlpha = (1 - i / trail.length) * 0.35;
      ctx.beginPath(); ctx.arc(p[0], p[1], ball.r * (1 - (i / trail.length) * 0.6), 0, 7); ctx.fillStyle = '#ff8d52'; ctx.fill();
    });
    sparks.forEach((p) => { ctx.globalAlpha = Math.max(p.life, 0); ctx.fillStyle = '#ffc65c'; ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3); });
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(ball.x + 4, ball.y + 6, ball.r, ball.r * 0.6, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, 7);
    ctx.fillStyle = '#ff8d52'; ctx.shadowColor = 'rgba(255,106,31,.9)'; ctx.shadowBlur = 12; ctx.fill(); ctx.shadowBlur = 0;
  }
  return () => {
    if (!visible || !playing) return;
    ball.x += ball.vx; ball.y += ball.vy;
    trail.unshift([ball.x, ball.y]); if (trail.length > 12) trail.pop();
    sparks.forEach((p) => { p.x += p.vx; p.y += p.vy; p.vx *= 0.94; p.vy *= 0.94; p.life -= 0.04; });
    while (sparks.length && sparks[0].life <= 0) sparks.shift();
    if (ball.x < 10 + ball.r || ball.x > W - 10 - ball.r) { ball.vx *= -1; ball.x = clamp(ball.x, 10 + ball.r, W - 10 - ball.r); }
    cpu.x = lerp(cpu.x, ball.x, 0.09);
    if (ball.vy < 0 && ball.y < 22 + ball.r) { ball.vy *= -1; ball.vx += (ball.x - cpu.x) * 0.05; burst(ball.x, 22, 1); }
    if (ball.vy > 0 && ball.y > H - 22 - ball.r && ball.y < H - 10 && Math.abs(ball.x - me.x) < me.w / 2 + ball.r) {
      const off = (ball.x - me.x) / (me.w / 2), sp = Math.min(Math.hypot(ball.vx, ball.vy) * 1.06, 11);
      ball.vx = off * sp * 0.75; ball.vy = -Math.sqrt(Math.max(sp * sp - ball.vx * ball.vx, 9));
      count++; nowEl.textContent = count; bump(nowEl); burst(ball.x, H - 22, -1);
      if (count > best) { best = count; bestEl.textContent = best; bump(bestEl); try { localStorage.setItem('tt-best', best); } catch {} }
    }
    if (ball.y > H + 10) {
      playing = false; ui.classList.remove('hide');
      startBtn.innerHTML = `<svg><use href="#i-play"/></svg>Rally of ${count}. Again?`;
    }
    draw();
  };
})();

/* ---------- hero: flowing energy lines behind the cutout ---------- */
const heroLines = (() => {
  const cv = $('#heroLines'), ctx = cv.getContext('2d'), hero = $('.hero'), stage = $('#cutStage');
  let W = 0, H = 0, t = 0, visible = true;
  const size = () => {
    const dpr = Math.min(devicePixelRatio, 2), r = hero.getBoundingClientRect();
    W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  size(); addEventListener('resize', size);
  new IntersectionObserver((es) => (visible = es[0].isIntersecting)).observe(hero);
  const N = isMobile() ? 16 : 30, m = { x: -999, y: -999 };
  return () => {
    if (!visible) return;
    t += reduce ? 0.002 : 0.008;
    const hr = hero.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    const cx = sr.left - hr.left + sr.width / 2, cy = sr.top - hr.top + sr.height * 0.38;
    m.x = lerp(m.x, mouse.x - hr.left, 0.12); m.y = lerp(m.y, mouse.y - hr.top, 0.12);
    ctx.clearRect(0, 0, W, H);
    const grad = ctx.createLinearGradient(W * 0.25, 0, W, 0);
    grad.addColorStop(0, 'rgba(255,106,31,0)'); grad.addColorStop(0.45, 'rgba(255,140,70,.55)'); grad.addColorStop(1, 'rgba(242,196,141,.35)');
    ctx.strokeStyle = grad;
    for (let i = 0; i < N; i++) {
      const y0 = (H * (i + 0.5)) / N;
      ctx.globalAlpha = 0.18 + 0.5 * Math.exp(-Math.pow((y0 - cy) / (H * 0.32), 2));
      ctx.lineWidth = i % 5 === 0 ? 1.4 : 0.8;
      ctx.beginPath();
      for (let x = W * 0.2; x <= W + 10; x += 10) {
        const dx = x - cx, dyc = y0 - cy;
        const near = Math.exp(-(dx * dx) / (W * W * 0.03) - (dyc * dyc) / (H * H * 0.12));
        let y = y0 + Math.sin(x * 0.006 + t * 2 + i * 0.45) * 10 + Math.sin(x * 0.013 - t * 1.4 + i) * 6;
        y += Math.sign(dyc || 1) * near * 70 + Math.sin(t * 3 + i * 0.7) * near * 18;
        const mx = x - m.x, my = y - m.y, md = mx * mx + my * my;
        y += (my >= 0 ? 1 : -1) * 46 * Math.exp(-md / 9000);
        x === W * 0.2 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };
})();

/* ---------- hero: switch Engineer <-> Athlete cutout ---------- */
(() => {
  const hv = $('#heroVisual'), hint = $('#swapHint');
  const sync = () => setRoleTag(hv.classList.contains('alt'));
  const alt = $('.cut-b', hv);
  (alt.decode ? alt.decode() : Promise.resolve()).catch(() => {});
  let leaveT = 0;
  if (finePointer) {
    hv.addEventListener('pointerenter', () => { clearTimeout(leaveT); if (!hv.classList.contains('alt')) { hv.classList.add('alt'); sync(); } });
    hv.addEventListener('pointerleave', () => { clearTimeout(leaveT); leaveT = setTimeout(() => { hv.classList.remove('alt'); sync(); }, 120); });
    hint.querySelector('span').textContent = 'Hover to switch';
  } else {
    hint.querySelector('span').textContent = 'Tap to switch';
  }
  if (!finePointer) hint.addEventListener('click', () => { hv.classList.toggle('alt'); sync(); });
})();

/* ---------- highlight reel: clips, lower-thirds, slow-mo ---------- */
const reel = (() => {
  const screen = $('#reelScreen'), video = $('#reelVideo'), prog = $('#reelProg'), clipLbl = $('#reelClip');
  const thumbs = $$('.thumb', $('#reelThumbs')), wipe = $('.reel-wipe', screen);
  const playBtn = $('#reelPlay'), playIc = $('#reelPlayIc'), slowBtn = $('#reelSlow');
  const CLIPS = [1, 2, 3].map((n) => ({ src: `assets/tt-rally-${n}.mp4`, poster: `assets/tt-rally-${n}.webp` }));
  let idx = 0, started = false, visible = false, userPaused = reduce, slow = false, switching = false;

  const setIcon = () => {
    const paused = video.paused;
    playIc.setAttribute('d', paused ? 'M7 4l13 8-13 8z' : 'M8 5v14M16 5v14');
    playBtn.setAttribute('aria-label', paused ? 'Play video' : 'Pause video');
  };
  const tryPlay = () => { if (!userPaused && visible) video.play().then(setIcon).catch(setIcon); };
  const load = (i) => {
    idx = i; video.src = CLIPS[i].src; video.poster = CLIPS[i].poster;
    video.playbackRate = slow ? 0.5 : 1;
    clipLbl.textContent = `Rally 0${i + 1} / 0${CLIPS.length}`;
    thumbs.forEach((t, j) => { t.classList.toggle('active', j === i); t.style.setProperty('--tp', 0); });
    tryPlay();
  };
  const go = async (i) => {
    if (switching || i === idx && started) return;
    switching = true;
    if (reduce) { load(i); switching = false; return; }
    wipe.className = 'reel-wipe in'; await wait(430);
    load(i); await wait(120);
    wipe.className = 'reel-wipe out'; await wait(470);
    wipe.className = 'reel-wipe'; switching = false;
  };

  new IntersectionObserver((es) => {
    visible = es[0].isIntersecting;
    if (visible && !started) { started = true; load(0); }
    else if (visible) tryPlay();
    else video.pause();
  }, { threshold: 0.35 }).observe(screen);

  video.addEventListener('ended', () => go((idx + 1) % CLIPS.length));
  video.addEventListener('play', setIcon); video.addEventListener('pause', setIcon);
  thumbs.forEach((t) => t.addEventListener('click', () => { userPaused = false; go(+t.dataset.i); }));
  playBtn.addEventListener('click', () => {
    if (!started) { started = true; userPaused = false; load(idx); return; }
    if (video.paused) { userPaused = false; video.play().catch(() => {}); } else { userPaused = true; video.pause(); }
  });
  slowBtn.addEventListener('click', () => { slow = !slow; video.playbackRate = slow ? 0.5 : 1; slowBtn.classList.toggle('on', slow); });

  // lower-third cycles through the achievements
  const LT = [
    ['Gold', "Aarohan '25", 'IIT Ropar · Table tennis'],
    ['Gold', "Ranneeti '25", 'IIT Mandi · TT winner & overall winner'],
    ['Gold', 'ITUSA Games', "Table tennis · '24 · '25 · '26"],
    ['4×', 'ACE winner', 'Table tennis', 1],
    ['4×', 'Thaparlympics winner', 'Table tennis', 1],
    ['National', 'Punjab', 'Represented the state at national level', 1],
  ];
  const lt = $('#lowerThird'), ltTag = $('#ltTag'), ltTitle = $('#ltTitle'), ltSub = $('#ltSub');
  let li = 0;
  setInterval(async () => {
    if (!visible) return;
    lt.classList.add('out'); await wait(600);
    li = (li + 1) % LT.length;
    const [tag, title, sub, orange] = LT[li];
    ltTag.textContent = tag; ltTitle.textContent = title; ltSub.textContent = sub;
    ltTag.classList.toggle('orange', !!orange);
    lt.classList.remove('out');
  }, 3400);

  return () => {
    if (!visible || !video.duration) return;
    const k = video.currentTime / video.duration;
    prog.style.transform = `scaleX(${k.toFixed(4)})`;
    thumbs[idx].style.setProperty('--tp', k.toFixed(4));
  };
})();

/* ---------- differentiator: three circles converge, trump card flips ---------- */
const diff = (() => {
  const wrap = $('#diff'), venn = $('#venn');
  if (!wrap) return () => {};
  const circles = $$('.vc', venn);
  $$('.proof li', wrap).forEach((li) => {
    li.addEventListener('pointerenter', () => { venn.classList.add('focus'); circles.forEach((c) => c.classList.toggle('on', c.dataset.k === li.dataset.k)); });
    li.addEventListener('pointerleave', () => { venn.classList.remove('focus'); circles.forEach((c) => c.classList.remove('on')); });
  });
  let v = reduce ? 1 : 0;
  return () => {
    const r = venn.getBoundingClientRect(), H = innerHeight;
    if (r.bottom < -200 || r.top > H + 200) return;
    const target = reduce ? 1 : clamp((H * 0.95 - r.top) / (H * 0.6), 0, 1);
    v = lerp(v, target, 0.12);
    venn.style.setProperty('--v', v.toFixed(4));
    if (v > 0.97) venn.classList.add('locked'), wrap.classList.add('in');
    else if (v < 0.6) venn.classList.remove('locked');
  };
})();

/* ---------- main loop ---------- */
let cx = mouse.x, cy = mouse.y;
(function loop() {
  if (finePointer) { cx = lerp(cx, mouse.x, 0.3); cy = lerp(cy, mouse.y, 0.3); ballCursor.style.transform = `translate(${cx}px,${cy}px)`; }
  heroLines(); heroBall(); sphere(); rally(); reel(); diff(); fx();
  requestAnimationFrame(loop);
})();
