(function(){
  const root = document.querySelector('[data-carousel]');
  const track = document.querySelector('[data-carousel-track]');
  const tabs = document.querySelector('[data-product-tabs]');
  const products = Array.isArray(window.AKVA_PRODUCTS) ? window.AKVA_PRODUCTS : [];
  const categories = Array.isArray(window.AKVA_CATEGORIES) ? window.AKVA_CATEGORIES : [];

  if(!root || !track || !tabs || products.length === 0 || categories.length === 0) return;

  const nextButton = root.querySelector('.carousel-next');
  const prevButton = root.querySelector('.carousel-prev');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let category = 'all';
  let items = [];
  let index = 0;
  let edgePadding = 0;
  let autoplayTimer = null;
  let resumeTimer = null;
  let isPointerDown = false;
  let startX = 0;
  let startY = 0;
  let currentX = 0;
  let currentY = 0;

  function getVisibleCount(){
    if(window.innerWidth <= 680) return 1;
    if(window.innerWidth <= 1020) return 2;
    if(window.innerWidth <= 1280) return 5;
    return 5;
  }

  function getLoopCopies(){
    return Math.max(getVisibleCount() + 1, 2);
  }

  function getStep(){
    const card = track.querySelector('.product-card');
    if(!card) return 0;
    const style = getComputedStyle(track);
    return card.getBoundingClientRect().width + parseFloat(style.gap || 0);
  }

  function filterItems(){
    return category === 'all' ? products.slice() : products.filter(product => product.category === category);
  }

  function createTextElement(tagName, className, text){
    const element = document.createElement(tagName);
    if(className) element.className = className;
    element.textContent = text;
    return element;
  }

  function renderTabs(){
    tabs.replaceChildren();
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', 'Категории товаров AkvaLife');

    categories.forEach(cat => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `catalog-tab${cat.id === category ? ' active' : ''}`;
      button.dataset.category = cat.id;
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-selected', String(cat.id === category));
      button.setAttribute('tabindex', cat.id === category ? '0' : '-1');
      button.textContent = cat.label;
      tabs.appendChild(button);
    });

    const bundlesLink = document.createElement('a');
    bundlesLink.className = 'catalog-tab catalog-tab--featured';
    bundlesLink.href = 'https://akvalife.club/catalog/vugondo/';
    bundlesLink.textContent = 'Выгодные наборы';
    tabs.appendChild(bundlesLink);
  }

  function createProductCard(product){
    const card = document.createElement('article');
    card.className = 'product-card';
    card.dataset.productId = product.id;

    const media = document.createElement('div');
    media.className = 'product-media';
    const image = document.createElement('img');
    image.loading = 'lazy';
    image.decoding = 'async';
    image.src = product.img;
    image.alt = product.title;
    media.appendChild(image);

    const info = document.createElement('div');
    info.className = 'product-info';
    info.appendChild(createTextElement('h3', '', product.title));
    info.appendChild(createTextElement('p', '', product.desc));

    const productUrl = typeof product.url === 'string' ? product.url.trim() : '';
    if(productUrl){
      const link = document.createElement('a');
      link.className = 'product-link';
      link.href = productUrl;
      link.textContent = 'Подробнее';
      info.appendChild(link);
    }

    card.append(media, info);
    return card;
  }

  function syncArrows(){
    const shouldShow = items.length > 1;
    root.classList.toggle('is-single', !shouldShow);
    if(prevButton) prevButton.hidden = !shouldShow;
    if(nextButton) nextButton.hidden = !shouldShow;
  }

  function renderCards(){
    items = filterItems();
    track.replaceChildren();

    if(items.length === 0){
      syncArrows();
      return;
    }

    if(items.length === 1){
      track.appendChild(createProductCard(items[0]));
      edgePadding = 0;
      index = 0;
      syncArrows();
      update(false);
      return;
    }

    edgePadding = Math.min(getLoopCopies(), items.length);
    const lead = items.slice(-edgePadding);
    const tail = items.slice(0, edgePadding);

    lead.forEach(item => track.appendChild(createProductCard(item)));
    items.forEach(item => track.appendChild(createProductCard(item)));
    tail.forEach(item => track.appendChild(createProductCard(item)));

    index = edgePadding;
    syncArrows();
    update(false);
  }

  function update(animate = true){
    const step = getStep();
    track.style.transition = animate ? 'transform .72s cubic-bezier(.22,1,.36,1)' : 'none';
    track.style.transform = `translate3d(${-index * step}px,0,0)`;
  }

  function normalizeLoop(){
    if(items.length <= 1) return;
    const first = edgePadding;
    const last = edgePadding + items.length - 1;

    if(index > last){
      index = first;
      update(false);
    } else if(index < first){
      index = last;
      update(false);
    }
  }

  function next(){ if(items.length > 1){ index += 1; update(true); } }
  function prev(){ if(items.length > 1){ index -= 1; update(true); } }

  function stopAutoplay(){ if(autoplayTimer){ clearInterval(autoplayTimer); autoplayTimer = null; } }
  function startAutoplay(){
    stopAutoplay();
    if(prefersReducedMotion.matches || items.length <= 1) return;
    autoplayTimer = setInterval(next, 4000);
  }
  function pauseThenResume(){
    stopAutoplay();
    clearTimeout(resumeTimer);
    if(prefersReducedMotion.matches) return;
    resumeTimer = setTimeout(startAutoplay, 7000);
  }

  function applyCategory(nextCategory){
    if(!nextCategory || nextCategory === category) return;
    category = nextCategory;
    renderTabs();
    renderCards();
    pauseThenResume();
  }

  tabs.addEventListener('click', event => {
    const button = event.target.closest('[data-category]');
    if(!button) return;
    applyCategory(button.dataset.category);
  });

  tabs.addEventListener('keydown', event => {
    const allTabs = Array.from(tabs.querySelectorAll('[role="tab"]'));
    const current = allTabs.indexOf(document.activeElement);
    if(current < 0) return;
    if(event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const dir = event.key === 'ArrowRight' ? 1 : -1;
    const nextIndex = (current + dir + allTabs.length) % allTabs.length;
    allTabs[nextIndex].focus();
    applyCategory(allTabs[nextIndex].dataset.category);
  });

  nextButton?.addEventListener('click', () => { next(); pauseThenResume(); });
  prevButton?.addEventListener('click', () => { prev(); pauseThenResume(); });

  root.addEventListener('mouseenter', stopAutoplay);
  root.addEventListener('mouseleave', startAutoplay);
  root.addEventListener('focusin', stopAutoplay);
  root.addEventListener('focusout', () => {
    if(root.contains(document.activeElement)) return;
    startAutoplay();
  });

  root.addEventListener('pointerdown', event => {
    if(window.innerWidth > 768 && event.pointerType === 'touch') return;
    isPointerDown = true;
    startX = event.clientX;
    startY = event.clientY;
    currentX = event.clientX;
    currentY = event.clientY;
    stopAutoplay();
  });

  root.addEventListener('pointermove', event => {
    if(!isPointerDown) return;
    currentX = event.clientX;
    currentY = event.clientY;
  }, { passive: true });

  const finishPointer = () => {
    if(!isPointerDown) return;
    const dx = currentX - startX;
    const dy = currentY - startY;
    if(Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.25) dx < 0 ? next() : prev();
    isPointerDown = false;
    pauseThenResume();
  };

  root.addEventListener('pointerup', finishPointer);
  root.addEventListener('pointercancel', () => { isPointerDown = false; pauseThenResume(); });
  root.addEventListener('pointerleave', finishPointer);
  track.addEventListener('transitionend', normalizeLoop);

  window.addEventListener('resize', () => {
    renderCards();
    startAutoplay();
  });

  if(typeof prefersReducedMotion.addEventListener === 'function'){
    prefersReducedMotion.addEventListener('change', () => {
      if(prefersReducedMotion.matches){
        stopAutoplay();
      } else {
        startAutoplay();
      }
    });
  }

  window.AKVA_CAROUSEL = {
    selectCategory(nextCategory){
      applyCategory(nextCategory);
      startAutoplay();
    },
    next(){ next(); pauseThenResume(); },
    prev(){ prev(); pauseThenResume(); }
  };

  renderTabs();
  renderCards();
  startAutoplay();
})();
