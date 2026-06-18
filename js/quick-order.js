(function () {
  const root = document.querySelector('.akvalife-home');
  if (!root) return;

  const openButton = document.querySelector('[data-quick-order-open]');
  const modal = document.querySelector('[data-quick-order-modal]');
  const dialog = modal ? modal.querySelector('[data-quick-order-dialog]') : null;
  const closeButton = modal ? modal.querySelector('[data-quick-order-close]') : null;
  const form = modal ? modal.querySelector('[data-quick-order-form]') : null;
  const success = modal ? modal.querySelector('[data-quick-order-success]') : null;

  if (!openButton || !modal || !dialog || !closeButton || !form || !success) return;

  const focusableSelector = [
    'a[href]',
    'button:not([disabled])',
    'textarea:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    '[tabindex]:not([tabindex="-1"])'
  ].join(',');

  const getFocusable = () => Array.from(dialog.querySelectorAll(focusableSelector));

  const setOpenState = (isOpen) => {
    modal.classList.toggle('is-open', isOpen);
    modal.setAttribute('aria-hidden', String(!isOpen));
    document.body.classList.toggle('modal-open', isOpen);
  };

  const openModal = () => {
    setOpenState(true);
    const focusable = getFocusable();
    (focusable[0] || dialog).focus();
  };

  const closeModal = () => {
    setOpenState(false);
    openButton.focus();
  };

  const onKeydown = (event) => {
    if (!modal.classList.contains('is-open')) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      closeModal();
      return;
    }

    if (event.key !== 'Tab') return;

    const focusable = getFocusable();
    if (!focusable.length) {
      event.preventDefault();
      dialog.focus();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;

    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const onBackdropClick = (event) => {
    if (event.target === modal || event.target.hasAttribute('data-quick-order-backdrop')) {
      closeModal();
    }
  };

  openButton.addEventListener('click', openModal);
  closeButton.addEventListener('click', closeModal);
  modal.addEventListener('click', onBackdropClick);
  document.addEventListener('keydown', onKeydown);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    form.hidden = true;
    success.hidden = false;
    success.focus();

    // TODO: Подключить здесь отправку формы в Bitrix/CRM (fetch/XHR с передачей имени, телефона и продукта).
  });
})();
