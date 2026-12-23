(function () {
  'use strict';

  const S = window.Shared;
  const { el, clear, svg, ICONS, round2 } = S;

  const DB = S.StorageDB('sb_v1_');
  const WEEKDAYS_SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const MONTHS_SHORT = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const STAFF_COLORS = ['#0f766e', '#9a3412', '#334155', '#1d4ed8', '#6d28d9'];
  const CURRENCIES = [
    { symbol: '$', label: '$ (USD)' },
    { symbol: '€', label: '€ (EUR)' },
    { symbol: 'Bs.', label: 'Bs. (VES)' },
    { symbol: 'MX$', label: 'MX$ (MXN)' },
    { symbol: 'COP $', label: 'COP $ (COP)' },
    { symbol: 'S/', label: 'S/ (PEN)' },
    { symbol: 'RD$', label: 'RD$ (DOP)' }
  ];

  const STATUS_META = {
    pending: { label: 'Pendiente', badge: 'badge-warning' },
    confirmed: { label: 'Confirmada', badge: 'badge-info' },
    completed: { label: 'Completada', badge: 'badge-success' },
    cancelled: { label: 'Cancelada', badge: 'badge-danger' },
    noshow: { label: 'No asistió', badge: 'badge-neutral' }
  };

  const BOOK_ICONS = {
    calendar: (s = 16) => svg('0 0 24 24', [
      ['rect', { x: 3, y: 4, width: 18, height: 18, rx: 2 }],
      ['path', { d: 'M16 2v4M8 2v4M3 10h18' }]
    ], { size: s }),
    clock: (s = 16) => svg('0 0 24 24', [
      ['circle', { cx: 12, cy: 12, r: 9 }],
      ['path', { d: 'M12 7v5l3 2' }]
    ], { size: s }),
    user: (s = 16) => svg('0 0 24 24', [
      ['circle', { cx: 12, cy: 8, r: 4 }],
      ['path', { d: 'M4 20c1.5-4 5-6 8-6s6.5 2 8 6' }]
    ], { size: s }),
    ban: (s = 16) => svg('0 0 24 24', [
      ['circle', { cx: 12, cy: 12, r: 9 }],
      ['path', { d: 'M5.6 5.6l12.8 12.8' }]
    ], { size: s }),
    list: (s = 16) => svg('0 0 24 24', [
      ['path', { d: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01' }]
    ], { size: s }),
    sparkle: (s = 16) => svg('0 0 24 24', [
      ['path', { d: 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z' }]
    ], { size: s }),
    pin: (s = 15) => svg('0 0 24 24', [
      ['path', { d: 'M21 10c0 7-9 12-9 12s-9-5-9-12a9 9 0 0 1 18 0z' }],
      ['circle', { cx: 12, cy: 10, r: 3 }]
    ], { size: s })
  };

  // helpers de fecha
  function parseISODateLocal(dateStr) {
    const [y, m, d] = String(dateStr || '').split('-').map(Number);
    return new Date(y || 2026, (m || 1) - 1, d || 1);
  }
  function toMin(hhmm) {
    const [h, m] = String(hhmm || '00:00').split(':').map(Number);
    return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
  }
  function fromMin(total) {
    const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(total)));
    return `${String(Math.floor(clamped / 60)).padStart(2, '0')}:${String(clamped % 60).padStart(2, '0')}`;
  }
  function nowLocalMinutes() {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  }
  function intPos(v, fallback = 30) {
    const n = Math.floor(Number(v));
    return Number.isFinite(n) && n > 0 ? n : fallback;
  }
  function formatLongDate(dateStr) {
    const d = parseISODateLocal(dateStr);
    return `${WEEKDAYS_SHORT[d.getDay()]} ${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
  }
  function initials(name) {
    return String(name || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0] || '').join('').toUpperCase();
  }
  function csvSafe(v) {
    const s = String(v ?? '');
    return /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  }
  function makeSelect(options, selectedValue, attrs = {}) {
    const node = el('select', { class: 'select', ...attrs },
      ...options.map((o) => el('option', { value: o.value }, o.label))
    );
    node.value = String(selectedValue ?? '');
    return node;
  }

  function buildSeedData() {
    const today = S.todayISO();
    const tomorrow = S.addDaysISO(1);
    const services = [
      { id: 'srv-1', name: 'Corte clásico o degradado', category: 'Cortes', durationMin: 35, price: 12, description: 'Asesoría rápida, lavado ligero y peinado.', active: true },
      { id: 'srv-2', name: 'Corte + perfilado de barba', category: 'Cortes', durationMin: 60, price: 19, description: 'Toalla tibia, navaja y bálsamo calmante.', active: true },
      { id: 'srv-3', name: 'Perfilado de barba con navaja', category: 'Cuidado', durationMin: 25, price: 9, description: 'Definición precisa y aceite hidratante.', active: true },
      { id: 'srv-4', name: 'Limpieza facial express', category: 'Cuidado', durationMin: 40, price: 18, description: 'Vapor suave, exfoliación y mascarilla.', active: true },
      { id: 'srv-5', name: 'Manicura ejecutiva', category: 'Cuidado', durationMin: 40, price: 14, description: 'Limado, cutícula e hidratación mate.', active: true },
      { id: 'srv-6', name: 'Hidratación capilar profunda', category: 'Tratamientos', durationMin: 50, price: 26, description: 'Ampolla nutritiva, masaje y secado.', active: true },
      { id: 'srv-7', name: 'Masaje descontracturante', category: 'Tratamientos', durationMin: 60, price: 35, description: 'Espalda, cuello y hombros (aceite neutro).', active: true }
    ];
    const staff = [
      { id: 'st-1', name: 'Mateo Rivas', role: 'Barbero senior', categories: ['Cortes', 'Cuidado'], color: '#0f766e', active: true },
      { id: 'st-2', name: 'Camila Soto', role: 'Esteticista facial', categories: ['Cuidado', 'Tratamientos'], color: '#9a3412', active: true },
      { id: 'st-3', name: 'Lucas Herrera', role: 'Estilista & masaje', categories: ['Cortes', 'Tratamientos'], color: '#334155', active: true }
    ];
    const blocks = [
      { id: 'blk-1', date: 'all', start: '13:00', end: '14:00', staffId: 'all', reason: 'Pausa de almuerzo' },
      { id: 'blk-2', date: tomorrow, start: '11:00', end: '12:00', staffId: 'st-1', reason: 'Reposición de insumos' }
    ];
    const bookings = [
      {
        id: 'CT-3041', createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
        serviceId: 'srv-1', serviceName: 'Corte clásico o degradado', durationMin: 35, price: 12,
        staffId: 'st-1', staffName: 'Mateo Rivas', date: today, startMin: 600,
        clientName: 'Diego Morales', clientPhone: '0412-5550192', note: 'Degradado medio', status: 'completed'
      },
      {
        id: 'CT-3042', createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
        serviceId: 'srv-4', serviceName: 'Limpieza facial express', durationMin: 40, price: 18,
        staffId: 'st-2', staffName: 'Camila Soto', date: today, startMin: 690,
        clientName: 'Valeria Paredes', clientPhone: '0414-5550843', note: 'Piel sensible', status: 'confirmed'
      },
      {
        id: 'CT-3043', createdAt: new Date(Date.now() - 3600000).toISOString(),
        serviceId: 'srv-7', serviceName: 'Masaje descontracturante', durationMin: 60, price: 35,
        staffId: 'st-3', staffName: 'Lucas Herrera', date: today, startMin: 960,
        clientName: 'Andrés Salazar', clientPhone: '0424-5550311', note: 'Foco en zona lumbar', status: 'pending'
      },
      {
        id: 'CT-3044', createdAt: new Date(Date.now() - 1800000).toISOString(),
        serviceId: 'srv-2', serviceName: 'Corte + perfilado de barba', durationMin: 60, price: 19,
        staffId: 'st-1', staffName: 'Mateo Rivas', date: tomorrow, startMin: 570,
        clientName: 'Sofía / Regalo (demo)', clientPhone: '0412-5550774', note: 'Confirmar por WhatsApp', status: 'pending'
      },
      {
        id: 'CT-3045', createdAt: new Date(Date.now() - 900000).toISOString(),
        serviceId: 'srv-6', serviceName: 'Hidratación capilar profunda', durationMin: 50, price: 26,
        staffId: 'st-2', staffName: 'Camila Soto', date: tomorrow, startMin: 900,
        clientName: 'Elena Vargas', clientPhone: '0416-5550460', note: '', status: 'confirmed'
      }
    ];

    return {
      settings: {
        businessName: 'Estudio Brisa',
        tagline: 'Barbería, estética y cuidado personal · Reserva sin llamadas',
        address: 'Calle Los Olivos #18, Local 2 (ficticia)',
        currency: '$',
        openTime: '09:00',
        closeTime: '19:00',
        slotStep: 30,
        workDays: [1, 2, 3, 4, 5, 6],
        defaultStatus: 'pending',
        policy: 'Pago en el local. Avisa con al menos 2 horas si necesitas reprogramar o cancelar.'
      },
      services,
      staff,
      blocks,
      bookings,
      myBookingIds: ['CT-3044'],
      seq: 3045,
      seenBookingIds: bookings.map((b) => b.id),
      guide: { hidden: false, pickedService: false, pickedSlot: false, createdBooking: false, checkedAdmin: false }
    };
  }

  const isArr = (v) => Array.isArray(v);
  const isSettings = (v) => v && typeof v === 'object' && typeof v.businessName === 'string';
  const isGuide = (v) => v && typeof v === 'object';

  const seed = buildSeedData();
  const state = {
    role: S.getRole('client', ['client', 'admin']),
    settings: DB.get('settings', seed.settings, isSettings),
    services: DB.get('services', seed.services, isArr),
    staff: DB.get('staff', seed.staff, isArr),
    blocks: DB.get('blocks', seed.blocks, isArr),
    bookings: DB.get('bookings', seed.bookings, isArr),
    myBookingIds: DB.get('myBookingIds', seed.myBookingIds, isArr),
    seq: Number(DB.get('seq', seed.seq, (n) => Number.isFinite(Number(n)))) || 3045,
    seenBookingIds: DB.get('seenBookingIds', seed.seenBookingIds, isArr),
    guide: DB.get('guide', seed.guide, isGuide),
    // estado UI
    clientTab: 'book',
    clientPane: 'pick',
    serviceCategory: 'Todos',
    selectedServiceId: null,
    selectedStaffId: 'any',
    selectedDate: '',
    autoSkippedToday: false,
    selectedSlotMin: null,
    formName: '',
    formPhone: '',
    formNote: '',
    adminTab: 'agenda',
    agendaDate: S.todayISO(),
    agendaShowUpcoming: false,
    agendaStatusFilter: 'all',
    agendaStaffFilter: 'all',
    agendaViewMode: 'list'
  };

  function normalizeState() {
    state.settings = { ...seed.settings, ...state.settings };
    if (!Array.isArray(state.settings.workDays) || !state.settings.workDays.length) {
      state.settings.workDays = [1, 2, 3, 4, 5, 6];
    }
    state.settings.slotStep = [15, 30, 60].includes(Number(state.settings.slotStep)) ? Number(state.settings.slotStep) : 30;
    state.guide = { ...seed.guide, ...state.guide };
    const firstActive = state.services.find((s) => s.active);
    if (!state.selectedServiceId || !state.services.some((s) => s.id === state.selectedServiceId && s.active)) {
      state.selectedServiceId = firstActive ? firstActive.id : null;
    }
  }
  normalizeState();

  const persist = {
    settings: () => DB.set('settings', state.settings),
    services: () => DB.set('services', state.services),
    staff: () => DB.set('staff', state.staff),
    blocks: () => DB.set('blocks', state.blocks),
    bookings: () => DB.set('bookings', state.bookings),
    myIds: () => DB.set('myBookingIds', state.myBookingIds),
    seq: () => DB.set('seq', state.seq),
    seen: () => DB.set('seenBookingIds', state.seenBookingIds),
    guide: () => DB.set('guide', state.guide)
  };

  const money = (v) => S.formatCurrency(v, state.settings.currency || '$');
  const getServiceById = (id) => state.services.find((s) => s.id === id);
  const getStaffById = (id) => state.staff.find((s) => s.id === id);
  const getUnseenCount = () => state.bookings.filter((b) => !state.seenBookingIds.includes(b.id)).length;

  function markBookingsSeen() {
    const ids = state.bookings.map((b) => b.id);
    if (!ids.some((id) => !state.seenBookingIds.includes(id))) return;
    state.seenBookingIds = Array.from(new Set([...state.seenBookingIds, ...ids]));
    persist.seen();
  }

  function isWorkDay(dateStr) {
    const wd = parseISODateLocal(dateStr).getDay();
    return state.settings.workDays.includes(wd);
  }

  function getQualifiedStaff(category) {
    const active = state.staff.filter((st) => st.active);
    const matching = active.filter((st) => !Array.isArray(st.categories) || !st.categories.length || st.categories.includes(category));
    return matching.length ? matching : active;
  }

  function isStaffFreeAt({ staffId, dateStr, startMin, durationMin, excludeBookingId = null }) {
    const endMin = startMin + durationMin;
    const openMin = toMin(state.settings.openTime);
    const closeMin = toMin(state.settings.closeTime);
    if (!isWorkDay(dateStr) || startMin < openMin || endMin > closeMin) return false;

    const hitBlock = state.blocks.some((bl) => {
      if (bl.date !== 'all' && bl.date !== dateStr) return false;
      if (bl.staffId !== 'all' && bl.staffId !== staffId) return false;
      const bStart = toMin(bl.start);
      const bEnd = toMin(bl.end);
      return startMin < bEnd && endMin > bStart;
    });
    if (hitBlock) return false;

    const hitBooking = state.bookings.some((bk) => {
      if (excludeBookingId && bk.id === excludeBookingId) return false;
      if (bk.date !== dateStr || bk.staffId !== staffId) return false;
      if (bk.status === 'cancelled' || bk.status === 'noshow') return false;
      const bStart = Number(bk.startMin);
      const bEnd = bStart + intPos(bk.durationMin, 30);
      return startMin < bEnd && endMin > bStart;
    });
    return !hitBooking;
  }

  function pickBalancedFreeStaff({ service, dateStr, startMin, excludeBookingId = null }) {
    const candidates = getQualifiedStaff(service.category).filter((st) =>
      isStaffFreeAt({ staffId: st.id, dateStr, startMin, durationMin: intPos(service.durationMin, 30), excludeBookingId })
    );
    if (!candidates.length) return null;
    candidates.sort((a, b) => {
      const ca = state.bookings.filter((bk) => bk.date === dateStr && bk.staffId === a.id && bk.status !== 'cancelled' && bk.status !== 'noshow').length;
      const cb = state.bookings.filter((bk) => bk.date === dateStr && bk.staffId === b.id && bk.status !== 'cancelled' && bk.status !== 'noshow').length;
      return ca - cb;
    });
    return candidates[0];
  }

  function getAvailableSlots({ service, staffId, dateStr, excludeBookingId = null, allowPast = false }) {
    if (!service || !dateStr || !isWorkDay(dateStr)) return [];
    const openMin = toMin(state.settings.openTime);
    const closeMin = toMin(state.settings.closeTime);
    const step = intPos(state.settings.slotStep, 30);
    const dur = intPos(service.durationMin, 30);
    const isToday = dateStr === S.todayISO();
    const minStartToday = allowPast ? 0 : nowLocalMinutes() + 15;

    const targetStaff = staffId && staffId !== 'any'
      ? [getStaffById(staffId)].filter((s) => s && s.active)
      : getQualifiedStaff(service.category);

    if (!targetStaff.length) return [];
    const slots = [];
    for (let t = openMin; t + dur <= closeMin; t += step) {
      if (isToday && t < minStartToday) continue;
      const freeStaff = targetStaff.filter((st) =>
        isStaffFreeAt({ staffId: st.id, dateStr, startMin: t, durationMin: dur, excludeBookingId })
      );
      if (freeStaff.length) slots.push({ startMin: t, label: fromMin(t), freeCount: freeStaff.length });
    }
    return slots;
  }

  function findInitialBookableDate() {
    const srv = getServiceById(state.selectedServiceId);
    const today = S.todayISO();
    for (let i = 0; i < 14; i += 1) {
      const ds = S.addDaysISO(i);
      if (isWorkDay(ds) && (!srv || getAvailableSlots({ service: srv, staffId: 'any', dateStr: ds }).length > 0)) {
        return { date: ds, skippedToday: i > 0 && ds !== today };
      }
    }
    return { date: today, skippedToday: false };
  }

  const initDate = findInitialBookableDate();
  state.selectedDate = initDate.date;
  state.autoSkippedToday = initDate.skippedToday;
  S.setQueryParams({ role: state.role });

  const topbarRoot = document.getElementById('topbar-root');
  const appRoot = document.getElementById('app-root');
  const fabRoot = document.getElementById('fab-root');
  const footerRoot = document.getElementById('demo-footer-root');

  window.addEventListener('storage', (e) => {
    if (!e.key || !e.key.startsWith('sb_v1_')) return;
    state.settings = DB.get('settings', state.settings, isSettings);
    state.services = DB.get('services', state.services, isArr);
    state.staff = DB.get('staff', state.staff, isArr);
    state.blocks = DB.get('blocks', state.blocks, isArr);
    state.bookings = DB.get('bookings', state.bookings, isArr);
    state.myBookingIds = DB.get('myBookingIds', state.myBookingIds, isArr);
    state.seq = Number(DB.get('seq', state.seq)) || state.seq;
    state.seenBookingIds = DB.get('seenBookingIds', state.seenBookingIds, isArr);
    state.guide = DB.get('guide', state.guide, isGuide);
    normalizeState();
    renderAll(false, true);
  });

  // whatsapp
  function formatBookingWhatsApp(bk, isReminder = false) {
    const endLabel = fromMin(Number(bk.startMin) + intPos(bk.durationMin, 30));
    const lines = [
      isReminder ? `*Recordatorio de cita · ${bk.id}*` : `*Solicitud de cita · ${bk.id}*`,
      `${state.settings.businessName}`,
      '',
      `Servicio: ${bk.serviceName} (${bk.durationMin} min)`,
      `Profesional: ${bk.staffName}`,
      `Fecha: ${formatLongDate(bk.date)}`,
      `Hora: ${fromMin(bk.startMin)} – ${endLabel}`,
      `Precio est.: *${money(bk.price)}*`,
      '',
      `Cliente: ${bk.clientName}`,
      `Tel: ${bk.clientPhone}`
    ];
    if (bk.note) lines.push(`Nota: ${bk.note}`);
    lines.push('', isReminder
      ? '¡Te esperamos! Responde a este mensaje si necesitas reprogramar.'
      : 'Por favor confírmame disponibilidad de esta franja. ¡Gracias!');
    return lines.join('\n');
  }

  function downloadICS(bk) {
    const dt = bk.date.replace(/-/g, '');
    const startHHMM = fromMin(bk.startMin).replace(':', '');
    const endHHMM = fromMin(Number(bk.startMin) + intPos(bk.durationMin, 30)).replace(':', '');
    const stampUTC = `${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`;
    const esc = (s) => String(s || '')
      .replace(/\\/g, '\\\\')
      .replace(/\r?\n/g, '\\n')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,');

    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//SlotBook WA Demo//ES',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      `UID:${esc(bk.id)}@slotbook-demo.local`,
      `DTSTAMP:${stampUTC}`,
      `DTSTART:${dt}T${startHHMM}00`,
      `DTEND:${dt}T${endHHMM}00`,
      `SUMMARY:${esc(`${bk.serviceName} — ${state.settings.businessName}`)}`,
      `DESCRIPTION:${esc(`Folio: ${bk.id}\nProfesional: ${bk.staffName}\nCliente: ${bk.clientName}${bk.note ? `\nNota: ${bk.note}` : ''}`)}`,
      `LOCATION:${esc(state.settings.address)}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cita-${bk.id}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    S.showToast(`Evento .ics de ${bk.id} descargado.`, 'success');
  }

  function exportBookingsCSV(list) {
    if (!list.length) {
      S.showToast('No hay citas para exportar.', 'warning');
      return;
    }
    const headers = ['Folio', 'Fecha', 'Inicio', 'Fin', 'Estado', 'Servicio', 'Duracion_Min', 'Precio', 'Profesional', 'Cliente', 'Telefono', 'Nota'];
    const rows = list.map((b) => [
      b.id, b.date, fromMin(b.startMin), fromMin(Number(b.startMin) + intPos(b.durationMin, 30)),
      STATUS_META[b.status]?.label || b.status,
      csvSafe(b.serviceName), intPos(b.durationMin, 30), round2(b.price),
      csvSafe(b.staffName), csvSafe(b.clientName), csvSafe(b.clientPhone), csvSafe(b.note)
    ]);
    S.exportCSV(`agenda-slotbook-${S.todayISO()}.csv`, headers, rows);
    S.showToast(`CSV exportado (${list.length} citas).`, 'success');
  }

  function buildReceiptNode(bk) {
    const endLabel = fromMin(Number(bk.startMin) + intPos(bk.durationMin, 30));
    const sm = STATUS_META[bk.status] || STATUS_META.pending;
    return el('div', { class: 'sb-receipt' },
      el('div', { class: 'sb-receipt-head' },
        el('p', { class: 'sb-receipt-title' }, state.settings.businessName),
        el('div', { style: { fontSize: '0.8rem', color: '#475569', marginTop: '3px', overflowWrap: 'anywhere' } }, state.settings.address),
        el('div', { style: { fontSize: '0.78rem', fontWeight: '700', marginTop: '6px', color: '#0f766e' } }, `COMPROBANTE ${bk.id} · ${sm.label.toUpperCase()}`)
      ),
      el('div', { class: 'sb-receipt-row' }, el('span', {}, 'Servicio'), el('strong', {}, bk.serviceName)),
      el('div', { class: 'sb-receipt-row' }, el('span', {}, 'Profesional'), el('strong', {}, bk.staffName)),
      el('div', { class: 'sb-receipt-row' }, el('span', {}, 'Fecha'), el('strong', {}, formatLongDate(bk.date))),
      el('div', { class: 'sb-receipt-row' }, el('span', {}, 'Horario'), el('strong', {}, `${fromMin(bk.startMin)} – ${endLabel} (${bk.durationMin} min)`)),
      el('div', { class: 'sb-receipt-row' }, el('span', {}, 'Cliente'), el('strong', {}, bk.clientName)),
      el('div', { class: 'sb-receipt-row' }, el('span', {}, 'Teléfono'), el('strong', {}, bk.clientPhone)),
      bk.note ? el('div', { class: 'sb-receipt-row' }, el('span', {}, 'Nota'), el('strong', {}, bk.note)) : null,
      el('div', { class: 'sb-receipt-row sb-receipt-total' }, el('span', {}, 'Total estimado'), el('span', {}, money(bk.price))),
      el('p', { style: { fontSize: '0.75rem', color: '#64748b', textAlign: 'center', margin: '12px 0 0' } }, state.settings.policy)
    );
  }

  function openReceiptModal(bk, isNew = false) {
    let handle = null;
    const node = buildReceiptNode(bk);
    handle = S.openModal({
      title: isNew ? `Cita registrada · ${bk.id}` : `Comprobante · ${bk.id}`,
      content: el('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } },
        isNew ? el('div', { class: 'sb-notice' }, ICONS.check(16), el('span', {}, 'La franja quedó apartada localmente. Envía el resumen por WhatsApp para confirmar.')) : null,
        node
      ),
      footer: [
        el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => handle && handle.close() }, isNew ? 'Listo' : 'Cerrar'),
        el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => downloadICS(bk) }, BOOK_ICONS.calendar(15), '.ics'),
        el('button', { type: 'button', class: 'btn btn-primary', onClick: () => S.printNode(node, 'sb-receipt') }, ICONS.print(15), 'Imprimir'),
        el('button', { type: 'button', class: 'btn btn-wa', onClick: () => S.openWhatsAppModal({
          title: `Enviar cita ${bk.id}`,
          subtitle: 'Mensaje estructurado listo para enviar por WhatsApp.',
          message: formatBookingWhatsApp(bk, false)
        }) }, ICONS.wa(15), 'Enviar WA')
      ]
    });
  }

  function switchRole() {
    state.role = state.role === 'client' ? 'admin' : 'client';
    if (state.role === 'admin') {
      state.guide.checkedAdmin = true;
      persist.guide();
      markBookingsSeen();
    }
    S.setQueryParams({ role: state.role });
    renderAll(true, false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleResetDemo() {
    const ok = await S.confirmDialog({
      title: '¿Reiniciar datos de prueba?',
      message: 'Se restaurarán los servicios, profesionales, bloqueos y citas iniciales.',
      confirmText: 'Sí, reiniciar', danger: true
    });
    if (!ok) return;
    const fresh = buildSeedData();
    DB.reset(fresh);
    state.settings = fresh.settings;
    state.services = fresh.services;
    state.staff = fresh.staff;
    state.blocks = fresh.blocks;
    state.bookings = fresh.bookings;
    state.myBookingIds = fresh.myBookingIds;
    state.seq = fresh.seq;
    state.seenBookingIds = fresh.seenBookingIds;
    state.guide = fresh.guide;
    state.clientTab = 'book';
    state.clientPane = 'pick';
    state.selectedServiceId = fresh.services[0].id;
    state.selectedStaffId = 'any';
    const init = findInitialBookableDate();
    state.selectedDate = init.date;
    state.autoSkippedToday = init.skippedToday;
    state.selectedSlotMin = null;
    state.formName = '';
    state.formPhone = '';
    state.formNote = '';
    state.agendaDate = S.todayISO();
    state.agendaShowUpcoming = false;
    renderAll(true, false);
    S.showToast('Agenda restaurada a datos iniciales.', 'success');
  }

  function renderTopbar() {
    const isAdmin = state.role === 'admin';
    S.renderDemoTopbar(topbarRoot, {
      title: state.settings.businessName || 'SlotBook WA',
      roleBadge: isAdmin ? 'Panel Agenda' : 'Reservar Cita',
      roleBadgeClass: isAdmin ? 'badge-warning' : 'badge-info',
      roleToggleLabel: isAdmin ? 'Vista Cliente' : 'Panel Agenda',
      roleToggleClass: isAdmin ? 'btn-secondary' : 'btn-primary',
      roleToggleBadge: isAdmin ? 0 : getUnseenCount(),
      onToggleRole: switchRole,
      onReset: handleResetDemo
    });
  }

  function renderFooter() {
    clear(footerRoot);
    footerRoot.appendChild(el('div', { class: 'container demo-footer-inner' },
      el('span', {}, 'Demo interactiva local · Las citas, bloqueos y horarios se guardan únicamente en este navegador (sin envío real de WhatsApp).'),
      state.guide.hidden
        ? el('button', { type: 'button', class: 'btn btn-ghost btn-sm', onClick: () => { state.guide.hidden = false; persist.guide(); renderAll(false, true); } }, 'Mostrar guía rápida')
        : null
    ));
  }

  function renderGuideCard() {
    if (state.guide.hidden) return null;
    const steps = [
      { done: state.guide.pickedService, num: '1', label: 'Elige servicio y especialista', action: () => {
        const s = state.services.find((x) => x.active);
        if (s) { state.selectedServiceId = s.id; state.guide.pickedService = true; persist.guide(); renderAll(false, true); }
      } },
      { done: state.guide.pickedSlot, num: '2', label: 'Escoge fecha y franja libre', action: () => {
        const s = getServiceById(state.selectedServiceId);
        if (!s) return;
        const slots = getAvailableSlots({ service: s, staffId: state.selectedStaffId, dateStr: state.selectedDate });
        if (slots.length) {
          state.selectedSlotMin = slots[0].startMin;
          state.guide.pickedSlot = true;
          persist.guide();
          renderClientBookingRefresh();
          S.showToast(`Franja ${slots[0].label} preseleccionada.`, 'info');
        }
      } },
      { done: state.guide.createdBooking, num: '3', label: 'Confirma y genera mensaje WA', action: () => {
        if (state.selectedSlotMin === null) { S.showToast('Elige una hora disponible en el paso 3.', 'info'); return; }
        state.clientPane = 'confirm';
        const lay = document.getElementById('sb-layout');
        if (lay) lay.dataset.pane = 'confirm';
        syncClientMobileBtns();
        renderFab();
        document.getElementById('sb-name-in')?.focus();
      } },
      { done: state.guide.checkedAdmin, num: '4', label: 'Gestiona estados en "Panel Agenda"', action: switchRole }
    ];
    return el('section', { class: 'card guide-card', 'aria-label': 'Guía rápida' },
      el('div', { class: 'guide-head' },
        el('strong', { style: { fontSize: '0.88rem' } }, 'Pruébalo en 4 pasos rápidos:'),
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

  // vista cliente
  let cRefs = {
    layout: null, pickBtn: null, confirmBtn: null, digestHost: null,
    submitBtn: null, slotsHost: null, staffHost: null, daysHost: null,
    servicesHost: null, dateJumpIn: null
  };

  function syncClientMobileBtns() {
    if (!cRefs.pickBtn || !cRefs.confirmBtn) return;
    const isPick = state.clientPane === 'pick';
    cRefs.pickBtn.classList.toggle('is-active', isPick);
    cRefs.pickBtn.setAttribute('aria-selected', String(isPick));
    cRefs.confirmBtn.classList.toggle('is-active', !isPick);
    cRefs.confirmBtn.setAttribute('aria-selected', String(!isPick));
    clear(cRefs.confirmBtn);
    cRefs.confirmBtn.append(ICONS.check(15), state.selectedSlotMin !== null ? `Confirmar (${fromMin(state.selectedSlotMin)})` : 'Confirmar');
  }

  function renderFab() {
    clear(fabRoot);
    if (state.role !== 'client' || state.clientTab !== 'book' || state.clientPane === 'confirm' || state.selectedSlotMin === null) return;
    const srv = getServiceById(state.selectedServiceId);
    if (!srv) return;
    fabRoot.appendChild(el('button', {
      type: 'button', class: 'sb-fab',
      onClick: () => {
        state.clientPane = 'confirm';
        if (cRefs.layout) cRefs.layout.dataset.pane = 'confirm';
        syncClientMobileBtns();
        renderFab();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
      el('div', { class: 'sb-fab-left' },
        el('span', { class: 'sb-fab-title' }, `${fromMin(state.selectedSlotMin)} · ${srv.name}`),
        el('span', { class: 'sb-fab-sub' }, `${formatLongDate(state.selectedDate)} · ${money(srv.price)}`)
      ),
      el('span', { style: { fontWeight: '800', fontSize: '0.84rem', whiteSpace: 'nowrap', flexShrink: 0 } }, 'Continuar →')
    ));
  }

  function refreshDigestOnly() {
    if (!cRefs.digestHost) return;
    clear(cRefs.digestHost);
    const srv = getServiceById(state.selectedServiceId);
    const stObj = state.selectedStaffId === 'any' ? null : getStaffById(state.selectedStaffId);
    const endLabel = srv && state.selectedSlotMin !== null ? fromMin(state.selectedSlotMin + intPos(srv.durationMin, 30)) : '';

    cRefs.digestHost.append(
      el('div', { class: 'sb-digest-row' }, el('span', {}, 'Servicio'), el('strong', {}, srv ? srv.name : 'Selecciona uno')),
      el('div', { class: 'sb-digest-row' }, el('span', {}, 'Duración'), el('strong', {}, srv ? `${srv.durationMin} min` : '—')),
      el('div', { class: 'sb-digest-row' }, el('span', {}, 'Profesional'), el('strong', {}, stObj ? stObj.name : 'Cualquiera disponible')),
      el('div', { class: 'sb-digest-row' }, el('span', {}, 'Fecha'), el('strong', {}, state.selectedDate ? formatLongDate(state.selectedDate) : '—')),
      el('div', { class: 'sb-digest-row' }, el('span', {}, 'Horario'), el('strong', { style: { color: state.selectedSlotMin !== null ? 'var(--accent-ink)' : 'var(--warning)' } },
        state.selectedSlotMin !== null ? `${fromMin(state.selectedSlotMin)} – ${endLabel}` : 'Elige una franja libre'
      )),
      el('div', { class: 'sb-digest-row sb-digest-total' }, el('span', {}, 'Total estimado'), el('span', {}, srv ? money(srv.price) : '—'))
    );
    if (cRefs.submitBtn) {
      cRefs.submitBtn.disabled = !srv || state.selectedSlotMin === null;
      clear(cRefs.submitBtn);
      cRefs.submitBtn.append(ICONS.wa(16), state.selectedSlotMin !== null ? 'Reservar y generar WA' : 'Elige fecha y hora');
    }
    syncClientMobileBtns();
    renderFab();
  }

  function renderServicesGrid() {
    if (!cRefs.servicesHost) return;
    clear(cRefs.servicesHost);
    const active = state.services.filter((s) => s.active && (state.serviceCategory === 'Todos' || s.category === state.serviceCategory));
    if (!active.length) {
      cRefs.servicesHost.appendChild(el('div', { class: 'empty-state', style: { gridColumn: '1 / -1' } }, el('strong', {}, 'No hay servicios activos en esta categoría')));
      return;
    }
    active.forEach((s) => {
      const selected = s.id === state.selectedServiceId;
      cRefs.servicesHost.appendChild(el('button', {
        type: 'button', class: `sb-service-card ${selected ? 'is-selected' : ''}`,
        onClick: () => {
          state.selectedServiceId = s.id;
          state.guide.pickedService = true;
          const qualified = getQualifiedStaff(s.category);
          if (state.selectedStaffId !== 'any' && !qualified.some((st) => st.id === state.selectedStaffId)) {
            state.selectedStaffId = 'any';
          }
          state.selectedSlotMin = null;
          persist.guide();
          renderClientBookingRefresh();
        }
      },
        el('div', { style: { minWidth: '0' } },
          el('div', { class: 'sb-srv-top' },
            el('span', { class: 'sb-srv-name' }, s.name),
            el('span', { class: 'sb-srv-price' }, money(s.price))
          ),
          s.description ? el('p', { class: 'sb-srv-desc', style: { marginTop: '4px' } }, s.description) : null
        ),
        el('div', { class: 'sb-srv-foot' },
          el('span', { class: 'sb-srv-cat' }, s.category),
          el('span', { class: 'sb-srv-dur' }, BOOK_ICONS.clock(12), `${s.durationMin} min`)
        )
      ));
    });
  }

  function renderStaffRow() {
    if (!cRefs.staffHost) return;
    clear(cRefs.staffHost);
    const srv = getServiceById(state.selectedServiceId);
    const qualified = srv ? getQualifiedStaff(srv.category) : state.staff.filter((s) => s.active);

    const anyCard = el('button', {
      type: 'button', class: `sb-staff-card ${state.selectedStaffId === 'any' ? 'is-selected' : ''}`,
      onClick: () => {
        state.selectedStaffId = 'any';
        state.guide.pickedService = true;
        state.selectedSlotMin = null;
        persist.guide();
        renderStaffRow();
        renderSlotsArea();
        refreshDigestOnly();
      }
    },
      el('span', { class: 'sb-staff-avatar', style: { background: 'var(--accent)' } }, BOOK_ICONS.sparkle(15)),
      el('div', { class: 'sb-staff-meta' },
        el('div', { class: 'sb-staff-name' }, 'Cualquiera'),
        el('div', { class: 'sb-staff-role' }, 'Más disponibilidad')
      )
    );
    cRefs.staffHost.appendChild(anyCard);

    qualified.forEach((st) => {
      cRefs.staffHost.appendChild(el('button', {
        type: 'button', class: `sb-staff-card ${state.selectedStaffId === st.id ? 'is-selected' : ''}`,
        onClick: () => {
          state.selectedStaffId = st.id;
          state.guide.pickedService = true;
          state.selectedSlotMin = null;
          persist.guide();
          renderStaffRow();
          renderSlotsArea();
          refreshDigestOnly();
        }
      },
        el('span', { class: 'sb-staff-avatar', style: { background: st.color || 'var(--accent)' } }, initials(st.name)),
        el('div', { class: 'sb-staff-meta' },
          el('div', { class: 'sb-staff-name' }, st.name),
          el('div', { class: 'sb-staff-role' }, st.role)
        )
      ));
    });
  }

  function renderDaysStrip() {
    if (!cRefs.daysHost) return;
    clear(cRefs.daysHost);
    if (cRefs.dateJumpIn && state.selectedDate) cRefs.dateJumpIn.value = state.selectedDate;
    const srv = getServiceById(state.selectedServiceId);
    for (let i = 0; i < 14; i += 1) {
      const ds = S.addDaysISO(i);
      const d = parseISODateLocal(ds);
      const open = isWorkDay(ds);
      const freeCount = open && srv ? getAvailableSlots({ service: srv, staffId: state.selectedStaffId, dateStr: ds }).length : 0;
      const isSelected = ds === state.selectedDate;

      cRefs.daysHost.appendChild(el('button', {
        type: 'button', disabled: !open,
        class: `sb-day-card${isSelected ? ' is-selected' : ''}${!open ? ' is-closed' : ''}`,
        onClick: () => {
          state.selectedDate = ds;
          state.autoSkippedToday = false;
          state.selectedSlotMin = null;
          renderDaysStrip();
          renderSlotsArea();
          refreshDigestOnly();
        }
      },
        el('span', { class: 'sb-day-wd' }, i === 0 ? 'Hoy' : WEEKDAYS_SHORT[d.getDay()]),
        el('span', { class: 'sb-day-num' }, String(d.getDate())),
        el('span', { class: 'sb-day-mon' }, open ? MONTHS_SHORT[d.getMonth()] : 'Cerr.'),
        open && freeCount > 0 ? el('span', { class: 'sb-day-dot', 'aria-hidden': 'true' }) : null
      ));
    }
  }

  function renderSlotsArea() {
    if (!cRefs.slotsHost) return;
    clear(cRefs.slotsHost);
    const srv = getServiceById(state.selectedServiceId);
    if (!srv) {
      cRefs.slotsHost.appendChild(el('div', { class: 'sb-notice' }, 'Primero selecciona un servicio arriba.'));
      return;
    }
    if (!isWorkDay(state.selectedDate)) {
      cRefs.slotsHost.appendChild(el('div', { class: 'sb-notice' }, ICONS.alert(15), el('span', {}, 'El estudio no atiende ese día. Elige otra fecha.')));
      return;
    }
    const slots = getAvailableSlots({ service: srv, staffId: state.selectedStaffId, dateStr: state.selectedDate });
    if (!slots.length) {
      cRefs.slotsHost.appendChild(el('div', { class: 'sb-notice' },
        BOOK_ICONS.clock(15),
        el('span', {}, 'Sin franjas libres para esta combinación. Prueba "Cualquiera" u otra fecha.')
      ));
      return;
    }
    if (state.selectedSlotMin !== null && !slots.some((sl) => sl.startMin === state.selectedSlotMin)) {
      state.selectedSlotMin = null;
    }

    const morning = slots.filter((sl) => sl.startMin < 780);
    const afternoon = slots.filter((sl) => sl.startMin >= 780);
    const renderGroup = (title, items) => {
      if (!items.length) return null;
      return el('div', { style: { minWidth: '0' } },
        el('div', { class: 'sb-slot-group-label' }, `${title} (${items.length})`),
        el('div', { class: 'sb-slots-grid' },
          ...items.map((sl) => el('button', {
            type: 'button',
            class: `sb-slot-btn ${state.selectedSlotMin === sl.startMin ? 'is-selected' : ''}`,
            onClick: () => {
              state.selectedSlotMin = sl.startMin;
              state.guide.pickedSlot = true;
              persist.guide();
              renderSlotsArea();
              refreshDigestOnly();
            }
          }, sl.label))
        )
      );
    };

    cRefs.slotsHost.appendChild(el('div', { class: 'sb-slot-groups' },
      renderGroup('Mañana', morning),
      renderGroup('Tarde', afternoon)
    ));
  }

  function renderClientBookingRefresh() {
    renderServicesGrid();
    renderStaffRow();
    renderDaysStrip();
    renderSlotsArea();
    refreshDigestOnly();
  }

  function renderClientMyBookings(container) {
    const mine = state.bookings
      .filter((b) => state.myBookingIds.includes(b.id))
      .sort((a, b) => (a.date + fromMin(a.startMin)).localeCompare(b.date + fromMin(b.startMin)));

    if (!mine.length) {
      container.appendChild(el('div', { class: 'card empty-state' },
        BOOK_ICONS.calendar(36),
        el('strong', {}, 'Aún no tienes citas en este dispositivo'),
        el('button', { type: 'button', class: 'btn btn-primary btn-sm', onClick: () => { state.clientTab = 'book'; renderAll(false, false); } }, 'Reservar ahora')
      ));
      return;
    }

    container.appendChild(el('div', { class: 'sb-list' },
      ...mine.map((bk) => {
        const sm = STATUS_META[bk.status] || STATUS_META.pending;
        const canCancel = bk.status === 'pending' || bk.status === 'confirmed';
        return el('article', { class: 'card sb-booking-card', dataset: { status: bk.status } },
          el('div', { class: 'sb-bk-top' },
            el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', minWidth: '0' } },
              el('span', { class: 'sb-bk-time' }, `${formatLongDate(bk.date)} · ${fromMin(bk.startMin)}`),
              el('span', { class: `badge ${sm.badge}` }, sm.label)
            ),
            el('span', { class: 'sb-bk-folio' }, bk.id)
          ),
          el('div', { class: 'sb-bk-meta' },
            `${bk.serviceName} (${bk.durationMin} min) con ${bk.staffName} · ${money(bk.price)}`
          ),
          el('div', { class: 'sb-bk-actions' },
            el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: () => openReceiptModal(bk, false) }, ICONS.print(14), 'Comprobante'),
            el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: () => downloadICS(bk) }, BOOK_ICONS.calendar(14), '.ics'),
            el('button', { type: 'button', class: 'btn btn-wa btn-sm', onClick: () => S.openWhatsAppModal({
              title: `Reenviar cita ${bk.id}`,
              subtitle: 'Envía de nuevo tu solicitud o consulta al estudio.',
              message: formatBookingWhatsApp(bk, false)
            }) }, ICONS.wa(14), 'WA'),
            canCancel
              ? el('button', { type: 'button', class: 'btn btn-danger btn-sm', onClick: async () => {
                  if (!await S.confirmDialog({ title: `¿Cancelar cita ${bk.id}?`, message: 'La franja quedará libre de inmediato.', confirmText: 'Cancelar cita', danger: true })) return;
                  bk.status = 'cancelled';
                  persist.bookings();
                  renderAll(false, true);
                  S.showToast(`Cita ${bk.id} cancelada.`, 'info');
                } }, 'Cancelar')
              : null
          )
        );
      })
    ));
  }

  function renderClientView(animate = true) {
    const wrap = el('div', { class: animate ? 'view-enter' : '' });
    const guide = renderGuideCard();
    if (guide) wrap.appendChild(guide);

    const myCount = state.bookings.filter((b) => state.myBookingIds.includes(b.id)).length;
    const bookTabBtn = el('button', {
      type: 'button', class: `seg-btn ${state.clientTab === 'book' ? 'is-active' : ''}`,
      onClick: () => { state.clientTab = 'book'; renderAll(false, false); }
    }, BOOK_ICONS.calendar(15), 'Reservar');
    const myTabBtn = el('button', {
      type: 'button', class: `seg-btn ${state.clientTab === 'my' ? 'is-active' : ''}`,
      onClick: () => { state.clientTab = 'my'; renderAll(false, false); }
    }, BOOK_ICONS.list(15), `Mis citas (${myCount})`);

    wrap.appendChild(el('section', { class: 'sb-hero' },
      el('div', { class: 'sb-hero-meta' },
        el('div', { class: 'sb-eyebrow' }, 'Agenda en línea · Confirmación WhatsApp'),
        el('h1', { class: 'sb-studio-title' }, state.settings.businessName),
        el('p', { class: 'sb-studio-sub' }, state.settings.tagline),
        el('div', { class: 'sb-hero-tags' },
          el('span', { class: 'sb-meta-pill' }, BOOK_ICONS.clock(13), `${state.settings.openTime} – ${state.settings.closeTime}`),
          el('span', { class: 'sb-meta-pill' }, BOOK_ICONS.pin(13), state.settings.address)
        )
      ),
      el('div', { class: 'sb-hero-actions' },
        el('div', { class: 'segmented sb-mode-switch', role: 'tablist' }, bookTabBtn, myTabBtn)
      )
    ));

    if (state.clientTab === 'my') {
      clear(fabRoot);
      renderClientMyBookings(wrap);
      appRoot.appendChild(wrap);
      return;
    }

    const pickBtn = el('button', {
      type: 'button', role: 'tab', 'aria-selected': String(state.clientPane === 'pick'),
      class: `seg-btn ${state.clientPane === 'pick' ? 'is-active' : ''}`,
      onClick: () => { state.clientPane = 'pick'; layout.dataset.pane = 'pick'; syncClientMobileBtns(); renderFab(); }
    }, BOOK_ICONS.calendar(15), '1. Elegir turno');
    const confirmBtn = el('button', {
      type: 'button', role: 'tab', 'aria-selected': String(state.clientPane === 'confirm'),
      class: `seg-btn ${state.clientPane === 'confirm' ? 'is-active' : ''}`,
      onClick: () => { state.clientPane = 'confirm'; layout.dataset.pane = 'confirm'; syncClientMobileBtns(); renderFab(); }
    }, ICONS.check(15), '2. Confirmar');

    wrap.appendChild(el('div', { class: 'sb-mobile-panes' },
      el('div', { class: 'segmented', role: 'tablist' }, pickBtn, confirmBtn)
    ));

    const categories = ['Todos', ...Array.from(new Set(state.services.filter((s) => s.active).map((s) => s.category)))];
    if (!categories.includes(state.serviceCategory)) state.serviceCategory = 'Todos';
    const catRow = el('div', { class: 'cat-scroll', role: 'tablist' });
    const catBtns = categories.map((cat) => el('button', {
      type: 'button', role: 'tab', class: `cat-chip ${state.serviceCategory === cat ? 'is-active' : ''}`,
      onClick: () => {
        state.serviceCategory = cat;
        catBtns.forEach((b, i) => b.classList.toggle('is-active', categories[i] === cat));
        renderServicesGrid();
      }
    }, cat));
    catRow.append(...catBtns);

    const servicesHost = el('div', { class: 'sb-services-grid' });
    const staffHost = el('div', { class: 'sb-staff-row' });
    const daysHost = el('div', { class: 'sb-days-strip' });
    const slotsHost = el('div', { style: { minWidth: '0' } });
    const digestHost = el('div', { class: 'sb-digest' });

    const nameIn = el('input', {
      id: 'sb-name-in', class: 'input', maxlength: 70, placeholder: 'Ej: Mariana López',
      value: state.formName,
      onInput: (e) => { state.formName = e.target.value; S.clearFieldError(nameIn); }
    });
    const phoneIn = el('input', {
      id: 'sb-phone-in', type: 'tel', inputMode: 'tel', class: 'input', maxlength: 30,
      placeholder: 'Ej: 0412-5550199', value: state.formPhone,
      onInput: (e) => { state.formPhone = e.target.value; S.clearFieldError(phoneIn); }
    });
    const noteIn = el('textarea', {
      id: 'sb-note-in', class: 'sb-textarea', maxlength: 180,
      placeholder: 'Preferencia, alergias o detalle opcional...',
      onInput: (e) => { state.formNote = e.target.value; }
    });
    noteIn.value = state.formNote;

    const submitBtn = el('button', {
      type: 'button', class: 'btn btn-primary', style: { width: '100%', minHeight: '46px' },
      onClick: () => {
        S.clearFormErrors(summaryCard);
        const srv = getServiceById(state.selectedServiceId);
        if (!srv || !srv.active) { S.showToast('Selecciona un servicio activo.', 'warning'); return; }
        if (state.selectedSlotMin === null) { S.showToast('Elige una franja horaria disponible.', 'warning'); return; }

        const name = state.formName.trim();
        const phone = state.formPhone.trim();
        const phoneDigits = phone.replace(/\D/g, '');
        if (name.length < 2) { S.setFieldError(nameIn, 'Ingresa tu nombre completo.'); nameIn.focus(); return; }
        if (phoneDigits.length < 7) { S.setFieldError(phoneIn, 'Ingresa un teléfono válido (mín. 7 dígitos).'); phoneIn.focus(); return; }

        let assignedStaff = null;
        if (state.selectedStaffId === 'any') {
          assignedStaff = pickBalancedFreeStaff({ service: srv, dateStr: state.selectedDate, startMin: state.selectedSlotMin });
        } else {
          const stObj = getStaffById(state.selectedStaffId);
          if (stObj && stObj.active && isStaffFreeAt({
            staffId: stObj.id, dateStr: state.selectedDate, startMin: state.selectedSlotMin, durationMin: intPos(srv.durationMin, 30)
          })) assignedStaff = stObj;
        }
        if (!assignedStaff) {
          state.selectedSlotMin = null;
          renderSlotsArea();
          refreshDigestOnly();
          S.showToast('Esa franja ya fue ocupada. Elige otro horario libre.', 'warning', 3600);
          return;
        }

        state.seq += 1;
        const bk = {
          id: `CT-${state.seq}`,
          createdAt: new Date().toISOString(),
          serviceId: srv.id,
          serviceName: srv.name,
          durationMin: intPos(srv.durationMin, 30),
          price: round2(srv.price),
          staffId: assignedStaff.id,
          staffName: assignedStaff.name,
          date: state.selectedDate,
          startMin: state.selectedSlotMin,
          clientName: name,
          clientPhone: phone,
          note: state.formNote.trim(),
          status: state.settings.defaultStatus === 'confirmed' ? 'confirmed' : 'pending'
        };
        state.bookings.unshift(bk);
        state.myBookingIds.unshift(bk.id);
        state.guide.createdBooking = true;
        state.selectedSlotMin = null;
        state.formName = '';
        state.formPhone = '';
        state.formNote = '';
        state.clientPane = 'pick';
        persist.seq();
        persist.bookings();
        persist.myIds();
        persist.guide();

        renderAll(false, false);
        S.showToast(`Cita ${bk.id} apartada con ${assignedStaff.name}.`, 'success', 3400);
        openReceiptModal(bk, true);
      }
    }, ICONS.wa(16), 'Reservar y generar WA');

    const dateJumpIn = el('input', {
      type: 'date', class: 'input sb-date-jump', value: state.selectedDate, min: S.todayISO(),
      'aria-label': 'Elegir otra fecha en calendario',
      onChange: (e) => {
        if (!e.target.value) return;
        state.selectedDate = e.target.value;
        state.autoSkippedToday = false;
        state.selectedSlotMin = null;
        renderDaysStrip();
        renderSlotsArea();
        refreshDigestOnly();
      }
    });

    const summaryCard = el('div', { class: 'card sb-summary-card' },
      el('div', { class: 'sb-summary-head' },
        el('h2', {}, 'Tu reserva'),
        el('button', {
          type: 'button', class: 'btn btn-ghost btn-sm',
          onClick: () => { state.clientTab = 'my'; renderAll(false, false); }
        }, `Mis citas (${myCount})`)
      ),
      el('div', { class: 'sb-summary-body' },
        digestHost,
        el('div', { class: 'field' }, el('label', { for: 'sb-name-in' }, 'Nombre completo *'), nameIn),
        el('div', { class: 'field' }, el('label', { for: 'sb-phone-in' }, 'WhatsApp / Teléfono *'), phoneIn),
        el('div', { class: 'field' }, el('label', { for: 'sb-note-in' }, 'Nota (opcional)'), noteIn),
        submitBtn,
        el('p', { class: 'sb-policy' }, state.settings.policy)
      )
    );

    const flowPane = el('div', { class: 'sb-flow-pane' },
      el('section', { class: 'card sb-step-card' },
        el('div', { class: 'sb-step-head' },
          el('div', { class: 'sb-step-title-row' },
            el('span', { class: `sb-step-dot ${state.selectedServiceId ? 'is-done' : 'is-active'}` }, state.selectedServiceId ? '✓' : '1'),
            el('div', { class: 'sb-step-copy' },
              el('h2', { class: 'sb-step-title' }, 'Elige un servicio'),
              el('div', { class: 'sb-step-sub' }, 'La duración define automáticamente las franjas sin choques.')
            )
          )
        ),
        catRow,
        servicesHost
      ),
      el('section', { class: 'card sb-step-card' },
        el('div', { class: 'sb-step-head' },
          el('div', { class: 'sb-step-title-row' },
            el('span', { class: 'sb-step-dot is-done' }, '2'),
            el('div', { class: 'sb-step-copy' },
              el('h2', { class: 'sb-step-title' }, 'Profesional'),
              el('div', { class: 'sb-step-sub' }, 'O deja "Cualquiera" para asignar el turno con mayor disponibilidad.')
            )
          )
        ),
        staffHost
      ),
      el('section', { class: 'card sb-step-card' },
        el('div', { class: 'sb-step-head' },
          el('div', { class: 'sb-step-title-row' },
            el('span', { class: `sb-step-dot ${state.selectedSlotMin !== null ? 'is-done' : 'is-active'}` }, state.selectedSlotMin !== null ? '✓' : '3'),
            el('div', { class: 'sb-step-copy' },
              el('h2', { class: 'sb-step-title' }, 'Fecha y horario'),
              el('div', { class: 'sb-step-sub' }, 'Se ocultan pausas, días cerrados y turnos ya ocupados.')
            )
          ),
          dateJumpIn
        ),
        state.autoSkippedToday
          ? el('div', { class: 'sb-notice' }, BOOK_ICONS.clock(15), el('span', {}, 'Por hoy no quedan turnos libres; mostramos el próximo día disponible.'))
          : null,
        daysHost,
        slotsHost
      )
    );

    const layout = el('div', { id: 'sb-layout', class: 'sb-layout', dataset: { pane: state.clientPane } },
      flowPane,
      el('aside', { class: 'sb-summary-pane', 'aria-label': 'Resumen de reserva' }, summaryCard)
    );

    cRefs = { layout, pickBtn, confirmBtn, digestHost, submitBtn, slotsHost, staffHost, daysHost, servicesHost, dateJumpIn };
    renderClientBookingRefresh();
    wrap.appendChild(layout);
    appRoot.appendChild(wrap);
  }

  // modales admin
  function openManualBookingModal(prefillDate, prefillStartMin, prefillStaffId) {
    let handle = null;
    const activeServices = state.services.filter((s) => s.active);
    if (!activeServices.length) { S.showToast('Crea al menos un servicio primero.', 'warning'); return; }

    let mServiceId = activeServices[0].id;
    let mStaffId = prefillStaffId && prefillStaffId !== 'all' ? prefillStaffId : 'any';
    let mDate = prefillDate || state.agendaDate || S.todayISO();
    let mSlot = Number.isFinite(prefillStartMin) ? prefillStartMin : null;

    const srvSel = makeSelect(activeServices.map((s) => ({ value: s.id, label: `${s.name} (${s.durationMin}m · ${money(s.price)})` })), mServiceId);
    const staffSel = makeSelect([], mStaffId);
    const dateIn = el('input', { type: 'date', class: 'input', value: mDate });
    const slotSel = makeSelect([], '');
    const statusSel = makeSelect([{ value: 'confirmed', label: 'Confirmada' }, { value: 'pending', label: 'Pendiente' }], 'confirmed');
    const nameIn = el('input', { class: 'input', maxlength: 70, placeholder: 'Nombre del cliente' });
    const phoneIn = el('input', { type: 'tel', inputMode: 'tel', class: 'input', maxlength: 30, placeholder: '0412-...' });
    const noteIn = el('input', { class: 'input', maxlength: 140, placeholder: 'Nota interna opcional' });

    const refreshStaffAndSlots = () => {
      const srv = getServiceById(mServiceId);
      const qual = srv ? getQualifiedStaff(srv.category) : state.staff.filter((s) => s.active);
      clear(staffSel);
      staffSel.append(
        el('option', { value: 'any' }, 'Cualquiera disponible'),
        ...qual.map((st) => el('option', { value: st.id }, `${st.name} (${st.role})`))
      );
      if (mStaffId !== 'any' && !qual.some((s) => s.id === mStaffId)) mStaffId = 'any';
      staffSel.value = mStaffId;

      const slots = getAvailableSlots({ service: srv, staffId: mStaffId, dateStr: mDate, allowPast: true });
      clear(slotSel);
      if (!slots.length) {
        slotSel.appendChild(el('option', { value: '' }, 'Sin franjas libres'));
        mSlot = null;
      } else {
        slots.forEach((sl) => slotSel.appendChild(el('option', { value: String(sl.startMin) }, sl.label)));
        if (mSlot === null || !slots.some((sl) => sl.startMin === mSlot)) mSlot = slots[0].startMin;
        slotSel.value = String(mSlot);
      }
    };

    srvSel.addEventListener('change', () => { mServiceId = srvSel.value; mSlot = null; refreshStaffAndSlots(); });
    staffSel.addEventListener('change', () => { mStaffId = staffSel.value; mSlot = null; refreshStaffAndSlots(); });
    dateIn.addEventListener('change', () => { if (dateIn.value) { mDate = dateIn.value; mSlot = null; refreshStaffAndSlots(); } });
    slotSel.addEventListener('change', () => { mSlot = slotSel.value ? Number(slotSel.value) : null; });
    refreshStaffAndSlots();

    const content = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px', minWidth: '0' } },
      el('div', { class: 'field' }, el('label', {}, 'Servicio *'), srvSel),
      el('div', { class: 'two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Profesional'), staffSel),
        el('div', { class: 'field' }, el('label', {}, 'Estado'), statusSel)
      ),
      el('div', { class: 'two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Fecha *'), dateIn),
        el('div', { class: 'field' }, el('label', {}, 'Hora libre *'), slotSel)
      ),
      el('div', { class: 'two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Cliente *'), nameIn),
        el('div', { class: 'field' }, el('label', {}, 'Teléfono *'), phoneIn)
      ),
      el('div', { class: 'field' }, el('label', {}, 'Nota'), noteIn)
    );

    handle = S.openModal({
      title: 'Nueva cita manual',
      content,
      footer: [
        el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => handle && handle.close() }, 'Cancelar'),
        el('button', { type: 'button', class: 'btn btn-primary', onClick: () => {
          S.clearFormErrors(content);
          const srv = getServiceById(mServiceId);
          if (mSlot === null) { S.setFieldError(slotSel, 'No hay franja disponible en ese día.'); return; }
          if (nameIn.value.trim().length < 2) { S.setFieldError(nameIn, 'Escribe el nombre del cliente.'); nameIn.focus(); return; }
          if (phoneIn.value.replace(/\D/g, '').length < 7) { S.setFieldError(phoneIn, 'Mínimo 7 dígitos.'); phoneIn.focus(); return; }
          const assigned = mStaffId === 'any'
            ? pickBalancedFreeStaff({ service: srv, dateStr: mDate, startMin: mSlot })
            : getStaffById(mStaffId);
          if (!assigned || !isStaffFreeAt({ staffId: assigned.id, dateStr: mDate, startMin: mSlot, durationMin: intPos(srv.durationMin, 30) })) {
            S.showToast('La franja se ocupó. Recarga otro horario.', 'warning');
            refreshStaffAndSlots();
            return;
          }
          state.seq += 1;
          const bk = {
            id: `CT-${state.seq}`, createdAt: new Date().toISOString(),
            serviceId: srv.id, serviceName: srv.name, durationMin: intPos(srv.durationMin, 30), price: round2(srv.price),
            staffId: assigned.id, staffName: assigned.name, date: mDate, startMin: mSlot,
            clientName: nameIn.value.trim(), clientPhone: phoneIn.value.trim(), note: noteIn.value.trim(),
            status: statusSel.value
          };
          state.bookings.unshift(bk);
          state.seenBookingIds.push(bk.id);
          persist.seq(); persist.bookings(); persist.seen();
          if (handle) handle.close();
          renderAll(false, true);
          S.showToast(`Cita ${bk.id} agregada a la agenda.`, 'success');
        } }, ICONS.check(15), 'Agendar')
      ]
    });
  }

  function openRescheduleModal(bk) {
    let handle = null;
    const srv = getServiceById(bk.serviceId) || { category: 'Cortes', durationMin: bk.durationMin };
    let rDate = bk.date;
    let rStaff = bk.staffId;
    let rSlot = bk.startMin;

    const dateIn = el('input', { type: 'date', class: 'input', value: rDate });
    const staffOpts = [{ value: 'any', label: 'Cualquiera disponible' }, ...getQualifiedStaff(srv.category).map((s) => ({ value: s.id, label: s.name }))];
    const staffSel = makeSelect(staffOpts, rStaff);
    const slotSel = makeSelect([], '');

    const refresh = () => {
      const slots = getAvailableSlots({ service: srv, staffId: rStaff, dateStr: rDate, excludeBookingId: bk.id, allowPast: true });
      clear(slotSel);
      if (!slots.length) {
        slotSel.appendChild(el('option', { value: '' }, 'Sin franjas libres'));
        rSlot = null;
      } else {
        slots.forEach((sl) => slotSel.appendChild(el('option', { value: String(sl.startMin) }, sl.label)));
        if (rSlot === null || !slots.some((sl) => sl.startMin === rSlot)) rSlot = slots[0].startMin;
        slotSel.value = String(rSlot);
      }
    };
    dateIn.addEventListener('change', () => { if (dateIn.value) { rDate = dateIn.value; rSlot = null; refresh(); } });
    staffSel.addEventListener('change', () => { rStaff = staffSel.value; rSlot = null; refresh(); });
    slotSel.addEventListener('change', () => { rSlot = slotSel.value ? Number(slotSel.value) : null; });
    refresh();

    const content = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px', minWidth: '0' } },
      el('div', { class: 'field-hint' }, `${bk.id} · ${bk.clientName} · ${bk.serviceName} (${bk.durationMin} min)`),
      el('div', { class: 'field' }, el('label', {}, 'Nueva fecha'), dateIn),
      el('div', { class: 'field' }, el('label', {}, 'Profesional'), staffSel),
      el('div', { class: 'field' }, el('label', {}, 'Nueva hora disponible'), slotSel)
    );

    handle = S.openModal({
      title: `Reprogramar ${bk.id}`,
      content,
      footer: [
        el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => handle && handle.close() }, 'Cancelar'),
        el('button', { type: 'button', class: 'btn btn-primary', onClick: () => {
          if (rSlot === null) { S.setFieldError(slotSel, 'No hay horarios libres ese día.'); return; }
          const assigned = rStaff === 'any'
            ? pickBalancedFreeStaff({ service: srv, dateStr: rDate, startMin: rSlot, excludeBookingId: bk.id })
            : getStaffById(rStaff);
          if (!assigned) { S.showToast('Franja ocupada.', 'warning'); refresh(); return; }
          bk.date = rDate;
          bk.startMin = rSlot;
          bk.staffId = assigned.id;
          bk.staffName = assigned.name;
          if (bk.status === 'cancelled' || bk.status === 'noshow') bk.status = 'confirmed';
          persist.bookings();
          if (handle) handle.close();
          renderAll(false, true);
          S.showToast(`Cita ${bk.id} movida a ${formatLongDate(rDate)} ${fromMin(rSlot)}.`, 'success');
        } }, ICONS.check(15), 'Guardar cambio')
      ]
    });
  }

  function openServiceFormModal(existing = null) {
    const isEdit = Boolean(existing);
    let handle = null;
    const cats = Array.from(new Set(state.services.map((s) => s.category)));
    const nameIn = el('input', { class: 'input', maxlength: 70, value: existing?.name || '', placeholder: 'Ej: Coloración rápida' });
    const catIn = el('input', { class: 'input', maxlength: 40, list: 'sb-cat-list', value: existing?.category || cats[0] || 'Cortes' });
    const datalist = el('datalist', { id: 'sb-cat-list' }, ...cats.map((c) => el('option', { value: c })));
    const durIn = el('input', { type: 'number', inputMode: 'numeric', class: 'input', min: '10', max: '240', step: '5', value: String(existing?.durationMin || 30) });
    const priceIn = el('input', { type: 'number', inputMode: 'decimal', class: 'input', min: '0', step: '0.5', value: existing ? String(existing.price) : '' });
    const descIn = el('input', { class: 'input', maxlength: 120, value: existing?.description || '', placeholder: 'Breve detalle visible para el cliente' });
    const activeChk = el('input', { type: 'checkbox', checked: existing ? Boolean(existing.active) : true, style: { width: '18px', height: '18px', accentColor: 'var(--accent)' } });

    const content = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px', minWidth: '0' } },
      el('div', { class: 'field' }, el('label', {}, 'Nombre del servicio *'), nameIn),
      el('div', { class: 'field' }, el('label', {}, 'Categoría *'), catIn, datalist),
      el('div', { class: 'two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Duración (min) *'), durIn),
        el('div', { class: 'field' }, el('label', {}, `Precio (${state.settings.currency}) *`), priceIn)
      ),
      el('div', { class: 'field' }, el('label', {}, 'Descripción corta'), descIn),
      el('label', { style: { display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.88rem', fontWeight: '600' } }, activeChk, 'Visible para nuevas reservas')
    );

    handle = S.openModal({
      title: isEdit ? 'Editar servicio' : 'Nuevo servicio',
      content,
      footer: [
        el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => handle && handle.close() }, 'Cancelar'),
        el('button', { type: 'button', class: 'btn btn-primary', onClick: () => {
          S.clearFormErrors(content);
          const name = nameIn.value.trim();
          const cat = catIn.value.trim();
          const dur = Number(durIn.value);
          const price = parseFloat(priceIn.value);
          if (!name) { S.setFieldError(nameIn, 'Escribe el nombre.'); return; }
          if (!cat) { S.setFieldError(catIn, 'Indica una categoría.'); return; }
          if (!Number.isFinite(dur) || dur < 10 || dur > 240) { S.setFieldError(durIn, 'Entre 10 y 240 min.'); return; }
          if (!Number.isFinite(price) || price < 0) { S.setFieldError(priceIn, 'Ingresa un precio válido.'); return; }
          if (isEdit) {
            Object.assign(existing, { name, category: cat, durationMin: Math.round(dur), price: round2(price), description: descIn.value.trim(), active: activeChk.checked });
          } else {
            state.services.push({ id: `srv-${Date.now()}`, name, category: cat, durationMin: Math.round(dur), price: round2(price), description: descIn.value.trim(), active: activeChk.checked });
          }
          persist.services();
          normalizeState();
          if (handle) handle.close();
          renderAll(false, true);
          S.showToast(isEdit ? 'Servicio actualizado.' : 'Servicio creado.', 'success');
        } }, 'Guardar')
      ]
    });
  }

  function openStaffFormModal(existing = null) {
    const isEdit = Boolean(existing);
    let handle = null;
    const allCats = Array.from(new Set(state.services.map((s) => s.category)));
    const selectedCats = new Set(existing?.categories || allCats);

    const nameIn = el('input', { class: 'input', maxlength: 60, value: existing?.name || '', placeholder: 'Ej: Andrea Peña' });
    const roleIn = el('input', { class: 'input', maxlength: 50, value: existing?.role || '', placeholder: 'Ej: Estilista' });
    const colorSel = makeSelect(STAFF_COLORS.map((c, i) => ({ value: c, label: ['Teal', 'Terracota', 'Pizarra', 'Azul', 'Violeta'][i] })), existing?.color || STAFF_COLORS[0]);
    const activeChk = el('input', { type: 'checkbox', checked: existing ? Boolean(existing.active) : true, style: { width: '18px', height: '18px', accentColor: 'var(--accent)' } });

    const catChecks = el('div', { class: 'sb-days-checks' },
      ...allCats.map((cat) => {
        const cb = el('input', { type: 'checkbox', checked: selectedCats.has(cat), onChange: () => { if (cb.checked) selectedCats.add(cat); else selectedCats.delete(cat); } });
        return el('label', { class: 'sb-day-chk' }, cb, cat);
      })
    );

    const content = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px', minWidth: '0' } },
      el('div', { class: 'field' }, el('label', {}, 'Nombre *'), nameIn),
      el('div', { class: 'two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Especialidad / cargo *'), roleIn),
        el('div', { class: 'field' }, el('label', {}, 'Color avatar'), colorSel)
      ),
      el('div', { class: 'field' }, el('label', {}, 'Categorías que atiende'), catChecks),
      el('label', { style: { display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.88rem', fontWeight: '600' } }, activeChk, 'Disponible para reservas')
    );

    handle = S.openModal({
      title: isEdit ? 'Editar profesional' : 'Nuevo profesional',
      content,
      footer: [
        el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => handle && handle.close() }, 'Cancelar'),
        el('button', { type: 'button', class: 'btn btn-primary', onClick: () => {
          S.clearFormErrors(content);
          if (!nameIn.value.trim()) { S.setFieldError(nameIn, 'Escribe el nombre.'); return; }
          if (!roleIn.value.trim()) { S.setFieldError(roleIn, 'Escribe la especialidad.'); return; }
          const cats = Array.from(selectedCats);
          if (isEdit) {
            Object.assign(existing, { name: nameIn.value.trim(), role: roleIn.value.trim(), color: colorSel.value, categories: cats, active: activeChk.checked });
          } else {
            state.staff.push({ id: `st-${Date.now()}`, name: nameIn.value.trim(), role: roleIn.value.trim(), color: colorSel.value, categories: cats, active: activeChk.checked });
          }
          persist.staff();
          if (handle) handle.close();
          renderAll(false, true);
          S.showToast(isEdit ? 'Profesional actualizado.' : 'Profesional agregado.', 'success');
        } }, 'Guardar')
      ]
    });
  }

  // tabs admin
  function renderAdminAgendaTab(container) {
    const getFiltered = () => state.bookings
      .filter((b) => {
        const matchDate = state.agendaShowUpcoming ? b.date >= S.todayISO() : b.date === state.agendaDate;
        const matchStatus = state.agendaStatusFilter === 'all' || b.status === state.agendaStatusFilter;
        const matchStaff = state.agendaStaffFilter === 'all' || b.staffId === state.agendaStaffFilter;
        return matchDate && matchStatus && matchStaff;
      })
      .sort((a, b) => (a.date + fromMin(a.startMin)).localeCompare(b.date + fromMin(b.startMin)));

    const filtered = getFiltered();
    const dateIn = el('input', {
      type: 'date', class: 'input', value: state.agendaDate, 'aria-label': 'Fecha de agenda',
      onChange: (e) => { if (e.target.value) { state.agendaDate = e.target.value; state.agendaShowUpcoming = false; renderAll(false, true); } }
    });
    const staffSel = makeSelect(
      [{ value: 'all', label: 'Todo el equipo' }, ...state.staff.map((s) => ({ value: s.id, label: s.name }))],
      state.agendaStaffFilter,
      { 'aria-label': 'Filtrar por profesional', onChange: (e) => { state.agendaStaffFilter = e.target.value; renderAll(false, true); } }
    );

    const statusOptions = [
      { id: 'all', label: 'Todas' },
      { id: 'pending', label: 'Pendientes' },
      { id: 'confirmed', label: 'Confirmadas' },
      { id: 'completed', label: 'Completadas' },
      { id: 'cancelled', label: 'Canceladas' },
      { id: 'noshow', label: 'No asistió' }
    ];

    container.append(
      el('div', { class: 'section-bar' },
        el('strong', { style: { fontSize: '1.02rem' } }, state.agendaShowUpcoming ? `Próximas citas (${filtered.length})` : `Agenda · ${formatLongDate(state.agendaDate)}`),
        el('div', { class: 'sb-section-actions' },
          el('div', { class: 'segmented' },
            el('button', { type: 'button', class: `seg-btn ${state.agendaViewMode === 'list' ? 'is-active' : ''}`, onClick: () => { state.agendaViewMode = 'list'; renderAll(false, true); } }, BOOK_ICONS.list(14), 'Lista'),
            el('button', { type: 'button', class: `seg-btn ${state.agendaViewMode === 'timeline' ? 'is-active' : ''}`, onClick: () => { state.agendaViewMode = 'timeline'; state.agendaShowUpcoming = false; renderAll(false, true); } }, BOOK_ICONS.clock(14), 'Horarios')
          ),
          el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: () => exportBookingsCSV(filtered) }, ICONS.download(15), 'CSV'),
          el('button', { type: 'button', class: 'btn btn-primary btn-sm', onClick: () => openManualBookingModal(state.agendaDate, null, state.agendaStaffFilter) }, ICONS.plus(15), 'Nueva cita')
        )
      ),
      el('div', { class: 'sb-toolbar' },
        el('button', { type: 'button', class: `cat-chip ${!state.agendaShowUpcoming && state.agendaDate === S.todayISO() ? 'is-active' : ''}`, onClick: () => { state.agendaDate = S.todayISO(); state.agendaShowUpcoming = false; renderAll(false, true); } }, 'Hoy'),
        el('button', { type: 'button', class: `cat-chip ${!state.agendaShowUpcoming && state.agendaDate === S.addDaysISO(1) ? 'is-active' : ''}`, onClick: () => { state.agendaDate = S.addDaysISO(1); state.agendaShowUpcoming = false; renderAll(false, true); } }, 'Mañana'),
        el('button', { type: 'button', class: `cat-chip ${state.agendaShowUpcoming ? 'is-active' : ''}`, onClick: () => { state.agendaShowUpcoming = true; state.agendaViewMode = 'list'; renderAll(false, true); } }, 'Próximas'),
        dateIn,
        staffSel
      ),
      el('div', { class: 'cat-scroll', style: { marginBottom: '12px' } },
        ...statusOptions.map((st) => el('button', {
          type: 'button', class: `cat-chip ${state.agendaStatusFilter === st.id ? 'is-active' : ''}`,
          onClick: () => { state.agendaStatusFilter = st.id; renderAll(false, true); }
        }, st.label))
      )
    );

    if (state.agendaViewMode === 'timeline') {
      const openM = toMin(state.settings.openTime);
      const closeM = toMin(state.settings.closeTime);
      const dayBookings = state.bookings.filter((b) => b.date === state.agendaDate && (state.agendaStaffFilter === 'all' || b.staffId === state.agendaStaffFilter));
      const dayBlocks = state.blocks.filter((bl) => (bl.date === 'all' || bl.date === state.agendaDate) && (state.agendaStaffFilter === 'all' || bl.staffId === 'all' || bl.staffId === state.agendaStaffFilter));
      const tl = el('div', { class: 'sb-timeline' });

      for (let h = Math.floor(openM / 60); h < Math.ceil(closeM / 60); h += 1) {
        const hs = h * 60;
        const he = hs + 60;
        const hitsBk = dayBookings.filter((b) => b.startMin < he && (b.startMin + intPos(b.durationMin, 30)) > hs);
        const hitsBl = dayBlocks.filter((bl) => toMin(bl.start) < he && toMin(bl.end) > hs);

        const body = el('div', { class: 'sb-tl-body' });
        hitsBl.forEach((bl) => {
          const stName = bl.staffId === 'all' ? 'Todo el estudio' : (getStaffById(bl.staffId)?.name || 'Equipo');
          body.appendChild(el('div', { class: 'sb-tl-blocked' }, `Bloqueo ${bl.start}–${bl.end} · ${bl.reason} (${stName})`));
        });
        hitsBk.forEach((bk) => {
          const sm = STATUS_META[bk.status] || STATUS_META.pending;
          body.appendChild(el('div', { class: 'sb-tl-block', dataset: { status: bk.status } },
            el('div', { class: 'sb-tl-info' },
              el('strong', {}, `${fromMin(bk.startMin)}–${fromMin(bk.startMin + bk.durationMin)} · ${bk.clientName}`),
              el('div', { style: { fontSize: '0.76rem', color: 'var(--text-muted)' } }, `${bk.serviceName} · ${bk.staffName}`)
            ),
            el('div', { class: 'sb-tl-actions' },
              el('span', { class: `badge ${sm.badge}` }, sm.label),
              el('button', { type: 'button', class: 'btn btn-ghost btn-sm', onClick: () => openRescheduleModal(bk) }, 'Mover')
            )
          ));
        });
        if (!hitsBk.length && !hitsBl.length) {
          body.appendChild(el('button', {
            type: 'button', class: 'sb-tl-free',
            onClick: () => openManualBookingModal(state.agendaDate, hs, state.agendaStaffFilter)
          }, ICONS.plus(13), 'Libre · Agendar aquí'));
        }
        tl.appendChild(el('div', { class: 'sb-tl-row' },
          el('span', { class: 'sb-tl-hour' }, fromMin(hs)),
          body
        ));
      }
      container.appendChild(tl);
      return;
    }

    if (!filtered.length) {
      container.appendChild(el('div', { class: 'card empty-state' }, BOOK_ICONS.calendar(34), el('strong', {}, 'No hay citas en este filtro')));
      return;
    }

    const updateStatus = (bk, status, toastMsg) => {
      bk.status = status;
      persist.bookings();
      renderAll(false, true);
      S.showToast(toastMsg, 'success');
    };

    container.appendChild(el('div', { class: 'sb-list' },
      ...filtered.map((bk) => {
        const sm = STATUS_META[bk.status] || STATUS_META.pending;
        const endLabel = fromMin(Number(bk.startMin) + intPos(bk.durationMin, 30));
        return el('article', { class: 'card sb-booking-card', dataset: { status: bk.status } },
          el('div', { class: 'sb-bk-top' },
            el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', minWidth: '0' } },
              el('span', { class: 'sb-bk-time' }, `${state.agendaShowUpcoming ? `${formatLongDate(bk.date)} · ` : ''}${fromMin(bk.startMin)} – ${endLabel}`),
              el('span', { class: `badge ${sm.badge}` }, sm.label)
            ),
            el('span', { class: 'sb-bk-folio' }, `${bk.id} · ${money(bk.price)}`)
          ),
          el('div', { class: 'sb-bk-main' },
            el('div', { style: { minWidth: '0' } },
              el('div', { class: 'sb-bk-client' }, bk.clientName),
              el('div', { class: 'sb-bk-meta' }, `${bk.serviceName} (${bk.durationMin} min) · ${bk.staffName} · ${bk.clientPhone}${bk.note ? ` · "${bk.note}"` : ''}`)
            )
          ),
          el('div', { class: 'sb-bk-actions' },
            bk.status === 'pending' ? el('button', { type: 'button', class: 'btn btn-primary btn-sm', onClick: () => updateStatus(bk, 'confirmed', `${bk.id} confirmada.`) }, ICONS.check(14), 'Confirmar') : null,
            (bk.status === 'pending' || bk.status === 'confirmed') ? el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: () => updateStatus(bk, 'completed', `${bk.id} marcada como completada.`) }, 'Completar') : null,
            el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: () => openRescheduleModal(bk) }, 'Reprogramar'),
            el('button', { type: 'button', class: 'btn btn-wa btn-sm', onClick: () => S.openWhatsAppModal({
              title: `Recordatorio ${bk.id}`,
              subtitle: `Enviar recordatorio a ${bk.clientName}.`,
              message: formatBookingWhatsApp(bk, true)
            }) }, ICONS.wa(14), 'WA'),
            (bk.status === 'pending' || bk.status === 'confirmed')
              ? el('button', { type: 'button', class: 'btn btn-ghost btn-sm', onClick: () => updateStatus(bk, 'noshow', `${bk.id} marcada como no asistió.`) }, 'No asistió')
              : null,
            bk.status !== 'cancelled'
              ? el('button', { type: 'button', class: 'btn btn-danger btn-sm', onClick: async () => {
                  if (!await S.confirmDialog({ title: `¿Cancelar ${bk.id}?`, message: `Se liberará la franja de ${bk.clientName}.`, confirmText: 'Cancelar cita', danger: true })) return;
                  updateStatus(bk, 'cancelled', `${bk.id} cancelada.`);
                } }, 'Cancelar')
              : null
          )
        );
      })
    ));
  }

  function renderAdminBlocksTab(container) {
    const scopeSel = makeSelect([{ value: 'all', label: 'Todos los días (recurrente)' }, { value: 'date', label: 'Solo una fecha específica' }], 'date');
    const dateIn = el('input', { type: 'date', class: 'input', value: S.todayISO() });
    const staffSel = makeSelect([{ value: 'all', label: 'Todo el estudio' }, ...state.staff.map((s) => ({ value: s.id, label: s.name }))], 'all');
    const startIn = el('input', { type: 'time', class: 'input', value: '13:00' });
    const endIn = el('input', { type: 'time', class: 'input', value: '14:00' });
    const reasonIn = el('input', { class: 'input', maxlength: 60, placeholder: 'Ej: Almuerzo, reunión, mantenimiento' });
    scopeSel.addEventListener('change', () => { dateIn.disabled = scopeSel.value === 'all'; });

    const form = el('div', { class: 'card sb-panel-card', style: { marginBottom: '14px' } },
      el('strong', { style: { fontSize: '0.96rem' } }, 'Agregar bloqueo de horario'),
      el('div', { class: 'two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Alcance'), scopeSel),
        el('div', { class: 'field' }, el('label', {}, 'Fecha'), dateIn)
      ),
      el('div', { class: 'two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Desde'), startIn),
        el('div', { class: 'field' }, el('label', {}, 'Hasta'), endIn)
      ),
      el('div', { class: 'two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Afecta a'), staffSel),
        el('div', { class: 'field' }, el('label', {}, 'Motivo *'), reasonIn)
      ),
      el('div', { style: { display: 'flex', justifyContent: 'flex-end' } },
        el('button', { type: 'button', class: 'btn btn-primary btn-sm', onClick: () => {
          S.clearFormErrors(form);
          if (toMin(endIn.value) <= toMin(startIn.value)) { S.setFieldError(endIn, 'La hora final debe ser mayor.'); return; }
          if (!reasonIn.value.trim()) { S.setFieldError(reasonIn, 'Escribe un motivo breve.'); return; }
          state.blocks.unshift({
            id: `blk-${Date.now()}`,
            date: scopeSel.value === 'all' ? 'all' : (dateIn.value || S.todayISO()),
            start: startIn.value, end: endIn.value,
            staffId: staffSel.value, reason: reasonIn.value.trim()
          });
          persist.blocks();
          renderAll(false, true);
          S.showToast('Bloqueo aplicado a la disponibilidad.', 'success');
        } }, ICONS.plus(15), 'Agregar bloqueo')
      )
    );

    const list = el('div', { class: 'sb-list' },
      ...state.blocks.map((bl) => {
        const stName = bl.staffId === 'all' ? 'Todo el estudio' : (getStaffById(bl.staffId)?.name || 'Equipo');
        return el('div', { class: 'card sb-simple-row' },
          el('div', { class: 'sb-simple-info' },
            el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } },
              el('span', { class: `badge ${bl.date === 'all' ? 'badge-info' : 'badge-warning'}` }, bl.date === 'all' ? 'Diario' : formatLongDate(bl.date)),
              el('strong', {}, `${bl.start} – ${bl.end} · ${bl.reason}`)
            ),
            el('span', { class: 'field-hint' }, `Aplica a: ${stName}`)
          ),
          el('button', { type: 'button', class: 'btn btn-danger btn-icon', 'aria-label': 'Eliminar bloqueo', onClick: () => {
            state.blocks = state.blocks.filter((x) => x.id !== bl.id);
            persist.blocks();
            renderAll(false, true);
            S.showToast('Bloqueo eliminado.', 'info');
          } }, ICONS.trash(15))
        );
      })
    );

    container.append(
      el('div', { class: 'section-bar' }, el('strong', { style: { fontSize: '1.02rem' } }, `Bloqueos y pausas (${state.blocks.length})`)),
      el('p', { class: 'tab-hint' }, 'Cualquier bloqueo oculta automáticamente esas franjas en la vista de reservas del cliente.'),
      form, list
    );
  }

  function renderAdminServicesTab(container) {
    container.append(
      el('div', { class: 'section-bar' },
        el('strong', { style: { fontSize: '1.02rem' } }, `Servicios (${state.services.length})`),
        el('button', { type: 'button', class: 'btn btn-primary btn-sm', onClick: () => openServiceFormModal(null) }, ICONS.plus(15), 'Nuevo servicio')
      ),
      el('div', { class: 'sb-list' },
        ...state.services.map((srv) => el('div', { class: 'card sb-simple-row' },
          el('div', { class: 'sb-simple-info' },
            el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } },
              el('strong', {}, srv.name),
              el('span', { class: `badge ${srv.active ? 'badge-success' : 'badge-neutral'}` }, srv.active ? 'Activo' : 'Oculto')
            ),
            el('span', { class: 'field-hint' }, `${srv.category} · ${srv.durationMin} min · ${money(srv.price)}${srv.description ? ` · ${srv.description}` : ''}`)
          ),
          el('div', { class: 'sb-simple-actions' },
            el('button', { type: 'button', class: 'btn btn-secondary btn-icon', 'aria-label': 'Editar servicio', onClick: () => openServiceFormModal(srv) }, ICONS.edit(15)),
            el('button', { type: 'button', class: 'btn btn-danger btn-icon', 'aria-label': 'Eliminar servicio', onClick: async () => {
              if (!await S.confirmDialog({ title: 'Eliminar servicio', message: `¿Eliminar "${srv.name}"?`, confirmText: 'Eliminar', danger: true })) return;
              state.services = state.services.filter((x) => x.id !== srv.id);
              persist.services(); normalizeState(); renderAll(false, true);
            } }, ICONS.trash(15))
          )
        ))
      )
    );
  }

  function renderAdminStaffTab(container) {
    container.append(
      el('div', { class: 'section-bar' },
        el('strong', { style: { fontSize: '1.02rem' } }, `Equipo (${state.staff.length})`),
        el('button', { type: 'button', class: 'btn btn-primary btn-sm', onClick: () => openStaffFormModal(null) }, ICONS.plus(15), 'Nuevo profesional')
      ),
      el('div', { class: 'sb-list' },
        ...state.staff.map((st) => el('div', { class: 'card sb-simple-row' },
          el('div', { style: { display: 'flex', alignItems: 'center', gap: '10px', flex: '1 1 210px', minWidth: '0' } },
            el('span', { class: 'sb-staff-avatar', style: { background: st.color || 'var(--accent)' } }, initials(st.name)),
            el('div', { class: 'sb-simple-info' },
              el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } },
                el('strong', {}, st.name),
                el('span', { class: `badge ${st.active ? 'badge-success' : 'badge-neutral'}` }, st.active ? 'Disponible' : 'Pausa')
              ),
              el('span', { class: 'field-hint' }, `${st.role} · ${(st.categories || []).join(', ') || 'Todas las categorías'}`)
            )
          ),
          el('div', { class: 'sb-simple-actions' },
            el('button', { type: 'button', class: 'btn btn-secondary btn-icon', 'aria-label': 'Editar profesional', onClick: () => openStaffFormModal(st) }, ICONS.edit(15)),
            el('button', { type: 'button', class: 'btn btn-danger btn-icon', 'aria-label': 'Eliminar profesional', onClick: async () => {
              if (!await S.confirmDialog({ title: 'Eliminar profesional', message: `¿Quitar a "${st.name}" del equipo?`, confirmText: 'Eliminar', danger: true })) return;
              state.staff = state.staff.filter((x) => x.id !== st.id);
              persist.staff(); renderAll(false, true);
            } }, ICONS.trash(15))
          )
        ))
      )
    );
  }

  function renderAdminSettingsTab(container) {
    const st = state.settings;
    const nameIn = el('input', { class: 'input', maxlength: 60, value: st.businessName });
    const tagIn = el('input', { class: 'input', maxlength: 110, value: st.tagline });
    const addrIn = el('input', { class: 'input', maxlength: 120, value: st.address });
    const policyIn = el('input', { class: 'input', maxlength: 160, value: st.policy });
    const currSel = makeSelect(CURRENCIES.map((c) => ({ value: c.symbol, label: c.label })), st.currency);
    const stepSel = makeSelect([{ value: '15', label: 'Cada 15 min' }, { value: '30', label: 'Cada 30 min' }, { value: '60', label: 'Cada 60 min' }], String(st.slotStep));
    const statusSel = makeSelect([{ value: 'pending', label: 'Pendiente (confirmar por WA)' }, { value: 'confirmed', label: 'Confirmada automáticamente' }], st.defaultStatus);
    const openIn = el('input', { type: 'time', class: 'input', value: st.openTime });
    const closeIn = el('input', { type: 'time', class: 'input', value: st.closeTime });
    const selectedDays = new Set(st.workDays);
    const daysChecks = el('div', { class: 'sb-days-checks' },
      ...WEEKDAYS_SHORT.map((lbl, idx) => {
        const cb = el('input', { type: 'checkbox', checked: selectedDays.has(idx), onChange: () => { if (cb.checked) selectedDays.add(idx); else selectedDays.delete(idx); } });
        return el('label', { class: 'sb-day-chk' }, cb, lbl);
      })
    );

    const card = el('div', { class: 'card sb-panel-card', style: { marginTop: '14px' } },
      el('strong', { style: { fontSize: '1.02rem' } }, 'Configuración del estudio y horarios'),
      el('div', { class: 'two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Nombre del negocio *'), nameIn),
        el('div', { class: 'field' }, el('label', {}, 'Moneda'), currSel)
      ),
      el('div', { class: 'field' }, el('label', {}, 'Subtítulo'), tagIn),
      el('div', { class: 'field' }, el('label', {}, 'Dirección'), addrIn),
      el('div', { class: 'two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Hora de apertura'), openIn),
        el('div', { class: 'field' }, el('label', {}, 'Hora de cierre'), closeIn)
      ),
      el('div', { class: 'two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Intervalo de franjas'), stepSel),
        el('div', { class: 'field' }, el('label', {}, 'Estado inicial de nuevas citas'), statusSel)
      ),
      el('div', { class: 'field' }, el('label', {}, 'Días laborales'), daysChecks),
      el('div', { class: 'field' }, el('label', {}, 'Política de cancelación'), policyIn),
      el('div', { style: { display: 'flex', justifyContent: 'flex-end' } },
        el('button', { type: 'button', class: 'btn btn-primary', onClick: () => {
          S.clearFormErrors(card);
          if (!nameIn.value.trim()) { S.setFieldError(nameIn, 'El nombre es obligatorio.'); return; }
          if (toMin(closeIn.value) < toMin(openIn.value) + 60) { S.setFieldError(closeIn, 'El cierre debe ser al menos 1 h después.'); return; }
          if (!selectedDays.size) { S.showToast('Selecciona al menos un día laboral.', 'warning'); return; }
          Object.assign(st, {
            businessName: nameIn.value.trim(), tagline: tagIn.value.trim(), address: addrIn.value.trim(),
            currency: currSel.value, openTime: openIn.value, closeTime: closeIn.value,
            slotStep: Number(stepSel.value), defaultStatus: statusSel.value,
            workDays: Array.from(selectedDays).sort((a, b) => a - b), policy: policyIn.value.trim()
          });
          persist.settings();
          renderAll(false, true);
          S.showToast('Configuración guardada.', 'success');
        } }, ICONS.check(16), 'Guardar ajustes')
      )
    );
    container.appendChild(card);
  }

  function renderAdminView(animate = true) {
    clear(fabRoot);
    const wrap = el('div', { class: animate ? 'view-enter' : '' });
    const refDate = state.agendaShowUpcoming ? S.todayISO() : state.agendaDate;
    const dayActive = state.bookings.filter((b) => b.date === refDate && b.status !== 'cancelled' && b.status !== 'noshow');
    const pendingCount = state.bookings.filter((b) => b.status === 'pending').length;
    const revenueEst = round2(dayActive.reduce((s, b) => s + Number(b.price || 0), 0));

    const activeStaffCount = Math.max(1, state.staff.filter((s) => s.active).length);
    const openMins = Math.max(60, toMin(state.settings.closeTime) - toMin(state.settings.openTime)) * activeStaffCount;
    const bookedMins = dayActive.reduce((s, b) => s + intPos(b.durationMin, 30), 0);
    const occupancy = Math.min(100, Math.round((bookedMins / openMins) * 100));

    wrap.appendChild(el('section', { class: 'kpi-grid', 'aria-label': 'Resumen de agenda' },
      el('div', { class: 'card kpi-card' },
        el('div', { class: 'kpi-label' }, refDate === S.todayISO() ? 'Citas hoy' : 'Citas fecha'),
        el('div', { class: 'kpi-value' }, String(dayActive.length)),
        el('div', { class: 'kpi-sub' }, `${state.bookings.length} en historial`)
      ),
      el('div', { class: 'card kpi-card', style: { borderTopColor: pendingCount > 0 ? 'var(--warning)' : 'var(--success)' } },
        el('div', { class: 'kpi-label' }, 'Por confirmar'),
        el('div', { class: 'kpi-value', style: { color: pendingCount > 0 ? 'var(--warning)' : 'var(--success)' } }, String(pendingCount)),
        el('div', { class: 'kpi-sub' }, 'Estado pendiente')
      ),
      el('div', { class: 'card kpi-card' },
        el('div', { class: 'kpi-label' }, 'Ingreso est.'),
        el('div', { class: 'kpi-value', style: { color: 'var(--accent-ink)' } }, money(revenueEst)),
        el('div', { class: 'kpi-sub' }, formatLongDate(refDate))
      ),
      el('div', { class: 'card kpi-card' },
        el('div', { class: 'kpi-label' }, 'Ocupación'),
        el('div', { class: 'kpi-value' }, `${occupancy}%`),
        el('div', { class: 'kpi-sub' }, `${activeStaffCount} profesionales`)
      )
    ));

    const tabs = [
      { id: 'agenda', label: `Agenda (${pendingCount})`, icon: BOOK_ICONS.calendar(15) },
      { id: 'blocks', label: `Bloqueos (${state.blocks.length})`, icon: BOOK_ICONS.ban(15) },
      { id: 'services', label: `Servicios (${state.services.length})`, icon: BOOK_ICONS.sparkle(15) },
      { id: 'staff', label: `Equipo (${state.staff.length})`, icon: BOOK_ICONS.user(15) },
      { id: 'settings', label: 'Ajustes', icon: ICONS.settings(15) }
    ];
    wrap.appendChild(el('nav', { class: 'admin-tabs', role: 'tablist' },
      ...tabs.map((t) => el('button', {
        type: 'button', role: 'tab', class: `admin-tab ${state.adminTab === t.id ? 'is-active' : ''}`,
        onClick: () => { state.adminTab = t.id; renderAll(false, false); }
      }, t.icon, t.label))
    ));

    const body = el('div', { style: { minWidth: '0' } });
    if (state.adminTab === 'agenda') renderAdminAgendaTab(body);
    else if (state.adminTab === 'blocks') renderAdminBlocksTab(body);
    else if (state.adminTab === 'services') renderAdminServicesTab(body);
    else if (state.adminTab === 'staff') renderAdminStaffTab(body);
    else renderAdminSettingsTab(body);

    wrap.appendChild(body);
    appRoot.appendChild(wrap);
  }

  function renderAll(animate = false, preserveScroll = false) {
    const sy = preserveScroll ? window.scrollY : 0;
    renderTopbar();
    clear(appRoot);
    if (state.role === 'admin') renderAdminView(animate);
    else renderClientView(animate);
    renderFooter();
    if (preserveScroll) {
      try { window.scrollTo({ top: sy, behavior: 'instant' }); }
      catch { window.scrollTo(0, sy); }
    }
  }

  renderAll(true, false);
})();
