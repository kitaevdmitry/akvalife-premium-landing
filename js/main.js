(function(){
  const header = document.querySelector('[data-header]');
  const onScroll = () => {
    document.documentElement.style.setProperty('--scroll-y', String(window.scrollY));
    if(header) header.classList.toggle('is-scrolled', window.scrollY > 24);
  };

  const formatCounter = (value) => value.toLocaleString('ru-RU');

  const createFamiliesCounterAnimator = (node, target, suffix) => {
    const fastTarget = 295000;
    const fastDuration = 2800;
    const slowDuration = 60000;
    const randomIncrements = [1, 2, 3, 5];
    let rafId = 0;
    let timeoutId = 0;
    let driftTimerId = 0;
    let phase = 'idle';
    let phaseStart = 0;
    let current = 0;

    node.style.fontVariantNumeric = 'tabular-nums';
    node.style.fontFeatureSettings = '"tnum"';

    const render = (value) => {
      node.textContent = `${formatCounter(Math.round(value))}${suffix}`;
    };

    const clearTimers = () => {
      if(rafId) cancelAnimationFrame(rafId);
      if(timeoutId) clearTimeout(timeoutId);
      if(driftTimerId) clearTimeout(driftTimerId);
      rafId = 0;
      timeoutId = 0;
      driftTimerId = 0;
    };

    const scheduleDrift = () => {
      if(document.visibilityState === 'hidden') {
        driftTimerId = window.setTimeout(scheduleDrift, 1000);
        return;
      }
      const delay = 2500 + Math.floor(Math.random() * 5500);
      driftTimerId = window.setTimeout(() => {
        current += randomIncrements[Math.floor(Math.random() * randomIncrements.length)];
        render(current);
        scheduleDrift();
      }, delay);
    };

    const step = (now) => {
      if(phase === 'fast') {
        const progress = Math.min((now - phaseStart) / fastDuration, 1);
        const eased = 1 - Math.pow(1 - progress, 4);
        current = Math.round(fastTarget * eased);
        render(current);
        if(progress < 1){
          rafId = requestAnimationFrame(step);
          return;
        }
        phase = 'slow';
        phaseStart = performance.now();
        rafId = requestAnimationFrame(step);
        return;
      }

      if(phase === 'slow') {
        const progress = Math.min((now - phaseStart) / slowDuration, 1);
        current = fastTarget + Math.round((target - fastTarget) * progress);
        render(current);
        if(progress < 1){
          rafId = requestAnimationFrame(step);
          return;
        }
        phase = 'drift';
        current = target;
        render(current);
        scheduleDrift();
      }
    };

    const start = () => {
      if(phase !== 'idle') return;
      phase = 'fast';
      phaseStart = performance.now();
      render(0);
      rafId = requestAnimationFrame(step);
    };

    const destroy = () => clearTimers();

    const handleVisibility = () => {
      if(phase !== 'drift') return;
      if(document.visibilityState === 'hidden') {
        if(driftTimerId) clearTimeout(driftTimerId);
        driftTimerId = 0;
      } else if(!driftTimerId) {
        scheduleDrift();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', destroy, { once: true });

    return { start };
  };

  const animateCounter = (node, delay = 0) => {
    const target = Number(node.dataset.counter || 0);
    const suffix = node.dataset.suffix || '';
    if(!target) return;

    const startBasicCounter = () => {
      const duration = 2400;
      const start = performance.now();
      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 4);
        node.textContent = `${formatCounter(Math.round(target * eased))}${suffix}`;
        if(progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    if(target === 300000) {
      const familiesAnimator = createFamiliesCounterAnimator(node, target, suffix);
      window.setTimeout(() => familiesAnimator.start(), delay);
      return;
    }

    window.setTimeout(startBasicCounter, delay);
  };

  const setupCounters = () => {
    const counters = document.querySelectorAll('[data-counter]');
    if(!counters.length) return;

    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      counters.forEach((node) => {
        node.textContent = `${formatCounter(Number(node.dataset.counter || 0))}${node.dataset.suffix || ''}`;
      });
      return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if(!entry.isIntersecting) return;
        const node = entry.target;
        const order = Number(node.dataset.counterOrder || 0);
        animateCounter(node, order * 220);
        obs.unobserve(node);
      });
    }, { threshold: 0.65, rootMargin: '0px 0px -6% 0px' });

    counters.forEach((node, idx) => { node.dataset.counterOrder = String(idx); observer.observe(node); });
  };


  const setupSocialModal = () => {
    const openButtons = Array.from(document.querySelectorAll('[data-social-modal-open]'));
    const modal = document.querySelector('[data-social-modal]');
    if(!openButtons.length || !modal || modal.dataset.socialModalReady === 'true') return;
    modal.dataset.socialModalReady = 'true';

    const dialog = modal.querySelector('[role="dialog"]');
    const closeButtons = modal.querySelectorAll('[data-social-modal-close]');
    const backdrop = modal.querySelector('[data-social-modal-backdrop]');
    const focusableSelector = 'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';
    let lastFocusedElement = null;
    let closeTimerId = 0;

    const getFocusableElements = () => Array.from(modal.querySelectorAll(focusableSelector))
      .filter((element) => element instanceof HTMLElement && !element.hasAttribute('disabled') && !element.getAttribute('aria-hidden'));

    const openModal = () => {
      if(closeTimerId) {
        clearTimeout(closeTimerId);
        closeTimerId = 0;
      }
      lastFocusedElement = document.activeElement instanceof HTMLElement ? document.activeElement : openButtons[0];
      modal.hidden = false;
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      requestAnimationFrame(() => {
        modal.classList.add('is-open');
      });
      window.setTimeout(() => {
        const focusable = getFocusableElements();
        (focusable[0] || dialog || modal).focus();
      }, 0);
    };

    const closeModal = () => {
      if(!modal.classList.contains('is-open')) return;
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      if(!document.querySelector('.akva-modal.is-open, .rutube-video-modal:not([hidden]), .quick-order-modal.is-open')) {
        document.body.classList.remove('modal-open');
      }
      closeTimerId = window.setTimeout(() => {
        modal.hidden = true;
        closeTimerId = 0;
      }, 220);
      if(lastFocusedElement) lastFocusedElement.focus();
    };

    const trapFocus = (event) => {
      if(event.key !== 'Tab' || !modal.classList.contains('is-open')) return;
      const focusable = getFocusableElements();
      if(!focusable.length) {
        event.preventDefault();
        if(dialog) dialog.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if(event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if(!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    openButtons.forEach((button) => button.addEventListener('click', openModal));
    closeButtons.forEach((button) => button.addEventListener('click', closeModal));
    if(backdrop) backdrop.addEventListener('click', closeModal);
    modal.addEventListener('keydown', trapFocus);
    document.addEventListener('keydown', (event) => {
      if(event.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
    });
  };


  const setupMobileMenu = () => {
    const toggle = document.querySelector('[data-mobile-menu-toggle]');
    const menu = document.querySelector('[data-mobile-menu]');
    const headerNode = document.querySelector('[data-header]');
    if(!toggle || !menu || !headerNode || toggle.dataset.mobileMenuReady === 'true') return;
    toggle.dataset.mobileMenuReady = 'true';

    const setOpen = (open) => {
      toggle.classList.toggle('is-open', open);
      menu.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
      menu.hidden = !open;
    };

    toggle.addEventListener('click', (event) => {
      event.stopPropagation();
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    menu.addEventListener('click', (event) => {
      if(event.target.closest('a')) setOpen(false);
    });

    document.addEventListener('click', (event) => {
      if(menu.hidden || headerNode.contains(event.target)) return;
      setOpen(false);
    });

    document.addEventListener('keydown', (event) => {
      if(event.key === 'Escape' && !menu.hidden){
        setOpen(false);
        toggle.focus();
      }
    });
  };


  onScroll();
  window.addEventListener('scroll', onScroll, {passive:true});
  setupCounters();
  setupSocialModal();
  setupMobileMenu();
})();
