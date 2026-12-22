(() => {
  const modal = document.querySelector('[data-call-modal]');
  const offer = document.querySelector('#offers [data-call]');
  if (!modal || !offer) return;
  const fields = ['#callTitle', '.modal__lead', '[type="submit"]'].map(selector => modal.querySelector(selector));
  const original = fields.map(field => field.textContent);
  const partner = [
    'Обсудим сотрудничество',
    'Оставьте контакты. Мы свяжемся с вами, уточним детали и подготовим индивидуальное предложение.',
    'Отправить заявку'
  ];
  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-call]');
    if (!trigger) return;
    const copy = trigger === offer ? partner : original;
    fields.forEach((field, index) => { field.textContent = copy[index]; });
  }, true);
})();
