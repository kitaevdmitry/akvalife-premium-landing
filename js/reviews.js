(function(){
  const tabsContainer = document.querySelector('[data-review-tabs]');
  const grid = document.querySelector('[data-reviews-grid]');
  const status = document.querySelector('[data-reviews-status]');
  const loadMoreButton = document.querySelector('[data-reviews-more]');
  const desktopPageSize = 6;
  const mobilePageSize = 3;
  const mobileMq = window.matchMedia('(max-width: 768px)');
  const tabs = [
    { id: 'doctors', label: 'Врачи', helper: 'Мнение специалистов' },
    { id: 'clinics', label: 'Клиники', helper: 'Клиники, которые нам доверяют' },
    { id: 'buyers', label: 'Покупатели', helper: 'Отзывы наших покупателей' }
  ];

  if(!tabsContainer || !grid || !status || !loadMoreButton) return;

  let activeCategory = 'doctors';
  let visibleCount = mobileMq.matches ? mobilePageSize : desktopPageSize;
  let reviews = [];
  let doctors = [];
  let clinics = [];
  let doctorsError = '';
  let clinicsError = '';
  let doctorsCarousel = null;
  let clinicsCarousel = null;
  let buyersCarousel = null;

  const categoryMap = {
    buyers: new Set(['clients','marketplaces','yandex','customer','customers','buyers','buyer','site','website']),
    doctors: new Set(['doctors','experts','partners','expert_comment']),
    clinics: new Set(['clinics','clinic'])
  };

  function createTextElement(tagName, className, text){ const el = document.createElement(tagName); if(className) el.className = className; el.textContent = text || ''; return el; }
  function normalize(value){ return String(value || '').trim().toLowerCase(); }
  function isApprovedValue(value){ if(value === false) return false; if(typeof value === 'string' && normalize(value) === 'false') return false; return true; }
  function isValidReview(review){ return isApprovedValue(review.approved) && Boolean(normalize(review.text)); }
  function isValidDoctor(doctor){ return isApprovedValue(doctor.approved) && Boolean(normalize(doctor.name)) && Boolean(normalize(doctor.text)); }
  function isApprovedClinicValue(value){ return value === true || (typeof value === 'string' && normalize(value) === 'true'); }
  function isValidClinic(clinic){ return isApprovedClinicValue(clinic.approved) && Boolean(normalize(clinic.name)); }

  function getCategory(review){
    const category = normalize(review.category);
    const kind = normalize(review.kind);
    const source = normalize(review.source);

    if(categoryMap.clinics.has(category) || source.includes('clinic') || source.includes('клиник')) return 'clinics';
    if(categoryMap.doctors.has(category) || categoryMap.doctors.has(kind)) return 'doctors';
    if(categoryMap.buyers.has(category) || categoryMap.buyers.has(kind)) return 'buyers';
    if(['ozon','wildberries','wb','яндекс','yandex','сайт','site'].some((p) => source.includes(p))) return 'buyers';
    return 'buyers';
  }

  function getPageSize(){ return mobileMq.matches ? mobilePageSize : desktopPageSize; }
  function getFilteredReviews(){ return reviews.filter((review) => getCategory(review) === 'buyers'); }
  function getInitials(name){
    return String(name || '').trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join('') || 'AL';
  }
  function getClinicPerView(){
    if(window.matchMedia('(max-width: 680px)').matches) return 1;
    if(window.matchMedia('(max-width: 1020px)').matches) return 2;
    return 3;
  }
  function getBuyerPerView(){
    if(window.matchMedia('(max-width: 680px)').matches) return 1;
    if(window.matchMedia('(max-width: 1100px)').matches) return 2;
    return 3;
  }

  function updateTabState(){
    tabsContainer.querySelectorAll('[role="tab"]').forEach((button) => {
      const isActive = button.dataset.reviewCategory === activeCategory;
      button.classList.toggle('active', isActive);
      button.setAttribute('aria-selected', String(isActive));
      button.setAttribute('tabindex', isActive ? '0' : '-1');
      if(isActive){ button.setAttribute('aria-current', 'true'); } else { button.removeAttribute('aria-current'); }
    });
  }

  function renderTabs(){
    tabsContainer.setAttribute('role', 'tablist');
    tabsContainer.setAttribute('aria-label', 'Фильтр отзывов');
    const fragment = document.createDocumentFragment();
    tabs.forEach((tab) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'review-tab';
      button.id = `review-tab-${tab.id}`;
      button.dataset.reviewCategory = tab.id;
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-controls', 'reviews-panel');
      button.textContent = tab.label;
      fragment.appendChild(button);
    });
    tabsContainer.replaceChildren(fragment);
    updateTabState();
  }

  function formatReviewRating(rating){
    const value = String(rating || '').trim();
    if(!value) return '';
    return value.includes('/') ? value : `${value}/5`;
  }

  function formatReviewProduct(product){
    return String(product || '').replace(/\s*поколение\s*8\s*/giu, ' ').replace(/\s{2,}/g, ' ').trim();
  }

  function getReviewProductKey(review){
    return normalize(formatReviewProduct(review.product) || review.product || 'Без товара');
  }

  function reorderBuyerReviews(items){
    const groups = [];
    const groupByKey = new Map();
    items.forEach((review) => {
      const key = getReviewProductKey(review);
      if(!groupByKey.has(key)){
        const group = { key, items: [] };
        groupByKey.set(key, group);
        groups.push(group);
      }
      groupByKey.get(key).items.push(review);
    });

    const ordered = [];
    let lastKey = '';
    while(ordered.length < items.length){
      const available = groups.filter((group) => group.items.length);
      if(!available.length) break;
      available.sort((a, b) => b.items.length - a.items.length || groups.indexOf(a) - groups.indexOf(b));
      const nextGroup = available.find((group) => group.key !== lastKey) || available[0];
      ordered.push(nextGroup.items.shift());
      lastKey = nextGroup.key;
    }
    return ordered;
  }

  function createReviewCard(review){
    const card = document.createElement('article'); card.className = 'review-card';
    const topLine = document.createElement('div'); topLine.className = 'review-card-topline';
    const product = formatReviewProduct(review.product);
    const rating = formatReviewRating(review.rating);
    const labelParts = [];
    if(product) labelParts.push(product);
    if(rating) labelParts.push(`Оценка ${rating}`);
    topLine.appendChild(createTextElement('span', 'review-label', labelParts.join(' · ') || 'Отзыв покупателя'));

    const quote = createTextElement('p', 'review-text', review.text);
    const expandButton = createTextElement('button', 'review-text-toggle', 'Читать полностью');
    expandButton.type = 'button';
    expandButton.hidden = true;
    expandButton.setAttribute('aria-expanded', 'false');

    const author = String(review.author || '').trim();
    const meta = document.createElement('div'); meta.className = 'review-meta';
    if(author) meta.appendChild(createTextElement('span', 'review-author', `— ${author}`));
    card.append(topLine, quote, expandButton);
    if(meta.childNodes.length) card.appendChild(meta);

    requestAnimationFrame(() => { if(quote.scrollHeight > quote.clientHeight + 2) expandButton.hidden = false; });
    expandButton.addEventListener('click', () => {
      const expanded = card.classList.toggle('expanded');
      quote.classList.toggle('is-expanded', expanded);
      expandButton.textContent = expanded ? 'Свернуть' : 'Читать полностью';
      expandButton.setAttribute('aria-expanded', String(expanded));
    });
    return card;
  }

  function createImageOrPlaceholder(src, alt, placeholderClass, placeholderText){
    const media = document.createElement('div');
    media.className = placeholderClass;
    const label = createTextElement('span', '', placeholderText);
    media.appendChild(label);
    if(normalize(src)){
      const image = document.createElement('img');
      image.src = src;
      image.alt = alt;
      image.loading = 'lazy';
      image.decoding = 'async';
      image.addEventListener('error', () => { image.remove(); media.classList.add('is-placeholder'); });
      image.addEventListener('load', () => { media.classList.remove('is-placeholder'); });
      media.prepend(image);
    } else {
      media.classList.add('is-placeholder');
    }
    return media;
  }

  function createDoctorCard(doctor){
    const card = document.createElement('article');
    card.className = 'doctor-card';
    card.appendChild(createImageOrPlaceholder(doctor.photo, doctor.name, 'doctor-photo', getInitials(doctor.name)));

    const body = document.createElement('div');
    body.className = 'doctor-card-body';
    const specialty = String(doctor.specialty || '').trim();
    if(specialty){
      body.appendChild(createTextElement('span', 'doctor-eyebrow', specialty));
    }
    body.appendChild(createTextElement('h3', 'doctor-name', doctor.name));
    if(normalize(doctor.position)){
      body.appendChild(createTextElement('p', 'doctor-position', doctor.position));
    }
    body.appendChild(createTextElement('p', 'doctor-text', doctor.text));
    card.appendChild(body);
    return card;
  }

  function createClinicPlaceholder(name){
    const placeholder = document.createElement('div');
    placeholder.className = 'clinic-logo-placeholder';

    const eyebrow = createTextElement('span', 'clinic-logo-eyebrow', 'AkvaLife');
    const title = createTextElement('span', 'clinic-logo-title', name);
    placeholder.append(eyebrow, title);
    return placeholder;
  }

  function createClinicLogo(clinic){
    const area = document.createElement('div');
    area.className = 'clinic-logo-area';

    const src = String(clinic.logo || '').trim();
    if(!src){
      area.appendChild(createClinicPlaceholder(clinic.name));
      return area;
    }

    const image = document.createElement('img');
    image.className = 'clinic-logo';
    image.setAttribute('src', src);
    image.setAttribute('alt', `Логотип ${clinic.name}`);
    image.setAttribute('loading', 'lazy');
    image.setAttribute('decoding', 'async');
    image.addEventListener('error', () => {
      image.remove();
      area.replaceChildren(createClinicPlaceholder(clinic.name));
    }, { once: true });

    area.appendChild(image);
    return area;
  }

  function createClinicCard(clinic){
    const card = document.createElement('article');
    card.className = 'clinic-card';
    const logo = createClinicLogo(clinic);
    const url = String(clinic.url || '').trim();
    if(url){
      const link = document.createElement('a');
      link.className = 'clinic-logo-link';
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.setAttribute('aria-label', `Сайт: ${clinic.name}`);
      link.appendChild(logo);
      card.appendChild(link);
    } else {
      card.appendChild(logo);
    }
    card.appendChild(createTextElement('h3', 'clinic-name', clinic.name));
    if(normalize(clinic.city)){
      card.appendChild(createTextElement('p', 'clinic-city', clinic.city));
    }
    return card;
  }

  function createCarousel(options){
    const state = { index: 0, perView: options.perView(), total: options.items.length, cloneCount: 0, isSnapping: false };
    const root = document.createElement('div');
    root.className = options.rootClass;

    const viewport = document.createElement('div');
    viewport.className = `${options.rootClass}__viewport`;
    const track = document.createElement('div');
    track.className = `${options.rootClass}__track`;
    viewport.appendChild(track);

    const controls = document.createElement('div');
    controls.className = `${options.rootClass}__controls`;
    const prev = document.createElement('button');
    prev.type = 'button';
    prev.className = 'reviews-carousel-arrow reviews-carousel-arrow--prev';
    prev.setAttribute('aria-label', options.prevLabel);
    prev.textContent = '←';
    const next = document.createElement('button');
    next.type = 'button';
    next.className = 'reviews-carousel-arrow reviews-carousel-arrow--next';
    next.setAttribute('aria-label', options.nextLabel);
    next.textContent = '→';
    controls.append(prev, next);
    root.append(viewport, controls);

    function shouldLoop(){ return state.total > state.perView; }
    function getItem(loopIndex){ return options.items[(loopIndex + state.total) % state.total]; }
    function getTrackPosition(){ return state.cloneCount + state.index; }
    function setTrackOffset(animate){
      const target = track.children[getTrackPosition()];
      const offset = target ? target.offsetLeft : 0;
      if(!animate){
        track.style.transition = 'none';
        track.style.transform = `translateX(-${offset}px)`;
        requestAnimationFrame(() => { track.style.transition = ''; });
        return;
      }
      track.style.transform = `translateX(-${offset}px)`;
    }
    function renderTrack(){
      const fragment = document.createDocumentFragment();
      state.cloneCount = shouldLoop() ? state.perView : 0;

      for(let i = state.cloneCount; i > 0; i -= 1){
        fragment.appendChild(options.renderItem(getItem(state.total - i)));
      }
      options.items.forEach((item) => fragment.appendChild(options.renderItem(item)));
      for(let i = 0; i < state.cloneCount; i += 1){
        fragment.appendChild(options.renderItem(getItem(i)));
      }
      track.replaceChildren(fragment);
    }
    function update(){
      const nextPerView = Math.min(options.perView(), state.total || options.perView());
      const didLayoutChange = nextPerView !== state.perView || track.children.length === 0;
      state.perView = nextPerView;
      state.index = state.total ? (state.index + state.total) % state.total : 0;
      root.style.setProperty('--reviews-per-view', String(state.perView));
      root.classList.toggle('is-static', !shouldLoop());
      controls.hidden = !shouldLoop();
      if(didLayoutChange) renderTrack();
      setTrackOffset(false);
    }
    function move(step){
      if(!shouldLoop() || state.isSnapping) return;
      state.index += step;
      setTrackOffset(true);
    }

    prev.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    track.addEventListener('transitionend', (event) => {
      if(event.target !== track || !shouldLoop()) return;
      if(state.index >= state.total || state.index < 0){
        state.isSnapping = true;
        state.index = (state.index + state.total) % state.total;
        setTrackOffset(false);
        requestAnimationFrame(() => { state.isSnapping = false; });
      }
    });

    let startX = 0;
    let startY = 0;
    viewport.addEventListener('touchstart', (event) => {
      const touch = event.touches[0];
      startX = touch.clientX;
      startY = touch.clientY;
    }, { passive: true });
    viewport.addEventListener('touchend', (event) => {
      const touch = event.changedTouches[0];
      const deltaX = touch.clientX - startX;
      const deltaY = touch.clientY - startY;
      if(Math.abs(deltaX) > 42 && Math.abs(deltaX) > Math.abs(deltaY)) move(deltaX < 0 ? 1 : -1);
    }, { passive: true });

    function getViewportWidth(){ return viewport.clientWidth || viewport.getBoundingClientRect().width; }

    update();
    return { root, update, getViewportWidth };
  }

  function createFallbackMessage(text, isError){
    const fallback = createTextElement('p', isError ? 'reviews-fallback is-error' : 'reviews-fallback', text);
    fallback.setAttribute('role', 'status');
    return fallback;
  }

  function updateStatus(text){ status.textContent = text || ''; status.hidden = !text; }
  function updateLoadMoreVisibility(filteredReviews){ loadMoreButton.hidden = activeCategory !== 'buyers' || visibleCount >= filteredReviews.length || filteredReviews.length === 0; }

  function renderBuyers(){
    const filteredReviews = reorderBuyerReviews(getFilteredReviews());
    grid.className = 'reviews-grid reviews-special-panel';
    grid.setAttribute('role', 'tabpanel');
    grid.setAttribute('aria-labelledby', 'review-tab-buyers');
    loadMoreButton.hidden = true;

    if(!filteredReviews.length){
      grid.replaceChildren(createFallbackMessage('Скоро здесь появятся отзывы покупателей.', false));
    } else {
      buyersCarousel = createCarousel({
        rootClass: 'buyers-carousel',
        items: filteredReviews,
        perView: getBuyerPerView,
        renderItem: createReviewCard,
        prevLabel: 'Предыдущие отзывы покупателей',
        nextLabel: 'Следующие отзывы покупателей'
      });
      grid.replaceChildren(buyersCarousel.root);
      scheduleCarouselUpdate(buyersCarousel, () => buyersCarousel);
    }

    updateStatus(filteredReviews.length ? 'Отзывы наших покупателей' : 'Пока нет отзывов покупателей.');
  }

  function renderDoctors(){
    grid.className = 'reviews-grid reviews-special-panel';
    grid.setAttribute('role', 'tabpanel');
    grid.setAttribute('aria-labelledby', 'review-tab-doctors');
    loadMoreButton.hidden = true;
    if(doctorsError){ grid.replaceChildren(createFallbackMessage(doctorsError, true)); updateStatus(''); return; }
    if(!doctors.length){ grid.replaceChildren(createFallbackMessage('Скоро здесь появятся мнения специалистов.', false)); updateStatus(''); return; }
    doctorsCarousel = createCarousel({
      rootClass: 'doctors-carousel',
      items: doctors,
      perView: () => 1,
      renderItem: createDoctorCard,
      prevLabel: 'Предыдущий врач',
      nextLabel: 'Следующий врач'
    });
    grid.replaceChildren(doctorsCarousel.root);
    scheduleCarouselUpdate(doctorsCarousel, () => doctorsCarousel);
    updateStatus('');
  }

  function scheduleCarouselUpdate(carousel, getCurrentCarousel, attempt = 0){
    if(!carousel || carousel !== getCurrentCarousel()) return;

    requestAnimationFrame(() => {
      if(!carousel || carousel !== getCurrentCarousel()) return;
      carousel.update();
      if(carousel.getViewportWidth && carousel.getViewportWidth() === 0 && attempt < 4){
        scheduleCarouselUpdate(carousel, getCurrentCarousel, attempt + 1);
      }
    });
  }

  function renderClinics(){
    grid.className = 'reviews-grid reviews-special-panel';
    grid.setAttribute('role', 'tabpanel');
    grid.setAttribute('aria-labelledby', 'review-tab-clinics');
    loadMoreButton.hidden = true;
    if(clinicsError){ grid.replaceChildren(createFallbackMessage(clinicsError, true)); updateStatus(''); return; }
    if(!clinics.length){ grid.replaceChildren(createFallbackMessage('Скоро здесь появятся клиники-партнёры.', false)); updateStatus(''); return; }

    const wrap = document.createElement('div');
    wrap.className = 'clinics-section';
    wrap.appendChild(createTextElement('h3', 'clinics-title', 'Клиники, которые нам доверяют'));
    clinicsCarousel = createCarousel({
      rootClass: 'clinics-carousel',
      items: clinics,
      perView: getClinicPerView,
      renderItem: createClinicCard,
      prevLabel: 'Предыдущие клиники',
      nextLabel: 'Следующие клиники'
    });
    wrap.appendChild(clinicsCarousel.root);
    grid.replaceChildren(wrap);
    scheduleCarouselUpdate(clinicsCarousel, () => clinicsCarousel);
    updateStatus('');
  }

  function renderReviews(){
    if(activeCategory === 'doctors') { renderDoctors(); return; }
    if(activeCategory === 'clinics') { renderClinics(); return; }
    renderBuyers();
  }

  function setActiveCategory(category){
    if(!tabs.some((tab) => tab.id === category)) return;
    if(activeCategory === category) return;
    activeCategory = category;
    visibleCount = getPageSize();
    updateTabState();
    renderReviews();
  }

  tabsContainer.addEventListener('click', (event) => {
    const button = event.target.closest('[data-review-category]');
    if(!button) return;
    setActiveCategory(button.dataset.reviewCategory);
  });

  tabsContainer.addEventListener('keydown', (event) => {
    if(event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const currentIndex = tabs.findIndex((tab) => tab.id === activeCategory);
    const step = event.key === 'ArrowRight' ? 1 : -1;
    const nextIndex = (currentIndex + step + tabs.length) % tabs.length;
    setActiveCategory(tabs[nextIndex].id);
    const nextTab = tabsContainer.querySelector(`[data-review-category="${tabs[nextIndex].id}"]`);
    if(nextTab) nextTab.focus();
  });

  loadMoreButton.addEventListener('click', () => { visibleCount += getPageSize(); renderBuyers(); });

  if(typeof mobileMq.addEventListener === 'function'){
    mobileMq.addEventListener('change', () => {
      visibleCount = getPageSize();
      renderReviews();
    });
  }

  window.addEventListener('resize', () => {
    if(buyersCarousel) buyersCarousel.update();
    if(doctorsCarousel) doctorsCarousel.update();
    if(clinicsCarousel) clinicsCarousel.update();
  });

  function loadJson(url){
    return fetch(url).then((response) => {
      if(!response.ok) throw new Error('JSON не загрузился');
      return response.json();
    });
  }

  renderTabs();
  renderReviews();

  loadJson('data/reviews.json')
    .then((data) => { reviews = Array.isArray(data) ? data.filter(isValidReview) : []; renderReviews(); })
    .catch(() => { reviews = []; renderReviews(); });

  loadJson('data/doctors.json')
    .then((data) => { doctors = Array.isArray(data) ? data.filter(isValidDoctor) : []; doctorsError = ''; renderReviews(); })
    .catch(() => { doctors = []; doctorsError = 'Не удалось загрузить данные врачей. Попробуйте обновить страницу позже.'; renderReviews(); });

  loadJson('data/clinics.json')
    .then((data) => { clinics = Array.isArray(data) ? data.filter(isValidClinic) : []; clinicsError = ''; renderReviews(); })
    .catch(() => { clinics = []; clinicsError = 'Не удалось загрузить данные клиник. Попробуйте обновить страницу позже.'; renderReviews(); });
})();
