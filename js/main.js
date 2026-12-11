/* Saritha Antunes — interações do site */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;

  /* ---------- WhatsApp ---------- */
  const WA_NUMBER = '553194585744';
  const WA_DEFAULT = 'Olá, Saritha! Vim pelo seu site e gostaria de conversar.';
  $$('[data-wa]').forEach(a => {
    const msg = a.dataset.wa || WA_DEFAULT;
    a.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
    a.target = '_blank';
    a.rel = 'noopener';
  });

  /* ---------- Abertura ---------- */
  let loaded = false;
  const finishLoad = () => {
    if (loaded) return;
    loaded = true;
    document.body.classList.add('is-loaded');
  };
  window.addEventListener('load', () => setTimeout(finishLoad, reduce ? 0 : 1200));
  setTimeout(finishLoad, 4000); // segurança caso alguma imagem demore


  /* ---------- Menu mobile ---------- */
  const burger = $('.burger');
  const menu = $('.menu');
  const toggleMenu = (open) => {
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    menu.setAttribute('aria-hidden', !open);
  };
  burger.addEventListener('click', () => toggleMenu(!document.body.classList.contains('menu-open')));
  $$('.menu a').forEach(a => a.addEventListener('click', () => toggleMenu(false)));

  /* ---------- Manifesto: palavras acendem com a rolagem ---------- */
  const manifesto = $('.manifesto__text');
  const splitWords = (node) => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const s = document.createElement('span');
          s.className = 'w';
          s.textContent = part;
          frag.appendChild(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) splitWords(n);
    });
  };
  if (manifesto) splitWords(manifesto);
  const words = $$('.manifesto__text .w');

  /* ---------- Entrada dos elementos ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -5% 0px' });
  $$('[data-reveal]').filter(el => !el.closest('.hero')).forEach(el => io.observe(el));

  // Imagens com clip-path: o navegador não detecta área visível no próprio elemento,
  // então observamos o elemento pai e revelamos a imagem dentro dele.
  const imgIO = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      $$('.reveal-img', e.target).forEach(el => el.classList.add('is-in'));
      imgIO.unobserve(e.target);
    });
  }, { threshold: 0.1 });
  new Set($$('.reveal-img').map(el => el.parentElement)).forEach(p => imgIO.observe(p));

  /* ---------- Contadores ---------- */
  const fmt = (v, d) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const end = parseFloat(el.dataset.count);
      const dec = parseInt(el.dataset.decimals || '0', 10);
      const dur = reduce ? 1 : 1800;
      const t0 = performance.now();
      const tick = (t) => {
        const p = clamp((t - t0) / dur, 0, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(end * eased, dec);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      countIO.unobserve(el);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach(el => countIO.observe(el));

  /* ---------- Editorial horizontal ---------- */
  const ed = $('.editorial');
  const track = $('.editorial__track');
  let edDist = 0;
  const sizeEditorial = () => {
    if (!ed) return;
    edDist = Math.max(0, track.scrollWidth - innerWidth);
    ed.style.height = (edDist + innerHeight) + 'px';
  };
  sizeEditorial();
  window.addEventListener('load', sizeEditorial);

  /* ---------- Loop de rolagem ---------- */
  const nav = $('.nav');
  const waFloat = $('.wa-float');
  const cta = $('.cta');
  const parallax = $$('[data-speed]');
  let lastY = scrollY;
  let ticking = false;

  const onScroll = () => {
    const y = scrollY;
    const vh = innerHeight;

    nav.classList.toggle('is-scrolled', y > 40);
    nav.classList.toggle('is-hidden', y > vh && y > lastY && !document.body.classList.contains('menu-open'));
    lastY = y;
    const ctaTop = cta ? cta.getBoundingClientRect().top : Infinity;
    waFloat.classList.toggle('is-visible', y > vh * 0.8 && ctaTop > vh * 0.7);

    if (manifesto && words.length) {
      const r = manifesto.getBoundingClientRect();
      const p = clamp((vh * 0.8 - r.top) / (r.height + vh * 0.25), 0, 1);
      const n = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle('is-lit', i < n));
    }

    if (!reduce) {
      parallax.forEach(img => {
        const box = img.parentElement.getBoundingClientRect();
        if (box.bottom < -200 || box.top > vh + 200) return;
        const offset = (box.top + box.height / 2 - vh / 2) * -parseFloat(img.dataset.speed);
        img.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0) scale(1.12)`;
      });
    }

    if (ed) {
      const r = ed.getBoundingClientRect();
      const p = clamp(-r.top / (ed.offsetHeight - vh || 1), 0, 1);
      track.style.transform = `translate3d(${(-p * edDist).toFixed(1)}px, 0, 0)`;
    }
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  window.addEventListener('resize', () => { sizeEditorial(); onScroll(); });
  onScroll();

  /* ---------- Holofote nas palestras ---------- */
  const stage = $('.offer--stage');
  if (stage && fine) {
    stage.addEventListener('mousemove', (e) => {
      const r = stage.getBoundingClientRect();
      stage.style.setProperty('--x', ((e.clientX - r.left) / r.width * 100) + '%');
      stage.style.setProperty('--y', ((e.clientY - r.top) / r.height * 100) + '%');
    });
  }

  /* ---------- Depoimentos ---------- */
  const quotes = $$('.quote');
  const dotsBox = $('.q-dots');
  let qi = 0;
  let qTimer;
  const showQuote = (i) => {
    qi = (i + quotes.length) % quotes.length;
    quotes.forEach((q, k) => q.classList.toggle('is-active', k === qi));
    $$('button', dotsBox).forEach((d, k) => d.classList.toggle('is-active', k === qi));
  };
  quotes.forEach((_, k) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', `Depoimento ${k + 1}`);
    b.addEventListener('click', () => { showQuote(k); restart(); });
    dotsBox.appendChild(b);
  });
  const restart = () => { clearInterval(qTimer); if (!reduce) qTimer = setInterval(() => showQuote(qi + 1), 7000); };
  $('.q-prev').addEventListener('click', () => { showQuote(qi - 1); restart(); });
  $('.q-next').addEventListener('click', () => { showQuote(qi + 1); restart(); });
  showQuote(0);
  restart();
})();
