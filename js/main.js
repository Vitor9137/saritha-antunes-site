/* Saritha Antunes — interações do site */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  document.documentElement.classList.add('js');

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


  /* ---------- Faixa de palavras ---------- */
  // A animação anda metade da faixa. Repetimos as palavras até uma metade cobrir a tela
  // (vale para qualquer largura) e ajustamos a duração para a velocidade ficar constante.
  const faixa = $('.marquee__track');
  if (faixa) {
    const base = [...faixa.children].slice(0, faixa.children.length / 2).map(n => n.cloneNode(true));
    let larguraTela = 0;
    const montarFaixa = () => {
      if (innerWidth === larguraTela) return;
      larguraTela = innerWidth;
      faixa.replaceChildren(...base.map(n => n.cloneNode(true)));
      const grupo = faixa.scrollWidth;
      const vezes = Math.max(1, Math.ceil(innerWidth / grupo));
      const metade = [];
      for (let r = 0; r < vezes; r++) base.forEach(n => metade.push(n.cloneNode(true)));
      faixa.replaceChildren(...metade, ...metade.map(n => n.cloneNode(true)));
      faixa.style.animationDuration = (grupo * vezes / 40).toFixed(1) + 's'; // 40 px por segundo
    };
    montarFaixa();
    document.fonts.ready.then(() => { larguraTela = 0; montarFaixa(); });
    window.addEventListener('resize', montarFaixa);
  }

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
  $('.menu__fechar').addEventListener('click', () => toggleMenu(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') toggleMenu(false); });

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
  const edMobile = matchMedia('(max-width: 900px)');
  const sizeEditorial = () => {
    if (!ed) return;
    if (edMobile.matches) { edDist = 0; ed.style.height = ''; track.style.transform = ''; return; }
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

    if (ed && !edMobile.matches) {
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

  /* ---------- Capa: luz e ondas de voz ---------- */
  const hero = $('.hero');
  const mouse = { x: -9999, y: -9999, on: false, forca: 0 };
  if (hero && fine) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      mouse.x = x; mouse.y = y; mouse.on = true;
      hero.style.setProperty('--mx', x + 'px');
      hero.style.setProperty('--my', y + 'px');
      if (!reduce) {
        hero.style.setProperty('--px', ((x / r.width) - .5) * 2);
        hero.style.setProperty('--py', ((y / r.height) - .5) * 2);
      }
      hero.classList.add('ativo');
    });
    hero.addEventListener('pointerleave', () => {
      mouse.on = false;
      hero.classList.remove('ativo');
      hero.style.setProperty('--px', 0);
      hero.style.setProperty('--py', 0);
    });
  }

  const canvas = $('.hero__ondas');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0, H = 0, visivel = true, inicio = 0;
    // cada linha é uma "voz": cor, amplitude, frequência, velocidade e altura
    const linhas = [
      { cor: '246,237,230', a: .30, amp: 22, f: .010, v: .0011, y: .90, w: 1.1, fase: 0 },
      { cor: '195,118,88', a: .60, amp: 34, f: .007, v: -.0008, y: .92, w: 1.4, fase: 1.7 },
      { cor: '225,192,175', a: .38, amp: 16, f: .016, v: .0016, y: .88, w: .9, fase: 3.1 },
      { cor: '246,237,230', a: .14, amp: 40, f: .005, v: .0006, y: .94, w: .8, fase: 4.4 },
      { cor: '195,118,88', a: .30, amp: 12, f: .022, v: -.0019, y: .86, w: .7, fase: 5.2 },
    ];
    const medir = () => {
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const tx = $('.hero__texto');
      const empilhado = innerWidth <= 900;
      inicio = (!empilhado && tx) ? tx.getBoundingClientRect().right - hero.getBoundingClientRect().left - 40 : 0;
    };
    const gauss = (x, c, s) => Math.exp(-((x - c) * (x - c)) / (2 * s * s));
    const quadro = (t) => {
      if (!visivel) { requestAnimationFrame(quadro); return; }
      ctx.clearRect(0, 0, W, H);
      mouse.forca += ((mouse.on ? 1 : 0) - mouse.forca) * .06;
      // "fala": uma sílaba que viaja pela tela, para as ondas respirarem mesmo sem mouse
      const fala = (t * .12) % (W + 600) - 300;
      for (const l of linhas) {
        ctx.beginPath();
        for (let x = 0; x <= W; x += 3) {
          const borda = Math.pow(Math.max(0, Math.min(1, (x - inicio) / Math.max(1, (W - inicio) * .35))), 1.6) * Math.min(1, (W - x) / (W * .08));
          let env = .22 + .55 * gauss(x, fala, 240) * (.6 + .4 * Math.sin(t * .004));
          env += 2.4 * mouse.forca * gauss(x, mouse.x, 150);
          const yBase = H * l.y + (mouse.forca * gauss(x, mouse.x, 260) * (mouse.y - H * l.y) * .18);
          const onda = Math.sin(x * l.f + t * l.v * 6 + l.fase) * (.65 + .35 * Math.sin(x * l.f * .31 + t * .0009 + l.fase));
          const y = yBase + onda * l.amp * env * borda;
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        // a linha surge depois do texto: transparente à esquerda, visível perto da foto
        const fade = ctx.createLinearGradient(inicio, 0, inicio + Math.max(180, (W - inicio) * .3), 0);
        fade.addColorStop(0, `rgba(${l.cor},0)`);
        fade.addColorStop(1, `rgba(${l.cor},${l.a})`);
        ctx.strokeStyle = fade;
        ctx.lineWidth = l.w;
        ctx.stroke();
      }
      if (!reduce) requestAnimationFrame(quadro);
    };
    medir();
    window.addEventListener('resize', medir);
    new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }).observe(hero);
    requestAnimationFrame(quadro);
  }

  /* ---------- Depoimentos: abas da entrevista ---------- */
  const abas = $$('.entrevista__aba');
  const materias = $$('.materia');
  const ativar = (i, foco) => {
    abas.forEach((a, k) => {
      const on = k === i;
      a.classList.toggle('is-ativa', on);
      a.setAttribute('aria-selected', on);
      a.tabIndex = on ? 0 : -1;
      materias[k].classList.toggle('is-ativa', on);
    });
    if (foco) abas[i].focus();
  };
  abas.forEach((a, i) => {
    a.addEventListener('click', () => ativar(i));
    a.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); ativar((i + d + abas.length) % abas.length, true); }
    });
  });
})();
