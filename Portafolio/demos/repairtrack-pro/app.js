(function () {
  'use strict';

  const S = window.Shared;
  const { el, clear, svg, ICONS, round2 } = S;

  const DB = S.StorageDB('rt_v1_');
  const MONTHS_SHORT = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const CURRENCIES = [
    { symbol: '$', label: '$ (USD)' },
    { symbol: '€', label: '€ (EUR)' },
    { symbol: 'Bs.', label: 'Bs. (VES)' },
    { symbol: 'MX$', label: 'MX$ (MXN)' },
    { symbol: 'COP $', label: 'COP $ (COP)' },
    { symbol: 'S/', label: 'S/ (PEN)' },
    { symbol: 'RD$', label: 'RD$ (DOP)' }
  ];
  const CATEGORIES = ['Celulares', 'PC / Laptop', 'Electrónica'];
  const ACCESSORIES = ['Cargador', 'Funda / Estuche', 'SIM / SD', 'Caja original', 'Sin accesorios'];
  const PAY_METHODS = ['Pago móvil', 'Efectivo', 'Transferencia', 'Zelle', 'Tarjeta'];
  const DEFAULT_TECHS = ['Olexi C.', 'Kevin G.', 'Sofía M.'];
  const TEMPLATE_VARS = ['{cliente}', '{orden}', '{equipo}', '{estado}', '{total}', '{saldo}', '{taller}', '{garantia}'];

  const STATUS_ORDER = ['received', 'diagnosing', 'waiting_part', 'repairing', 'ready', 'delivered'];
  const STATUSES = {
    received: {
      id: 'received', label: 'Recibido', short: 'Recibido',
      color: 'var(--rt-st-received)', hex: '#64748b', defaultTplId: 'tpl-1',
      desc: 'Equipo ingresado y en cola de revisión técnica.'
    },
    diagnosing: {
      id: 'diagnosing', label: 'En diagnóstico', short: 'Diagnóstico',
      color: 'var(--rt-st-diagnosing)', hex: '#0284c7', defaultTplId: 'tpl-2',
      desc: 'Realizando pruebas eléctricas y funcionales.'
    },
    waiting_part: {
      id: 'waiting_part', label: 'Esperando repuesto', short: 'Repuesto',
      color: 'var(--rt-st-waiting)', hex: '#d97706', defaultTplId: 'tpl-2',
      desc: 'Pendiente de pieza de reemplazo o aprobación.'
    },
    repairing: {
      id: 'repairing', label: 'En reparación', short: 'Reparación',
      color: 'var(--rt-st-repairing)', hex: '#7c3aed', defaultTplId: 'tpl-2',
      desc: 'Trabajo técnico y control de calidad en proceso.'
    },
    ready: {
      id: 'ready', label: 'Listo para entrega', short: 'Listo',
      color: 'var(--rt-st-ready)', hex: '#0f766e', defaultTplId: 'tpl-3',
      desc: 'Probado y listo para retirar en mostrador.'
    },
    delivered: {
      id: 'delivered', label: 'Entregado', short: 'Entregado',
      color: 'var(--rt-st-delivered)', hex: '#15803d', defaultTplId: 'tpl-4',
      desc: 'Orden cerrada y entregada con garantía.'
    }
  };

  const PRIORITIES = {
    high: { id: 'high', label: 'Urgente' },
    medium: { id: 'medium', label: 'Normal' },
    low: { id: 'low', label: 'Baja' }
  };

  const RT_ICONS = {
    phone: (s = 17) => svg('0 0 24 24', [
      ['rect', { x: 6, y: 2, width: 12, height: 20, rx: 2 }],
      ['path', { d: 'M12 18h.01' }]
    ], { size: s }),
    laptop: (s = 17) => svg('0 0 24 24', [
      ['rect', { x: 3, y: 4, width: 18, height: 12, rx: 2 }],
      ['path', { d: 'M2 20h20' }]
    ], { size: s }),
    chip: (s = 17) => svg('0 0 24 24', [
      ['rect', { x: 7, y: 7, width: 10, height: 10, rx: 1 }],
      ['path', { d: 'M9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4' }]
    ], { size: s }),
    wrench: (s = 15) => svg('0 0 24 24', [
      ['path', { d: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2-2 2.5-2.5z' }]
    ], { size: s }),
    list: (s = 15) => svg('0 0 24 24', [['path', { d: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01' }]], { size: s }),
    grid: (s = 15) => svg('0 0 24 24', [
      ['rect', { x: 3, y: 3, width: 8, height: 8, rx: 1 }],
      ['rect', { x: 13, y: 3, width: 8, height: 8, rx: 1 }],
      ['rect', { x: 3, y: 13, width: 8, height: 8, rx: 1 }],
      ['rect', { x: 13, y: 13, width: 8, height: 8, rx: 1 }]
    ], { size: s }),
    chart: (s = 15) => svg('0 0 24 24', [
      ['path', { d: 'M4 20h16' }],
      ['rect', { x: 6, y: 12, width: 3, height: 8, rx: 0.5 }],
      ['rect', { x: 11, y: 7, width: 3, height: 13, rx: 0.5 }],
      ['rect', { x: 16, y: 10, width: 3, height: 10, rx: 0.5 }]
    ], { size: s }),
    search: (s = 15) => svg('0 0 24 24', [['circle', { cx: 11, cy: 11, r: 7 }], ['path', { d: 'M20 20l-3.5-3.5' }]], { size: s }),
    msg: (s = 15) => svg('0 0 24 24', [['path', { d: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' }]], { size: s }),
    arrowLeft: (s = 14) => svg('0 0 24 24', [['path', { d: 'M15 18l-6-6 6-6' }]], { size: s }),
    arrowRight: (s = 14) => svg('0 0 24 24', [['path', { d: 'M9 18l6-6-6-6' }]], { size: s }),
    clock: (s = 12) => svg('0 0 24 24', [['circle', { cx: 12, cy: 12, r: 9 }], ['path', { d: 'M12 7v5l3 2' }]], { size: s }),
    shield: (s = 13) => svg('0 0 24 24', [['path', { d: 'M12 2l8 4v6c0 5-3.4 8.7-8 10-4.6-1.3-8-5-8-10V6l8-4z' }]], { size: s }),
    upload: (s = 14) => svg('0 0 24 24', [['path', { d: 'M12 16V4M7 9l5-5 5 5M4 20h16' }]], { size: s })
  };

  function catIcon(category, size = 17) {
    if (category === 'Celulares') return RT_ICONS.phone(size);
    if (category === 'PC / Laptop') return RT_ICONS.laptop(size);
    return RT_ICONS.chip(size);
  }
  function initials(str) {
    return String(str || 'RT').trim().split(/\s+/).slice(0, 2).map((w) => w[0] || '').join('').toUpperCase();
  }
  function parseISODateLocal(dateStr) {
    const [y, m, d] = String(dateStr || '').split('-').map(Number);
    return (!y || !m || !d) ? null : new Date(y, m - 1, d);
  }
  function formatShortDate(dateStr) {
    const d = parseISODateLocal(dateStr);
    return d ? `${String(d.getDate()).padStart(2, '0')} ${MONTHS_SHORT[d.getMonth()]}` : 'Por definir';
  }
  function formatLogTime(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return `${String(d.getDate()).padStart(2, '0')} ${MONTHS_SHORT[d.getMonth()]} · ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }
  function maskPhone(phone) {
    const raw = String(phone || '').trim();
    const digits = raw.replace(/\D/g, '');
    if (digits.length < 7) return '***';
    return `${digits.slice(0, 4)}-***${digits.slice(-4)}`;
  }
  function numNonNeg(v) {
    const n = parseFloat(v);
    return Number.isFinite(n) && n >= 0 ? round2(n) : 0;
  }
  function csvSafe(v) {
    const s = String(v ?? '');
    return /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  }
  function makeSelect(options, selectedValue, attrs = {}) {
    const node = el('select', { class: 'select', ...attrs }, ...options.map((o) => el('option', { value: o.value }, o.label)));
    node.value = String(selectedValue ?? '');
    return node;
  }
  function makeCheckbox(checked, attrs = {}) {
    const cb = el('input', { type: 'checkbox', ...attrs });
    cb.checked = Boolean(checked);
    return cb;
  }
  function calcBudget(order) {
    const items = Array.isArray(order.budgetItems) ? order.budgetItems : [];
    const payments = Array.isArray(order.payments) ? order.payments : [];
    const subtotal = round2(items.reduce((s, i) => s + (Math.max(1, Number(i.qty) || 1) * numNonNeg(i.price)), 0));
    const discPct = Math.min(90, Math.max(0, Number(order.discountPct) || 0));
    const discAmt = round2(subtotal * discPct / 100);
    const total = round2(Math.max(0, subtotal - discAmt));
    const paid = round2(payments.reduce((s, p) => s + numNonNeg(p.amount), 0));
    const balance = round2(Math.max(0, total - paid));
    const credit = round2(Math.max(0, paid - total));
    return { subtotal, discPct, discAmt, total, paid, balance, credit };
  }

  function buildDefaultTemplates() {
    return [
      {
        id: 'tpl-1', stageHint: 'received', name: '1. Ingreso recibido',
        body: 'Hola {cliente}, registramos tu *{equipo}* en {taller} con el folio *{orden}*. Estado actual: {estado}. Puedes consultar el avance en cualquier momento con tu código.'
      },
      {
        id: 'tpl-2', stageHint: 'waiting_part', name: '2. Diagnóstico / Presupuesto',
        body: 'Hola {cliente}, actualización de tu orden *{orden}* ({equipo}) en {taller}. Estado: *{estado}*. Presupuesto estimado: *{total}* (saldo actual: {saldo}). Avísanos para continuar.'
      },
      {
        id: 'tpl-3', stageHint: 'ready', name: '3. Equipo listo para retiro',
        body: '¡Buenas noticias, {cliente}! Tu *{equipo}* ({orden}) ya está *Listo para entrega* en {taller}. Saldo pendiente al retirar: *{saldo}*. Presenta tu folio al acudir.'
      },
      {
        id: 'tpl-4', stageHint: 'delivered', name: '4. Entregado / Garantía',
        body: 'Gracias por confiar en {taller}, {cliente}. Confirmamos la entrega de tu *{equipo}* ({orden}) por un total de *{total}*. Cuenta con *{garantia}* sobre la reparación realizada.'
      }
    ];
  }

  function buildSeedData() {
    const today = S.todayISO();
    const yesterday = S.addDaysISO(-1);
    const twoDaysAgo = S.addDaysISO(-2);
    const threeDaysAgo = S.addDaysISO(-3);
    const fourDaysAgo = S.addDaysISO(-4);
    const inTwoDays = S.addDaysISO(2);
    const inFourDays = S.addDaysISO(4);
    const now = Date.now();
    const hr = 3600000;

    const orders = [
      {
        id: 'OT-1041', clientName: 'Mariana Castillo', phone: '0414-5550141',
        category: 'PC / Laptop', brand: 'Lenovo', model: 'ThinkPad E14', serial: 'PF3K92X1',
        unlockNote: 'PIN BIOS: sin clave', accessories: ['Cargador', 'Funda / Estuche'],
        fault: 'Bisagra izquierda fracturada y sobrecalentamiento al abrir varias apps.',
        diagnosis: 'Cambio de pasta térmica, limpieza de disipador y refuerzo epóxico de base metálica de bisagra.',
        status: 'delivered', priority: 'medium', tech: 'Olexi C.',
        intakeDate: fourDaysAgo, promisedDate: yesterday, deliveredDate: today, warrantyDays: 60,
        discountPct: 0, clientApproval: 'approved',
        budgetItems: [
          { type: 'service', desc: 'Mantenimiento térmico + limpieza', qty: 1, price: 25 },
          { type: 'part', desc: 'Reparación / refuerzo de bisagra', qty: 1, price: 45 }
        ],
        payments: [
          { id: 'p-1', at: new Date(now - hr * 80).toISOString(), amount: 30, method: 'Pago móvil' },
          { id: 'p-2', at: new Date(now - hr * 4).toISOString(), amount: 40, method: 'Efectivo' }
        ],
        logs: [
          { id: 'l-1', at: new Date(now - hr * 4).toISOString(), type: 'status', pub: true, text: 'Equipo entregado y probado con el cliente. Garantía activa: 60 días.' },
          { id: 'l-2', at: new Date(now - hr * 4).toISOString(), type: 'pay', pub: false, text: 'Pago registrado: $40.00 (Efectivo) — Orden saldada.' },
          { id: 'l-3', at: new Date(now - hr * 80).toISOString(), type: 'status', pub: true, text: 'Orden recibida con cargador original y estuche.' }
        ]
      },
      {
        id: 'OT-1042', clientName: 'Luis Hernández', phone: '0424-5550242',
        category: 'Celulares', brand: 'Apple', model: 'iPhone 13 128GB', serial: '356891104421',
        unlockNote: 'PIN pantalla: 4820', accessories: ['Funda / Estuche'],
        fault: 'Pantalla fracturada tras caída, sin imagen ni respuesta táctil.',
        diagnosis: 'Módulo OLED dañado. Placa y True Tone en buen estado; pantalla nueva instalada y sellada.',
        status: 'ready', priority: 'high', tech: 'Olexi C.',
        intakeDate: threeDaysAgo, promisedDate: today, deliveredDate: '', warrantyDays: 30,
        discountPct: 0, clientApproval: 'approved',
        budgetItems: [
          { type: 'part', desc: 'Pantalla OLED grado A (iPhone 13)', qty: 1, price: 110 },
          { type: 'service', desc: 'Instalación + sellado perimetral', qty: 1, price: 30 }
        ],
        payments: [
          { id: 'p-3', at: new Date(now - hr * 64).toISOString(), amount: 60, method: 'Zelle' }
        ],
        logs: [
          { id: 'l-4', at: new Date(now - hr * 6).toISOString(), type: 'status', pub: true, text: 'Control de calidad superado (táctil, brillo, Face ID). Listo para retirar.' },
          { id: 'l-5', at: new Date(now - hr * 6).toISOString(), type: 'wa', pub: false, text: 'Plantilla enviada: 3. Equipo listo para retiro.' },
          { id: 'l-6', at: new Date(now - hr * 30).toISOString(), type: 'note', pub: false, text: 'Nota interna: se transfirió flex auricular sin incidentes.' }
        ]
      },
      {
        id: 'OT-1043', clientName: 'Andrés Morales', phone: '0412-5550343',
        category: 'PC / Laptop', brand: 'PC Torre', model: 'Ryzen 5 / 16GB RAM', serial: 'PC-AM-882',
        unlockNote: 'Usuario Windows: Andres (sin clave)', accessories: ['Sin accesorios'],
        fault: 'Se apaga al abrir juegos pesados y el sistema tarda más de 2 min en iniciar.',
        diagnosis: 'Fuente genérica con caída de riel 12V y HDD con sectores reasignados.',
        status: 'repairing', priority: 'medium', tech: 'Kevin G.',
        intakeDate: twoDaysAgo, promisedDate: inTwoDays, deliveredDate: '', warrantyDays: 90,
        discountPct: 0, clientApproval: 'approved',
        budgetItems: [
          { type: 'part', desc: 'Fuente de poder 600W 80+ Bronze', qty: 1, price: 65 },
          { type: 'part', desc: 'SSD NVMe 500GB', qty: 1, price: 48 },
          { type: 'service', desc: 'Instalación + clonado de sistema', qty: 1, price: 32 }
        ],
        payments: [
          { id: 'p-4', at: new Date(now - hr * 40).toISOString(), amount: 75, method: 'Transferencia' }
        ],
        logs: [
          { id: 'l-7', at: new Date(now - hr * 12).toISOString(), type: 'status', pub: true, text: 'Fuente montada. Clonando datos del disco anterior al nuevo SSD.' },
          { id: 'l-8', at: new Date(now - hr * 40).toISOString(), type: 'pay', pub: true, text: 'Abono recibido de $75.00 para compra de repuestos.' }
        ]
      },
      {
        id: 'OT-1044', clientName: 'Valeria Gómez', phone: '0414-5550444',
        category: 'Celulares', brand: 'Samsung', model: 'Galaxy A54 5G', serial: '351908220911',
        unlockNote: 'Patrón: L invertida', accessories: ['Cargador', 'SIM / SD'],
        fault: 'No carga por cable y la entrada USB-C tiene juego.',
        diagnosis: 'Pines del conector USB-C desoldados con leve sulfatación en placa secundaria.',
        status: 'waiting_part', priority: 'medium', tech: 'Olexi C.',
        intakeDate: twoDaysAgo, promisedDate: inFourDays, deliveredDate: '', warrantyDays: 30,
        discountPct: 0, clientApproval: 'pending',
        budgetItems: [
          { type: 'part', desc: 'Sub-placa de carga original A54', qty: 1, price: 28 },
          { type: 'service', desc: 'Reemplazo + limpieza ultrasónica', qty: 1, price: 22 }
        ],
        payments: [
          { id: 'p-5', at: new Date(now - hr * 36).toISOString(), amount: 20, method: 'Pago móvil' }
        ],
        logs: [
          { id: 'l-9', at: new Date(now - hr * 18).toISOString(), type: 'status', pub: true, text: 'Presupuesto publicado ($50.00). En espera de confirmación del cliente y llegada del repuesto.' },
          { id: 'l-10', at: new Date(now - hr * 18).toISOString(), type: 'note', pub: false, text: 'Nota interna: proveedor confirma envío mañana a primera hora.' }
        ]
      },
      {
        id: 'OT-1045', clientName: 'Diego Salazar', phone: '0416-5550545',
        category: 'Electrónica', brand: 'JBL', model: 'Charge 5 Bluetooth', serial: 'TL0884-KP',
        unlockNote: 'N/A', accessories: ['Caja original'],
        fault: 'No enciende tras descarga total y previamente sonaba con distorsión.',
        diagnosis: 'En medición de etapa de carga y verificación de celdas 18650 internas.',
        status: 'diagnosing', priority: 'high', tech: 'Kevin G.',
        intakeDate: threeDaysAgo, promisedDate: yesterday, deliveredDate: '', warrantyDays: 30,
        discountPct: 0, clientApproval: 'none',
        budgetItems: [
          { type: 'service', desc: 'Diagnóstico eléctrico base', qty: 1, price: 15 }
        ],
        payments: [],
        logs: [
          { id: 'l-11', at: new Date(now - hr * 26).toISOString(), type: 'status', pub: true, text: 'En banco de pruebas: revisando placa de carga y voltaje de batería.' }
        ]
      },
      {
        id: 'OT-1046', clientName: 'Camila Navarro', phone: '0424-5550646',
        category: 'Celulares', brand: 'Xiaomi', model: 'Redmi Note 12', serial: '864412098731',
        unlockNote: 'Sin bloqueo', accessories: ['Funda / Estuche'],
        fault: 'Tapa trasera despegada por batería hinchada y descarga rápida.',
        diagnosis: '',
        status: 'received', priority: 'medium', tech: 'Sofía M.',
        intakeDate: today, promisedDate: inTwoDays, deliveredDate: '', warrantyDays: 30,
        discountPct: 0, clientApproval: 'none',
        budgetItems: [],
        payments: [],
        logs: [
          { id: 'l-12', at: new Date(now - hr * 2).toISOString(), type: 'status', pub: true, text: 'Equipo ingresado correctamente. En espera de turno de diagnóstico.' }
        ]
      }
    ];

    return {
      settings: {
        workshopName: 'ElectroLab Tech',
        tagline: 'Reparación especializada de celulares, computadoras y electrónica con garantía escrita',
        address: 'Av. Principal, Local 4 · Lunes a Sábado 9:00–18:00',
        phone: '0414-5550100',
        currency: '$',
        defaultWarrantyDays: 30,
        techs: [...DEFAULT_TECHS]
      },
      templates: buildDefaultTemplates(),
      orders,
      seenAlertCount: 0,
      pendingAlerts: 0,
      seq: 1046,
      guide: { hidden: false, openedOrder: false, checkedClient: false, sentWA: false, checkedMetrics: false }
    };
  }

  const isArr = (v) => Array.isArray(v);
  const isSettings = (v) => v && typeof v === 'object' && typeof v.workshopName === 'string';
  const isGuide = (v) => v && typeof v === 'object';

  const seed = buildSeedData();
  const state = {
    role: S.getRole('admin', ['client', 'admin']),
    settings: DB.get('settings', seed.settings, isSettings),
    templates: DB.get('templates', seed.templates, isArr),
    orders: DB.get('orders', seed.orders, isArr),
    pendingAlerts: Number(DB.get('pendingAlerts', 0, (n) => Number.isFinite(Number(n)))) || 0,
    seq: Number(DB.get('seq', seed.seq, (n) => Number.isFinite(Number(n)))) || 1046,
    guide: DB.get('guide', seed.guide, isGuide),
    // UI
    adminTab: 'orders',
    viewMode: 'cards',
    searchQuery: '',
    statusFilter: 'all',
    catFilter: 'all',
    techFilter: 'all',
    sortBy: 'urgency',
    onlyLateFilter: false,
    onlyDueFilter: false,
    tplPreviewOrderId: '',
    // Client lookup
    lookupQuery: 'OT-1042',
    lookupOrderId: 'OT-1042'
  };

  function normalizeOrder(raw, idx = 0) {
    const techs = state.settings.techs;
    const validStatus = STATUSES[raw.status] ? raw.status : 'received';
    const validCat = CATEGORIES.includes(raw.category) ? raw.category : 'Electrónica';
    const cleanItems = Array.isArray(raw.budgetItems)
      ? raw.budgetItems.filter((i) => i && typeof i.desc === 'string').map((i) => ({
          type: i.type === 'part' ? 'part' : 'service',
          desc: String(i.desc).slice(0, 90),
          qty: Math.max(1, Math.floor(Number(i.qty) || 1)),
          price: numNonNeg(i.price)
        }))
      : [];
    const cleanPays = Array.isArray(raw.payments)
      ? raw.payments.filter((p) => p && numNonNeg(p.amount) > 0).map((p, i) => ({
          id: String(p.id || `pay-${i}`),
          at: String(p.at || new Date().toISOString()),
          amount: numNonNeg(p.amount),
          method: PAY_METHODS.includes(p.method) ? p.method : 'Efectivo'
        }))
      : [];
    const cleanLogs = Array.isArray(raw.logs)
      ? raw.logs.filter((l) => l && typeof l.text === 'string').map((l, i) => ({
          id: String(l.id || `lg-${i}`),
          at: String(l.at || new Date().toISOString()),
          type: String(l.type || 'note'),
          pub: Boolean(l.pub),
          text: String(l.text).slice(0, 300)
        }))
      : [];

    return {
      id: String(raw.id || `OT-${1050 + idx}`).toUpperCase(),
      clientName: String(raw.clientName || 'Cliente').slice(0, 70),
      phone: String(raw.phone || '').slice(0, 30),
      category: validCat,
      brand: String(raw.brand || '').slice(0, 40),
      model: String(raw.model || 'Equipo').slice(0, 60),
      serial: String(raw.serial || '').slice(0, 40),
      unlockNote: String(raw.unlockNote || '').slice(0, 60),
      accessories: Array.isArray(raw.accessories) ? raw.accessories.map(String).slice(0, 6) : [],
      fault: String(raw.fault || '').slice(0, 260),
      diagnosis: String(raw.diagnosis || '').slice(0, 320),
      status: validStatus,
      priority: PRIORITIES[raw.priority] ? raw.priority : 'medium',
      tech: (raw.tech && techs.includes(raw.tech)) ? raw.tech : techs[idx % techs.length],
      intakeDate: typeof raw.intakeDate === 'string' && raw.intakeDate ? raw.intakeDate : S.todayISO(),
      promisedDate: typeof raw.promisedDate === 'string' ? raw.promisedDate : '',
      deliveredDate: validStatus === 'delivered' ? (raw.deliveredDate || S.todayISO()) : '',
      warrantyDays: Math.min(365, Math.max(0, Math.floor(Number(raw.warrantyDays) || 0))),
      discountPct: Math.min(90, Math.max(0, Number(raw.discountPct) || 0)),
      clientApproval: ['none', 'pending', 'approved'].includes(raw.clientApproval) ? raw.clientApproval : 'none',
      budgetItems: cleanItems,
      payments: cleanPays,
      logs: cleanLogs
    };
  }

  function normalizeState() {
    state.settings = { ...seed.settings, ...state.settings };
    if (!Array.isArray(state.settings.techs) || !state.settings.techs.length) state.settings.techs = [...DEFAULT_TECHS];
    if (!Array.isArray(state.templates) || state.templates.length !== 4) {
      const defaults = buildDefaultTemplates();
      const map = new Map((Array.isArray(state.templates) ? state.templates : []).map((t) => [t.id, t]));
      state.templates = defaults.map((d) => ({ ...d, ...(map.get(d.id) || {}) }));
    }
    state.orders = (Array.isArray(state.orders) ? state.orders : []).map((o, i) => normalizeOrder(o, i));
    state.guide = { ...seed.guide, ...state.guide };
    if (!state.tplPreviewOrderId || !state.orders.some((o) => o.id === state.tplPreviewOrderId)) {
      const r = state.orders.find((o) => o.status === 'ready') || state.orders[0];
      state.tplPreviewOrderId = r ? r.id : '';
    }
    if (state.lookupOrderId && !state.orders.some((o) => o.id === state.lookupOrderId)) {
      state.lookupOrderId = state.orders[0] ? state.orders[0].id : '';
      state.lookupQuery = state.lookupOrderId;
    }
  }
  normalizeState();

  const persist = {
    settings: () => DB.set('settings', state.settings),
    templates: () => DB.set('templates', state.templates),
    orders: () => DB.set('orders', state.orders),
    alerts: () => DB.set('pendingAlerts', state.pendingAlerts),
    seq: () => DB.set('seq', state.seq),
    guide: () => DB.set('guide', state.guide)
  };

  const money = (v) => S.formatCurrency(numNonNeg(v), state.settings.currency || '$');
  const deviceTitle = (o) => `${o.brand ? `${o.brand} ` : ''}${o.model}`.trim();
  const isOverdue = (o) => o.status !== 'delivered' && Boolean(o.promisedDate) && o.promisedDate < S.todayISO();
  const isDueToday = (o) => o.status !== 'delivered' && o.promisedDate === S.todayISO();

  function addOrderLog(order, type, text, pub = false) {
    if (!Array.isArray(order.logs)) order.logs = [];
    order.logs.unshift({
      id: `lg-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      at: new Date().toISOString(),
      type, pub, text
    });
  }

  function interpolateTemplate(tplBody, order) {
    const b = order ? calcBudget(order) : { total: 0, balance: 0 };
    const vars = {
      cliente: order?.clientName || 'Cliente',
      orden: order?.id || 'OT-0000',
      equipo: order ? deviceTitle(order) : 'tu equipo',
      estado: order ? STATUSES[order.status].label : 'En revisión',
      total: b.total > 0 ? money(b.total) : 'por confirmar',
      saldo: b.total > 0 ? money(b.balance) : 'por confirmar',
      taller: state.settings.workshopName || 'nuestro taller',
      garantia: order && order.warrantyDays > 0 ? `${order.warrantyDays} días de garantía` : 'garantía de servicio'
    };
    return String(tplBody || '').replace(/\{(cliente|orden|equipo|estado|total|saldo|taller|garantia)\}/g, (_, k) => vars[k]);
  }

  function hasActiveFilters() {
    return Boolean(
      state.searchQuery.trim() || state.statusFilter !== 'all' || state.catFilter !== 'all' ||
      state.techFilter !== 'all' || state.onlyLateFilter || state.onlyDueFilter
    );
  }

  function getFilteredOrders() {
    const q = state.searchQuery.trim().toLowerCase();
    const prioRank = { high: 0, medium: 1, low: 2 };
    return state.orders
      .filter((o) => {
        if (state.statusFilter !== 'all' && o.status !== state.statusFilter) return false;
        if (state.catFilter !== 'all' && o.category !== state.catFilter) return false;
        if (state.techFilter !== 'all' && o.tech !== state.techFilter) return false;
        if (state.onlyLateFilter && !isOverdue(o)) return false;
        if (state.onlyDueFilter && calcBudget(o).balance <= 0) return false;
        if (q) {
          const hay = `${o.id} ${o.clientName} ${o.phone} ${o.brand} ${o.model} ${o.serial} ${o.fault} ${o.tech}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (state.sortBy === 'balance') return calcBudget(b).balance - calcBudget(a).balance;
        if (state.sortBy === 'total') return calcBudget(b).total - calcBudget(a).total;
        if (state.sortBy === 'newest') return b.id.localeCompare(a.id, undefined, { numeric: true });
        const lateDiff = (isOverdue(b) ? 2 : b.status === 'ready' ? 1 : 0) - (isOverdue(a) ? 2 : a.status === 'ready' ? 1 : 0);
        if (lateDiff !== 0) return lateDiff;
        const pDiff = (prioRank[a.priority] ?? 1) - (prioRank[b.priority] ?? 1);
        if (pDiff !== 0) return pDiff;
        return b.id.localeCompare(a.id, undefined, { numeric: true });
      });
  }

  // referencia
  let refs = { wsChips: null, kpiHost: null, flowHost: null, ordersHost: null, tabCount: null };

  const topbarRoot = document.getElementById('topbar-root');
  const appRoot = document.getElementById('app-root');
  const fabRoot = document.getElementById('fab-root');
  const footerRoot = document.getElementById('demo-footer-root');

  window.addEventListener('storage', (e) => {
    if (!e.key || !e.key.startsWith('rt_v1_')) return;
    state.settings = DB.get('settings', state.settings, isSettings);
    state.templates = DB.get('templates', state.templates, isArr);
    state.orders = DB.get('orders', state.orders, isArr);
    state.pendingAlerts = Number(DB.get('pendingAlerts', state.pendingAlerts)) || 0;
    state.seq = Number(DB.get('seq', state.seq)) || state.seq;
    state.guide = DB.get('guide', state.guide, isGuide);
    normalizeState();
    renderAll(false, true);
  });

  function commitStatusChange(order, targetStatus, settleBalance = false) {
    const prev = STATUSES[order.status].label;
    const next = STATUSES[targetStatus].label;
    if (settleBalance) {
      const b = calcBudget(order);
      if (b.balance > 0) {
        order.payments.push({ id: `p-${Date.now()}`, at: new Date().toISOString(), amount: b.balance, method: 'Efectivo' });
        addOrderLog(order, 'pay', `Pago de cierre registrado: ${money(b.balance)} (Efectivo)`, true);
      }
    }
    order.status = targetStatus;
    order.deliveredDate = targetStatus === 'delivered' ? S.todayISO() : '';
    addOrderLog(order, 'status', `Estado actualizado: ${prev} → ${next}`, true);
    persist.orders();
    refreshOrdersOnly();
    renderTopbar();
    S.showToast(`${order.id} → ${next}${settleBalance ? ' (saldada)' : ''}.`, 'success', 2400);
  }

  async function changeOrderStatus(order, targetStatus) {
    if (!order || !STATUSES[targetStatus] || order.status === targetStatus) return;
    if (targetStatus === 'delivered') {
      const b = calcBudget(order);
      if (b.balance > 0) {
        const settle = await S.confirmDialog({
          title: `Entregar ${order.id} (${money(b.balance)} pendiente)`,
          message: '¿Confirmas cobro total antes de marcar como Entregado?',
          confirmText: `Cobrar ${money(b.balance)} y entregar`,
          danger: false
        });
        commitStatusChange(order, 'delivered', settle);
        return;
      }
    }
    commitStatusChange(order, targetStatus, false);
  }

  function exportOrdersCSV(list, prefix = 'ordenes-repairtrack') {
    if (!list.length) { S.showToast('No hay órdenes para exportar.', 'warning'); return; }
    const headers = ['Folio', 'Cliente', 'Telefono', 'Categoria', 'Equipo', 'Serie_IMEI', 'Estado', 'Tecnico', 'Ingreso', 'Entrega_Est', 'Garantia_Dias', 'Total', 'Abonado', 'Saldo', 'Falla'];
    const rows = list.map((o) => {
      const b = calcBudget(o);
      return [
        o.id, csvSafe(o.clientName), csvSafe(o.phone), csvSafe(o.category), csvSafe(deviceTitle(o)),
        csvSafe(o.serial), STATUSES[o.status].label, csvSafe(o.tech), o.intakeDate, o.promisedDate,
        o.warrantyDays, b.total, b.paid, b.balance, csvSafe(o.fault)
      ];
    });
    S.exportCSV(`${prefix}-${S.todayISO()}.csv`, headers, rows);
    S.showToast(`CSV exportado (${list.length} órdenes).`, 'success');
  }

  function exportJSONBackup() {
    const payload = {
      app: 'repairtrack-pro', version: 1, exportedAt: new Date().toISOString(),
      settings: state.settings, templates: state.templates, orders: state.orders, seq: state.seq
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `respaldo-repairtrack-${S.todayISO()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    S.showToast('Respaldo JSON descargado.', 'success');
  }

  function triggerImportJSON() {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'application/json,.json';
    inp.addEventListener('change', async () => {
      const file = inp.files && inp.files[0];
      if (!file) return;
      try {
        const data = JSON.parse(await file.text());
        if (!data || typeof data !== 'object' || !Array.isArray(data.orders)) throw new Error('inválido');
        const ok = await S.confirmDialog({
          title: `¿Importar ${data.orders.length} orden(es)?`,
          message: 'Se reemplazarán los datos actuales del taller.',
          confirmText: 'Sí, restaurar', danger: false
        });
        if (!ok) return;
        if (isSettings(data.settings)) state.settings = { ...seed.settings, ...data.settings };
        if (Array.isArray(data.templates) && data.templates.length === 4) state.templates = data.templates;
        state.orders = data.orders.slice(0, 500).map((o, i) => normalizeOrder(o, i));
        state.seq = Math.max(Number(data.seq) || 1046, 1040 + state.orders.length);
        normalizeState();
        persist.settings(); persist.templates(); persist.orders(); persist.seq();
        renderAll(true, false);
        S.showToast(`Respaldo cargado (${state.orders.length} órdenes).`, 'success');
      } catch {
        S.showToast('Archivo JSON inválido o dañado.', 'danger');
      }
    });
    inp.click();
  }

  function switchRole() {
    state.role = state.role === 'admin' ? 'client' : 'admin';
    if (state.role === 'admin') { state.pendingAlerts = 0; persist.alerts(); }
    else { state.guide.checkedClient = true; persist.guide(); }
    S.setQueryParams({ role: state.role });
    renderAll(true, false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleResetDemo() {
    const ok = await S.confirmDialog({
      title: '¿Reiniciar datos de prueba?',
      message: 'Se restaurarán las 6 órdenes (OT-1041 a OT-1046), presupuestos, plantillas y ajustes.',
      confirmText: 'Sí, reiniciar', danger: true
    });
    if (!ok) return;
    const fresh = buildSeedData();
    DB.reset(fresh);
    state.settings = fresh.settings;
    state.templates = fresh.templates;
    state.orders = fresh.orders;
    state.pendingAlerts = 0;
    state.seq = fresh.seq;
    state.guide = fresh.guide;
    state.searchQuery = ''; state.statusFilter = 'all'; state.catFilter = 'all'; state.techFilter = 'all';
    state.onlyLateFilter = false; state.onlyDueFilter = false; state.sortBy = 'urgency';
    state.adminTab = 'orders'; state.lookupQuery = 'OT-1042'; state.lookupOrderId = 'OT-1042';
    normalizeState();
    renderAll(true, false);
    S.showToast('Taller restaurado a datos iniciales.', 'success');
  }

  function renderTopbar() {
    const isAdmin = state.role === 'admin';
    S.renderDemoTopbar(topbarRoot, {
      title: state.settings.workshopName || 'RepairTrack Pro',
      roleBadge: isAdmin ? 'Panel Taller' : 'Consulta cliente',
      roleBadgeClass: isAdmin ? 'badge-info' : 'badge-warning',
      roleToggleLabel: isAdmin ? 'Vista Cliente' : 'Panel Taller',
      roleToggleClass: isAdmin ? 'btn-secondary' : 'btn-primary',
      roleToggleBadge: isAdmin ? 0 : state.pendingAlerts,
      onToggleRole: switchRole,
      onReset: handleResetDemo
    });
  }

  function renderFooter() {
    clear(footerRoot);
    footerRoot.appendChild(el('div', { class: 'container demo-footer-inner' },
      el('span', {}, 'Demo interactiva local · Órdenes, pagos, recibos y consultas se guardan únicamente en este navegador (sin envío real de WhatsApp).'),
      state.guide.hidden
        ? el('button', { type: 'button', class: 'btn btn-ghost btn-sm', onClick: () => { state.guide.hidden = false; persist.guide(); renderAll(false, true); } }, 'Mostrar guía rápida')
        : null
    ));
  }

  function renderGuideCard() {
    if (state.guide.hidden) return null;
    const steps = [
      { done: state.guide.openedOrder, num: '1', label: 'Abre OT-1042 y revisa Presupuesto', action: () => {
        const o = state.orders.find((x) => x.id === 'OT-1042') || state.orders[0];
        if (o) { state.guide.openedOrder = true; persist.guide(); openOrderDetailModal(o, 'budget'); }
      } },
      { done: state.guide.checkedClient, num: '2', label: 'Prueba la consulta pública (OT-1044)', action: () => {
        state.lookupQuery = 'OT-1044'; state.lookupOrderId = 'OT-1044'; switchRole();
      } },
      { done: state.guide.sentWA, num: '3', label: 'Genera aviso de retiro por WA', action: () => {
        const o = state.orders.find((x) => x.status === 'ready') || state.orders[0];
        if (o) openWhatsAppTemplateModal(o);
      } },
      { done: state.guide.checkedMetrics, num: '4', label: 'Explora Métricas y cobranza', action: () => {
        state.adminTab = 'metrics'; state.guide.checkedMetrics = true; persist.guide(); renderAll(false, false);
      } }
    ];
    return el('section', { class: 'card guide-card', style: { marginBottom: '10px' }, 'aria-label': 'Guía rápida' },
      el('div', { class: 'guide-head' },
        el('strong', { style: { fontSize: '0.84rem' } }, 'Explora el taller en 4 clics:'),
        el('button', { type: 'button', class: 'btn btn-ghost btn-sm', onClick: () => { state.guide.hidden = true; persist.guide(); renderAll(false, true); } }, 'Ocultar')
      ),
      el('div', { class: 'guide-steps' },
        ...steps.map((st) => el('button', { type: 'button', class: `guide-step ${st.done ? 'is-done' : ''}`, onClick: st.action },
          el('span', { class: 'guide-num' }, st.done ? '✓' : st.num),
          el('span', {}, st.label)
        ))
      )
    );
  }

  // whatsapp
  function openWhatsAppTemplateModal(order) {
    let handle = null;
    const defId = STATUSES[order.status]?.defaultTplId || state.templates[0].id;
    let selectedTpl = state.templates.find((t) => t.id === defId) || state.templates[0];
    const msgArea = el('textarea', { class: 'rt-textarea', style: { minHeight: '115px' } });
    msgArea.value = interpolateTemplate(selectedTpl.body, order);

    const chips = state.templates.map((tpl) => el('button', {
      type: 'button', class: `rt-chip ${tpl.id === selectedTpl.id ? 'is-active' : ''}`,
      onClick: () => {
        selectedTpl = tpl;
        msgArea.value = interpolateTemplate(tpl.body, order);
        chips.forEach((b, i) => b.classList.toggle('is-active', state.templates[i].id === tpl.id));
      }
    }, tpl.name));

    handle = S.openModal({
      title: `WhatsApp · ${order.id}`,
      content: el('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px' } },
        el('div', { class: 'field-hint' }, `${order.clientName} · ${order.phone} · ${deviceTitle(order)}`),
        el('div', { class: 'field' }, el('label', {}, 'Plantilla'), el('div', { class: 'rt-chip-select' }, ...chips)),
        el('div', { class: 'field' }, el('label', {}, 'Mensaje listo (editable)'), msgArea)
      ),
      footer: [
        el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: () => handle && handle.close() }, 'Cancelar'),
        el('button', { type: 'button', class: 'btn btn-wa btn-sm', onClick: () => {
          const msg = msgArea.value.trim();
          if (!msg) { S.showToast('Escribe un mensaje.', 'warning'); return; }
          addOrderLog(order, 'wa', `Aviso enviado: ${selectedTpl.name}`, false);
          state.guide.sentWA = true;
          persist.orders(); persist.guide();
          if (handle) handle.close();
          refreshOrdersOnly();
          S.openWhatsAppModal({ title: `Notificar a ${order.clientName}`, subtitle: `${order.id} · Registrado en historial.`, message: msg });
        } }, ICONS.wa(14), 'Registrar y abrir WA')
      ]
    });
  }

  function buildReceiptSheet(order, isPublic = false) {
    const b = calcBudget(order);
    return el('div', { class: 'rt-receipt-sheet' },
      el('div', { class: 'rt-sheet-head' },
        el('div', { style: { fontSize: '0.7rem', fontWeight: '800', color: '#0f766e', letterSpacing: '0.06em', textTransform: 'uppercase' } },
          `${state.settings.workshopName} · ORDEN DE SERVICIO`
        ),
        el('h3', { style: { margin: '4px 0 2px', fontSize: '1.22rem', color: '#0f172a', fontFamily: 'ui-monospace, Menlo, monospace' } }, order.id),
        el('div', { style: { fontSize: '0.75rem', color: '#475569' } }, `${state.settings.address} · Tel: ${state.settings.phone}`)
      ),
      el('div', { class: 'rt-sheet-row' }, el('span', {}, 'Cliente'), el('strong', {}, order.clientName)),
      el('div', { class: 'rt-sheet-row' }, el('span', {}, 'Teléfono'), el('strong', {}, isPublic ? maskPhone(order.phone) : order.phone)),
      el('div', { class: 'rt-sheet-row' }, el('span', {}, 'Equipo'), el('strong', {}, `${deviceTitle(order)} (${order.category})`)),
      order.serial ? el('div', { class: 'rt-sheet-row' }, el('span', {}, 'Serie / IMEI'), el('strong', {}, order.serial)) : null,
      el('div', { class: 'rt-sheet-row' }, el('span', {}, 'Accesorios'), el('strong', {}, order.accessories.length ? order.accessories.join(', ') : 'Solo equipo')),
      el('div', { class: 'rt-sheet-row' }, el('span', {}, 'Estado'), el('strong', {}, STATUSES[order.status].label)),
      el('div', { class: 'rt-sheet-row' }, el('span', {}, 'Ingreso / Est.'), el('strong', {}, `${formatShortDate(order.intakeDate)} → ${formatShortDate(order.promisedDate)}`)),
      el('div', { style: { marginTop: '8px', padding: '7px 9px', borderRadius: '6px', background: '#f1f5f9', fontSize: '0.79rem', color: '#1e293b' } },
        el('strong', { style: { display: 'block', marginBottom: '2px' } }, 'Falla reportada:'), order.fault || 'Sin descripción',
        order.diagnosis ? el('div', { style: { marginTop: '5px' } }, el('strong', {}, 'Diagnóstico: '), order.diagnosis) : null
      ),
      order.budgetItems.length
        ? el('table', { class: 'rt-sheet-table' },
            el('thead', {}, el('tr', {}, el('th', {}, 'Concepto'), el('th', {}, 'Tipo'), el('th', {}, 'Cant.'), el('th', {}, 'Importe'))),
            el('tbody', {}, ...order.budgetItems.map((it) => el('tr', {},
              el('td', {}, it.desc), el('td', {}, it.type === 'part' ? 'Rep.' : 'Serv.'), el('td', {}, String(it.qty)), el('td', {}, money(it.qty * it.price))
            )))
          )
        : el('div', { style: { fontSize: '0.79rem', color: '#475569', padding: '10px 0', fontStyle: 'italic' } }, 'Presupuesto pendiente de diagnóstico técnico.'),
      el('div', { style: { paddingTop: '8px', borderTop: '1px dashed #cbd5e1' } },
        b.discPct > 0 ? el('div', { class: 'rt-sheet-row' }, el('span', {}, `Descuento (${b.discPct}%)`), el('strong', {}, `-${money(b.discAmt)}`)) : null,
        el('div', { class: 'rt-sheet-row' }, el('span', {}, 'Total orden'), el('strong', {}, b.total > 0 ? money(b.total) : 'A cotizar')),
        el('div', { class: 'rt-sheet-row' }, el('span', {}, 'Total abonado'), el('strong', {}, money(b.paid))),
        el('div', { class: 'rt-sheet-row', style: { fontSize: '0.96rem', color: b.balance > 0 ? '#b91c1c' : '#15803d', marginTop: '3px' } },
          el('strong', { style: { textAlign: 'left' } }, b.balance > 0 ? 'SALDO PENDIENTE' : 'ESTADO DE PAGO'),
          el('strong', {}, b.balance > 0 ? money(b.balance) : (b.total > 0 ? 'PAGADO' : 'PENDIENTE'))
        )
      ),
      el('div', { style: { marginTop: '10px', fontSize: '0.73rem', color: '#475569', lineHeight: '1.38' } },
        `Garantía: ${order.warrantyDays > 0 ? `${order.warrantyDays} días` : 'Sin garantía extendida'} sobre la reparación especificada (no cubre golpes ni humedad posterior). Consulta tu avance con el código ${order.id}.`
      ),
      !isPublic
        ? el('div', { class: 'rt-sig-grid' },
            el('div', { class: 'rt-sig-line' }, 'Recibido por taller'),
            el('div', { class: 'rt-sig-line' }, 'Firma cliente conforme')
          )
        : null
    );
  }

  function openNewOrderModal() {
    let handle = null;
    const nameIn = el('input', { class: 'input', maxlength: 70, placeholder: 'Ej: Roberto Delgado' });
    const phoneIn = el('input', { type: 'tel', inputMode: 'tel', class: 'input', maxlength: 30, placeholder: '0414-5550199' });
    const catSel = makeSelect(CATEGORIES.map((c) => ({ value: c, label: c })), CATEGORIES[0]);
    const techSel = makeSelect(state.settings.techs.map((t) => ({ value: t, label: t })), state.settings.techs[0]);
    const brandIn = el('input', { class: 'input', maxlength: 40, placeholder: 'Samsung, HP, JBL...' });
    const modelIn = el('input', { class: 'input', maxlength: 60, placeholder: 'Modelo exacto' });
    const serialIn = el('input', { class: 'input', maxlength: 40, placeholder: 'IMEI o N° serie (opcional)' });
    const unlockIn = el('input', { class: 'input', maxlength: 60, placeholder: 'PIN/patrón (solo uso interno)' });
    const faultIn = el('textarea', { class: 'rt-textarea', style: { minHeight: '72px' }, maxlength: 260, placeholder: 'Describe la falla reportada...' });
    const prioSel = makeSelect(Object.keys(PRIORITIES).map((id) => ({ value: id, label: PRIORITIES[id].label })), 'medium');
    const promIn = el('input', { type: 'date', class: 'input', value: S.addDaysISO(2) });
    const estIn = el('input', { type: 'number', inputMode: 'decimal', class: 'input', min: '0', step: '5', placeholder: '0' });
    const depIn = el('input', { type: 'number', inputMode: 'decimal', class: 'input', min: '0', step: '5', placeholder: '0' });

    const pickedAcc = new Set();
    const accBtns = ACCESSORIES.map((a) => el('button', {
      type: 'button', class: 'rt-chip',
      onClick: (e) => {
        if (pickedAcc.has(a)) pickedAcc.delete(a); else pickedAcc.add(a);
        e.currentTarget.classList.toggle('is-active', pickedAcc.has(a));
      }
    }, a));

    const content = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '9px' } },
      el('div', { class: 'rt-two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Cliente *'), nameIn),
        el('div', { class: 'field' }, el('label', {}, 'Teléfono / WA *'), phoneIn)
      ),
      el('div', { class: 'rt-two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Categoría'), catSel),
        el('div', { class: 'field' }, el('label', {}, 'Técnico'), techSel)
      ),
      el('div', { class: 'rt-two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Marca'), brandIn),
        el('div', { class: 'field' }, el('label', {}, 'Modelo *'), modelIn)
      ),
      el('div', { class: 'rt-two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Serie / IMEI'), serialIn),
        el('div', { class: 'field' }, el('label', {}, 'Clave / PIN (interno)'), unlockIn)
      ),
      el('div', { class: 'field' }, el('label', {}, 'Falla reportada *'), faultIn),
      el('div', { class: 'field' }, el('label', {}, 'Accesorios recibidos'), el('div', { class: 'rt-chip-select' }, ...accBtns)),
      el('div', { class: 'rt-two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Prioridad'), prioSel),
        el('div', { class: 'field' }, el('label', {}, 'Entrega estimada'), promIn)
      ),
      el('div', { class: 'rt-two-col' },
        el('div', { class: 'field' }, el('label', {}, `Estimado inicial (${state.settings.currency})`), estIn),
        el('div', { class: 'field' }, el('label', {}, `Abono inicial (${state.settings.currency})`), depIn)
      )
    );

    handle = S.openModal({
      title: 'Nueva orden de ingreso',
      content,
      footer: [
        el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: () => handle && handle.close() }, 'Cancelar'),
        el('button', { type: 'button', class: 'btn btn-primary btn-sm', onClick: () => {
          S.clearFormErrors(content);
          if (nameIn.value.trim().length < 2) { S.setFieldError(nameIn, 'Ingresa el nombre.'); nameIn.focus(); return; }
          if (phoneIn.value.replace(/\D/g, '').length < 7) { S.setFieldError(phoneIn, 'Mínimo 7 dígitos.'); phoneIn.focus(); return; }
          if (!modelIn.value.trim()) { S.setFieldError(modelIn, 'Indica el modelo del equipo.'); modelIn.focus(); return; }
          if (!faultIn.value.trim()) { S.setFieldError(faultIn, 'Describe la falla.'); faultIn.focus(); return; }

          state.seq += 1;
          const est = numNonNeg(estIn.value);
          const dep = numNonNeg(depIn.value);
          const newOrder = normalizeOrder({
            id: `OT-${state.seq}`,
            clientName: nameIn.value.trim(), phone: phoneIn.value.trim(),
            category: catSel.value, brand: brandIn.value.trim(), model: modelIn.value.trim(),
            serial: serialIn.value.trim(), unlockNote: unlockIn.value.trim(),
            accessories: Array.from(pickedAcc), fault: faultIn.value.trim(),
            status: 'received', priority: prioSel.value, tech: techSel.value,
            intakeDate: S.todayISO(), promisedDate: promIn.value || '',
            warrantyDays: state.settings.defaultWarrantyDays || 30,
            budgetItems: est > 0 ? [{ type: 'service', desc: 'Revisión / reparación estimada', qty: 1, price: est }] : [],
            payments: dep > 0 ? [{ id: `p-${Date.now()}`, at: new Date().toISOString(), amount: dep, method: 'Efectivo' }] : [],
            logs: [{ id: `lg-${Date.now()}`, at: new Date().toISOString(), type: 'status', pub: true, text: `Orden ${`OT-${state.seq}`} recibida en mostrador.` }]
          });
          state.orders.unshift(newOrder);
          persist.seq(); persist.orders();
          if (handle) handle.close();
          refreshOrdersOnly();
          S.showToast(`Orden ${newOrder.id} creada.`, 'success');
        } }, ICONS.plus(14), 'Crear orden')
      ]
    });
  }

  function openOrderDetailModal(order, initialTab = 'info') {
    let handle = null;
    let activeTab = initialTab;
    let showPin = false;
    let logFilter = 'all';

    // datos
    const nameIn = el('input', { class: 'input', maxlength: 70, value: order.clientName });
    const phoneIn = el('input', { type: 'tel', inputMode: 'tel', class: 'input', maxlength: 30, value: order.phone });
    const catSel = makeSelect(CATEGORIES.map((c) => ({ value: c, label: c })), order.category);
    const techSel = makeSelect(state.settings.techs.map((t) => ({ value: t, label: t })), order.tech);
    const brandIn = el('input', { class: 'input', maxlength: 40, value: order.brand });
    const modelIn = el('input', { class: 'input', maxlength: 60, value: order.model });
    const serialIn = el('input', { class: 'input', maxlength: 40, value: order.serial });
    const unlockIn = el('input', { class: 'input', type: 'password', maxlength: 60, value: order.unlockNote, placeholder: 'PIN / patrón interno' });
    const togglePinBtn = el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: () => {
      showPin = !showPin;
      unlockIn.type = showPin ? 'text' : 'password';
      togglePinBtn.textContent = showPin ? 'Ocultar' : 'Ver';
    } }, 'Ver');
    const statusSel = makeSelect(STATUS_ORDER.map((id) => ({ value: id, label: STATUSES[id].label })), order.status);
    const prioSel = makeSelect(Object.keys(PRIORITIES).map((id) => ({ value: id, label: PRIORITIES[id].label })), order.priority);
    const promIn = el('input', { type: 'date', class: 'input', value: order.promisedDate || '' });
    const warSel = makeSelect([0, 15, 30, 60, 90].map((d) => ({ value: String(d), label: d === 0 ? 'Sin garantía' : `${d} días` })), String(order.warrantyDays));
    const faultIn = el('textarea', { class: 'rt-textarea', style: { minHeight: '64px' }, maxlength: 260 });
    faultIn.value = order.fault;
    const diagIn = el('textarea', { class: 'rt-textarea', style: { minHeight: '72px' }, maxlength: 320, placeholder: 'Hallazgos técnicos y solución aplicada...' });
    diagIn.value = order.diagnosis;

    const localAcc = new Set(order.accessories || []);
    const accHost = el('div', { class: 'rt-chip-select' });
    const renderAcc = () => {
      clear(accHost);
      Array.from(new Set([...ACCESSORIES, ...localAcc])).forEach((a) => {
        accHost.appendChild(el('button', {
          type: 'button', class: `rt-chip ${localAcc.has(a) ? 'is-active' : ''}`,
          onClick: () => { if (localAcc.has(a)) localAcc.delete(a); else localAcc.add(a); renderAcc(); }
        }, a));
      });
    };
    renderAcc();

    const infoPane = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '9px' } },
      el('div', { class: 'rt-two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Cliente *'), nameIn),
        el('div', { class: 'field' }, el('label', {}, 'Teléfono / WA *'), phoneIn)
      ),
      el('div', { class: 'rt-two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Marca'), brandIn),
        el('div', { class: 'field' }, el('label', {}, 'Modelo *'), modelIn)
      ),
      el('div', { class: 'rt-two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Categoría'), catSel),
        el('div', { class: 'field' }, el('label', {}, 'Serie / IMEI'), serialIn)
      ),
      el('div', { class: 'field' },
        el('label', {}, 'Clave / Patrón (solo visible en taller)'),
        el('div', { class: 'rt-inline-composer' }, unlockIn, togglePinBtn)
      ),
      el('div', { class: 'rt-two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Estado'), statusSel),
        el('div', { class: 'field' }, el('label', {}, 'Técnico'), techSel)
      ),
      el('div', { class: 'rt-two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Prioridad'), prioSel),
        el('div', { class: 'field' }, el('label', {}, 'Entrega estimada'), promIn)
      ),
      el('div', { class: 'field' }, el('label', {}, 'Garantía'), warSel),
      el('div', { class: 'field' }, el('label', {}, 'Accesorios'), accHost),
      el('div', { class: 'field' }, el('label', {}, 'Falla reportada'), faultIn),
      el('div', { class: 'field' }, el('label', {}, 'Diagnóstico / Trabajo técnico'), diagIn)
    );

    // presupuesto
    const draftItems = order.budgetItems.map((i) => ({ ...i }));
    let draftDisc = Number(order.discountPct) || 0;
    const itemsHost = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '7px' } });
    const totalsHost = el('div', { class: 'rt-totals-box' });
    const paysHost = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px' } });
    const discIn = el('input', { type: 'number', inputMode: 'decimal', class: 'input', min: '0', max: '90', step: '1', value: String(draftDisc) });
    const payAmtIn = el('input', { type: 'number', inputMode: 'decimal', class: 'input', min: '0', step: '5', placeholder: 'Monto abono' });
    const payMethodSel = makeSelect(PAY_METHODS.map((m) => ({ value: m, label: m })), PAY_METHODS[0], { style: { width: '132px' } });

    const infoTabBtn = el('button', { type: 'button', class: 'rt-m-tab' }, 'Datos');
    const budTabBtn = el('button', { type: 'button', class: 'rt-m-tab' }, 'Presupuesto');
    const logTabBtn = el('button', { type: 'button', class: 'rt-m-tab' }, 'Historial');

    const calcDraft = () => {
      const sub = round2(draftItems.reduce((s, r) => s + (Math.max(1, Number(r.qty) || 1) * numNonNeg(r.price)), 0));
      const dAmt = round2(sub * (Math.min(90, Math.max(0, Number(draftDisc) || 0)) / 100));
      const total = round2(Math.max(0, sub - dAmt));
      const paid = round2(order.payments.reduce((s, p) => s + numNonNeg(p.amount), 0));
      return { sub, dAmt, total, paid, balance: round2(Math.max(0, total - paid)), credit: round2(Math.max(0, paid - total)) };
    };

    const refreshTabLabels = () => {
      const d = calcDraft();
      budTabBtn.textContent = d.total > 0 ? `Presup. (${money(d.balance)})` : 'Presupuesto';
      logTabBtn.textContent = `Historial (${order.logs.length})`;
    };

    const refreshTotals = () => {
      const d = calcDraft();
      clear(totalsHost);
      totalsHost.append(
        el('div', { class: 'rt-total-line' }, el('span', {}, 'Subtotal'), el('strong', {}, money(d.sub))),
        draftDisc > 0 ? el('div', { class: 'rt-total-line' }, el('span', {}, `Descuento (${draftDisc}%)`), el('strong', {}, `-${money(d.dAmt)}`)) : null,
        el('div', { class: 'rt-total-line' }, el('span', {}, 'Total orden'), el('strong', {}, money(d.total))),
        el('div', { class: 'rt-total-line' }, el('span', {}, 'Abonado'), el('strong', { style: { color: 'var(--rt-st-delivered)' } }, money(d.paid))),
        el('div', { class: 'rt-total-line is-due' },
          el('span', {}, d.credit > 0 ? 'Saldo a favor' : 'Saldo pendiente'),
          el('span', { style: { color: d.balance > 0 ? 'var(--rt-danger)' : 'var(--rt-st-delivered)' } }, d.credit > 0 ? money(d.credit) : money(d.balance))
        )
      );
      refreshTabLabels();
    };

    const renderBudgetItems = () => {
      clear(itemsHost);
      if (!draftItems.length) itemsHost.appendChild(el('div', { class: 'field-hint' }, 'Sin líneas aún. Añade repuestos o mano de obra.'));
      draftItems.forEach((item, idx) => {
        const typeSel = makeSelect([{ value: 'part', label: 'Repuesto' }, { value: 'service', label: 'Mano obra' }], item.type, {
          class: 'select rt-b-type', onChange: (e) => { item.type = e.target.value; }
        });
        const descIn = el('input', { class: 'input rt-b-desc', maxlength: 90, placeholder: 'Concepto', value: item.desc, onInput: (e) => { item.desc = e.target.value; } });
        const qtyIn = el('input', { type: 'number', inputMode: 'numeric', class: 'input', min: '1', value: String(item.qty), 'aria-label': 'Cantidad', onInput: (e) => { item.qty = Math.max(1, Math.floor(Number(e.target.value) || 1)); refreshTotals(); } });
        const prcIn = el('input', { type: 'number', inputMode: 'decimal', class: 'input', min: '0', step: '5', value: String(item.price), 'aria-label': 'Precio', onInput: (e) => { item.price = numNonNeg(e.target.value); refreshTotals(); } });
        const delBtn = el('button', { type: 'button', class: 'btn btn-danger btn-icon', style: { width: '34px', height: '34px', minHeight: '34px' }, 'aria-label': 'Quitar línea', onClick: () => {
          draftItems.splice(idx, 1); renderBudgetItems(); refreshTotals();
        } }, ICONS.trash(13));
        itemsHost.appendChild(el('div', { class: 'rt-budget-row' }, typeSel, descIn, qtyIn, prcIn, delBtn));
      });
    };

    const renderPayments = () => {
      clear(paysHost);
      if (!order.payments.length) {
        paysHost.appendChild(el('div', { class: 'field-hint' }, 'Sin abonos registrados.'));
        return;
      }
      order.payments.forEach((p) => {
        paysHost.appendChild(el('div', { class: 'rt-pay-row' },
          el('div', { style: { minWidth: '0' } },
            el('strong', { style: { color: 'var(--rt-st-delivered)' } }, money(p.amount)),
            ` · ${p.method} · ${formatLogTime(p.at)}`
          ),
          el('button', { type: 'button', class: 'btn btn-ghost btn-icon', style: { width: '28px', height: '28px', minHeight: '28px' }, 'aria-label': 'Revertir pago', onClick: () => {
            order.payments = order.payments.filter((x) => x.id !== p.id);
            persist.orders(); renderPayments(); refreshTotals(); refreshOrdersOnly();
          } }, ICONS.trash(12))
        ));
      });
    };

    discIn.addEventListener('input', () => { draftDisc = Math.min(90, Math.max(0, Number(discIn.value) || 0)); refreshTotals(); });
    renderBudgetItems(); renderPayments(); refreshTotals();

    const addPayment = (amt, method) => {
      const val = numNonNeg(amt);
      if (val <= 0) { S.showToast('Ingresa un monto mayor a 0.', 'warning'); return; }
      order.payments.push({ id: `p-${Date.now()}`, at: new Date().toISOString(), amount: val, method });
      addOrderLog(order, 'pay', `Abono registrado: ${money(val)} (${method})`, true);
      payAmtIn.value = '';
      persist.orders(); renderPayments(); refreshTotals(); renderLogs(); refreshOrdersOnly();
      S.showToast(`Pago de ${money(val)} registrado.`, 'success');
    };

    const budPane = el('div', { style: { display: 'none', flexDirection: 'column', gap: '10px' } },
      itemsHost,
      el('div', { style: { display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '8px' } },
        el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: () => { draftItems.push({ type: 'part', desc: '', qty: 1, price: 0 }); renderBudgetItems(); } }, ICONS.plus(13), 'Añadir línea'),
        el('label', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', fontWeight: '700' } }, 'Desc. %', el('span', { style: { width: '74px' } }, discIn))
      ),
      totalsHost,
      el('div', { style: { display: 'flex', flexDirection: 'column', gap: '7px', paddingTop: '8px', borderTop: '1px dashed var(--rt-border)' } },
        el('div', { style: { display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '6px' } },
          el('strong', { style: { fontSize: '0.84rem' } }, 'Abonos y pagos'),
          el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: () => {
            const bal = calcDraft().balance;
            if (bal <= 0) { S.showToast('La orden ya no tiene saldo pendiente.', 'info'); return; }
            addPayment(bal, payMethodSel.value);
          } }, 'Saldar 100%')
        ),
        el('div', { class: 'rt-inline-composer' },
          payAmtIn, payMethodSel,
          el('button', { type: 'button', class: 'btn btn-primary btn-sm', onClick: () => addPayment(payAmtIn.value, payMethodSel.value) }, 'Abonar')
        ),
        paysHost
      )
    );

    // historial
    const logHost = el('div', { class: 'rt-notes-list' });
    const logDraftIn = el('input', { class: 'input', maxlength: 220, placeholder: 'Escribir actualización o nota...' });
    const pubChk = makeCheckbox(true);
    const logFilters = [
      { id: 'all', lbl: 'Todo' }, { id: 'pub', lbl: 'Públicas' }, { id: 'int', lbl: 'Internas' }, { id: 'wa', lbl: 'WA' }, { id: 'pay', lbl: 'Pagos' }
    ];
    const logFilterBtns = logFilters.map((f) => el('button', {
      type: 'button', class: `rt-chip ${logFilter === f.id ? 'is-active' : ''}`,
      onClick: () => { logFilter = f.id; logFilterBtns.forEach((b, i) => b.classList.toggle('is-active', logFilters[i].id === logFilter)); renderLogs(); }
    }, f.lbl));

    const renderLogs = () => {
      clear(logHost);
      const list = order.logs.filter((l) => {
        if (logFilter === 'pub') return l.pub;
        if (logFilter === 'int') return !l.pub;
        if (logFilter === 'wa') return l.type === 'wa';
        if (logFilter === 'pay') return l.type === 'pay';
        return true;
      });
      if (!list.length) { logHost.appendChild(el('div', { class: 'field-hint' }, 'Sin entradas en este filtro.')); return; }
      list.forEach((l) => {
        const cls = !l.pub && l.type === 'note' ? 'is-internal' : l.type === 'wa' ? 'is-wa' : l.type === 'status' ? 'is-status' : l.type === 'pay' ? 'is-pay' : '';
        logHost.appendChild(el('div', { class: `rt-note-item ${cls}` },
          el('div', { class: 'rt-note-time' },
            el('span', {}, formatLogTime(l.at)),
            el('span', { class: `rt-pill ${l.pub ? 'is-ok' : ''}` }, l.pub ? 'Visible cliente' : 'Interna')
          ),
          el('div', {}, l.text)
        ));
      });
    };
    const addLogAction = () => {
      const txt = logDraftIn.value.trim();
      if (!txt) return;
      addOrderLog(order, 'note', txt, pubChk.checked);
      logDraftIn.value = '';
      persist.orders(); renderLogs(); refreshTabLabels(); refreshOrdersOnly();
    };
    logDraftIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addLogAction(); } });
    renderLogs();

    const logPane = el('div', { style: { display: 'none', flexDirection: 'column', gap: '8px' } },
      el('div', { class: 'rt-inline-composer' }, logDraftIn, el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: addLogAction }, ICONS.plus(13), 'Añadir')),
      el('label', { style: { display: 'inline-flex', alignItems: 'center', gap: '7px', fontSize: '0.78rem', fontWeight: '700', cursor: 'pointer' } },
        pubChk, 'Visible en la consulta pública del cliente'
      ),
      el('div', { class: 'rt-chip-select' }, ...logFilterBtns),
      logHost
    );

    const switchTab = (tab) => {
      activeTab = tab;
      infoPane.style.display = tab === 'info' ? 'flex' : 'none';
      budPane.style.display = tab === 'budget' ? 'flex' : 'none';
      logPane.style.display = tab === 'logs' ? 'flex' : 'none';
      infoTabBtn.classList.toggle('is-active', tab === 'info');
      budTabBtn.classList.toggle('is-active', tab === 'budget');
      logTabBtn.classList.toggle('is-active', tab === 'logs');
    };
    infoTabBtn.addEventListener('click', () => switchTab('info'));
    budTabBtn.addEventListener('click', () => switchTab('budget'));
    logTabBtn.addEventListener('click', () => switchTab('logs'));
    switchTab(activeTab);

    const saveOrder = () => {
      S.clearFormErrors(infoPane);
      if (nameIn.value.trim().length < 2) { switchTab('info'); S.setFieldError(nameIn, 'Nombre requerido.'); return false; }
      if (phoneIn.value.replace(/\D/g, '').length < 7) { switchTab('info'); S.setFieldError(phoneIn, 'Teléfono inválido.'); return false; }
      if (!modelIn.value.trim()) { switchTab('info'); S.setFieldError(modelIn, 'Modelo requerido.'); return false; }

      const prevStatus = order.status;
      Object.assign(order, {
        clientName: nameIn.value.trim(), phone: phoneIn.value.trim(), category: catSel.value,
        brand: brandIn.value.trim(), model: modelIn.value.trim(), serial: serialIn.value.trim(),
        unlockNote: unlockIn.value.trim(), tech: techSel.value, status: statusSel.value,
        priority: prioSel.value, promisedDate: promIn.value || '',
        warrantyDays: Number(warSel.value) || 0, accessories: Array.from(localAcc),
        fault: faultIn.value.trim(), diagnosis: diagIn.value.trim(),
        discountPct: draftDisc,
        budgetItems: draftItems.map((i) => ({ type: i.type, desc: (i.desc || '').trim() || 'Concepto', qty: Math.max(1, Math.floor(Number(i.qty) || 1)), price: numNonNeg(i.price) }))
      });
      if (prevStatus !== order.status) {
        order.deliveredDate = order.status === 'delivered' ? S.todayISO() : '';
        addOrderLog(order, 'status', `Estado actualizado: ${STATUSES[prevStatus].label} → ${STATUSES[order.status].label}`, true);
      }
      if (order.status === 'waiting_part' && order.clientApproval === 'none' && order.budgetItems.length) {
        order.clientApproval = 'pending';
      }
      persist.orders();
      refreshOrdersOnly();
      return true;
    };

    const content = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '4px' } },
      el('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '5px', marginBottom: '6px' } },
        el('span', { class: 'rt-pill is-status', style: { '--st-color': STATUSES[order.status].color } }, STATUSES[order.status].label),
        el('span', { class: 'rt-pill' }, `Ingreso ${formatShortDate(order.intakeDate)}`),
        order.clientApproval === 'pending' ? el('span', { class: 'rt-pill is-approval' }, 'Presupuesto por aprobar') : null,
        order.clientApproval === 'approved' ? el('span', { class: 'rt-pill is-ok' }, 'Cliente aprobó') : null
      ),
      el('div', { class: 'rt-modal-tabs', role: 'tablist' }, infoTabBtn, budTabBtn, logTabBtn),
      infoPane, budPane, logPane
    );

    handle = S.openModal({
      title: `${order.id} · ${deviceTitle(order)}`,
      content,
      footer: [
        el('button', { type: 'button', class: 'btn btn-danger btn-sm', onClick: async () => {
          if (!await S.confirmDialog({ title: `¿Eliminar ${order.id}?`, message: `Se eliminará la orden de ${order.clientName}.`, confirmText: 'Eliminar', danger: true })) return;
          state.orders = state.orders.filter((x) => x.id !== order.id);
          persist.orders();
          if (handle) handle.close();
          refreshOrdersOnly();
          S.showToast(`Orden ${order.id} eliminada.`, 'info');
        } }, ICONS.trash(14), 'Borrar'),
        el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: () => {
          if (!saveOrder()) return;
          S.printNode(buildReceiptSheet(order, false), 'rt-receipt-sheet');
        } }, ICONS.print(14), 'Recibo'),
        el('button', { type: 'button', class: 'btn btn-wa btn-sm', onClick: () => {
          if (!saveOrder()) return;
          if (handle) handle.close();
          openWhatsAppTemplateModal(order);
        } }, ICONS.wa(14), 'WA'),
        el('button', { type: 'button', class: 'btn btn-primary btn-sm', onClick: () => {
          if (!saveOrder()) return;
          if (handle) handle.close();
          S.showToast(`Cambios guardados en ${order.id}.`, 'success');
        } }, ICONS.check(14), 'Guardar')
      ]
    });
  }

  function renderHeaderMetrics() {
    const active = state.orders.filter((o) => o.status !== 'delivered');
    const ready = state.orders.filter((o) => o.status === 'ready');
    const late = active.filter(isOverdue);
    const delivered = state.orders.filter((o) => o.status === 'delivered');

    const totalReceivable = round2(active.reduce((s, o) => s + calcBudget(o).balance, 0));
    const readyReceivable = round2(ready.reduce((s, o) => s + calcBudget(o).balance, 0));
    const totalCollected = round2(state.orders.reduce((s, o) => s + calcBudget(o).paid, 0));
    const priced = state.orders.map((o) => calcBudget(o).total).filter((t) => t > 0);
    const avgTicket = priced.length ? round2(priced.reduce((s, t) => s + t, 0) / priced.length) : 0;

    if (refs.wsChips) {
      clear(refs.wsChips);
      refs.wsChips.append(
        el('span', { class: 'rt-ws-chip' }, `Ticket prom. ${money(avgTicket)}`),
        el('span', { class: 'rt-ws-chip' }, `${state.settings.techs.length} técnicos`),
        el('span', { class: 'rt-ws-chip' }, `Garantía base ${state.settings.defaultWarrantyDays}d`)
      );
    }

    if (refs.kpiHost) {
      clear(refs.kpiHost);
      refs.kpiHost.append(
        el('div', { class: 'card kpi-card' },
          el('div', { class: 'kpi-label' }, 'Órdenes activas'),
          el('div', { class: 'kpi-value', style: { color: 'var(--accent-ink)' } }, String(active.length)),
          el('div', { class: 'kpi-sub' }, late.length ? `${late.length} atrasada(s) SLA` : 'Entregas al día')
        ),
        el('div', { class: 'card kpi-card', style: { borderTopColor: 'var(--rt-st-ready)' } },
          el('div', { class: 'kpi-label' }, 'Listos p/ retiro'),
          el('div', { class: 'kpi-value', style: { color: 'var(--rt-st-ready)' } }, String(ready.length)),
          el('div', { class: 'kpi-sub' }, `Saldo: ${money(readyReceivable)}`)
        ),
        el('div', { class: 'card kpi-card', style: { borderTopColor: totalReceivable > 0 ? 'var(--rt-st-waiting)' : 'var(--rt-st-delivered)' } },
          el('div', { class: 'kpi-label' }, 'Por cobrar'),
          el('div', { class: 'kpi-value', style: { color: totalReceivable > 0 ? 'var(--rt-st-waiting)' : 'var(--rt-st-delivered)' } }, money(totalReceivable)),
          el('div', { class: 'kpi-sub' }, 'En órdenes abiertas')
        ),
        el('div', { class: 'card kpi-card', style: { borderTopColor: 'var(--rt-st-delivered)' } },
          el('div', { class: 'kpi-label' }, 'Total cobrado'),
          el('div', { class: 'kpi-value', style: { color: 'var(--rt-st-delivered)' } }, money(totalCollected)),
          el('div', { class: 'kpi-sub' }, `${delivered.length} cerrada(s)`)
        )
      );
    }

    if (refs.flowHost) {
      clear(refs.flowHost);
      const total = Math.max(1, state.orders.length);
      const bar = el('div', { class: 'rt-flow-bar' });
      const legend = el('div', { class: 'rt-flow-legend' });
      STATUS_ORDER.forEach((stId) => {
        const st = STATUSES[stId];
        const count = state.orders.filter((o) => o.status === stId).length;
        if (count > 0) {
          bar.appendChild(el('div', {
            class: 'rt-flow-seg',
            title: `${st.label}: ${count}`,
            style: { width: `${Math.max(5, Math.round((count / total) * 100))}%`, background: st.color },
            onClick: () => {
              state.statusFilter = state.statusFilter === stId ? 'all' : stId;
              state.adminTab = 'orders';
              renderAll(false, true);
            }
          }));
        }
        legend.appendChild(el('button', {
          type: 'button',
          class: `rt-flow-item ${state.statusFilter === stId ? 'is-active' : ''}`,
          onClick: () => {
            state.statusFilter = state.statusFilter === stId ? 'all' : stId;
            state.adminTab = 'orders';
            renderAll(false, true);
          }
        }, el('span', { class: 'rt-dot', style: { background: st.color } }), el('strong', {}, st.short), ` ${count}`));
      });
      refs.flowHost.append(
        el('div', { class: 'rt-flow-top' },
          el('strong', {}, 'Flujo del taller (6 estados · toca para filtrar)'),
          el('span', { style: { color: 'var(--text-muted)' } }, `${state.orders.length} totales`)
        ),
        bar, legend
      );
    }

    if (refs.tabCount) refs.tabCount.textContent = String(active.length);
  }

  function buildStatusSelect(order) {
    const sel = makeSelect(STATUS_ORDER.map((id) => ({ value: id, label: STATUSES[id].label })), order.status, {
      class: 'rt-status-select', 'aria-label': `Estado de ${order.id}`
    });
    sel.addEventListener('click', (e) => e.stopPropagation());
    sel.addEventListener('change', (e) => {
      e.stopPropagation();
      const target = sel.value;
      sel.value = order.status;
      changeOrderStatus(order, target);
    });
    return sel;
  }

  function buildOrderCard(order) {
    const idx = STATUS_ORDER.indexOf(order.status);
    const st = STATUSES[order.status];
    const b = calcBudget(order);

    const prevBtn = el('button', { type: 'button', class: 'rt-mini-btn', 'aria-label': 'Etapa anterior' }, RT_ICONS.arrowLeft(14));
    prevBtn.disabled = idx <= 0;
    prevBtn.addEventListener('click', (e) => { e.stopPropagation(); if (idx > 0) changeOrderStatus(order, STATUS_ORDER[idx - 1]); });

    const nextBtn = el('button', { type: 'button', class: 'rt-mini-btn', 'aria-label': 'Siguiente etapa' }, RT_ICONS.arrowRight(14));
    nextBtn.disabled = idx >= STATUS_ORDER.length - 1;
    nextBtn.addEventListener('click', (e) => { e.stopPropagation(); if (idx < STATUS_ORDER.length - 1) changeOrderStatus(order, STATUS_ORDER[idx + 1]); });

    const recBtn = el('button', { type: 'button', class: 'rt-mini-btn', 'aria-label': 'Imprimir recibo' }, ICONS.print(13), 'Rec.');
    recBtn.addEventListener('click', (e) => { e.stopPropagation(); S.printNode(buildReceiptSheet(order, false), 'rt-receipt-sheet'); });

    const waBtn = el('button', { type: 'button', class: 'rt-mini-btn is-wa', 'aria-label': 'Notificar WhatsApp' }, ICONS.wa(13), 'WA');
    waBtn.addEventListener('click', (e) => { e.stopPropagation(); openWhatsAppTemplateModal(order); });

    const miniSteps = el('div', { class: 'rt-mini-steps', 'aria-hidden': 'true' },
      ...STATUS_ORDER.map((_, sIdx) => el('div', { class: `rt-mini-step ${sIdx <= idx ? 'is-done' : ''}` }))
    );

    const card = el('article', { class: 'card rt-card', dataset: { status: order.status }, role: 'button', tabIndex: 0 },
      el('div', { class: 'rt-card-top' },
        el('div', { class: 'rt-folio-wrap' },
          el('span', { class: 'rt-cat-icon' }, catIcon(order.category, 17)),
          el('div', { class: 'rt-folio-meta' },
            el('div', { class: 'rt-folio-code' }, `${order.id} · ${order.category}`),
            el('div', { class: 'rt-device-name' }, deviceTitle(order)),
            el('div', { class: 'rt-client-line' }, `${order.clientName} · Téc. ${order.tech}`)
          )
        ),
        order.priority === 'high' ? el('span', { class: 'rt-pill is-danger' }, 'Urgente') : null
      ),
      el('div', { class: 'rt-fault-text' }, order.fault),
      miniSteps,
      el('div', { class: 'rt-pills-row' },
        el('span', { class: 'rt-pill is-status' }, st.label),
        isOverdue(order) ? el('span', { class: 'rt-pill is-danger' }, RT_ICONS.clock(11), `Atras. ${formatShortDate(order.promisedDate)}`) : null,
        (!isOverdue(order) && order.status !== 'delivered' && order.promisedDate)
          ? el('span', { class: `rt-pill ${isDueToday(order) ? 'is-warn' : ''}` }, RT_ICONS.clock(11), isDueToday(order) ? 'Entrega hoy' : `Est. ${formatShortDate(order.promisedDate)}`)
          : null,
        order.clientApproval === 'pending' ? el('span', { class: 'rt-pill is-approval' }, 'Por aprobar') : null,
        order.clientApproval === 'approved' && order.status === 'waiting_part' ? el('span', { class: 'rt-pill is-ok' }, 'Aprobado') : null,
        order.status === 'delivered' && order.warrantyDays > 0 ? el('span', { class: 'rt-pill is-ok' }, RT_ICONS.shield(11), `${order.warrantyDays}d gar.`) : null
      ),
      el('div', { class: 'rt-money-strip' },
        el('div', { class: 'rt-money-cell' }, el('span', {}, 'Total'), el('strong', {}, b.total > 0 ? money(b.total) : 'A cotizar')),
        el('div', { class: 'rt-money-cell is-paid' }, el('span', {}, 'Abonado'), el('strong', {}, money(b.paid))),
        el('div', { class: `rt-money-cell ${b.balance > 0 ? 'is-due' : 'is-paid'}` },
          el('span', {}, 'Saldo'), el('strong', {}, b.total > 0 ? (b.balance > 0 ? money(b.balance) : 'Pagado') : '—')
        )
      ),
      el('div', { class: 'rt-card-controls' },
        buildStatusSelect(order),
        el('div', { class: 'rt-ctrl-grid' }, prevBtn, nextBtn, recBtn, waBtn)
      )
    );

    card.addEventListener('click', () => { state.guide.openedOrder = true; persist.guide(); openOrderDetailModal(order, 'info'); });
    card.addEventListener('keydown', (e) => { if (e.target === card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openOrderDetailModal(order, 'info'); } });
    return card;
  }

  function refreshOrdersOnly() {
    renderHeaderMetrics();
    if (!refs.ordersHost) return;
    const list = getFilteredOrders();
    clear(refs.ordersHost);

    if (!list.length) {
      refs.ordersHost.appendChild(el('div', { class: 'card empty-state' }, RT_ICONS.wrench(32), el('strong', {}, 'No hay órdenes con estos filtros')));
      return;
    }

    if (state.viewMode === 'list') {
      refs.ordersHost.appendChild(el('div', { class: 'rt-list' },
        ...list.map((o) => {
          const b = calcBudget(o);
          const row = el('article', { class: 'card rt-list-row', dataset: { status: o.status } },
            el('div', { class: 'rt-list-main' },
              el('div', { style: { display: 'flex', alignItems: 'center', gap: '7px', flexWrap: 'wrap' } },
                el('span', { class: 'rt-folio-code' }, o.id),
                el('strong', { style: { fontSize: '0.9rem' } }, deviceTitle(o)),
                el('span', { class: 'rt-pill is-status', style: { '--st-color': STATUSES[o.status].color } }, STATUSES[o.status].short),
                isOverdue(o) ? el('span', { class: 'rt-pill is-danger' }, 'Atrasada') : null
              ),
              el('div', { style: { fontSize: '0.78rem', color: 'var(--text-muted)', overflowWrap: 'anywhere' } },
                `${o.clientName} · ${o.category} · Téc. ${o.tech} · Total ${b.total > 0 ? money(b.total) : 'A cotizar'} · ` +
                `${b.balance > 0 ? `Saldo ${money(b.balance)}` : (b.total > 0 ? 'Pagado' : 'Sin saldo')}`
              )
            ),
            el('div', { class: 'rt-list-actions' },
              buildStatusSelect(o),
              el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: (e) => { e.stopPropagation(); S.printNode(buildReceiptSheet(o, false), 'rt-receipt-sheet'); } }, ICONS.print(13), 'Rec.'),
              el('button', { type: 'button', class: 'btn btn-wa btn-sm', onClick: (e) => { e.stopPropagation(); openWhatsAppTemplateModal(o); } }, ICONS.wa(13), 'WA')
            )
          );
          row.addEventListener('click', () => openOrderDetailModal(o, 'info'));
          return row;
        })
      ));
      return;
    }

    refs.ordersHost.appendChild(el('div', { class: 'rt-grid' }, ...list.map(buildOrderCard)));
  }

  // tabs admin
  function renderOrdersTab(container) {
    const searchIn = el('input', {
      type: 'search', class: 'input rt-search-in',
      placeholder: 'Buscar OT, cliente, marca, IMEI, falla...',
      value: state.searchQuery, 'aria-label': 'Buscar órdenes',
      onInput: (e) => { state.searchQuery = e.target.value; refreshOrdersOnly(); }
    });
    const stSel = makeSelect([{ value: 'all', label: 'Todo estado' }, ...STATUS_ORDER.map((id) => ({ value: id, label: STATUSES[id].label }))], state.statusFilter,
      { 'aria-label': 'Estado', onChange: (e) => { state.statusFilter = e.target.value; refreshOrdersOnly(); } });
    const catSel = makeSelect([{ value: 'all', label: 'Toda categoría' }, ...CATEGORIES.map((c) => ({ value: c, label: c }))], state.catFilter,
      { 'aria-label': 'Categoría', onChange: (e) => { state.catFilter = e.target.value; refreshOrdersOnly(); } });
    const techSel = makeSelect([{ value: 'all', label: 'Todo técnico' }, ...state.settings.techs.map((t) => ({ value: t, label: t }))], state.techFilter,
      { 'aria-label': 'Técnico', onChange: (e) => { state.techFilter = e.target.value; refreshOrdersOnly(); } });
    const sortSel = makeSelect([
      { value: 'urgency', label: 'Orden: Urgencia' },
      { value: 'newest', label: 'Más recientes' },
      { value: 'balance', label: 'Mayor saldo' },
      { value: 'total', label: 'Mayor total' }
    ], state.sortBy, { 'aria-label': 'Ordenar', onChange: (e) => { state.sortBy = e.target.value; refreshOrdersOnly(); } });

    const lateBtn = el('button', {
      type: 'button', class: `rt-flag-btn ${state.onlyLateFilter ? 'is-active' : ''}`,
      onClick: () => { state.onlyLateFilter = !state.onlyLateFilter; lateBtn.classList.toggle('is-active', state.onlyLateFilter); refreshOrdersOnly(); }
    }, RT_ICONS.clock(12), 'Atrasadas');
    const dueBtn = el('button', {
      type: 'button', class: `rt-flag-btn ${state.onlyDueFilter ? 'is-active-warn' : ''}`,
      onClick: () => { state.onlyDueFilter = !state.onlyDueFilter; dueBtn.classList.toggle('is-active-warn', state.onlyDueFilter); refreshOrdersOnly(); }
    }, 'Con saldo');
    const clearBtn = el('button', {
      type: 'button', class: 'rt-flag-btn',
      onClick: () => {
        state.searchQuery = ''; state.statusFilter = 'all'; state.catFilter = 'all';
        state.techFilter = 'all'; state.onlyLateFilter = false; state.onlyDueFilter = false; state.sortBy = 'urgency';
        renderAll(false, true);
      }
    }, 'Limpiar');

    const cardsBtn = el('button', { type: 'button', class: `seg-btn ${state.viewMode === 'cards' ? 'is-active' : ''}` }, RT_ICONS.grid(14), 'Tarjetas');
    const listBtn = el('button', { type: 'button', class: `seg-btn ${state.viewMode === 'list' ? 'is-active' : ''}` }, RT_ICONS.list(14), 'Lista');
    cardsBtn.addEventListener('click', () => { state.viewMode = 'cards'; cardsBtn.classList.add('is-active'); listBtn.classList.remove('is-active'); refreshOrdersOnly(); });
    listBtn.addEventListener('click', () => { state.viewMode = 'list'; listBtn.classList.add('is-active'); cardsBtn.classList.remove('is-active'); refreshOrdersOnly(); });

    const ordersHost = el('div', { style: { minWidth: '0' } });
    refs.ordersHost = ordersHost;

    container.append(
      el('div', { class: 'section-bar' },
        el('strong', { style: { fontSize: '0.96rem' } }, 'Órdenes de servicio'),
        el('div', { class: 'rt-section-actions' },
          el('div', { class: 'segmented' }, cardsBtn, listBtn),
          el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: () => exportOrdersCSV(getFilteredOrders()) }, ICONS.download(14), 'CSV')
        )
      ),
      el('div', { class: 'rt-toolbar' },
        el('div', { class: 'rt-search-wrap' }, RT_ICONS.search(14), searchIn),
        stSel, catSel, techSel, sortSel,
        el('div', { class: 'rt-toolbar-flags' }, lateBtn, dueBtn, hasActiveFilters() ? clearBtn : null)
      ),
      ordersHost
    );

    refreshOrdersOnly();
  }

  function buildDonutSVG(segments, size = 146, stroke = 18) {
    const ns = 'http://www.w3.org/2000/svg';
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    const total = segments.reduce((s, seg) => s + seg.value, 0);
    const root = document.createElementNS(ns, 'svg');
    root.setAttribute('viewBox', `0 0 ${size} ${size}`);
    root.setAttribute('width', String(size));
    root.setAttribute('height', String(size));

    const bg = document.createElementNS(ns, 'circle');
    bg.setAttribute('cx', String(size / 2)); bg.setAttribute('cy', String(size / 2));
    bg.setAttribute('r', String(r)); bg.setAttribute('fill', 'none');
    bg.setAttribute('stroke', 'var(--rt-track)'); bg.setAttribute('stroke-width', String(stroke));
    root.appendChild(bg);

    let offset = 0;
    if (total > 0) {
      segments.forEach((seg) => {
        if (seg.value <= 0) return;
        const dash = (seg.value / total) * c;
        const arc = document.createElementNS(ns, 'circle');
        arc.setAttribute('cx', String(size / 2)); arc.setAttribute('cy', String(size / 2));
        arc.setAttribute('r', String(r)); arc.setAttribute('fill', 'none');
        arc.setAttribute('stroke', seg.color); arc.setAttribute('stroke-width', String(stroke));
        arc.setAttribute('stroke-dasharray', `${dash} ${c - dash}`);
        arc.setAttribute('stroke-dashoffset', String(-offset));
        arc.setAttribute('transform', `rotate(-90 ${size / 2} ${size / 2})`);
        root.appendChild(arc);
        offset += dash;
      });
    }
    return root;
  }

  function renderMetricsTab(container) {
    const collected = round2(state.orders.reduce((s, o) => s + calcBudget(o).paid, 0));
    const receivable = round2(state.orders.reduce((s, o) => s + calcBudget(o).balance, 0));
    const billed = round2(collected + receivable);

    const donutSegs = [
      { label: 'Cobrado', value: collected, color: '#15803d' },
      { label: 'Saldo por cobrar', value: receivable, color: '#d97706' }
    ];
    const donutCard = el('article', { class: 'card rt-panel-card' },
      el('div', { class: 'rt-panel-title' }, el('span', {}, 'Cobranza del taller'), el('span', { class: 'badge badge-info' }, `${state.orders.length} órdenes`)),
      el('div', { class: 'rt-donut-wrap' },
        el('div', { class: 'rt-donut-box' },
          buildDonutSVG(donutSegs),
          el('div', { class: 'rt-donut-center' },
            el('div', { style: { fontSize: '0.66rem', color: 'var(--text-muted)', fontWeight: '700' } }, 'FACTURADO'),
            el('strong', { style: { fontSize: '0.96rem', overflowWrap: 'anywhere' } }, money(billed))
          )
        ),
        el('div', { class: 'rt-donut-legend' },
          ...donutSegs.map((seg) => el('div', { class: 'rt-legend-row' },
            el('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px' } }, el('span', { class: 'rt-dot', style: { background: seg.color } }), seg.label),
            el('strong', {}, money(seg.value))
          ))
        )
      )
    );

    const maxSt = Math.max(1, ...STATUS_ORDER.map((id) => state.orders.filter((o) => o.status === id).length));
    const stageCard = el('article', { class: 'card rt-panel-card' },
      el('div', { class: 'rt-panel-title' }, el('span', {}, 'Órdenes por etapa')),
      el('div', { class: 'rt-bar-list' },
        ...STATUS_ORDER.map((id) => {
          const items = state.orders.filter((o) => o.status === id);
          const sum = round2(items.reduce((s, o) => s + calcBudget(o).total, 0));
          return el('div', { class: 'rt-bar-item' },
            el('div', { class: 'rt-bar-head' }, el('strong', {}, `${STATUSES[id].label} (${items.length})`), el('span', { style: { color: 'var(--text-muted)' } }, money(sum))),
            el('div', { class: 'rt-bar-track' }, el('div', { class: 'rt-bar-fill', style: { width: `${Math.round((items.length / maxSt) * 100)}%`, background: STATUSES[id].color } }))
          );
        })
      )
    );

    const maxCat = Math.max(1, ...CATEGORIES.map((c) => state.orders.filter((o) => o.category === c).reduce((s, o) => s + calcBudget(o).total, 0)));
    const catCard = el('article', { class: 'card rt-panel-card' },
      el('div', { class: 'rt-panel-title' }, el('span', {}, 'Ingresos por categoría')),
      el('div', { class: 'rt-bar-list' },
        ...CATEGORIES.map((c) => {
          const arr = state.orders.filter((o) => o.category === c);
          const tot = round2(arr.reduce((s, o) => s + calcBudget(o).total, 0));
          return el('div', { class: 'rt-bar-item' },
            el('div', { class: 'rt-bar-head' }, el('strong', {}, `${c} (${arr.length})`), el('span', { style: { color: 'var(--text-muted)' } }, money(tot))),
            el('div', { class: 'rt-bar-track' }, el('div', { class: 'rt-bar-fill', style: { width: `${Math.round((tot / maxCat) * 100)}%`, background: '#0284c7' } }))
          );
        })
      )
    );

    const maxTech = Math.max(1, ...state.settings.techs.map((t) => state.orders.filter((o) => o.tech === t).length));
    const techCard = el('article', { class: 'card rt-panel-card' },
      el('div', { class: 'rt-panel-title' }, el('span', {}, 'Carga por técnico')),
      el('div', { class: 'rt-bar-list' },
        ...state.settings.techs.map((t) => {
          const arr = state.orders.filter((o) => o.tech === t);
          const open = arr.filter((o) => o.status !== 'delivered').length;
          return el('div', { class: 'rt-bar-item' },
            el('div', { class: 'rt-bar-head' }, el('strong', {}, t), el('span', { style: { color: 'var(--text-muted)' } }, `${open} activa(s) / ${arr.length} total`)),
            el('div', { class: 'rt-bar-track' }, el('div', { class: 'rt-bar-fill', style: { width: `${Math.round((arr.length / maxTech) * 100)}%` } }))
          );
        })
      )
    );

    const focusList = state.orders.filter((o) => isOverdue(o) || o.status === 'ready' || o.clientApproval === 'pending');
    const alertsCard = el('article', { class: 'card rt-panel-card', style: { gridColumn: '1 / -1' } },
      el('div', { class: 'rt-panel-title' }, el('span', {}, 'Atención inmediata (atrasadas, listas o por aprobar)'), el('span', { class: `badge ${focusList.length ? 'badge-warning' : 'badge-success'}` }, String(focusList.length))),
      focusList.length
        ? el('div', { style: { display: 'flex', flexDirection: 'column', gap: '7px' } },
            ...focusList.map((o) => el('div', { class: `rt-alert-row ${isOverdue(o) ? 'is-overdue' : ''}` },
              el('div', { style: { minWidth: '0', flex: '1 1 180px' } },
                el('strong', { style: { display: 'block', overflowWrap: 'anywhere' } }, `${o.id} · ${deviceTitle(o)} (${o.clientName})`),
                el('span', { class: 'field-hint' },
                  isOverdue(o) ? `Atrasada desde ${formatShortDate(o.promisedDate)}` : o.status === 'ready' ? `Lista para retiro · Saldo ${money(calcBudget(o).balance)}` : 'Esperando aprobación del presupuesto'
                )
              ),
              el('div', { style: { display: 'flex', gap: '5px' } },
                el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: () => openOrderDetailModal(o, 'budget') }, 'Ver'),
                el('button', { type: 'button', class: 'btn btn-wa btn-sm', onClick: () => openWhatsAppTemplateModal(o) }, ICONS.wa(13))
              )
            ))
          )
        : el('div', { class: 'field-hint' }, 'Todo en orden, no hay alertas urgentes.')
    );

    container.append(
      el('div', { class: 'section-bar' },
        el('strong', { style: { fontSize: '0.96rem' } }, 'Métricas del taller'),
        el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: () => exportOrdersCSV(state.orders, 'reporte-repairtrack') }, ICONS.download(14), 'Exportar reporte')
      ),
      el('div', { class: 'rt-analytics-grid' }, donutCard, stageCard, catCard, techCard, alertsCard)
    );
  }

  function renderTemplatesTab(container) {
    const sample = state.orders.find((o) => o.id === state.tplPreviewOrderId) || state.orders[0];
    let activeTextarea = null;
    const previewNodes = [];

    const ordSel = makeSelect(
      state.orders.length ? state.orders.map((o) => ({ value: o.id, label: `${o.id} · ${o.clientName}` })) : [{ value: '', label: 'Sin órdenes' }],
      sample ? sample.id : '', { 'aria-label': 'Orden de vista previa', style: { maxWidth: '230px' } }
    );
    ordSel.addEventListener('change', () => {
      state.tplPreviewOrderId = ordSel.value;
      const cur = state.orders.find((o) => o.id === state.tplPreviewOrderId) || sample;
      previewNodes.forEach(({ tpl, node }) => { node.textContent = interpolateTemplate(tpl.body, cur); });
    });

    const varBar = el('div', { class: 'rt-var-bar' },
      el('strong', {}, 'Insertar variable:'),
      ...TEMPLATE_VARS.map((tok) => el('button', {
        type: 'button', class: 'rt-var-chip',
        onClick: () => {
          const target = activeTextarea || container.querySelector('.rt-tpl-area');
          if (!target) return;
          const st = target.selectionStart ?? target.value.length;
          const en = target.selectionEnd ?? target.value.length;
          target.value = `${target.value.slice(0, st)}${tok}${target.value.slice(en)}`;
          target.dispatchEvent(new Event('input', { bubbles: true }));
          target.focus();
        }
      }, tok))
    );

    const grid = el('div', { class: 'rt-tpl-grid' });
    state.templates.forEach((tpl) => {
      const titleIn = el('input', { class: 'input', maxlength: 45, value: tpl.name });
      const bodyArea = el('textarea', { class: 'rt-textarea rt-tpl-area', maxlength: 500 });
      bodyArea.value = tpl.body;
      const preview = el('div', { class: 'rt-preview-box' }, interpolateTemplate(tpl.body, sample));
      previewNodes.push({ tpl, node: preview });

      titleIn.addEventListener('input', () => { tpl.name = titleIn.value; });
      bodyArea.addEventListener('focus', () => { activeTextarea = bodyArea; });
      bodyArea.addEventListener('input', () => {
        tpl.body = bodyArea.value;
        const cur = state.orders.find((o) => o.id === state.tplPreviewOrderId) || sample;
        preview.textContent = interpolateTemplate(bodyArea.value, cur);
      });

      grid.appendChild(el('article', { class: 'card rt-tpl-card' },
        el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' } },
          el('span', { class: 'rt-pill is-status', style: { '--st-color': STATUSES[tpl.stageHint]?.color || 'var(--accent)' } }, `Etapa: ${STATUSES[tpl.stageHint]?.label || 'General'}`),
          el('span', { class: 'field-hint' }, tpl.id)
        ),
        el('div', { class: 'field' }, el('label', {}, 'Nombre'), titleIn),
        el('div', { class: 'field' }, el('label', {}, 'Mensaje'), bodyArea),
        el('div', { class: 'field' }, el('label', {}, 'Vista previa en vivo'), preview),
        el('div', { style: { display: 'flex', justifyContent: 'flex-end' } },
          el('button', { type: 'button', class: 'btn btn-primary btn-sm', onClick: () => {
            if (!tpl.name.trim() || !tpl.body.trim()) { S.showToast('Completa nombre y texto.', 'warning'); return; }
            tpl.name = tpl.name.trim(); tpl.body = tpl.body.trim();
            persist.templates();
            S.showToast(`Plantilla "${tpl.name}" guardada.`, 'success');
          } }, ICONS.check(14), 'Guardar')
        )
      ));
    });

    container.append(
      el('div', { class: 'section-bar' },
        el('strong', { style: { fontSize: '0.96rem' } }, 'Plantillas WhatsApp (4 editables)'),
        el('div', { class: 'rt-section-actions' },
          ordSel,
          el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: async () => {
            if (!await S.confirmDialog({ title: '¿Restaurar plantillas?', message: 'Volverán al texto base recomendado.', confirmText: 'Restaurar', danger: false })) return;
            state.templates = buildDefaultTemplates(); persist.templates(); renderAll(false, true);
          } }, 'Base')
        )
      ),
      varBar, grid
    );
  }

  function renderSettingsTab(container) {
    const st = state.settings;
    const nameIn = el('input', { class: 'input', maxlength: 60, value: st.workshopName });
    const phoneIn = el('input', { class: 'input', maxlength: 30, value: st.phone });
    const addrIn = el('input', { class: 'input', maxlength: 120, value: st.address });
    const tagIn = el('input', { class: 'input', maxlength: 120, value: st.tagline });
    const currSel = makeSelect(CURRENCIES.map((c) => ({ value: c.symbol, label: c.label })), st.currency);
    const warSel = makeSelect([0, 15, 30, 60, 90].map((d) => ({ value: String(d), label: `${d} días` })), String(st.defaultWarrantyDays));
    const techsArea = el('textarea', { class: 'rt-textarea', style: { minHeight: '88px' } });
    techsArea.value = st.techs.join('\n');

    const card = el('div', { class: 'card rt-panel-card', style: { marginTop: '12px' } },
      el('strong', { style: { fontSize: '0.98rem' } }, 'Configuración del taller'),
      el('div', { class: 'rt-two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Nombre del taller ({taller}) *'), nameIn),
        el('div', { class: 'field' }, el('label', {}, 'Teléfono mostrador'), phoneIn)
      ),
      el('div', { class: 'field' }, el('label', {}, 'Dirección y horario (visible en recibos)'), addrIn),
      el('div', { class: 'field' }, el('label', {}, 'Subtítulo en consulta pública'), tagIn),
      el('div', { class: 'rt-two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Moneda'), currSel),
        el('div', { class: 'field' }, el('label', {}, 'Garantía por defecto'), warSel)
      ),
      el('div', { class: 'field' }, el('label', {}, 'Técnicos (uno por línea)'), techsArea),
      el('div', { style: { display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '8px', paddingTop: '8px', borderTop: '1px dashed var(--rt-border)' } },
        el('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '6px' } },
          el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: exportJSONBackup }, ICONS.download(14), 'Respaldo JSON'),
          el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: triggerImportJSON }, RT_ICONS.upload(14), 'Importar JSON')
        ),
        el('button', { type: 'button', class: 'btn btn-primary btn-sm', onClick: () => {
          S.clearFormErrors(card);
          if (!nameIn.value.trim()) { S.setFieldError(nameIn, 'Obligatorio.'); return; }
          const parsedTechs = techsArea.value.split('\n').map((x) => x.trim()).filter(Boolean);
          if (!parsedTechs.length) { S.setFieldError(techsArea, 'Agrega al menos 1 técnico.'); return; }
          Object.assign(st, {
            workshopName: nameIn.value.trim(), phone: phoneIn.value.trim(), address: addrIn.value.trim(),
            tagline: tagIn.value.trim(), currency: currSel.value,
            defaultWarrantyDays: Number(warSel.value) || 0, techs: Array.from(new Set(parsedTechs))
          });
          normalizeState(); persist.settings(); renderAll(false, true);
          S.showToast('Ajustes guardados.', 'success');
        } }, ICONS.check(14), 'Guardar ajustes')
      )
    );
    container.appendChild(card);
  }

  function renderAdminView(animate = true) {
    clear(fabRoot);
    const wrap = el('div', { class: animate ? 'view-enter' : '' });
    const guide = renderGuideCard();
    if (guide) wrap.appendChild(guide);

    const wsChips = el('div', { class: 'rt-ws-chips' });
    refs.wsChips = wsChips;
    wrap.appendChild(el('header', { class: 'rt-ws-header' },
      el('div', { class: 'rt-ws-brand' },
        el('span', { class: 'rt-ws-mark' }, initials(state.settings.workshopName || 'RT')),
        el('div', { class: 'rt-ws-meta' },
          el('h1', { class: 'rt-ws-title' }, `${state.settings.workshopName} · Taller`),
          wsChips
        )
      ),
      el('div', { class: 'rt-ws-actions' },
        el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: exportJSONBackup }, ICONS.download(14), 'Respaldo'),
        el('button', { type: 'button', class: 'btn btn-primary btn-sm', onClick: openNewOrderModal }, ICONS.plus(14), 'Nueva orden')
      )
    ));

    const kpiHost = el('section', { class: 'kpi-grid', 'aria-label': 'KPIs del taller' });
    const flowHost = el('section', { class: 'card rt-flow-card', 'aria-label': 'Estados' });
    refs.kpiHost = kpiHost; refs.flowHost = flowHost;
    wrap.append(kpiHost, flowHost);
    renderHeaderMetrics();

    const activeCount = state.orders.filter((o) => o.status !== 'delivered').length;
    const countSpan = el('span', { class: 'rt-tab-count' }, String(activeCount));
    refs.tabCount = countSpan;

    wrap.appendChild(el('nav', { class: 'admin-tabs', role: 'tablist' },
      el('button', { type: 'button', role: 'tab', class: `admin-tab ${state.adminTab === 'orders' ? 'is-active' : ''}`, onClick: () => { state.adminTab = 'orders'; renderAll(false, false); } }, RT_ICONS.wrench(14), 'Órdenes', countSpan),
      el('button', { type: 'button', role: 'tab', class: `admin-tab ${state.adminTab === 'metrics' ? 'is-active' : ''}`, onClick: () => { state.adminTab = 'metrics'; state.guide.checkedMetrics = true; persist.guide(); renderAll(false, false); } }, RT_ICONS.chart(14), 'Métricas'),
      el('button', { type: 'button', role: 'tab', class: `admin-tab ${state.adminTab === 'templates' ? 'is-active' : ''}`, onClick: () => { state.adminTab = 'templates'; renderAll(false, false); } }, RT_ICONS.msg(14), 'Plantillas WA (4)'),
      el('button', { type: 'button', role: 'tab', class: `admin-tab ${state.adminTab === 'settings' ? 'is-active' : ''}`, onClick: () => { state.adminTab = 'settings'; renderAll(false, false); } }, ICONS.settings(14), 'Ajustes')
    ));

    const body = el('div', { style: { minWidth: '0' } });
    if (state.adminTab === 'orders') renderOrdersTab(body);
    else if (state.adminTab === 'metrics') renderMetricsTab(body);
    else if (state.adminTab === 'templates') renderTemplatesTab(body);
    else renderSettingsTab(body);

    wrap.appendChild(body);
    appRoot.appendChild(wrap);
  }

  // vista publica
  function findOrderByQuery(raw) {
    const clean = String(raw || '').trim().toUpperCase().replace(/\s+/g, '');
    if (!clean) return null;
    const exact = state.orders.find((o) => o.id.toUpperCase() === clean);
    if (exact) return exact;
    if (/^\d{4}$/.test(clean)) return state.orders.find((o) => o.id.toUpperCase() === `OT-${clean}`) || null;
    return null;
  }

  function renderClientLookupView(animate = true) {
    clear(fabRoot);
    const wrap = el('div', { class: animate ? 'view-enter' : '' });
    const resultHost = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } });

    const codeIn = el('input', {
      type: 'text', class: 'input', value: state.lookupQuery,
      placeholder: 'Ej: OT-1042', 'aria-label': 'Código de orden'
    });

    const renderResult = () => {
      clear(resultHost);
      const order = state.orders.find((o) => o.id === state.lookupOrderId);
      if (!order) {
        resultHost.appendChild(el('div', { class: 'card empty-state' },
          RT_ICONS.search(30),
          el('strong', {}, 'No encontramos esa orden'),
          el('span', { class: 'field-hint' }, 'Verifica el folio (ej: OT-1042) o selecciona uno de los códigos de prueba arriba.')
        ));
        return;
      }

      const idx = STATUS_ORDER.indexOf(order.status);
      const st = STATUSES[order.status];
      const b = calcBudget(order);
      const pubLogs = order.logs.filter((l) => l.pub);

      const callout = order.status === 'ready'
        ? el('div', { class: 'rt-banner-callout is-ready' }, `¡Tu ${deviceTitle(order)} está listo para retirar! Saldo al momento de la entrega: ${money(b.balance)}. Presenta tu código ${order.id}.`)
        : order.clientApproval === 'pending'
          ? el('div', { class: 'rt-banner-callout is-approval', style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px' } },
              el('span', { style: { flex: '1 1 200px' } }, `Presupuesto listo por ${money(b.total)}. Confirma para iniciar la reparación.`),
              el('button', { type: 'button', class: 'btn btn-primary btn-sm', onClick: async () => {
                if (!await S.confirmDialog({ title: `¿Aprobar presupuesto (${money(b.total)})?`, message: `Autorizas al taller a proceder con la reparación de ${deviceTitle(order)}.`, confirmText: 'Sí, aprobar', danger: false })) return;
                order.clientApproval = 'approved';
                addOrderLog(order, 'status', `Cliente aprobó el presupuesto de ${money(b.total)} desde consulta pública.`, true);
                state.pendingAlerts += 1;
                persist.orders(); persist.alerts();
                renderTopbar(); renderResult();
                S.showToast('Presupuesto aprobado. El taller fue notificado.', 'success');
              } }, ICONS.check(14), 'Aprobar presupuesto')
            )
          : el('div', { class: 'rt-banner-callout' }, st.desc);

      const stepper = el('div', { class: 'rt-stepper' },
        ...STATUS_ORDER.map((stId, sIdx) => {
          const done = sIdx < idx;
          const cur = sIdx === idx;
          return el('div', { class: `rt-step ${done ? 'is-done' : ''} ${cur ? 'is-current' : ''}` },
            el('div', { class: 'rt-step-dot' }, done ? '✓' : String(sIdx + 1)),
            el('div', { class: 'rt-step-text' }, el('strong', {}, STATUSES[stId].short), cur ? el('span', {}, 'Estado actual') : null)
          );
        })
      );

      const statusCard = el('section', { class: 'card rt-panel-card' },
        el('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' } },
          el('div', { style: { display: 'flex', alignItems: 'center', gap: '10px', minWidth: '0' } },
            el('span', { class: 'rt-cat-icon', style: { '--st-color': st.color, width: '40px', height: '40px' } }, catIcon(order.category, 20)),
            el('div', { style: { minWidth: '0' } },
              el('div', { class: 'rt-folio-code' }, `${order.id} · Tel. ${maskPhone(order.phone)}`),
              el('h2', { style: { margin: '2px 0 0', fontSize: '1.12rem', overflowWrap: 'anywhere' } }, deviceTitle(order)),
              el('div', { class: 'field-hint' }, `Cliente: ${order.clientName} · Técnico: ${order.tech}`)
            )
          ),
          el('span', { class: 'rt-pill is-status', style: { '--st-color': st.color, fontSize: '0.76rem', padding: '4px 10px' } }, st.label)
        ),
        callout,
        stepper,
        el('div', { class: 'rt-two-col', style: { marginTop: '4px', fontSize: '0.8rem' } },
          el('div', {}, el('span', { class: 'field-hint' }, 'Falla reportada'), el('div', { style: { fontWeight: '600', overflowWrap: 'anywhere' } }, order.fault)),
          el('div', {}, el('span', { class: 'field-hint' }, 'Entrega estimada / Garantía'),
            el('div', { style: { fontWeight: '600' } }, `${formatShortDate(order.promisedDate)} · ${order.warrantyDays > 0 ? `${order.warrantyDays} días gar.` : 'Estándar'}`)
          )
        )
      );

      const budgetCard = el('section', { class: 'card rt-panel-card' },
        el('div', { class: 'rt-panel-title' }, el('span', {}, 'Resumen de cuenta'), el('span', { class: `rt-pill ${b.balance > 0 ? 'is-warn' : 'is-ok'}` }, b.total > 0 ? (b.balance > 0 ? 'Saldo pendiente' : 'Pagado') : 'Pendiente')),
        order.budgetItems.length
          ? el('div', { style: { display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '0.82rem' } },
              ...order.budgetItems.map((it) => el('div', { style: { display: 'flex', justifyContent: 'space-between', gap: '8px', borderBottom: '1px solid var(--rt-border)', paddingBottom: '5px' } },
                el('span', { style: { overflowWrap: 'anywhere' } }, `${it.qty}x ${it.desc}`),
                el('strong', { style: { whiteSpace: 'nowrap' } }, money(it.qty * it.price))
              ))
            )
          : el('div', { class: 'field-hint' }, 'Tu equipo está en espera de diagnóstico técnico para emitir el presupuesto.'),
        el('div', { class: 'rt-totals-box' },
          el('div', { class: 'rt-total-line' }, el('span', {}, 'Total estimado'), el('strong', {}, b.total > 0 ? money(b.total) : 'A cotizar')),
          el('div', { class: 'rt-total-line' }, el('span', {}, 'Abonado'), el('strong', { style: { color: 'var(--rt-st-delivered)' } }, money(b.paid))),
          el('div', { class: 'rt-total-line is-due' }, el('span', {}, 'Saldo por pagar'), el('span', { style: { color: b.balance > 0 ? 'var(--rt-danger)' : 'var(--rt-st-delivered)' } }, b.total > 0 ? money(b.balance) : '—'))
        ),
        el('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '7px' } },
          el('button', { type: 'button', class: 'btn btn-secondary btn-sm', style: { flex: '1 1 130px' }, onClick: () => S.printNode(buildReceiptSheet(order, true), 'rt-receipt-sheet') }, ICONS.print(14), 'Comprobante'),
          el('button', { type: 'button', class: 'btn btn-wa btn-sm', style: { flex: '1 1 130px' }, onClick: () => {
            S.openWhatsAppModal({
              title: `Consultar ${order.id}`,
              subtitle: 'Mensaje prellenado para el taller.',
              message: `Hola ${state.settings.workshopName}, consulto sobre mi orden *${order.id}* (${deviceTitle(order)}). Estado actual: ${st.label}.`
            });
          } }, ICONS.wa(14), 'Consultar WA')
        )
      );

      const historyCard = el('section', { class: 'card rt-panel-card' },
        el('div', { class: 'rt-panel-title' }, el('span', {}, 'Actualizaciones públicas'), el('span', { class: 'field-hint' }, `${pubLogs.length} reg.`)),
        pubLogs.length
          ? el('div', { class: 'rt-notes-list' },
              ...pubLogs.map((l) => el('div', { class: 'rt-note-item' },
                el('div', { class: 'rt-note-time' }, formatLogTime(l.at)),
                el('div', {}, l.text)
              ))
            )
          : el('div', { class: 'field-hint' }, 'Aún no hay actualizaciones publicadas.')
      );

      resultHost.append(statusCard, el('div', { class: 'rt-client-grid' }, budgetCard, historyCard));
    };

    const runLookup = () => {
      const found = findOrderByQuery(codeIn.value);
      state.lookupQuery = codeIn.value.trim().toUpperCase();
      state.lookupOrderId = found ? found.id : '';
      renderResult();
      if (!found) S.showToast('Código no encontrado. Prueba OT-1041 a OT-1046.', 'warning');
    };
    codeIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); runLookup(); } });

    const quickChips = el('div', { class: 'rt-chip-select' },
      ...state.orders.slice(0, 6).map((o) => el('button', {
        type: 'button',
        class: `rt-chip ${state.lookupOrderId === o.id ? 'is-active' : ''}`,
        onClick: (e) => {
          state.lookupQuery = o.id; state.lookupOrderId = o.id; codeIn.value = o.id;
          Array.from(quickChips.children).forEach((b, i) => b.classList.toggle('is-active', state.orders[i]?.id === o.id));
          renderResult();
        }
      }, `${o.id} (${STATUSES[o.status].short})`))
    );

    wrap.append(
      el('section', { class: 'rt-hero' },
        el('div', {},
          el('div', { class: 'rt-eyebrow' }, `Seguimiento en línea · ${state.settings.workshopName}`),
          el('h1', { class: 'rt-hero-title' }, 'Consulta el estado de tu equipo'),
          el('p', { class: 'rt-hero-sub' }, `${state.settings.tagline}. Por privacidad, las notas internas y claves de desbloqueo no se muestran aquí.`)
        ),
        el('div', { class: 'rt-lookup-form' },
          codeIn,
          el('button', { type: 'button', class: 'btn btn-primary', onClick: runLookup }, RT_ICONS.search(15), 'Consultar')
        ),
        el('div', { style: { display: 'flex', flexDirection: 'column', gap: '5px' } },
          el('span', { class: 'field-hint' }, 'Códigos de prueba (toca cualquiera):'),
          quickChips
        )
      ),
      resultHost
    );

    renderResult();
    appRoot.appendChild(wrap);
  }

  function renderAll(animate = false, preserveScroll = false) {
    const sy = preserveScroll ? window.scrollY : 0;
    renderTopbar();
    clear(appRoot);
    if (state.role === 'admin') renderAdminView(animate);
    else renderClientLookupView(animate);
    renderFooter();
    if (preserveScroll) {
      try { window.scrollTo({ top: sy, behavior: 'instant' }); }
      catch { window.scrollTo(0, sy); }
    }
  }

  renderAll(true, false);
})();
