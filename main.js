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
  const cards = Array.from(track.querySelectorAll('.rev-card'));
  const isMobile = () => window.matchMedia('(max-width: 760px)').matches;
  const perPage = () => {
    if (isMobile()) return 1;
    if (window.matchMedia('(max-width: 980px)').matches) return 2;
    return 3;
  };
  const update = () => {
    if (!prev || !next) return;
    prev.disabled = false;
    next.disabled = false;
  };
  // Шаг одинаковый для «назад» и «вперёд»: 3 карточки на десктопе, 1 на мобилке.
  const go = (dir) => {
    if (cards.length < 2) return;
    const step = stepSize();
    const per = perPage();
    const lastStart = Math.max(0, cards.length - per);
    const current = Math.min(lastStart, Math.round(track.scrollLeft / step));
    let target = current + dir * per;
    // У края возвращаемся на другой конец — в обе стороны одинаково.
    if (target > lastStart) target = 0;
    if (target < 0) target = lastStart;
    track.scrollTo({ left: target * step, behavior: 'smooth' });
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

// ── фильтры категории: ряды чипов, параметры в адресе и история
(function categoryFilters() {
  const grid = document.querySelector('[data-filter="cat"]');
  if (!grid) return;
  const cards = [...grid.querySelectorAll('.prod')];
  const rows = [...document.querySelectorAll('.ffilter[data-group]')];
  const empty = document.querySelector('[data-catalog-empty]');
  const reset = document.querySelector('[data-filters-reset]');
  const state = {};
  const alias = { kind: 'g', temp: 'k', form: 'f' }; // старые короткие параметры читаем, но пишем канонические
  const names = rows.map((row) => row.dataset.group);
  const chipsByRow = new Map(rows.map((row) => [row, [...row.querySelectorAll('.fchip')]]));
  const valid = (name, value) => {
    const row = rows.find((r) => r.dataset.group === name);
    return !!(row && chipsByRow.get(row).some((chip) => (chip.dataset.g || '') === value));
  };

  const readUrl = () => {
    const params = new URLSearchParams(location.search);
    names.forEach((name) => {
      const own = params.get(name);
      let value = own != null && valid(name, own) ? own : '';
      if (own == null && alias[name]) {
        const legacy = params.get(alias[name]);
        if (legacy != null && valid(name, legacy)) value = legacy;
      }
      state[name] = value;
    });
  };

  const urlForState = () => {
    const url = new URL(location.href);
    names.forEach((name) => {
      const legacy = alias[name] ? url.searchParams.get(alias[name]) : null;
      if (alias[name] && legacy != null && valid(name, legacy)) url.searchParams.delete(alias[name]);
      if (state[name]) url.searchParams.set(name, state[name]);
      else url.searchParams.delete(name);
    });
    return url;
  };

  const writeUrl = (mode) => {
    const url = urlForState();
    const next = url.pathname + url.search + url.hash;
    const now = location.pathname + location.search + location.hash;
    if (next !== now) history[mode + 'State'](null, '', next);
  };

  const paint = () => {
    let shown = 0;
    cards.forEach((card) => {
      const groups = (card.dataset.groups || '').split(' ');
      const ok = names.every((name) => !state[name] || groups.includes(state[name]));
      card.hidden = !ok;
      if (ok) shown += 1;
    });
    if (empty) empty.hidden = shown > 0;
    rows.forEach((row) => {
      const name = row.dataset.group;
      const chips = chipsByRow.get(row);
      const active = chips.find((chip) => (chip.dataset.g || '') === (state[name] || '')) || chips[0];
      chips.forEach((chip) => {
        const on = chip === active;
        chip.classList.toggle('is-active', on);
        chip.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      const value = row.querySelector('.ffilter__value');
      if (value) value.textContent = state[name] && active ? active.textContent.trim() : '';
    });
    if (reset) {
      const on = names.some((name) => !!state[name]);
      reset.hidden = !on;
      reset.disabled = !on;
    }
  };

  const apply = (mode) => {
    paint();
    if (mode) writeUrl(mode);
  };

  rows.forEach((row) => {
    const name = row.dataset.group;
    chipsByRow.get(row).forEach((chip) => chip.addEventListener('click', () => {
      state[name] = chip.dataset.g || '';
      apply('push');
    }));
  });

  if (reset) reset.addEventListener('click', () => {
    names.forEach((name) => { state[name] = ''; });
    apply('push');
    const first = rows[0] && rows[0].querySelector('.fchip');
    if (first) first.focus();
  });

  readUrl();
  paint();
  writeUrl('replace'); // адрес всегда канонический: kind/temp/power/form
  window.addEventListener('popstate', () => {
    readUrl();
    paint();
  });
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

// ── общий каталог: выбор категории показывает фильтры слева, не уводит со страницы
(function catalogTree() {
  const tree = document.querySelector('.catalog-tree .tree');
  const grid = document.querySelector('[data-catalog]');
  if (!tree || !grid) return;
  const cards = [...grid.querySelectorAll('.prod')];
  const empty = document.querySelector('[data-catalog-empty]');
  const nodes = [...tree.querySelectorAll('.tnode')];
  const topNodes = [...tree.querySelectorAll(':scope > li > .tnode')];
  const layout = document.querySelector('[data-root-layout]');
  const filters = document.getElementById('root-filters');
  if (!layout || !filters) return;
  const templates = new Map([...document.querySelectorAll('template[data-root-filters]')].map((t) => [t.dataset.rootFilters, t]));
  const slugs = { treki: 'magnitnye-treki', svetilniki: 'svetilniki', pitanie: 'bloki-pitaniya', komplektuyushchie: 'komplektuyushchie' };
  const catTag = (slug) => Object.keys(slugs).find((k) => slugs[k] === slug) || '';
  let slug = '', rows = [], state = {};
  const desktop = () => matchMedia('(min-width:1101px)').matches;
  const setRowOpen = (row, on) => { row.classList.toggle('is-open', on); row.querySelector('.ffilter__head')?.setAttribute('aria-expanded', on ? 'true' : 'false'); };

  const setActive = (node) => nodes.forEach((n) => n.classList.toggle('is-active', n === node));
  const writeUrl = (mode) => {
    const url = new URL(location.href);
    ['category', 'kind', 'temp', 'power', 'form', 'type', 'length'].forEach((k) => url.searchParams.delete(k));
    if (slug) {
      url.searchParams.set('category', slug);
      Object.keys(state).forEach((k) => { if (state[k]) url.searchParams.set(k, state[k]); });
    }
    const next = url.pathname + url.search + url.hash;
    if (next !== location.pathname + location.search + location.hash) history[mode + 'State'](null, '', next);
  };
  const paint = () => {
    const tag = catTag(slug);
    let shown = 0;
    cards.forEach((card) => {
      const groups = (card.dataset.groups || '').split(' ');
      const ok = !slug || groups.includes(tag);
      const ok2 = Object.keys(state).every((k) => !state[k] || groups.includes(state[k]));
      card.hidden = !(ok && ok2);
      if (ok && ok2) shown += 1;
    });
    if (empty) empty.hidden = shown > 0;
    rows.forEach((row) => {
      const name = row.dataset.group;
      const chips = [...row.querySelectorAll('.fchip')];
      const active = chips.find((chip) => (chip.dataset.g || '') === (state[name] || '')) || chips[0];
      chips.forEach((chip) => { const on = chip === active; chip.classList.toggle('is-active', on); chip.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      const value = row.querySelector('.ffilter__value');
      if (value) value.textContent = state[name] ? active.textContent.trim() : '';
    });
    const reset = filters.querySelector('[data-filters-reset]');
    if (reset) { const on = Object.keys(state).some((k) => !!state[k]); reset.hidden = !on; reset.disabled = !on; }
    filters.classList.toggle('isEmpty', !rows.length);
  };
  const showFilters = (nextSlug) => {
    slug = nextSlug || '';
    rows = []; state = {};
    filters.innerHTML = '';
    if (!slug) { layout.classList.remove('has-filters'); paint(); return; }
    const tpl = templates.get(slug);
    if (!tpl) { layout.classList.remove('has-filters'); paint(); return; }
    filters.appendChild(tpl.content.cloneNode(true));
    rows = [...filters.querySelectorAll('.ffilter[data-group]')];
    rows.forEach((row) => { state[row.dataset.group] = ''; });
    if (desktop()) rows.forEach((row) => setRowOpen(row, true));
    rows.forEach((row) => {
      const head = row.querySelector('.ffilter__head');
      if (head) head.addEventListener('click', () => {
        if (desktop()) return;
        const open = !row.classList.contains('is-open');
        rows.forEach((r) => setRowOpen(r, r === row && open));
      });
      row.querySelectorAll('.fchip').forEach((chip) => chip.addEventListener('click', () => { state[row.dataset.group] = chip.dataset.g || ''; paint(); writeUrl('push'); }));
    });
    const reset = filters.querySelector('[data-filters-reset]');
    if (reset) reset.addEventListener('click', () => { Object.keys(state).forEach((k) => { state[k] = ''; }); paint(); writeUrl('push'); });
    layout.classList.add('has-filters');
    paint();
  };
  const readUrl = () => {
    const p = new URLSearchParams(location.search);
    const s = p.get('category');
    return { slug: s && templates.has(s) ? s : '', params: p };
  };
  const selectNode = (node, mode) => {
    setActive(node);
    const tags = (node.dataset.tags || '').split(' ').filter(Boolean);
    const nextSlug = tags.length ? slugs[tags[0]] || '' : '';
    if (tags.length && !nextSlug) return;
    showFilters(nextSlug);
    if (!nextSlug) { rows = []; state = {}; paint(); writeUrl(mode); return; }
    // Если открыли раздел из дерева, применяем его теги как стартовые значения фильтров
    rows.forEach((row) => {
      const name = row.dataset.group;
      const val = tags.find((t) => [...row.querySelectorAll('.fchip')].some((chip) => chip.dataset.g === t));
      if (val) state[name] = val;
    });
    paint(); writeUrl(mode);
  };

  topNodes.forEach((node) => {
    node.addEventListener('click', () => selectNode(node, 'push'));
  });

  const init = readUrl();
  if (init.slug) {
    const node = topNodes.find((n) => n.dataset.tags === catTag(init.slug));
    if (node) { setActive(node); showFilters(init.slug); rows.forEach((row) => { const v = init.params.get(row.dataset.group); if (v && [...row.querySelectorAll('.fchip')].some((c) => c.dataset.g === v)) state[row.dataset.group] = v; }); paint(); }
    else setActive(topNodes[0]);
  } else setActive(topNodes[0]);

  window.addEventListener('popstate', () => {
    const u = readUrl();
    if (u.slug) {
      const node = topNodes.find((n) => n.dataset.tags === catTag(u.slug));
      if (node) { setActive(node); showFilters(u.slug); rows.forEach((row) => { const v = u.params.get(row.dataset.group); if (v) state[row.dataset.group] = v; }); paint(); }
    } else { setActive(topNodes[0]); showFilters(''); paint(); }
  });
})();

// ── фильтры категории: на десктопе раскрыты все, на мобильном аккордеон по одной
(function filtersAccordion() {
  const filters = [...document.querySelectorAll('.ffilter')];
  if (!filters.length) return;
  const mq = matchMedia('(min-width:1101px)');
  const setOpen = (f, on) => { f.classList.toggle('is-open', on); const h = f.querySelector('.ffilter__head'); if (h) h.setAttribute('aria-expanded', on ? 'true' : 'false'); };
  const openAll = () => { if (mq.matches) filters.forEach((f) => setOpen(f, true)); };
  openAll();
  mq.addEventListener?.('change', (e) => { if (e.matches) openAll(); });
  filters.forEach((filter) => {
    const head = filter.querySelector('.ffilter__head');
    if (!head) return;
    head.addEventListener('click', () => {
      const willOpen = !filter.classList.contains('is-open');
      if (mq.matches) return;
      filters.forEach((f) => setOpen(f, f === filter && willOpen));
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

// ── мобильные фильтры категории: кнопка и раскрывающаяся панель
(function mobileCategoryFilters() {
  const layout = document.querySelector('.category .cat-layout');
  const aside = layout && layout.querySelector('.cat-filters');
  if (!aside || !aside.querySelector('.ffilter')) return;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'cat-filters-toggle';
  btn.setAttribute('aria-controls', 'cards');
  btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = 'Фильтры <b></b>';
  layout.parentNode.insertBefore(btn, layout);
  const badge = btn.querySelector('b');
  const sync = () => {
    badge.textContent = String(aside.querySelectorAll('.fchip.is-active:not([data-g=""])').length || '');
  };
  btn.addEventListener('click', () => {
    const open = layout.classList.toggle('filters-open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    sync();
  });
  aside.addEventListener('click', () => requestAnimationFrame(sync));
  sync();
})();
