(function () {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const THEME_KEY = 'hub_v1_theme';
  const LANG_KEY = 'hub_v1_lang';
  const overlayStack = [];
  let toastContainer = null;
  let switcherBound = false;

  // fuente
  const DEMO_CATALOG = [
    {
      slug: 'whatsorder-menu',
      title: 'WhatsOrder Menu',
      imgBase: 'whatsorder',
      group: 'sales',
      accent: '#c2410c',
      accentDark: '#fb923c',
      niche: { es: 'Catálogo y pedidos WA', en: 'Menu & WA orders' },
      desc: {
        es: 'Menú digital filtrable con carrito, cálculo de delivery y pedido formateado para WhatsApp.',
        en: 'Filterable digital menu with cart, delivery fee calculation and formatted WhatsApp order.'
      },
      tags: {
        es: ['Carrito', 'Delivery', 'Admin'],
        en: ['Cart', 'Delivery', 'Admin']
      },
      quickViews: []
    },
    {
      slug: 'stockpos-lite',
      title: 'StockPOS Lite',
      imgBase: 'stockpos',
      group: 'sales',
      accent: '#4338ca',
      accentDark: '#818cf8',
      niche: { es: 'Inventario y caja rápida', en: 'Inventory & quick POS' },
      desc: {
        es: 'Control de stock, alertas de reposición, punto de venta ágil y resumen diario de caja.',
        en: 'Stock control, low-inventory alerts, fast checkout counter and daily cash summary.'
      },
      tags: {
        es: ['POS', 'Stock', 'CSV'],
        en: ['POS', 'Stock', 'CSV']
      },
      quickViews: []
    },
    {
      slug: 'slotbook-wa',
      title: 'SlotBook WA',
      imgBase: 'slotbook',
      group: 'ops',
      accent: '#0369a1',
      accentDark: '#38bdf8',
      niche: { es: 'Turnos y reservas WA', en: 'Bookings & WA reminders' },
      desc: {
        es: 'Agenda de citas por servicio y horario con confirmación y recordatorios listos para copiar.',
        en: 'Appointment schedule by service and slot with ready-to-copy confirmation reminders.'
      },
      tags: {
        es: ['Agenda', 'Turnos', 'WA'],
        en: ['Calendar', 'Slots', 'WA']
      },
      quickViews: []
    },
    {
      slug: 'leadboard-crm',
      title: 'LeadBoard CRM',
      imgBase: 'leadboard',
      group: 'crm',
      accent: '#7c3aed',
      accentDark: '#a78bfa',
      niche: { es: 'Embudo comercial y métricas', en: 'Sales pipeline & KPIs' },
      desc: {
        es: 'Tablero de prospectos por etapas, seguimiento, notas y tablero visual de conversión.',
        en: 'Lead board by stage with follow-ups, notes and visual conversion analytics.'
      },
      tags: {
        es: ['Pipeline', 'KPIs', 'Plantillas'],
        en: ['Pipeline', 'KPIs', 'Templates']
      },
      quickViews: []
    },
    {
      slug: 'repairtrack-pro',
      title: 'RepairTrack Pro',
      imgBase: 'repairtrack',
      group: 'ops',
      accent: '#0f766e',
      accentDark: '#2dd4bf',
      niche: { es: 'Órdenes de taller y consulta', en: 'Repair tickets & tracker' },
      desc: {
        es: 'Flujo técnico de 6 estados, presupuesto, abonos, recibo imprimible y seguimiento por código.',
        en: '6-stage workshop workflow, quotes, partial payments, printable receipt and public lookup.'
      },
      tags: {
        es: ['6 Estados', 'Recibo', 'Consulta OT'],
        en: ['6 Stages', 'Receipt', 'OT Lookup']
      },
      quickViews: [
        { role: 'client', es: 'Consulta cliente', en: 'Client lookup' },
        { role: 'admin', es: 'Panel taller', en: 'Workshop panel' }
      ]
    }
  ];

  const CHROME_EN_MAP = {
    'Panel Taller': 'Workshop Panel',
    'Panel taller': 'Workshop Panel',
    'Vista Cliente': 'Client View',
    'Consulta cliente': 'Client Lookup',
    'Panel Admin': 'Admin Panel',
    'Vista Admin': 'Admin View',
    'Modo Cliente': 'Client Mode',
    'Modo Admin': 'Admin Mode',
    'Vista Pública': 'Public View',
    'Cambiar vista': 'Switch View',
    'Ver menú': 'View Menu',
    'Catálogo': 'Catalog',
    'Reiniciar': 'Reset',
    'Demos': 'Demos'
  };

  const CHROME_EN_LOWER = Object.fromEntries(
    Object.entries(CHROME_EN_MAP).map(([k, v]) => [k.toLowerCase(), v])
  );

  function deepClone(val) {
    if (val === undefined) return undefined;
    try {
      return typeof structuredClone === 'function'
        ? structuredClone(val)
        : JSON.parse(JSON.stringify(val));
    } catch { return val; }
  }

  function clear(node) {
    while (node && node.firstChild) node.removeChild(node.firstChild);
  }

  function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    let hasPendingValue = false;
    let pendingValue = '';

    if (attrs && typeof attrs === 'object') {
      Object.entries(attrs).forEach(([key, value]) => {
        if (value === undefined || value === null) return;
        if (value === false && !key.startsWith('aria-')) return;

        if (key === 'class') {
          node.className = String(value);
        } else if (key === 'dataset' && typeof value === 'object') {
          Object.entries(value).forEach(([dk, dv]) => {
            if (dv !== undefined && dv !== null) node.dataset[dk] = String(dv);
          });
        } else if (key === 'style' && typeof value === 'object') {
          Object.entries(value).forEach(([sk, sv]) => {
            if (sk.startsWith('--')) node.style.setProperty(sk, String(sv));
            else node.style[sk] = String(sv);
          });
        } else if (key.startsWith('on') && typeof value === 'function') {
          node.addEventListener(key.slice(2).toLowerCase(), value);
        } else if (key === 'value') {
          hasPendingValue = true;
          pendingValue = String(value);
        } else if (['checked', 'disabled', 'selected', 'hidden', 'required', 'readOnly', 'multiple'].includes(key)) {
          node[key] = Boolean(value);
        } else if ((key === 'href' || key === 'src') && /^\s*(javascript|vbscript|data):/i.test(String(value))) {
          return;
        } else {
          node.setAttribute(key, value === true ? '' : String(value));
        }
      });
    }

    children.flat(Infinity).forEach((child) => {
      if (child === null || child === undefined || child === false) return;
      node.appendChild(child instanceof Node ? child : document.createTextNode(String(child)));
    });

    if (hasPendingValue) node.value = pendingValue;
    return node;
  }

  function svg(viewBox, specs, opts = {}) {
    const node = document.createElementNS(SVG_NS, 'svg');
    node.setAttribute('viewBox', viewBox);
    node.setAttribute('width', String(opts.size || 20));
    node.setAttribute('height', String(opts.size || 20));
    node.setAttribute('fill', opts.fill || 'none');
    node.setAttribute('stroke', opts.stroke || 'currentColor');
    node.setAttribute('stroke-width', String(opts.strokeWidth || 2));
    node.setAttribute('stroke-linecap', 'round');
    node.setAttribute('stroke-linejoin', 'round');
    node.setAttribute('aria-hidden', 'true');
    if (opts.class) node.setAttribute('class', opts.class);
    specs.forEach(([tag, attrs]) => {
      const child = document.createElementNS(SVG_NS, tag);
      Object.entries(attrs || {}).forEach(([k, v]) => {
        if (v !== undefined && v !== null) child.setAttribute(k, String(v));
      });
      node.appendChild(child);
    });
    return node;
  }

  const ICONS = {
    back: (s) => svg('0 0 24 24', [['path', { d: 'M15 18l-6-6 6-6' }]], { size: s }),
    swap: (s) => svg('0 0 24 24', [['path', { d: 'M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4' }]], { size: s }),
    reset: (s) => svg('0 0 24 24', [['path', { d: 'M3 12a9 9 0 1 0 3-6.7L3 8' }], ['path', { d: 'M3 3v5h5' }]], { size: s }),
    close: (s) => svg('0 0 24 24', [['path', { d: 'M18 6L6 18M6 6l12 12' }]], { size: s }),
    search: (s) => svg('0 0 24 24', [['circle', { cx: 11, cy: 11, r: 7 }], ['path', { d: 'M20 20l-3.5-3.5' }]], { size: s }),
    plus: (s) => svg('0 0 24 24', [['path', { d: 'M12 5v14M5 12h14' }]], { size: s }),
    minus: (s) => svg('0 0 24 24', [['path', { d: 'M5 12h14' }]], { size: s }),
    trash: (s) => svg('0 0 24 24', [['path', { d: 'M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14' }]], { size: s }),
    edit: (s) => svg('0 0 24 24', [['path', { d: 'M12 20h9' }], ['path', { d: 'M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z' }]], { size: s }),
    copy: (s) => svg('0 0 24 24', [['rect', { x: 9, y: 9, width: 11, height: 11, rx: 2 }], ['path', { d: 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' }]], { size: s }),
    check: (s) => svg('0 0 24 24', [['path', { d: 'M20 6L9 17l-5-5' }]], { size: s }),
    qr: (s) => svg('0 0 24 24', [
      ['rect', { x: 3, y: 3, width: 7, height: 7, rx: 1 }],
      ['rect', { x: 14, y: 3, width: 7, height: 7, rx: 1 }],
      ['rect', { x: 3, y: 14, width: 7, height: 7, rx: 1 }],
      ['path', { d: 'M14 14h3v3h-3zM18 18h3v3h-3zM21 14h-1M14 21h2' }]
    ], { size: s }),
    print: (s) => svg('0 0 24 24', [
      ['path', { d: 'M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2' }],
      ['rect', { x: 6, y: 14, width: 12, height: 7, rx: 1 }]
    ], { size: s }),
    cart: (s) => svg('0 0 24 24', [
      ['circle', { cx: 9, cy: 20, r: 1.5 }],
      ['circle', { cx: 18, cy: 20, r: 1.5 }],
      ['path', { d: 'M3 4h2l2.4 11h11.2l2-8H6.2' }]
    ], { size: s }),
    clock: (s) => svg('0 0 24 24', [['circle', { cx: 12, cy: 12, r: 9 }], ['path', { d: 'M12 7v5l3 2' }]], { size: s }),
    mapPin: (s) => svg('0 0 24 24', [['path', { d: 'M21 10c0 7-9 12-9 12s-9-5-9-12a9 9 0 0 1 18 0z' }], ['circle', { cx: 12, cy: 10, r: 3 }]], { size: s }),
    wa: (s) => svg('0 0 24 24', [
      ['path', { d: 'M21 11.5a8.4 8.4 0 0 1-12.5 7.3L3 20l1.3-5.2A8.5 8.5 0 1 1 21 11.5z' }],
      ['path', { d: 'M9 9.5c.3 1.7 2.2 4 4.5 4.8l1.2-1.1 1.8.8c-.2 1-1 1.7-2 1.8-3 .2-6.5-3.2-6.9-6.2-.1-.9.5-1.8 1.4-2.1l.9 1.7z' }]
    ], { size: s }),
    utensils: (s) => svg('0 0 24 24', [['path', { d: 'M4 3v7a3 3 0 0 0 6 0V3M7 3v18M17 3c-2.5 2-2.5 7 0 9v9M17 3v18' }]], { size: s }),
    bag: (s) => svg('0 0 24 24', [['path', { d: 'M6 8h12l1 12H5L6 8z' }], ['path', { d: 'M9 8V6a3 3 0 0 1 6 0v2' }]], { size: s }),
    settings: (s) => svg('0 0 24 24', [
      ['circle', { cx: 12, cy: 12, r: 3 }],
      ['path', { d: 'M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1' }]
    ], { size: s }),
    list: (s) => svg('0 0 24 24', [['path', { d: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01' }]], { size: s }),
    box: (s) => svg('0 0 24 24', [['path', { d: 'M21 8l-9-5-9 5v8l9 5 9-5V8z' }], ['path', { d: 'M3.3 7.5L12 12l8.7-4.5M12 12v9' }]], { size: s }),
    alert: (s) => svg('0 0 24 24', [['path', { d: 'M12 9v4M12 17h.01' }], ['path', { d: 'M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z' }]], { size: s }),
    sun: (s) => svg('0 0 24 24', [['circle', { cx: 12, cy: 12, r: 4 }], ['path', { d: 'M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4' }]], { size: s }),
    moon: (s) => svg('0 0 24 24', [['path', { d: 'M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z' }]], { size: s }),
    download: (s) => svg('0 0 24 24', [['path', { d: 'M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2' }]], { size: s }),
    calendar: (s) => svg('0 0 24 24', [['rect', { x: 3, y: 4, width: 18, height: 18, rx: 2 }], ['path', { d: 'M16 2v4M8 2v4M3 10h18' }]], { size: s }),
    globe: (s) => svg('0 0 24 24', [
      ['circle', { cx: 12, cy: 12, r: 9 }],
      ['path', { d: 'M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18' }]
    ], { size: s }),
    chevronDown: (s) => svg('0 0 24 24', [['path', { d: 'M6 9l6 6 6-6' }]], { size: s }),
    grid: (s) => svg('0 0 24 24', [
      ['rect', { x: 3, y: 3, width: 8, height: 8, rx: 1 }],
      ['rect', { x: 13, y: 3, width: 8, height: 8, rx: 1 }],
      ['rect', { x: 3, y: 13, width: 8, height: 8, rx: 1 }],
      ['rect', { x: 13, y: 13, width: 8, height: 8, rx: 1 }]
    ], { size: s })
  };

  // tema compartido
  function getTheme() {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
    } catch { return 'light'; }
  }
  function syncSwitcherDots(theme) {
    const dark = theme === 'dark';
    document.querySelectorAll('.hub-switcher-item').forEach((item) => {
      const c = dark ? item.dataset.accentDark : item.dataset.accentLight;
      if (c) item.style.setProperty('--sw-accent', c);
    });
  }
  function applyTheme(theme) {
    const next = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    syncSwitcherDots(next);
    return next;
  }
  function toggleTheme() {
    const next = getTheme() === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(THEME_KEY, next); } catch { /* noop */ }
    return applyTheme(next);
  }

  // idioma compartido
  function getLang() {
    const q = getParam('lang', '');
    if (q === 'en' || q === 'es') return q;
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === 'en' || saved === 'es') return saved;
    } catch { /* noop */ }
    const nav = (navigator.language || '').toLowerCase();
    return nav.startsWith('en') ? 'en' : 'es';
  }
  function applyLang(lang) {
    const next = lang === 'en' ? 'en' : 'es';
    document.documentElement.lang = next;
    return next;
  }
  function setLang(lang) {
    const next = lang === 'en' ? 'en' : 'es';
    try { localStorage.setItem(LANG_KEY, next); } catch { /* noop */ }
    applyLang(next);
    setQueryParams({ lang: next });
    window.dispatchEvent(new CustomEvent('hub:langchange', { detail: { lang: next } }));
    return next;
  }
  function toggleLang() {
    return setLang(getLang() === 'en' ? 'es' : 'en');
  }
  function t(es, en) {
    return getLang() === 'en' ? en : es;
  }
  function trChrome(text) {
    if (getLang() !== 'en' || !text) return text;
    const clean = String(text).trim();
    return CHROME_EN_MAP[clean] || CHROME_EN_LOWER[clean.toLowerCase()] || text;
  }
  function getDemoCatalog() {
    return deepClone(DEMO_CATALOG);
  }
  function getCurrentDemoSlug() {
    const m = window.location.pathname.match(/\/demos\/([^/]+)(?:\/|$)/);
    return m ? decodeURIComponent(m[1]) : '';
  }
  function buildDemoUrl(path, lang = getLang(), extra = {}) {
    const [base, existingQs = ''] = String(path || '').split('?');
    const params = new URLSearchParams(existingQs);
    Object.entries(extra).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') params.set(k, String(v));
    });
    params.set('lang', lang === 'en' ? 'en' : 'es');
    const qs = params.toString();
    return qs ? `${base}?${qs}` : base;
  }
  function closeAllSwitchers() {
    document.querySelectorAll('.hub-switcher.is-open').forEach((wrap) => {
      wrap.classList.remove('is-open');
      const btn = wrap.querySelector('.hub-switcher-btn');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    });
  }
  function bindSwitcherGlobals() {
    if (switcherBound) return;
    switcherBound = true;
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.hub-switcher')) closeAllSwitchers();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAllSwitchers();
    });
  }

  applyTheme(getTheme());
  applyLang(getLang());
  window.addEventListener('storage', (e) => {
    if (e.key === THEME_KEY) applyTheme(getTheme());
    if (e.key === LANG_KEY) {
      const next = (e.newValue === 'en' || e.newValue === 'es')
        ? applyLang(e.newValue)
        : applyLang(getLang());
      setQueryParams({ lang: next });
      window.dispatchEvent(new CustomEvent('hub:langchange', { detail: { lang: next } }));
    }
  });

  // storage
  function StorageDB(prefix) {
    const full = (k) => `${prefix}${k}`;

    function get(key, fallback, validator) {
      try {
        const raw = localStorage.getItem(full(key));
        if (raw === null) {
          if (fallback !== undefined) {
            const copy = deepClone(fallback);
            set(key, copy);
            return copy;
          }
          return null;
        }
        const parsed = JSON.parse(raw);
        if (typeof validator === 'function' && !validator(parsed)) {
          const copy = deepClone(fallback);
          set(key, copy);
          return copy;
        }
        return parsed;
      } catch {
        const copy = deepClone(fallback);
        try {
          if (fallback !== undefined) localStorage.setItem(full(key), JSON.stringify(copy));
        } catch { /* sin cuota */ }
        return copy;
      }
    }

    function set(key, value) {
      try {
        localStorage.setItem(full(key), JSON.stringify(value));
        return true;
      } catch {
        showToast(t(
          'No se pudo guardar en tu navegador (espacio lleno o modo privado).',
          'Could not save in browser storage (quota full or private mode).'
        ), 'warning');
        return false;
      }
    }

    function remove(key) {
      try { localStorage.removeItem(full(key)); } catch { /* noop */ }
    }

    function reset(seedMap) {
      Object.entries(seedMap).forEach(([k, v]) => set(k, deepClone(v)));
    }

    return { get, set, remove, reset, prefix };
  }

  // utilidades numericas
  function round2(n) {
    const num = Number(n);
    return Number.isFinite(num) ? Math.round((num + Number.EPSILON) * 100) / 100 : 0;
  }
  function clampNonNeg(n) {
    const v = round2(n);
    return v < 0 ? 0 : v;
  }
  function formatCurrency(amount, symbol = '$') {
    const safe = round2(amount);
    const abs = Math.abs(safe).toFixed(2);
    return safe < 0 ? `-${symbol}${abs}` : `${symbol}${abs}`;
  }
  function formatDate(isoStr) {
    try {
      const d = new Date(isoStr);
      if (Number.isNaN(d.getTime())) return '—';
      return new Intl.DateTimeFormat(getLang() === 'en' ? 'en' : 'es', {
        day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
      }).format(d);
    } catch { return String(isoStr || '—'); }
  }
  function todayISO() {
    const d = new Date();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${m}-${day}`;
  }
  function addDaysISO(days, baseISO) {
    const [y, m, d] = (baseISO || todayISO()).split('-').map(Number);
    const dt = new Date(y, m - 1, d + days);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  }
  function formatShortDate(isoDate) {
    try {
      const [y, m, d] = String(isoDate).split('-').map(Number);
      return new Intl.DateTimeFormat(getLang() === 'en' ? 'en' : 'es', {
        weekday: 'short', day: '2-digit', month: 'short'
      }).format(new Date(y, m - 1, d));
    } catch { return String(isoDate || '—'); }
  }
  function interpolateTemplate(tpl, vars = {}) {
    return String(tpl || '').replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : ''));
  }
  function csvCell(val) {
    let s = val === null || val === undefined ? '' : String(val);
    if (typeof val !== 'number' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    if (/[;"\n\r]/.test(s)) s = `"${s.replace(/"/g, '""')}"`;
    return s;
  }
  function exportCSV(filename, headers, rows) {
    const lines = [headers.map(csvCell).join(';'), ...rows.map((r) => r.map(csvCell).join(';'))];
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = el('a', { href: url, download: filename });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function debounce(fn, wait = 160) {
    let tmr = null;
    return function (...args) {
      clearTimeout(tmr);
      tmr = setTimeout(() => fn.apply(this, args), wait);
    };
  }
  function sanitizeDigits(val) {
    return String(val || '').replace(/\D+/g, '').slice(0, 15);
  }

  // validacion
  function clearFieldError(inputEl) {
    if (!inputEl) return;
    inputEl.classList.remove('is-invalid');
    inputEl.removeAttribute('aria-invalid');
    const field = inputEl.closest('.field');
    const old = field && field.querySelector('.field-error');
    if (old) old.remove();
  }
  function setFieldError(inputEl, message) {
    if (!inputEl) return;
    clearFieldError(inputEl);
    inputEl.classList.add('is-invalid');
    inputEl.setAttribute('aria-invalid', 'true');
    const field = inputEl.closest('.field');
    if (field) field.appendChild(el('span', { class: 'field-error', role: 'alert' }, message));
  }
  function clearFormErrors(rootEl) {
    if (!rootEl) return;
    rootEl.querySelectorAll('.is-invalid').forEach((n) => {
      n.classList.remove('is-invalid');
      n.removeAttribute('aria-invalid');
    });
    rootEl.querySelectorAll('.field-error').forEach((n) => n.remove());
  }
  // sanitiza subdominios
  function slugify(text) {
    return String(text || '')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '').slice(0, 36) || 'mi-negocio';
  }

  // URLSearch
  function getParam(name, fallback = '') {
    try {
      const p = new URLSearchParams(window.location.search);
      return p.has(name) ? p.get(name) : fallback;
    } catch { return fallback; }
  }
  function getRole(defaultRole = 'client', allowed = ['client', 'admin']) {
    const r = getParam('role', defaultRole);
    return allowed.includes(r) ? r : defaultRole;
  }
  function getMode(defaultMode = null, allowed = ['food', 'retail']) {
    const m = getParam('mode', '');
    return allowed.includes(m) ? m : defaultMode;
  }
  function setQueryParams(paramsObj) {
    try {
      const url = new URL(window.location.href);
      Object.entries(paramsObj).forEach(([k, v]) => {
        if (v === null || v === undefined || v === '') url.searchParams.delete(k);
        else url.searchParams.set(k, String(v));
      });
      window.history.replaceState({}, '', url.toString());
    } catch { /* file:// restringe replaceState en algunos navegadores */ }
  }

  // toast
  function showToast(message, type = 'info', duration = 2800) {
    if (!toastContainer) {
      toastContainer = el('div', { class: 'toast-stack', role: 'status', 'aria-live': 'polite' });
      document.body.appendChild(toastContainer);
    }
    const toast = el('div', { class: `toast toast-${type}` }, String(message));
    toastContainer.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('is-visible'));
    setTimeout(() => {
      toast.classList.remove('is-visible');
      setTimeout(() => toast.remove(), 240);
    }, duration);
  }

  async function copyText(text) {
    const str = String(text || '');
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(str); return true; } catch { /* fallback */ }
    }
    try {
      const ta = el('textarea', {
        value: str, 'aria-hidden': 'true',
        style: { position: 'fixed', left: '-9999px', top: '0', opacity: '0' }
      });
      document.body.appendChild(ta);
      ta.focus(); ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return Boolean(ok);
    } catch { return false; }
  }

  // impresion aislada
  function printNode(sourceNode, modeClass = 'print-card') {
    let root = document.getElementById('print-root');
    if (!root) {
      root = el('div', { id: 'print-root' });
      document.body.appendChild(root);
    }
    clear(root);
    const clone = sourceNode.cloneNode(true);
    clone.classList.add('print-sheet');
    if (modeClass) clone.classList.add(modeClass);
    root.appendChild(clone);
    document.body.classList.add('is-printing');

    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      document.body.classList.remove('is-printing');
      clear(root);
    };
    window.addEventListener('afterprint', cleanup, { once: true });
    window.print();
    setTimeout(cleanup, 1500);
  }

  // modale
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && overlayStack.length > 0) {
      ev.preventDefault();
      overlayStack[overlayStack.length - 1].close();
    }
  });

  function openPanel({ kind = 'modal', title = '', content = null, footer = null, size = 'md', onClose = null }) {
    closeAllSwitchers();
    let closed = false;
    const isDrawer = kind === 'drawer';
    const prevFocus = document.activeElement;

    const closeBtn = el('button', {
      type: 'button', class: 'btn btn-ghost btn-icon',
      'aria-label': t('Cerrar', 'Close'),
      onClick: () => close()
    }, ICONS.close(20));

    const panel = el('div', {
      class: isDrawer ? 'drawer' : `modal ${size === 'lg' ? 'modal-lg' : ''}`,
      role: 'dialog', 'aria-modal': 'true'
    },
      el('div', { class: 'modal-header' }, el('h2', { class: 'modal-title' }, title), closeBtn),
      el('div', { class: 'modal-body' }, content),
      footer ? el('div', { class: 'modal-footer' }, footer) : null
    );

    const overlay = el('div', {
      class: `overlay ${isDrawer ? 'is-drawer' : ''}`,
      onClick: (e) => { if (e.target === overlay) close(); }
    }, panel);

    function close() {
      if (closed) return;
      closed = true;
      const idx = overlayStack.indexOf(api);
      if (idx !== -1) overlayStack.splice(idx, 1);
      overlay.classList.remove('is-open');
      if (overlayStack.length === 0) document.body.style.overflow = '';
      setTimeout(() => {
        overlay.remove();
        if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus({ preventScroll: true });
        if (typeof onClose === 'function') onClose();
      }, 220);
    }

    const api = { close, overlay, panel };
    overlayStack.push(api);
    document.body.style.overflow = 'hidden';
    document.body.appendChild(overlay);
    requestAnimationFrame(() => overlay.classList.add('is-open'));
    setTimeout(() => closeBtn.focus({ preventScroll: true }), 40);
    return api;
  }

  const openModal = (opts) => openPanel({ ...opts, kind: 'modal' });
  const openDrawer = (opts) => openPanel({ ...opts, kind: 'drawer' });

  function confirmDialog({ title, message = '', confirmText, cancelText, danger = false }) {
    const resolvedTitle = title || t('Confirmar acción', 'Confirm action');
    const resolvedConfirm = confirmText || t('Confirmar', 'Confirm');
    const resolvedCancel = cancelText || t('Cancelar', 'Cancel');
    return new Promise((resolve) => {
      let decided = false;
      let handle = null;
      const finish = (val) => {
        if (decided) return;
        decided = true;
        if (handle) handle.close();
        resolve(val);
      };
      handle = openModal({
        title: resolvedTitle,
        content: el('p', { style: { margin: '0', color: 'var(--text-muted)' } }, message),
        footer: [
          el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => finish(false) }, resolvedCancel),
          el('button', { type: 'button', class: `btn ${danger ? 'btn-danger' : 'btn-primary'}`, onClick: () => finish(true) }, resolvedConfirm)
        ],
        onClose: () => { if (!decided) { decided = true; resolve(false); } }
      });
    });
  }

  function openWhatsAppModal({ title, message = '', subtitle = '', initialPhone = '' }) {
    let handle = null;
    const destPreview = el('div', { class: 'field-hint' });
    const phoneInput = el('input', {
      type: 'tel', inputMode: 'tel', class: 'input', id: 'wa-demo-phone',
      placeholder: t('Código país + dígitos de prueba', 'Country code + sample digits'),
      value: sanitizeDigits(initialPhone),
      onInput: () => updateDest()
    });

    function updateDest() {
      const clean = sanitizeDigits(phoneInput.value);
      phoneInput.value = clean;
      destPreview.textContent = clean
        ? t(
            `Solo números · Destino simulado: +${clean} (no se envía ningún mensaje real)`,
            `Digits only · Simulated target: +${clean} (no real message is sent)`
          )
        : t(
            'Opcional: código de país + número sin "+" ni espacios.',
            'Optional: country code + number without "+" or spaces.'
          );
    }
    updateDest();

    const nowLabel = new Intl.DateTimeFormat(getLang() === 'en' ? 'en' : 'es', {
      hour: '2-digit', minute: '2-digit'
    }).format(new Date());

    const content = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } },
      subtitle ? el('div', { style: { fontSize: '0.88rem', color: 'var(--text-muted)' } }, subtitle) : null,
      el('div', { class: 'wa-chat-box' },
        el('div', { class: 'wa-bubble' }, message),
        el('div', { class: 'wa-meta' }, `${nowLabel} ✓✓`)
      ),
      el('div', { class: 'field' },
        el('label', { for: 'wa-demo-phone' }, t('Probar con un número ficticio (opcional)', 'Try a sample number (optional)')),
        phoneInput, destPreview
      ),
      el('div', { class: 'wa-notice' }, t(
        'Así se verá el mensaje real en WhatsApp. Aquí es solo una simulación segura: no enviamos mensajes automáticos.',
        'Preview of the formatted WhatsApp message. Safe local simulation: no messages are sent.'
      ))
    );

    const copyBtn = el('button', {
      type: 'button', class: 'btn btn-wa',
      onClick: async () => {
        const ok = await copyText(message);
        showToast(
          ok ? t('Texto copiado. Ya puedes pegarlo en cualquier chat.', 'Copied. Ready to paste into any chat.')
             : t('No se pudo copiar automáticamente.', 'Could not copy automatically.'),
          ok ? 'success' : 'warning'
        );
      }
    }, ICONS.copy(17), t('Copiar texto', 'Copy text'));

    handle = openModal({
      title: title || t('Vista previa de WhatsApp', 'WhatsApp preview'),
      content,
      footer: [
        el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => handle && handle.close() }, t('Cerrar', 'Close')),
        copyBtn
      ]
    });
    return handle;
  }

  function renderDemoTopbar(mountEl, opts = {}) {
    const {
      title, roleBadge = '', roleBadgeClass = 'badge-info', roleToggleLabel = 'Cambiar vista',
      roleToggleBadge = 0, roleToggleClass = 'btn-secondary',
      hubLabel = 'Demos', hubHref = '../../index.html', onToggleRole, onReset, onLangChange, extraActions = []
    } = opts;

    bindSwitcherGlobals();
    clear(mountEl);
    mountEl.className = 'demo-topbar no-print';

    const lang = getLang();
    const currentSlug = getCurrentDemoSlug();
    const otherDemos = DEMO_CATALOG.filter((d) => d.slug !== currentSlug);

    // Boton
    const switcherWrap = el('div', { class: 'hub-switcher' });
    const switcherBtn = el('button', {
      type: 'button', class: 'btn btn-ghost btn-sm hub-switcher-btn',
      'aria-haspopup': 'menu', 'aria-expanded': 'false',
      title: t('Cambiar de demo', 'Switch demo'),
      onClick: (e) => {
        e.stopPropagation();
        const willOpen = !switcherWrap.classList.contains('is-open');
        closeAllSwitchers();
        switcherWrap.classList.toggle('is-open', willOpen);
        switcherBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      }
    }, ICONS.grid(15), trChrome(hubLabel), ICONS.chevronDown(14));

    const switcherMenu = el('div', { class: 'hub-switcher-menu', role: 'menu' },
      el('div', { class: 'hub-switcher-head' }, t('Otras demos de la suite', 'Other suite demos')),
      ...otherDemos.map((d) => el('a', {
        href: buildDemoUrl(`../${d.slug}/index.html`, lang),
        class: 'hub-switcher-item', role: 'menuitem',
        dataset: { accentLight: d.accent, accentDark: d.accentDark },
        style: { '--sw-accent': getTheme() === 'dark' ? d.accentDark : d.accent }
      },
        el('span', { class: 'hub-switcher-dot', 'aria-hidden': 'true' }),
        el('span', { class: 'hub-switcher-meta' },
          el('strong', {}, d.title),
          el('span', {}, d.niche[lang])
        )
      )),
      el('a', {
        href: buildDemoUrl(hubHref, lang),
        class: 'hub-switcher-all', role: 'menuitem'
      }, ICONS.back(14), t('Ver catálogo completo (5)', 'View full catalog (5)'))
    );
    switcherWrap.append(switcherBtn, switcherMenu);

    const langBtn = el('button', {
      type: 'button', class: 'btn btn-ghost btn-sm lang-toggle-btn',
      title: t('Switch interface language to English', 'Cambiar idioma a Español'),
      'aria-label': t('Cambiar idioma a inglés', 'Switch language to Spanish'),
      onClick: () => {
        const next = toggleLang();
        if (typeof onLangChange === 'function') onLangChange(next);
        else renderDemoTopbar(mountEl, opts);
      }
    }, ICONS.globe(15), lang.toUpperCase());

    const syncThemeBtn = (btn) => {
      const dark = getTheme() === 'dark';
      clear(btn);
      btn.appendChild(dark ? ICONS.sun(18) : ICONS.moon(18));
      const label = dark ? t('Cambiar a tema claro', 'Switch to light theme') : t('Cambiar a tema oscuro', 'Switch to dark theme');
      btn.setAttribute('aria-label', label);
      btn.title = label;
    };

    const themeBtn = el('button', {
      type: 'button', class: 'btn btn-ghost btn-icon',
      onClick: () => {
        toggleTheme();
        syncThemeBtn(themeBtn);
      }
    });
    syncThemeBtn(themeBtn);

    mountEl.appendChild(el('div', { class: 'container demo-topbar-inner' },
      el('div', { class: 'topbar-brand' },
        switcherWrap,
        el('span', { class: 'topbar-title' }, title),
        roleBadge ? el('span', { class: `badge ${roleBadgeClass}` }, trChrome(roleBadge)) : null
      ),
      el('div', { class: 'topbar-actions' },
        ...extraActions,
        langBtn,
        themeBtn,
        onToggleRole ? el('button', {
          type: 'button',
          class: `btn ${roleToggleClass} btn-sm ${roleToggleBadge > 0 ? 'btn-pulse-ring' : ''}`,
          onClick: onToggleRole
        },
          ICONS.swap(16), trChrome(roleToggleLabel),
          roleToggleBadge > 0 ? el('span', { class: 'role-pill-count', 'aria-label': `${roleToggleBadge}` }, String(roleToggleBadge)) : null
        ) : null,
        onReset ? el('button', {
          type: 'button', class: 'btn btn-ghost btn-sm', onClick: onReset,
          title: t('Volver a los datos de fábrica', 'Restore factory demo data'),
          'aria-label': t('Reiniciar datos', 'Reset data')
        }, ICONS.reset(16), el('span', { class: 'hide-xs' }, t('Reiniciar', 'Reset'))) : null
      )
    ));
  }

  window.Shared = {
    StorageDB, el, clear, svg, ICONS,
    getTheme, applyTheme, toggleTheme,
    getLang, applyLang, setLang, toggleLang, t,
    getDemoCatalog, getCurrentDemoSlug, buildDemoUrl,
    round2, clampNonNeg, formatCurrency, formatDate, todayISO, addDaysISO, formatShortDate,
    interpolateTemplate, exportCSV, debounce, sanitizeDigits,
    clearFieldError, setFieldError, clearFormErrors, slugify,
    getParam, getRole, getMode, setQueryParams,
    showToast, copyText, printNode,
    openModal, openDrawer, confirmDialog, openWhatsAppModal, renderDemoTopbar
  };
})();
