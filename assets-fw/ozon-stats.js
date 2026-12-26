/* Живые цифры магазина на Ozon. В JSON только публичные значения, без ключей. */
(function () {
  var endpoint = '/filwerk/data/ozon.json';
  var current = null;

  function human(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  }

  function setText(el, value) {
    if (el.textContent !== value) el.textContent = value;
  }

  function apply(data) {
    if (!data) return;
    document.querySelectorAll('[data-ozon]').forEach(function (el) {
      var key = el.getAttribute('data-ozon');
      if (key === 'rating' && data.rating) setText(el, String(data.rating));
      if ((key === 'orders' || key === 'reviews') && typeof data[key] === 'number') {
        setText(el, human(data[key]));
      }
    });
  }

  function refresh() {
    fetch(endpoint + '?v=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data) return;
        current = data;
        apply(data);
      })
      .catch(function () { /* оставляем статичные значения в разметке */ });
  }

  function boot() {
    refresh();
    if (window.MutationObserver) {
      new MutationObserver(function () { apply(current); })
        .observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
