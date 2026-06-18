(function(){
  const root = document.querySelector('[data-ecosystem]');
  const track = root?.querySelector('[data-ecosystem-track]');
  const modal = document.querySelector('[data-universal-modal]');
  const rutubeModal = document.querySelector('[data-rutube-video-modal]');
  if(!root || !track || !modal || !rutubeModal) return;

  const slides = Array.from(track.children);
  const prev = root.querySelector('.ecosystem-prev');
  const next = root.querySelector('.ecosystem-next');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const switcher = document.querySelector('[data-eco-switch]');
  let index = 0;
  let pointerDown = false;
  let startX = 0;
  let startY = 0;
  let currentX = 0;
  let currentY = 0;
  let lastFocus = null;
  let lastRutubeTrigger = null;

  const modalTitle = modal.querySelector('#akva-modal-title');
  const modalContent = modal.querySelector('[data-modal-content]');
  const dialog = modal.querySelector('.akva-modal-dialog');
  const rutubeFrame = rutubeModal.querySelector('[data-rutube-frame]');
  const rutubeDialog = rutubeModal.querySelector('.rutube-video-modal__dialog');
  const RUTUBE_SRC = 'https://rutube.ru/play/embed/e0c7983768f3ff89b143a3684efafc78/?skinColor=000000';

  const modalData = {
    water: {
      title: 'Как ионизаторы AkvaLife меняют воду',
      paragraphs: [
        'Ионизация — это процесс электролиза: постоянный электрический ток проходит через воду и разделяет её на две фракции с принципиально разными свойствами.',
        'В ионизаторе AkvaLife это происходит через систему электродов и хлопковой мембраны собственного производства.',
        'В результате вы получаете воду с заданными параметрами: pH, ОВП, а также насыщенную молекулярным водородом или ионами серебра — в зависимости от режима.'
      ],
      chips: ['pH', 'ОВП', 'H₂', 'Ag⁺'],
      tabDetails: {
        pH: {
          title: 'pH — кислотно-щелочной баланс',
          text: 'Шкала от 0 до 14. Показывает, насколько вода кислая или щелочная. Чем выше — тем щелочнее. Значение 7 — нейтральная вода.'
        },
        'ОВП': {
          title: 'Что такое ОВП',
          text: 'Это окислительно-восстановительный потенциал, измеряемый в мВ. Положительный ОВП — вода-оксидант (окисляет), отрицательный — вода-антиоксидант (защищает). Для ежедневного питья выбирайте воду с отрицательным ОВП.'
        },
        'H₂': {
          title: 'H₂ — молекулярный водород',
          text: 'Образуется при ионизации воды. Это селективный антиоксидант, который помогает восстанавливаться после нагрузок и поддерживать энергетический тонус.'
        },
        'Ag⁺': {
          title: 'Что такое серебряная вода',
          text: 'Серебряная вода — это вода, насыщенная ионами серебра Ag⁺. Используется для наружного применения, гигиены, обработки кожи и бытовой дезинфекции.'
        }
      }
    },
    'hydrogen-water': {
      title: 'Как работает генератор водородной воды AkvaLife',
      paragraphs: [
        'Водородная вода создаётся за счёт технологии PEM/SPE-электролиза с применением протонопроводящей мембраны DuPont N117.',
        'При работе генератора молекулы воды расщепляются под действием электрического тока. На катодной стороне образуется молекулярный водород H₂, который растворяется в воде и насыщает её активным водородом. Мембрана DuPont N117 выступает как селективный барьер: она пропускает протоны, но разделяет зоны образования водорода и кислорода.',
        'Благодаря этому водород насыщает воду более чисто и стабильно, а побочные продукты электролиза не смешиваются с питьевой водой. Такая технология позволяет получать воду с высоким содержанием молекулярного водорода без изменения её естественного вкуса и без добавления химических реагентов.',
        'Результат — свежая водородная вода, насыщенная H₂ непосредственно перед употреблением.'
      ],
      image: {
        src: 'assets/images/products/spe-pem.webp',
        alt: 'Схема PEM/SPE-электролиза с мембраной DuPont N117'
      }
    },
    air: {
      title: 'Как работает увлажнитель AkvaLife',
      paragraphs: ['Увлажнитель AkvaLife превращает воду в мелкодисперсный холодный пар и равномерно распределяет его в помещении. Это помогает поддерживать комфортный уровень влажности без перегрева воздуха, лишнего шума и ощущения тяжёлой сырости.'],
      chips: ['Влажность', 'Ультразвук', 'Тихий формат'],
      tabDetails: {
        'Влажность': {
          title: 'Комфортная влажность 40–60%',
          text: 'Оптимальный уровень влажности воздуха в помещении — примерно 40–60%. В этом диапазоне воздух ощущается мягче и комфортнее для повседневной жизни.'
        },
        'Ультразвук': {
          title: 'Ультразвуковая технология холодного пара',
          text: 'Ультразвуковой модуль создаёт высокочастотные колебания и превращает воду в мелкодисперсный холодный пар. Увлажнение происходит без кипячения и без перегрева воздуха.'
        },
        'Тихий формат': {
          title: 'Тихая работа для дома',
          text: 'Ультразвуковой увлажнитель работает мягко и почти бесшумно. Он не создаёт раздражающего бульканья и подходит для спальни, детской комнаты и кабинета.'
        }
      }
    },
    supplements: {
      title: 'Как работают пищевые добавки AkvaLife',
      paragraphs: [
        'Пищевые добавки AkvaLife — часть ежедневной экосистемы: воды, восстановления и wellness-ритуалов.',
        'Они используются как поддержка и не заменяют полноценное питание, назначенное лечение или рекомендации специалиста.',
        'Линейка помогает мягко поддерживать энергию, комфорт и восстановление в привычном ритме дня.'
      ],
      chips: ['Ежедневный ритуал', 'Поддержка']
    },
    neuro: {
      title: 'Как работают аппараты Нейродэнс',
      intro: 'Нейродэнс Аксон и Нейродэнс ПКМ относятся к физиотерапевтическим аппаратам для воздействия импульсами электрического тока низкой частоты. Такое воздействие применяется локально — по зонам, указанным в инструкции, и подбирается по режиму, мощности и длительности процедуры.'
    }
  };

  function createPhDetailCard(){
    const card = document.createElement('section');
    card.className = 'ph-detail-card';

    const title = document.createElement('h5');
    title.className = 'ph-detail-title';
    title.textContent = 'Что такое pH';

    const scale = document.createElement('div');
    scale.className = 'ph-scale';
    scale.setAttribute('aria-hidden', 'true');

    const labels = document.createElement('div');
    labels.className = 'ph-scale-labels';
    ['0 — сильнокислая', '7 — нейтральная', '14 — сильнощелочная'].forEach((label) => {
      const span = document.createElement('span');
      span.textContent = label;
      labels.appendChild(span);
    });

    const legend = document.createElement('ul');
    legend.className = 'ph-legend';
    const legendItems = [
      ['var(--danger)', 'pH 2.5 — кислотная вода AkvaLife (гигиена, уход)'],
      ['#d48a46', 'pH 4–5 — лимонный сок, уксус'],
      ['#5f9a5e', 'pH 7 — обычная водопроводная вода'],
      ['#52a9c9', 'pH 8.5–8.7 — щелочная вода для ежедневного питья'],
      ['#4c6fc8', 'pH 9–9.4 — краткий курс, детокс'],
      ['#7d5ac2', 'pH 11.2 — максимум AkvaLife (бытовые нужды)']
    ];
    legendItems.forEach(([color, text]) => {
      const item = document.createElement('li');
      const dot = document.createElement('span');
      dot.className = 'ph-legend-dot';
      dot.style.backgroundColor = color;
      dot.setAttribute('aria-hidden', 'true');
      const content = document.createElement('span');
      content.textContent = text;
      item.append(dot, content);
      legend.appendChild(item);
    });

    const accents = document.createElement('div');
    accents.className = 'ph-accent-grid';
    const accentItems = [
      ['ph-accent-red', 'pH 2.5–6', 'Кислотная и серебряная вода — уход, гигиена, быт'],
      ['ph-accent-cyan', 'pH 8.5–8.7', 'Оптимально для ежедневного питья'],
      ['ph-accent-violet', 'До pH 11.2', 'Максимум — для уборки и замачивания продуктов']
    ];
    accentItems.forEach(([styleClass, value, text]) => {
      const panel = document.createElement('article');
      panel.className = `ph-accent-card ${styleClass}`;
      const valueEl = document.createElement('strong');
      valueEl.textContent = value;
      const textEl = document.createElement('p');
      textEl.textContent = text;
      panel.append(valueEl, textEl);
      accents.appendChild(panel);
    });

    card.append(title, scale, labels, legend, accents);
    return card;
  }



  function createOrpDetailCard(){
    const card = document.createElement('section');
    card.className = 'orp-detail-card';

    const title = document.createElement('h5');
    title.className = 'orp-detail-title';
    title.textContent = 'Что такое ОВП';

    const scale = document.createElement('div');
    scale.className = 'orp-scale';
    scale.setAttribute('aria-hidden', 'true');

    const labels = document.createElement('div');
    labels.className = 'orp-scale-labels';
    ['-900 мВ — антиоксидант', '0', '+400 мВ — окислитель'].forEach((label) => {
      const span = document.createElement('span');
      span.textContent = label;
      labels.appendChild(span);
    });

    const legend = document.createElement('ul');
    legend.className = 'orp-legend';
    const legendItems = [
      ['#5e8fb8', 'до −900 мВ — щелочная вода AkvaLife (антиоксидантная защита)'],
      ['#78b9bc', '≈ −200 мВ — водородная вода AkvaLife'],
      ['#b0b4ad', '−50…+50 мВ — свежие овощи и фрукты'],
      ['#d2a485', '+200…+400 мВ — обычная водопроводная вода'],
      ['#c98770', '+400 мВ и выше — газировка, кофе, чай']
    ];
    legendItems.forEach(([color, text]) => {
      const item = document.createElement('li');
      const dot = document.createElement('span');
      dot.className = 'orp-legend-dot';
      dot.style.backgroundColor = color;
      dot.setAttribute('aria-hidden', 'true');
      const content = document.createElement('span');
      content.textContent = text;
      item.append(dot, content);
      legend.appendChild(item);
    });

    const cards = document.createElement('div');
    cards.className = 'orp-accent-grid';
    const accentItems = [
      ['orp-accent-blue', 'до −900 мВ', 'Щелочная вода — максимальная антиоксидантная активность'],
      ['orp-accent-mint', '≈ −200 мВ', 'Водородная вода — мягкая антиоксидантная защита'],
      ['orp-accent-peach', '+200…+400 мВ', 'Водопроводная вода — окисляет клетки']
    ];
    accentItems.forEach(([styleClass, value, text]) => {
      const panel = document.createElement('article');
      panel.className = `orp-accent-card ${styleClass}`;
      const valueEl = document.createElement('strong');
      valueEl.textContent = value;
      const textEl = document.createElement('p');
      textEl.textContent = text;
      panel.append(valueEl, textEl);
      cards.appendChild(panel);
    });

    const footnote = document.createElement('p');
    footnote.className = 'orp-footnote';
    footnote.textContent = 'Чем ниже ОВП — тем выше антиоксидантный потенциал воды. Отрицательный ОВП означает, что вода способна нейтрализовать свободные радикалы — молекулы, которые повреждают клетки и ускоряют старение.';

    card.append(title, scale, labels, legend, cards, footnote);
    return card;
  }

  function createH2DetailCard(){
    const card = document.createElement('section');
    card.className = 'h2-detail-card';

    const title = document.createElement('h5');
    title.className = 'h2-detail-title';
    title.textContent = 'Что такое H₂';

    const description = document.createElement('p');
    description.className = 'h2-detail-description';
    description.textContent = 'Молекулярный водород — самый маленький антиоксидант. Он легко проникает в ткани и помогает нейтрализовать избыток свободных радикалов, не нарушая естественные процессы организма.';

    const scale = document.createElement('div');
    scale.className = 'h2-scale';
    scale.setAttribute('aria-hidden', 'true');

    const labels = document.createElement('div');
    labels.className = 'h2-scale-labels';
    ['0 ppb — нет водорода', '100–200 ppb — базовое насыщение', 'до 300 ppb — водородная вода AkvaLife'].forEach((label) => {
      const span = document.createElement('span');
      span.textContent = label;
      labels.appendChild(span);
    });

    const legend = document.createElement('ul');
    legend.className = 'h2-legend';
    const legendItems = [
      ['#d5d8dc', '0 ppb — обычная вода без насыщения водородом'],
      ['#8fa6bb', '100–200 ppb — мягкое насыщение молекулярным водородом'],
      ['#536985', 'до 300 ppb — водородная вода AkvaLife'],
      ['#7b92a9', 'ОВП ≈ −200 мВ — мягкий антиоксидантный потенциал']
    ];
    legendItems.forEach(([color, text]) => {
      const item = document.createElement('li');
      const dot = document.createElement('span');
      dot.className = 'h2-legend-dot';
      dot.style.backgroundColor = color;
      dot.setAttribute('aria-hidden', 'true');
      const content = document.createElement('span');
      content.textContent = text;
      item.append(dot, content);
      legend.appendChild(item);
    });

    const cards = document.createElement('div');
    cards.className = 'h2-accent-grid';
    const accentItems = [
      ['h2-accent-strong', 'H₂ до 300 ppb', 'Насыщение воды молекулярным водородом'],
      ['h2-accent-mid', 'ОВП ≈ −200 мВ', 'Мягкий антиоксидантный потенциал'],
      ['h2-accent-soft', 'Для восстановления', 'Поддержка после нагрузок и ежедневного энергетического тонуса']
    ];
    accentItems.forEach(([styleClass, value, text]) => {
      const panel = document.createElement('article');
      panel.className = `h2-accent-card ${styleClass}`;
      const valueEl = document.createElement('strong');
      valueEl.textContent = value;
      const textEl = document.createElement('p');
      textEl.textContent = text;
      panel.append(valueEl, textEl);
      cards.appendChild(panel);
    });

    card.append(title, description, scale, labels, legend, cards);
    return card;
  }



  function createSilverDetailCard(){
    const card = document.createElement('section');
    card.className = 'silver-detail-card';

    const title = document.createElement('h5');
    title.className = 'silver-detail-title';
    title.textContent = 'Что такое серебряная вода';

    const description = document.createElement('p');
    description.className = 'silver-detail-description';
    description.textContent = 'Серебряная вода — это вода, насыщенная ионами серебра Ag⁺. Используется для наружного применения, гигиены, обработки кожи и бытовой дезинфекции.';

    const scale = document.createElement('div');
    scale.className = 'silver-scale';
    scale.setAttribute('aria-hidden', 'true');

    const labels = document.createElement('div');
    labels.className = 'silver-scale-labels';
    ['0,01 мг/л — мягкая концентрация', '1–5 мг/л — рабочий диапазон', 'до 20 мг/л — максимальная концентрация AkvaLife'].forEach((label) => {
      const span = document.createElement('span');
      span.textContent = label;
      labels.appendChild(span);
    });

    const legend = document.createElement('ul');
    legend.className = 'silver-legend';
    const legendItems = [
      ['#d8dbdf', 'Ag⁺ 0,01–0,1 мг/л — мягкий режим гигиенического применения'],
      ['#8d9eae', 'Ag⁺ 1–5 мг/л — основной диапазон для наружного применения'],
      ['#7a7368', 'Ag⁺ до 20 мг/л — концентрированный режим для бытовых задач'],
      ['#a58e66', 'Серебряная вода AkvaLife — для гигиены, наружного ухода и дезинфекции']
    ];
    legendItems.forEach(([color, text]) => {
      const item = document.createElement('li');
      const dot = document.createElement('span');
      dot.className = 'silver-legend-dot';
      dot.style.backgroundColor = color;
      dot.setAttribute('aria-hidden', 'true');
      const content = document.createElement('span');
      content.textContent = text;
      item.append(dot, content);
      legend.appendChild(item);
    });

    const cards = document.createElement('div');
    cards.className = 'silver-accent-grid';
    const accentItems = [
      ['silver-accent-main', 'Ag⁺ 0,01–20 мг/л', 'Диапазон концентрации ионов серебра в воде AkvaLife'],
      ['silver-accent-hygiene', 'Для гигиены', 'Наружное применение, уход за кожей и ежедневные гигиенические задачи'],
      ['silver-accent-disinfect', 'Для дезинфекции', 'Подходит для бытовой обработки и санитарного применения']
    ];
    accentItems.forEach(([styleClass, value, text]) => {
      const panel = document.createElement('article');
      panel.className = `silver-accent-card ${styleClass}`;
      const valueEl = document.createElement('strong');
      valueEl.textContent = value;
      const textEl = document.createElement('p');
      textEl.textContent = text;
      panel.append(valueEl, textEl);
      cards.appendChild(panel);
    });

    const footnote = document.createElement('p');
    footnote.className = 'silver-footnote';
    footnote.textContent = 'Серебряная вода AkvaLife обладает антибактериальным, противовирусным и противогрибковым действием. Используется для наружного применения, гигиены и дезинфекции.';

    card.append(title, description, scale, labels, legend, cards, footnote);
    return card;
  }
  function createAirScaleCard(){
    const wrap = document.createElement('section');
    wrap.className = 'air-modal-scale';
    const meter = document.createElement('div');
    meter.className = 'air-modal-meter';
    meter.textContent = '0% — 40–60% — 100%';
    const list = document.createElement('div');
    list.className = 'air-modal-grid';
    [['Ниже 40%','Сухой воздух: может усиливать ощущение сухости кожи, носа и горла.'],['40–60%','Комфортный диапазон: оптимальный баланс для дома, спальни и детской.'],['Выше 60%','Избыточная влажность: может создавать ощущение сырости и духоты.']].forEach(([title,text])=>{const card=document.createElement('article');const h=document.createElement('strong');h.textContent=title;const p=document.createElement('p');p.textContent=text;card.append(h,p);list.appendChild(card);});
    wrap.append(meter,list); return wrap;
  }
  function createAirSteps(items){
    const wrap = document.createElement('section');
    wrap.className = 'air-modal-steps';
    items.forEach(([title,text])=>{const card=document.createElement('article');const h=document.createElement('strong');h.textContent=title;const p=document.createElement('p');p.textContent=text;card.append(h,p);wrap.appendChild(card);});
    return wrap;
  }


  function createNeuroModalContent(data){
    const wrapper = document.createElement('section');
    wrapper.className = 'neuro-modal-content';

    const intro = document.createElement('p');
    intro.className = 'neuro-modal-intro';
    intro.textContent = data.intro;

    const visual = document.createElement('section');
    visual.className = 'neuro-modal-visual';
    const scaleTitle = document.createElement('h4');
    scaleTitle.className = 'neuro-modal-scale-title';
    scaleTitle.textContent = 'Низкочастотные импульсы';
    const scale = document.createElement('div');
    scale.className = 'neuro-modal-scale';
    scale.setAttribute('aria-hidden', 'true');
    const scaleLabels = document.createElement('div');
    scaleLabels.className = 'neuro-modal-scale-labels';
    ['локальное воздействие', 'регулируемая мощность', 'программы / режимы'].forEach((label) => {
      const item = document.createElement('span');
      item.textContent = label;
      scaleLabels.appendChild(item);
    });
    visual.append(scaleTitle, scale, scaleLabels);

    const cards = document.createElement('div');
    cards.className = 'neuro-modal-cards';
    [
      ['Низкочастотное воздействие', 'Импульсы электрического тока низкой частоты передаются через рабочий электрод на выбранную область. Формат рассчитан на физиотерапевтическое применение согласно инструкции.'],
      ['Аксон', 'Компактный противоболевой аппарат для локального применения. Подходит для работы с областью острой и хронической боли по инструкции.'],
      ['ПКМ', 'Универсальный аппарат для динамической электронейростимуляции с режимами и предустановленными программами воздействия.']
    ].forEach(([title, text]) => {
      const card = document.createElement('article');
      card.className = 'neuro-modal-card';
      const heading = document.createElement('h5');
      heading.textContent = title;
      const content = document.createElement('p');
      content.textContent = text;
      card.append(heading, content);
      cards.appendChild(card);
    });

    const disclaimer = document.createElement('p');
    disclaimer.className = 'neuro-modal-disclaimer';
    disclaimer.textContent = 'Использовать строго согласно инструкции. При наличии противопоказаний, кардиостимулятора, беременности, острых состояний или хронических заболеваний требуется консультация специалиста.';

    wrapper.append(intro, visual, cards, disclaimer);
    return wrapper;
  }

  function getActiveSlide(){
    return slides[index] || null;
  }

  function updateEcosystemHeight(){
    const activeSlide = getActiveSlide();
    const viewport = root.querySelector('.ecosystem-viewport');
    if(!activeSlide || !viewport) return;
    viewport.style.height = 'auto';
    const nextHeight = activeSlide.scrollHeight;
    if(nextHeight > 0){
      viewport.style.height = `${nextHeight}px`;
    }
  }

  function collapseMobileAccordion(scope){
    const cards = (scope || root).querySelectorAll('.mobile-accordion-card');
    cards.forEach((card) => {
      card.classList.remove('is-open');
      const toggle = card.querySelector('.mobile-accordion-toggle');
      if(toggle) toggle.setAttribute('aria-expanded', 'false');
    });
  }

  function updateSwitcher(){
    if(!switcher) return;
    const items = switcher.querySelectorAll('[data-eco-target]');
    items.forEach((item) => {
      const active = slides[index]?.dataset.ecoKey === item.dataset.ecoTarget;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
      if(active){
        item.setAttribute('aria-current', 'true');
        item.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      } else {
        item.removeAttribute('aria-current');
      }
    });
  }

  function update(animate = true){
    if(mobileMq.matches){
      collapseMobileAccordion(getActiveSlide());
    }
    track.style.transition = animate && !prefersReduced ? 'transform .7s cubic-bezier(.22,1,.36,1)' : 'none';
    track.style.transform = `translate3d(${-index * 100}%,0,0)`;
    updateSwitcher();
    updateEcosystemHeight();
  }
  function nextSlide(){ index = (index + 1) % slides.length; update(true); }
  function prevSlide(){ index = (index - 1 + slides.length) % slides.length; update(true); }

  function closeModal(){
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    delete modal.dataset.modalKey;
    if(lastFocus) lastFocus.focus();
  }


  function createHydrogenModalContent(data){
    const wrapper = document.createElement('div');
    wrapper.className = 'ecosystem-modal-hydrogen';

    const textWrap = document.createElement('div');
    textWrap.className = 'ecosystem-modal-hydrogen__text';
    data.paragraphs.forEach((text) => {
      const paragraph = document.createElement('p');
      paragraph.textContent = text;
      textWrap.appendChild(paragraph);
    });

    const imageWrap = document.createElement('figure');
    imageWrap.className = 'ecosystem-modal-hydrogen__visual';
    const image = document.createElement('img');
    image.className = 'ecosystem-modal-hydrogen__image';
    image.src = data.image.src;
    image.alt = data.image.alt;
    image.loading = 'lazy';
    image.decoding = 'async';
    image.addEventListener('error', () => imageWrap.remove(), { once: true });
    imageWrap.appendChild(image);

    wrapper.append(textWrap, imageWrap);
    return wrapper;
  }

  function createRutubeIframe(){
    const iframe = document.createElement('iframe');
    iframe.src = RUTUBE_SRC;
    iframe.width = '720';
    iframe.height = '405';
    iframe.title = 'Видеообзор увлажнителя воздуха AkvaLife';
    iframe.allow = 'clipboard-write; autoplay';
    iframe.allowFullscreen = true;
    iframe.loading = 'lazy';
    iframe.style.border = 'none';
    return iframe;
  }

  function openRutubeModal(trigger){
    lastRutubeTrigger = trigger;
    rutubeFrame.replaceChildren(createRutubeIframe());
    rutubeModal.hidden = false;
    rutubeModal.classList.add('is-open');
    document.body.classList.add('modal-open');
    rutubeDialog.focus();
  }

  function closeRutubeModal(){
    rutubeFrame.replaceChildren();
    rutubeModal.classList.remove('is-open');
    rutubeModal.hidden = true;
    document.body.classList.remove('modal-open');
    if(lastRutubeTrigger) lastRutubeTrigger.focus();
  }
  function openModal(key, trigger){
    const data = modalData[key];
    if(!data) return;
    lastFocus = trigger;
    modalTitle.textContent = data.title;
    modalContent.replaceChildren();
    modal.dataset.modalKey = key;
    if(key === 'neuro'){
      modalContent.appendChild(createNeuroModalContent(data));
    } else if(key === 'hydrogen-water'){
      modalContent.appendChild(createHydrogenModalContent(data));
    } else {
      data.paragraphs.forEach((text) => {
        const paragraph = document.createElement('p');
        paragraph.textContent = text;
        modalContent.appendChild(paragraph);
      });
    }
    if(data.chips?.length){
      const tabsUid = `modal-tabs-${key}`;
      const tabpanelId = `${tabsUid}-panel`;

      const chips = document.createElement('div');
      chips.className = 'modal-chips';
      chips.setAttribute('role', 'tablist');
      chips.setAttribute('aria-label', key === 'air' ? 'Параметры воздуха' : 'Параметры воды');

      const tabPanel = document.createElement('section');
      tabPanel.className = 'modal-tabpanel';
      tabPanel.id = tabpanelId;
      tabPanel.setAttribute('role', 'tabpanel');
      tabPanel.setAttribute('aria-live', 'polite');
      tabPanel.tabIndex = 0;

      const panelTitle = document.createElement('h4');
      panelTitle.className = 'modal-tabpanel-title';
      const panelText = document.createElement('p');
      panelText.className = 'modal-tabpanel-text';
      const panelExtra = document.createElement('div');
      panelExtra.className = 'modal-tabpanel-extra';
      tabPanel.append(panelTitle, panelText, panelExtra);

      const tabs = [];
      const setActiveTab = (nextIndex, shouldFocus = false) => {
        tabs.forEach((tab, tabIndex) => {
          const selected = tabIndex === nextIndex;
          tab.setAttribute('aria-selected', String(selected));
          tab.tabIndex = selected ? 0 : -1;
          if(selected){
            tabPanel.setAttribute('aria-labelledby', tab.id);
            const tabData = data.tabDetails?.[tab.dataset.value];
            panelTitle.textContent = tabData?.title || tab.textContent || '';
            panelText.textContent = tabData?.text || '';
            panelExtra.replaceChildren();
            if(key === 'water' && tab.dataset.value === 'pH'){
              panelExtra.appendChild(createPhDetailCard());
            }
            if(key === 'water' && tab.dataset.value === 'ОВП'){
              panelExtra.appendChild(createOrpDetailCard());
            }
            if(key === 'water' && tab.dataset.value === 'H₂'){
              panelExtra.appendChild(createH2DetailCard());
            }
            if(key === 'water' && tab.dataset.value === 'Ag⁺'){
              panelExtra.appendChild(createSilverDetailCard());
            }
            if(key === 'air' && tab.dataset.value === 'Влажность'){
              panelExtra.appendChild(createAirScaleCard());
            }
            if(key === 'air' && tab.dataset.value === 'Ультразвук'){
              panelExtra.appendChild(createAirSteps([['Вода','Поступает в рабочую зону прибора.'],['Ультразвук','Разбивает воду на мельчайшие частицы.'],['Холодный пар','Мягко распределяется в воздухе.']]));
            }
            if(key === 'air' && tab.dataset.value === 'Тихий формат'){
              panelExtra.appendChild(createAirSteps([['Спальня','Комфортный микроклимат во время отдыха.'],['Детская','Мягкое увлажнение воздуха без лишнего шума.'],['Кабинет','Не отвлекает от работы и повседневных дел.']]));
            }
            tabPanel.classList.remove('is-visible');
            void tabPanel.offsetWidth;
            tabPanel.classList.add('is-visible');
            if(shouldFocus) tab.focus();
          }
        });
      };

      data.chips.forEach((label, idx) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'modal-chip';
        chip.id = `${tabsUid}-tab-${idx}`;
        chip.dataset.value = label;
        chip.setAttribute('role', 'tab');
        chip.setAttribute('aria-controls', tabpanelId);
        chip.setAttribute('aria-selected', 'false');
        chip.tabIndex = -1;
        chip.textContent = label;
        chip.addEventListener('click', () => setActiveTab(idx));
        chip.addEventListener('keydown', (event) => {
          if(event.key === 'ArrowRight' || event.key === 'ArrowLeft'){
            event.preventDefault();
            const direction = event.key === 'ArrowRight' ? 1 : -1;
            const nextIndex = (idx + direction + data.chips.length) % data.chips.length;
            setActiveTab(nextIndex, true);
          }
          if(event.key === 'Enter' || event.key === ' '){
            event.preventDefault();
            setActiveTab(idx);
          }
        });
        tabs.push(chip);
        chips.appendChild(chip);
      });
      setActiveTab(0);

      modalContent.append(chips, tabPanel);
    }
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    dialog.focus();
  }

  root.addEventListener('click', (e) => {
    const videoAction = e.target.closest('[data-rutube-video-trigger]');
    if(videoAction){
      e.preventDefault();
      openRutubeModal(videoAction);
      return;
    }
    const action = e.target.closest('[data-principle],[data-select-category]');
    if(!action) return;
    if(action.dataset.principle) openModal(action.dataset.principle, action);
    if(action.dataset.selectCategory){
      const map = { water: 'ionizers', hydrogen: 'hydrogen', air: 'humidifiers', supplements: 'supplements', neuro: 'neurodens' };
      const category = map[action.dataset.selectCategory];
      const catalog = document.querySelector('#catalog');
      catalog?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
      if(window.AKVA_CAROUSEL?.selectCategory) window.AKVA_CAROUSEL.selectCategory(category);
    }
  });

  prev?.addEventListener('click', prevSlide);
  next?.addEventListener('click', nextSlide);


  switcher?.addEventListener('keydown', (event) => {
    const currentTab = event.target.closest('[data-eco-target]');
    if(!currentTab) return;
    if(event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const tabs = Array.from(switcher.querySelectorAll('[data-eco-target]'));
    const currentTabIndex = tabs.indexOf(currentTab);
    if(currentTabIndex < 0) return;
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    const nextTabIndex = (currentTabIndex + direction + tabs.length) % tabs.length;
    const nextTab = tabs[nextTabIndex];
    if(!nextTab) return;
    const nextIndex = slides.findIndex((slide) => slide.dataset.ecoKey === nextTab.dataset.ecoTarget);
    if(nextIndex < 0) return;
    index = nextIndex;
    update(true);
    nextTab.focus();
  });

  switcher?.addEventListener('click', (event) => {
    const target = event.target.closest('[data-eco-target]');
    if(!target) return;
    const nextIndex = slides.findIndex((slide) => slide.dataset.ecoKey === target.dataset.ecoTarget);
    if(nextIndex < 0) return;
    index = nextIndex;
    update(true);
  });

  root.addEventListener('pointerdown', (e)=>{ pointerDown = true; startX = currentX = e.clientX; startY = currentY = e.clientY; });
  root.addEventListener('pointermove', (e)=>{ if(pointerDown){ currentX = e.clientX; currentY = e.clientY; } }, { passive: true });
  root.addEventListener('pointerup', ()=>{ if(!pointerDown) return; const dx = currentX - startX; const dy = currentY - startY; if(Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.25) (dx < 0 ? nextSlide : prevSlide)(); pointerDown = false; });
  root.addEventListener('pointercancel', ()=> pointerDown = false);

  const mobileMq = window.matchMedia('(max-width: 768px)');

  function setupMobileAccordion(){
    const groups = [
      '.is-water .mode-card',
      '.is-air .air-card',
      '.is-supplements .supplement-card',
      '.is-neuro .neuro-card'
    ];
    groups.forEach((selector) => {
      root.querySelectorAll(selector).forEach((card, cardIndex) => {
        const heading = card.querySelector('b');
        const details = Array.from(card.children).filter((el) => el !== heading);
        if(!heading || details.length === 0 || card.dataset.mobileAccordionReady === 'true') return;

        const content = document.createElement('div');
        content.className = 'mobile-accordion-content';
        details.forEach((el) => content.appendChild(el));

        const toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'mobile-accordion-toggle';
        toggle.textContent = heading.textContent || '';
        const slide = card.closest('.ecosystem-slide');
        const slideIndex = slides.indexOf(slide);
        const contentId = `mobile-accordion-${slideIndex >= 0 ? slideIndex : 'card'}-${cardIndex}`;
        content.id = contentId;
        toggle.setAttribute('aria-controls', contentId);
        toggle.setAttribute('aria-expanded', 'false');

        card.replaceChildren(toggle, content);
        card.classList.add('mobile-accordion-card');

        toggle.addEventListener('click', () => {
          if(!mobileMq.matches) return;
          const expanded = card.classList.toggle('is-open');
          toggle.setAttribute('aria-expanded', String(expanded));
          updateEcosystemHeight();
        });

        const arrow = document.createElement('span');
        arrow.className = 'mobile-accordion-arrow';
        arrow.setAttribute('aria-hidden', 'true');
        toggle.appendChild(arrow);

        card.dataset.mobileAccordionReady = 'true';
      });
    });
  }

  function syncMobileAccordionState(){
    root.querySelectorAll('.mobile-accordion-card').forEach((card) => {
      const toggle = card.querySelector('.mobile-accordion-toggle');
      if(!toggle) return;
      if(!mobileMq.matches){
        card.classList.add('is-open');
        toggle.setAttribute('aria-expanded', 'true');
      } else {
        card.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  modal.addEventListener('click', (e)=>{ if(e.target.closest('[data-modal-close]')) closeModal(); });
  rutubeModal.addEventListener('click', (event) => {
    if(event.target.closest('[data-rutube-video-close]')) closeRutubeModal();
  });
  document.addEventListener('keydown', (e)=>{
    if(e.key !== 'Escape') return;
    if(rutubeModal.classList.contains('is-open')){
      closeRutubeModal();
      return;
    }
    if(modal.classList.contains('is-open')) closeModal();
  });

  if(mobileMq.matches){
    setupMobileAccordion();
  }
  syncMobileAccordionState();
  if(typeof mobileMq.addEventListener === 'function'){
    mobileMq.addEventListener('change', () => {
      if(mobileMq.matches){
        setupMobileAccordion();
      }
      syncMobileAccordionState();
      update(false);
    });
  }

  track.addEventListener('transitionend', updateEcosystemHeight);
  window.addEventListener('resize', updateEcosystemHeight);

  update(false);
})();
