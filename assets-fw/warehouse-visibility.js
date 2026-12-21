/* FILWERK · товары, скрытые галочкой «Скрыть на сайте» в МойСкладе.
   Список приходит из data/hidden-products.json (его готовит синхронизация).
   Скрываем карточки и ссылки на варианты; прямой адрес скрытого товара уводим в каталог. */
(function () {
  var script = document.currentScript || Array.prototype.slice.call(document.scripts).reverse()
    .find(function (s) { return /warehouse-visibility\.js/.test(s.src || ''); });
  var base = '/filwerk/';
  if (script && script.src) {
    try { base = new URL('../', script.src).pathname; } catch (e) { /* оставляем /filwerk/ */ }
  }

  function slugOf(url) {
    if (!url) return '';
    try {
      var m = new URL(url, location.href).pathname.match(/\/tovar\/([^\/]+)\/?$/);
      return m ? decodeURIComponent(m[1]) : '';
    } catch (e) { return ''; }
  }

  fetch(base + 'data/hidden-products.json?ts=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (data) {
      var hidden = new Set((data && Array.isArray(data.slugs) ? data.slugs : []).map(String));
      if (!hidden.size) return;

      var current = slugOf(location.href);
      if (current && hidden.has(current)) {
        var meta = document.createElement('meta');
        meta.name = 'robots';
        meta.content = 'noindex';
        if (document.head) document.head.appendChild(meta);
        location.replace(base + 'katalog/');
        return;
      }

      document.querySelectorAll('a[href*="/tovar/"]').forEach(function (a) {
        var slug = slugOf(a.href);
        if (!slug || !hidden.has(slug)) return;
        if (a.classList.contains('vsw__chip')) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'vsw__chip is-disabled';
          btn.disabled = true;
          btn.setAttribute('aria-disabled', 'true');
          btn.dataset.value = a.dataset.value || '';
          btn.innerHTML = a.innerHTML;
          a.replaceWith(btn);
          return;
        }
        var card = a.closest('.prod, .card, article');
        if (card) {
          card.hidden = true;
          card.style.display = 'none';
          card.setAttribute('data-hidden-product', '1');
        } else {
          a.style.display = 'none';
        }
      });

      // Пересчитываем цифры в дереве каталога: в них не должно оставаться скрытых товаров.
      var cards = Array.prototype.slice.call(document.querySelectorAll('[data-catalog] .prod, [data-filter="cat"] .prod'));
      if (cards.length) {
        document.querySelectorAll('.catalog-tree .tnode[data-tags]').forEach(function (btn) {
          var tags = (btn.dataset.tags || '').split(/\s+/).filter(Boolean);
          var count = cards.filter(function (card) {
            if (card.hasAttribute('data-hidden-product')) return false;
            var groups = (card.dataset.groups || '').split(' ');
            return tags.every(function (tag) { return groups.indexOf(tag) >= 0; });
          }).length;
          var num = btn.querySelector('i');
          if (num) num.textContent = String(count);
        });
      }
    })
    .catch(function () { /* без списка сайт работает как обычно */ });
})();
