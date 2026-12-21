/* FILWERK · переключатель вариантов товара.
   Статичная разметка .vsw уже в HTML (её собирает variants40-build.py) и работает
   без JS: доступные значения — ссылки на прямой URL варианта, недоступные — disabled.
   Здесь блок сверяется с data/variants.json: наличие, подписи «под заказ»,
   подсветка текущего, prefetch по наведению и стрелки с клавиатуры. */
(function () {
  const block = document.querySelector('.vsw[data-variants]');
  if (!block) return;

  const script = document.currentScript || Array.prototype.slice.call(document.scripts).reverse()
    .find((s) => /assets-fw\/variants\.js/.test(s.src));
  let base = '/filwerk/';
  if (script && script.src) {
    try { base = new URL('../', script.src).pathname; } catch (e) { /* оставляем /filwerk/ */ }
  }

  const noteText = (v) => ((v.stock || 0) === 0 ? 'под заказ' : 'в наличии');
  const chipsOf = (row) => Array.prototype.slice.call(row.querySelectorAll('.vsw__chip'));
  const enabledChips = (row) => chipsOf(row).filter((c) => !c.classList.contains('is-disabled'));

  function setNote(chip, text) {
    let note = chip.querySelector('.vsw__note');
    if (!note) {
      note = document.createElement('span');
      note.className = 'vsw__note';
      chip.appendChild(note);
    }
    note.textContent = text;
  }

  function sync(block, model) {
    const bySlug = {};
    model.variants.forEach((v) => { bySlug[v.slug] = v; });

    // Ссылки ведут только на варианты из индекса; подпись наличия — из индекса.
    block.querySelectorAll('a.vsw__chip[data-slug]').forEach((a) => {
      const v = bySlug[a.dataset.slug];
      if (!v) {
        // варианта больше нет в индексе — гасим ссылку
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'vsw__chip is-disabled';
        btn.disabled = true;
        btn.setAttribute('aria-disabled', 'true');
        btn.dataset.value = a.dataset.value || '';
        btn.innerHTML = a.innerHTML;
        a.replaceWith(btn);
        return;
      }
      setNote(a, noteText(v));
    });

    const current = bySlug[block.dataset.slug];
    if (!current) return;
    // подсветка текущего значения по осям — строго по индексу
    [...block.querySelectorAll('.vsw__row')].forEach((row) => {
      const axis = row.dataset.axis;
      let value = current[axis === 'power' ? 'power_w' : axis === 'length' ? 'length_mm' : axis];
      if (value === null || value === undefined) return;
      value = String(value);
      chipsOf(row).forEach((chip) => {
        const on = chip.dataset.value === value;
        chip.classList.toggle('is-current', on);
        if (on) chip.setAttribute('aria-current', 'true');
        else chip.removeAttribute('aria-current');
      });
    });

    // стрелки влево/вправо внутри ряда — по доступным значениям
    block.querySelectorAll('.vsw__chips').forEach((group) => {
      group.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        const row = group.closest('.vsw__row');
        const items = enabledChips(row).filter((c) => c.tagName === 'A');
        const at = items.indexOf(document.activeElement);
        if (at < 0) return;
        event.preventDefault();
        const next = items[(at + (event.key === 'ArrowRight' ? 1 : -1) + items.length) % items.length];
        if (next) next.focus();
      });
    });

    // prefetch страницы варианта при наведении/фокусе — переход по ссылке быстрее
    const prefetched = {};
    block.addEventListener('pointerover', (event) => {
      const a = event.target.closest && event.target.closest('a.vsw__chip');
      if (!a || prefetched[a.href]) return;
      prefetched[a.href] = true;
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.href = a.href;
      document.head.appendChild(link);
    });

    block.dataset.ready = '1';
  }

  fetch(base + 'data/variants.json')
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error('variants ' + r.status))))
    .then((data) => {
      const model = (data.models || []).find((m) => m.model_id === block.dataset.model);
      if (!model) return;
      sync(block, model);
    })
    .catch(() => { /* без индекса статичный блок продолжает работать */ });
})();
