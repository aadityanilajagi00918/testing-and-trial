/* ============================================================
   SHARDA DENTAL & HOMOEOPATHY CENTRE — v2 interactions
   Zero dependencies. Content is static HTML; this file only enhances it.
   Scroll scenes are driven by one rAF loop reading cached geometry
   (no layout reads inside the scroll handler).
   ============================================================ */
(function () {
  'use strict';
  window.__sharda = true;

  const qs = (s, c = document) => c.querySelector(s);
  const qsa = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const rootEl = document.documentElement;

  const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointerMQ = matchMedia('(hover: hover) and (pointer: fine)');
  const tunnelMQ = matchMedia('(min-width: 900px) and (min-height: 560px)');
  let reduce = reduceMQ.matches;

  document.addEventListener('DOMContentLoaded', init);

  function init() {
    initEmblem();
    initServices();
    initServiceTabs();
    initReveal();
    initNavigation();
    initChapters();
    initCountUp();
    initLightbox();
    initAppointmentForm();
    initHeroCarousel();
    initHeroPointer();
    initTeam();
    initTilt();
    initScenes(); // scroll engine + walk-through gallery
  }

  /* ============================================================
     3D EMBLEM — stack of extruded layers (decorative)
     ============================================================ */
  function initEmblem() {
    const body = qs('#emblem-body');
    const front = qs('.emblem__layer--front', body || document);
    if (!body || !front) return;
    const NS = 'http://www.w3.org/2000/svg';
    const layers = 11;
    const from = [47, 160, 190], to = [12, 70, 100];
    for (let i = layers; i >= 1; i--) {
      const t = i / layers;
      const c = from.map((v, k) => Math.round(v + (to[k] - v) * t));
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 100 120');
      svg.setAttribute('class', 'emblem__layer emblem__layer--back');
      svg.setAttribute('style', `--i:${i};fill:rgb(${c.join(',')})`);
      const use = document.createElementNS(NS, 'use');
      use.setAttribute('href', '#tooth-path');
      svg.appendChild(use);
      body.insertBefore(svg, front);
    }
  }

  /* ============================================================
     SERVICES — flip cards (cards are static HTML; this adds controls)
     ============================================================ */
  function initServices() {
    qsa('.service-card').forEach(card => {
      const front = qs('.service-card__front', card);
      const back = qs('.service-card__back', card);
      const body = qs('.service-card__body', card);
      if (!front || !back || !body) return;

      const cta = document.createElement('button');
      cta.type = 'button';
      cta.className = 'service-card__cta';
      cta.textContent = 'Learn more';
      cta.setAttribute('aria-expanded', 'false');
      cta.setAttribute('aria-controls', back.id);
      body.appendChild(cta);

      const close = document.createElement('button');
      close.type = 'button';
      close.className = 'service-card__close';
      close.textContent = 'Back';
      close.setAttribute('aria-label', 'Close details');
      back.appendChild(close);

      back.inert = true;

      const setFlip = (on, moveFocus) => {
        card.classList.toggle('flipped', on);
        cta.setAttribute('aria-expanded', String(on));
        front.inert = on;
        back.inert = !on;
        if (moveFocus) (on ? close : cta).focus({ preventScroll: true });
      };
      cta.addEventListener('click', () => setFlip(true, true));
      close.addEventListener('click', () => setFlip(false, true));
      back.addEventListener('keydown', e => { if (e.key === 'Escape') setFlip(false, true); });
    });
  }

  function initServiceTabs() {
    const tabs = qsa('.services__tab');
    const panels = qsa('.services__panel');
    const section = qs('#services');
    if (!tabs.length) return;

    const activate = (tab) => {
      const target = tab.dataset.tab;
      tabs.forEach(t => {
        const on = t === tab;
        t.classList.toggle('services__tab--active', on);
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      panels.forEach(p => {
        const on = p.id === `panel-${target}`;
        p.classList.toggle('services__panel--active', on);
        p.hidden = !on;
      });
      if (section) section.dataset.discipline = target;
    };
    tabs.forEach((tab, i) => {
      tab.tabIndex = tab.classList.contains('services__tab--active') ? 0 : -1;
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', e => {
        let idx = i;
        if (e.key === 'ArrowRight') idx = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') idx = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') idx = 0;
        else if (e.key === 'End') idx = tabs.length - 1;
        if (idx !== i) { e.preventDefault(); tabs[idx].focus(); activate(tabs[idx]); }
      });
    });
  }

  /* ============================================================
     REVEAL ON ENTER
     ============================================================ */
  function initReveal() {
    const els = qsa('.reveal');
    if (reduce || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('visible')); return; }
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach((el, i) => { el.style.transitionDelay = Math.min(i % 4, 3) * 70 + 'ms'; io.observe(el); });
  }

  /* ============================================================
     NAVIGATION
     ============================================================ */
  function initNavigation() {
    const header = qs('#site-header');
    const hamburger = qs('#nav-hamburger');
    const mobileNav = qs('#mobile-nav');
    const navLinks = qsa('.nav__link');
    const toTop = qs('#back-to-top');
    if (!header || !hamburger || !mobileNav) return;

    mobileNav.inert = true;
    const setMenu = (open, returnFocus) => {
      hamburger.setAttribute('aria-expanded', String(open));
      mobileNav.setAttribute('aria-hidden', String(!open));
      mobileNav.inert = !open;
      document.body.style.overflow = open ? 'hidden' : '';
      if (!open && returnFocus) hamburger.focus();
    };
    hamburger.addEventListener('click', () => setMenu(hamburger.getAttribute('aria-expanded') !== 'true'));
    qsa('.mobile-nav__link').forEach(l => l.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && hamburger.getAttribute('aria-expanded') === 'true') setMenu(false, true);
    });
    matchMedia('(min-width: 1000px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

    if (toTop) toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));

    // active link tracking (sections without their own link map to the nearest one)
    const navFor = { numbers: 'hero', team: 'about', testimonials: 'contact', affiliations: 'contact' };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        entries.forEach(en => {
          if (!en.isIntersecting) return;
          const id = navFor[en.target.id] || en.target.id;
          navLinks.forEach(l => l.classList.toggle('nav__link--active', l.getAttribute('href') === `#${id}`));
        });
      }, { rootMargin: '-35% 0px -60% 0px' });
      qsa('main > section[id]').forEach(s => io.observe(s));
    }
  }

  function initChapters() {
    const links = qsa('.chapters a');
    if (!links.length || !('IntersectionObserver' in window)) return;
    const chFor = { affiliations: 'testimonials' };
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const id = chFor[en.target.id] || en.target.id;
        links.forEach(l => {
          if (l.dataset.ch === id) l.setAttribute('aria-current', 'true');
          else l.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    qsa('main > section[id]').forEach(s => io.observe(s));
  }

  /* ============================================================
     COUNT-UP (final values are in the HTML for no-JS / screen readers)
     ============================================================ */
  function initCountUp() {
    const counters = qsa('.trust-bar__number[data-target]');
    if (!counters.length || reduce || !('IntersectionObserver' in window)) return;
    const fmt = new Intl.NumberFormat('en-IN');
    counters.forEach(el => { el.textContent = '0' + (el.dataset.suffix || ''); });
    const run = el => {
      const end = parseInt(el.dataset.target, 10), suffix = el.dataset.suffix || '', t0 = performance.now(), dur = 1800;
      (function f(now) {
        const p = Math.min((now - t0) / dur, 1);
        el.textContent = fmt.format(Math.floor((1 - Math.pow(1 - p, 3)) * end)) + suffix;
        if (p < 1) requestAnimationFrame(f); else el.textContent = fmt.format(end) + suffix;
      })(t0);
    };
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { run(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.4 });
    counters.forEach(c => io.observe(c));
  }

  /* ============================================================
     HERO — 3D coverflow carousel
     ============================================================ */
  function initHeroCarousel() {
    const region = qs('#hero-slides');
    const hero = qs('#hero');
    if (!region || !hero) return;
    const slides = qsa('.hero__slide', region);
    if (slides.length < 2) return;
    const prevBtn = qs('[data-hero="prev"]', hero);
    const nextBtn = qs('[data-hero="next"]', hero);
    const toggleBtn = qs('[data-hero="toggle"]', hero);
    const dots = qsa('[data-hero="dot"]', hero);
    const caption = qs('.hero__caption', hero);
    const INTERVAL = 5000;

    let index = 0, timer = null, swipeStart = null;
    let hiddenPaused = document.hidden, offscreenPaused = false, userPaused = reduce;
    const autoplayAllowed = () => !reduce && !userPaused && !hiddenPaused && !offscreenPaused;

    function layout() {
      const n = slides.length;
      slides.forEach((s, i) => {
        s.classList.toggle('is-active', i === index);
        s.classList.toggle('is-prev', i === (index - 1 + n) % n && i !== index);
        s.classList.toggle('is-next', i === (index + 1) % n && i !== index && i !== (index - 1 + n) % n);
        s.setAttribute('aria-hidden', i === index ? 'false' : 'true');
      });
      dots.forEach((d, i) => d.setAttribute('aria-current', i === index ? 'true' : 'false'));
      if (caption) {
        const show = caption.dataset.slide === String(index);
        caption.classList.toggle('is-visible', show);
        caption.setAttribute('aria-hidden', show ? 'false' : 'true');
      }
    }
    const stop = () => { if (timer !== null) { clearInterval(timer); timer = null; } };
    const start = () => { stop(); timer = setInterval(() => goTo(index + 1), INTERVAL); };
    function sync() {
      if (toggleBtn && !reduce) {
        toggleBtn.classList.toggle('is-paused', userPaused);
        toggleBtn.setAttribute('aria-label', userPaused ? 'Play slideshow' : 'Pause slideshow');
      }
      region.setAttribute('aria-live', autoplayAllowed() ? 'off' : 'polite');
      if (autoplayAllowed()) start(); else stop();
    }
    function goTo(next) {
      const target = (next + slides.length) % slides.length;
      if (target === index) return;
      index = target;
      layout();
      if (autoplayAllowed()) start();
    }

    prevBtn && prevBtn.addEventListener('click', () => goTo(index - 1));
    nextBtn && nextBtn.addEventListener('click', () => goTo(index + 1));
    if (toggleBtn) {
      toggleBtn.hidden = reduce;
      toggleBtn.addEventListener('click', () => { userPaused = !userPaused; sync(); });
    }
    dots.forEach(d => d.addEventListener('click', () => goTo(Number(d.dataset.index))));
    document.addEventListener('visibilitychange', () => { hiddenPaused = document.hidden; sync(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(en => { offscreenPaused = !en[0].isIntersecting; sync(); }, { threshold: 0 }).observe(hero);
    }
    hero.addEventListener('keydown', e => {
      if (e.target.closest('input, select, textarea')) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(index - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); goTo(index + 1); }
    });
    hero.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' || e.target.closest('a, button')) return;
      swipeStart = { x: e.clientX, y: e.clientY };
    });
    hero.addEventListener('pointerup', e => {
      if (!swipeStart) return;
      const dx = e.clientX - swipeStart.x, dy = e.clientY - swipeStart.y;
      swipeStart = null;
      if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) goTo(dx < 0 ? index + 1 : index - 1);
    });
    hero.addEventListener('pointercancel', () => { swipeStart = null; });

    layout();
    sync();
  }

  /* hero pointer parallax (mouse only) */
  function initHeroPointer() {
    const hero = qs('#hero');
    if (!hero) return;
    let raf = 0, nx = 0, ny = 0;
    const apply = () => { raf = 0; hero.style.setProperty('--mx', nx.toFixed(3)); hero.style.setProperty('--my', ny.toFixed(3)); };
    hero.addEventListener('pointermove', e => {
      if (reduce || e.pointerType !== 'mouse') return;
      const r = hero.getBoundingClientRect();
      nx = clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1);
      ny = clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1, 1);
      if (!raf) raf = requestAnimationFrame(apply);
    });
    hero.addEventListener('pointerleave', () => { nx = ny = 0; if (!raf) raf = requestAnimationFrame(apply); });
  }

  /* ============================================================
     TEAM — native scroller + buttons
     ============================================================ */
  function initTeam() {
    const sc = qs('#team-scroller');
    const vp = qs('.team__viewport');
    if (!sc || !vp) return;
    const nav = document.createElement('div');
    nav.className = 'team__nav';
    const mk = (dir, label, d) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'team__navbtn';
      b.setAttribute('aria-label', label);
      b.innerHTML = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
      b.addEventListener('click', () => {
        const card = qs('.team__card', sc);
        const step = card ? card.getBoundingClientRect().width + 24 : 320;
        sc.scrollBy({ left: dir * step, behavior: reduce ? 'auto' : 'smooth' });
      });
      return b;
    };
    const prev = mk(-1, 'Previous doctor', 'M15 18l-6-6 6-6');
    const next = mk(1, 'Next doctor', 'M9 6l6 6-6 6');
    nav.append(prev, next);
    vp.appendChild(nav);
    let raf = 0;
    const upd = () => {
      raf = 0;
      prev.disabled = sc.scrollLeft <= 4;
      next.disabled = sc.scrollLeft >= sc.scrollWidth - sc.clientWidth - 4;
    };
    sc.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
    window.addEventListener('resize', upd);
    upd();
  }

  /* ============================================================
     CURSOR TILT (mouse only, motion allowed)
     ============================================================ */
  function initTilt() {
    if (reduce || !finePointerMQ.matches) return;
    qsa('.team__card, .service-card, .affiliations__item').forEach(card => {
      let raf = 0, tx = '';
      card.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse' || card.classList.contains('flipped')) return;
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        tx = `perspective(900px) rotateY(${(px * 12).toFixed(2)}deg) rotateX(${(-py * 12).toFixed(2)}deg) translateZ(0)`;
        if (!raf) raf = requestAnimationFrame(() => { raf = 0; card.style.transform = tx; });
      });
      card.addEventListener('pointerleave', () => { tx = ''; card.style.transform = ''; });
    });
  }

  /* ============================================================
     SCROLL ENGINE + WALK-THROUGH GALLERY
     One rAF loop; geometry cached on load/resize.
     ============================================================ */
  function initScenes() {
    const hero = qs('#hero');
    const stats = qs('#numbers');
    const about = qs('#about');
    const fac = qs('#facilities');
    const track = qs('#facilities-track');
    const stage = qs('.facilities__stage');
    const items = qsa('.facility-item');
    const counter = qs('#facilities-counter');
    const bar = qs('#progress-bar');
    const header = qs('#site-header');
    const toTop = qs('#back-to-top');
    const progressRoot = bar ? bar.parentElement : null;

    let G = {};            // cached geometry
    let tunnel = false;
    let ticking = false;
    const abs = el => el ? el.getBoundingClientRect().top + window.scrollY : 0;

    function measure() {
      const vh = window.innerHeight;
      G = {
        vh,
        docH: Math.max(rootEl.scrollHeight - vh, 1),
        heroH: hero ? hero.offsetHeight : 1,
        statsTop: abs(stats), statsH: stats ? stats.offsetHeight : 1,
        aboutTop: abs(about), aboutH: about ? about.offsetHeight : 1,
        trackTop: abs(track), trackH: track ? track.offsetHeight : 1,
        stageH: stage ? stage.offsetHeight : vh,
        stageW: stage ? stage.offsetWidth : window.innerWidth,
      };
    }

    function setTunnel(on) {
      if (!fac || !items.length) return;
      tunnel = on;
      fac.classList.toggle('is-tunnel', on);
      if (!on) items.forEach(it => { it.style.transform = ''; it.style.opacity = ''; it.style.pointerEvents = ''; it.style.zIndex = ''; });
      measure();
      frame();
    }

    function placeTunnel(p) {
      const n = items.length;
      const raw = p * (n - 1);
      const k = Math.min(Math.floor(raw), n - 1);
      const f = raw - k;
      const t = k >= n - 1 ? n - 1 : k + f * f * (3 - 2 * f); // dwell near each card
      const W = G.stageW;
      items.forEach((it, i) => {
        const rel = i - t;
        const side = i % 2 === 0 ? -1 : 1;
        const a = Math.min(Math.abs(rel), 1.15);
        const x = side * a * W * 0.33;
        const y = rel > 0 ? -Math.min(rel, 3) * 16 : -rel * 46;
        const z = -rel * 430;
        const ry = -side * 24 * Math.min(Math.abs(rel), 1);
        const op = rel > 0 ? 1 - clamp((rel - 1.2) / 1.7) : 1 - clamp(-rel / 0.75);
        it.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg)`;
        it.style.opacity = op.toFixed(3);
        it.style.pointerEvents = Math.abs(rel) < 0.5 ? 'auto' : 'none';
        it.style.zIndex = String(1000 - Math.round(Math.abs(rel) * 100));
      });
      if (counter) {
        const c = Math.round(t);
        counter.textContent = `0${c + 1} / 0${n}`;
      }
    }

    function frame() {
      ticking = false;
      const y = window.scrollY;
      if (progressRoot) progressRoot.style.setProperty('--prog', clamp(y / G.docH).toFixed(4));
      if (header) header.classList.toggle('scrolled', y > 8);
      if (toTop) toTop.classList.toggle('visible', y > 600);
      if (reduce) return;
      const vh = G.vh;
      if (hero && y < G.heroH + vh) hero.style.setProperty('--hp', clamp(y / G.heroH).toFixed(4));
      if (stats) {
        const sp = (y + vh - G.statsTop) / (G.statsH + vh);
        if (sp > -0.1 && sp < 1.1) stats.style.setProperty('--sp', clamp(sp).toFixed(4));
      }
      if (about) {
        const ap = (y + vh - G.aboutTop) / (G.aboutH + vh);
        if (ap > -0.1 && ap < 1.1) about.style.setProperty('--ap', clamp(ap).toFixed(4));
      }
      if (tunnel && track) {
        const range = Math.max(G.trackH - G.stageH, 1);
        const p = (y - G.trackTop) / range;
        if (p > -0.2 && p < 1.2) placeTunnel(clamp(p));
      }
    }
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', () => { measure(); onScroll(); });
    window.addEventListener('load', () => { measure(); onScroll(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); onScroll(); });
    if ('ResizeObserver' in window) new ResizeObserver(() => { measure(); onScroll(); }).observe(document.body);

    const evalTunnel = () => setTunnel(!reduce && tunnelMQ.matches && items.length > 1);
    tunnelMQ.addEventListener('change', evalTunnel);
    reduceMQ.addEventListener('change', e => {
      reduce = e.matches;
      if (reduce) { [hero, stats, about].forEach(el => el && ['--hp', '--sp', '--ap'].forEach(v => el.style.removeProperty(v))); }
      evalTunnel();
      onScroll();
    });
    evalTunnel();

    // keyboard users: focusing a card moves the camera to it
    items.forEach((it, i) => {
      it.addEventListener('focus', () => {
        if (!tunnel) return;
        const range = Math.max(G.trackH - G.stageH, 1);
        const target = G.trackTop + (i / (items.length - 1)) * range + 2;
        if (Math.abs(window.scrollY - target) > 4) window.scrollTo({ top: target, behavior: 'auto' });
      });
    });
    frame();
  }

  /* ============================================================
     LIGHTBOX — reads images from the gallery markup
     ============================================================ */
  let lbIndex = 0, lbOpener = null, lbTrap = null;
  function initLightbox() {
    const lb = qs('#lightbox');
    const items = qsa('.facility-item');
    if (!lb || !items.length) return;
    const data = items.map(it => {
      const img = qs('img', it);
      return { src: img.getAttribute('src'), alt: img.getAttribute('alt') || '' };
    });
    const imgEl = qs('#lightbox-img');
    const closeBtn = qs('.lightbox__close', lb), prevBtn = qs('.lightbox__prev', lb), nextBtn = qs('.lightbox__next', lb);

    const show = i => {
      lbIndex = (i + data.length) % data.length;
      imgEl.src = data[lbIndex].src;
      imgEl.alt = data[lbIndex].alt;
    };
    const open = (i, opener) => {
      lbOpener = opener;
      show(i);
      lb.hidden = false;
      document.body.style.overflow = 'hidden';
      lbTrap = e => {
        if (e.key !== 'Tab') return;
        const f = [closeBtn, prevBtn, nextBtn];
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      };
      document.addEventListener('keydown', lbTrap);
      closeBtn.focus();
    };
    const close = () => {
      lb.hidden = true;
      document.body.style.overflow = '';
      if (lbTrap) document.removeEventListener('keydown', lbTrap);
      lbTrap = null;
      if (lbOpener) lbOpener.focus({ preventScroll: true });
    };

    items.forEach((it, i) => {
      it.addEventListener('click', () => open(Number(it.dataset.index ?? i), it));
      it.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(Number(it.dataset.index ?? i), it); }
      });
    });
    closeBtn.addEventListener('click', close);
    prevBtn.addEventListener('click', () => show(lbIndex - 1));
    nextBtn.addEventListener('click', () => show(lbIndex + 1));
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    document.addEventListener('keydown', e => {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(lbIndex - 1);
      else if (e.key === 'ArrowRight') show(lbIndex + 1);
    });
  }

  /* ============================================================
     APPOINTMENT FORM — validation + WhatsApp hand-off (unchanged flow)
     ============================================================ */
  function initAppointmentForm() {
    const form = qs('#appointment-form');
    if (!form) return;
    const select = qs('#form-specialist');

    qsa('.team__book').forEach(btn => {
      btn.addEventListener('click', () => {
        setTimeout(() => {
          select.value = btn.dataset.specialist === 'dental' ? 'Root Canal Treatment' : 'Cold';
          select.focus({ preventScroll: true });
        }, reduce ? 50 : 700);
      });
    });

    const dateInput = qs('#form-date');
    if (dateInput) {
      const d = new Date();
      const pad = n => String(n).padStart(2, '0');
      dateInput.setAttribute('min', `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`); // local date, not UTC
    }

    form.addEventListener('submit', handleSubmit);
    qsa('.form-input', form).forEach(input => {
      input.addEventListener('blur', () => validateField(input));
      input.addEventListener('input', () => { if (input.classList.contains('error')) validateField(input); });
    });
  }

  function validateField(input) {
    const err = document.getElementById(`${input.id}-error`);
    if (!err) return true;
    let valid = true, message = '';
    if (input.required && !input.value.trim()) { valid = false; message = 'This field is required'; }
    else if (input.type === 'email' && input.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) { valid = false; message = 'Please enter a valid email address'; }
    else if (input.name === 'mobile' && input.value && !/^[0-9]{10}$/.test(input.value.replace(/\D/g, ''))) { valid = false; message = 'Please enter a valid 10-digit mobile number'; }
    input.classList.toggle('error', !valid);
    err.textContent = message;
    err.classList.toggle('visible', !valid);
    input.setAttribute('aria-invalid', String(!valid));
    return valid;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const submitBtn = qs('#form-submit');
    const successEl = qs('#form-success');
    const errorEl = qs('#form-error-global');

    let allValid = true;
    qsa('.form-input', form).forEach(i => { if (!validateField(i)) allValid = false; });
    if (!allValid) { const bad = qs('.form-input.error', form); if (bad) bad.focus(); return; }

    submitBtn.classList.add('btn--loading');
    submitBtn.disabled = true;
    successEl.hidden = true;
    errorEl.hidden = true;

    const v = n => form.querySelector(`[name="${n}"]`).value;
    const specialist = v('specialist'), name = v('name'), mobile = v('mobile'), email = v('email');
    const dateRaw = v('date'), timeRaw = v('time'), message = v('message');
    const date = dateRaw ? `${dateRaw.slice(8, 10)}-${dateRaw.slice(5, 7)}-${dateRaw.slice(0, 4)}` : '';
    let time = '';
    if (timeRaw) {
      const [h, m] = timeRaw.split(':');
      const hr = Number(h);
      time = `${hr % 12 || 12}:${m} ${hr >= 12 ? 'PM' : 'AM'}`;
    }
    const wa = encodeURIComponent(
      `*New Appointment Request*\n\n` +
      `*Specialist:* ${specialist}\n` +
      `*Name:* ${name}\n` +
      `*Mobile:* ${mobile}\n` +
      `*Email:* ${email || 'Not provided'}\n` +
      `*Preferred Date:* ${date}\n` +
      `*Preferred Time:* ${time}\n` +
      `*Message:* ${message || 'None'}`
    );
    const url = `https://wa.me/919823192716?text=${wa}`;
    const popup = window.open('', '_blank');
    if (popup) { popup.opener = null; popup.location.href = url; } else { location.href = url; }

    submitBtn.classList.remove('btn--loading');
    submitBtn.disabled = false;
    form.reset();
    successEl.hidden = false;
    successEl.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
    setTimeout(() => { successEl.hidden = true; }, 8000);
  }
})();
