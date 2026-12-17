// Анимация входа, мобильное меню, фильтры, галерея, калькулятор, проверка формы.

document.documentElement.classList.add('js');
requestAnimationFrame(() => document.body.classList.add('is-in'));

// ── мобильное меню
const burger = document.querySelector('.burger');
const nav = document.querySelector('.nav');
if (burger && nav) {
  burger.addEventListener('click', () => {
    const open = burger.getAttribute('aria-expanded') === 'true';
    burger.setAttribute('aria-expanded', String(!open));
    nav.classList.toggle('nav--open', !open);
  });
  nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
    if (a.hasAttribute('data-mega-toggle') && window.matchMedia('(max-width: 1100px)').matches) return;
    nav.classList.remove('nav--open');
    burger.setAttribute('aria-expanded', 'false');
  }));
}

// ── мега-меню каталога: слева категории, справа их содержимое
(function megaMenu() {
  const item = document.querySelector('.nav__item--mega');
  const mega = document.querySelector('[data-mega]');
  const toggle = item && item.querySelector('[data-mega-toggle]');
  if (!item || !mega || !toggle) return;

  const rail = mega.querySelectorAll('[data-mega-cat]');
  const panels = mega.querySelectorAll('[data-panel]');
  const wide = () => window.matchMedia('(min-width: 1101px)').matches;
  let timer = null;

  const showPanel = (key) => {
    rail.forEach((b) => b.classList.toggle('is-active', b.dataset.megaCat === key));
    panels.forEach((p) => p.classList.toggle('is-active', p.dataset.panel === key));
  };

  rail.forEach((btn) => {
    const key = btn.dataset.megaCat;
    btn.addEventListener('mouseenter', () => { if (wide()) showPanel(key); });
    btn.addEventListener('focus', () => showPanel(key));
    // клик по пункту ведёт на страницу категории, панель переключается на наведении
    btn.addEventListener('click', () => showPanel(key));
  });

  const setOpen = (open) => {
    mega.classList.toggle('is-open', open);
    item.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      const collab = document.querySelector('[data-collab]');
      const collabItem = document.querySelector('.nav__item--collab');
      if (collab) collab.classList.remove('is-open');
      if (collabItem) collabItem.classList.remove('is-open');
    }
  };
  const openLater = () => {
    if (!wide()) return;
    clearTimeout(timer);
    timer = setTimeout(() => setOpen(true), 120);
  };
  const closeLater = () => {
    if (!wide()) return;
    clearTimeout(timer);
    timer = setTimeout(() => setOpen(false), 160);
  };

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    item.addEventListener('mouseenter', openLater);
    item.addEventListener('mouseleave', closeLater);
    mega.addEventListener('mouseenter', () => { clearTimeout(timer); });
    mega.addEventListener('mouseleave', closeLater);
  }
  item.addEventListener('focusin', () => { if (wide()) setOpen(true); });
  mega.addEventListener('focusout', (e) => {
    if (!item.contains(e.relatedTarget) && !mega.contains(e.relatedTarget)) setOpen(false);
  });

  toggle.addEventListener('click', (e) => {
    if (wide()) return;
    e.preventDefault();
    const open = !mega.classList.contains('is-open');
    if (open && nav && burger) {
      nav.classList.remove('nav--open');
      burger.setAttribute('aria-expanded', 'false');
    }
    setOpen(open);
  });

  document.addEventListener('click', (e) => {
    if (item.contains(e.target) || mega.contains(e.target)) return;
    setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false);
  });
})();

// ── шапка поверх первого экрана: на скролле становится белой
(() => {
  const over = document.querySelector('.hdr--over');
  if (!over) return;
  const onScroll = () => over.classList.toggle('is-solid', window.scrollY > 60);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
})();


// ── галерея отзывов
(function reviewsSlider() {
  const track = document.querySelector('[data-revs-track]');
  if (!track) return;
  const prev = document.querySelector('[data-revs-prev]');
  const next = document.querySelector('[data-revs-next]');
  const card = track.querySelector('.rev-card');
  if (!card) return;

  const stepSize = () => {
    const gap = parseFloat(getComputedStyle(track).columnGap) || 24;
    return card.getBoundingClientRect().width + gap;
  };
  const update = () => {
    if (!prev || !next) return;
    prev.disabled = false;
    next.disabled = false;
  };
  const go = (dir) => {
    const maxScroll = track.scrollWidth - track.clientWidth;
    // у края возвращаемся на другой конец: галерея цикличная
    if (dir > 0 && track.scrollLeft >= maxScroll - 4) {
      track.scrollTo({ left: 0, behavior: 'smooth' });
      return;
    }
    if (dir < 0 && track.scrollLeft <= 4) {
      track.scrollTo({ left: maxScroll, behavior: 'smooth' });
      return;
    }
    const step = stepSize();
    const count = step >= track.clientWidth ? 1 : 2;
    track.scrollBy({ left: dir * step * count, behavior: 'smooth' });
  };

  if (prev) prev.addEventListener('click', () => go(-1));
  if (next) next.addEventListener('click', () => go(1));
  track.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

// ── фильтры каталога
const chips = document.querySelectorAll('.chip');
const cards = document.querySelectorAll('.prod[data-k]');
if (chips.length && cards.length) {
  const apply = (chip) => {
    chips.forEach((c) => c.classList.remove('is-active'));
    chip.classList.add('is-active');
    const f = chip.dataset.f;
    cards.forEach((card) => {
      card.style.display = !f || card.dataset.k === f ? '' : 'none';
    });
  };
  chips.forEach((chip) => chip.addEventListener('click', () => apply(chip)));

  // подкатегория из мега-меню: /katalog/svetilniki?f=spot
  const want = new URLSearchParams(window.location.search).get('f');
  if (want) {
    const chip = Array.prototype.find.call(chips, (c) => c.dataset.f === want);
    if (chip) apply(chip);
  }
}

// ── галерея товара
const mainPhoto = document.getElementById('mainPhoto');
document.querySelectorAll('.thumb').forEach((thumb) => {
  thumb.addEventListener('click', () => {
    if (!mainPhoto) return;
    mainPhoto.src = thumb.dataset.src;
    document.querySelectorAll('.thumb').forEach((t) => t.classList.remove('is-active'));
    thumb.classList.add('is-active');
  });
});

// ── проверка формы заявки
function fieldEmpty(input) {
  return input.type === 'checkbox' ? !input.checked : !input.value.trim();
}

function showFormError(form, text) {
  let err = form.querySelector('.form__error');
  if (!err) {
    err = document.createElement('p');
    err.className = 'form__error';
    const btn = form.querySelector('.form__btn');
    if (btn) btn.before(err); else form.appendChild(err);
  }
  err.textContent = text;
}

document.querySelectorAll('form.form__box').forEach((form) => {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let firstBad = null;
    form.querySelectorAll('[required]').forEach((input) => {
      const empty = fieldEmpty(input);
      input.classList.toggle('is-error', empty);
      if (empty && !firstBad) firstBad = input;
    });
    const agree = form.querySelector('.agree');
    const agreeInput = agree ? agree.querySelector('input') : null;
    if (agree && agreeInput) agree.classList.toggle('is-err', !agreeInput.checked);

    if (firstBad) {
      showFormError(form, firstBad.type === 'checkbox'
        ? 'Поставьте галочку согласия: без неё не можем принять заявку.'
        : 'Заполните имя и контакт: без них не сможем ответить.');
      if (firstBad.type !== 'checkbox') firstBad.focus();
      return;
    }
    form.querySelectorAll('.btn').forEach((b) => { b.disabled = true; });
    const after = form.querySelector('.form__after');
    if (after) after.textContent = 'Демо-режим: заявка не отправлена, приёмник подключим на этапе форм.';
  });

  form.querySelectorAll('[required]').forEach((input) => {
    input.addEventListener('input', () => {
      input.classList.remove('is-error');
      const err = form.querySelector('.form__error');
      if (err) err.remove();
    });
    input.addEventListener('change', () => {
      if (input.type !== 'checkbox') return;
      input.classList.remove('is-error');
      const agree = form.querySelector('.agree');
      if (agree) agree.classList.toggle('is-err', !input.checked);
    });
  });
});

// ── подменю «Сотрудничество»: клик, клавиатура, закрытие при переходе
(function initDropdown() {
  const item = document.querySelector('.nav__item--drop');
  if (!item) return;
  const toggle = item.querySelector('[data-drop-toggle]');
  const drop = item.querySelector('[data-drop]');
  const setOpen = (open) => {
    item.classList.toggle('is-open', open);
    if (toggle) toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  };
  toggle.addEventListener('click', (e) => {
    e.preventDefault();
    setOpen(!item.classList.contains('is-open'));
  });
  drop.addEventListener('click', (e) => {
    if (e.target.closest('a')) setOpen(false);
  });
  document.addEventListener('click', (e) => {
    if (!item.contains(e.target)) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false);
  });
})();

// ── выбор способа связи: подпись, подсказка и валидация поля ────
(function initContactMethod() {
  const labels = {
    phone: { label: 'Номер телефона', ph: '+7 (___) ___-__-__', type: 'tel' },
    telegram: { label: 'Ваш Telegram', ph: '@username или номер телефона', type: 'text' },
    whatsapp: { label: 'Номер WhatsApp', ph: '+7 (___) ___-__-__', type: 'tel' },
    max: { label: 'Номер телефона для связи в MAX', ph: '+7 (___) ___-__-__', type: 'tel' },
  };
  document.querySelectorAll('.cm').forEach((cm) => {
    const form = cm.closest('form');
    const input = form && form.querySelector('[data-cm-input]');
    const label = form && form.querySelector('[data-cm-label]');
    if (!input || !label) return;
    const apply = (val) => {
      const cfg = labels[val] || labels.phone;
      label.textContent = cfg.label;
      input.placeholder = cfg.ph;
      input.type = cfg.type;
      input.dataset.cm = val;
      input.classList.remove('is-error');
    };
    cm.querySelectorAll('input[type=radio]').forEach((r) => {
      r.addEventListener('change', () => { if (r.checked) apply(r.value); });
    });
    const checked = cm.querySelector('input[type=radio]:checked');
    apply(checked ? checked.value : 'phone');
  });
})();

// ── каталог: фильтр по категориям на общей странице
(function initCatalogFilter() {
  const chips = document.querySelectorAll('[data-cat-f]');
  const grid = document.querySelector('[data-catalog]');
  if (!chips.length || !grid) return;
  const cards = [...grid.querySelectorAll('.prod')];
  const empty = document.querySelector('[data-catalog-empty]');
  const apply = (cat) => {
    let shown = 0;
    cards.forEach((c) => {
      const ok = cat === 'all' || c.dataset.cat === cat;
      c.hidden = !ok;
      if (ok) shown += 1;
    });
    if (empty) empty.hidden = shown > 0;
  };
  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      chips.forEach((c) => c.classList.remove('is-active'));
      chip.classList.add('is-active');
      apply(chip.dataset.catF);
    });
  });
})();

// ── панель «Сотрудничество»: открывается как мега-меню каталога
(function collabMenu() {
  const item = document.querySelector('.nav__item--collab');
  const panel = document.querySelector('[data-collab]');
  const toggle = item && item.querySelector('[data-collab-toggle]');
  if (!item || !panel || !toggle) return;
  const wide = () => window.matchMedia('(min-width: 1101px)').matches;
  let timer = null;
  const setOpen = (open) => {
    panel.classList.toggle('is-open', open);
    item.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      const mega = document.querySelector('[data-mega]');
      const megaItem = document.querySelector('.nav__item--mega:not(.nav__item--collab)');
      if (mega) mega.classList.remove('is-open');
      if (megaItem) megaItem.classList.remove('is-open');
    }
  };
  const openLater = () => { if (!wide()) return; clearTimeout(timer); timer = setTimeout(() => setOpen(true), 120); };
  const closeLater = () => { if (!wide()) return; clearTimeout(timer); timer = setTimeout(() => setOpen(false), 160); };

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    item.addEventListener('mouseenter', openLater);
    item.addEventListener('mouseleave', closeLater);
    panel.addEventListener('mouseenter', () => clearTimeout(timer));
    panel.addEventListener('mouseleave', closeLater);
  }
  item.addEventListener('focusin', () => { if (wide()) setOpen(true); });
  panel.addEventListener('focusout', (e) => {
    if (!item.contains(e.relatedTarget) && !panel.contains(e.relatedTarget)) setOpen(false);
  });
  toggle.addEventListener('click', (e) => {
    e.preventDefault();
    setOpen(!panel.classList.contains('is-open'));
  });
  panel.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('click', (e) => {
    if (!item.contains(e.target) && !panel.contains(e.target)) setOpen(false);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
})();

// ── панель сотрудничества: переключение рельсы, как в каталоге
(function collabRail() {
  const panel = document.querySelector('[data-collab]');
  if (!panel) return;
  const rail = panel.querySelectorAll('[data-collab-cat]');
  const panels = panel.querySelectorAll('[data-cpanel]');
  const show = (i) => {
    rail.forEach((r) => r.classList.toggle('is-active', r.dataset.collabCat === i));
    panels.forEach((p) => p.classList.toggle('is-active', p.dataset.cpanel === i));
  };
  rail.forEach((r) => {
    r.addEventListener('mouseenter', () => show(r.dataset.collabCat));
    r.addEventListener('focus', () => show(r.dataset.collabCat));
    r.addEventListener('click', () => show(r.dataset.collabCat));
  });
})();

// ── плашка «Сотрудничество»: активный пункт переключается наведением
(function collabActive() {
  const cards = document.querySelectorAll('.mega--collab .collab__card');
  if (!cards.length) return;
  const setActive = (el) => cards.forEach((c) => c.classList.toggle('is-active', c === el));
  cards.forEach((c) => {
    c.addEventListener('mouseenter', () => setActive(c));
    c.addEventListener('focus', () => setActive(c));
  });
})();

// ── панель «Сотрудничество»: активный пункт переключается наведением
(function collabRailActive() {
  const rail = document.querySelector('.mega--collab .mega__rail');
  if (!rail) return;
  const items = [...rail.querySelectorAll('.mega__rail-item')];
  const setActive = (el) => items.forEach((i) => i.classList.toggle('is-active', i === el));
  items.forEach((i) => {
    i.addEventListener('mouseenter', () => setActive(i));
    i.addEventListener('focus', () => setActive(i));
  });
})();

// панель «Сотрудничество»: активный пункт переключается наведением
(function collabItemsActive() {
  const items = [...document.querySelectorAll('.mega--collab .collab__item')];
  if (!items.length) return;
  const setActive = (el) => items.forEach((i) => i.classList.toggle('is-active', i === el));
  items.forEach((i) => {
    i.addEventListener('mouseenter', () => setActive(i));
    i.addEventListener('focus', () => setActive(i));
  });
})();

// приписка в модалке калькулятора: закрываем калькулятор, открываем окно заявки
(function quizNoteCall() {
  const modal = document.querySelector('[data-podbor-modal]');
  if (!modal) return;
  modal.addEventListener('click', (e) => {
    if (!e.target.closest('.quiz-note [data-call]')) return;
    modal.classList.remove('is-open');
    document.body.classList.remove('is-locked');
    setTimeout(() => {
      const call = document.querySelector('[data-call-modal]');
      if (call) call.classList.add('is-open');
    }, 120);
  });
})();

// ── фильтры категории: несколько рядов чипов и параметры в адресе
(function categoryFilters() {
  const grid = document.querySelector('[data-filter="cat"]');
  if (!grid) return;
  const cards = [...grid.querySelectorAll('.prod')];
  const rows = [...document.querySelectorAll('.ffilter[data-group]')];
  const empty = document.querySelector('[data-catalog-empty]');
  const state = {};

  const params = new URLSearchParams(location.search);
  const alias = { g: 'kind', k: 'temp', f: 'form' };

  const apply = () => {
    let shown = 0;
    cards.forEach((card) => {
      const groups = (card.dataset.groups || '').split(' ');
      const ok = Object.values(state).every((tag) => !tag || groups.includes(tag));
      card.hidden = !ok;
      if (ok) shown += 1;
    });
    if (empty) empty.hidden = shown > 0;
  };

  rows.forEach((row) => {
    const name = row.dataset.group;
    const chips = [...row.querySelectorAll('.fchip')];
    const setActive = (chip) => {
      chips.forEach((c) => c.classList.toggle('is-active', c === chip));
      state[name] = chip.dataset.g;
      apply();
    };
    const value = row.querySelector('.ffilter__value');
    chips.forEach((chip) => chip.addEventListener('click', () => {
      setActive(chip);
      if (value) value.textContent = chip === chips[0] ? '' : chip.textContent.trim();
    }));

    const fromUrl = params.get(name) || params.get(Object.keys(alias).find((k) => alias[k] === name) || '');
    if (fromUrl) {
      const found = chips.find((c) => c.dataset.g === fromUrl);
      if (found) setActive(found);
    }
  });
  apply();
})();

// общий каталог: фильтр по группам товара
(function catalogGroupsFilter() {
  const chips = document.querySelectorAll('[data-cat-f]');
  const grid = document.querySelector('[data-catalog]');
  if (!chips.length || !grid) return;
  const cards = [...grid.querySelectorAll('.prod')];
  const empty = document.querySelector('[data-catalog-empty]');
  const apply = (group) => {
    let shown = 0;
    cards.forEach((card) => {
      const ok = group === 'all' || (card.dataset.groups || '').split(' ').includes(group);
      card.hidden = !ok;
      if (ok) shown += 1;
    });
    if (empty) empty.hidden = shown > 0;
  };
  chips.forEach((chip) => chip.addEventListener('click', () => {
    chips.forEach((c) => c.classList.remove('is-active'));
    chip.classList.add('is-active');
    apply(chip.dataset.catF);
  }));
})();

// ── каталог: дерево разделов слева, фильтрация по тегам
(function catalogTree() {
  const tree = document.querySelector('.catalog-tree .tree');
  const grid = document.querySelector('[data-catalog]');
  if (!tree || !grid) return;
  const cards = [...grid.querySelectorAll('.prod')];
  const empty = document.querySelector('[data-catalog-empty]');
  const nodes = [...tree.querySelectorAll('.tnode')];

  const apply = (node) => {
    const need = (node.dataset.tags || '').split(' ').filter(Boolean);
    let shown = 0;
    cards.forEach((card) => {
      const groups = (card.dataset.groups || '').split(' ');
      const ok = need.every((t) => groups.includes(t));
      card.hidden = !ok;
      if (ok) shown += 1;
    });
    if (empty) empty.hidden = shown > 0;
    nodes.forEach((n) => n.classList.toggle('is-active', n === node));
  };

  // аккордеон: открыт только один раздел, остальные закрываются
  const closeOthers = (node) => {
    nodes.forEach((n) => {
      if (n === node || node.contains(n)) return;
      const sub = n.nextElementSibling;
      if (sub && sub.contains(node)) return;   // предков не закрываем
      n.classList.remove('is-open');
    });
  };

  nodes.forEach((node) => {
    node.addEventListener('click', () => {
      if (node.classList.contains('tnode--group')) {
        node.classList.add('is-open');
        closeOthers(node);
      }
      apply(node);
    });
  });

  const all = tree.querySelector('.tnode');
  if (all) apply(all);
})();

// ── фильтры категории: группы открываются по одной
(function filtersAccordion() {
  const filters = [...document.querySelectorAll('.ffilter')];
  if (!filters.length) return;
  filters.forEach((filter) => {
    const head = filter.querySelector('.ffilter__head');
    if (!head) return;
    head.addEventListener('click', () => {
      const willOpen = !filter.classList.contains('is-open');
      filters.forEach((f) => {
        f.classList.toggle('is-open', f === filter && willOpen);
        const h = f.querySelector('.ffilter__head');
        if (h) h.setAttribute('aria-expanded', f.classList.contains('is-open') ? 'true' : 'false');
      });
    });
  });
})();



// ── шапка: вниз — прячем, наверх — показываем
(function headerOnScroll() {
  const hdr = document.querySelector('.hdr');
  if (!hdr) return;
  let last = window.scrollY;
  let ticking = false;
  const TOP_ZONE = 80;
  const STEP = 6;

  function update() {
    const y = window.scrollY;
    const diff = y - last;
    ticking = false;

    if (y < TOP_ZONE) {
      hdr.classList.remove('is-hidden');
      last = y;
      return;
    }
    if (diff > STEP) hdr.classList.add('is-hidden');
    else if (diff < -STEP) hdr.classList.remove('is-hidden');
    last = y;
  }

  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }, { passive: true });
})();
