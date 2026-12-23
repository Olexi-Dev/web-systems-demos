(function () {
  'use strict';

  const S = window.Shared;
  const { el, clear, svg, ICONS, round2 } = S;

  const DB = S.StorageDB('lb_v1_');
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
  const SOURCES = ['WhatsApp', 'Instagram', 'Web', 'Referido', 'Local'];
  const LOST_REASONS = ['Precio', 'Sin respuesta', 'Competencia', 'Postergado', 'Sin presupuesto'];
  const DEFAULT_OWNERS = ['Olexi C.', 'Andrea P.', 'Diego R.'];
  const DEFAULT_TAGS = ['VIP', 'Urgente', 'Multi-sede', 'Recurrente', 'Pago 50/50'];
  const TEMPLATE_VARS = ['{nombre}', '{servicio}', '{monto}', '{empresa}', '{asesor}', '{folio}'];
  const AVATAR_PALETTE = ['#4338ca', '#0369a1', '#0f766e', '#9a3412', '#6d28d9', '#be123c', '#334155'];

  const STAGE_ORDER = ['new', 'contacted', 'quoted', 'won', 'lost'];
  const STAGES = {
    new: { id: 'new', label: 'Nuevo', badge: 'badge-info', defaultTplId: 'tpl-1', color: 'var(--lb-st-new)', hex: '#4f46e5', prob: 0.15 },
    contacted: { id: 'contacted', label: 'Contactado', badge: 'badge-neutral', defaultTplId: 'tpl-2', color: 'var(--lb-st-contacted)', hex: '#0284c7', prob: 0.35 },
    quoted: { id: 'quoted', label: 'Cotizado', badge: 'badge-warning', defaultTplId: 'tpl-3', color: 'var(--lb-st-quoted)', hex: '#d97706', prob: 0.65 },
    won: { id: 'won', label: 'Ganado', badge: 'badge-success', defaultTplId: 'tpl-4', color: 'var(--lb-st-won)', hex: '#15803d', prob: 1 },
    lost: { id: 'lost', label: 'Perdido', badge: 'badge-danger', defaultTplId: 'tpl-2', color: 'var(--lb-st-lost)', hex: '#b91c1c', prob: 0 }
  };
  const ACTIVE_STAGES = new Set(['new', 'contacted', 'quoted']);
  const PRIORITIES = {
    high: { id: 'high', label: 'Alta', badge: 'badge-danger' },
    medium: { id: 'medium', label: 'Media', badge: 'badge-warning' },
    low: { id: 'low', label: 'Baja', badge: 'badge-neutral' }
  };
  const SERVICE_HINTS = {
    'Tienda web + catálogo WA': 'Desde $350',
    'Agenda de citas online': 'Desde $240',
    'CRM de pacientes + WA': 'Desde $480',
    'Inventario + POS ligero': 'Desde $550',
    'Landing page + embudo leads': 'Desde $220',
    'Sistema de órdenes y estatus': 'Desde $340'
  };

  const CRM_ICONS = {
    kanban: (s = 15) => svg('0 0 24 24', [
      ['rect', { x: 3, y: 4, width: 5, height: 16, rx: 1 }],
      ['rect', { x: 10, y: 4, width: 5, height: 11, rx: 1 }],
      ['rect', { x: 17, y: 4, width: 4, height: 14, rx: 1 }]
    ], { size: s }),
    list: (s = 15) => svg('0 0 24 24', [['path', { d: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01' }]], { size: s }),
    chart: (s = 15) => svg('0 0 24 24', [
      ['path', { d: 'M4 20h16' }],
      ['rect', { x: 6, y: 12, width: 3, height: 8, rx: 0.5 }],
      ['rect', { x: 11, y: 7, width: 3, height: 13, rx: 0.5 }],
      ['rect', { x: 16, y: 10, width: 3, height: 10, rx: 0.5 }]
    ], { size: s }),
    search: (s = 15) => svg('0 0 24 24', [['circle', { cx: 11, cy: 11, r: 7 }], ['path', { d: 'M20 20l-3.5-3.5' }]], { size: s }),
    arrowLeft: (s = 14) => svg('0 0 24 24', [['path', { d: 'M15 18l-6-6 6-6' }]], { size: s }),
    arrowRight: (s = 14) => svg('0 0 24 24', [['path', { d: 'M9 18l6-6-6-6' }]], { size: s }),
    clock: (s = 12) => svg('0 0 24 24', [['circle', { cx: 12, cy: 12, r: 9 }], ['path', { d: 'M12 7v5l3 2' }]], { size: s }),
    msg: (s = 15) => svg('0 0 24 24', [['path', { d: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' }]], { size: s }),
    quote: (s = 13) => svg('0 0 24 24', [['rect', { x: 4, y: 3, width: 16, height: 18, rx: 2 }], ['path', { d: 'M8 8h8M8 12h8M8 16h5' }]], { size: s }),
    checkSq: (s = 12) => svg('0 0 24 24', [['rect', { x: 3, y: 3, width: 18, height: 18, rx: 3 }], ['path', { d: 'M8 12l3 3 5-6' }]], { size: s }),
    stack: (s = 13) => svg('0 0 24 24', [['path', { d: 'M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5' }]], { size: s }),
    upload: (s = 14) => svg('0 0 24 24', [['path', { d: 'M12 16V4M7 9l5-5 5 5M4 20h16' }]], { size: s })
  };

  // utilidades puras
  const isFinePointer = () => Boolean(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);
  const mobileMQ = window.matchMedia ? window.matchMedia('(max-width: 679px)') : null;
  const isMobileBoard = () => Boolean(mobileMQ && mobileMQ.matches);

  function parseISODateLocal(dateStr) {
    const [y, m, d] = String(dateStr || '').split('-').map(Number);
    return (!y || !m || !d) ? null : new Date(y, m - 1, d);
  }
  function formatShortDate(dateStr) {
    const d = parseISODateLocal(dateStr);
    return d ? `${String(d.getDate()).padStart(2, '0')} ${MONTHS_SHORT[d.getMonth()]}` : 'Sin fecha';
  }
  function formatNoteTime(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return `${String(d.getDate()).padStart(2, '0')} ${MONTHS_SHORT[d.getMonth()]} · ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }
  function daysSince(iso) {
    const t = new Date(iso).getTime();
    if (!Number.isFinite(t)) return 0;
    return Math.max(0, Math.floor((Date.now() - t) / 86400000));
  }
  function initials(name) {
    return String(name || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0] || '').join('').toUpperCase();
  }
  function avatarColor(str) {
    let h = 0;
    const s = String(str || 'x');
    for (let i = 0; i < s.length; i += 1) h = ((h << 5) - h) + s.charCodeAt(i);
    return AVATAR_PALETTE[Math.abs(h) % AVATAR_PALETTE.length];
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

  function buildDefaultTemplates() {
    return [
      {
        id: 'tpl-1', name: '1. Primer contacto', stageHint: 'new',
        body: 'Hola {nombre}, te escribe {asesor} de {empresa} por tu consulta *{folio}* sobre *{servicio}*. ¿Tienes 2 minutos para confirmar alcance y prepararte una propuesta?'
      },
      {
        id: 'tpl-2', name: '2. Seguimiento rápido', stageHint: 'contacted',
        body: 'Hola {nombre}, ¿cómo vas? Soy {asesor} de {empresa}. Retomamos tu solicitud de {servicio} ({folio}). ¿Te funciona agendar una revisión hoy o mañana?'
      },
      {
        id: 'tpl-3', name: '3. Revisión de cotización', stageHint: 'quoted',
        body: 'Hola {nombre}, te compartimos el resumen de tu propuesta {folio} para {servicio} por *{monto}* ({empresa}). ¿Aprobamos este alcance o ajustamos algún módulo?'
      },
      {
        id: 'tpl-4', name: '4. Bienvenida / cierre ganado', stageHint: 'won',
        body: '¡Gracias por confiar en {empresa}, {nombre}! Confirmamos el arranque de *{servicio}* ({monto} · ref. {folio}). {asesor} te enviará el plan de inicio por aquí.'
      }
    ];
  }

  function buildSeedData() {
    const today = S.todayISO();
    const yesterday = S.addDaysISO(-1);
    const twoDaysAgo = S.addDaysISO(-2);
    const inTwoDays = S.addDaysISO(2);
    const inFiveDays = S.addDaysISO(5);
    const now = Date.now();
    const hr = 3600000;

    const leads = [
      {
        id: 'LD-401', name: 'Ricardo Mendoza', company: 'Distribuidora El Norte', phone: '0414-5550188',
        service: 'Tienda web + catálogo WA', value: 420, stage: 'new', priority: 'high',
        source: 'Instagram', owner: 'Olexi C.', tags: ['VIP', 'Urgente'], followUpDate: today, lostReason: '',
        tasks: [
          { id: 't-1', text: 'Pedir lista de categorías y SKUs', done: true },
          { id: 't-2', text: 'Enviar demo interactiva de catálogo', done: false },
          { id: 't-3', text: 'Preparar cotización base', done: false }
        ],
        quoteDiscount: 0,
        quoteItems: [{ desc: 'Catálogo web móvil + carrito WA', qty: 1, price: 320 }, { desc: 'Carga inicial (80 productos)', qty: 1, price: 100 }],
        createdAt: new Date(now - hr * 18).toISOString(), updatedAt: new Date(now - hr * 3).toISOString(),
        notes: [
          { id: 'n-1', at: new Date(now - hr * 18).toISOString(), type: 'note', text: 'Llegó por anuncio de catálogo. Maneja ~80 SKUs y vende al mayor.' },
          { id: 'n-1b', at: new Date(now - hr * 3).toISOString(), type: 'task', text: 'Tarea completada: Pedir lista de categorías y SKUs' }
        ]
      },
      {
        id: 'LD-402', name: 'Gabriela Núñez', company: 'Óptica Visión Clara', phone: '0424-5550412',
        service: 'Agenda de citas online', value: 260, stage: 'new', priority: 'medium',
        source: 'WhatsApp', owner: 'Andrea P.', tags: ['Multi-sede'], followUpDate: inTwoDays, lostReason: '',
        tasks: [{ id: 't-4', text: 'Confirmar horarios de las 2 sedes', done: false }],
        quoteDiscount: 0, quoteItems: [],
        createdAt: new Date(now - hr * 30).toISOString(), updatedAt: new Date(now - hr * 6).toISOString(),
        notes: [{ id: 'n-2', at: new Date(now - hr * 6).toISOString(), type: 'note', text: 'Consulta para 2 sedes con recordatorio automático por WhatsApp.' }]
      },
      {
        id: 'LD-403', name: 'Héctor Villalobos', company: 'Taller Mecánico V8', phone: '0412-5550931',
        service: 'Sistema de órdenes y estatus', value: 380, stage: 'new', priority: 'low',
        source: 'Web', owner: 'Diego R.', tags: [], followUpDate: inFiveDays, lostReason: '',
        tasks: [], quoteDiscount: 0, quoteItems: [],
        createdAt: new Date(now - hr * 50).toISOString(), updatedAt: new Date(now - hr * 12).toISOString(),
        notes: []
      },
      {
        id: 'LD-404', name: 'Patricia León', company: 'Clínica Dental Sonrisa', phone: '0412-5550265',
        service: 'CRM de pacientes + WA', value: 590, stage: 'contacted', priority: 'high',
        source: 'Referido', owner: 'Olexi C.', tags: ['VIP', 'Pago 50/50'], followUpDate: yesterday, lostReason: '',
        tasks: [
          { id: 't-5', text: 'Llamada de levantamiento', done: true },
          { id: 't-6', text: 'Enviar propuesta con flujo WA', done: false }
        ],
        quoteDiscount: 5,
        quoteItems: [{ desc: 'Módulo pacientes + pipeline WA', qty: 1, price: 480 }, { desc: 'Importación Excel histórico', qty: 1, price: 140 }],
        createdAt: new Date(now - hr * 96).toISOString(), updatedAt: new Date(now - hr * 18).toISOString(),
        notes: [
          { id: 'n-3', at: new Date(now - hr * 96).toISOString(), type: 'note', text: 'Recomendada por Dr. Salcedo. 4 odontólogos.' },
          { id: 'n-4', at: new Date(now - hr * 18).toISOString(), type: 'wa', text: 'Plantilla enviada: 1. Primer contacto' }
        ]
      },
      {
        id: 'LD-405', name: 'Javier Carrillo', company: 'Inmobiliaria Costa Azul', phone: '0416-5550644',
        service: 'Landing page + embudo leads', value: 310, stage: 'contacted', priority: 'medium',
        source: 'Instagram', owner: 'Andrea P.', tags: ['Urgente'], followUpDate: today, lostReason: '',
        tasks: [{ id: 't-7', text: 'Compartir ejemplos de formularios', done: true }, { id: 't-8', text: 'Confirmar dominio y hosting', done: false }],
        quoteDiscount: 0, quoteItems: [],
        createdAt: new Date(now - hr * 80).toISOString(), updatedAt: new Date(now - hr * 20).toISOString(),
        notes: [{ id: 'n-5', at: new Date(now - hr * 20).toISOString(), type: 'note', text: 'Pidió ver ejemplos de captación móvil.' }]
      },
      {
        id: 'LD-406', name: 'Daniela Franco', company: 'Suministros Soluciones Pro', phone: '0414-5550780',
        service: 'Inventario + POS ligero', value: 780, stage: 'quoted', priority: 'high',
        source: 'Web', owner: 'Olexi C.', tags: ['VIP', 'Multi-sede', 'Pago 50/50'], followUpDate: twoDaysAgo, lostReason: '',
        tasks: [
          { id: 't-9', text: 'Demo guiada de POS y stock', done: true },
          { id: 't-10', text: 'Proforma enviada (50/50)', done: true },
          { id: 't-11', text: 'Confirmar aprobación de gerencia', done: false }
        ],
        quoteDiscount: 0,
        quoteItems: [{ desc: 'Inventario + POS web single-tenant', qty: 1, price: 580 }, { desc: 'Capacitación equipo (2 sesiones)', qty: 2, price: 100 }],
        createdAt: new Date(now - hr * 140).toISOString(), updatedAt: new Date(now - hr * 24).toISOString(),
        notes: [
          { id: 'n-6', at: new Date(now - hr * 40).toISOString(), type: 'stage', text: 'Etapa cambiada: Contactado → Cotizado' },
          { id: 'n-7', at: new Date(now - hr * 24).toISOString(), type: 'quote', text: 'Proforma emitida por $780.00 (2 líneas)' }
        ]
      },
      {
        id: 'LD-407', name: 'Tomás Alvarado', company: 'Academia Ritmo & Voz', phone: '0424-5550520',
        service: 'Agenda de citas online', value: 290, stage: 'quoted', priority: 'medium',
        source: 'Referido', owner: 'Diego R.', tags: ['Recurrente'], followUpDate: inTwoDays, lostReason: '',
        tasks: [{ id: 't-12', text: 'Validar clases grupales vs individuales', done: false }],
        quoteDiscount: 0,
        quoteItems: [{ desc: 'Sistema de reservas + horarios', qty: 1, price: 290 }],
        createdAt: new Date(now - hr * 110).toISOString(), updatedAt: new Date(now - hr * 15).toISOString(),
        notes: [{ id: 'n-8', at: new Date(now - hr * 15).toISOString(), type: 'wa', text: 'Plantilla enviada: 3. Revisión de cotización' }]
      },
      {
        id: 'LD-408', name: 'Verónica Rojas', company: 'Estudio Arquitectónico VR', phone: '0412-5550119',
        service: 'Landing page + embudo leads', value: 640, stage: 'won', priority: 'high',
        source: 'Local', owner: 'Olexi C.', tags: ['VIP', 'Recurrente'], followUpDate: '', lostReason: '',
        tasks: [
          { id: 't-13', text: 'Firma y anticipo 50%', done: true },
          { id: 't-14', text: 'Entrega de maqueta inicial', done: true }
        ],
        quoteDiscount: 0,
        quoteItems: [{ desc: 'Web corporativa + portafolio', qty: 1, price: 480 }, { desc: 'Embudo WA + analítica', qty: 1, price: 160 }],
        createdAt: new Date(now - hr * 210).toISOString(), updatedAt: new Date(now - hr * 8).toISOString(),
        notes: [
          { id: 'n-9', at: new Date(now - hr * 8).toISOString(), type: 'stage', text: 'Etapa cambiada: Cotizado → Ganado' },
          { id: 'n-10', at: new Date(now - hr * 7).toISOString(), type: 'wa', text: 'Plantilla enviada: 4. Bienvenida / cierre ganado' }
        ]
      },
      {
        id: 'LD-409', name: 'Luis Ortega', company: 'Transporte Rápido Express', phone: '0414-5550897',
        service: 'CRM de pacientes + WA', value: 220, stage: 'lost', priority: 'low',
        source: 'Web', owner: 'Andrea P.', tags: [], followUpDate: '', lostReason: 'Postergado',
        tasks: [], quoteDiscount: 0, quoteItems: [],
        createdAt: new Date(now - hr * 190).toISOString(), updatedAt: new Date(now - hr * 48).toISOString(),
        notes: [{ id: 'n-11', at: new Date(now - hr * 48).toISOString(), type: 'note', text: 'Pospuso la inversión para el próximo trimestre.' }]
      }
    ];

    return {
      settings: {
        businessName: 'Nexo Digital Studio',
        tagline: 'Soluciones web, pipelines comerciales y automatización por WhatsApp',
        responseSla: 'Respuesta < 2 h hábiles',
        currency: '$',
        owners: [...DEFAULT_OWNERS],
        services: Object.keys(SERVICE_HINTS)
      },
      templates: buildDefaultTemplates(),
      leads,
      seenLeadIds: leads.map((l) => l.id),
      seq: 409,
      guide: { hidden: false, movedLead: false, sentWA: false, addedLead: false, checkedAnalytics: false }
    };
  }

  const isArr = (v) => Array.isArray(v);
  const isSettings = (v) => v && typeof v === 'object' && typeof v.businessName === 'string';
  const isGuide = (v) => v && typeof v === 'object';

  const seed = buildSeedData();
  const state = {
    role: S.getRole('admin', ['client', 'admin']),
    settings: DB.get('settings', seed.settings, isSettings),
    templates: DB.get('templates', seed.templates, isArr),
    leads: DB.get('leads', seed.leads, isArr),
    seenLeadIds: DB.get('seenLeadIds', seed.seenLeadIds, isArr),
    seq: Number(DB.get('seq', seed.seq, (n) => Number.isFinite(Number(n)))) || 409,
    guide: DB.get('guide', seed.guide, isGuide),
    // UI
    adminTab: 'pipeline',
    viewMode: 'board',
    mobileStage: 'new',
    mobileStackAll: false,
    searchQuery: '',
    sourceFilter: 'all',
    priorityFilter: 'all',
    ownerFilter: 'all',
    sortBy: 'urgency',
    onlyDueFilter: false,
    selectedIds: new Set(),
    tplPreviewLeadId: '',
    // intake publico
    intakeName: '', intakeCompany: '', intakePhone: '', intakeService: '',
    intakeValue: '', intakeSource: 'Web', intakeUrgency: 'Normal',
    intakeContactPref: 'Solo texto WA', intakeNote: ''
  };

  function normalizeLead(raw, idx = 0) {
    const owners = state.settings.owners;
    const validStage = STAGES[raw.stage] ? raw.stage : 'new';
    const validPrio = PRIORITIES[raw.priority] ? raw.priority : 'medium';
    const cleanTasks = Array.isArray(raw.tasks)
      ? raw.tasks.filter((t) => t && typeof t.text === 'string').map((t, i) => ({
          id: String(t.id || `tk-${Date.now()}-${i}`),
          text: String(t.text).slice(0, 120),
          done: Boolean(t.done)
        }))
      : [];
    const cleanQuote = Array.isArray(raw.quoteItems)
      ? raw.quoteItems.filter((q) => q && typeof q.desc === 'string').map((q) => ({
          desc: String(q.desc).slice(0, 90),
          qty: Math.max(1, Math.floor(Number(q.qty) || 1)),
          price: numNonNeg(q.price)
        }))
      : [];
    const cleanNotes = Array.isArray(raw.notes)
      ? raw.notes.filter((n) => n && typeof n.text === 'string').map((n, i) => ({
          id: String(n.id || `nt-${i}`),
          at: String(n.at || new Date().toISOString()),
          type: String(n.type || 'note'),
          text: String(n.text).slice(0, 300)
        }))
      : [];
    return {
      id: String(raw.id || `LD-${500 + idx}`),
      name: String(raw.name || 'Contacto').slice(0, 70),
      company: String(raw.company || '').slice(0, 70),
      phone: String(raw.phone || '').slice(0, 30),
      service: String(raw.service || state.settings.services[0] || 'Servicio'),
      value: numNonNeg(raw.value),
      stage: validStage,
      priority: validPrio,
      source: SOURCES.includes(raw.source) ? raw.source : 'Web',
      owner: (raw.owner && owners.includes(raw.owner)) ? raw.owner : owners[idx % owners.length],
      tags: Array.isArray(raw.tags) ? Array.from(new Set(raw.tags.map((t) => String(t).slice(0, 22)).filter(Boolean))) : [],
      followUpDate: typeof raw.followUpDate === 'string' ? raw.followUpDate : '',
      lostReason: validStage === 'lost' ? String(raw.lostReason || '') : '',
      tasks: cleanTasks,
      quoteDiscount: Math.min(90, Math.max(0, Number(raw.quoteDiscount) || 0)),
      quoteItems: cleanQuote,
      createdAt: String(raw.createdAt || new Date().toISOString()),
      updatedAt: String(raw.updatedAt || new Date().toISOString()),
      notes: cleanNotes
    };
  }

  function normalizeState() {
    state.settings = { ...seed.settings, ...state.settings };
    if (!Array.isArray(state.settings.services) || !state.settings.services.length) state.settings.services = [...seed.settings.services];
    if (!Array.isArray(state.settings.owners) || !state.settings.owners.length) state.settings.owners = [...DEFAULT_OWNERS];
    if (!Array.isArray(state.templates) || state.templates.length !== 4) {
      const defaults = buildDefaultTemplates();
      const map = new Map((Array.isArray(state.templates) ? state.templates : []).map((t) => [t.id, t]));
      state.templates = defaults.map((d) => ({ ...d, ...(map.get(d.id) || {}) }));
    }
    state.leads = (Array.isArray(state.leads) ? state.leads : []).map((l, i) => normalizeLead(l, i));
    state.guide = { ...seed.guide, ...state.guide };
    if (!state.intakeService || !state.settings.services.includes(state.intakeService)) {
      state.intakeService = state.settings.services[0];
    }
    if (!state.tplPreviewLeadId || !state.leads.some((l) => l.id === state.tplPreviewLeadId)) {
      const q = state.leads.find((l) => l.stage === 'quoted') || state.leads[0];
      state.tplPreviewLeadId = q ? q.id : '';
    }
    for (const id of Array.from(state.selectedIds)) {
      if (!state.leads.some((l) => l.id === id)) state.selectedIds.delete(id);
    }
  }
  normalizeState();

  const persist = {
    settings: () => DB.set('settings', state.settings),
    templates: () => DB.set('templates', state.templates),
    leads: () => DB.set('leads', state.leads),
    seen: () => DB.set('seenLeadIds', state.seenLeadIds),
    seq: () => DB.set('seq', state.seq),
    guide: () => DB.set('guide', state.guide)
  };

  const money = (v) => S.formatCurrency(numNonNeg(v), state.settings.currency || '$');
  const getUnseenCount = () => state.leads.filter((l) => !state.seenLeadIds.includes(l.id)).length;

  function markLeadsSeen() {
    const ids = state.leads.map((l) => l.id);
    if (!ids.some((id) => !state.seenLeadIds.includes(id))) return;
    state.seenLeadIds = Array.from(new Set([...state.seenLeadIds, ...ids]));
    persist.seen();
  }

  const isOverdue = (l) => ACTIVE_STAGES.has(l.stage) && Boolean(l.followUpDate) && l.followUpDate < S.todayISO();
  const isDueToday = (l) => ACTIVE_STAGES.has(l.stage) && l.followUpDate === S.todayISO();
  const isDueOrOverdue = (l) => isOverdue(l) || isDueToday(l);

  function getAvgDealValue() {
    const priced = state.leads.filter((l) => l.value > 0);
    if (!priced.length) return 300;
    return priced.reduce((s, l) => s + l.value, 0) / priced.length;
  }

  function calcLeadScore(lead) {
    if (lead.stage === 'won') return 100;
    if (lead.stage === 'lost') return 10;
    let pts = 20;
    if (lead.stage === 'contacted') pts += 18;
    else if (lead.stage === 'quoted') pts += 34;
    if (lead.priority === 'high') pts += 18;
    else if (lead.priority === 'medium') pts += 9;
    const avg = getAvgDealValue();
    if (lead.value >= avg * 1.2) pts += 14;
    else if (lead.value >= avg * 0.7) pts += 8;
    if (lead.quoteItems && lead.quoteItems.length) pts += 6;
    if (lead.tasks && lead.tasks.length) {
      const done = lead.tasks.filter((t) => t.done).length;
      pts += Math.round((done / lead.tasks.length) * 8);
    }
    if (lead.notes && lead.notes.length >= 2) pts += 4;
    if (isOverdue(lead)) pts -= 10;
    return Math.max(5, Math.min(99, pts));
  }

  function getScoreMeta(lead) {
    const score = calcLeadScore(lead);
    if (score >= 70) return { score, cls: 'is-hot', label: 'Caliente' };
    if (score >= 45) return { score, cls: 'is-warm', label: 'Tibio' };
    return { score, cls: 'is-cold', label: 'Frío' };
  }

  function calcWeightedValue(list) {
    return round2(list.reduce((s, l) => s + numNonNeg(l.value) * (STAGES[l.stage]?.prob ?? 0), 0));
  }

  function interpolateTemplate(tplBody, lead) {
    const vars = {
      nombre: lead?.name || 'Cliente',
      servicio: lead?.service || state.settings.services[0] || 'nuestro servicio',
      monto: (lead && numNonNeg(lead.value) > 0) ? money(lead.value) : 'por definir',
      empresa: state.settings.businessName || 'nuestro equipo',
      asesor: lead?.owner || state.settings.owners[0] || 'Equipo',
      folio: lead?.id || 'LD-000'
    };
    return String(tplBody || '').replace(/\{(nombre|servicio|monto|empresa|asesor|folio)\}/g, (_, k) => vars[k]);
  }

  function addLeadLog(lead, type, text) {
    if (!Array.isArray(lead.notes)) lead.notes = [];
    lead.notes.unshift({ id: `n-${Date.now()}-${Math.floor(Math.random() * 1000)}`, at: new Date().toISOString(), type, text });
    lead.updatedAt = new Date().toISOString();
  }

  function hasActiveFilters() {
    return Boolean(state.searchQuery.trim() || state.sourceFilter !== 'all' || state.priorityFilter !== 'all' || state.ownerFilter !== 'all' || state.onlyDueFilter);
  }

  function getFilteredLeads() {
    const q = state.searchQuery.trim().toLowerCase();
    const prioRank = { high: 0, medium: 1, low: 2 };
    return state.leads
      .filter((l) => {
        if (state.sourceFilter !== 'all' && l.source !== state.sourceFilter) return false;
        if (state.priorityFilter !== 'all' && l.priority !== state.priorityFilter) return false;
        if (state.ownerFilter !== 'all' && l.owner !== state.ownerFilter) return false;
        if (state.onlyDueFilter && !isDueOrOverdue(l)) return false;
        if (q) {
          const hay = `${l.id} ${l.name} ${l.company} ${l.phone} ${l.service} ${l.owner} ${(l.tags || []).join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (state.sortBy === 'value') return b.value - a.value;
        if (state.sortBy === 'score') return calcLeadScore(b) - calcLeadScore(a);
        if (state.sortBy === 'newest') return b.createdAt.localeCompare(a.createdAt);
        if (state.sortBy === 'oldest') return a.createdAt.localeCompare(b.createdAt);
        const dueDiff = (isOverdue(b) ? 2 : isDueToday(b) ? 1 : 0) - (isOverdue(a) ? 2 : isDueToday(a) ? 1 : 0);
        if (dueDiff !== 0) return dueDiff;
        const pDiff = (prioRank[a.priority] ?? 1) - (prioRank[b.priority] ?? 1);
        if (pDiff !== 0) return pDiff;
        return b.updatedAt.localeCompare(a.updatedAt);
      });
  }

  // referencia para actualizacion
  let refs = { wsChips: null, kpiHost: null, funnelHost: null, pipelineHost: null, mobileBarHost: null, bulkHost: null, tabCounts: null };
  let draggedLeadId = null;

  const topbarRoot = document.getElementById('topbar-root');
  const appRoot = document.getElementById('app-root');
  const fabRoot = document.getElementById('fab-root');
  const footerRoot = document.getElementById('demo-footer-root');

  if (mobileMQ) {
    const onMQChange = () => { if (state.role === 'admin' && state.adminTab === 'pipeline') refreshPipelineOnly(); };
    if (mobileMQ.addEventListener) mobileMQ.addEventListener('change', onMQChange);
    else if (mobileMQ.addListener) mobileMQ.addListener(onMQChange);
  }

  window.addEventListener('storage', (e) => {
    if (!e.key || !e.key.startsWith('lb_v1_')) return;
    state.settings = DB.get('settings', state.settings, isSettings);
    state.templates = DB.get('templates', state.templates, isArr);
    state.leads = DB.get('leads', state.leads, isArr);
    state.seenLeadIds = DB.get('seenLeadIds', state.seenLeadIds, isArr);
    state.seq = Number(DB.get('seq', state.seq)) || state.seq;
    state.guide = DB.get('guide', state.guide, isGuide);
    normalizeState();
    renderAll(false, true);
  });

  // movimiento de etapa
  function commitMoveLead(lead, targetStage, reasonText = '') {
    const prev = STAGES[lead.stage]?.label || lead.stage;
    const next = STAGES[targetStage].label;
    lead.stage = targetStage;
    if (targetStage === 'lost') lead.lostReason = reasonText || lead.lostReason || 'Sin especificar';
    else lead.lostReason = '';
    const extra = (targetStage === 'lost' && reasonText) ? ` (Motivo: ${reasonText})` : '';
    addLeadLog(lead, 'stage', `Etapa cambiada: ${prev} → ${next}${extra}`);
    state.guide.movedLead = true;
    persist.leads();
    persist.guide();
    refreshPipelineOnly();
    renderTopbar();
    S.showToast(`${lead.id} → ${next}${extra}.`, 'success', 2400);
  }

  function openLostReasonModal(lead, onDone) {
    let handle = null;
    let picked = LOST_REASONS[0];
    const chips = LOST_REASONS.map((r) => el('button', {
      type: 'button',
      class: `lb-srv-chip ${r === picked ? 'is-active' : ''}`,
      onClick: () => {
        picked = r;
        chips.forEach((b, i) => b.classList.toggle('is-active', LOST_REASONS[i] === r));
      }
    }, r));

    handle = S.openModal({
      title: `Marcar ${lead.id} como perdido`,
      content: el('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px' } },
        el('div', { class: 'field-hint' }, `Indica el motivo para ${lead.name} (se reflejará en Métricas):`),
        el('div', { class: 'lb-chip-select' }, ...chips)
      ),
      footer: [
        el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: () => { if (handle) handle.close(); refreshPipelineOnly(); } }, 'Cancelar'),
        el('button', { type: 'button', class: 'btn btn-ghost btn-sm', onClick: () => { if (handle) handle.close(); onDone(''); } }, 'Solo mover'),
        el('button', { type: 'button', class: 'btn btn-danger btn-sm', onClick: () => { if (handle) handle.close(); onDone(picked); } }, 'Confirmar perdido')
      ]
    });
  }

  function moveLeadStage(lead, targetStage) {
    if (!lead || !STAGES[targetStage] || lead.stage === targetStage) return;
    if (targetStage === 'lost') {
      openLostReasonModal(lead, (reason) => commitMoveLead(lead, 'lost', reason));
      return;
    }
    commitMoveLead(lead, targetStage);
  }

  function exportLeadsCSV(list, prefix = 'pipeline-leadboard') {
    if (!list.length) { S.showToast('No hay leads para exportar.', 'warning'); return; }
    const headers = ['ID', 'Nombre', 'Empresa', 'Telefono', 'Servicio', 'Valor', 'Etapa', 'Score', 'Prioridad', 'Asesor', 'Origen', 'Etiquetas', 'Seguimiento', 'Motivo_Perdida', 'Tareas'];
    const rows = list.map((l) => [
      l.id, csvSafe(l.name), csvSafe(l.company), csvSafe(l.phone), csvSafe(l.service), round2(l.value),
      STAGES[l.stage].label, calcLeadScore(l), PRIORITIES[l.priority].label, csvSafe(l.owner), csvSafe(l.source),
      csvSafe((l.tags || []).join(' | ')), l.followUpDate || '', csvSafe(l.lostReason || ''),
      `${(l.tasks || []).filter((t) => t.done).length}/${(l.tasks || []).length}`
    ]);
    S.exportCSV(`${prefix}-${S.todayISO()}.csv`, headers, rows);
    S.showToast(`CSV exportado (${list.length} leads).`, 'success');
  }

  function exportJSONBackup() {
    const payload = {
      app: 'leadboard-crm', version: 2, exportedAt: new Date().toISOString(),
      settings: state.settings, templates: state.templates, leads: state.leads, seq: state.seq
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `respaldo-leadboard-${S.todayISO()}.json`;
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
        const text = await file.text();
        const data = JSON.parse(text);
        if (!data || typeof data !== 'object' || !Array.isArray(data.leads)) {
          throw new Error('Formato inválido');
        }
        const ok = await S.confirmDialog({
          title: `¿Importar ${data.leads.length} lead(s)?`,
          message: 'Se reemplazarán los datos actuales del CRM con este archivo de respaldo.',
          confirmText: 'Sí, restaurar', danger: false
        });
        if (!ok) return;
        if (isSettings(data.settings)) state.settings = { ...seed.settings, ...data.settings };
        if (Array.isArray(data.templates) && data.templates.length === 4) state.templates = data.templates;
        state.leads = data.leads.slice(0, 500).map((l, i) => normalizeLead(l, i));
        state.seq = Math.max(Number(data.seq) || 409, state.leads.length + 400);
        state.seenLeadIds = state.leads.map((l) => l.id);
        normalizeState();
        persist.settings(); persist.templates(); persist.leads(); persist.seq(); persist.seen();
        renderAll(true, false);
        S.showToast(`Respaldo cargado (${state.leads.length} leads).`, 'success');
      } catch {
        S.showToast('Archivo JSON inválido o dañado.', 'danger');
      }
    });
    inp.click();
  }

  function switchRole() {
    state.role = state.role === 'admin' ? 'client' : 'admin';
    if (state.role === 'admin') markLeadsSeen();
    S.setQueryParams({ role: state.role });
    renderAll(true, false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleResetDemo() {
    const ok = await S.confirmDialog({
      title: '¿Reiniciar datos de prueba?',
      message: 'Se cargarán los 9 leads completos con tareas, etiquetas, cotizaciones, plantillas y métricas iniciales.',
      confirmText: 'Sí, reiniciar', danger: true
    });
    if (!ok) return;
    const fresh = buildSeedData();
    DB.reset(fresh);
    state.settings = fresh.settings;
    state.templates = fresh.templates;
    state.leads = fresh.leads;
    state.seenLeadIds = fresh.seenLeadIds;
    state.seq = fresh.seq;
    state.guide = fresh.guide;
    state.searchQuery = '';
    state.sourceFilter = 'all';
    state.priorityFilter = 'all';
    state.ownerFilter = 'all';
    state.sortBy = 'urgency';
    state.onlyDueFilter = false;
    state.selectedIds.clear();
    state.adminTab = 'pipeline';
    state.mobileStage = 'new';
    state.mobileStackAll = false;
    state.intakeName = ''; state.intakeCompany = ''; state.intakePhone = '';
    state.intakeValue = ''; state.intakeNote = ''; state.intakeService = fresh.settings.services[0];
    normalizeState();
    renderAll(true, false);
    S.showToast('CRM restaurado con datos de demostración completos.', 'success');
  }

  function renderTopbar() {
    const isAdmin = state.role === 'admin';
    S.renderDemoTopbar(topbarRoot, {
      title: state.settings.businessName || 'LeadBoard CRM',
      roleBadge: isAdmin ? 'Panel CRM' : 'Formulario público',
      roleBadgeClass: isAdmin ? 'badge-info' : 'badge-warning',
      roleToggleLabel: isAdmin ? 'Formulario' : 'Panel CRM',
      roleToggleClass: isAdmin ? 'btn-secondary' : 'btn-primary',
      roleToggleBadge: isAdmin ? 0 : getUnseenCount(),
      onToggleRole: switchRole,
      onReset: handleResetDemo
    });
  }

  function renderFooter() {
    clear(footerRoot);
    footerRoot.appendChild(el('div', { class: 'container demo-footer-inner' },
      el('span', {}, 'Demo interactiva local · Leads, tareas, cotizaciones y respaldos se gestionan en este navegador (sin envío real de WhatsApp).'),
      state.guide.hidden
        ? el('button', { type: 'button', class: 'btn btn-ghost btn-sm', onClick: () => { state.guide.hidden = false; persist.guide(); renderAll(false, true); } }, 'Mostrar guía rápida')
        : null
    ));
  }

  function renderGuideCard() {
    if (state.guide.hidden) return null;
    const steps = [
      { done: state.guide.movedLead, num: '1', label: 'Mueve un lead entre etapas', action: () => {
        const l = state.leads.find((x) => x.stage === 'new') || state.leads[0];
        if (!l) return;
        moveLeadStage(l, STAGE_ORDER[Math.min(3, STAGE_ORDER.indexOf(l.stage) + 1)]);
      } },
      { done: state.guide.sentWA, num: '2', label: 'Dispara plantilla dinámica WA', action: () => {
        const l = state.leads.find((x) => x.stage === 'quoted') || state.leads[0];
        if (l) openWhatsAppTemplateModal(l);
      } },
      { done: state.guide.addedLead, num: '3', label: 'Arma una cotización proforma', action: () => {
        const l = state.leads.find((x) => x.quoteItems?.length) || state.leads[0];
        if (l) openQuoteModal(l);
      } },
      { done: state.guide.checkedAnalytics, num: '4', label: 'Revisa el tablero de Métricas', action: () => {
        state.adminTab = 'analytics';
        state.guide.checkedAnalytics = true;
        persist.guide();
        renderAll(false, false);
      } }
    ];
    return el('section', { class: 'card guide-card', style: { marginBottom: '10px' }, 'aria-label': 'Guía rápida' },
      el('div', { class: 'guide-head' },
        el('strong', { style: { fontSize: '0.84rem' } }, 'Explora la demo en 4 clics:'),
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
  function openWhatsAppTemplateModal(lead) {
    let handle = null;
    const defaultTplId = STAGES[lead.stage]?.defaultTplId || state.templates[0].id;
    let selectedTpl = state.templates.find((t) => t.id === defaultTplId) || state.templates[0];
    const previewArea = el('textarea', { class: 'lb-textarea', style: { minHeight: '115px' } });
    previewArea.value = interpolateTemplate(selectedTpl.body, lead);

    const chipsWrap = el('div', { class: 'lb-chip-select' });
    const chipBtns = state.templates.map((tpl) => el('button', {
      type: 'button',
      class: `lb-srv-chip lb-srv-chip-sm ${tpl.id === selectedTpl.id ? 'is-active' : ''}`,
      onClick: () => {
        selectedTpl = tpl;
        previewArea.value = interpolateTemplate(tpl.body, lead);
        chipBtns.forEach((b, i) => b.classList.toggle('is-active', state.templates[i].id === tpl.id));
      }
    }, tpl.name));
    chipsWrap.append(...chipBtns);

    handle = S.openModal({
      title: `WhatsApp · ${lead.name}`,
      content: el('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px', minWidth: '0' } },
        el('div', { class: 'field-hint' }, `${lead.id} · ${lead.phone} · Asesor: ${lead.owner}`),
        el('div', { class: 'field' }, el('label', {}, 'Plantilla'), chipsWrap),
        el('div', { class: 'field' }, el('label', {}, 'Mensaje (editable antes de enviar)'), previewArea)
      ),
      footer: [
        el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: () => handle && handle.close() }, 'Cancelar'),
        el('button', { type: 'button', class: 'btn btn-wa btn-sm', onClick: () => {
          const msg = previewArea.value.trim();
          if (!msg) { S.showToast('El mensaje está vacío.', 'warning'); return; }
          addLeadLog(lead, 'wa', `Plantilla enviada: ${selectedTpl.name}`);
          state.guide.sentWA = true;
          persist.leads();
          persist.guide();
          if (handle) handle.close();
          refreshPipelineOnly();
          S.openWhatsAppModal({ title: `Enviar a ${lead.name}`, subtitle: `${lead.phone} · Registrado en historial.`, message: msg });
        } }, ICONS.wa(14), 'Registrar y abrir WA')
      ]
    });
  }

  function buildSummarySheet(lead) {
    const sm = getScoreMeta(lead);
    const hasQuote = lead.quoteItems && lead.quoteItems.length > 0;
    const subtotal = hasQuote ? round2(lead.quoteItems.reduce((s, q) => s + q.qty * q.price, 0)) : lead.value;
    const discAmt = round2(subtotal * (lead.quoteDiscount || 0) / 100);
    const grandTotal = round2(subtotal - discAmt);

    return el('div', { class: 'lb-summary-sheet' },
      el('div', { class: 'lb-sheet-head' },
        el('div', { style: { fontSize: '0.7rem', fontWeight: '800', color: '#4338ca', letterSpacing: '0.06em', textTransform: 'uppercase' } },
          `${state.settings.businessName} · ${hasQuote ? 'PROFORMA / COTIZACIÓN' : 'FICHA COMERCIAL'} ${lead.id}`
        ),
        el('h3', { style: { margin: '4px 0 2px', fontSize: '1.15rem', color: '#0f172a' } }, lead.name),
        lead.company ? el('div', { style: { fontSize: '0.82rem', color: '#475569' } }, lead.company) : null
      ),
      el('div', { class: 'lb-sheet-row' }, el('span', {}, 'Teléfono'), el('strong', {}, lead.phone)),
      el('div', { class: 'lb-sheet-row' }, el('span', {}, 'Servicio'), el('strong', {}, lead.service)),
      el('div', { class: 'lb-sheet-row' }, el('span', {}, 'Etapa / Score'), el('strong', {}, `${STAGES[lead.stage].label} · ${sm.score}/100`)),
      el('div', { class: 'lb-sheet-row' }, el('span', {}, 'Asesor'), el('strong', {}, lead.owner)),
      el('div', { class: 'lb-sheet-row' }, el('span', {}, 'Seguimiento'), el('strong', {}, lead.followUpDate ? formatShortDate(lead.followUpDate) : 'Sin agendar')),
      hasQuote
        ? el('table', { class: 'lb-sheet-table' },
            el('thead', {}, el('tr', {}, el('th', {}, 'Concepto'), el('th', {}, 'Cant.'), el('th', {}, 'Importe'))),
            el('tbody', {}, ...lead.quoteItems.map((q) => el('tr', {},
              el('td', {}, q.desc), el('td', {}, String(q.qty)), el('td', {}, money(q.qty * q.price))
            )))
          )
        : null,
      el('div', { style: { marginTop: '8px', paddingTop: '8px', borderTop: '1px dashed #cbd5e1' } },
        lead.quoteDiscount > 0 ? el('div', { class: 'lb-sheet-row' }, el('span', {}, `Descuento (${lead.quoteDiscount}%)`), el('strong', {}, `-${money(discAmt)}`)) : null,
        el('div', { class: 'lb-sheet-row', style: { fontSize: '1rem', color: '#4338ca' } }, el('strong', { style: { textAlign: 'left' } }, 'Total estimado'), el('strong', {}, money(grandTotal)))
      )
    );
  }

  function openQuoteModal(lead) {
    let handle = null;
    const draft = (lead.quoteItems && lead.quoteItems.length)
      ? lead.quoteItems.map((q) => ({ ...q }))
      : [{ desc: lead.service || 'Implementación base', qty: 1, price: lead.value || 250 }];
    let disc = Number(lead.quoteDiscount) || 0;

    const rowsHost = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '7px' } });
    const totalsHost = el('div', { class: 'lb-quote-totals' });
    const discIn = el('input', { type: 'number', inputMode: 'decimal', class: 'input', min: '0', max: '90', step: '1', value: String(disc) });

    const calc = () => {
      const sub = round2(draft.reduce((s, r) => s + (Math.max(1, Number(r.qty) || 1) * numNonNeg(r.price)), 0));
      const dAmt = round2(sub * (Math.min(90, Math.max(0, Number(disc) || 0)) / 100));
      return { sub, dAmt, total: round2(sub - dAmt) };
    };

    const refreshTotals = () => {
      const { sub, dAmt, total } = calc();
      clear(totalsHost);
      totalsHost.append(
        el('div', { class: 'lb-quote-total-row' }, el('span', {}, 'Subtotal'), el('strong', {}, money(sub))),
        disc > 0 ? el('div', { class: 'lb-quote-total-row' }, el('span', {}, `Descuento (${disc}%)`), el('strong', {}, `-${money(dAmt)}`)) : null,
        el('div', { class: 'lb-quote-total-row is-final' }, el('span', {}, 'Total proforma'), el('span', {}, money(total)))
      );
    };

    const renderRows = () => {
      clear(rowsHost);
      draft.forEach((item, idx) => {
        const descIn = el('input', { class: 'input lb-q-desc', placeholder: 'Concepto / módulo', maxlength: 80, value: item.desc, onInput: (e) => { item.desc = e.target.value; } });
        const qtyIn = el('input', { type: 'number', inputMode: 'numeric', class: 'input', min: '1', value: String(item.qty), 'aria-label': 'Cantidad', onInput: (e) => { item.qty = Math.max(1, Math.floor(Number(e.target.value) || 1)); refreshTotals(); } });
        const prcIn = el('input', { type: 'number', inputMode: 'decimal', class: 'input', min: '0', step: '10', value: String(item.price), 'aria-label': 'Precio unitario', onInput: (e) => { item.price = numNonNeg(e.target.value); refreshTotals(); } });
        const delBtn = el('button', { type: 'button', class: 'btn btn-danger btn-icon', style: { width: '34px', height: '34px', minHeight: '34px' }, 'aria-label': 'Quitar línea', onClick: () => {
          if (draft.length <= 1) return;
          draft.splice(idx, 1);
          renderRows();
          refreshTotals();
        } }, ICONS.trash(14));
        rowsHost.appendChild(el('div', { class: 'lb-quote-row' }, descIn, qtyIn, prcIn, delBtn));
      });
    };

    discIn.addEventListener('input', () => {
      disc = Math.min(90, Math.max(0, Number(discIn.value) || 0));
      refreshTotals();
    });
    renderRows();
    refreshTotals();

    const saveToLead = () => {
      const cleaned = draft.map((r) => ({ desc: (r.desc || '').trim() || 'Concepto', qty: Math.max(1, Math.floor(Number(r.qty) || 1)), price: numNonNeg(r.price) }));
      const { total } = calc();
      lead.quoteItems = cleaned;
      lead.quoteDiscount = disc;
      lead.value = total;
      if (lead.stage === 'new' || lead.stage === 'contacted') lead.stage = 'quoted';
      addLeadLog(lead, 'quote', `Proforma emitida por ${money(total)} (${cleaned.length} línea${cleaned.length === 1 ? '' : 's'}${disc > 0 ? `, -${disc}%` : ''})`);
      state.guide.addedLead = true;
      persist.leads();
      persist.guide();
      refreshPipelineOnly();
      return total;
    };

    handle = S.openModal({
      title: `Cotizador · ${lead.id}`,
      content: el('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px', minWidth: '0' } },
        el('div', { class: 'field-hint' }, `${lead.name}${lead.company ? ` · ${lead.company}` : ''} — Ajusta módulos, descuento y aplica el total al pipeline.`),
        rowsHost,
        el('div', { style: { display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '8px' } },
          el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: () => {
            draft.push({ desc: '', qty: 1, price: 0 });
            renderRows();
          } }, ICONS.plus(14), 'Añadir línea'),
          el('label', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', fontWeight: '700' } },
            'Desc. %', el('span', { style: { width: '74px' } }, discIn)
          )
        ),
        totalsHost
      ),
      footer: [
        el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: () => handle && handle.close() }, 'Cerrar'),
        el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: () => {
          saveToLead();
          S.printNode(buildSummarySheet(lead), 'lb-summary-sheet');
        } }, ICONS.print(14), 'Imprimir'),
        el('button', { type: 'button', class: 'btn btn-wa btn-sm', onClick: () => {
          const total = saveToLead();
          const lines = [
            `*Cotización ${lead.id} · ${state.settings.businessName}*`,
            `Cliente: ${lead.name}`,
            '',
            ...lead.quoteItems.map((q) => `• ${q.qty}x ${q.desc}: ${money(q.qty * q.price)}`),
            disc > 0 ? `Descuento: -${disc}%` : '',
            '',
            `*Total estimado: ${money(total)}*`,
            '¿Deseas aprobar esta propuesta o ajustar algún punto?'
          ].filter(Boolean).join('\n');
          if (handle) handle.close();
          S.openWhatsAppModal({ title: `Proforma ${lead.id}`, subtitle: 'Desglose listo para WhatsApp.', message: lines });
        } }, ICONS.wa(14), 'Enviar WA'),
        el('button', { type: 'button', class: 'btn btn-primary btn-sm', onClick: () => {
          const total = saveToLead();
          if (handle) handle.close();
          S.showToast(`Proforma guardada: ${money(total)} aplicado a ${lead.id}.`, 'success');
        } }, ICONS.check(14), 'Aplicar')
      ]
    });
  }

  function openNewLeadModal() {
    let handle = null;
    const nameIn = el('input', { class: 'input', maxlength: 70, placeholder: 'Ej: Sofía Ramírez' });
    const companyIn = el('input', { class: 'input', maxlength: 70, placeholder: 'Empresa o marca' });
    const phoneIn = el('input', { type: 'tel', inputMode: 'tel', class: 'input', maxlength: 30, placeholder: '0412-5550199' });
    const srvSel = makeSelect(state.settings.services.map((s) => ({ value: s, label: s })), state.settings.services[0]);
    const valIn = el('input', { type: 'number', inputMode: 'decimal', class: 'input', min: '0', step: '10', placeholder: '0' });
    const stageSel = makeSelect(STAGE_ORDER.map((id) => ({ value: id, label: STAGES[id].label })), 'new');
    const prioSel = makeSelect(Object.keys(PRIORITIES).map((id) => ({ value: id, label: PRIORITIES[id].label })), 'medium');
    const ownerSel = makeSelect(state.settings.owners.map((o) => ({ value: o, label: o })), state.settings.owners[0]);
    const srcSel = makeSelect(SOURCES.map((s) => ({ value: s, label: s })), 'WhatsApp');
    const dueIn = el('input', { type: 'date', class: 'input', value: S.addDaysISO(1) });
    const noteIn = el('input', { class: 'input', maxlength: 180, placeholder: 'Contexto inicial...' });

    const pickedTags = new Set();
    const tagBtns = DEFAULT_TAGS.map((tg) => el('button', {
      type: 'button', class: 'lb-srv-chip lb-srv-chip-sm',
      onClick: (e) => {
        if (pickedTags.has(tg)) pickedTags.delete(tg); else pickedTags.add(tg);
        e.currentTarget.classList.toggle('is-active', pickedTags.has(tg));
      }
    }, tg));

    const content = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '9px', minWidth: '0' } },
      el('div', { class: 'lb-two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Nombre *'), nameIn),
        el('div', { class: 'field' }, el('label', {}, 'Empresa'), companyIn)
      ),
      el('div', { class: 'lb-two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Teléfono / WA *'), phoneIn),
        el('div', { class: 'field' }, el('label', {}, 'Origen'), srcSel)
      ),
      el('div', { class: 'field' }, el('label', {}, 'Servicio'), srvSel),
      el('div', { class: 'lb-two-col' },
        el('div', { class: 'field' }, el('label', {}, `Valor est. (${state.settings.currency})`), valIn),
        el('div', { class: 'field' }, el('label', {}, 'Seguimiento'), dueIn)
      ),
      el('div', { class: 'lb-two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Etapa'), stageSel),
        el('div', { class: 'field' }, el('label', {}, 'Prioridad'), prioSel)
      ),
      el('div', { class: 'field' }, el('label', {}, 'Asesor asignado'), ownerSel),
      el('div', { class: 'field' }, el('label', {}, 'Etiquetas'), el('div', { class: 'lb-chip-select' }, ...tagBtns)),
      el('div', { class: 'field' }, el('label', {}, 'Nota inicial'), noteIn)
    );

    handle = S.openModal({
      title: 'Nuevo lead comercial',
      content,
      footer: [
        el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: () => handle && handle.close() }, 'Cancelar'),
        el('button', { type: 'button', class: 'btn btn-primary btn-sm', onClick: () => {
          S.clearFormErrors(content);
          if (nameIn.value.trim().length < 2) { S.setFieldError(nameIn, 'Ingresa el nombre.'); nameIn.focus(); return; }
          if (phoneIn.value.replace(/\D/g, '').length < 7) { S.setFieldError(phoneIn, 'Mínimo 7 dígitos.'); phoneIn.focus(); return; }
          state.seq += 1;
          const nowIso = new Date().toISOString();
          const newLead = normalizeLead({
            id: `LD-${state.seq}`, name: nameIn.value.trim(), company: companyIn.value.trim(),
            phone: phoneIn.value.trim(), service: srvSel.value, value: numNonNeg(valIn.value),
            stage: stageSel.value, priority: prioSel.value, owner: ownerSel.value, source: srcSel.value,
            tags: Array.from(pickedTags), followUpDate: dueIn.value || '',
            tasks: [{ id: `tk-${Date.now()}`, text: 'Primer contacto y calificación', done: false }],
            createdAt: nowIso, updatedAt: nowIso,
            notes: noteIn.value.trim() ? [{ id: `n-${Date.now()}`, at: nowIso, type: 'note', text: noteIn.value.trim() }] : []
          });
          state.leads.unshift(newLead);
          state.seenLeadIds.push(newLead.id);
          state.mobileStage = newLead.stage;
          state.guide.addedLead = true;
          persist.seq(); persist.leads(); persist.seen(); persist.guide();
          if (handle) handle.close();
          refreshPipelineOnly();
          renderTopbar();
          S.showToast(`Lead ${newLead.id} creado en ${STAGES[newLead.stage].label}.`, 'success');
        } }, ICONS.plus(14), 'Crear lead')
      ]
    });
  }

  function openLeadDetailModal(lead) {
    let handle = null;
    let activeTab = 'info';
    let logFilter = 'all';

    // controles datos
    const nameIn = el('input', { class: 'input', maxlength: 70, value: lead.name });
    const companyIn = el('input', { class: 'input', maxlength: 70, value: lead.company || '' });
    const phoneIn = el('input', { type: 'tel', inputMode: 'tel', class: 'input', maxlength: 30, value: lead.phone });
    const srvOpts = state.settings.services.includes(lead.service) ? state.settings.services : [lead.service, ...state.settings.services];
    const srvSel = makeSelect(srvOpts.map((s) => ({ value: s, label: s })), lead.service);
    const valIn = el('input', { type: 'number', inputMode: 'decimal', class: 'input', min: '0', step: '10', value: String(lead.value) });
    const stageSel = makeSelect(STAGE_ORDER.map((id) => ({ value: id, label: STAGES[id].label })), lead.stage);
    const prioSel = makeSelect(Object.keys(PRIORITIES).map((id) => ({ value: id, label: PRIORITIES[id].label })), lead.priority);
    const ownerSel = makeSelect(state.settings.owners.map((o) => ({ value: o, label: o })), lead.owner);
    const srcSel = makeSelect(SOURCES.map((s) => ({ value: s, label: s })), lead.source);
    const dueIn = el('input', { type: 'date', class: 'input', value: lead.followUpDate || '' });
    const lostSel = makeSelect([{ value: '', label: 'Sin especificar' }, ...LOST_REASONS.map((r) => ({ value: r, label: r }))], lead.lostReason || '');
    const lostWrap = el('div', { class: 'field', style: { display: stageSel.value === 'lost' ? '' : 'none' } }, el('label', {}, 'Motivo de pérdida'), lostSel);
    stageSel.addEventListener('change', () => { lostWrap.style.display = stageSel.value === 'lost' ? '' : 'none'; });

    const localTags = new Set(lead.tags || []);
    const tagHost = el('div', { class: 'lb-chip-select' });
    const renderTags = () => {
      clear(tagHost);
      Array.from(new Set([...DEFAULT_TAGS, ...localTags])).forEach((tg) => {
        tagHost.appendChild(el('button', {
          type: 'button',
          class: `lb-srv-chip lb-srv-chip-sm ${localTags.has(tg) ? 'is-active' : ''}`,
          onClick: () => { if (localTags.has(tg)) localTags.delete(tg); else localTags.add(tg); renderTags(); }
        }, tg));
      });
    };
    renderTags();

    const infoPane = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '9px', minWidth: '0' } },
      el('div', { class: 'lb-two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Nombre *'), nameIn),
        el('div', { class: 'field' }, el('label', {}, 'Empresa'), companyIn)
      ),
      el('div', { class: 'lb-two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Teléfono / WA *'), phoneIn),
        el('div', { class: 'field' }, el('label', {}, 'Asesor'), ownerSel)
      ),
      el('div', { class: 'lb-two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Servicio'), srvSel),
        el('div', { class: 'field' }, el('label', {}, 'Origen'), srcSel)
      ),
      el('div', { class: 'lb-two-col' },
        el('div', { class: 'field' }, el('label', {}, `Valor (${state.settings.currency})`), valIn),
        el('div', { class: 'field' }, el('label', {}, 'Seguimiento'), dueIn)
      ),
      el('div', { class: 'lb-two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Etapa'), stageSel),
        el('div', { class: 'field' }, el('label', {}, 'Prioridad'), prioSel)
      ),
      lostWrap,
      el('div', { class: 'field' }, el('label', {}, 'Etiquetas'), tagHost)
    );

    // tareas
    const tasksListHost = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px' } });
    const newTaskIn = el('input', { class: 'input', maxlength: 100, placeholder: 'Ej: Confirmar anticipo 50%...' });
    const taskTabBtn = el('button', { type: 'button', class: 'lb-m-tab' }, 'Tareas');
    const histTabBtn = el('button', { type: 'button', class: 'lb-m-tab' }, 'Historial');
    const infoTabBtn = el('button', { type: 'button', class: 'lb-m-tab is-active' }, 'Datos');

    const updateModalTabCounts = () => {
      const tDone = (lead.tasks || []).filter((t) => t.done).length;
      const tTot = (lead.tasks || []).length;
      taskTabBtn.textContent = `Tareas (${tDone}/${tTot})`;
      histTabBtn.textContent = `Historial (${(lead.notes || []).length})`;
    };

    const renderTasksPane = () => {
      clear(tasksListHost);
      if (!lead.tasks.length) {
        tasksListHost.appendChild(el('div', { class: 'field-hint' }, 'Sin tareas pendientes. Agrega los pasos para cerrar este trato.'));
      }
      lead.tasks.forEach((tk) => {
        const cb = el('input', {
          type: 'checkbox', checked: tk.done,
          style: { width: '17px', height: '17px', accentColor: 'var(--accent)', flexShrink: 0 },
          onChange: () => {
            tk.done = cb.checked;
            if (cb.checked) addLeadLog(lead, 'task', `Tarea completada: ${tk.text}`);
            persist.leads();
            renderTasksPane();
            updateModalTabCounts();
            renderNotesList();
            refreshPipelineOnly();
          }
        });
        tasksListHost.appendChild(el('div', { class: `lb-task-row ${tk.done ? 'is-done' : ''}` },
          el('label', { style: { display: 'flex', alignItems: 'center', gap: '8px', flex: '1', minWidth: '0', cursor: 'pointer' } }, cb, el('span', { style: { overflowWrap: 'anywhere' } }, tk.text)),
          el('button', { type: 'button', class: 'btn btn-ghost btn-icon', style: { width: '30px', height: '30px', minHeight: '30px' }, 'aria-label': 'Eliminar tarea', onClick: () => {
            lead.tasks = lead.tasks.filter((x) => x.id !== tk.id);
            persist.leads();
            renderTasksPane();
            updateModalTabCounts();
            refreshPipelineOnly();
          } }, ICONS.trash(13))
        ));
      });
    };
    const addTaskAction = () => {
      const txt = newTaskIn.value.trim();
      if (!txt) return;
      lead.tasks.push({ id: `tk-${Date.now()}`, text: txt, done: false });
      newTaskIn.value = '';
      persist.leads();
      renderTasksPane();
      updateModalTabCounts();
      refreshPipelineOnly();
    };
    newTaskIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addTaskAction(); } });
    const tasksPane = el('div', { style: { display: 'none', flexDirection: 'column', gap: '9px' } },
      el('div', { class: 'lb-inline-composer' }, newTaskIn, el('button', { type: 'button', class: 'btn btn-primary btn-sm', onClick: addTaskAction }, ICONS.plus(14), 'Añadir')),
      tasksListHost
    );

    // Tab "Historial"
    const notesListHost = el('div', { class: 'lb-notes-list' });
    const noteDraftIn = el('input', { class: 'input', maxlength: 200, placeholder: 'Registrar acuerdo, llamada o detalle...' });
    const logFilters = [
      { id: 'all', lbl: 'Todo' }, { id: 'note', lbl: 'Notas' }, { id: 'wa', lbl: 'WA' }, { id: 'stage', lbl: 'Etapas' }, { id: 'quote', lbl: 'Cotiz.' }
    ];
    const logFilterBtns = logFilters.map((f) => el('button', {
      type: 'button',
      class: `lb-srv-chip lb-srv-chip-sm ${logFilter === f.id ? 'is-active' : ''}`,
      onClick: () => {
        logFilter = f.id;
        logFilterBtns.forEach((b, i) => b.classList.toggle('is-active', logFilters[i].id === logFilter));
        renderNotesList();
      }
    }, f.lbl));

    const renderNotesList = () => {
      clear(notesListHost);
      const list = (lead.notes || []).filter((n) => logFilter === 'all' || n.type === logFilter);
      if (!list.length) {
        notesListHost.appendChild(el('div', { class: 'field-hint' }, 'Sin registros en este filtro.'));
        return;
      }
      list.forEach((n) => {
        const cls = n.type === 'wa' ? 'is-wa' : n.type === 'stage' ? 'is-stage' : n.type === 'quote' ? 'is-quote' : n.type === 'task' ? 'is-task' : '';
        notesListHost.appendChild(el('div', { class: `lb-note-item ${cls}` },
          el('div', { class: 'lb-note-time' }, formatNoteTime(n.at)),
          el('div', {}, n.text)
        ));
      });
    };
    const addNoteAction = () => {
      const txt = noteDraftIn.value.trim();
      if (!txt) return;
      addLeadLog(lead, 'note', txt);
      noteDraftIn.value = '';
      persist.leads();
      renderNotesList();
      updateModalTabCounts();
      refreshPipelineOnly();
    };
    noteDraftIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addNoteAction(); } });
    const histPane = el('div', { style: { display: 'none', flexDirection: 'column', gap: '8px' } },
      el('div', { class: 'lb-inline-composer' }, noteDraftIn, el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: addNoteAction }, ICONS.plus(14), 'Nota')),
      el('div', { class: 'lb-chip-select' }, ...logFilterBtns),
      notesListHost
    );

    const switchTab = (tab) => {
      activeTab = tab;
      infoPane.style.display = tab === 'info' ? 'flex' : 'none';
      tasksPane.style.display = tab === 'tasks' ? 'flex' : 'none';
      histPane.style.display = tab === 'hist' ? 'flex' : 'none';
      infoTabBtn.classList.toggle('is-active', tab === 'info');
      taskTabBtn.classList.toggle('is-active', tab === 'tasks');
      histTabBtn.classList.toggle('is-active', tab === 'hist');
    };
    infoTabBtn.addEventListener('click', () => switchTab('info'));
    taskTabBtn.addEventListener('click', () => switchTab('tasks'));
    histTabBtn.addEventListener('click', () => switchTab('hist'));

    renderTasksPane();
    renderNotesList();
    updateModalTabCounts();

    const sm = getScoreMeta(lead);
    const content = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '4px', minWidth: '0' } },
      el('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px', marginBottom: '6px' } },
        el('span', { class: `lb-score-badge ${sm.cls}` }, `${sm.label} · ${sm.score}`),
        el('span', { class: 'lb-pill' }, `${daysSince(lead.createdAt)}d en pipeline`),
        el('span', { class: 'lb-pill' }, `Prob. ${Math.round(STAGES[lead.stage].prob * 100)}%`)
      ),
      el('div', { class: 'lb-modal-tabs', role: 'tablist' }, infoTabBtn, taskTabBtn, histTabBtn),
      infoPane,
      tasksPane,
      histPane
    );

    handle = S.openModal({
      title: `${lead.id} · ${lead.name}`,
      content,
      footer: [
        el('button', { type: 'button', class: 'btn btn-danger btn-sm', onClick: async () => {
          if (!await S.confirmDialog({ title: `¿Eliminar ${lead.id}?`, message: `Se borrará "${lead.name}" y su historial.`, confirmText: 'Eliminar', danger: true })) return;
          state.leads = state.leads.filter((x) => x.id !== lead.id);
          state.selectedIds.delete(lead.id);
          persist.leads();
          if (handle) handle.close();
          refreshPipelineOnly();
          S.showToast(`Lead ${lead.id} eliminado.`, 'info');
        } }, ICONS.trash(14), 'Borrar'),
        el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: () => { if (handle) handle.close(); openQuoteModal(lead); } }, CRM_ICONS.quote(13), 'Cotiz.'),
        el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: () => S.printNode(buildSummarySheet(lead), 'lb-summary-sheet') }, ICONS.print(14), 'Ficha'),
        el('button', { type: 'button', class: 'btn btn-wa btn-sm', onClick: () => { if (handle) handle.close(); openWhatsAppTemplateModal(lead); } }, ICONS.wa(14), 'WA'),
        el('button', { type: 'button', class: 'btn btn-primary btn-sm', onClick: () => {
          S.clearFormErrors(content);
          if (nameIn.value.trim().length < 2) { switchTab('info'); S.setFieldError(nameIn, 'Nombre requerido.'); return; }
          if (phoneIn.value.replace(/\D/g, '').length < 7) { switchTab('info'); S.setFieldError(phoneIn, 'Teléfono inválido.'); return; }
          const prevStage = lead.stage;
          const prevVal = numNonNeg(lead.value);
          const nextVal = numNonNeg(valIn.value);
          Object.assign(lead, {
            name: nameIn.value.trim(), company: companyIn.value.trim(), phone: phoneIn.value.trim(),
            service: srvSel.value, value: nextVal, stage: stageSel.value, priority: prioSel.value,
            owner: ownerSel.value, source: srcSel.value, tags: Array.from(localTags),
            followUpDate: dueIn.value || '', lostReason: stageSel.value === 'lost' ? lostSel.value : ''
          });
          if (prevStage !== lead.stage) {
            state.guide.movedLead = true;
            addLeadLog(lead, 'stage', `Etapa cambiada: ${STAGES[prevStage].label} → ${STAGES[lead.stage].label}${lead.lostReason ? ` (${lead.lostReason})` : ''}`);
          } else if (prevVal !== nextVal) {
            addLeadLog(lead, 'note', `Valor actualizado: ${money(prevVal)} → ${money(nextVal)}`);
          } else {
            lead.updatedAt = new Date().toISOString();
          }
          persist.leads(); persist.guide();
          if (handle) handle.close();
          refreshPipelineOnly();
          S.showToast(`Cambios guardados en ${lead.id}.`, 'success');
        } }, ICONS.check(14), 'Guardar')
      ]
    });
  }

  // kpis
  function renderHeaderMetrics() {
    const activeLeads = state.leads.filter((l) => ACTIVE_STAGES.has(l.stage));
    const wonLeads = state.leads.filter((l) => l.stage === 'won');
    const lostLeads = state.leads.filter((l) => l.stage === 'lost');
    const pipelineVal = round2(activeLeads.reduce((s, l) => s + l.value, 0));
    const weightedVal = calcWeightedValue(activeLeads);
    const wonVal = round2(wonLeads.reduce((s, l) => s + l.value, 0));
    const closedTotal = wonLeads.length + lostLeads.length;
    const winRate = closedTotal ? Math.round((wonLeads.length / closedTotal) * 100) : 0;
    const dueCount = activeLeads.filter(isDueOrOverdue).length;
    const overdueCount = activeLeads.filter(isOverdue).length;
    const avgTicket = round2(getAvgDealValue());

    if (refs.wsChips) {
      clear(refs.wsChips);
      refs.wsChips.append(
        el('span', { class: 'lb-ws-chip' }, `Ticket prom. ${money(avgTicket)}`),
        el('span', { class: 'lb-ws-chip' }, `Win rate ${winRate}%`),
        el('span', { class: 'lb-ws-chip' }, `${state.settings.owners.length} asesores`)
      );
    }

    if (refs.kpiHost) {
      clear(refs.kpiHost);
      refs.kpiHost.append(
        el('div', { class: 'card kpi-card' },
          el('div', { class: 'kpi-label' }, 'Pipeline activo'),
          el('div', { class: 'kpi-value', style: { color: 'var(--accent-ink)' } }, money(pipelineVal)),
          el('div', { class: 'kpi-sub' }, `${activeLeads.length} oportunidades abiertas`)
        ),
        el('div', { class: 'card kpi-card', style: { borderTopColor: '#0284c7' } },
          el('div', { class: 'kpi-label' }, 'Forecast ponderado'),
          el('div', { class: 'kpi-value', style: { color: '#0284c7' } }, money(weightedVal)),
          el('div', { class: 'kpi-sub' }, 'Ajustado por prob. etapa')
        ),
        el('div', { class: 'card kpi-card', style: { borderTopColor: 'var(--lb-st-won)' } },
          el('div', { class: 'kpi-label' }, 'Cerrado ganado'),
          el('div', { class: 'kpi-value', style: { color: 'var(--lb-st-won)' } }, money(wonVal)),
          el('div', { class: 'kpi-sub' }, `${wonLeads.length} ganados · ${lostLeads.length} perdidos`)
        ),
        el('div', { class: 'card kpi-card', style: { borderTopColor: overdueCount > 0 ? 'var(--lb-st-lost)' : dueCount > 0 ? 'var(--lb-st-quoted)' : 'var(--accent)' } },
          el('div', { class: 'kpi-label' }, 'Seguimientos hoy'),
          el('div', { class: 'kpi-value', style: { color: overdueCount > 0 ? 'var(--lb-st-lost)' : dueCount > 0 ? 'var(--lb-st-quoted)' : 'var(--text)' } }, String(dueCount)),
          el('div', { class: 'kpi-sub' }, overdueCount > 0 ? `${overdueCount} vencido(s) críticos` : 'Agenda al día')
        )
      );
    }

    if (refs.funnelHost) {
      clear(refs.funnelHost);
      const totalAllVal = Math.max(1, state.leads.reduce((s, l) => s + Math.max(1, l.value), 0));
      const bar = el('div', { class: 'lb-funnel-bar' });
      const legend = el('div', { class: 'lb-funnel-legend' });
      STAGE_ORDER.forEach((stageId) => {
        const st = STAGES[stageId];
        const items = state.leads.filter((l) => l.stage === stageId);
        const sumVal = round2(items.reduce((s, l) => s + l.value, 0));
        const pct = Math.round((items.reduce((s, l) => s + Math.max(1, l.value), 0) / totalAllVal) * 100);
        if (items.length) {
          bar.appendChild(el('div', {
            class: 'lb-funnel-seg',
            title: `${st.label}: ${items.length} (${money(sumVal)})`,
            style: { width: `${Math.max(4, pct)}%`, background: st.color },
            onClick: () => {
              state.adminTab = 'pipeline';
              state.mobileStage = stageId;
              state.mobileStackAll = false;
              renderAll(false, true);
            }
          }));
        }
        legend.appendChild(el('button', {
          type: 'button', class: 'lb-funnel-item',
          onClick: () => {
            state.mobileStage = stageId;
            state.mobileStackAll = false;
            if (state.adminTab !== 'pipeline') { state.adminTab = 'pipeline'; renderAll(false, true); }
            else refreshPipelineOnly();
          }
        },
          el('span', { class: 'lb-dot', style: { background: st.color } }),
          el('strong', {}, `${st.label}`),
          ` ${items.length} (${money(sumVal)})`
        ));
      });
      refs.funnelHost.append(
        el('div', { class: 'lb-funnel-top' },
          el('strong', {}, 'Distribución del embudo por valor'),
          el('span', { style: { color: 'var(--text-muted)' } }, `${state.leads.length} leads totales`)
        ),
        bar,
        legend
      );
    }

    if (refs.tabCounts && refs.tabCounts.pipeline) {
      refs.tabCounts.pipeline.textContent = String(activeLeads.length);
    }
  }

  function buildFollowUpPill(lead) {
    if (!ACTIVE_STAGES.has(lead.stage) || !lead.followUpDate) return null;
    if (isOverdue(lead)) return el('span', { class: 'lb-pill is-overdue' }, CRM_ICONS.clock(11), `Venc. ${formatShortDate(lead.followUpDate)}`);
    if (isDueToday(lead)) return el('span', { class: 'lb-pill is-today' }, CRM_ICONS.clock(11), 'Hoy');
    return el('span', { class: 'lb-pill' }, CRM_ICONS.clock(11), formatShortDate(lead.followUpDate));
  }

  function buildStageSelectControl(lead) {
    const sel = makeSelect(STAGE_ORDER.map((id) => ({ value: id, label: STAGES[id].label })), lead.stage, {
      class: 'lb-stage-select', 'aria-label': `Etapa de ${lead.name}`
    });
    sel.addEventListener('click', (e) => e.stopPropagation());
    sel.addEventListener('change', (e) => { e.stopPropagation(); moveLeadStage(lead, sel.value); });
    return sel;
  }

  function buildLeadCard(lead, canDrag) {
    const idx = STAGE_ORDER.indexOf(lead.stage);
    const sm = getScoreMeta(lead);
    const tDone = (lead.tasks || []).filter((t) => t.done).length;
    const tTot = (lead.tasks || []).length;

    const prevBtn = el('button', { type: 'button', class: 'lb-mini-btn', disabled: idx <= 0, 'aria-label': 'Etapa anterior' }, CRM_ICONS.arrowLeft(14));
    prevBtn.addEventListener('click', (e) => { e.stopPropagation(); if (idx > 0) moveLeadStage(lead, STAGE_ORDER[idx - 1]); });
    const nextBtn = el('button', { type: 'button', class: 'lb-mini-btn', disabled: idx >= STAGE_ORDER.length - 1, 'aria-label': 'Siguiente etapa' }, CRM_ICONS.arrowRight(14));
    nextBtn.addEventListener('click', (e) => { e.stopPropagation(); if (idx < STAGE_ORDER.length - 1) moveLeadStage(lead, STAGE_ORDER[idx + 1]); });
    const quoteBtn = el('button', { type: 'button', class: 'lb-mini-btn', 'aria-label': 'Cotizar proforma', title: 'Cotizador proforma' }, CRM_ICONS.quote(13), 'Cot.');
    quoteBtn.addEventListener('click', (e) => { e.stopPropagation(); openQuoteModal(lead); });
    const waBtn = el('button', { type: 'button', class: 'lb-mini-btn is-wa', 'aria-label': 'WhatsApp' }, ICONS.wa(13), 'WA');
    waBtn.addEventListener('click', (e) => { e.stopPropagation(); openWhatsAppTemplateModal(lead); });

    const card = el('article', { class: 'lb-card', dataset: { leadId: lead.id }, role: 'button', tabIndex: 0 },
      el('div', { class: 'lb-card-top' },
        el('span', { class: 'lb-avatar', style: { background: avatarColor(lead.name) } }, initials(lead.name)),
        el('div', { class: 'lb-card-name-wrap' },
          el('div', { class: 'lb-card-name' }, lead.name),
          lead.company ? el('div', { class: 'lb-card-company' }, lead.company) : el('div', { class: 'lb-card-company' }, lead.id)
        ),
        el('span', { class: `lb-score-badge ${sm.cls}`, title: `Lead Score: ${sm.label}` }, String(sm.score))
      ),
      el('div', { class: 'lb-card-service' }, lead.service),
      el('div', { class: 'lb-card-value-row' },
        el('span', { class: 'lb-card-value' }, lead.value > 0 ? money(lead.value) : 'A cotizar'),
        el('span', { class: 'lb-card-owner' }, `${lead.id} · ${lead.owner}`)
      ),
      el('div', { class: 'lb-tags-row' },
        buildFollowUpPill(lead),
        lead.priority === 'high' ? el('span', { class: 'lb-pill is-prio-high' }, 'Alta') : null,
        el('span', { class: 'lb-pill' }, lead.source),
        lead.lostReason ? el('span', { class: 'lb-pill is-overdue' }, lead.lostReason) : null,
        ...(lead.tags || []).slice(0, 2).map((t) => el('span', { class: 'lb-pill is-tag' }, t))
      ),
      el('div', { class: 'lb-card-foot-stats' },
        el('div', { class: 'lb-mini-stats' },
          tTot > 0 ? el('span', { class: 'lb-mini-stat' }, CRM_ICONS.checkSq(11), `${tDone}/${tTot}`) : null,
          el('span', { class: 'lb-mini-stat' }, CRM_ICONS.msg(11), String((lead.notes || []).length))
        ),
        el('span', {}, `${daysSince(lead.createdAt)}d`)
      ),
      el('div', { class: 'lb-card-controls' },
        buildStageSelectControl(lead),
        el('div', { class: 'lb-ctrl-grid' }, prevBtn, nextBtn, quoteBtn, waBtn)
      )
    );

    card.addEventListener('click', () => openLeadDetailModal(lead));
    card.addEventListener('keydown', (e) => { if (e.target === card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openLeadDetailModal(lead); } });

    if (canDrag) {
      card.draggable = true;
      card.addEventListener('dragstart', (e) => {
        draggedLeadId = lead.id;
        card.classList.add('is-dragging');
        if (e.dataTransfer) { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', lead.id); }
      });
      card.addEventListener('dragend', () => {
        draggedLeadId = null;
        card.classList.remove('is-dragging');
        document.querySelectorAll('.lb-col.is-drop-target').forEach((c) => c.classList.remove('is-drop-target'));
      });
    }
    return card;
  }

  function renderBulkBar() {
    if (!refs.bulkHost) return;
    clear(refs.bulkHost);
    const count = state.selectedIds.size;
    if (state.role !== 'admin' || state.adminTab !== 'pipeline' || state.viewMode !== 'list' || count === 0) return;

    const stageSel = makeSelect([{ value: '', label: 'Mover etapa...' }, ...STAGE_ORDER.map((id) => ({ value: id, label: STAGES[id].label }))], '');
    const ownerSel = makeSelect([{ value: '', label: 'Asignar asesor...' }, ...state.settings.owners.map((o) => ({ value: o, label: o }))], '');

    stageSel.addEventListener('change', () => {
      const target = stageSel.value;
      if (!target) return;
      state.leads.filter((l) => state.selectedIds.has(l.id)).forEach((l) => {
        if (l.stage !== target) {
          l.stage = target;
          addLeadLog(l, 'stage', `Cambio por lote → ${STAGES[target].label}`);
        }
      });
      state.selectedIds.clear();
      persist.leads();
      refreshPipelineOnly();
      S.showToast(`Etapa actualizada en ${count} lead(s).`, 'success');
    });

    ownerSel.addEventListener('change', () => {
      const target = ownerSel.value;
      if (!target) return;
      state.leads.filter((l) => state.selectedIds.has(l.id)).forEach((l) => { l.owner = target; l.updatedAt = new Date().toISOString(); });
      state.selectedIds.clear();
      persist.leads();
      refreshPipelineOnly();
      S.showToast(`${count} lead(s) asignados a ${target}.`, 'success');
    });

    refs.bulkHost.appendChild(el('div', { class: 'lb-bulk-bar' },
      el('strong', { style: { fontSize: '0.82rem' } }, `${count} seleccionado${count === 1 ? '' : 's'}`),
      el('div', { class: 'lb-bulk-actions' },
        stageSel, ownerSel,
        el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: () => exportLeadsCSV(state.leads.filter((l) => state.selectedIds.has(l.id)), 'seleccion-leadboard') }, ICONS.download(13), 'CSV'),
        el('button', { type: 'button', class: 'btn btn-ghost btn-sm', onClick: () => { state.selectedIds.clear(); refreshPipelineOnly(); } }, 'Quitar')
      )
    ));
  }

  function refreshPipelineOnly() {
    renderHeaderMetrics();
    if (!refs.pipelineHost) return;
    const filtered = getFilteredLeads();

    if (refs.mobileBarHost) {
      clear(refs.mobileBarHost);
      if (state.viewMode === 'board') {
        const rail = el('div', { class: 'lb-stage-rail' },
          ...STAGE_ORDER.map((stageId) => {
            const c = filtered.filter((l) => l.stage === stageId).length;
            return el('button', {
              type: 'button',
              class: `lb-stage-pill ${!state.mobileStackAll && state.mobileStage === stageId ? 'is-active' : ''}`,
              onClick: () => { state.mobileStage = stageId; state.mobileStackAll = false; refreshPipelineOnly(); }
            },
              el('span', { class: 'lb-dot', style: { background: STAGES[stageId].color } }),
              `${STAGES[stageId].label} (${c})`
            );
          })
        );
        const toggleStackBtn = el('button', {
          type: 'button', class: 'btn btn-ghost btn-sm', style: { padding: '4px 8px', minHeight: '30px', fontSize: '0.73rem' },
          onClick: () => { state.mobileStackAll = !state.mobileStackAll; refreshPipelineOnly(); }
        }, CRM_ICONS.stack(13), state.mobileStackAll ? 'Solo 1 etapa' : 'Apilar las 5');

        refs.mobileBarHost.append(
          rail,
          el('div', { class: 'lb-mobile-stage-meta' },
            el('span', {}, state.mobileStackAll ? `Mostrando 5 columnas apiladas (${filtered.length})` : `Etapa: ${STAGES[state.mobileStage].label}`),
            toggleStackBtn
          )
        );
      }
    }

    clear(refs.pipelineHost);
    if (state.viewMode === 'list') {
      if (!filtered.length) {
        refs.pipelineHost.appendChild(el('div', { class: 'card empty-state' }, CRM_ICONS.list(32), el('strong', {}, 'No hay leads con estos filtros')));
        renderBulkBar();
        return;
      }
      const allSelected = filtered.every((l) => state.selectedIds.has(l.id));
      const selectAllChk = el('input', {
        type: 'checkbox', checked: allSelected,
        onChange: () => {
          if (selectAllChk.checked) filtered.forEach((l) => state.selectedIds.add(l.id));
          else filtered.forEach((l) => state.selectedIds.delete(l.id));
          refreshPipelineOnly();
        }
      });

      refs.pipelineHost.appendChild(el('div', { class: 'lb-list' },
        el('div', { class: 'lb-list-head-bar' },
          el('label', { class: 'lb-chk-label' }, selectAllChk, `Seleccionar todos (${filtered.length})`),
          el('span', { style: { color: 'var(--text-muted)' } }, `Total vista: ${money(filtered.reduce((s, l) => s + l.value, 0))}`)
        ),
        ...filtered.map((lead) => {
          const sm = getScoreMeta(lead);
          const isSel = state.selectedIds.has(lead.id);
          const chk = el('input', {
            type: 'checkbox', class: 'lb-row-chk', checked: isSel, 'aria-label': `Seleccionar ${lead.name}`,
            onClick: (e) => e.stopPropagation(),
            onChange: () => { if (chk.checked) state.selectedIds.add(lead.id); else state.selectedIds.delete(lead.id); refreshPipelineOnly(); }
          });
          const row = el('article', { class: `card lb-list-row ${isSel ? 'is-selected' : ''}`, dataset: { stage: lead.stage } },
            el('div', { class: 'lb-list-left' },
              chk,
              el('span', { class: 'lb-avatar', style: { background: avatarColor(lead.name) } }, initials(lead.name)),
              el('div', { class: 'lb-list-main' },
                el('div', { style: { display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' } },
                  el('strong', { style: { fontSize: '0.9rem' } }, lead.name),
                  lead.company ? el('span', { style: { fontSize: '0.78rem', color: 'var(--text-muted)' } }, `· ${lead.company}`) : null,
                  el('span', { class: `lb-score-badge ${sm.cls}` }, String(sm.score))
                ),
                el('div', { style: { fontSize: '0.77rem', color: 'var(--text-muted)', overflowWrap: 'anywhere' } },
                  `${lead.id} · ${lead.service} · ${lead.owner} · ${lead.source}`
                ),
                el('div', { class: 'lb-tags-row' },
                  el('strong', { style: { color: 'var(--accent-ink)', fontSize: '0.86rem', marginRight: '3px' } }, lead.value > 0 ? money(lead.value) : 'A cotizar'),
                  buildFollowUpPill(lead),
                  ...(lead.tags || []).slice(0, 2).map((t) => el('span', { class: 'lb-pill is-tag' }, t))
                )
              )
            ),
            el('div', { class: 'lb-list-actions' },
              buildStageSelectControl(lead),
              el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: (e) => { e.stopPropagation(); openQuoteModal(lead); } }, CRM_ICONS.quote(13), 'Cot.'),
              el('button', { type: 'button', class: 'btn btn-wa btn-sm', onClick: (e) => { e.stopPropagation(); openWhatsAppTemplateModal(lead); } }, ICONS.wa(13), 'WA')
            )
          );
          row.addEventListener('click', () => openLeadDetailModal(lead));
          return row;
        })
      ));
      renderBulkBar();
      return;
    }

    const canDrag = isFinePointer();
    const mobileSingle = isMobileBoard() && !state.mobileStackAll;
    const stagesToShow = mobileSingle ? [state.mobileStage] : STAGE_ORDER;
    const board = el('div', { class: 'lb-board' });

    stagesToShow.forEach((stageId) => {
      const stageMeta = STAGES[stageId];
      const colLeads = filtered.filter((l) => l.stage === stageId);
      const colSum = round2(colLeads.reduce((s, l) => s + l.value, 0));
      const colWeighted = calcWeightedValue(colLeads);
      const body = el('div', { class: 'lb-col-body' });

      if (!colLeads.length) body.appendChild(el('div', { class: 'lb-col-empty' }, 'Sin leads en esta etapa'));
      else colLeads.forEach((lead) => body.appendChild(buildLeadCard(lead, canDrag)));

      const col = el('section', { id: `lb-col-${stageId}`, class: 'lb-col', dataset: { stage: stageId }, 'aria-label': stageMeta.label },
        el('header', { class: 'lb-col-head' },
          el('div', { class: 'lb-col-title-row' },
            el('span', { class: 'lb-col-title' }, el('span', { class: 'lb-dot', style: { background: stageMeta.color } }), stageMeta.label),
            el('span', { class: 'lb-col-count' }, String(colLeads.length))
          ),
          el('div', { class: 'lb-col-sub' },
            el('span', {}, money(colSum)),
            ACTIVE_STAGES.has(stageId) ? el('span', {}, `Pond. ${money(colWeighted)}`) : el('span', {}, `${Math.round(stageMeta.prob * 100)}%`)
          )
        ),
        body
      );

      if (canDrag) {
        col.addEventListener('dragover', (e) => { if (!draggedLeadId) return; e.preventDefault(); col.classList.add('is-drop-target'); });
        col.addEventListener('dragleave', (e) => { if (!col.contains(e.relatedTarget)) col.classList.remove('is-drop-target'); });
        col.addEventListener('drop', (e) => {
          e.preventDefault();
          col.classList.remove('is-drop-target');
          const id = draggedLeadId || (e.dataTransfer ? e.dataTransfer.getData('text/plain') : '');
          const lead = state.leads.find((x) => x.id === id);
          if (lead) moveLeadStage(lead, stageId);
        });
      }
      board.appendChild(col);
    });

    refs.pipelineHost.appendChild(el('div', { class: 'lb-board-wrap' }, board));
    renderBulkBar();
  }

  // tabs admin
  function renderAdminPipelineTab(container) {
    const searchIn = el('input', {
      type: 'search', class: 'input lb-search-in',
      placeholder: 'Buscar nombre, empresa, etiqueta, ID...',
      value: state.searchQuery, 'aria-label': 'Buscar leads',
      onInput: (e) => { state.searchQuery = e.target.value; refreshPipelineOnly(); }
    });
    const srcSel = makeSelect([{ value: 'all', label: 'Todo origen' }, ...SOURCES.map((s) => ({ value: s, label: s }))], state.sourceFilter,
      { 'aria-label': 'Origen', onChange: (e) => { state.sourceFilter = e.target.value; refreshPipelineOnly(); } });
    const prioSel = makeSelect([{ value: 'all', label: 'Toda prio.' }, ...Object.keys(PRIORITIES).map((id) => ({ value: id, label: PRIORITIES[id].label }))], state.priorityFilter,
      { 'aria-label': 'Prioridad', onChange: (e) => { state.priorityFilter = e.target.value; refreshPipelineOnly(); } });
    const ownerSel = makeSelect([{ value: 'all', label: 'Todo equipo' }, ...state.settings.owners.map((o) => ({ value: o, label: o }))], state.ownerFilter,
      { 'aria-label': 'Asesor', onChange: (e) => { state.ownerFilter = e.target.value; refreshPipelineOnly(); } });
    const sortSel = makeSelect([
      { value: 'urgency', label: 'Orden: Urgencia' },
      { value: 'value', label: 'Mayor valor' },
      { value: 'score', label: 'Mayor score' },
      { value: 'newest', label: 'Más recientes' },
      { value: 'oldest', label: 'Más antiguos' }
    ], state.sortBy, { 'aria-label': 'Ordenar', onChange: (e) => { state.sortBy = e.target.value; refreshPipelineOnly(); } });

    const dueBtn = el('button', {
      type: 'button', class: `lb-due-toggle ${state.onlyDueFilter ? 'is-active' : ''}`,
      onClick: () => { state.onlyDueFilter = !state.onlyDueFilter; dueBtn.classList.toggle('is-active', state.onlyDueFilter); refreshPipelineOnly(); }
    }, CRM_ICONS.clock(12), 'Hoy / Vencidos');

    const clearBtn = el('button', {
      type: 'button', class: 'lb-due-toggle',
      onClick: () => {
        state.searchQuery = ''; state.sourceFilter = 'all'; state.priorityFilter = 'all';
        state.ownerFilter = 'all'; state.onlyDueFilter = false; state.sortBy = 'urgency';
        renderAll(false, true);
      }
    }, 'Limpiar');

    const boardBtn = el('button', { type: 'button', class: `seg-btn ${state.viewMode === 'board' ? 'is-active' : ''}` }, CRM_ICONS.kanban(14), 'Tablero');
    const listBtn = el('button', { type: 'button', class: `seg-btn ${state.viewMode === 'list' ? 'is-active' : ''}` }, CRM_ICONS.list(14), 'Lista');
    boardBtn.addEventListener('click', () => { state.viewMode = 'board'; boardBtn.classList.add('is-active'); listBtn.classList.remove('is-active'); refreshPipelineOnly(); });
    listBtn.addEventListener('click', () => { state.viewMode = 'list'; listBtn.classList.add('is-active'); boardBtn.classList.remove('is-active'); refreshPipelineOnly(); });

    const mobileBarHost = el('div', { class: 'lb-mobile-stage-bar' });
    const pipelineHost = el('div', { style: { minWidth: '0' } });
    refs.mobileBarHost = mobileBarHost;
    refs.pipelineHost = pipelineHost;

    container.append(
      el('div', { class: 'section-bar' },
        el('strong', { style: { fontSize: '0.96rem' } }, 'Pipeline comercial'),
        el('div', { class: 'lb-section-actions' },
          el('div', { class: 'segmented' }, boardBtn, listBtn),
          el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: () => exportLeadsCSV(getFilteredLeads()) }, ICONS.download(14), 'CSV')
        )
      ),
      el('div', { class: 'lb-toolbar' },
        el('div', { class: 'lb-search-wrap' }, CRM_ICONS.search(14), searchIn),
        srcSel, prioSel, ownerSel, sortSel,
        el('div', { class: 'lb-toolbar-flags' }, dueBtn, hasActiveFilters() ? clearBtn : null)
      ),
      mobileBarHost,
      pipelineHost
    );

    refreshPipelineOnly();
  }

  function buildDonutSVG(segments, size = 148, stroke = 18) {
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
    bg.setAttribute('stroke', 'var(--lb-col-bg)'); bg.setAttribute('stroke-width', String(stroke));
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

  function renderAdminAnalyticsTab(container) {
    const totalLeads = state.leads.length;
    const wonLeads = state.leads.filter((l) => l.stage === 'won');
    const lostLeads = state.leads.filter((l) => l.stage === 'lost');
    const activeLeads = state.leads.filter((l) => ACTIVE_STAGES.has(l.stage));
    const weightedTotal = calcWeightedValue(activeLeads);
    const closedCount = wonLeads.length + lostLeads.length;
    const winRate = closedCount ? Math.round((wonLeads.length / closedCount) * 100) : 0;

    // donut
    const donutSegs = [
      { label: 'Cerrado ganado', value: round2(wonLeads.reduce((s, l) => s + l.value, 0)), color: '#15803d' },
      { label: 'Forecast ponderado', value: weightedTotal, color: '#4f46e5' },
      { label: 'Perdido', value: round2(lostLeads.reduce((s, l) => s + l.value, 0)), color: '#b91c1c' }
    ];
    const donutCard = el('article', { class: 'card lb-panel-card' },
      el('div', { class: 'lb-panel-title' }, el('span', {}, 'Salud comercial y forecast'), el('span', { class: 'badge badge-info' }, `Win rate ${winRate}%`)),
      el('div', { class: 'lb-donut-wrap' },
        el('div', { class: 'lb-donut-box' },
          buildDonutSVG(donutSegs),
          el('div', { class: 'lb-donut-center' },
            el('div', { style: { fontSize: '0.67rem', color: 'var(--text-muted)', fontWeight: '700' } }, 'PROYECCIÓN'),
            el('strong', { style: { fontSize: '0.95rem', overflowWrap: 'anywhere' } }, money(donutSegs[0].value + donutSegs[1].value))
          )
        ),
        el('div', { class: 'lb-donut-legend' },
          ...donutSegs.map((seg) => el('div', { class: 'lb-legend-row' },
            el('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px' } }, el('span', { class: 'lb-dot', style: { background: seg.color } }), seg.label),
            el('strong', {}, money(seg.value))
          ))
        )
      )
    );

    // embudo
    const maxStageCount = Math.max(1, ...STAGE_ORDER.map((id) => state.leads.filter((l) => l.stage === id).length));
    const funnelCard = el('article', { class: 'card lb-panel-card' },
      el('div', { class: 'lb-panel-title' }, el('span', {}, 'Conversión por etapa'), el('span', { class: 'field-hint' }, `${totalLeads} registros`)),
      el('div', { class: 'lb-bar-list' },
        ...STAGE_ORDER.map((id) => {
          const items = state.leads.filter((l) => l.stage === id);
          const pct = Math.round((items.length / Math.max(1, totalLeads)) * 100);
          return el('div', { class: 'lb-bar-item' },
            el('div', { class: 'lb-bar-head' },
              el('strong', {}, `${STAGES[id].label} (${items.length})`),
              el('span', { style: { color: 'var(--text-muted)' } }, `${money(items.reduce((s, l) => s + l.value, 0))} · ${pct}%`)
            ),
            el('div', { class: 'lb-bar-track' }, el('div', { class: 'lb-bar-fill', style: { width: `${Math.round((items.length / maxStageCount) * 100)}%`, background: STAGES[id].color } }))
          );
        })
      )
    );

    // canales
    const maxSrcVal = Math.max(1, ...SOURCES.map((src) => state.leads.filter((l) => l.source === src).reduce((s, l) => s + l.value, 0)));
    const sourceCard = el('article', { class: 'card lb-panel-card' },
      el('div', { class: 'lb-panel-title' }, el('span', {}, 'Rendimiento por canal')),
      el('div', { class: 'lb-bar-list' },
        ...SOURCES.map((src) => {
          const arr = state.leads.filter((l) => l.source === src);
          const val = round2(arr.reduce((s, l) => s + l.value, 0));
          const won = arr.filter((l) => l.stage === 'won').length;
          return el('div', { class: 'lb-bar-item' },
            el('div', { class: 'lb-bar-head' },
              el('strong', {}, `${src} (${arr.length})`),
              el('span', { style: { color: 'var(--text-muted)' } }, `${money(val)} · ${won} gan.`)
            ),
            el('div', { class: 'lb-bar-track' }, el('div', { class: 'lb-bar-fill', style: { width: `${Math.round((val / maxSrcVal) * 100)}%`, background: '#0284c7' } }))
          );
        })
      )
    );

    // carga por asesor
    const maxOwnVal = Math.max(1, ...state.settings.owners.map((o) => state.leads.filter((l) => l.owner === o && l.stage !== 'lost').reduce((s, l) => s + l.value, 0)));
    const ownerCard = el('article', { class: 'card lb-panel-card' },
      el('div', { class: 'lb-panel-title' }, el('span', {}, 'Carga por asesor')),
      el('div', { class: 'lb-bar-list' },
        ...state.settings.owners.map((o) => {
          const arr = state.leads.filter((l) => l.owner === o && l.stage !== 'lost');
          const val = round2(arr.reduce((s, l) => s + l.value, 0));
          const active = arr.filter((l) => ACTIVE_STAGES.has(l.stage)).length;
          return el('div', { class: 'lb-bar-item' },
            el('div', { class: 'lb-bar-head' },
              el('strong', {}, `${o} (${active} act.)`),
              el('span', { style: { color: 'var(--text-muted)' } }, money(val))
            ),
            el('div', { class: 'lb-bar-track' }, el('div', { class: 'lb-bar-fill', style: { width: `${Math.round((val / maxOwnVal) * 100)}%` } }))
          );
        })
      )
    );

    // motivo de perdida
    const lostReasonsMap = new Map();
    lostLeads.forEach((l) => {
      const k = l.lostReason || 'Sin especificar';
      lostReasonsMap.set(k, (lostReasonsMap.get(k) || 0) + 1);
    });
    const lostCard = el('article', { class: 'card lb-panel-card' },
      el('div', { class: 'lb-panel-title' }, el('span', {}, 'Motivos de pérdida'), el('span', { class: 'badge badge-danger' }, `${lostLeads.length}`)),
      lostLeads.length
        ? el('div', { class: 'lb-bar-list' },
            ...Array.from(lostReasonsMap.entries()).map(([r, c]) => el('div', { class: 'lb-bar-item' },
              el('div', { class: 'lb-bar-head' }, el('strong', {}, r), el('span', {}, `${c} lead(s)`)),
              el('div', { class: 'lb-bar-track' }, el('div', { class: 'lb-bar-fill', style: { width: `${Math.round((c / Math.max(1, lostLeads.length)) * 100)}%`, background: 'var(--lb-st-lost)' } }))
            ))
          )
        : el('div', { class: 'field-hint' }, 'Excelente: no hay tratos marcados como perdidos.')
    );

    // alertas
    const dueList = activeLeads.filter(isDueOrOverdue).sort((a, b) => a.followUpDate.localeCompare(b.followUpDate));
    const alertsCard = el('article', { class: 'card lb-panel-card' },
      el('div', { class: 'lb-panel-title' }, el('span', {}, 'Seguimientos pendientes'), el('span', { class: `badge ${dueList.length ? 'badge-warning' : 'badge-success'}` }, String(dueList.length))),
      dueList.length
        ? el('div', { class: 'lb-alert-list' },
            ...dueList.slice(0, 6).map((l) => el('div', { class: `lb-alert-row ${isOverdue(l) ? 'is-overdue' : ''}` },
              el('div', { style: { minWidth: '0', flex: '1 1 140px' } },
                el('strong', { style: { display: 'block', overflowWrap: 'anywhere' } }, `${l.name} · ${money(l.value)}`),
                el('span', { class: 'field-hint' }, `${isOverdue(l) ? `Venc. ${formatShortDate(l.followUpDate)}` : 'Vence hoy'} · ${l.owner}`)
              ),
              el('div', { style: { display: 'flex', gap: '5px' } },
                el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: () => openLeadDetailModal(l) }, 'Ver'),
                el('button', { type: 'button', class: 'btn btn-wa btn-sm', onClick: () => openWhatsAppTemplateModal(l) }, ICONS.wa(13))
              )
            ))
          )
        : el('div', { class: 'field-hint' }, 'No tienes seguimientos vencidos ni para hoy.')
    );

    container.append(
      el('div', { class: 'section-bar' },
        el('strong', { style: { fontSize: '0.96rem' } }, 'Analítica del embudo y rendimiento'),
        el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: () => exportLeadsCSV(state.leads, 'reporte-leadboard') }, ICONS.download(14), 'Exportar reporte')
      ),
      el('div', { class: 'lb-analytics-grid' }, donutCard, funnelCard, sourceCard, ownerCard, lostCard, alertsCard)
    );
  }

  function renderAdminTemplatesTab(container) {
    const sampleLead = state.leads.find((l) => l.id === state.tplPreviewLeadId) || state.leads[0] || {
      id: 'LD-401', name: 'Carlos Méndez', service: state.settings.services[0], value: 450, owner: state.settings.owners[0]
    };
    let activeTextarea = null;
    const previewNodes = [];

    const leadSel = makeSelect(
      state.leads.length ? state.leads.map((l) => ({ value: l.id, label: `${l.id} · ${l.name}` })) : [{ value: '', label: 'Sin leads' }],
      sampleLead.id,
      { 'aria-label': 'Lead de vista previa', style: { maxWidth: '220px' } }
    );
    leadSel.addEventListener('change', () => {
      state.tplPreviewLeadId = leadSel.value;
      const cur = state.leads.find((l) => l.id === state.tplPreviewLeadId) || sampleLead;
      previewNodes.forEach(({ tpl, node }) => { node.textContent = interpolateTemplate(tpl.body, cur); });
    });

    const varBar = el('div', { class: 'lb-var-bar' },
      el('strong', {}, 'Insertar variable:'),
      ...TEMPLATE_VARS.map((tok) => el('button', {
        type: 'button', class: 'lb-var-chip',
        onClick: () => {
          const target = activeTextarea || container.querySelector('.lb-tpl-textarea');
          if (!target) return;
          const st = target.selectionStart ?? target.value.length;
          const en = target.selectionEnd ?? target.value.length;
          target.value = `${target.value.slice(0, st)}${tok}${target.value.slice(en)}`;
          target.dispatchEvent(new Event('input', { bubbles: true }));
          target.focus();
        }
      }, tok))
    );

    const grid = el('div', { class: 'lb-tpl-grid' });
    state.templates.forEach((tpl) => {
      const titleIn = el('input', { class: 'input', maxlength: 45, value: tpl.name });
      const bodyArea = el('textarea', { class: 'lb-textarea lb-tpl-textarea', maxlength: 500 });
      bodyArea.value = tpl.body;
      const preview = el('div', { class: 'lb-preview-box' }, interpolateTemplate(tpl.body, sampleLead));
      previewNodes.push({ tpl, node: preview });

      titleIn.addEventListener('input', () => { tpl.name = titleIn.value; });
      bodyArea.addEventListener('focus', () => { activeTextarea = bodyArea; });
      bodyArea.addEventListener('input', () => {
        tpl.body = bodyArea.value;
        const cur = state.leads.find((l) => l.id === state.tplPreviewLeadId) || sampleLead;
        preview.textContent = interpolateTemplate(bodyArea.value, cur);
      });

      grid.appendChild(el('article', { class: 'card lb-tpl-card' },
        el('div', { class: 'lb-tpl-head' },
          el('span', { class: `badge ${STAGES[tpl.stageHint]?.badge || 'badge-info'}` }, `Sugerida: ${STAGES[tpl.stageHint]?.label || 'General'}`),
          el('span', { class: 'field-hint' }, tpl.id)
        ),
        el('div', { class: 'field' }, el('label', {}, 'Nombre de la plantilla'), titleIn),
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
        el('div', { class: 'lb-section-actions' },
          leadSel,
          el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: async () => {
            if (!await S.confirmDialog({ title: '¿Restaurar plantillas?', message: 'Volverán al texto base recomendado.', confirmText: 'Restaurar', danger: false })) return;
            state.templates = buildDefaultTemplates(); persist.templates(); renderAll(false, true);
          } }, 'Base')
        )
      ),
      varBar,
      grid
    );
  }

  function renderAdminSettingsTab(container) {
    const st = state.settings;
    const nameIn = el('input', { class: 'input', maxlength: 60, value: st.businessName });
    const tagIn = el('input', { class: 'input', maxlength: 120, value: st.tagline });
    const slaIn = el('input', { class: 'input', maxlength: 80, value: st.responseSla });
    const currSel = makeSelect(CURRENCIES.map((c) => ({ value: c.symbol, label: c.label })), st.currency);
    const servicesArea = el('textarea', { class: 'lb-textarea', style: { minHeight: '110px' } });
    servicesArea.value = st.services.join('\n');
    const ownersArea = el('textarea', { class: 'lb-textarea', style: { minHeight: '84px' } });
    ownersArea.value = st.owners.join('\n');

    const card = el('div', { class: 'card lb-panel-card', style: { marginTop: '12px' } },
      el('strong', { style: { fontSize: '0.98rem' } }, 'Configuración del workspace'),
      el('div', { class: 'lb-two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Empresa ({empresa}) *'), nameIn),
        el('div', { class: 'field' }, el('label', {}, 'Moneda'), currSel)
      ),
      el('div', { class: 'lb-two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Subtítulo'), tagIn),
        el('div', { class: 'field' }, el('label', {}, 'SLA visible'), slaIn)
      ),
      el('div', { class: 'lb-two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Servicios (uno por línea)'), servicesArea),
        el('div', { class: 'field' }, el('label', {}, 'Asesores / Equipo (uno por línea)'), ownersArea)
      ),
      el('div', { style: { display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '8px', paddingTop: '8px', borderTop: '1px dashed var(--lb-border)' } },
        el('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '6px' } },
          el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: exportJSONBackup }, ICONS.download(14), 'Respaldo JSON'),
          el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: triggerImportJSON }, CRM_ICONS.upload(14), 'Importar JSON')
        ),
        el('button', { type: 'button', class: 'btn btn-primary btn-sm', onClick: () => {
          S.clearFormErrors(card);
          if (!nameIn.value.trim()) { S.setFieldError(nameIn, 'Obligatorio.'); return; }
          const parsedSrv = servicesArea.value.split('\n').map((x) => x.trim()).filter(Boolean);
          const parsedOwn = ownersArea.value.split('\n').map((x) => x.trim()).filter(Boolean);
          if (!parsedSrv.length) { S.setFieldError(servicesArea, 'Agrega al menos 1 servicio.'); return; }
          if (!parsedOwn.length) { S.setFieldError(ownersArea, 'Agrega al menos 1 asesor.'); return; }
          Object.assign(st, {
            businessName: nameIn.value.trim(), tagline: tagIn.value.trim(), responseSla: slaIn.value.trim(),
            currency: currSel.value, services: Array.from(new Set(parsedSrv)), owners: Array.from(new Set(parsedOwn))
          });
          normalizeState();
          persist.settings();
          renderAll(false, true);
          S.showToast('Configuración guardada.', 'success');
        } }, ICONS.check(14), 'Guardar ajustes')
      )
    );
    container.appendChild(card);
  }

  function renderAdminView(animate = true) {
    const wrap = el('div', { class: animate ? 'view-enter' : '' });
    const guide = renderGuideCard();
    if (guide) wrap.appendChild(guide);

    const wsChips = el('div', { class: 'lb-ws-chips' });
    refs.wsChips = wsChips;
    wrap.appendChild(el('header', { class: 'lb-ws-header' },
      el('div', { class: 'lb-ws-brand' },
        el('span', { class: 'lb-ws-mark' }, initials(state.settings.businessName || 'LB')),
        el('div', { class: 'lb-ws-meta' },
          el('h1', { class: 'lb-ws-title' }, `${state.settings.businessName} · CRM`),
          wsChips
        )
      ),
      el('div', { class: 'lb-ws-actions' },
        el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: exportJSONBackup }, ICONS.download(14), 'Respaldo'),
        el('button', { type: 'button', class: 'btn btn-primary btn-sm', onClick: () => openNewLeadModal() }, ICONS.plus(14), 'Nuevo lead')
      )
    ));

    const kpiHost = el('section', { class: 'kpi-grid', 'aria-label': 'KPIs comerciales' });
    const funnelHost = el('section', { class: 'card lb-funnel-card', 'aria-label': 'Embudo' });
    refs.kpiHost = kpiHost;
    refs.funnelHost = funnelHost;
    wrap.append(kpiHost, funnelHost);
    renderHeaderMetrics();

    const activeCount = state.leads.filter((l) => ACTIVE_STAGES.has(l.stage)).length;
    const pipelineCountSpan = el('span', { class: 'lb-tab-count' }, String(activeCount));
    refs.tabCounts = { pipeline: pipelineCountSpan };

    const tabs = [
      { id: 'pipeline', node: el('button', { type: 'button', role: 'tab', class: `admin-tab ${state.adminTab === 'pipeline' ? 'is-active' : ''}`, onClick: () => { state.adminTab = 'pipeline'; renderAll(false, false); } }, CRM_ICONS.kanban(14), 'Pipeline', pipelineCountSpan) },
      { id: 'analytics', node: el('button', { type: 'button', role: 'tab', class: `admin-tab ${state.adminTab === 'analytics' ? 'is-active' : ''}`, onClick: () => { state.adminTab = 'analytics'; state.guide.checkedAnalytics = true; persist.guide(); renderAll(false, false); } }, CRM_ICONS.chart(14), 'Métricas') },
      { id: 'templates', node: el('button', { type: 'button', role: 'tab', class: `admin-tab ${state.adminTab === 'templates' ? 'is-active' : ''}`, onClick: () => { state.adminTab = 'templates'; renderAll(false, false); } }, CRM_ICONS.msg(14), 'Plantillas WA (4)') },
      { id: 'settings', node: el('button', { type: 'button', role: 'tab', class: `admin-tab ${state.adminTab === 'settings' ? 'is-active' : ''}`, onClick: () => { state.adminTab = 'settings'; renderAll(false, false); } }, ICONS.settings(14), 'Ajustes') }
    ];
    wrap.appendChild(el('nav', { class: 'admin-tabs', role: 'tablist' }, ...tabs.map((t) => t.node)));

    const body = el('div', { style: { minWidth: '0' } });
    if (state.adminTab === 'pipeline') renderAdminPipelineTab(body);
    else if (state.adminTab === 'analytics') renderAdminAnalyticsTab(body);
    else if (state.adminTab === 'templates') renderAdminTemplatesTab(body);
    else renderAdminSettingsTab(body);

    wrap.appendChild(body);
    appRoot.appendChild(wrap);
    refs.bulkHost = fabRoot;
    renderBulkBar();
  }

  // vista publica
  function renderClientIntakeView(animate = true) {
    clear(fabRoot);
    const wrap = el('div', { class: animate ? 'view-enter' : '' });

    wrap.appendChild(el('section', { class: 'lb-hero' },
      el('div', { style: { minWidth: '0', flex: '1 1 240px' } },
        el('div', { class: 'lb-eyebrow' }, 'Captación de prospectos · Conectado al CRM'),
        el('h1', { class: 'lb-hero-title' }, `Cotiza con ${state.settings.businessName}`),
        el('p', { class: 'lb-hero-sub' }, state.settings.tagline)
      ),
      el('span', { class: 'badge badge-info' }, state.settings.responseSla)
    ));

    const summaryPreview = el('div', { class: 'lb-preview-box' });
    const updateSummary = () => {
      const hint = SERVICE_HINTS[state.intakeService] || 'A medida';
      summaryPreview.textContent =
        `Servicio: ${state.intakeService}\nReferencia: ${hint}\nUrgencia: ${state.intakeUrgency}\nContacto: ${state.intakeContactPref}`;
    };
    updateSummary();

    const srvChips = el('div', { class: 'lb-chip-select' });
    const chipBtns = state.settings.services.map((srv) => el('button', {
      type: 'button',
      class: `lb-srv-chip ${state.intakeService === srv ? 'is-active' : ''}`,
      onClick: () => {
        state.intakeService = srv;
        chipBtns.forEach((b, i) => b.classList.toggle('is-active', state.settings.services[i] === srv));
        updateSummary();
      }
    }, SERVICE_HINTS[srv] ? `${srv} · ${SERVICE_HINTS[srv]}` : srv));
    srvChips.append(...chipBtns);

    const urgOpts = ['Explorando', 'Normal', 'Alta / Esta semana'];
    const urgBtns = urgOpts.map((u) => el('button', {
      type: 'button', class: `lb-srv-chip lb-srv-chip-sm ${state.intakeUrgency === u ? 'is-active' : ''}`,
      onClick: () => { state.intakeUrgency = u; urgBtns.forEach((b, i) => b.classList.toggle('is-active', urgOpts[i] === u)); updateSummary(); }
    }, u));

    const nameIn = el('input', { id: 'lb-in-name', class: 'input', maxlength: 70, placeholder: 'Ej: Marcos Delgado', value: state.intakeName, onInput: (e) => { state.intakeName = e.target.value; S.clearFieldError(nameIn); } });
    const companyIn = el('input', { id: 'lb-in-company', class: 'input', maxlength: 70, placeholder: 'Nombre de tu marca', value: state.intakeCompany, onInput: (e) => { state.intakeCompany = e.target.value; } });
    const phoneIn = el('input', { id: 'lb-in-phone', type: 'tel', inputMode: 'tel', class: 'input', maxlength: 30, placeholder: '0414-5550199', value: state.intakePhone, onInput: (e) => { state.intakePhone = e.target.value; S.clearFieldError(phoneIn); } });
    const valIn = el('input', { id: 'lb-in-val', type: 'number', inputMode: 'decimal', class: 'input', min: '0', step: '10', placeholder: 'Opcional', value: state.intakeValue, onInput: (e) => { state.intakeValue = e.target.value; } });
    const srcSel = makeSelect(SOURCES.map((s) => ({ value: s, label: s })), state.intakeSource, { onChange: (e) => { state.intakeSource = e.target.value; } });
    const prefSel = makeSelect(['Solo texto WA', 'Llamada mañana', 'Llamada tarde'].map((p) => ({ value: p, label: p })), state.intakeContactPref, { onChange: (e) => { state.intakeContactPref = e.target.value; updateSummary(); } });
    const noteIn = el('textarea', { id: 'lb-in-note', class: 'lb-textarea', maxlength: 240, placeholder: '¿Qué proceso deseas mejorar o automatizar?', onInput: (e) => { state.intakeNote = e.target.value; } });
    noteIn.value = state.intakeNote;

    const formCard = el('div', { class: 'card lb-panel-card' },
      el('div', { class: 'field' }, el('label', {}, '1. ¿Qué solución te interesa? *'), srvChips),
      el('div', { class: 'field' }, el('label', {}, '2. Urgencia del proyecto'), el('div', { class: 'lb-chip-select' }, ...urgBtns)),
      el('div', { class: 'lb-two-col' },
        el('div', { class: 'field' }, el('label', { for: 'lb-in-name' }, 'Nombre completo *'), nameIn),
        el('div', { class: 'field' }, el('label', { for: 'lb-in-company' }, 'Empresa / marca'), companyIn)
      ),
      el('div', { class: 'lb-two-col' },
        el('div', { class: 'field' }, el('label', { for: 'lb-in-phone' }, 'WhatsApp / Teléfono *'), phoneIn),
        el('div', { class: 'field' }, el('label', { for: 'lb-in-val' }, `Presupuesto est. (${state.settings.currency})`), valIn)
      ),
      el('div', { class: 'lb-two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Canal de contacto'), prefSel),
        el('div', { class: 'field' }, el('label', {}, '¿Cómo nos conociste?'), srcSel)
      ),
      el('div', { class: 'field' }, el('label', { for: 'lb-in-note' }, 'Detalles'), noteIn),
      el('button', {
        type: 'button', class: 'btn btn-primary', style: { width: '100%', minHeight: '44px' },
        onClick: () => {
          S.clearFormErrors(formCard);
          if (state.intakeName.trim().length < 2) { S.setFieldError(nameIn, 'Escribe tu nombre.'); nameIn.focus(); return; }
          if (state.intakePhone.replace(/\D/g, '').length < 7) { S.setFieldError(phoneIn, 'Mínimo 7 dígitos.'); phoneIn.focus(); return; }

          state.seq += 1;
          const nowIso = new Date().toISOString();
          const budget = numNonNeg(state.intakeValue);
          const isHigh = state.intakeUrgency === 'Alta / Esta semana' || budget >= 500;
          const lead = normalizeLead({
            id: `LD-${state.seq}`, name: state.intakeName.trim(), company: state.intakeCompany.trim(),
            phone: state.intakePhone.trim(), service: state.intakeService, value: budget,
            stage: 'new', priority: isHigh ? 'high' : 'medium', source: state.intakeSource,
            owner: state.settings.owners[state.seq % state.settings.owners.length],
            tags: state.intakeUrgency === 'Alta / Esta semana' ? ['Urgente'] : [],
            followUpDate: S.todayISO(),
            tasks: [{ id: `tk-${Date.now()}`, text: `Contactar (${state.intakeContactPref})`, done: false }],
            createdAt: nowIso, updatedAt: nowIso,
            notes: [{ id: `n-${Date.now()}`, at: nowIso, type: 'note', text: `${state.intakeNote.trim() || 'Solicitud desde formulario público.'} [Urgencia: ${state.intakeUrgency} · Pref.: ${state.intakeContactPref}]` }]
          });
          state.leads.unshift(lead);
          state.mobileStage = 'new';
          state.intakeName = ''; state.intakeCompany = ''; state.intakePhone = '';
          state.intakeValue = ''; state.intakeNote = '';
          persist.seq(); persist.leads();
          renderAll(false, false);
          S.showToast(`Solicitud ${lead.id} registrada en el CRM.`, 'success', 3200);

          let mH = null;
          mH = S.openModal({
            title: `Solicitud recibida · ${lead.id}`,
            content: el('div', { style: { display: 'flex', flexDirection: 'column', gap: '9px' } },
              el('p', { style: { margin: 0, fontSize: '0.86rem', lineHeight: '1.42' } }, `Asignada a ${lead.owner} en la etapa "Nuevo" con seguimiento para hoy.`),
              el('div', { class: 'lb-preview-box' }, `Hola ${state.settings.businessName}, envié la solicitud ${lead.id} para *${lead.service}* (${lead.name}). Preferencia: ${state.intakeContactPref}.`)
            ),
            footer: [
              el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: () => mH && mH.close() }, 'Listo'),
              el('button', { type: 'button', class: 'btn btn-primary btn-sm', onClick: () => { if (mH) mH.close(); switchRole(); } }, CRM_ICONS.kanban(13), 'Ver en CRM'),
              el('button', { type: 'button', class: 'btn btn-wa btn-sm', onClick: () => {
                if (mH) mH.close();
                S.openWhatsAppModal({ title: `Enviar ${lead.id}`, subtitle: 'Confirmación lista.', message: `Hola ${state.settings.businessName}, soy ${lead.name} (${lead.id}). Me interesa *${lead.service}*.` });
              } }, ICONS.wa(13), 'WA')
            ]
          });
        }
      }, ICONS.check(15), 'Enviar solicitud')
    );

    const asideCard = el('aside', { class: 'card lb-panel-card lb-intake-aside', style: { borderTop: '3px solid var(--accent)' } },
      el('strong', { style: { fontSize: '0.94rem' } }, 'Resumen en vivo'),
      summaryPreview,
      el('p', { style: { margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: '1.42' } },
        'Cada envío crea el lead en "Nuevo", asigna asesor por turno, genera la primera tarea y activa la insignia de no leídos en el botón Panel CRM.'
      ),
      el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: switchRole }, CRM_ICONS.kanban(14), 'Abrir Panel CRM')
    );

    wrap.appendChild(el('div', { class: 'lb-intake-layout' }, formCard, asideCard));
    appRoot.appendChild(wrap);
  }

  function renderAll(animate = false, preserveScroll = false) {
    const sy = preserveScroll ? window.scrollY : 0;
    renderTopbar();
    clear(appRoot);
    if (state.role === 'admin') renderAdminView(animate);
    else renderClientIntakeView(animate);
    renderFooter();
    if (preserveScroll) {
      try { window.scrollTo({ top: sy, behavior: 'instant' }); }
      catch { window.scrollTo(0, sy); }
    }
  }

  renderAll(true, false);
})();
