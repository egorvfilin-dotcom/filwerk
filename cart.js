// Корзина на localStorage: добавление, счётчик в шапке, страница корзины, полоса в оформлении.

const CART_KEY = 'filwerk_cart';

function cartRead() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || '{}');
  } catch (e) {
    return {};
  }
}

function cartWrite(data) {
  localStorage.setItem(CART_KEY, JSON.stringify(data));
  document.dispatchEvent(new Event('cart:change'));
}

function cartCount() {
  return Object.values(cartRead()).reduce((s, n) => s + Number(n || 0), 0);
}

function money(n) {
  return new Intl.NumberFormat('ru-RU').format(n) + ' ₽';
}

// каталог для корзины: грузим один раз с сервера
let CATALOG = {};

function loadCatalog() {
  return fetch((window.__SITE_BASE || '/') + 'data/cart-products.json?v=fw1215')
    .then((r) => (r.ok ? r.json() : []))
    .then((list) => {
      list.forEach((p) => { CATALOG[p.slug] = p; });
      return CATALOG;
    })
    .catch(() => CATALOG);
}

function productInfo(slug) {
  return CATALOG[slug] || null;
}

function loadHiddenSlugs() {
  return fetch((window.__SITE_BASE || '/') + 'data/hidden-products.json?ts=' + Date.now(), { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : { slugs: [] }))
    .then((d) => new Set(Array.isArray(d.slugs) ? d.slugs.map(String) : []))
    .catch(() => new Set());
}

function renderCount() {
  document.querySelectorAll('[data-cart-count]').forEach((el) => {
    const n = cartCount();
    el.textContent = String(n);
    el.classList.toggle('is-empty', n === 0);
  });
}

function renderCartPage() {
  const list = document.querySelector('[data-cart-list]');
  if (!list) return;
  const data = cartRead();
  const slugs = Object.keys(data);
  const emptyBox = document.querySelector('[data-cart-empty]');
  const cartBox = document.querySelector('[data-cart]');
  if (!slugs.length) {
    if (emptyBox) emptyBox.style.display = 'block';
    if (cartBox) cartBox.style.display = 'none';
    return;
  }
  if (emptyBox) emptyBox.style.display = 'none';
  if (cartBox) cartBox.style.display = 'grid';

  let total = 0;
  let unknown = false;
  list.innerHTML = slugs.map((slug) => {
    const p = productInfo(slug) || { name: slug, price: 0, unit: '', img: '' };
    const qty = Number(data[slug]);
    const sum = p.price * qty;
    if (!p.price) unknown = true;
    total += sum;
    return (
      '<div class="cart-row" data-product="' + slug + '" data-name="' + p.name + '" data-price="' + p.price + '" data-unit="' + p.unit + '" data-img="' + p.img + '">' +
        '<div class="cart-row__img">' + (p.img ? '<img src="' + p.img + '" alt="">' : '') + '</div>' +
        '<div class="cart-row__info">' +
          '<a class="cart-row__name" href="/filwerk/tovar/' + slug + '">' + p.name + '</a>' +
          '<span class="cart-row__unit">' + (p.price ? money(p.price) + (p.unit ? ' ' + p.unit : '') : 'Цена по запросу') + '</span>' +
        '</div>' +
        '<div class="qty qty--sm">' +
          '<button class="qty__btn" type="button" data-cart-qty="-1">−</button>' +
          '<input class="qty__input" type="number" min="1" max="99" value="' + qty + '">' +
          '<button class="qty__btn" type="button" data-cart-qty="1">+</button>' +
        '</div>' +
        '<div class="cart-row__sum">' + (p.price ? money(sum) : '—') + '</div>' +
        '<button class="cart-row__remove" type="button" data-cart-remove aria-label="Удалить">×</button>' +
      '</div>'
    );
  }).join('');

  const totalText = unknown ? 'Уточним цену' : money(total);
  document.querySelectorAll('[data-cart-total]').forEach((el) => { el.textContent = totalText; });
  document.querySelectorAll('[data-cart-count]').forEach((el) => { el.textContent = String(cartCount()); });
}

function renderStrip() {
  const strip = document.querySelector('[data-cart-strip]');
  if (!strip) return;
  const data = cartRead();
  const slugs = Object.keys(data);
  if (!slugs.length) {
    strip.innerHTML = '<p class="cart-strip__empty">Корзина пуста. <a class="link" href="/filwerk/katalog">Открыть каталог</a> или <a class="link" href="/filwerk/podbor">собрать комплект с нами</a>.</p>';
    return;
  }
  let total = 0;
  let unknown = false;
  const rows = slugs.map((slug) => {
    const p = productInfo(slug) || { name: slug, price: 0, unit: '' };
    const qty = Number(data[slug]);
    if (!p.price) unknown = true;
    total += p.price * qty;
    const unitLabel = (p.unit || '').indexOf('метр') >= 0 ? ' м' : ' шт';
    return '<div class="cart-strip__row"><span>' + p.name + '</span><span>' + qty + unitLabel + '</span><span>' + (p.price ? money(p.price * qty) : 'Цена по запросу') + '</span></div>';
  });
  strip.innerHTML = rows.join('') + '<div class="cart-strip__total"><span>Итого</span><span></span><span>' + (unknown ? 'Уточним цену' : money(total)) + '</span></div>';
}

// добавление и изменение количества
function addToCart(slug, qty) {
  const info = productInfo(slug);
  if (!info) return;
  const data = cartRead();
  data[slug] = Math.min(99, Number(data[slug] || 0) + Number(qty || 1));
  cartWrite(data);
  renderCartPage();
  renderStrip();
  renderCount();
}

document.addEventListener('click', (e) => {
  const addBtn = e.target.closest('[data-add]');
  if (addBtn) {
    const wrap = addBtn.closest('.buy');
    const input = wrap ? wrap.querySelector('.qty__input') : null;
    addToCart(addBtn.dataset.add, input ? Number(input.value) : 1);
    addBtn.textContent = 'Добавлено';
    addBtn.classList.add('is-added');
    setTimeout(() => { addBtn.textContent = 'В корзину'; addBtn.classList.remove('is-added'); }, 1400);
  }

  const qtyBtn = e.target.closest('[data-qty]');
  if (qtyBtn) {
    const input = qtyBtn.parentElement.querySelector('.qty__input');
    const next = Math.min(99, Math.max(1, Number(input.value) + Number(qtyBtn.dataset.qty)));
    input.value = String(next);
  }

  const cartQty = e.target.closest('[data-cart-qty]');
  if (cartQty) {
    const row = cartQty.closest('.cart-row');
    const slug = row.dataset.product;
    const data = cartRead();
    const next = Math.min(99, Math.max(1, Number(data[slug] || 1) + Number(cartQty.dataset.cartQty)));
    data[slug] = next;
    cartWrite(data);
    renderCartPage();
  }

  const remove = e.target.closest('[data-cart-remove]');
  if (remove) {
    const row = remove.closest('.cart-row');
    const data = cartRead();
    delete data[row.dataset.product];
    cartWrite(data);
    renderCartPage();
    renderStrip();
    renderCount();
  }
});

Promise.all([loadCatalog(), loadHiddenSlugs()]).then(([, hidden]) => {
  const data = cartRead();
  let changed = false;
  hidden.forEach((slug) => {
    if (Object.prototype.hasOwnProperty.call(data, slug)) {
      delete data[slug];
      changed = true;
    }
  });
  if (changed) localStorage.setItem(CART_KEY, JSON.stringify(data));
  renderCount();
  renderCartPage();
  renderStrip();
});
