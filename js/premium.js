/* ============================================================
   PREMIUM JS — AkvaLife
   Cursor · Parallax · Particles · Magnetic · Stagger · Words
   ============================================================ */
(function () {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch   = !window.matchMedia('(hover: hover)').matches;

  /* ── UTILS ── */
  const raf  = requestAnimationFrame.bind(window);
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  /* ──────────────────────────────────────────
     1. SCROLL PROGRESS BAR
  ────────────────────────────────────────── */
  const bar = document.createElement('div');
  bar.className = 'pm-progress';
  document.body.prepend(bar);

  const updateProgress = () => {
    const scrolled = window.scrollY;
    const total    = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = total > 0 ? `${clamp((scrolled / total) * 100, 0, 100)}%` : '0%';
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  /* ──────────────────────────────────────────
     2. CUSTOM CURSOR
  ────────────────────────────────────────── */
  if (!touch && !reduced) {
    const dot  = document.createElement('div');
    const ring = document.createElement('div');
    dot.className  = 'pm-cursor-dot';
    ring.className = 'pm-cursor-ring';
    document.body.append(dot, ring);

    let mx = -100, my = -100, rx = -100, ry = -100;
    let dotVisible = false;

    document.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      if (!dotVisible) {
        dotVisible = true;
        dot.style.opacity = ring.style.opacity = '1';
      }
    });

    document.addEventListener('mouseleave', () => {
      dotVisible = false;
      dot.style.opacity = ring.style.opacity = '0';
    });

    // Hover states
    document.addEventListener('mouseover', (e) => {
      const el = e.target.closest('a, button, [role="button"], .btn, label');
      ring.classList.toggle('is-hover', !!el);
    });

    document.addEventListener('mousedown', () => ring.classList.add('is-click'));
    document.addEventListener('mouseup',   () => ring.classList.remove('is-click'));

    // Smooth ring follow
    const tickCursor = () => {
      // Dot: instant
      dot.style.transform  = `translate(${mx}px,${my}px)`;
      // Ring: lerp
      rx = lerp(rx, mx, 0.12);
      ry = lerp(ry, my, 0.12);
      ring.style.transform = `translate(${rx}px,${ry}px)`;
      raf(tickCursor);
    };
    tickCursor();
  }

  /* ──────────────────────────────────────────
     3. CANVAS PARTICLE SYSTEM (hero)
  ────────────────────────────────────────── */
  const heroSection = document.querySelector('.hero');
  if (heroSection && !reduced) {
    const canvas = document.createElement('canvas');
    canvas.className = 'pm-hero-canvas';
    heroSection.prepend(canvas);

    const ctx = canvas.getContext('2d');
    const GOLD = [201, 169, 110];
    const BLUE = [130, 160, 200];

    let W, H, particles;

    const resize = () => {
      W = canvas.width  = heroSection.offsetWidth;
      H = canvas.height = heroSection.offsetHeight;
      initParticles();
    };

    const Particle = () => ({
      x:    Math.random() * W,
      y:    H + Math.random() * 80,
      vx:   (Math.random() - .5) * .4,
      vy:   -(0.3 + Math.random() * 0.7),
      r:    1.5 + Math.random() * 3,
      life: 0,
      maxLife: 180 + Math.random() * 240,
      color: Math.random() > .5 ? GOLD : BLUE,
      drift: (Math.random() - .5) * .008,
    });

    const initParticles = () => {
      particles = Array.from({ length: 60 }, Particle);
    };

    const tickParticles = () => {
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.life++;
        p.vy -= 0.002;              // accelerate upward slightly
        p.vx += p.drift;
        p.x  += p.vx;
        p.y  += p.vy;

        const t   = p.life / p.maxLife;
        const alpha = t < .15
          ? t / .15 * .55
          : t > .75
          ? (1 - t) / .25 * .55
          : .55;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color},${alpha})`;
        ctx.fill();

        if (p.life >= p.maxLife || p.y < -20) {
          particles[i] = Particle();
        }
      }
      raf(tickParticles);
    };

    new ResizeObserver(resize).observe(heroSection);
    resize();
    tickParticles();
  }

  /* ──────────────────────────────────────────
     4. PARALLAX HERO (scroll)
  ────────────────────────────────────────── */
  if (!reduced && !touch) {
    const heroMedia = document.querySelector('.hero-media');
    const heroShell = document.querySelector('.hero-shell');

    if (heroMedia) {
      const tickParallax = () => {
        const y = window.scrollY;
        const heroH = heroSection ? heroSection.offsetHeight : 900;
        if (y < heroH * 1.2) {
          const shift = y * 0.18;
          heroMedia.style.transform = `translateY(${shift}px)`;
          if (heroShell) {
            heroShell.style.transform = `translateY(${y * 0.04}px)`;
          }
        }
      };
      window.addEventListener('scroll', tickParallax, { passive: true });
    }
  }

  /* ──────────────────────────────────────────
     5. MAGNETIC BUTTONS
  ────────────────────────────────────────── */
  if (!touch && !reduced) {
    const STRENGTH = 0.38;

    const magnetize = (btn) => {
      btn.addEventListener('mousemove', (e) => {
        const r   = btn.getBoundingClientRect();
        const cx  = r.left + r.width  / 2;
        const cy  = r.top  + r.height / 2;
        const dx  = (e.clientX - cx) * STRENGTH;
        const dy  = (e.clientY - cy) * STRENGTH;
        btn.style.transform = `translate(${dx}px,${dy}px) translateY(-2px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    };

    document.querySelectorAll('.btn, .carousel-arrow, .quick-order-fab').forEach(magnetize);
  }

  /* ──────────────────────────────────────────
     6. WORD-BY-WORD HERO REVEAL
  ────────────────────────────────────────── */
  const heroTitle = document.querySelector('.hero-title');
  if (heroTitle && !reduced) {
    const lines = heroTitle.querySelectorAll('.hero-title__line');
    let wordIdx = 0;

    lines.forEach((line) => {
      const text = line.textContent.trim();
      line.textContent = '';
      text.split(' ').forEach((word, i) => {
        const span = document.createElement('span');
        span.className = 'pm-word';
        span.dataset.idx = wordIdx++;
        const inner = document.createElement('span');
        inner.className = 'pm-word-inner';
        inner.textContent = word;
        span.append(inner);
        if (i > 0) line.append(' ');
        line.append(span);
      });
    });

    // Rebuild accent gradient span after splitting
    const accentLine = heroTitle.querySelector('.hero-title__line--accent');
    if (accentLine) {
      accentLine.querySelectorAll('.pm-word-inner').forEach((el) => {
        el.style.background = 'inherit';
        el.style.webkitBackgroundClip = 'inherit';
        el.style.backgroundClip = 'inherit';
        el.style.color = 'inherit';
      });
    }

    setTimeout(() => heroTitle.classList.add('pm-words-ready'), 120);
  }

  /* ──────────────────────────────────────────
     7. STAGGER OBSERVER (карточки)
  ────────────────────────────────────────── */
  const staggerTargets = [
    '.advantages-grid',
    '.reviews-grid',
    '.hero-stat-group',
    '.hero-category-row',
    '.supplements-cards',
    '.neuro-cards',
    '.air-cards',
    '.mode-cards',
  ];

  const staggerObs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('pm-stagger', 'is-visible');
        staggerObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  staggerTargets.forEach((sel) => {
    const el = document.querySelector(sel);
    if (el) {
      el.classList.add('pm-stagger');
      staggerObs.observe(el);
    }
  });

  /* ──────────────────────────────────────────
     8. HERO STATS — MOUSE TILT
  ────────────────────────────────────────── */
  if (!touch && !reduced) {
    document.querySelectorAll('.hero-stat').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const r  = card.getBoundingClientRect();
        const rx = ((e.clientY - r.top  - r.height / 2) / r.height) * -8;
        const ry = ((e.clientX - r.left - r.width  / 2) / r.width)  *  8;
        card.style.transform = `perspective(400px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ──────────────────────────────────────────
     9. PRODUCT CARD — 3D TILT
  ────────────────────────────────────────── */
  if (!touch && !reduced) {
    const tiltCard = (card) => {
      card.addEventListener('mousemove', (e) => {
        const r  = card.getBoundingClientRect();
        const rx = ((e.clientY - r.top  - r.height / 2) / r.height) * -6;
        const ry = ((e.clientX - r.left - r.width  / 2) / r.width)  *  6;
        card.style.transform = `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-8px) scale(1.01)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    };

    // MutationObserver т.к. карточки рендерятся через JS
    new MutationObserver(() => {
      document.querySelectorAll('.product-card:not([data-tilt])').forEach((c) => {
        c.dataset.tilt = '1';
        tiltCard(c);
      });
    }).observe(document.body, { childList: true, subtree: true });
  }

  /* ──────────────────────────────────────────
     10. SMOOTH SCROLL для якорей
  ────────────────────────────────────────── */
  if (!reduced) {
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const target = document.querySelector(a.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        const offset = 80;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      });
    });
  }

})();
