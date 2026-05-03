/* ╔═══════════════════════════════════════════════════════════════════════════════════════╗
   ║  MAISON EM INK — main.js                                                              ║
   ║  Orchestration : loader · curseur · Lenis · GSAP · galerie · lightbox · magnétisme     ║
   ╚═══════════════════════════════════════════════════════════════════════════════════════╝ */

import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
gsap.config({ nullTargetWarn: false });

// préférences utilisateur
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.body.classList.add('is-loading');

/* ─────────────────────────────────────────────────────────────────────────────
 *  1 ·  LOADER — compteur 00 → 100, sortie blur+fade
 * ────────────────────────────────────────────────────────────────────────────*/
function runLoader() {
  return new Promise((resolve) => {
    const loaderEl   = document.querySelector('[data-loader]');
    const counter    = loaderEl.querySelector('[data-count]');
    const progress   = loaderEl.querySelector('[data-progress]');
    const rules      = loaderEl.querySelectorAll('.loader__rule');
    const letters    = loaderEl.querySelectorAll('.loader__mark-letter');
    const amp        = loaderEl.querySelector('.loader__mark-amp');
    const title      = loaderEl.querySelector('.loader__title');

    if (reduceMotion) {
      loaderEl.classList.add('is-leaving');
      setTimeout(() => { loaderEl.remove(); resolve(); }, 400);
      return;
    }

    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      onComplete: () => {
        loaderEl.classList.add('is-leaving');
        setTimeout(() => { loaderEl.remove(); resolve(); }, 1200);
      }
    });

    tl.to(rules, { scaleX: 1, duration: 1.2, stagger: 0.08 }, 0)
      .to(letters, { y: 0, scaleY: 1, opacity: 1, duration: 1.4, stagger: 0.18 }, 0.2)
      .to(amp, { y: 0, opacity: 1, duration: 1.0 }, 0.6)
      .to(title, { opacity: 0.7, duration: 0.8 }, 0.8);

    // compteur
    const obj = { v: 0 };
    tl.to(obj, {
      v: 100,
      duration: 2.4,
      ease: 'power2.inOut',
      onUpdate: () => {
        const n = Math.round(obj.v);
        counter.textContent = n.toString().padStart(2, '0');
        progress.style.width = n + '%';
      }
    }, 0);
  });
}

/* ─────────────────────────────────────────────────────────────────────────────
 *  2 ·  CURSEUR CUSTOM — point + anneau lerp + label sur CTA
 * ────────────────────────────────────────────────────────────────────────────*/
function setupCursor() {
  if (matchMedia('(hover: none)').matches) return;
  const cursor = document.querySelector('.cursor');
  const dot    = document.querySelector('[data-cursor-dot]');
  const ring   = document.querySelector('[data-cursor-ring]');
  const label  = document.querySelector('[data-cursor-label]');

  let mx = window.innerWidth / 2, my = window.innerHeight / 2;
  let rx = mx, ry = my;
  let dx = mx, dy = my;
  let visible = false;

  document.addEventListener('mousemove', (e) => {
    mx = e.clientX; my = e.clientY;
    if (!visible) { visible = true; cursor.classList.remove('is-hidden'); }
  });
  document.addEventListener('mouseleave', () => cursor.classList.add('is-hidden'));
  document.addEventListener('mouseenter', () => cursor.classList.remove('is-hidden'));

  function loop() {
    dx += (mx - dx) * 0.5;
    dy += (my - dy) * 0.5;
    rx += (mx - rx) * 0.14;
    ry += (my - ry) * 0.14;
    dot.style.transform  = `translate3d(${dx}px, ${dy}px, 0)`;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
    requestAnimationFrame(loop);
  }
  loop();

  // hover pour interactifs
  const hovers = document.querySelectorAll('a, button, [data-magnetic], .filter, .g-item');
  hovers.forEach((el) => {
    el.addEventListener('mouseenter', () => cursor.classList.add('is-hover'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('is-hover', 'is-cta'));
  });

  // libellés spécifiques
  const labelled = document.querySelectorAll('[data-cursor]');
  labelled.forEach((el) => {
    el.addEventListener('mouseenter', () => {
      label.textContent = el.dataset.cursor;
      cursor.classList.add('is-cta');
    });
    el.addEventListener('mouseleave', () => {
      cursor.classList.remove('is-cta');
    });
  });

  // état "voir" sur la galerie
  document.querySelectorAll('.g-item').forEach((el) => {
    el.addEventListener('mouseenter', () => {
      label.textContent = 'Voir';
      cursor.classList.add('is-cta');
    });
    el.addEventListener('mouseleave', () => cursor.classList.remove('is-cta'));
  });
}

/* ─────────────────────────────────────────────────────────────────────────────
 *  3 ·  LENIS — scroll inertiel feutré, branché à GSAP
 * ────────────────────────────────────────────────────────────────────────────*/
function setupLenis() {
  if (reduceMotion) return null;
  const lenis = new Lenis({
    duration: 1.6,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    syncTouch: false,
    wheelMultiplier: 0.9,
    touchMultiplier: 1.4,
    lerp: 0.085
  });

  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  // ancres internes
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length > 1) {
        const target = document.querySelector(id);
        if (target) {
          e.preventDefault();
          lenis.scrollTo(target, { offset: -40, duration: 1.8 });
        }
      }
    });
  });

  // scroll-top
  document.querySelectorAll('[data-scroll-top]').forEach((b) => {
    b.addEventListener('click', () => lenis.scrollTo(0, { duration: 2.2 }));
  });

  return lenis;
}

/* ─────────────────────────────────────────────────────────────────────────────
 *  4 ·  TOPBAR — état "scrolled" après le hero
 * ────────────────────────────────────────────────────────────────────────────*/
function setupTopbar() {
  const bar = document.querySelector('[data-topbar]');
  ScrollTrigger.create({
    start: 'top -120',
    end: 'max',
    onUpdate: (self) => {
      bar.classList.toggle('is-scrolled', self.scroll() > 120);
    }
  });
  gsap.to(bar, { opacity: 1, duration: 1.4, delay: 0.4, ease: 'power2.out' });
}

/* ─────────────────────────────────────────────────────────────────────────────
 *  5 ·  HERO — révélation du titre lettre par lettre, avec blur lift
 * ────────────────────────────────────────────────────────────────────────────*/
function revealHero() {
  document.documentElement.classList.add('is-loaded');

  // séparation chars de chaque mot
  document.querySelectorAll('[data-split="word"]').forEach((node) => {
    const text = node.textContent;
    node.textContent = '';
    [...text].forEach((ch) => {
      const s = document.createElement('span');
      s.textContent = ch === ' ' ? ' ' : ch;
      s.style.display = 'inline-block';
      s.style.willChange = 'transform, opacity, filter';
      node.appendChild(s);
    });
  });

  const chars = document.querySelectorAll('.hero__title-word > span');
  const eyebrowContent = document.querySelectorAll('[data-reveal-stagger]');
  const subtitle = document.querySelectorAll('.hero__subtitle [data-reveal]');
  const heroTop = document.querySelector('.hero__top');
  const heroBottom = document.querySelector('.hero__bottom');
  const heroMetaSides = document.querySelectorAll('.hero__meta');

  // image hero
  const heroMedia    = document.querySelector('[data-hero-media]');
  const mediaMask    = heroMedia?.querySelector('.hero__media-mask');
  const mediaImg     = heroMedia?.querySelector('.hero__media-frame .hero__media-img');
  const mediaSecond  = heroMedia?.querySelector('.hero__media-second');
  const mediaSecImg  = heroMedia?.querySelector('.hero__media-second .hero__media-img');
  const mediaCorners = heroMedia?.querySelectorAll('.hero__media-frame .hero__media-corner');
  const mediaTag     = heroMedia?.querySelector('.hero__media-tag');
  const mediaCap     = heroMedia?.querySelector('.hero__media-caption');

  if (reduceMotion) {
    gsap.set([chars, eyebrowContent, subtitle, heroTop, heroBottom, heroMetaSides], { opacity: 1, y: 0, filter: 'none' });
    if (mediaImg) gsap.set(mediaImg, { scale: 1, clearProps: 'transform' });
    if (mediaSecImg) gsap.set(mediaSecImg, { scale: 1, clearProps: 'transform' });
    return;
  }

  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  tl.from(eyebrowContent, {
    opacity: 0, y: 20, filter: 'blur(10px)', duration: 1.2
  }, 0)
  .from(chars, {
    opacity: 0,
    yPercent: 110,
    filter: 'blur(20px)',
    rotateZ: 4,
    duration: 1.6,
    stagger: { each: 0.04, from: 'start' },
    ease: 'power3.out'
  }, 0.15)
  .from(subtitle, {
    opacity: 0, y: 20, filter: 'blur(8px)', duration: 1.2, stagger: 0.1
  }, 1.6)
  .from(heroTop.querySelectorAll('span'), {
    opacity: 0, y: 12, duration: 0.8, stagger: 0.04
  }, 0.2)
  .from(heroBottom.children, {
    opacity: 0, y: 20, filter: 'blur(8px)', duration: 1.2, stagger: 0.12
  }, 1.7)
  .from(heroMetaSides, {
    opacity: 0, y: 30, duration: 1.2, stagger: 0.1
  }, 1.4);

  // ─── image : coins · clip-path · ken-burns · légende ───
  if (mediaMask) {
    tl.from(mediaCorners, {
      opacity: 0, scale: 0.4, duration: 0.7,
      stagger: { each: 0.1, from: 'random' }, ease: 'power3.out'
    }, 0.2)
    .fromTo(mediaMask, {
      clipPath: 'inset(100% 0% 0% 0%)'
    }, {
      clipPath: 'inset(0% 0% 0% 0%)',
      duration: 1.8, ease: 'expo.out'
    }, 0.4)
    .fromTo(mediaImg, {
      scale: 1.25, filter: 'grayscale(0.2) contrast(1.1) blur(8px) brightness(0.9)'
    }, {
      scale: 1.08, filter: 'grayscale(0.06) contrast(1.05) blur(0px) brightness(0.98)',
      duration: 2.4, ease: 'power3.out'
    }, 0.4)
    .from(mediaTag, {
      opacity: 0, y: 12, duration: 0.9, ease: 'power3.out'
    }, 1.0)
    .from(mediaCap.children, {
      opacity: 0, y: 14, filter: 'blur(8px)', duration: 1.0,
      stagger: 0.08, ease: 'power3.out'
    }, 1.6);

    // image secondaire (Fig. II) — apparition décalée + ken-burns
    if (mediaSecond) {
      tl.from(mediaSecond, {
        opacity: 0, y: 24, filter: 'blur(10px)', duration: 1.2, ease: 'power3.out'
      }, 1.4);

      if (mediaSecImg) {
        tl.fromTo(mediaSecImg,
          { scale: 1.2, filter: 'sepia(0.45) saturate(1.05) contrast(1.06) blur(8px) brightness(0.85) hue-rotate(-6deg)' },
          { scale: 1.05, filter: 'sepia(0.34) saturate(1.04) contrast(1.04) blur(0px) brightness(0.96) hue-rotate(-6deg)',
            duration: 2.0, ease: 'power3.out' },
          1.4
        );
      }
    }

    // ken-burns infini, lent (suite à la révélation)
    gsap.to(mediaImg, {
      scale: 1.02,
      duration: 14,
      ease: 'sine.inOut',
      repeat: -1, yoyo: true,
      delay: 3.2
    });
    if (mediaSecImg) {
      gsap.to(mediaSecImg, {
        scale: 1.0,
        duration: 11,
        ease: 'sine.inOut',
        repeat: -1, yoyo: true,
        delay: 4
      });
    }
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
 *  6 ·  MARQUEE — défilement infini lent
 * ────────────────────────────────────────────────────────────────────────────*/
function setupMarquee() {
  const track = document.querySelector('[data-marquee]');
  if (!track || reduceMotion) return;

  const total = track.scrollWidth / 2;
  gsap.to(track, {
    x: -total,
    duration: 60,
    ease: 'none',
    repeat: -1
  });
}

/* ─────────────────────────────────────────────────────────────────────────────
 *  7 ·  RÉVÉLATIONS AU SCROLL — lignes & blocs avec blur+lift
 * ────────────────────────────────────────────────────────────────────────────*/
function setupScrollReveals() {
  // lignes : on enveloppe le contenu pour pouvoir le translate
  document.querySelectorAll('[data-reveal-line]').forEach((line) => {
    if (line.dataset.lineWrapped) return;
    const inner = document.createElement('span');
    inner.style.display = 'inline-block';
    inner.style.willChange = 'transform, opacity, filter';
    while (line.firstChild) inner.appendChild(line.firstChild);
    line.appendChild(inner);
    line.dataset.lineWrapped = '1';
  });

  if (reduceMotion) {
    gsap.set('[data-reveal-line] > span, [data-reveal]', { opacity: 1, y: 0, filter: 'none' });
    return;
  }

  // sections — chaque ligne révèle progressivement
  gsap.utils.toArray('[data-reveal-line]').forEach((line) => {
    const inner = line.firstElementChild;
    const parent = line.closest('section, header, footer') || line;

    gsap.fromTo(inner,
      { yPercent: 110, opacity: 0, filter: 'blur(14px)' },
      {
        yPercent: 0, opacity: 1, filter: 'blur(0px)',
        duration: 1.4,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: line,
          start: 'top 90%',
          end: 'top 60%',
          toggleActions: 'play none none none'
        }
      });
  });

  // generic data-reveal — fade + blur + lift
  gsap.utils.toArray('[data-reveal]').forEach((el) => {
    ScrollTrigger.create({
      trigger: el,
      start: 'top 92%',
      onEnter: () => el.classList.add('is-visible')
    });
  });

  // headers : index, méta, lede
  gsap.utils.toArray('.section__head').forEach((head) => {
    const meta = head.querySelectorAll('.section__index, .section__title-meta');
    gsap.from(meta, {
      opacity: 0, y: 16, filter: 'blur(8px)', duration: 1.0, stagger: 0.08, ease: 'power3.out',
      scrollTrigger: { trigger: head, start: 'top 90%' }
    });
  });

  // prestations : entrées séquencées
  gsap.utils.toArray('.prestation').forEach((row, i) => {
    gsap.from(row, {
      opacity: 0, y: 60, filter: 'blur(10px)', duration: 1.4, ease: 'power3.out',
      scrollTrigger: { trigger: row, start: 'top 88%' }
    });
  });

  // info-cards
  gsap.utils.toArray('.info-card').forEach((card, i) => {
    gsap.from(card, {
      opacity: 0, y: 40, filter: 'blur(8px)', duration: 1.2, delay: i * 0.08, ease: 'power3.out',
      scrollTrigger: { trigger: card.parentElement, start: 'top 80%' }
    });
  });

  // galerie : items en cascade
  gsap.utils.toArray('.g-item').forEach((item, i) => {
    gsap.from(item, {
      opacity: 0, y: 50, filter: 'blur(12px)',
      duration: 1.2, ease: 'power3.out',
      scrollTrigger: { trigger: item, start: 'top 92%' }
    });
  });

  // SVG dessins au scroll
  gsap.utils.toArray('[data-draw]').forEach((svg) => {
    ScrollTrigger.create({
      trigger: svg,
      start: 'top 85%',
      onEnter: () => svg.classList.add('is-drawn')
    });
  });

  // parallax léger sur images de galerie
  gsap.utils.toArray('.g-item img').forEach((img) => {
    gsap.fromTo(img,
      { yPercent: -6 },
      {
        yPercent: 6,
        ease: 'none',
        scrollTrigger: {
          trigger: img,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.2
        }
      });
  });

  // hero parallax sur le titre (très subtil)
  const heroTitle = document.querySelector('.hero__title');
  if (heroTitle) {
    gsap.to(heroTitle, {
      yPercent: 8,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: 1.4
      }
    });
  }

  // moodboard atelier — frames en cascade depuis le bas
  gsap.utils.toArray('.moodboard-frame').forEach((frame, i) => {
    gsap.from(frame, {
      opacity: 0, y: 60, filter: 'blur(14px)',
      duration: 1.4, delay: i * 0.18, ease: 'power3.out',
      scrollTrigger: { trigger: frame, start: 'top 88%' }
    });
  });

  // atmosphère — parallax + voile qui se lève
  const atm = document.querySelector('.atmosphere');
  if (atm) {
    const atmMedia = atm.querySelector('.atmosphere__media img, .atmosphere__media video');
    if (atmMedia) {
      gsap.fromTo(atmMedia,
        { yPercent: -8, scale: 1.10 },
        {
          yPercent: 6, scale: 1.04,
          ease: 'none',
          scrollTrigger: {
            trigger: atm,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.4
          }
        }
      );
    }
    const atmCorners = atm.querySelectorAll('.atmosphere__corner');
    gsap.from(atmCorners, {
      opacity: 0, scale: 0.4, duration: 0.8,
      stagger: { each: 0.12, from: 'random' },
      ease: 'power3.out',
      scrollTrigger: { trigger: atm, start: 'top 75%' }
    });
    const atmIndex = atm.querySelector('.atmosphere__index');
    const atmCite  = atm.querySelector('.atmosphere__cite');
    if (atmIndex) gsap.from(atmIndex, {
      opacity: 0, y: 20, filter: 'blur(8px)', duration: 1.2, ease: 'power3.out',
      scrollTrigger: { trigger: atm, start: 'top 70%' }
    });
    if (atmCite) gsap.from(atmCite, {
      opacity: 0, y: 20, filter: 'blur(8px)', duration: 1.2, delay: 0.4, ease: 'power3.out',
      scrollTrigger: { trigger: atm, start: 'top 60%' }
    });
  }

  // marquee en réaction au scroll (vitesse modulée)
  const mq = document.querySelector('[data-marquee]');
  if (mq) {
    let lastY = 0, dir = 1;
    ScrollTrigger.create({
      onUpdate: (self) => {
        const v = self.getVelocity();
        if (v !== 0) dir = v > 0 ? 1 : -1;
      }
    });
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
 *  8 ·  GALERIE — filtres
 * ────────────────────────────────────────────────────────────────────────────*/
function setupFilters() {
  const buttons = document.querySelectorAll('[data-filters] .filter');
  const items   = document.querySelectorAll('[data-gallery] .g-item');

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      buttons.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const cat = btn.dataset.filter;

      items.forEach((it) => {
        const cats = (it.dataset.cat || '').split(/\s+/);
        const match = cat === 'all' || cats.includes(cat);
        it.classList.toggle('is-hidden', !match);
      });

      ScrollTrigger.refresh();
    });
  });
}

/* ─────────────────────────────────────────────────────────────────────────────
 *  9 ·  LIGHTBOX — galerie plein écran
 * ────────────────────────────────────────────────────────────────────────────*/
function setupLightbox(lenis) {
  const overlay   = document.querySelector('[data-lightbox]');
  const imgOut    = overlay.querySelector('[data-lightbox-img]');
  const titleOut  = overlay.querySelector('[data-lightbox-title]');
  const numOut    = overlay.querySelector('[data-lightbox-num]');
  const catOut    = overlay.querySelector('[data-lightbox-cat]');
  const closeBtn  = overlay.querySelector('[data-lightbox-close]');
  const prevBtn   = overlay.querySelector('[data-lightbox-prev]');
  const nextBtn   = overlay.querySelector('[data-lightbox-next]');
  const counter   = overlay.querySelector('[data-lightbox-counter]');
  const items     = [...document.querySelectorAll('[data-gallery] .g-item')];

  let i = 0;

  function update() {
    const it = items[i];
    const img = it.querySelector('img');
    imgOut.src = img.src.replace(/w=\d+/, 'w=1600');
    imgOut.alt = img.alt;
    titleOut.innerHTML = it.querySelector('.g-item__title').innerHTML;
    numOut.textContent = it.querySelector('.g-item__num').textContent;
    catOut.textContent = it.querySelector('.g-item__cat').textContent;
    counter.textContent = `${(i + 1).toString().padStart(2, '0')} / ${items.length.toString().padStart(2, '0')}`;
  }

  function open(idx) {
    i = idx;
    update();
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (lenis) lenis.stop();
    gsap.fromTo(overlay.querySelector('.lightbox__figure'),
      { opacity: 0, y: 30, filter: 'blur(20px)' },
      { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9, ease: 'power3.out' });
  }
  function close() {
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lenis) lenis.start();
  }
  function next() { i = (i + 1) % items.length; update(); animateSwap(); }
  function prev() { i = (i - 1 + items.length) % items.length; update(); animateSwap(); }
  function animateSwap() {
    gsap.fromTo(overlay.querySelector('.lightbox__figure'),
      { opacity: 0.2, x: 40, filter: 'blur(8px)' },
      { opacity: 1, x: 0, filter: 'blur(0px)', duration: 0.7, ease: 'power3.out' });
  }

  items.forEach((it, idx) => {
    it.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      open(idx);
    });
  });
  closeBtn.addEventListener('click', close);
  prevBtn.addEventListener('click', prev);
  nextBtn.addEventListener('click', next);
  overlay.querySelector('.lightbox__bg').addEventListener('click', close);
  document.addEventListener('keydown', (e) => {
    if (overlay.getAttribute('aria-hidden') === 'true') return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') next();
    if (e.key === 'ArrowLeft')  prev();
  });
}

/* ─────────────────────────────────────────────────────────────────────────────
 *  10 ·  MAGNÉTISME — léger pull des CTAs vers le curseur
 * ────────────────────────────────────────────────────────────────────────────*/
function setupMagnetic() {
  if (matchMedia('(hover: none)').matches || reduceMotion) return;
  document.querySelectorAll('[data-magnetic]').forEach((el) => {
    const strength = el.classList.contains('reservation__cta') ? 22 : 12;
    let raf = null;
    let tx = 0, ty = 0, x = 0, y = 0;

    el.addEventListener('mouseenter', () => {
      gsap.to(el, { scale: 1.02, duration: 0.7, ease: 'power3.out' });
    });
    el.addEventListener('mouseleave', () => {
      tx = ty = 0;
      gsap.to(el, { x: 0, y: 0, scale: 1, duration: 1.0, ease: 'power3.out' });
      if (raf) cancelAnimationFrame(raf);
      raf = null;
    });
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) / rect.width;
      const dy = (e.clientY - (rect.top + rect.height / 2)) / rect.height;
      tx = dx * strength;
      ty = dy * strength;
      if (!raf) loop();
    });
    function loop() {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      gsap.set(el, { x, y });
      raf = requestAnimationFrame(loop);
    }
  });
}

/* ─────────────────────────────────────────────────────────────────────────────
 *  10b ·  VIDÉO ATMOSPHÈRE — autoplay muet, contrôles élégants, pause hors-vue
 * ────────────────────────────────────────────────────────────────────────────*/
function setupAtmosphereVideo() {
  const video = document.querySelector('[data-video]');
  if (!video) return;

  const toggleBtn = document.querySelector('[data-video-toggle]');
  const glyph     = document.querySelector('[data-video-glyph]');
  const label     = document.querySelector('[data-video-label]');
  const soundBtn  = document.querySelector('[data-video-sound]');
  const soundGlyph = document.querySelector('[data-video-sound-glyph]');
  const soundState = document.querySelector('[data-video-sound-state]');

  // états visuels initiaux
  toggleBtn?.classList.add('is-playing');

  const setPlayingUI = (playing) => {
    if (!toggleBtn) return;
    toggleBtn.classList.toggle('is-playing', playing);
    toggleBtn.classList.toggle('is-paused', !playing);
    if (glyph) glyph.textContent = playing ? '❚❚' : '▶';
    if (label) label.textContent = playing ? 'Pause' : 'Lecture';
  };

  const setSoundUI = (on) => {
    if (soundGlyph) soundGlyph.textContent = on ? '♫' : '♪';
    if (soundState) soundState.textContent = on ? 'on' : 'off';
  };

  // play/pause
  toggleBtn?.addEventListener('click', async () => {
    if (video.paused) {
      try { await video.play(); setPlayingUI(true); } catch (e) {}
    } else {
      video.pause(); setPlayingUI(false);
    }
  });

  // son
  soundBtn?.addEventListener('click', () => {
    video.muted = !video.muted;
    setSoundUI(!video.muted);
  });

  // pause quand hors viewport (économie batterie + perf)
  const tryPlay = () => {
    video.play()
      .then(() => setPlayingUI(true))
      .catch(() => setPlayingUI(false));   // iOS Low Power → on laisse l'utilisateur tap
  };
  ScrollTrigger.create({
    trigger: video,
    start: 'top bottom',
    end: 'bottom top',
    onEnter:     tryPlay,
    onLeave:     () => { video.pause(); setPlayingUI(false); },
    onEnterBack: tryPlay,
    onLeaveBack: () => { video.pause(); setPlayingUI(false); }
  });

  // suivre les changements natifs (clic clavier, etc.)
  video.addEventListener('play',  () => setPlayingUI(true));
  video.addEventListener('pause', () => setPlayingUI(false));
}

/* ─────────────────────────────────────────────────────────────────────────────
 *  11 ·  FALLBACK IMAGE — si Unsplash ne répond pas, motif tissé
 * ────────────────────────────────────────────────────────────────────────────*/
function setupImageFallback() {
  const palettes = [
    'linear-gradient(135deg, #EFE9DD 0%, #D9D0BD 100%)',
    'linear-gradient(160deg, #F1EBDD 0%, #C6BFB1 100%)',
    'linear-gradient(120deg, #E6DFCF 0%, #B5AC99 100%)',
    'linear-gradient(180deg, #F5EFE3 0%, #D5CDB9 100%)',
    'linear-gradient(150deg, #ECE4D2 0%, #BFB59E 100%)'
  ];
  const all = document.querySelectorAll(
    '.g-item img, .hero__media-img, .moodboard-frame img, .atmosphere__media img'
  );
  all.forEach((img, i) => {
    img.addEventListener('error', () => {
      const media = img.parentElement;
      img.style.display = 'none';
      media.style.background = palettes[i % palettes.length];
      // Injection du spécimen fallback (illustration fine line)
      if (!media.querySelector('.g-fallback')) {
        const m = document.createElement('div');
        m.className = 'g-fallback';
        m.innerHTML = `
          <svg viewBox="0 0 240 320" fill="none" stroke="#3A2614" stroke-width="0.7" stroke-linecap="round" style="width:80%;max-width:200px;opacity:0.6">
            <path d="M120,40 Q90,80 105,130 Q60,140 75,200 Q90,250 120,260 Q150,250 165,200 Q180,140 135,130 Q150,80 120,40 Z" />
            <path d="M120,40 L120,260" stroke-dasharray="1 4" opacity="0.4" />
            <circle cx="120" cy="150" r="2.5" fill="#3A2614" stroke="none" />
            <path d="M70,290 L170,290" stroke-width="0.4" />
            <text x="120" y="310" text-anchor="middle" font-family="Italiana, serif" font-size="14" fill="#3A2614" stroke="none">EM</text>
          </svg>
        `;
        m.style.cssText = 'position:absolute;inset:0;display:grid;place-items:center;z-index:1;';
        media.appendChild(m);
      }
    });
  });
}

/* ─────────────────────────────────────────────────────────────────────────────
 *  12 ·  AÑO COURANT — petits détails
 * ────────────────────────────────────────────────────────────────────────────*/
function fillTimestamps() {
  const yr = new Date().getFullYear();
  document.querySelectorAll('[data-year]').forEach((el) => el.textContent = yr);
}

/* ─────────────────────────────────────────────────────────────────────────────
 *  ENTRY POINT
 * ────────────────────────────────────────────────────────────────────────────*/
async function init() {
  fillTimestamps();
  setupImageFallback();
  setupCursor();
  setupMagnetic();

  await runLoader();
  document.body.classList.remove('is-loading');

  const lenis = setupLenis();
  setupTopbar();
  revealHero();
  setupMarquee();
  setupScrollReveals();
  setupFilters();
  setupLightbox(lenis);
  setupAtmosphereVideo();

  // refresh ScrollTrigger une fois tout placé
  setTimeout(() => ScrollTrigger.refresh(), 100);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
