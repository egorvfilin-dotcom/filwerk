// Калькулятор комплекта FILWERK, версия V1 по методичке: конструкция + блок питания.
// Считает треки, стыки, углы по правилам V1, базовые светильники — по длине трека.
// Рендерится в любой контейнер [data-quiz], плюс поп-ап «Калькулятор комплекта».

(function () {
  'use strict';

  var PRICE = {
    trek: { natyazh: 2750, gkl: 3300, naklad: 3300 }, // ₽ за метр по типу потолка
    s790: 350,   // Комплект соединителей прямых
    s421: 390,   // Коннектор прямой для магнитного трека
    s792: 950,   // Угол для магнитного трека
    s422: 390,   // Коннектор гибкий для магнитного трека
    light: 1700, // Светильник рассеянного света
    spot: 350,   // Точечный светильник GU10
    psuIn: 1700, psuOut: 1990,
    s420: 390   // Коннектор (ввод) для магнитного трека
  };

  // мощность блоков по методичке: наименьший из 100/200/300 Вт, не меньше 1,2 × суммарной мощности
  var PSU_MODELS = {
    in: { 100: '424', 200: '425', 300: '423' },
    out: { 100: '48-100w', 200: '48-200w', 300: '48-300w' }
  };
  var WATT = { light: 18, spot: 7 }; // Вт на светильник; точечный — по лампе GU10

  function pickPsu(totalWatt, type) {
    var need = totalWatt * 1.2;
    var size = need <= 100 ? 100 : (need <= 200 ? 200 : 300);
    var note = '';
    if (totalWatt > 250) note = 'Мощность выше 250 Вт: ставим 300 Вт, уточните у менеджера.';
    return { size: size, art: PSU_MODELS[type][size], note: note, need: Math.round(need) };
  }

  var FORMS = [
    { id: 'line', title: 'Прямая', sides: 1, angles: 0 },
    { id: 'g', title: 'Г-образная', sides: 2, angles: 1 },
    { id: 'p', title: 'П-образная', sides: 3, angles: 2 },
    { id: 'z', title: 'Z-образная', sides: 3, angles: 2 },
    { id: 'chain', title: 'Цепочка 4 стороны', sides: 4, angles: 3 },
    { id: 'rect', title: 'Прямоугольник', sides: 4, angles: 4, rect: true },
    { id: 'custom', title: 'Индивидуальная', sides: 0, angles: null }
  ];

  // простые эскизы форм для шага выбора
  var FORM_SVG = {
    line: '<svg viewBox="0 0 96 48" aria-hidden="true"><path d="M12 24h72" /></svg>',
    g: '<svg viewBox="0 0 96 48" aria-hidden="true"><path d="M16 12h40v26" /></svg>',
    p: '<svg viewBox="0 0 96 48" aria-hidden="true"><path d="M20 38V12h56v26" /></svg>',
    z: '<svg viewBox="0 0 96 48" aria-hidden="true"><path d="M16 12h34v24h30" /></svg>',
    chain: '<svg viewBox="0 0 96 48" aria-hidden="true"><path d="M12 38V22h26V8h30v18h16" /></svg>',
    rect: '<svg viewBox="0 0 96 48" aria-hidden="true"><rect x="18" y="10" width="60" height="28" /></svg>',
    custom: '<svg viewBox="0 0 96 48" aria-hidden="true"><path d="M14 36 L34 12 L54 34 L74 14" stroke-dasharray="5 4" /><circle cx="82" cy="32" r="2.5" fill="currentColor" stroke="none"/></svg>'
  };

  // светильники для акцентов: подгружаем каталог
  var LIGHT = { spoty: [], tochki: [], img: {} };

  function loadLight(done) {
    if (LIGHT.spoty.length || LIGHT.tochki.length) { done(); return; }
    fetch((window.__SITE_BASE || '/') + 'data/light.json')
      .then(function (r) { return r.json(); })
      .then(function (data) {
        LIGHT.spoty = data.spoty || [];
        LIGHT.tochki = data.tochki || [];
        LIGHT.img = data.img || {};
        done();
      })
      .catch(function () { done(); });
  }

  // свет для рассеянных светильников
  var LIGHTS = [
    { id: 'warm', title: 'Статичный тёплый 3000 К' },
    { id: 'neutral', title: 'Статичный нейтральный 4000 К' },
    { id: 'smart', title: 'Регулируемый 3000–6000 К, умный дом' }
  ];

  // товар из каталога: /tovar/hab-zigbee/
  var SMART_HUB = {
    name: 'Zigbee-хаб',
    art: 'hub',
    price: 1990,
    img: '/img/p/hab-zigbee-1.jpg'
  };

  var INTERIORS = [
    { id: 'light', title: 'Светлый' },
    { id: 'dark', title: 'Тёмный' }
  ];

  // мощность и длина линейного рассеянного светильника (длины — из карточек МойСклада)
  var LAMP_WATTS = [
    { watt: 10, len: 0.304 },
    { watt: 15, len: 0.454 },
    { watt: 20, len: 0.604 },
    { watt: 30, len: 0.904 }
  ];
  var LAMP_PRICE = 1700;   // временно: цена как у текущего рассеянного

  // Геометрия комплектующих, мм (длины корпуса из МойСклада).
  var FIT = {
    conn420: 80, // только для расчёта: 8 см; в МойСкладе значение не меняем
    conn421: 175,
    conn422: 295,
    gap: 15,
    psu: { 100: 225, 200: 225, 300: 300 }
  };
  // минимальная длина участка, на который ставим светильник такой мощности
  var LAMP_MIN_SEG = { 10: 0.4, 15: 0.55, 20: 0.7, 30: 1.1 };

  // сколько светильников такой мощности ставится на целый отрезок
  var LAMP_PER_SEG = {
    1: { 10: 2, 15: 1, 20: 1, 30: 0 },
    1.5: { 10: 2, 15: 2, 20: 1, 30: 1 },
    2: { 10: 3, 15: 2, 20: 2, 30: 1 }
  };

  // сколько ставим по умолчанию: один на метр, на 1,5 м исключение — два по 10 Вт
  function segmentDefault(len, watt) {
    var cap = segCapacity(len, watt);
    if (!cap) return 0;
    if (Math.abs(len - 1.5) < 0.06 && watt === 10) return Math.min(2, cap);
    return Math.min(cap, Math.max(1, Math.floor(len + 1e-9)));
  }

  // вместимость одного участка: таблица для 1 / 1,5 / 2 м, для отреза — по минимальной длине
  function segCapacity(len, watt) {
    var min = LAMP_MIN_SEG[watt] || 0.4;
    if (len < min - 1e-9) return 0;
    var nominal = len < 1.25 ? 1 : (len < 1.75 ? 1.5 : 2);
    var inTable = (LAMP_PER_SEG[nominal] && LAMP_PER_SEG[nominal][watt]) || 0;
    if (!inTable) return 0;
    var byLen = Math.floor(len / min + 1e-9);
    return Math.max(1, Math.min(inTable, byLen));
  }

  // Раскладка одной стороны на физические участки (метры).
  // Та же логика, что в calc(), но без стоимости: нужна для расстановки света.
  function sidePieces(sides, shareCut) {
    return sides.map(function (len) {
      if (len <= 0.5 + 1e-9 && shareCut) return [len];
      if (len <= 1 + 1e-9) return [len];
      var calcLen = roundUp05(len);
      var segs = decompose(calcLen);
      var acc = 0;
      return segs.map(function (seg, i) {
        var rest = len - acc;
        var cut = i === segs.length - 1 && rest < seg - 1e-9;
        var shown = cut ? rest : seg;
        acc += seg;
        return shown;
      });
    });
  }

  // Свободные места каждого трекового участка с учётом блоков, коннекторов и отступов 15 мм.
  // Длины для расчёта: 420 — 80 мм, 421 — 175 мм, 422 — 295 мм, встраиваемый БП 100/200 — 225 мм, 300 — 300 мм.
  function geometrySlots(a, psuSize) {
    var form = FORMS.filter(function (f) { return f.id === a.form; })[0] || FORMS[0];
    var sides = (a.sides || []).map(Number).filter(function (n) { return n > 0; });
    var n = sides.length;
    if (!n) return { slots: [], device: null, deviceSide: 0, deviceEnd: 'left' };
    var shareCut = sides.filter(function (l) { return l <= 0.5 + 1e-9; }).length >= 2;
    var pieces = sidePieces(sides, shareCut);

    // БП и 420 ставим с края того из двух концов конструкции, где крайний участок длиннее.
    // При равной длине — в начало конструкции (сторона 0).
    var firstPiece = pieces[0][0];
    var lastList = pieces[n - 1];
    var lastPiece = lastList[lastList.length - 1];
    var deviceFromStart = !(lastPiece > firstPiece + 1e-9);
    var chosen = deviceFromStart ? 0 : n - 1;
    var isOut = a.psu === 'out';
    var device = isOut
      ? { kind: '420', len: FIT.conn420 }
      : { kind: 'psu', len: FIT.psu[psuSize || 100] || FIT.psu[100] };

    var slots = [];
    var half421 = FIT.conn421 / 2 + FIT.gap;
    var half422 = FIT.conn422 / 2 + FIT.gap;
    pieces.forEach(function (pieceList, si) {
      var left = (si > 0 || form.rect) ? half422 : 0;
      var right = (si < n - 1 || form.rect) ? half422 : 0;
      if (si === chosen) {
        if (deviceFromStart) left += device.len + 2 * FIT.gap;
        else right += device.len + 2 * FIT.gap;
      }
      pieceList.forEach(function (len, pi) {
        var leftBlock = pi === 0 ? left : half421;
        var rightBlock = pi === pieceList.length - 1 ? right : half421;
        var raw = len * 1000;
        var free = raw - leftBlock - rightBlock;
        slots.push({
          side: si,
          piece: pi,
          nominal: len,
          raw: raw,
          leftBlock: leftBlock,
          rightBlock: rightBlock,
          free: Math.max(0, free),
          overflow: Math.max(0, -free)
        });
      });
    });

    return {
      slots: slots,
      sides: sides,
      pieces: pieces,
      chosen: chosen,
      device: device,
      deviceSide: chosen,
      deviceEnd: deviceFromStart ? 'left' : 'right'
    };
  }

  var MOUNTS = [
    { id: 'vstraiv', title: 'Встраиваемый' },
    { id: 'naklad', title: 'Накладной' }
  ];

  var CEILINGS = [
    { id: 'natyazh', title: 'Натяжной' },
    { id: 'gkl', title: 'Гипсокартонный' }
  ];

  var SIDE_LETTERS = ['А', 'Б', 'В', 'Г', 'Д', 'Е', 'Ж', 'З', 'И', 'К', 'Л', 'М', 'Н'];

  var PSUS = [
    { id: 'in', title: 'Встраиваемый в трек' },
    { id: 'out', title: 'Выносной: рядом или в щит' }
  ];

  function asset(path) {
    if (!path) return '';
    var base = window.__SITE_BASE || '/';
    if (/^https?:/.test(path)) return path;
    return base + String(path).replace(/^\//, '');
  }

  function plural(n, one, few, many) {
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
    return many;
  }

  function fmtMoney(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
  }

  function fmtM(n) {
    return String(Math.round(Number(n) * 10) / 10).replace('.', ',');
  }

  var NB_WORDS = 'для|по|не|в|на|и|с|к|у|о|за|из|от|до|а|но|же|ли|под|над|при|без|чем|что|как|это|вы|вас|ваш';
  var NB_RE = new RegExp('(^|[ \u00A0])(' + NB_WORDS + ')([ ])', 'gi');
  var UNIT_RE = /(\d) (м|шт|м²|₽|дн)/gi;

  function nb(text) {
    var t = String(text == null ? '' : text);
    for (var i = 0; i < 4; i++) {
      t = t.replace(NB_RE, function (m, before, word) { return before + word + '\u00A0'; });
    }
    return t.replace(UNIT_RE, '$1\u00A0$2');
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // ── расчёт по методичке V1 (редакция с 821/5 и 420) ─────────

  // Правило 3: длиннее 1 м — вверх до 0,5 м
  function roundUp05(len) {
    return Math.ceil(len * 2) / 2;
  }

  // Правило 4: раскладка расчётной длины на участки 2 / 1,5 / 1
  function decompose(len) {
    var segs = [];
    var rest = len;
    if (Math.abs(len % 1 - 0.5) < 1e-9) {
      var whole = len - 1.5;
      while (whole >= 2) { segs.push(2); whole -= 2; }
      segs.push(1.5);
      if (whole >= 1) segs.push(1);
    } else {
      while (rest >= 2) { segs.push(2); rest -= 2; }
      if (rest >= 1) segs.push(1);
    }
    return segs;
  }

  // Правило 4а: какой шинопровод обрезаем под нужную длину
  function artFor(len) {
    if (len > 1.5 + 1e-9) return '822';
    if (len > 1 + 1e-9) return '821/5';
    return '821';
  }

  function artOfSegment(seg) {
    if (seg === 2) return '822';
    if (seg === 1.5) return '821/5';
    return '821';
  }

  function calc(a) {
    var form = FORMS.filter(function (f) { return f.id === a.form; })[0] || FORMS[0];
    var sides = (a.sides || []).map(Number).filter(function (n) { return n > 0; });
    var angles = form.id === 'custom' ? Number(a.angles) || 0 : form.angles;
    var isNak = a.ceiling === 'naklad';
    var isGkl = a.ceiling === 'gkl';
    var isCut = isNak || isGkl;

    var res = {
      lines: [], build: [], notes: [], segments: [],
      t822: 0, t15: 0, t821: 0,
      t12_2: 0, t12_1: 0,
      joints: 0, angles: angles, cuts: 0, meters: 0
    };

    // правило 6: стороны 0,5 м и короче режем из общего шинопровода
    var shortSides = sides.filter(function (l) { return l <= 0.5 + 1e-9; });
    var shareCut = shortSides.length >= 2;
    var handledShort = 0;
    var shortIndexes = [];

    sides.forEach(function (len, si) {
      if (len <= 0.5 + 1e-9 && shareCut) { handledShort += 1; shortIndexes.push(si); return; }

      // правило 5: 1 м и короче — один участок 1 м
      if (len <= 1 + 1e-9) {
        if (isCut) res.t12_1 += 1;
        else res.t821 += 1;
        var cutShort = len < 1 - 1e-9;
        if (cutShort) res.cuts += 1;
        res.segments.push(Math.round((cutShort ? len : 1) * 100) / 100);
        res.build.push({ from: fmtM(len), parts: ['1' + (cutShort ? ' с отрезом до ' + fmtM(len) : '')], joints: 0, sideIndex: si });
        if (len <= 0.5 + 1e-9) res.checkLights = true;
        return;
      }

      var calcLen = roundUp05(len);
      var segs = decompose(calcLen);
      var acc = 0;
      var parts = [];

      for (var i = 0; i < segs.length; i++) {
        var seg = segs[i];
        var restLen = len - acc;
        var isLast = i === segs.length - 1;
        var cut = isLast && restLen < seg - 1e-9;
        var shown = cut ? restLen : seg;

        if (isCut) {
          // Накладной / ГКЛ: в наличии только двухметровый и метровый треки.
          // Участки длиннее 1 м режем из двухметрового; 1 м и короче — из метрового.
          var stockLen = shown > 1 + 1e-9 ? 2 : 1;
          if (stockLen === 2) res.t12_2 += 1;
          else res.t12_1 += 1;
          var stockCut = shown < stockLen - 1e-9;
          if (stockCut) res.cuts += 1;
          parts.push(fmtM(shown) + (stockCut ? ' (отрез от ' + stockLen + ' м)' : ''));
        } else {
          var art = cut ? artFor(restLen) : artOfSegment(seg);
          if (art === '822') res.t822 += 1;
          else if (art === '821/5') res.t15 += 1;
          else res.t821 += 1;

          if (cut) res.cuts += 1;
          parts.push(fmtM(shown) + (cut ? ' (отрез от ' + fmtM(seg) + ' м)' : ''));
        }
        res.segments.push(Math.round(shown * 100) / 100);
        acc += seg;
      }

      res.joints += Math.max(0, segs.length - 1);
      res.build.push({ from: fmtM(len), parts: parts, joints: Math.max(0, segs.length - 1), sideIndex: si });
    });

    if (handledShort) {
      var shortStock;
      if (isCut) {
        // до двух коротких сторон помещаются в метровый трек, три-четыре — в двухметровый
        shortStock = handledShort <= 2 ? 1 : 2;
        if (shortStock === 2) res.t12_2 += 1;
        else res.t12_1 += 1;
      } else {
        var table = { 1: ['821', 1], 2: ['821', 1], 3: ['821/5', 1], 4: ['822', 1] };
        var row = table[Math.min(4, handledShort)] || table[4];
        if (row[0] === '822') res.t822 += row[1];
        else if (row[0] === '821/5') res.t15 += row[1];
        else res.t821 += row[1];
        shortStock = row[0] === '821/5' ? 1.5 : (row[0] === '822' ? 2 : 1);
      }
      res.checkLights = true;
      for (var q = 0; q < handledShort; q++) res.segments.push(0.5);
      if (handledShort > 4) res.manyShorts = true;
      res.build.push({
        from: handledShort + ' стороны по 0,5 м и короче',
        parts: ['0,5 м из общего распила ' + (shortStock === 1.5 ? '1,5' : shortStock) + ' м'],
        joints: 0,
        sideIndexes: shortIndexes
      });
    }

    if (shareCut) res.checkLights = true;
    if (form.id === 'line' && sides.length === 1 && sides[0] <= 0.5 + 1e-9) res.shortLine = true;
    if (shortSides.length >= 5) res.manyShorts = true;

    // светильники: один рассеянный на каждые 2 м шинопровода
    var totalMeters = isCut
      ? res.t12_2 * 2 + res.t12_1 * 1
      : res.t822 * 2 + res.t15 * 1.5 + res.t821 * 1;
    res.meters = totalMeters;
    res.lights = Math.max(1, Math.ceil(totalMeters / 2));

    res.ceiling = a.ceiling;
    var rate = PRICE.trek[a.ceiling] || PRICE.trek.natyazh;
    if (isCut) {
      var stockName = isNak ? 'Трек накладной / подвесной' : 'Трек для ГКЛ';
      var stockArt = isNak ? '417' : '418';
      if (res.t12_2) res.lines.push({ name: stockName + ', 2 м', art: stockArt + '/2', qty: res.t12_2, price: 2 * rate, sum: res.t12_2 * 2 * rate });
      if (res.t12_1) res.lines.push({ name: stockName + ', 1 м', art: stockArt + '/1', qty: res.t12_1, price: rate, sum: res.t12_1 * rate });
    } else {
      if (res.t822) res.lines.push({ name: 'Шинопровод для натяжного потолка, 2 м', art: '822', qty: res.t822, price: 2 * rate, sum: res.t822 * 2 * rate });
      if (res.t15) res.lines.push({ name: 'Шинопровод для натяжного потолка, 1,5 м', art: '821/5', qty: res.t15, price: 1.5 * rate, sum: res.t15 * 1.5 * rate });
      if (res.t821) res.lines.push({ name: 'Шинопровод для натяжного потолка, 1 м', art: '821', qty: res.t821, price: rate, sum: res.t821 * rate });
    }
    if (res.joints) {
      res.lines.push({ name: 'Комплект соединителей прямых', art: '790', qty: res.joints, price: PRICE.s790, sum: res.joints * PRICE.s790 });
      res.lines.push({ name: 'Коннектор прямой', art: '421', qty: res.joints, price: PRICE.s421, sum: res.joints * PRICE.s421 });
    }
    if (res.angles) {
      if (isNak) {
        res.lines.push({ name: 'Угол накладного трека', art: '789', qty: res.angles, price: PRICE.s792, sum: res.angles * PRICE.s792 });
      } else if (isGkl) {
        res.lines.push({ name: 'Угол трека для ГКЛ', art: '788', qty: res.angles, price: PRICE.s792, sum: res.angles * PRICE.s792 });
      } else {
        res.lines.push({ name: 'Угол магнитного трека', art: '792', qty: res.angles, price: PRICE.s792, sum: res.angles * PRICE.s792 });
      }
      res.lines.push({ name: 'Коннектор гибкий', art: '422', qty: res.angles, price: PRICE.s422, sum: res.angles * PRICE.s422 });
    }
    res.lightLine = { name: 'Светильник рассеянного света', art: '—', qty: 0, price: LAMP_PRICE, sum: 0 };

    var psuPrice = a.psu === 'out' ? PRICE.psuOut : PRICE.psuIn;
    res.psuLine = {
      name: a.psu === 'out' ? 'Блок питания выносной' : 'Блок питания встраиваемый',
      art: '—', qty: 1, price: psuPrice, sum: psuPrice
    };
    res.lines.push(res.psuLine);

    // правило 10: внешний блок добавляет 420
    if (a.psu === 'out') {
      res.lines.push({ name: 'Подключение внешнего блока питания', art: '420', qty: 1, price: PRICE.s420, sum: PRICE.s420 });
      res.has420 = true;
    }

    res.total = res.lines.reduce(function (s, l) { return s + l.sum; }, 0);
    return res;
  }

  // отладочные точки входа для проверки расчёта
  window.FILWERK_CALC = calc;
  window.FILWERK_PICK = pickLamp;
  window.FILWERK_SEG = segCapacity;
  window.FILWERK_LAYOUT = geometrySlots;
  window.FILWERK_PLAN = chooseLampPlan;

  function findLight(slug) {
    var all = LIGHT.tochki.concat(LIGHT.spoty);
    for (var i = 0; i < all.length; i++) if (all[i].slug === slug) return all[i];
    return null;
  }

  // подбор мощности линейных рассеянных светильников под помещение
  function pickLamp(area, interior, totalMeters, segments, wantedOverride) {
    var norm = interior === 'dark' ? 7 : 5;
    var needW = Math.max(1, area * norm);
    var lowW = needW * 0.85;    // недобор до 15 %
    var highW = needW * 1.15;   // перебор до 15 %
    var segs = (segments || []).slice();

    function capByTable(watt) {
      var cap = 0;
      segs.forEach(function (len) { cap += segCapacity(len, watt); });
      return cap;
    }

    function capDefault(watt) {
      var cap = 0;
      segs.forEach(function (len) { cap += segCapacity(len, watt); });
      return cap;
    }

    // отправная точка — один светильник на погонный метр
    var wanted = Math.max(1, Number(wantedOverride) || Math.ceil(totalMeters));
    var pick = null;
    var lamps = Math.min(wanted, Math.max(1, capDefault(LAMP_WATTS[0].watt)));

    var maxLamps = Math.max(1, Math.min(wanted, capDefault(LAMP_WATTS[0].watt)));
    for (var n = maxLamps; n >= 1; n--) {
      var found = LAMP_WATTS.filter(function (l) {
        return capDefault(l.watt) >= n && n * l.watt >= lowW - 1e-9 && n * l.watt <= highW + 1e-9;
      });
      // больше светильников меньшей мощности лучше, чем меньше и мощнее
      if (found.length) { pick = found[0]; lamps = n; break; }
    }

    if (!pick) {
      for (var m = maxLamps; m >= 1 && !pick; m--) {
        var under = LAMP_WATTS.filter(function (l) {
          return capDefault(l.watt) >= m && m * l.watt <= needW + 1e-9;
        });
        if (under.length) { pick = under[under.length - 1]; lamps = m; }
      }
    }
    if (!pick) { lamps = 1; pick = LAMP_WATTS[0]; }

    // раскладываем светильники по отрезкам: сначала самые длинные
    var order = segs.map(function (len, i) { return { len: len, i: i }; })
      .sort(function (a, b) { return b.len - a.len; });
    var placed = segs.map(function () { return 0; });
    var left = lamps;
    order.forEach(function (o) {
      if (left <= 0) return;
      var cap = segCapacity(o.len, pick.watt);
      var take = Math.min(cap, left);
      placed[o.i] = take;
      left -= take;
    });

    // сколько светильников на отрезках каждой длины
    var byLen = {};
    segs.forEach(function (len, i) {
      if (!placed[i]) return;
      var key = Math.round(len * 10) / 10;
      if (!byLen[key]) byLen[key] = { segments: 0, lamps: 0 };
      byLen[key].segments += 1;
      byLen[key].lamps += placed[i];
    });

    var totalW = lamps * pick.watt;
    return {
      watt: pick.watt,
      len: pick.len,
      lamps: lamps,
      wanted: wanted,
      needW: Math.round(needW),
      totalW: totalW,
      diff: Math.round((totalW / needW - 1) * 100),
      norm: norm,
      minSegment: LAMP_MIN_SEG[pick.watt],
      capacity: capByTable(pick.watt),
      byLen: byLen,
      segmentsWithLamps: placed.filter(function (n) { return n > 0; }).length,
      step: Math.round((totalMeters / Math.max(1, lamps)) * 10) / 10
    };
  }

  // раскладываем светильники по отрезкам одной конструкции
  function placeLamps(segments, count, watt) {
    var order = (segments || []).map(function (len, i) { return { len: len, i: i }; })
      .sort(function (a, b) { return b.len - a.len; });
    var placed = (segments || []).map(function () { return 0; });
    var left = count;
    order.forEach(function (o) {
      if (left <= 0) return;
      var cap = segCapacity(o.len, watt);
      var take = Math.min(cap, left);
      placed[o.i] = take;
      left -= take;
    });
    var byLen = {};
    (segments || []).forEach(function (len, i) {
      if (!placed[i]) return;
      var key = Math.round(len * 10) / 10;
      if (!byLen[key]) byLen[key] = { segments: 0, lamps: 0 };
      byLen[key].segments += 1;
      byLen[key].lamps += placed[i];
    });
    return { byLen: byLen, segmentsWithLamps: placed.filter(function (n) { return n > 0; }).length };
  }

  // Сколько ламп каждой мощности физически помещается в свободный промежуток участка.
  // Старую вместимость участка сохраняем, но дополнительно проверяем реальную длину корпуса.
  function slotOptions(slot) {
    var zero = { counts: [0, 0, 0, 0], watt: 0, count: 0 };
    if (!slot || slot.free <= 0 || segCapacity(slot.nominal, 10) <= 0) return [zero];
    var maxAny = segCapacity(slot.nominal, 10);
    var caps = LAMP_WATTS.map(function (l) {
      return Math.min(segCapacity(slot.nominal, l.watt), Math.floor(slot.free / (l.len * 1000) + 1e-9));
    });
    var out = [zero];
    for (var c10 = 0; c10 <= caps[0]; c10++) {
      for (var c15 = 0; c15 <= caps[1]; c15++) {
        for (var c20 = 0; c20 <= caps[2]; c20++) {
          for (var c30 = 0; c30 <= caps[3]; c30++) {
            var count = c10 + c15 + c20 + c30;
            if (!count || count > maxAny) continue;
            var length = c10 * LAMP_WATTS[0].len + c15 * LAMP_WATTS[1].len +
              c20 * LAMP_WATTS[2].len + c30 * LAMP_WATTS[3].len;
            if (length * 1000 > slot.free + 1e-9) continue;
            out.push({
              counts: [c10, c15, c20, c30],
              watt: c10 * 10 + c15 * 15 + c20 * 20 + c30 * 30,
              count: count
            });
          }
        }
      }
    }
    return out;
  }

  // Светильники распределяем по стороне равномерно: на сторону — один на метр
  // с округлением вверх, затем делим это число между отрезками пропорционально длине.
  // Так на стороне 3 м = 2 + 1 получается 2 + 1, а не 3 + 1.
  function desiredBySide(slots) {
    var bySide = {};
    (slots || []).forEach(function (slot, si) {
      if (!bySide[slot.side]) bySide[slot.side] = [];
      bySide[slot.side].push({ slot: slot, si: si });
    });
    var desired = (slots || []).map(function () { return 0; });
    Object.keys(bySide).forEach(function (key) {
      var parts = bySide[key];
      var total = parts.reduce(function (sum, x) { return sum + x.slot.nominal; }, 0);
      if (total <= 0) return;
      var target = Math.max(1, Math.ceil(total - 1e-9));
      var raw = parts.map(function (x) { return target * x.slot.nominal / total; });
      var floors = raw.map(Math.floor);
      var left = target - floors.reduce(function (a, b) { return a + b; }, 0);
      var order = raw.map(function (v, i) { return i; }).sort(function (i, j) {
        return (raw[j] - floors[j] - (raw[i] - floors[i])) || (parts[j].slot.nominal - parts[i].slot.nominal);
      });
      for (var k = 0; k < left; k++) floors[order[k]] += 1;
      parts.forEach(function (x, i) { desired[x.si] = floors[i]; });
    });
    return desired;
  }

  function chooseLampPlan(area, interior, slotsByGroup, limits) {
    var baseWatt = (limits && limits.maxWatt) || 30;
    var norm = interior === 'dark' ? 7 : 5;
    var needW = Math.max(1, area * norm);
    var countsByGroup = slotsByGroup.map(function () { return [0, 0, 0, 0]; });
    var groupWatt = slotsByGroup.map(function () { return 0; });
    var placements = slotsByGroup.map(function (slots) { return (slots || []).map(function () { return null; }); });
    var totalLamps = 0, totalW = 0;

    slotsByGroup.forEach(function (slots, gi) {
      var wantedBySlot = desiredBySide(slots);
      (slots || []).forEach(function (slot, si) {
        var wanted = wantedBySlot[si];
        var pick = null;
        for (var k = wanted; k >= 1 && !pick; k--) {
          for (var wi = LAMP_WATTS.length - 1; wi >= 0; wi--) {
            var lm = LAMP_WATTS[wi];
            if (lm.watt > baseWatt) continue;
            if (segCapacity(slot.nominal, lm.watt) < k) continue;
            if (k * lm.len * 1000 > slot.free + 1e-9) continue;
            pick = { counts: [0, 0, 0, 0], watt: k * lm.watt, count: k };
            pick.counts[wi] = k;
            break;
          }
        }
        if (!pick) pick = { counts: [0, 0, 0, 0], watt: 0, count: 0 };
        placements[gi][si] = pick;
        pick.counts.forEach(function (n, wi) { countsByGroup[gi][wi] += n; });
        groupWatt[gi] += pick.watt;
        totalLamps += pick.count;
        totalW += pick.watt;
      });
    });

    return {
      norm: norm, needW: Math.round(needW), lowW: Math.round(needW * 0.85), highW: Math.round(needW * 1.15),
      totalW: totalW, diff: Math.round((totalW / needW - 1) * 100), lamps: totalLamps,
      countsByGroup: countsByGroup, groupWatt: groupWatt, placements: placements
    };
  }

  function lampCountsText(counts) {
    var out = [];
    counts.forEach(function (n, k) {
      if (n) out.push(LAMP_WATTS[k].watt + ' Вт × ' + n);
    });
    return out.join(', ');
  }

  function lineImage(line, res) {
    var map = (LIGHT.img || {});
    var art = String(line.art || '');
    if (map.sku && map.sku[art]) return asset(map.sku[art]);
    if ((art === '789' || art === '788') && map.sku && map.sku['792']) return asset(map.sku['792']);
    if (line.slug) {
      var item = findLight(line.slug);
      if (item && item.img) return asset(item.img);
    }
    var name = String(line.name || '');
    if (/Шинопровод.*,? 2 м/.test(name)) return asset(res.ceiling === 'naklad' ? map.trek_nak : (res.ceiling === 'gkl' ? map.trek_gkl : map.trek_nat));
    if (/Шинопровод/.test(name)) return asset(res.ceiling === 'naklad' ? map.trek_nak : (res.ceiling === 'gkl' ? map.trek_gkl : map.trek_nat));
    if (/рассеянного света/.test(name)) return asset(map.lamp);
    if (/Блок питания выносной|внешн/i.test(name)) return asset(map.psu_out);
    if (/Блок питания/.test(name)) return asset(map.psu_in);
    return '';
  }

  function applyAddons(res, addons) {
    var watt = 0;
    var addonsLines = [];

    Object.keys(addons || {}).forEach(function (slug) {
      var qty = Number(addons[slug]) || 0;
      if (qty <= 0) return;
      var item = findLight(slug);
      if (!item) return;
      addonsLines.push({
        name: item.name,
        art: item.sku || '—',
        qty: qty,
        price: item.price,
        sum: qty * item.price
      });
      watt += qty * (LIGHT.tochki.indexOf(item) >= 0 ? WATT.spot : (item.watt || 10));
    });

    if (addonsLines.length) {
      var at = res.lines.indexOf(res.psuLine);
      if (at < 0) at = res.lines.length;
      res.lines.splice.apply(res.lines, [at, 0].concat(addonsLines));
      addonsLines.forEach(function (l) { res.total += l.sum; });
    }
    res.addonWatt = watt;
    return res;
  }

  // ── движок шагов ────────────────────────────────────────────

  var STORE_KEY = 'filwerk-calc-v2';

  function clearCalc() {
    try { localStorage.removeItem(STORE_KEY); } catch (e) {}
  }

  function initQuiz(root, options) {
    var persist = !(options && options.persist === false);
    function newBuild() {
      return { form: '', sides: [], mount: '', ceiling: '', psu: '', angles: 0, addons: {} };
    }
    var builds = [newBuild()];
    var answers = builds[0];
    var step = 0;
    var state = 'steps';
    var result = null;

    root.classList.add('q');
    root.innerHTML =
      '<div class="q__tools" data-q-tools hidden>' +
        '<button class="q__tool" type="button" data-q-edit>Изменить параметры</button>' +
        '<button class="q__tool" type="button" data-q-reset>Начать заново</button>' +
      '</div>' +
      '<div class="q__head">' +
        '<span class="q__step" data-q-step></span>' +
        '<div class="q__bar"><i data-q-bar></i></div>' +
      '</div>' +
      '<h3 class="q__title" data-q-title></h3>' +
      '<p class="q__hint" data-q-hint></p>' +
      '<div class="q__body" data-q-body></div>' +
      '<div class="q__nav" data-q-nav>' +
        '<button class="q__back" type="button" data-q-back>Назад</button>' +
        '<button class="q__next" type="button" data-q-next>Продолжить</button>' +
      '</div>';

    var el = {
      step: root.querySelector('[data-q-step]'),
      bar: root.querySelector('[data-q-bar]'),
      title: root.querySelector('[data-q-title]'),
      hint: root.querySelector('[data-q-hint]'),
      body: root.querySelector('[data-q-body]'),
      nav: root.querySelector('[data-q-nav]'),
      back: root.querySelector('[data-q-back]'),
      reset: root.querySelector('[data-q-reset]'),
      tools: root.querySelector('[data-q-tools]'),
      next: root.querySelector('[data-q-next]')
    };

    function setProgress(text, width) {
      el.step.textContent = text;
      el.bar.style.width = width;
    }

    function currentForm() {
      return FORMS.filter(function (f) { return f.id === answers.form; })[0] || FORMS[0];
    }

    function sideCount() {
      var form = currentForm();
      if (form.id === 'custom') return Math.max(1, Number(answers.angles) || 0) + 1;
      return form.rect ? 2 : form.sides;
    }

    var room = { count: 1, light: '', hub: '', interior: '', area: 0 };
    var accOpen = {};
    var buildIndex = 0;

    function saveState() {
      if (!persist) return;
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify({ room: room, builds: builds, step: step }));
      } catch (e) {}
    }

    function dropSaved() {
      if (persist) clearCalc();
    }

    function readState() {
      try {
        var raw = localStorage.getItem(STORE_KEY);
        if (!raw) return null;
        var d = JSON.parse(raw);
        if (!d || !Array.isArray(d.builds) || !d.builds.length) return null;
        return d;
      } catch (e) { return null; }
    }

    function useBuild(i) {
      buildIndex = i;
      answers = builds[i];
    }

    function plan() {
      var list = ['count', 'light'];
      if (room.light === 'smart') list.push('hub');
      list.push('interior', 'area');
      builds.forEach(function (b, i) { list.push('c:build:' + i); });
      list.push('result');
      return list;
    }

    function render() {
      state = 'steps';
      el.hint.hidden = false;
      var list = plan();
      var total = list.length;
      if (step > total - 1) step = total - 1;
      saveState();
      setProgress('Шаг ' + (step + 1) + ' из ' + total, ((step + 1) / total) * 100 + '%');
      el.nav.hidden = false;
      el.tools.hidden = step === 0;
      el.back.style.visibility = step === 0 ? 'hidden' : 'visible';
      el.next.textContent = list[step] === 'result' ? 'Показать расчёт' : 'Продолжить';

      var kind = list[step];
      if (kind === 'result') return showResult();
      if (kind.indexOf('c:') === 0) {
        return renderBuild(Number(kind.split(':')[2]));
      }
      if (kind === 'count') return renderCount();
      if (kind === 'light') return renderLight();
      if (kind === 'hub') return renderHub();
      if (kind === 'interior') return renderInterior();
      if (kind === 'area') return renderArea();
      return renderCount();
    }

    function renderCount() {
      el.title.textContent = nb('Сколько конструкций в помещении?');
      el.hint.textContent = nb('Одна конструкция — прямая линия, угол или замкнутый контур. В комнате их может быть несколько.');
      var opts = [1, 2, 3, 4].map(function (n) {
        return { id: String(n), title: n === 1 ? 'Одна' : n + ' конструкции' };
      });
      el.body.innerHTML = optionsHtml('count', opts, String(room.count));
      bindOptions('count', function (v) {
        room.count = Number(v);
        builds = [];
        for (var i = 0; i < room.count; i++) builds.push(newBuild());
        answers = builds[0];
        saveState();
      });
      el.next.disabled = !room.count;
    }

    function renderLight() {
      el.title.textContent = nb('Какой свет хотите?');
      el.hint.textContent = nb('У статичного света одна температура. У регулируемого можно менять яркость и температуру через умный дом.');
      el.body.innerHTML = optionsHtml('light', LIGHTS, room.light);
      bindOptions('light', function (v) { room.light = v; });
      el.next.disabled = !room.light;
    }

    function renderHub() {
      el.title.textContent = nb('Есть ли у вас хаб или Алиса с Zigbee?');
      el.hint.textContent = nb('Управляемые светильники требуют хаб или Алису с Zigbee для подключения. Если нет — добавим Zigbee-хаб в комплект.');
      var opts = [
        { id: 'yes', title: 'Да' },
        { id: 'no', title: 'Нет' }
      ];
      el.body.innerHTML = optionsHtml('hub', opts, room.hub);
      bindOptions('hub', function (v) { room.hub = v; });
      el.next.disabled = !room.hub;
    }

    function renderInterior() {
      el.title.textContent = nb('Интерьер светлый или тёмный?');
      el.hint.textContent = nb('Тёмному интерьеру нужно больше света.');
      el.body.innerHTML = optionsHtml('interior', INTERIORS, room.interior);
      bindOptions('interior', function (v) { room.interior = v; });
      el.next.disabled = !room.interior;
    }

    function renderArea() {
      el.title.textContent = nb('Какая площадь помещения?');
      el.hint.textContent = nb('Введите площадь в квадратных метрах: длина умножить на ширину.');
      el.body.innerHTML =
        '<label class="q__field"><input type="text" inputmode="decimal" placeholder="18" value="' +
        (room.area ? String(room.area).replace('.', ',') : '') + '" data-q-area><span>м²</span></label>';
      var input = el.body.querySelector('[data-q-area]');
      input.addEventListener('input', function () {
        room.area = parseFloat(String(input.value).replace(',', '.')) || 0;
        el.next.disabled = !(room.area > 0);
        saveState();
      });
      el.next.disabled = !(room.area > 0);
      setTimeout(function () { input.focus({ preventScroll: true }); }, 80);
    }

    function sideInput(value) {
      var text = String(value).trim().replace(',', '.');
      if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)) return 0;
      var meters = Number(text);
      return Number.isFinite(meters) ? meters : 0;
    }

    function sideLabel(value) {
      return String(Number(value)).replace('.', ',');
    }

    function sidesFor(b) {
      var form = FORMS.filter(function (f) { return f.id === b.form; })[0] || FORMS[0];
      if (form.rect) return 2;
      if (form.id === 'custom') return Math.max(1, Number(b.angles) || 0) + 1;
      return form.sides;
    }

    function buildReady(b) {
      if (!b.form) return false;
      var n = sidesFor(b);
      for (var i = 0; i < n; i++) if (!(b.sides[i] > 0)) return false;
      if (!b.mount) return false;
      if (b.mount === 'vstraiv' && !b.ceiling) return false;
      return !!b.psu;
    }

    function chipGroup(key, list, current, name) {
      return '<div class="qbuild__opts">' + list.map(function (o) {
        return '<button class="qbuild__chip' + (current === o.id ? ' is-active' : '') +
          '" type="button" data-set="' + name + '" data-v="' + o.id + '">' + esc(o.title) + '</button>';
      }).join('') + '</div>';
    }

    function renderBuild(i) {
      useBuild(i);
      var b = answers;
      var total = builds.length;

      el.title.textContent = nb('Соберите конструкцию' + (total > 1 ? ' ' + (i + 1) + ' из ' + total : ''));
      el.hint.textContent = nb('Заполните форму, длины сторон, монтаж и блок питания.');

      var form = FORMS.filter(function (f) { return f.id === b.form; })[0];
      var n = sidesFor(b);

      var shapes = FORMS.map(function (f) {
        return '<button class="q__opt q__opt--shape qbuild__shape' + (b.form === f.id ? ' is-active' : '') +
          '" type="button" data-set="form" data-v="' + f.id + '">' +
          '<span class="q__shape">' + (FORM_SVG[f.id] || '') + '</span>' +
          '<span class="q__shape-name">' + esc(f.title) + '</span></button>';
      }).join('');

      var sideFields = '';
      if (b.form) {
        sideFields = '<div class="qbuild__sides">';
        for (var k = 0; k < n; k++) {
          sideFields += '<label class="qbuild__field"><span>Сторона ' + (SIDE_LETTERS[k] || (k + 1)) +
            ', м</span><input type="text" inputmode="decimal" data-side="' + k + '" value="' +
            (b.sides[k] ? sideLabel(b.sides[k]) : '') + '" placeholder="2,5 или 2.5"></label>';
        }
        sideFields += '</div>';
      }

      var anglesField = (b.form === 'custom')
        ? '<label class="qbuild__field qbuild__field--narrow"><span>Сколько углов в конструкции?</span>' +
          '<input type="number" min="1" max="12" inputmode="numeric" data-angels value="' + (b.angles || '') + '" placeholder="2"></label>'
        : '';

      var ceilingBlock = (b.mount === 'vstraiv')
        ? '<div class="qbuild__row">' +
            '<div class="qbuild__group"><span class="qbuild__label">Какой у вас потолок?</span>' +
              chipGroup('ceiling', CEILINGS, b.ceiling, 'ceiling') + '</div>' +
          '</div>'
        : '';

      el.body.innerHTML =
        '<div class="qbuild">' +
          '<div class="qbuild__group"><span class="qbuild__label">Какая у вас форма конструкции?</span>' +
            '<div class="qbuild__shapes">' + shapes + '</div>' +
            '<p class="qbuild__hint">Все углы прямые, 90 градусов. Если вашей формы нет в списке, выберите «Индивидуальная».</p>' +
          '</div>' +
          (b.form ? '<div class="qbuild__group"><span class="qbuild__label">Укажите длины сторон</span>' + anglesField + sideFields +
            '<p class="qbuild__hint">' + (form && form.rect ? 'Стороны А и Б: остальные две совпадают с ними.' : 'Длины в метрах, например 2,5.') + '</p></div>' : '') +
          '<div class="qbuild__row">' +
            '<div class="qbuild__group"><span class="qbuild__label">Какой у вас монтаж?</span>' +
              chipGroup('mount', MOUNTS, b.mount, 'mount') +
              '<p class="qbuild__hint">Встраиваемый прячется в потолок, накладной крепится к готовой поверхности.</p></div>' +
          '</div>' +
          ceilingBlock +
          '<div class="qbuild__row">' +
            '<div class="qbuild__group"><span class="qbuild__label">Какой блок питания нужен?</span>' +
              chipGroup('psu', PSUS, b.psu, 'psu') +
              '<p class="qbuild__hint">Встраиваемый прячется в трек, выносной ставится рядом или в щит.</p></div>' +
          '</div>' +
        '</div>';

      el.next.disabled = !buildReady(b);
      saveState();

      el.body.querySelectorAll('[data-set]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var field = btn.getAttribute('data-set');
          b[field] = btn.getAttribute('data-v');
          if (field === 'form') b.sides = [];
          if (field === 'mount' && b.mount === 'naklad') b.ceiling = '';
          renderBuild(i);
        });
      });

      el.body.querySelectorAll('[data-side]').forEach(function (input) {
        input.addEventListener('input', function () {
          var idx = Number(input.getAttribute('data-side'));
          b.sides[idx] = sideInput(input.value);
          el.next.disabled = !buildReady(b);
          saveState();
        });
      });

      var ang = el.body.querySelector('[data-angels]');
      if (ang) ang.addEventListener('input', function () {
        b.angles = Number(ang.value) || 0;
        b.sides = b.sides.slice(0, sidesFor(b));
        var keep = el.next.disabled;
        renderBuild(i);
      });
    }

    function optionsHtml(key, list, current) {
      var html = '<div class="q__opts">';
      list.forEach(function (o) {
        html += '<button class="q__opt' + (current === o.id ? ' is-active' : '') + '" type="button" data-opt="' +
          o.id + '">' + esc(o.title) + '</button>';
      });
      return html + '</div>';
    }

    function bindOptions(key, onPick) {
      el.body.querySelectorAll('[data-opt]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var value = btn.getAttribute('data-opt');
          if (isRoomKey(key)) room[key] = value;
          else answers[key] = value;
          if (onPick) onPick(value);
          el.body.querySelectorAll('.q__opt').forEach(function (b) { b.classList.remove('is-active'); });
          btn.classList.add('is-active');
          el.next.disabled = false;
          setTimeout(function () { step += 1; render(); }, 160);
        });
      });
    }

    function isRoomKey(key) {
      return key === 'count' || key === 'light' || key === 'interior';
    }

    function buildSides(b) {
      var form = FORMS.filter(function (f) { return f.id === b.form; })[0] || FORMS[0];
      if (form.rect) return [b.sides[0], b.sides[1], b.sides[0], b.sides[1]];
      var n = form.id === 'custom' ? Math.max(1, Number(b.angles) || 0) + 1 : form.sides;
      return b.sides.slice(0, n);
    }

    function sideLetters(b) {
      var form = FORMS.filter(function (f) { return f.id === b.form; })[0] || FORMS[0];
      var n = form.rect ? 4 : (form.id === 'custom' ? Math.max(1, Number(b.angles) || 0) + 1 : form.sides);
      var out = [];
      for (var i = 0; i < n; i++) out.push(form.rect ? SIDE_LETTERS[i % 2] : (SIDE_LETTERS[i] || String(i + 1)));
      return out;
    }

    function groupNotesHtml(r) {
      var list = [];
      if (r.geom && r.geom.device) {
        var what = r.psuType === 'out' ? 'Вводной коннектор установлен' : 'Блок питания установлен';
        list.push(what + ' с края на стороне ' + r.geom.deviceLetter + '.');
      }
      if (r.geom) {
        var over = 0;
        (r.geom.slots || []).forEach(function (x) { over = Math.max(over, x.overflow || 0); });
        if (over > 1) list.push('Блок питания и коннектор не помещаются на выбранном конце. Увеличьте сторону или выберите другой блок.');
      }
      if (r.lampBySide) {
        var sideText = r.lampBySide.map(function (counts, i) {
          var total = counts.reduce(function (a, n) { return a + n; }, 0);
          var bits = [];
          counts.forEach(function (n, k) { if (n) bits.push(n + ' × ' + LAMP_WATTS[k].watt + ' Вт'); });
          return (r.letters[i] || SIDE_LETTERS[i] || (i + 1)) + ' — ' + (total ? bits.join(' + ') : '0');
        });
        if (sideText.length) list.push('Светильники по сторонам: ' + sideText.join('; ') + '.');
      }
      if (r.cuts) list.push('Участки «с отрезом» режутся из целого шинопровода: остаток уйдёт в отход.');
      if (r.offerRound) list.push('Сторону 1,1 м можно округлить до 1 м — скажите об этом менеджеру.');
      if (r.shortLine) list.push('Прямую короче 0,5 м мы не собираем как отдельную конструкцию.');
      if (r.manyShorts) list.push('Сторон по 0,5 м и короче больше четырёх: такой случай считаем вручную.');
      if (!list.length) return '';
      return '<ul class="q__res-notes q__res-notes--group">' +
        list.map(function (n) { return '<li>' + esc(nb(n)) + '</li>'; }).join('') + '</ul>';
    }

    function showResult() {
      state = 'result';
      var hubNeeded = room.light === 'smart' && room.hub === 'no';
      var ready = builds.filter(function (b) { return b.form && b.sides.length; });
      if (!ready.length) ready = [answers];

      var groups = ready.map(function (b, i) {
        var r = calc({
          form: b.form,
          sides: buildSides(b),
          angles: b.angles,
          ceiling: b.mount === 'naklad' ? 'naklad' : (b.ceiling || 'natyazh'),
          psu: b.psu || 'in'
        });
        var letters = sideLetters(b);
        r.letters = letters;
        r.build.forEach(function (item, k) {
          if (item.sideIndexes) item.letter = item.sideIndexes.map(function (i) { return letters[i] || (i + 1); }).join(', ');
          else item.letter = letters[item.sideIndex] || letters[k] || '';
        });
        applyAddons(r, b.addons || {});
        var watt = r.addonWatt || 0;
        r.psu = pickPsu(watt, b.psu || 'in');
        if (r.psuLine) {
          r.psuLine.name = (b.psu === 'out' ? 'Блок питания выносной ' : 'Блок питания встраиваемый ') +
            r.psu.size + ' Вт';
          r.psuLine.art = r.psu.art;
        }
        r.watt = watt;
        r.form = FORMS.filter(function (f) { return f.id === b.form; })[0];
        r.index = i + 1;
        r.dimensions = b.sides.slice(0, sidesFor(b)).map(sideLabel).join(' × ');
        r.addons = b.addons || {};
        r.psuType = b.psu || 'in';
        return r;
      });

      // Светильники: сначала свободные места после блоков, коннекторов и отступов.
      // Размер встраиваемого БП зависит от суммарной мощности, поэтому согласуем его с планом света.
      var metersAll = groups.reduce(function (sum, r) { return sum + r.meters; }, 0);
      var segs = [];
      groups.forEach(function (r) { segs = segs.concat(r.segments || []); });
      var psuSizes = groups.map(function (r) { return (r.psu && r.psu.size) || 100; });
      var slotsByGroup = [];
      var plan = null;
      for (var pass = 0; pass < 5; pass++) {
        slotsByGroup = groups.map(function (r, idx) {
          return geometrySlots({
            form: ready[idx].form,
            sides: buildSides(ready[idx]),
            psu: ready[idx].psu || 'in'
          }, psuSizes[idx]);
        });
        var wantedBySides = 0;
        slotsByGroup.forEach(function (g) {
          var sidesLen = {};
          (g.slots || []).forEach(function (slot) { sidesLen[slot.side] = (sidesLen[slot.side] || 0) + slot.nominal; });
          Object.keys(sidesLen).forEach(function (key) { wantedBySides += Math.max(1, Math.ceil(sidesLen[key] - 1e-9)); });
        });
        var lampBase = pickLamp(room.area || 0, room.interior || 'light', metersAll, segs, wantedBySides);
        plan = chooseLampPlan(room.area || 0, room.interior || 'light',
          slotsByGroup.map(function (g) { return g.slots; }), { maxWatt: lampBase.watt });
        var nextSizes = groups.map(function (r, idx) {
          return pickPsu(plan.groupWatt[idx] + (r.addonWatt || 0), r.psuType).size;
        });
        var stable = groups.every(function (r, idx) {
          return r.psuType === 'out' || nextSizes[idx] === psuSizes[idx];
        });
        psuSizes = nextSizes;
        if (stable) break;
      }

      var lightTemp = room.light === 'warm' ? ', 3000 К' : (room.light === 'smart' ? ', 3000–6000 К' : ', 4000 К');
      var totalByWatt = [0, 0, 0, 0];
      groups.forEach(function (r, idx) {
        r.geom = slotsByGroup[idx];
        r.geom.deviceLetter = r.letters[r.geom.deviceSide] || SIDE_LETTERS[r.geom.deviceSide] || String(r.geom.deviceSide + 1);
        var counts = (plan.countsByGroup[idx] || []).slice();
        counts.forEach(function (n, k) { totalByWatt[k] += n; });
        var sum = 0;
        var pos = r.lines.indexOf(r.psuLine);
        if (pos < 0) pos = r.lines.length;
        LAMP_WATTS.forEach(function (lm, k) {
          var n = counts[k] || 0;
          if (!n) return;
          var line = {
            name: 'Светильник рассеянного света ' + lm.watt + ' Вт' + lightTemp,
            art: '—',
            qty: n,
            price: LAMP_PRICE,
            sum: n * LAMP_PRICE
          };
          r.lines.splice(pos++, 0, line);
          sum += line.sum;
        });
        r.total += sum;
        r.lamps = counts.reduce(function (a, n) { return a + n; }, 0);
        r.lampCounts = counts;
        var placedParts = [];
        var places = plan.placements[idx] || [];
        var bySide = (r.geom.sides || []).map(function () { return [0, 0, 0, 0]; });
        (r.geom.slots || []).forEach(function (slot, si) {
          var opt = places[si];
          if (!opt || !opt.count) return;
          placedParts.push(fmtM(slot.nominal) + ' м — ' + lampCountsText(opt.counts));
          opt.counts.forEach(function (n, k) { bySide[slot.side][k] += n; });
        });
        r.lampPlacement = { counts: counts, parts: placedParts };
        r.lampBySide = bySide;
        r.watt = plan.groupWatt[idx] + (r.addonWatt || 0);
        r.overload = r.watt > 300 + 1e-9;
        r.psu = pickPsu(r.watt, r.psuType);
        if (r.psuLine) {
          r.psuLine.name = (r.psuType === 'out' ? 'Блок питания выносной ' : 'Блок питания встраиваемый ') +
            r.psu.size + ' Вт';
          r.psuLine.art = r.psu.art;
        }
      });

      var total = 0;
      var html = '';
      groups.forEach(function (r) {
        var rows = r.lines.map(function (l) {
          var img = lineImage(l, r);
          var lamp = /^Светильник рассеянного света (\d+) Вт/.exec(l.name);
          if (lamp) {
            var model = {10:426,15:429,20:427,30:428}[lamp[1]];
            var article = room.light === 'smart' ? 'zb' + model : model + (room.light === 'warm' ? '-3000k' : '-4000k');
            var sku = (LIGHT.img || {}).sku || {};
            img = asset(sku[article]);
          }
          return '<div class="q__res-row">' +
            '<span class="q__res-img">' + (img ? '<img src="' + img + '" alt="" loading="lazy">' : '') + '</span>' +
            '<span>' + esc(nb(l.name.replace('Комплект соединителей прямых','Комплект прямых соединителей'))) + '</span>' +
            '<span>' + l.qty + '&nbsp;шт</span><span>' + fmtMoney(l.sum) + '&nbsp;₽</span></div>';
        }).join('');
        var buildHtml = r.build.map(function (b) {
          var numeric = /^[0-9]+(?:[.,][0-9]+)?$/.test(String(b.from));
          var who = b.sideIndexes ? 'Стороны ' : 'Сторона ';
          return '<li><span class="q__build-from">' + who + esc(b.letter || '') + ' · ' + esc(b.from) + (numeric ? ' м' : '') + '</span>' +
            '<span class="q__build-parts">' + b.parts.map(function (p) { return esc(nb(p)); }).join(' + ') + '</span>' +
            '<span class="q__build-joints">' + (b.joints ? b.joints + ' стык' : 'без стыков') + '</span></li>';
        }).join('');

        total += r.total;

        var addons = r.addons || {};

        function cards(list, i, title, note) {
          if (!list.length) return '';
          var inner = list.map(function (item) {
            var qty = Number(addons[item.slug]) || 0;
            return '<div class="q__card' + (qty ? ' is-added' : '') + '">' +
              '<a class="q__card-img" href="' + asset(item.url) + '"><img src="' + asset(item.img) + '" alt="' + esc(item.name) + '" loading="lazy"></a>' +
              '<div class="q__card-body">' +
                '<a class="q__card-name" href="' + asset(item.url) + '">' + esc(item.name) + '</a>' +
                '<span class="q__card-price">' + fmtMoney(item.price) + '&nbsp;₽</span>' +
                '<div class="qty">' +
                  '<button class="qty__btn" type="button" data-add-step="-1" data-add="' + item.slug + '" data-g="' + i + '" aria-label="Убрать">−</button>' +
                  '<input class="qty__input" type="number" min="0" max="40" value="' + qty + '" data-add-input="' + item.slug + '" data-g="' + i + '" aria-label="Количество">' +
                  '<button class="qty__btn" type="button" data-add-step="1" data-add="' + item.slug + '" data-g="' + i + '" aria-label="Добавить">+</button>' +
                '</div>' +
              '</div>' +
            '</div>';
          }).join('');
          return '<div class="q__add-block"><p class="q__res-sub">' + title + '</p>' +
            (note ? '<p class="q__spot-hint">' + note + '</p>' : '') +
            '<div class="q__cards">' + inner + '</div></div>';
        }

        html += '<div class="q__res-group' + (groups.length===1?' single':'') + '"><div class="estimate-table">' +
          '<h4>Состав комплекта</h4><p class="q__res-group-head">Конструкция ' + r.index +
            ' · ' + esc(r.form ? r.form.title : '') +
            ' · ' + esc(r.dimensions) + '&nbsp;м</p>' +
          '<div class="q__res">' + rows +
            '<div class="q__res-sum"><span>По конструкции</span><span></span><span>' + fmtMoney(r.total) + '&nbsp;₽</span></div>' +
          '</div>' +
          '</div><details class="estimate-build"><summary>Как собираются стороны</summary>' +
          '<ul class="q__build">' + buildHtml + '</ul>' +
          groupNotesHtml(r) + '</details>' +
          (r.overload
            ? '<p class="q__overload">Светильников слишком много: суммарная мощность ' + Math.round(r.watt) +
              ' Вт выше максимума блока питания 300 Вт. Уберите часть спотов или разделите конструкцию на две зоны.</p>'
            : '') +
          '<div class="q__spot-offer">' +
            '<button class="q__acc-toggle' + (accOpen[r.index] ? ' is-open' : '') +
              '" type="button" data-acc-toggle="' + r.index + '" aria-expanded="' + (accOpen[r.index] ? 'true' : 'false') + '">' +
              '<span>Добавить акцентный свет</span><i></i></button>' +
            '<div class="q__acc" data-acc="' + r.index + '"' + (accOpen[r.index] ? '' : ' hidden') + '>' +
              cards(LIGHT.spoty, r.index, '', '') +
            '</div>' +
          '</div>' +
          '<p class="q__res-note">Блок питания ' + (r.psu.size) + ' Вт, арт. ' + esc(r.psu.art) + '.</p>' +
          (r.psu.note ? '<p class="q__res-note">' + esc(nb(r.psu.note)) + '</p>' : '') +
        '</div>';
      });

      if (hubNeeded) {
        total += SMART_HUB.price;
        html +=
          '<div class="q__res-group q__res-group--hub">' +
            '<p class="q__res-group-head">Для управления светом</p>' +
            '<div class="q__res">' +
              '<div class="q__res-row">' +
                '<span class="q__res-img"><img src="' + esc(asset(SMART_HUB.img)) + '" alt="' + esc(SMART_HUB.name) + '" loading="lazy"></span>' +
                '<span>' + esc(SMART_HUB.name) + '</span>' +
                '<span>1&nbsp;шт</span><span>' + fmtMoney(SMART_HUB.price) + '&nbsp;₽</span>' +
              '</div>' +
              (groups.length === 1
                ? '<div class="q__res-sum"><span>Итого с Zigbee-хабом</span><span></span><span>' + fmtMoney(total) + '&nbsp;₽</span></div>'
                : '') +
            '</div>' +
          '</div>';
      }

      var notes = [];
      var totalLampCount = totalByWatt.reduce(function (a, n) { return a + n; }, 0);
      if (!totalLampCount) {
        notes.push('Ни один светильник не помещается в свободные места.');
        notes.push('После блока питания и коннекторов не осталось участка под светильник. Измените стороны или выберите другой блок.');
      }
      if (totalLampCount && plan.diff < -20) {
        notes.push('Света меньше нормы на ' + Math.abs(plan.diff) + ' %. Добавьте линию или акцентные светильники.');
      }
      if (totalLampCount && plan.diff > 35) {
        notes.push('Света больше нормы на ' + plan.diff + ' %.');
      }
      if (hubNeeded) notes.push('Добавили Zigbee-хаб — один на весь комплект: без него управляемые светильники не подключатся.');

      saveState();
      setProgress('Готово', '100%');
      el.title.textContent = nb(groups.length > 1 ? 'Ваш комплект: ' + groups.length + ' конструкции' : 'Ваш комплект');
      el.hint.textContent = '';
      el.hint.hidden = true;

      function diagram(r,i){
        var sides=buildSides(ready[i]);
        function modules(j,x,y,endX,endY){
          var count=r.lampBySide[j].reduce(function(a,b){return a+b},0);
          var parts='';
          for(var n=0;n<count;n++){
            var start=(n+.16)/count, end=(n+.84)/count;
            parts+='<path stroke-linecap="butt" d="M'+(x+(endX-x)*start)+' '+(y+(endY-y)*start)+'L'+
              (x+(endX-x)*end)+' '+(y+(endY-y)*end)+'"/>';
          }
          return parts;
        }
        if(r.form.id!=='g'){
          var outlines={
            line:[[32,89],[278,89]],
            p:[[55,150],[55,28],[255,28],[255,150]],
            z:[[28,32],[155,32],[155,146],[282,146]],
            chain:[[32,150],[32,89],[155,89],[155,28],[278,28]],
            rect:[[56,149],[56,29],[254,29],[254,149],[56,149]]
          };
          var points=outlines[r.form.id];
          if(!points){
            points=sides.map(function(_,j){return [28+254*j/sides.length,j%2?34:144];});
            points.push([282,sides.length%2?34:144]);
          }
          var lamps=sides.map(function(_,j){
            return modules(j,points[j][0],points[j][1],points[j+1][0],points[j+1][1]);
          }).join('');
          return '<svg viewBox="0 0 310 178" aria-hidden="true" fill="none" stroke="currentColor">'+
            '<polyline stroke-width="6" points="'+points.join(' ')+'"/><g stroke="#c0392b" stroke-width="8">'+lamps+'</g></svg>';
        }
        var k=Math.min(206/sides[1],120/sides[0]), w=k*sides[1], h=k*sides[0];
        return '<svg viewBox="0 0 310 178" aria-hidden="true" fill="none" stroke="currentColor">'+
          '<path stroke-width="6" d="M56 '+(139-h)+'V139h'+w+'"/><g stroke="#c0392b" stroke-width="8">'+modules(0,56,139-h,56,139)+modules(1,56,139,56+w,139)+'</g>'+
          '<path opacity=".3" d="M34 '+(139-h)+'H22m6 0v'+h+'m-6 0h12M56 153v10m0-5h'+w+'m0-5v10"/>'+
          '<g fill="currentColor" opacity=".7" stroke="none" font-size="12"><text x="0" y="'+(143-h/2)+'">'+fmtM(sides[0])+' м</text><text x="'+(46+w/2)+'" y="174">'+fmtM(sides[1])+' м</text><text x="74" y="'+(156-h)+'">А</text><text x="'+(49+w)+'" y="124">Б</text></g></svg>';
      }
      var diagrams = groups.map(function(r,i){
        var count=r.lampPlacement.counts.reduce(function(a,b){return a+b},0);

        return '<div class="estimate-plan"><b>' + (groups.length>1 ? r.index + '. ' : '') +
          esc(r.form.title) + ' · ' + esc(r.dimensions) + '&nbsp;м</b>' + diagram(r,i) +
          '<p>'+count+' '+plural(count,'светильник','светильника','светильников')+' · '+Math.round(r.watt-(r.addonWatt||0))+' Вт · '+lightTemp.slice(2)+'</p></div>';
      }).join('');
      el.body.innerHTML =
        '<div class="estimate"><div class="estimate-lines">' + html +
        '</div><div class="estimate-side">' + diagrams +
        '<div class="estimate-price"><span>Предварительная стоимость</span><strong>' +
        fmtMoney(total) + '&nbsp;₽</strong>' +
        (notes.length ? '<ul class="q__res-notes">' + notes.map(function (n) { return '<li>' + esc(nb(n)) + '</li>'; }).join('') + '</ul>' : '') +
        '<div class="q__res-actions">' +
          '<button class="btn btn--primary" type="button" data-q-send>Отправить менеджеру</button>' +
          '<button class="btn btn--soft" type="button" data-q-pdf>Сохранить себе</button>' +
          '<button class="btn btn--soft" type="button" data-q-mail>На почту</button>' +
        '</div></div></div></div>';

      el.nav.hidden = true;
      el.tools.hidden = false;

      var pick = function (idx) { return ready[idx - 1]; };

      function bump(slug, idx, delta) {
        var b = pick(idx);
        if (!b) return;
        b.addons = b.addons || {};
        b.addons[slug] = Math.max(0, Math.min(40, (Number(b.addons[slug]) || 0) + delta));
        saveState();
        if (!b.addons[slug]) delete b.addons[slug];
        showResult();
      }

      root.querySelectorAll('[data-acc-toggle]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-acc-toggle');
          var box = root.querySelector('[data-acc="' + id + '"]');
          if (!box) return;
          accOpen[id] = box.hasAttribute('hidden');
          showResult();
        });
      });

      root.querySelectorAll('[data-add-step]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          bump(btn.getAttribute('data-add'), Number(btn.getAttribute('data-g')), Number(btn.getAttribute('data-add-step')));
        });
      });
      root.querySelectorAll('[data-add-input]').forEach(function (input) {
        input.addEventListener('change', function () {
          var b = pick(Number(input.getAttribute('data-g')));
          if (!b) return;
          b.addons = b.addons || {};
          var v = Math.max(0, Math.min(40, Number(input.value) || 0));
          if (v) b.addons[input.getAttribute('data-add-input')] = v;
          else delete b.addons[input.getAttribute('data-add-input')];
          showResult();
        });
      });

      root.querySelector('[data-q-send]').addEventListener('click', showContact);
      root.querySelector('[data-q-pdf]').addEventListener('click', printResult);
      root.querySelector('[data-q-mail]').addEventListener('click', showMail);
    }

    function printResult() {
      root.classList.add('q--print');
      document.body.classList.add('print-result');
      window.print();
      setTimeout(function () {
        root.classList.remove('q--print');
        document.body.classList.remove('print-result');
      }, 400);
    }

    function showMail() {
      state = 'mail';
      el.hint.hidden = false;
      setProgress('Отправка на почту', '100%');
      el.title.textContent = nb('Отправить комплект на почту');
      el.hint.textContent = nb('Пришлём тот же состав письмом, чтобы был под рукой.');
      el.body.innerHTML =
        '<div class="q__fields">' +
          '<label class="q__field q__field--text"><input type="email" placeholder="Ваш e-mail" data-q-email></label>' +
        '</div>' +
        '<div class="q__res-actions">' +
          '<button class="btn btn--primary" type="button" data-q-email-send>Отправить письмо</button>' +
          '<button class="btn btn--soft" type="button" data-q-backres>Назад к комплекту</button>' +
        '</div>' +
        '<p class="q__res-note" data-q-mail-note></p>';
      el.nav.hidden = true;

      root.querySelector('[data-q-backres]').addEventListener('click', showResult);
      root.querySelector('[data-q-email-send]').addEventListener('click', function () {
        var input = root.querySelector('[data-q-email]');
        var note = root.querySelector('[data-q-mail-note]');
        var ok = /.+@.+\..+/.test(input.value.trim());
        if (!ok) {
          note.textContent = 'Проверьте адрес: похоже, в нём опечатка.';
          return;
        }
        note.textContent = 'Демо-режим: письмо не отправлено, приёмник подключим на этапе форм. Адрес сохранён в заявке: ' + input.value.trim();
      });
    }

    function showContact() {
      state = 'contact';
      el.hint.hidden = false;
      setProgress('Последний шаг', '100%');
      el.title.textContent = nb('Куда отправить расчёт?');
      el.hint.textContent = nb('Оставьте контакт: специалист проверит состав, наличие и согласует заказ.');
      el.body.innerHTML =
        '<div class="q__fields">' +
          '<label class="q__field q__field--text"><input type="text" placeholder="Ваше имя" data-q-name></label>' +
        '</div>' +
        '<fieldset class="cm"><legend class="cm__label">Как вам удобнее связаться с нами?</legend>' +
          '<div class="cm__opts">' +
            '<label class="cm__opt"><input type="radio" name="q-cm" value="phone" checked><span>Телефонный звонок</span></label>' +
            '<label class="cm__opt"><input type="radio" name="q-cm" value="telegram"><span>Telegram</span></label>' +
            '<label class="cm__opt"><input type="radio" name="q-cm" value="whatsapp"><span>WhatsApp</span></label>' +
            '<label class="cm__opt"><input type="radio" name="q-cm" value="max"><span>MAX</span></label>' +
          '</div>' +
        '</fieldset>' +
        '<div class="q__fields">' +
          '<label class="q__field q__field--text"><input type="text" placeholder="Номер телефона" data-q-contact data-cm-input></label>' +
          '<label class="q__field q__field--text"><input type="text" placeholder="Комментарий, если нужно" data-q-comment></label>' +
        '</div>' +
        '<label class="agree"><input type="checkbox" data-q-consent><i></i><span>Даю согласие на обработку персональных данных</span></label>' +
        '<div class="q__res-actions">' +
          '<button class="btn btn--primary" type="button" data-q-done>Отправить заявку</button>' +
          '<button class="btn btn--soft" type="button" data-q-backres>Назад к расчёту</button>' +
        '</div>';

      el.nav.hidden = true;

      var contactInput = el.body.querySelector('[data-q-contact]');
      var cmLabels = { phone: '+7 (___) ___-__-__', telegram: '@username или номер телефона', whatsapp: '+7 (___) ___-__-__', max: '+7 (___) ___-__-__' };
      el.body.querySelectorAll('input[name="q-cm"]').forEach(function (r) {
        r.addEventListener('change', function () {
          if (r.checked) contactInput.placeholder = cmLabels[r.value] || cmLabels.phone;
        });
      });

      var consent = el.body.querySelector('[data-q-consent]');
      var done = el.body.querySelector('[data-q-done]');
      var err = null;

      contactInput.addEventListener('input', function () { if (err) err.remove(); });
      consent.addEventListener('change', function () { if (err) err.remove(); });

      done.addEventListener('click', function () {
        if (contactInput.value.trim().length < 5 || !consent.checked) {
          if (!err) {
            err = document.createElement('p');
            err.className = 'form__error';
            done.before(err);
          }
          err.textContent = contactInput.value.trim().length < 5
            ? 'Оставьте контакт: без него не сможем отправить расчёт.'
            : 'Поставьте галочку согласия: без неё не можем принять заявку.';
          return;
        }
        showDone();
      });

      el.body.querySelector('[data-q-backres]').addEventListener('click', showResult);
    }

    function showDone() {
      state = 'done';
      el.hint.hidden = false;
      setProgress('Заявка отправлена', '100%');
      el.title.textContent = nb('Заявка отправлена');
      el.hint.textContent = nb('Спасибо! Специалист свяжется с вами, проверит состав и согласует стоимость.');
      el.body.innerHTML =
        '<p class="q__res-note">Демо-режим: заявка не ушла, приёмник подключим на этапе форм.</p>' +
        '<div class="q__res-actions"><a class="btn btn--primary" href="https://t.me/svetdomu_bot" target="_blank" rel="noopener">Задать вопрос в Telegram</a></div>';
      el.nav.hidden = true;
    }

    function restartQuiz() {
      dropSaved();
      room = { count: 1, light: '', hub: '', interior: '', area: 0 };
      builds = [newBuild()];
      answers = builds[0];
      state = 'steps';
      el.hint.hidden = false;
      step = 0;
      el.nav.hidden = false;
      render();
    }

    function editQuiz() {
      state = 'steps';
      el.hint.hidden = false;
      step = 0;
      el.nav.hidden = false;
      render();
    }

    el.reset.addEventListener('click', restartQuiz);
    root.addEventListener('click', function (e) {
      var edit = e.target && e.target.closest ? e.target.closest('[data-q-edit]') : null;
      if (!edit) return;
      e.preventDefault();
      editQuiz();
    });

    el.next.addEventListener('click', function () {
      if (el.next.disabled) return;
      if (plan()[step] === 'result') { showResult(); return; }
      step += 1;
      render();
    });
    el.back.addEventListener('click', function () {
      if (step === 0) return;
      step -= 1;
      render();
    });

    var saved = persist ? readState() : null;
    if (saved) {
      var base = newBuild();
      room.count = Number(saved.room && saved.room.count) || 1;
      room.light = (saved.room && saved.room.light) || '';
      room.hub = (saved.room && saved.room.hub) || '';
      room.interior = (saved.room && saved.room.interior) || '';
      room.area = Number(saved.room && saved.room.area) || 0;
      builds = saved.builds.map(function (b) {
        var fresh = newBuild();
        Object.keys(fresh).forEach(function (k) {
          if (b[k] !== undefined) fresh[k] = b[k];
        });
        return fresh;
      });
      answers = builds[0];
      var savedStep = Number(saved.step) || 0;
      step = Math.max(0, Math.min(savedStep, plan().length - 1));
      // В старых сохранениях для умного света не было вопроса про хаб:
      // возвращаем клиента на этот вопрос, чтобы не потерять хаб из комплекта.
      if (room.light === 'smart' && !room.hub && savedStep >= 2) step = 2;
    }
    render();
    root.__quizReset = restartQuiz;
    if (!persist && window.addEventListener) {
      window.addEventListener('pageshow', function (e) { if (e.persisted) restartQuiz(); });
    }
    loadLight(function () { if (state === 'result') showResult(); });
  }

  // ── поп-ап «Заказать звонок»
  function initCallModal() {
    var modal = document.querySelector('[data-call-modal]');
    if (!modal) return;
    var close = function () {
      modal.classList.remove('is-open');
      document.body.classList.remove('modal-open');
    };
    document.querySelectorAll('[data-call]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        modal.classList.add('is-open');
        document.body.classList.add('modal-open');
        var first = modal.querySelector('input');
        if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 60);
      });
    });
    modal.addEventListener('click', function (e) {
      if (e.target === modal || e.target.closest('[data-call-close]')) close();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

    var form = modal.querySelector('form');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = null;
      form.querySelectorAll('[required]').forEach(function (f) {
        var empty = f.type === 'checkbox' ? !f.checked : !f.value.trim();
        f.classList.toggle('is-error', empty);
        if (empty && !bad) bad = f;
      });
      var agree = form.querySelector('.agree');
      var agreeInput = agree ? agree.querySelector('input') : null;
      if (agree && agreeInput) agree.classList.toggle('is-err', !agreeInput.checked);
      var err = form.querySelector('.form__error');
      if (bad) {
        if (!err) {
          err = document.createElement('p');
          err.className = 'form__error';
          var b0 = form.querySelector('.form__btn');
          if (b0) b0.before(err); else form.appendChild(err);
        }
        err.textContent = bad.type === 'checkbox'
          ? 'Поставьте галочку согласия: без неё не можем принять заявку.'
          : 'Оставьте контакт: без него не сможем связаться.';
        return;
      }
      if (err) err.remove();
      form.querySelectorAll('.btn').forEach(function (b) { b.disabled = true; });
      var after = form.querySelector('.form__after');
      if (after) after.textContent = 'Демо-режим: заявка не отправлена, приёмник подключим на этапе форм.';
    });
  }

  try { initCallModal(); } catch (e) { if (window.console && console.error) console.error(e); }

  // ── поп-ап калькулятора
  function initPodborModal() {
    var modal = document.querySelector('[data-podbor-modal]');
    if (!modal) return;
    var host = modal.querySelector('[data-quiz]');
    var built = false;

    var keepState = document.body.classList.contains('picker-page');

    function open() {
      if (!built) {
        try {
          initQuiz(host, { persist: keepState });
          built = true;
        } catch (e) {
          host.innerHTML = '<p class="q__fallback">Калькулятор не загрузился. Напишите в ' +
            '<a href="https://t.me/svetdomu_bot" target="_blank" rel="noopener">Telegram</a>: соберём вручную.</p>';
        }
      } else if (!keepState && host.__quizReset) {
        host.__quizReset();
      }
      modal.classList.add('is-open');
      document.body.classList.add('modal-open');
      var focusable = modal.querySelector('button, input');
      if (focusable) setTimeout(function () { focusable.focus({ preventScroll: true }); }, 60);
    }

    function close() {
      modal.classList.remove('is-open');
      document.body.classList.remove('modal-open');
    }

    document.addEventListener('click', function (e) {
      var trigger = e.target.closest('[data-podbor-open]');
      if (!trigger) return;
      e.preventDefault();
      open();
    });

    modal.addEventListener('click', function (e) {
      if (e.target === modal || e.target.closest('[data-podbor-close]')) close();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  try { initPodborModal(); } catch (e) { if (window.console && console.error) console.error(e); }

  var keepCalcState = document.body.classList.contains('picker-page');
  document.querySelectorAll('[data-quiz]').forEach(function (host) {
    if (host.hasAttribute('data-quiz-lazy')) return;
    try {
      initQuiz(host, { persist: keepCalcState });
    } catch (err) {
      host.innerHTML = '<p class="q__fallback">Калькулятор не загрузился. Напишите в ' +
        '<a href="https://t.me/svetdomu_bot" target="_blank" rel="noopener">Telegram</a>: соберём вручную.</p>';
      if (window.console && console.error) console.error('quiz init failed:', err);
    }
  });
})();
