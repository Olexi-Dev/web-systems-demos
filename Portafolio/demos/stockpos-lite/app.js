(function () {
  'use strict';

  const S = window.Shared;
  const { el, clear, svg, ICONS, formatDate, round2, clampNonNeg } = S;

  const DB = S.StorageDB('sp_v1_');
  const PAY_METHODS = ['Efectivo', 'Transferencia', 'Tarjeta', 'Mixto'];
  const CURRENCIES = [
    { symbol: '$', label: '$ (USD)' },
    { symbol: '€', label: '€ (EUR)' },
    { symbol: 'Bs.', label: 'Bs. (VES)' },
    { symbol: 'MX$', label: 'MX$ (MXN)' },
    { symbol: 'COP $', label: 'COP $ (COP)' },
    { symbol: 'S/', label: 'S/ (PEN)' },
    { symbol: 'RD$', label: 'RD$ (DOP)' }
  ];

  const POS_ICONS = {
    receipt: (s = 16) => svg('0 0 24 24', [
      ['path', { d: 'M5 3v18l3-2 2 2 2-2 2 2 2-2 3 2V3l-3 2-2-2-2 2-2-2-2 2-3-2z' }],
      ['path', { d: 'M8 9h8M8 13h8M8 17h5' }]
    ], { size: s }),
    cash: (s = 16) => svg('0 0 24 24', [
      ['rect', { x: 2, y: 6, width: 20, height: 12, rx: 2 }],
      ['circle', { cx: 12, cy: 12, r: 2.5 }],
      ['path', { d: 'M6 12h.01M18 12h.01' }]
    ], { size: s }),
    save: (s = 16) => svg('0 0 24 24', [
      ['path', { d: 'M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z' }],
      ['path', { d: 'M17 21v-8H7v8M7 3v5h8' }]
    ], { size: s }),
    history: (s = 16) => svg('0 0 24 24', [
      ['path', { d: 'M3 12a9 9 0 1 0 3-6.7L3 8' }],
      ['path', { d: 'M3 3v5h5M12 7v5l3 2' }]
    ], { size: s })
  };

  function toLocalDateKey(isoStr) {
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return '';
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function intNonNeg(val) {
    const n = Math.floor(Number(val));
    return Number.isFinite(n) && n > 0 ? n : 0;
  }

  function buildSeedData() {
    const minAgo = (m) => new Date(Date.now() - m * 60000).toISOString();
    const products = [
      { id: 'p-101', sku: 'BEB-101', name: 'Agua Mineral 1.5 L', category: 'Bebidas', cost: 0.45, price: 1.00, stock: 28, minStock: 8 },
      { id: 'p-102', sku: 'BEB-102', name: 'Refresco Cola 2 L', category: 'Bebidas', cost: 1.15, price: 2.25, stock: 5, minStock: 6 },
      { id: 'p-103', sku: 'DES-103', name: 'Café Molido 250 g', category: 'Despensa', cost: 2.10, price: 3.80, stock: 14, minStock: 5 },
      { id: 'p-104', sku: 'DES-104', name: 'Arroz Blanco 1 kg', category: 'Despensa', cost: 0.85, price: 1.50, stock: 3, minStock: 8 },
      { id: 'p-105', sku: 'DES-105', name: 'Aceite Vegetal 1 L', category: 'Despensa', cost: 1.95, price: 3.40, stock: 11, minStock: 4 },
      { id: 'p-106', sku: 'DES-106', name: 'Harina de Maíz 1 kg', category: 'Despensa', cost: 0.70, price: 1.25, stock: 22, minStock: 8 },
      { id: 'p-107', sku: 'SNK-107', name: 'Galletas Chocolate Pack', category: 'Snacks', cost: 0.65, price: 1.40, stock: 18, minStock: 6 },
      { id: 'p-108', sku: 'SNK-108', name: 'Papas Fritas Bolsa 90 g', category: 'Snacks', cost: 0.75, price: 1.60, stock: 0, minStock: 5 },
      { id: 'p-109', sku: 'LIM-109', name: 'Detergente Líquido 1 L', category: 'Limpieza', cost: 1.80, price: 3.25, stock: 4, minStock: 5 },
      { id: 'p-110', sku: 'LIM-110', name: 'Jabón en Barra Pack x3', category: 'Limpieza', cost: 1.20, price: 2.30, stock: 15, minStock: 4 },
      { id: 'p-111', sku: 'REP-111', name: 'Bombillo LED 12W E27', category: 'Repuestos', cost: 0.90, price: 2.50, stock: 2, minStock: 5 },
      { id: 'p-112', sku: 'REP-112', name: 'Cable USB-C Carga Rápida', category: 'Repuestos', cost: 1.40, price: 4.00, stock: 10, minStock: 3 }
    ];

    const sales = [
      {
        id: 'TK-2041', createdAt: minAgo(115),
        items: [
          { productId: 'p-104', sku: 'DES-104', name: 'Arroz Blanco 1 kg', qty: 2, unitPrice: 1.50, unitCost: 0.85 },
          { productId: 'p-105', sku: 'DES-105', name: 'Aceite Vegetal 1 L', qty: 1, unitPrice: 3.40, unitCost: 1.95 },
          { productId: 'p-101', sku: 'BEB-101', name: 'Agua Mineral 1.5 L', qty: 2, unitPrice: 1.00, unitCost: 0.45 }
        ],
        subtotal: 8.40, discountType: 'amount', discountValue: 0, discountAmount: 0,
        taxEnabled: false, taxRate: 16, taxAmount: 0, total: 8.40, totalCost: 4.55,
        paymentMethod: 'Efectivo', paymentDetails: { cash: 10.00, electronic: 0, electronicMethod: '' },
        cashReceived: 10.00, change: 1.60, ref: '', note: ''
      },
      {
        id: 'TK-2042', createdAt: minAgo(74),
        items: [
          { productId: 'p-103', sku: 'DES-103', name: 'Café Molido 250 g', qty: 1, unitPrice: 3.80, unitCost: 2.10 },
          { productId: 'p-106', sku: 'DES-106', name: 'Harina de Maíz 1 kg', qty: 2, unitPrice: 1.25, unitCost: 0.70 },
          { productId: 'p-111', sku: 'REP-111', name: 'Bombillo LED 12W E27', qty: 1, unitPrice: 2.50, unitCost: 0.90 }
        ],
        subtotal: 8.80, discountType: 'amount', discountValue: 0, discountAmount: 0,
        taxEnabled: false, taxRate: 16, taxAmount: 0, total: 8.80, totalCost: 4.40,
        paymentMethod: 'Transferencia', paymentDetails: { cash: 0, electronic: 8.80, electronicMethod: 'Transferencia' },
        cashReceived: 8.80, change: 0, ref: 'REF-8834', note: ''
      },
      {
        id: 'TK-2043', createdAt: minAgo(41),
        items: [
          { productId: 'p-112', sku: 'REP-112', name: 'Cable USB-C Carga Rápida', qty: 1, unitPrice: 4.00, unitCost: 1.40 },
          { productId: 'p-107', sku: 'SNK-107', name: 'Galletas Chocolate Pack', qty: 2, unitPrice: 1.40, unitCost: 0.65 }
        ],
        subtotal: 6.80, discountType: 'percent', discountValue: 10, discountAmount: 0.68,
        taxEnabled: false, taxRate: 16, taxAmount: 0, total: 6.12, totalCost: 2.70,
        paymentMethod: 'Tarjeta', paymentDetails: { cash: 0, electronic: 6.12, electronicMethod: 'Tarjeta' },
        cashReceived: 6.12, change: 0, ref: 'POS-4410', note: 'Cliente frecuente'
      },
      {
        id: 'TK-2044', createdAt: minAgo(18),
        items: [
          { productId: 'p-109', sku: 'LIM-109', name: 'Detergente Líquido 1 L', qty: 1, unitPrice: 3.25, unitCost: 1.80 },
          { productId: 'p-110', sku: 'LIM-110', name: 'Jabón en Barra Pack x3', qty: 1, unitPrice: 2.30, unitCost: 1.20 },
          { productId: 'p-102', sku: 'BEB-102', name: 'Refresco Cola 2 L', qty: 2, unitPrice: 2.25, unitCost: 1.15 }
        ],
        subtotal: 10.05, discountType: 'amount', discountValue: 0, discountAmount: 0,
        taxEnabled: false, taxRate: 16, taxAmount: 0, total: 10.05, totalCost: 5.30,
        paymentMethod: 'Mixto', paymentDetails: { cash: 5.05, electronic: 5.00, electronicMethod: 'Transferencia' },
        cashReceived: 5.05, change: 0, ref: 'TRF-2190', note: ''
      }
    ];

    const movements = [
      { id: 'm-1', createdAt: minAgo(210), productId: 'p-101', sku: 'BEB-101', name: 'Agua Mineral 1.5 L', type: 'in', qty: 30, resultingStock: 30, reason: 'Compra inicial (demo)' },
      { id: 'm-2', createdAt: minAgo(115), productId: 'p-104', sku: 'DES-104', name: 'Arroz Blanco 1 kg', type: 'out', qty: 2, resultingStock: 3, reason: 'Venta TK-2041' },
      { id: 'm-3', createdAt: minAgo(74), productId: 'p-111', sku: 'REP-111', name: 'Bombillo LED 12W E27', type: 'out', qty: 1, resultingStock: 2, reason: 'Venta TK-2042' },
      { id: 'm-4', createdAt: minAgo(41), productId: 'p-112', sku: 'REP-112', name: 'Cable USB-C Carga Rápida', type: 'out', qty: 1, resultingStock: 10, reason: 'Venta TK-2043' },
      { id: 'm-5', createdAt: minAgo(18), productId: 'p-109', sku: 'LIM-109', name: 'Detergente Líquido 1 L', type: 'out', qty: 1, resultingStock: 4, reason: 'Venta TK-2044' },
      { id: 'm-6', createdAt: minAgo(18), productId: 'p-102', sku: 'BEB-102', name: 'Refresco Cola 2 L', type: 'out', qty: 2, resultingStock: 5, reason: 'Venta TK-2044' }
    ];

    return {
      settings: {
        storeName: 'Bodega Central Demo',
        tagline: 'Minimarket, bebidas y repuestos rápidos',
        address: 'Av. Comercio, Local #45 (ficticia)',
        currency: '$',
        taxEnabled: false,
        taxRate: 16,
        receiptWidth: '80',
        receiptFooter: '¡Gracias por su compra! Conserve su comprobante.'
      },
      products,
      sales,
      movements,
      ticket: [],
      drafts: [],
      seq: 2044,
      guide: { hidden: false, addedItem: false, completedSale: false, checkedAdmin: false, exportedCsv: false },
      seenSaleIds: sales.map((s) => s.id)
    };
  }

  // Validador de esquema
  const isArr = (v) => Array.isArray(v);
  const isSettings = (v) => v && typeof v === 'object' && typeof v.storeName === 'string';
  const isGuide = (v) => v && typeof v === 'object';

  const seed = buildSeedData();
  const state = {
    role: S.getRole('cashier', ['cashier', 'admin']),
    settings: DB.get('settings', seed.settings, isSettings),
    products: DB.get('products', seed.products, isArr),
    sales: DB.get('sales', seed.sales, isArr),
    movements: DB.get('movements', seed.movements, isArr),
    ticket: DB.get('ticket', seed.ticket, isArr),
    drafts: DB.get('drafts', seed.drafts, isArr),
    seq: Number(DB.get('seq', seed.seq, (n) => Number.isFinite(Number(n)))) || 2044,
    guide: DB.get('guide', seed.guide, isGuide),
    seenSaleIds: DB.get('seenSaleIds', seed.seenSaleIds, isArr),
    // estado de UI
    posPane: 'catalog',
    posSearch: '',
    posCategory: 'Todos',
    discountType: 'amount',
    discountValue: '',
    applyTax: false,
    paymentMethod: 'Efectivo',
    cashInput: '',
    mixCashInput: '',
    mixElecInput: '',
    mixElecMethod: 'Transferencia',
    payRef: '',
    saleNote: '',
    adminTab: 'inventory',
    invFilter: 'Todos',
    invSearch: '',
    salesSearch: '',
    salesMethod: 'Todas',
    cutDate: S.todayISO(),
    movFilter: 'all',
    movSearch: '',
    lastTicketCount: 0
  };

  function normalizeState() {
    state.settings = { ...seed.settings, ...state.settings };
    state.settings.taxRate = clampNonNeg(state.settings.taxRate);
    if (state.settings.taxRate > 50) state.settings.taxRate = 50;
    state.guide = { ...seed.guide, ...state.guide };
    state.applyTax = Boolean(state.settings.taxEnabled);
  }
  normalizeState();
  S.setQueryParams({ role: state.role });

  const topbarRoot = document.getElementById('topbar-root');
  const appRoot = document.getElementById('app-root');
  const fabRoot = document.getElementById('fab-root');
  const footerRoot = document.getElementById('demo-footer-root');

  const money = (v) => S.formatCurrency(v, state.settings.currency || '$');
  const getProductById = (id) => state.products.find((p) => p.id === id);
  const getTicketCount = () => state.ticket.reduce((s, l) => s + intNonNeg(l.qty), 0);
  const getLowStockProducts = () => state.products.filter((p) => intNonNeg(p.stock) <= intNonNeg(p.minStock));
  const getUnseenSalesCount = () => state.sales.filter((s) => !state.seenSaleIds.includes(s.id)).length;

  function markSalesSeen() {
    const ids = state.sales.map((s) => s.id);
    if (!ids.some((id) => !state.seenSaleIds.includes(id))) return;
    state.seenSaleIds = Array.from(new Set([...state.seenSaleIds, ...ids]));
    persist.seen();
  }

  const persist = {
    settings: () => DB.set('settings', state.settings),
    products: () => DB.set('products', state.products),
    sales: () => DB.set('sales', state.sales),
    movements: () => DB.set('movements', state.movements),
    ticket: () => DB.set('ticket', state.ticket),
    drafts: () => DB.set('drafts', state.drafts),
    seq: () => DB.set('seq', state.seq),
    guide: () => DB.set('guide', state.guide),
    seen: () => DB.set('seenSaleIds', state.seenSaleIds)
  };

  window.addEventListener('storage', (e) => {
    if (!e.key || !e.key.startsWith('sp_v1_')) return;
    state.settings = DB.get('settings', state.settings, isSettings);
    state.products = DB.get('products', state.products, isArr);
    state.sales = DB.get('sales', state.sales, isArr);
    state.movements = DB.get('movements', state.movements, isArr);
    state.ticket = DB.get('ticket', state.ticket, isArr);
    state.drafts = DB.get('drafts', state.drafts, isArr);
    state.seq = Number(DB.get('seq', state.seq)) || state.seq;
    state.guide = DB.get('guide', state.guide, isGuide);
    state.seenSaleIds = DB.get('seenSaleIds', state.seenSaleIds, isArr);
    normalizeState();
    renderAll(false, true);
  });

  function pushMovement({ product, type, qty, reason }) {
    state.movements.unshift({
      id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
      productId: product.id,
      sku: product.sku,
      name: product.name,
      type,
      qty: intNonNeg(qty),
      resultingStock: intNonNeg(product.stock),
      reason: String(reason || '').trim() || (type === 'in' ? 'Entrada manual' : 'Salida manual')
    });
    if (state.movements.length > 300) state.movements.length = 300;
  }

  function computeTotals() {
    let subtotal = 0;
    let totalCost = 0;
    state.ticket.forEach((line) => {
      const p = getProductById(line.productId);
      const unitPrice = p ? clampNonNeg(p.price) : clampNonNeg(line.unitPrice);
      const unitCost = p ? clampNonNeg(p.cost) : clampNonNeg(line.unitCost);
      const q = intNonNeg(line.qty);
      subtotal += unitPrice * q;
      totalCost += unitCost * q;
    });
    subtotal = round2(subtotal);
    totalCost = round2(totalCost);

    const rawDisc = parseFloat(state.discountValue);
    let discountAmount = 0;
    if (Number.isFinite(rawDisc) && rawDisc > 0) {
      if (state.discountType === 'percent') {
        const pct = Math.min(100, rawDisc);
        discountAmount = round2(subtotal * (pct / 100));
      } else {
        discountAmount = round2(Math.min(subtotal, rawDisc));
      }
    }
    const taxableBase = round2(Math.max(0, subtotal - discountAmount));
    const taxRate = clampNonNeg(state.settings.taxRate);
    const taxAmount = state.applyTax ? round2(taxableBase * (taxRate / 100)) : 0;
    const total = round2(taxableBase + taxAmount);
    const grossProfit = round2(taxableBase - totalCost);
    return { subtotal, discountAmount, taxableBase, taxRate, taxAmount, total, totalCost, grossProfit };
  }

  function isLineOverStock(line) {
    const p = getProductById(line.productId);
    if (!p) return { blocked: true, reason: 'Producto eliminado' };
    if (intNonNeg(p.stock) === 0) return { blocked: true, reason: 'Agotado' };
    if (intNonNeg(line.qty) > intNonNeg(p.stock)) return { blocked: true, reason: `Solo hay ${intNonNeg(p.stock)} disp.` };
    return { blocked: false, reason: '' };
  }

  function computePaymentStatus(total) {
    if (state.paymentMethod === 'Efectivo') {
      const val = parseFloat(state.cashInput);
      if (!Number.isFinite(val)) return { ok: false, cash: 0, electronic: 0, received: 0, change: 0, diff: total, empty: true };
      const received = clampNonNeg(val);
      const diff = round2(total - received);
      return {
        ok: received >= total && total >= 0,
        cash: total, electronic: 0, received,
        change: received > total ? round2(received - total) : 0,
        diff: diff > 0 ? diff : 0, empty: false
      };
    }
    if (state.paymentMethod === 'Mixto') {
      const cVal = parseFloat(state.mixCashInput);
      const eVal = parseFloat(state.mixElecInput);
      const cashIn = Number.isFinite(cVal) ? clampNonNeg(cVal) : 0;
      const elecIn = Number.isFinite(eVal) ? clampNonNeg(eVal) : 0;
      const sum = round2(cashIn + elecIn);
      const diff = round2(total - sum);
      const elecExceeds = elecIn > total;
      const ok = total === 0
        ? (!elecExceeds && sum === 0)
        : (!elecExceeds && sum >= total && (cashIn > 0 || elecIn > 0));
      const change = ok ? round2(Math.max(0, sum - total)) : 0;
      const cashKept = ok ? round2(Math.max(0, total - elecIn)) : cashIn;
      return {
        ok, cash: cashKept, electronic: elecIn, received: sum,
        change, diff: diff > 0 ? diff : 0, elecExceeds,
        empty: state.mixCashInput.trim() === '' && state.mixElecInput.trim() === ''
      };
    }
    return { ok: true, cash: 0, electronic: total, received: total, change: 0, diff: 0, empty: false };
  }

  function resetCheckoutInputs() {
    state.discountValue = '';
    state.cashInput = '';
    state.mixCashInput = '';
    state.mixElecInput = '';
    state.payRef = '';
    state.saleNote = '';
    state.applyTax = Boolean(state.settings.taxEnabled);
  }

  function switchRole() {
    state.role = state.role === 'cashier' ? 'admin' : 'cashier';
    if (state.role === 'admin') {
      state.guide.checkedAdmin = true;
      persist.guide();
      markSalesSeen();
    }
    S.setQueryParams({ role: state.role });
    renderAll(true, false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleResetDemo() {
    const ok = await S.confirmDialog({
      title: '¿Reiniciar datos de prueba?',
      message: 'Se restaurarán los 12 productos, las ventas iniciales, el kardex y los ajustes originales.',
      confirmText: 'Sí, reiniciar', danger: true
    });
    if (!ok) return;
    const fresh = buildSeedData();
    DB.reset(fresh);
    state.settings = fresh.settings;
    state.products = fresh.products;
    state.sales = fresh.sales;
    state.movements = fresh.movements;
    state.ticket = fresh.ticket;
    state.drafts = fresh.drafts;
    state.seq = fresh.seq;
    state.guide = fresh.guide;
    state.seenSaleIds = fresh.seenSaleIds;
    state.posPane = 'catalog';
    state.posSearch = '';
    state.posCategory = 'Todos';
    state.invFilter = 'Todos';
    state.invSearch = '';
    state.salesSearch = '';
    state.salesMethod = 'Todas';
    state.cutDate = S.todayISO();
    resetCheckoutInputs();
    renderAll(true, false);
    S.showToast('Datos de fábrica restaurados.', 'success');
  }

  function renderTopbar() {
    const isAdmin = state.role === 'admin';
    const unseen = isAdmin ? 0 : getUnseenSalesCount();
    S.renderDemoTopbar(topbarRoot, {
      title: state.settings.storeName || 'StockPOS Lite',
      roleBadge: isAdmin ? 'Panel Dueño' : 'Caja / POS',
      roleBadgeClass: isAdmin ? 'badge-warning' : 'badge-success',
      roleToggleLabel: isAdmin ? 'Volver a Caja' : 'Panel Dueño',
      roleToggleClass: isAdmin ? 'btn-secondary' : 'btn-primary',
      roleToggleBadge: unseen,
      onToggleRole: switchRole,
      onReset: handleResetDemo
    });
  }

  function renderFooter() {
    clear(footerRoot);
    footerRoot.appendChild(el('div', { class: 'container demo-footer-inner' },
      el('span', {}, 'Versión interactiva de prueba · Inventario, ventas y corte de caja se guardan localmente en este navegador (sin servidor ni pagos reales).'),
      state.guide.hidden
        ? el('button', { type: 'button', class: 'btn btn-ghost btn-sm', onClick: () => { state.guide.hidden = false; persist.guide(); renderAll(false, true); } }, 'Mostrar guía rápida de 4 pasos')
        : null
    ));
  }

  function renderGuideCard() {
    if (state.guide.hidden) return null;
    const steps = [
      { done: state.guide.addedItem, num: '1', label: 'Toca un producto para sumar', action: () => {
        const first = state.products.find((p) => intNonNeg(p.stock) > 0);
        if (first) addProductToTicket(first.id);
      } },
      { done: state.guide.completedSale, num: '2', label: 'Cobra y genera tu ticket', action: () => {
        if (state.ticket.length) {
          state.posPane = 'ticket';
          const layout = document.getElementById('pos-layout');
          if (layout) layout.dataset.pane = 'ticket';
          syncMobileTabButtons();
          renderFab(false);
        } else {
          S.showToast('Toca al menos un producto para armar el ticket.', 'info');
        }
      } },
      { done: state.guide.checkedAdmin, num: '3', label: 'Revisa stock en "Panel Dueño"', action: switchRole },
      { done: state.guide.exportedCsv, num: '4', label: 'Exporta ventas en CSV Excel', action: () => {
        if (state.role !== 'admin') {
          state.role = 'admin';
          state.guide.checkedAdmin = true;
          persist.guide();
          S.setQueryParams({ role: 'admin' });
        }
        state.adminTab = 'sales';
        renderAll(false, false);
        exportSalesCSV();
      } }
    ];

    return el('section', { class: 'card guide-card', 'aria-label': 'Guía rápida' },
      el('div', { class: 'guide-head' },
        el('strong', { style: { fontSize: '0.88rem' } }, 'Pruébalo en 4 pasos rápidos:'),
        el('button', {
          type: 'button', class: 'btn btn-ghost btn-sm',
          onClick: () => { state.guide.hidden = true; persist.guide(); renderAll(false, true); }
        }, 'Ocultar')
      ),
      el('div', { class: 'guide-steps' },
        ...steps.map((st) => el('button', {
          type: 'button', class: `guide-step ${st.done ? 'is-done' : ''}`, onClick: st.action
        },
          el('span', { class: 'guide-num' }, st.done ? '✓' : st.num),
          el('span', {}, st.label)
        ))
      )
    );
  }

  // recivo termico
  function buildThermalTicketNode(sale, widthMode) {
    const st = state.settings;
    const is58 = widthMode === '58';
    return el('div', { class: `thermal-ticket ${is58 ? 'is-58' : 'is-80'}` },
      el('div', { class: 'tt-center' },
        el('p', { class: 'tt-title' }, st.storeName),
        el('p', { class: 'tt-sub' }, st.address),
        el('p', { class: 'tt-sub' }, `Folio: ${sale.id}`),
        el('p', { class: 'tt-sub' }, formatDate(sale.createdAt))
      ),
      el('hr', { class: 'tt-rule' }),
      ...sale.items.map((it) => el('div', {},
        el('div', { class: 'tt-row' },
          el('span', {}, `${it.qty}x ${it.name}`),
          el('span', {}, money(round2(it.unitPrice * it.qty)))
        ),
        el('div', { class: 'tt-item-meta' }, `${it.sku} · ${money(it.unitPrice)} c/u`)
      )),
      el('hr', { class: 'tt-rule' }),
      el('div', { class: 'tt-row' }, el('span', {}, 'Subtotal'), el('span', {}, money(sale.subtotal))),
      sale.discountAmount > 0
        ? el('div', { class: 'tt-row' },
            el('span', {}, sale.discountType === 'percent' ? `Descuento (${sale.discountValue}%)` : 'Descuento'),
            el('span', {}, `-${money(sale.discountAmount)}`)
          )
        : null,
      sale.taxAmount > 0
        ? el('div', { class: 'tt-row' }, el('span', {}, `Impuesto (${sale.taxRate}%)`), el('span', {}, money(sale.taxAmount)))
        : null,
      el('div', { class: 'tt-row is-grand' }, el('span', {}, 'TOTAL'), el('span', {}, money(sale.total))),
      el('hr', { class: 'tt-rule' }),
      el('div', { class: 'tt-row' }, el('span', {}, 'Pago'), el('span', {}, sale.paymentMethod)),
      sale.paymentMethod === 'Mixto' && sale.paymentDetails
        ? [
            el('div', { class: 'tt-row' }, el('span', {}, '  Efectivo'), el('span', {}, money(sale.paymentDetails.cash))),
            el('div', { class: 'tt-row' }, el('span', {}, `  ${sale.paymentDetails.electronicMethod || 'Electrónico'}`), el('span', {}, money(sale.paymentDetails.electronic)))
          ]
        : null,
      sale.paymentMethod === 'Efectivo'
        ? [
            el('div', { class: 'tt-row' }, el('span', {}, 'Recibido'), el('span', {}, money(sale.cashReceived))),
            el('div', { class: 'tt-row is-bold' }, el('span', {}, 'Vuelto'), el('span', {}, money(sale.change)))
          ]
        : (sale.change > 0 ? el('div', { class: 'tt-row is-bold' }, el('span', {}, 'Vuelto'), el('span', {}, money(sale.change))) : null),
      sale.ref ? el('div', { class: 'tt-row' }, el('span', {}, 'Ref.'), el('span', {}, sale.ref)) : null,
      sale.note ? el('div', { style: { marginTop: '4px', fontSize: '0.9em' } }, `Nota: ${sale.note}`) : null,
      el('div', { class: 'tt-barcode', 'aria-hidden': 'true' }),
      el('div', { class: 'tt-center tt-sub' }, st.receiptFooter || '¡Gracias por su compra!'),
      el('div', { class: 'tt-center tt-sub', style: { marginTop: '4px', fontSize: '0.8em' } }, 'Comprobante de demostración')
    );
  }

  function formatReceiptWhatsApp(sale) {
    const st = state.settings;
    const lines = [
      `*Recibo ${sale.id}*`,
      `${st.storeName}`,
      `Fecha: ${formatDate(sale.createdAt)}`,
      '', '*Productos:*'
    ];
    sale.items.forEach((it) => {
      lines.push(`• ${it.qty}x ${it.name} — ${money(round2(it.unitPrice * it.qty))}`);
    });
    lines.push('', `Subtotal: ${money(sale.subtotal)}`);
    if (sale.discountAmount > 0) lines.push(`Descuento: -${money(sale.discountAmount)}`);
    if (sale.taxAmount > 0) lines.push(`Impuesto (${sale.taxRate}%): ${money(sale.taxAmount)}`);
    lines.push(`*TOTAL: ${money(sale.total)}*`);
    lines.push(`Método de pago: ${sale.paymentMethod}`);
    if (sale.paymentMethod === 'Mixto' && sale.paymentDetails) {
      lines.push(`(Efectivo ${money(sale.paymentDetails.cash)} + ${sale.paymentDetails.electronicMethod || 'Electrónico'} ${money(sale.paymentDetails.electronic)})`);
    }
    if (sale.change > 0) lines.push(`Vuelto entregado: ${money(sale.change)}`);
    if (sale.ref) lines.push(`Referencia: ${sale.ref}`);
    if (sale.note) lines.push(`Nota: ${sale.note}`);
    lines.push('', st.receiptFooter || '¡Gracias por su compra!');
    return lines.join('\n');
  }

  function openReceiptModal(sale, isNewSale = false) {
    let paperWidth = state.settings.receiptWidth === '58' ? '58' : '80';
    let handle = null;
    const previewHost = el('div', {});
    let currentTicketNode = null;

    const refreshPreview = () => {
      clear(previewHost);
      currentTicketNode = buildThermalTicketNode(sale, paperWidth);
      previewHost.appendChild(currentTicketNode);
    };
    refreshPreview();

    const widthBtn58 = el('button', {
      type: 'button', class: `seg-btn ${paperWidth === '58' ? 'is-active' : ''}`,
      onClick: () => {
        paperWidth = '58';
        widthBtn58.classList.add('is-active');
        widthBtn80.classList.remove('is-active');
        refreshPreview();
      }
    }, '58 mm');
    const widthBtn80 = el('button', {
      type: 'button', class: `seg-btn ${paperWidth === '80' ? 'is-active' : ''}`,
      onClick: () => {
        paperWidth = '80';
        widthBtn80.classList.add('is-active');
        widthBtn58.classList.remove('is-active');
        refreshPreview();
      }
    }, '80 mm');

    const content = el('div', { class: 'ticket-preview-wrap' },
      isNewSale ? el('span', { class: 'badge badge-success' }, 'Venta registrada y stock descontado') : null,
      el('div', { class: 'segmented', role: 'tablist', 'aria-label': 'Ancho del papel térmico' }, widthBtn58, widthBtn80),
      previewHost
    );

    handle = S.openModal({
      title: `Recibo ${sale.id}`,
      content,
      footer: [
        el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => handle && handle.close() }, isNewSale ? 'Nueva venta' : 'Cerrar'),
        el('button', { type: 'button', class: 'btn btn-primary', onClick: () => S.printNode(currentTicketNode, paperWidth === '58' ? 'print-ticket-58' : 'print-ticket-80') }, ICONS.print(16), 'Imprimir ticket'),
        el('button', { type: 'button', class: 'btn btn-wa', onClick: () => S.openWhatsAppModal({
          title: `Enviar recibo ${sale.id}`,
          subtitle: 'Vista previa lista para enviar al cliente por WhatsApp.',
          message: formatReceiptWhatsApp(sale)
        }) }, ICONS.wa(16), 'Enviar por WA')
      ]
    });
  }

  // exportacion csv
  function exportSalesCSV(listOverride, filePrefix = 'ventas-stockpos') {
    const list = listOverride || state.sales;
    if (!list.length) {
      S.showToast('No hay ventas para exportar.', 'warning');
      return;
    }
    const headers = [
      'Folio', 'Fecha', 'Hora', 'Metodo', 'Articulos',
      'Subtotal', 'Descuento', 'Impuesto', 'Total',
      'Costo', 'Ganancia_Bruta', 'Recibido', 'Vuelto', 'Referencia', 'Nota'
    ];
    const rows = list.map((s) => {
      const dt = new Date(s.createdAt);
      const fecha = toLocalDateKey(s.createdAt);
      const hora = Number.isNaN(dt.getTime()) ? '' : `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`;
      const descItems = s.items.map((i) => `${i.qty}x ${i.name}`).join(' | ');
      const gross = round2((Number(s.subtotal) - Number(s.discountAmount || 0)) - Number(s.totalCost || 0));
      return [
        s.id, fecha, hora, s.paymentMethod, descItems,
        round2(s.subtotal), round2(s.discountAmount || 0), round2(s.taxAmount || 0), round2(s.total),
        round2(s.totalCost || 0), gross, round2(s.cashReceived || s.total), round2(s.change || 0),
        s.ref || '', s.note || ''
      ];
    });
    S.exportCSV(`${filePrefix}-${S.todayISO()}.csv`, headers, rows);
    state.guide.exportedCsv = true;
    persist.guide();
    S.showToast(`CSV exportado (${list.length} ventas, compatible con Excel).`, 'success');
  }

  // ===== VISTA CAJERO / POS =====
  let posRefs = {
    layout: null,
    grid: null,
    ticketPane: null,
    mobileTicketBtn: null,
    mobileCatalogBtn: null,
    searchInput: null,
    catBtns: [],
    categories: []
  };

  function syncMobileTabButtons() {
    if (!posRefs.mobileCatalogBtn || !posRefs.mobileTicketBtn) return;
    const isCatalog = state.posPane === 'catalog';
    posRefs.mobileCatalogBtn.classList.toggle('is-active', isCatalog);
    posRefs.mobileCatalogBtn.setAttribute('aria-selected', String(isCatalog));
    posRefs.mobileTicketBtn.classList.toggle('is-active', !isCatalog);
    posRefs.mobileTicketBtn.setAttribute('aria-selected', String(!isCatalog));
    const count = getTicketCount();
    clear(posRefs.mobileTicketBtn);
    posRefs.mobileTicketBtn.append(POS_ICONS.receipt(16), `Ticket (${count})`);
  }

  function renderFab(forcePop = false) {
    clear(fabRoot);
    if (state.role !== 'cashier' || state.posPane === 'ticket') return;
    const count = getTicketCount();
    if (count === 0) { state.lastTicketCount = 0; return; }
    const shouldPop = forcePop || count !== state.lastTicketCount;
    state.lastTicketCount = count;
    const { total } = computeTotals();
    fabRoot.appendChild(el('button', {
      type: 'button', class: 'fab-ticket',
      onClick: () => {
        state.posPane = 'ticket';
        if (posRefs.layout) posRefs.layout.dataset.pane = 'ticket';
        syncMobileTabButtons();
        renderFab(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
      el('div', { class: 'fab-ticket-left' },
        el('span', { class: `ticket-count-pill ${shouldPop ? 'anim-pop' : ''}` }, String(count)),
        POS_ICONS.receipt(18),
        el('span', {}, 'Ver ticket')
      ),
      el('span', { style: { fontWeight: '800', fontSize: '1.02rem', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' } }, money(total))
    ));
  }

  function addProductToTicket(productId) {
    const p = getProductById(productId);
    if (!p) return;
    const stock = intNonNeg(p.stock);
    if (stock <= 0) {
      S.showToast(`"${p.name}" está agotado. Repón stock en Panel Dueño.`, 'warning');
      return;
    }
    const existing = state.ticket.find((l) => l.productId === p.id);
    if (existing) {
      if (existing.qty >= stock) {
        S.showToast(`Stock máximo alcanzado (${stock} disp. de ${p.name}).`, 'warning');
        return;
      }
      existing.qty += 1;
      existing.unitPrice = clampNonNeg(p.price);
      existing.unitCost = clampNonNeg(p.cost);
      existing.name = p.name;
      existing.sku = p.sku;
    } else {
      state.ticket.push({
        productId: p.id, sku: p.sku, name: p.name,
        unitPrice: clampNonNeg(p.price), unitCost: clampNonNeg(p.cost), qty: 1
      });
    }
    state.guide.addedItem = true;
    persist.ticket();
    persist.guide();
    populatePosGrid(false);
    renderTicketPane();
    syncMobileTabButtons();
    renderFab(true);
  }

  function updateTicketLineQty(productId, delta) {
    const idx = state.ticket.findIndex((l) => l.productId === productId);
    if (idx === -1) return;
    const line = state.ticket[idx];
    const nextQty = line.qty + delta;
    if (nextQty <= 0) {
      state.ticket.splice(idx, 1);
    } else {
      const p = getProductById(productId);
      const stock = p ? intNonNeg(p.stock) : 0;
      if (nextQty > stock) {
        S.showToast(`No hay más stock disponible (máx. ${stock}).`, 'warning');
        return;
      }
      line.qty = nextQty;
    }
    persist.ticket();
    populatePosGrid(false);
    renderTicketPane();
    syncMobileTabButtons();
    renderFab(false);
  }

  function saveCurrentDraft() {
    if (!state.ticket.length) {
      S.showToast('El ticket está vacío; no hay nada que guardar.', 'info');
      return;
    }
    state.drafts.unshift({
      id: `B-${Date.now().toString(36).slice(-4).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      items: state.ticket.map((l) => ({ ...l })),
      note: state.saleNote.trim(),
      discountType: state.discountType,
      discountValue: state.discountValue
    });
    if (state.drafts.length > 10) state.drafts.length = 10;
    state.ticket = [];
    resetCheckoutInputs();
    persist.drafts();
    persist.ticket();
    populatePosGrid(false);
    renderTicketPane();
    renderTopStrip();
    syncMobileTabButtons();
    renderFab(false);
    S.showToast('Ticket guardado en borradores. Listo para nueva venta.', 'success');
  }

  function openDraftsModal() {
    let handle = null;
    const wrap = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '8px' } });
    const renderList = () => {
      clear(wrap);
      if (!state.drafts.length) {
        wrap.appendChild(el('div', { class: 'empty-state' }, POS_ICONS.save(32), el('strong', {}, 'Sin borradores guardados')));
        return;
      }
      state.drafts.forEach((d) => {
        const count = d.items.reduce((s, i) => s + intNonNeg(i.qty), 0);
        const est = round2(d.items.reduce((s, i) => s + i.unitPrice * i.qty, 0));
        wrap.appendChild(el('div', { class: 'draft-row' },
          el('div', { style: { minWidth: '0', flex: '1 1 180px' } },
            el('strong', {}, `Borrador ${d.id} · ${count} ítems (${money(est)})`),
            el('div', { class: 'field-hint' }, `${formatDate(d.createdAt)}${d.note ? ` · ${d.note}` : ''}`)
          ),
          el('div', { style: { display: 'flex', gap: '6px' } },
            el('button', { type: 'button', class: 'btn btn-primary btn-sm', onClick: () => {
              state.ticket = d.items.map((i) => ({ ...i }));
              state.saleNote = d.note || '';
              state.discountType = d.discountType || 'amount';
              state.discountValue = d.discountValue || '';
              state.drafts = state.drafts.filter((x) => x.id !== d.id);
              state.posPane = 'ticket';
              persist.drafts(); persist.ticket();
              if (handle) handle.close();
              if (posRefs.layout) posRefs.layout.dataset.pane = 'ticket';
              populatePosGrid(false);
              renderTicketPane();
              renderTopStrip();
              syncMobileTabButtons();
              renderFab(false);
              S.showToast(`Borrador ${d.id} cargado en el ticket.`, 'success');
            } }, 'Recuperar'),
            el('button', { type: 'button', class: 'btn btn-danger btn-icon', 'aria-label': 'Borrar borrador', onClick: () => {
              state.drafts = state.drafts.filter((x) => x.id !== d.id);
              persist.drafts();
              renderTopStrip();
              renderList();
            } }, ICONS.trash(15))
          )
        ));
      });
    };
    renderList();
    handle = S.openModal({
      title: `Borradores guardados (${state.drafts.length})`,
      content: wrap,
      footer: [el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => handle && handle.close() }, 'Cerrar')]
    });
  }

  let stripHost = null;
  function renderTopStrip() {
    if (!stripHost) return;
    clear(stripHost);
    const lowCount = getLowStockProducts().length;
    stripHost.appendChild(el('div', { class: 'pos-strip' },
      el('div', { class: 'pos-store-meta' },
        el('h1', { class: 'pos-store-name' }, state.settings.storeName),
        el('div', { class: 'pos-store-sub' }, `${state.settings.tagline}${state.settings.taxEnabled ? ` · Impuesto ${state.settings.taxRate}% activo` : ''}`)
      ),
      el('div', { class: 'pos-strip-actions' },
        lowCount > 0
          ? el('button', {
              type: 'button', class: 'badge badge-warning', style: { border: '0', cursor: 'pointer', minHeight: '32px' },
              onClick: () => { state.invFilter = 'Stock bajo'; state.adminTab = 'inventory'; switchRole(); }
            }, ICONS.alert(14), `${lowCount} stock bajo`)
          : null,
        state.drafts.length > 0
          ? el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: openDraftsModal }, POS_ICONS.save(15), `Borradores (${state.drafts.length})`)
          : null
      )
    ));
  }

  function populatePosGrid(reanimate = false) {
    if (!posRefs.grid) return;
    clear(posRefs.grid);
    if (reanimate) void posRefs.grid.offsetWidth;

    const q = state.posSearch.trim().toLowerCase();
    const filtered = state.products.filter((p) =>
      (state.posCategory === 'Todos' || p.category === state.posCategory) &&
      (!q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))
    );

    if (!filtered.length) {
      posRefs.grid.appendChild(el('div', { class: 'card empty-state anim-fade-up', style: { gridColumn: '1 / -1' } },
        ICONS.search(34),
        el('strong', {}, 'No encontramos ese producto o SKU'),
        el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: resetPosFilters }, 'Ver todo el catálogo')
      ));
      return;
    }

    filtered.forEach((p, idx) => {
      const stock = intNonNeg(p.stock);
      const isOut = stock === 0;
      const isLow = !isOut && stock <= intNonNeg(p.minStock);
      const inCart = state.ticket.find((l) => l.productId === p.id)?.qty || 0;
      const cls = `pos-item-card${reanimate ? ' anim-fade-up' : ''}${inCart > 0 ? ' is-in-cart' : ''}${isLow ? ' is-low' : ''}${isOut ? ' is-out' : ''}`;

      posRefs.grid.appendChild(el('button', {
        type: 'button', class: cls, disabled: isOut,
        style: reanimate ? { '--i': idx } : undefined,
        onClick: () => addProductToTicket(p.id)
      },
        el('div', { style: { display: 'flex', flexDirection: 'column', gap: '5px' } },
          el('div', { class: 'pos-item-top' },
            el('span', { class: 'pos-sku' }, p.sku),
            inCart > 0
              ? el('span', { class: 'pos-item-qty-pill' }, `${inCart}`)
              : (isOut ? el('span', { class: 'badge badge-danger' }, 'Agotado') : (isLow ? el('span', { class: 'badge badge-warning' }, 'Bajo') : null))
          ),
          el('span', { class: 'pos-item-cat' }, p.category),
          el('div', { class: 'pos-item-name' }, p.name)
        ),
        el('div', { class: 'pos-item-bottom' },
          el('span', { class: 'pos-item-price' }, money(p.price)),
          el('span', { class: `pos-item-stock ${isOut ? 'is-out' : (isLow ? 'is-low' : 'is-ok')}` },
            isOut ? '0 und.' : `Disp: ${stock}`
          )
        )
      ));
    });
  }

  function resetPosFilters() {
    state.posSearch = '';
    state.posCategory = 'Todos';
    if (posRefs.searchInput) posRefs.searchInput.value = '';
    posRefs.catBtns.forEach((b, i) => {
      const active = posRefs.categories[i] === 'Todos';
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    populatePosGrid(true);
  }

  function renderTicketPane() {
    const pane = posRefs.ticketPane;
    if (!pane) return;
    clear(pane);

    const count = getTicketCount();
    const hasItems = state.ticket.length > 0;

    const head = el('div', { class: 'ticket-head' },
      el('div', { class: 'ticket-title-row' },
        POS_ICONS.receipt(18),
        el('strong', {}, count > 0 ? `Ticket (${count})` : 'Ticket actual')
      ),
      el('div', { class: 'ticket-head-actions' },
        hasItems ? el('button', { type: 'button', class: 'btn btn-ghost btn-sm', title: 'Guardar en borrador', onClick: saveCurrentDraft }, POS_ICONS.save(15), 'Guardar') : null,
        hasItems ? el('button', {
          type: 'button', class: 'btn btn-ghost btn-sm', style: { color: 'var(--danger)' },
          title: 'Vaciar ticket / Nueva venta',
          onClick: async () => {
            if (!await S.confirmDialog({ title: '¿Nueva venta?', message: 'Se limpiarán los productos del ticket actual.', confirmText: 'Limpiar', danger: true })) return;
            state.ticket = [];
            resetCheckoutInputs();
            persist.ticket();
            populatePosGrid(false);
            renderTicketPane();
            syncMobileTabButtons();
            renderFab(false);
          }
        }, ICONS.trash(15), 'Vaciar') : null
      )
    );

    if (!hasItems) {
      pane.appendChild(el('div', { class: 'card ticket-card' },
        head,
        el('div', { class: 'empty-state' },
          ICONS.cart(40),
          el('strong', {}, 'Ticket vacío'),
          el('span', { style: { fontSize: '0.84rem' } }, 'Toca productos del catálogo para agregarlos en 1 clic.')
        ),
        state.drafts.length > 0
          ? el('div', { style: { padding: '0 14px 14px', display: 'flex', justifyContent: 'center' } },
              el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: openDraftsModal }, POS_ICONS.save(15), `Recuperar borrador (${state.drafts.length})`)
            )
          : null
      ));
      return;
    }

    const linesEl = el('div', { class: 'ticket-lines' },
      ...state.ticket.map((line) => {
        const p = getProductById(line.productId);
        const stock = p ? intNonNeg(p.stock) : 0;
        const unit = p ? clampNonNeg(p.price) : clampNonNeg(line.unitPrice);
        const check = isLineOverStock(line);
        return el('div', { class: `ticket-line ${check.blocked ? 'is-invalid-stock' : ''}` },
          el('div', { class: 'ticket-line-top' },
            el('div', { style: { minWidth: '0', flex: '1' } },
              el('div', { class: 'ticket-line-name' }, line.name),
              el('div', { class: 'ticket-line-unit' }, `${line.sku} · ${money(unit)} c/u · Stock: ${stock}`),
              check.blocked ? el('span', { class: 'badge badge-danger', style: { marginTop: '4px' } }, check.reason) : null
            ),
            el('span', { class: 'ticket-line-total' }, money(round2(unit * line.qty)))
          ),
          el('div', { class: 'ticket-line-ctrl' },
            el('div', { class: 'stepper' },
              el('button', { type: 'button', class: 'btn btn-ghost btn-icon', 'aria-label': 'Restar uno', onClick: () => updateTicketLineQty(line.productId, -1) }, ICONS.minus(15)),
              el('span', { class: 'stepper-val' }, String(line.qty)),
              el('button', { type: 'button', class: 'btn btn-ghost btn-icon', 'aria-label': 'Sumar uno', onClick: () => updateTicketLineQty(line.productId, 1) }, ICONS.plus(15))
            ),
            el('button', {
              type: 'button', class: 'btn btn-ghost btn-sm', style: { color: 'var(--danger)' },
              onClick: () => {
                state.ticket = state.ticket.filter((l) => l.productId !== line.productId);
                persist.ticket();
                populatePosGrid(false);
                renderTicketPane();
                syncMobileTabButtons();
                renderFab(false);
              }
            }, ICONS.trash(14), 'Quitar')
          )
        );
      })
    );

    const totalsBox = el('div', { class: 'totals-box' });
    const payFeedbackBox = el('div', {});
    const chargeBtn = el('button', { type: 'button', class: 'btn btn-charge', style: { width: '100%' } });
    const discInput = el('input', {
      type: 'number', inputMode: 'decimal', class: 'input', min: '0',
      step: state.discountType === 'percent' ? '1' : '0.25',
      placeholder: state.discountType === 'percent' ? 'Ej: 10 (%)' : 'Ej: 1.50',
      value: state.discountValue, 'aria-label': 'Valor de descuento',
      style: { minHeight: '42px' },
      onInput: (e) => { state.discountValue = e.target.value; refreshLiveMath(); }
    });
    let cashInEl = null;
    let mixCashEl = null;
    let mixElecEl = null;
    let quickBillsEl = null;

    function refreshLiveMath() {
      const t = computeTotals();
      const pay = computePaymentStatus(t.total);
      const anyBlocked = state.ticket.some((l) => isLineOverStock(l).blocked);

      clear(totalsBox);
      totalsBox.append(
        el('div', { class: 'totals-row' }, el('span', {}, 'Subtotal'), el('span', {}, money(t.subtotal))),
        t.discountAmount > 0
          ? el('div', { class: 'totals-row is-disc' },
              el('span', {}, state.discountType === 'percent' ? `Descuento (${Math.min(100, clampNonNeg(state.discountValue))}%)` : 'Descuento'),
              el('span', {}, `-${money(t.discountAmount)}`)
            )
          : null,
        state.applyTax
          ? el('div', { class: 'totals-row' }, el('span', {}, `Impuesto (${t.taxRate}%)`), el('span', {}, money(t.taxAmount)))
          : null,
        el('div', { class: 'totals-row is-grand' }, el('span', {}, 'Total'), el('span', {}, money(t.total)))
      );

      if (quickBillsEl && state.paymentMethod === 'Efectivo') {
        clear(quickBillsEl);
        const bills = [t.total];
        [5, 10, 20, 50, 100].forEach((b) => { if (b > t.total && bills.length < 4) bills.push(b); });
        bills.forEach((b, i) => {
          quickBillsEl.appendChild(el('button', {
            type: 'button', class: 'bill-chip',
            onClick: () => {
              state.cashInput = b.toFixed(2);
              if (cashInEl) { cashInEl.value = state.cashInput; S.clearFieldError(cashInEl); }
              refreshLiveMath();
            }
          }, i === 0 ? `Exacto ${money(b)}` : money(b)));
        });
      }

      clear(payFeedbackBox);
      if (state.paymentMethod === 'Efectivo') {
        if (!pay.empty) {
          if (pay.ok) {
            payFeedbackBox.appendChild(el('div', { class: `pay-feedback ${pay.change > 0 ? 'is-change' : 'is-exact'}` },
              el('span', {}, pay.change > 0 ? 'Vuelto a entregar' : 'Pago exacto'),
              el('span', {}, money(pay.change))
            ));
          } else {
            payFeedbackBox.appendChild(el('div', { class: 'pay-feedback is-due' },
              el('span', {}, 'Falta por cubrir'),
              el('span', {}, money(pay.diff))
            ));
          }
        }
      } else if (state.paymentMethod === 'Mixto') {
        if (pay.elecExceeds) {
          payFeedbackBox.appendChild(el('div', { class: 'pay-feedback is-due' },
            el('span', {}, 'El monto electrónico supera el total'),
            el('span', {}, money(t.total))
          ));
        } else if (!pay.empty) {
          if (pay.ok) {
            payFeedbackBox.appendChild(el('div', { class: `pay-feedback ${pay.change > 0 ? 'is-change' : 'is-exact'}` },
              el('span', {}, pay.change > 0 ? 'Cubierto · Vuelto efectivo' : 'Pago mixto cuadrado'),
              el('span', {}, pay.change > 0 ? money(pay.change) : money(t.total))
            ));
          } else {
            payFeedbackBox.appendChild(el('div', { class: 'pay-feedback is-due' },
              el('span', {}, 'Falta completar'),
              el('span', {}, money(pay.diff))
            ));
          }
        }
      }

      clear(chargeBtn);
      chargeBtn.disabled = anyBlocked;
      chargeBtn.append(ICONS.check(18), anyBlocked ? 'Ajusta stock para cobrar' : `Cobrar · ${money(t.total)}`);
      renderFab(false);
    }

    const discAmtBtn = el('button', {
      type: 'button', class: `disc-btn ${state.discountType === 'amount' ? 'is-active' : ''}`,
      onClick: () => {
        state.discountType = 'amount';
        discAmtBtn.classList.add('is-active');
        discPctBtn.classList.remove('is-active');
        discInput.placeholder = 'Ej: 1.50';
        discInput.step = '0.25';
        refreshLiveMath();
      }
    }, state.settings.currency || '$');
    const discPctBtn = el('button', {
      type: 'button', class: `disc-btn ${state.discountType === 'percent' ? 'is-active' : ''}`,
      onClick: () => {
        state.discountType = 'percent';
        discPctBtn.classList.add('is-active');
        discAmtBtn.classList.remove('is-active');
        discInput.placeholder = 'Ej: 10 (%)';
        discInput.step = '1';
        refreshLiveMath();
      }
    }, '%');

    const taxSwitch = el('button', {
      type: 'button', class: 'switch', role: 'switch', 'aria-checked': String(state.applyTax),
      'aria-label': `Aplicar impuesto ${state.settings.taxRate}%`,
      onClick: () => {
        state.applyTax = !state.applyTax;
        taxSwitch.setAttribute('aria-checked', String(state.applyTax));
        refreshLiveMath();
      }
    });

    const payInputsWrap = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '8px' } });
    function buildPayInputs() {
      clear(payInputsWrap);
      cashInEl = null; mixCashEl = null; mixElecEl = null; quickBillsEl = null;

      if (state.paymentMethod === 'Efectivo') {
        cashInEl = el('input', {
          id: 'pos-cash-in', type: 'number', inputMode: 'decimal', class: 'input', min: '0', step: '0.25',
          placeholder: 'Ej: 20.00', value: state.cashInput,
          onInput: (e) => { state.cashInput = e.target.value; S.clearFieldError(cashInEl); refreshLiveMath(); }
        });
        quickBillsEl = el('div', { class: 'quick-bills' });
        payInputsWrap.append(
          el('div', { class: 'field' },
            el('label', { for: 'pos-cash-in' }, `Monto recibido (${state.settings.currency || '$'}) *`),
            cashInEl,
            quickBillsEl
          )
        );
      } else if (state.paymentMethod === 'Mixto') {
        mixCashEl = el('input', {
          id: 'pos-mix-cash', type: 'number', inputMode: 'decimal', class: 'input', min: '0', step: '0.25',
          placeholder: '0.00', value: state.mixCashInput,
          onInput: (e) => { state.mixCashInput = e.target.value; S.clearFieldError(mixCashEl); refreshLiveMath(); }
        });
        mixElecEl = el('input', {
          id: 'pos-mix-elec', type: 'number', inputMode: 'decimal', class: 'input', min: '0', step: '0.25',
          placeholder: '0.00', value: state.mixElecInput,
          onInput: (e) => { state.mixElecInput = e.target.value; S.clearFieldError(mixElecEl); refreshLiveMath(); }
        });
        const secSel = el('select', {
          class: 'select', value: state.mixElecMethod,
          onChange: (e) => { state.mixElecMethod = e.target.value; }
        },
          el('option', { value: 'Transferencia' }, 'Transferencia'),
          el('option', { value: 'Tarjeta' }, 'Tarjeta')
        );
        const refIn = el('input', {
          class: 'input', maxlength: 40, placeholder: 'Ref. electrónica (opcional)',
          value: state.payRef, onInput: (e) => { state.payRef = e.target.value; }
        });
        payInputsWrap.append(
          el('div', { class: 'two-col' },
            el('div', { class: 'field' }, el('label', { for: 'pos-mix-cash' }, 'Efectivo'), mixCashEl),
            el('div', { class: 'field' }, el('label', { for: 'pos-mix-elec' }, 'Electrónico'), mixElecEl)
          ),
          el('div', { class: 'two-col' },
            el('div', { class: 'field' }, el('label', {}, 'Medio 2'), secSel),
            el('div', { class: 'field' }, el('label', {}, 'Referencia'), refIn)
          )
        );
      } else {
        const refIn = el('input', {
          id: 'pos-pay-ref', class: 'input', maxlength: 40,
          placeholder: state.paymentMethod === 'Transferencia' ? 'Ej: últimos 4 dígitos / ref.' : 'Ej: lote / aprobación',
          value: state.payRef, onInput: (e) => { state.payRef = e.target.value; }
        });
        payInputsWrap.append(
          el('div', { class: 'field' },
            el('label', { for: 'pos-pay-ref' }, 'Referencia o voucher (opcional)'),
            refIn
          )
        );
      }
    }

    const payBtns = PAY_METHODS.map((pm) => el('button', {
      type: 'button', class: `pay-btn ${state.paymentMethod === pm ? 'is-active' : ''}`,
      onClick: () => {
        state.paymentMethod = pm;
        payBtns.forEach((b, i) => b.classList.toggle('is-active', PAY_METHODS[i] === pm));
        buildPayInputs();
        refreshLiveMath();
      }
    }, pm));

    const noteIn = el('input', {
      class: 'input', maxlength: 100, placeholder: 'Nota corta en ticket (opcional)',
      value: state.saleNote, onInput: (e) => { state.saleNote = e.target.value; }
    });

    const scrollBody = el('div', { class: 'ticket-scroll' },
      linesEl,
      el('div', { class: 'ticket-section' },
        el('div', { class: 'field-label' }, 'Descuento rápido'),
        el('div', { class: 'disc-row' },
          el('div', { class: 'disc-toggle' }, discAmtBtn, discPctBtn),
          discInput
        ),
        el('div', { class: 'tax-row' },
          el('span', {}, `Aplicar impuesto (${clampNonNeg(state.settings.taxRate)}%)`),
          el('div', { class: 'switch-wrap' }, taxSwitch)
        )
      ),
      el('div', { class: 'ticket-section' },
        el('div', { class: 'field-label' }, 'Método de pago'),
        el('div', { class: 'pay-methods' }, ...payBtns),
        payInputsWrap,
        payFeedbackBox,
        noteIn
      )
    );

    chargeBtn.addEventListener('click', () => {
      S.clearFormErrors(scrollBody);
      if (!state.ticket.length) return;

      const blocked = state.ticket.find((l) => isLineOverStock(l).blocked);
      if (blocked) {
        renderTicketPane();
        S.showToast(`Revisa stock de "${blocked.name}" antes de cobrar.`, 'warning', 3500);
        return;
      }

      const totals = computeTotals();
      const pay = computePaymentStatus(totals.total);
      if (!pay.ok) {
        if (state.paymentMethod === 'Efectivo' && cashInEl) {
          S.setFieldError(cashInEl, pay.empty ? 'Ingresa el monto recibido o pulsa "Exacto".' : `Falta ${money(pay.diff)} para cubrir el total.`);
          cashInEl.focus();
        } else if (state.paymentMethod === 'Mixto' && mixCashEl) {
          const target = pay.elecExceeds && mixElecEl ? mixElecEl : mixCashEl;
          S.setFieldError(target, pay.elecExceeds ? `El monto electrónico no puede exceder ${money(totals.total)}.` : `Falta ${money(pay.diff)} para cuadrar el pago mixto.`);
          target.focus();
        }
        return;
      }

      state.seq += 1;
      const folio = `TK-${state.seq}`;
      const soldItems = state.ticket.map((line) => {
        const prod = getProductById(line.productId);
        const qty = intNonNeg(line.qty);
        prod.stock = Math.max(0, intNonNeg(prod.stock) - qty);
        pushMovement({ product: prod, type: 'out', qty, reason: `Venta ${folio}` });
        return {
          productId: prod.id, sku: prod.sku, name: prod.name,
          qty, unitPrice: clampNonNeg(prod.price), unitCost: clampNonNeg(prod.cost)
        };
      });

      const savedDiscValue = totals.discountAmount > 0
        ? (state.discountType === 'percent' ? Math.min(100, round2(clampNonNeg(state.discountValue))) : totals.discountAmount)
        : 0;

      const sale = {
        id: folio,
        createdAt: new Date().toISOString(),
        items: soldItems,
        subtotal: totals.subtotal,
        discountType: state.discountType,
        discountValue: savedDiscValue,
        discountAmount: totals.discountAmount,
        taxEnabled: state.applyTax,
        taxRate: totals.taxRate,
        taxAmount: totals.taxAmount,
        total: totals.total,
        totalCost: totals.totalCost,
        paymentMethod: state.paymentMethod,
        paymentDetails: {
          cash: pay.cash,
          electronic: pay.electronic,
          electronicMethod: state.paymentMethod === 'Mixto' ? state.mixElecMethod : (state.paymentMethod === 'Efectivo' ? '' : state.paymentMethod)
        },
        cashReceived: pay.received,
        change: pay.change,
        ref: state.payRef.trim(),
        note: state.saleNote.trim()
      };

      state.sales.unshift(sale);
      state.ticket = [];
      state.guide.completedSale = true;
      resetCheckoutInputs();
      state.posPane = 'catalog';
      persist.seq();
      persist.products();
      persist.sales();
      persist.movements();
      persist.ticket();
      persist.guide();

      renderAll(false, false);
      S.showToast(`Venta ${sale.id} registrada por ${money(sale.total)}.`, 'success', 3400);
      openReceiptModal(sale, true);
    });

    buildPayInputs();
    refreshLiveMath();

    pane.appendChild(el('div', { class: 'card ticket-card' },
      head,
      scrollBody,
      el('div', { class: 'ticket-foot' },
        totalsBox,
        el('div', { class: 'ticket-foot-btns' },
          chargeBtn,
          el('button', { type: 'button', class: 'btn btn-secondary btn-icon', title: 'Guardar borrador', 'aria-label': 'Guardar borrador', onClick: saveCurrentDraft }, POS_ICONS.save(17))
        )
      )
    ));
  }

  function renderCashierView(animate = true) {
    const wrap = el('div', { class: animate ? 'view-enter' : '' });
    const guideEl = renderGuideCard();
    if (guideEl) wrap.appendChild(guideEl);

    stripHost = el('div', {});
    renderTopStrip();
    wrap.appendChild(stripHost);

    const categories = ['Todos', ...Array.from(new Set(state.products.map((p) => p.category)))];
    if (!categories.includes(state.posCategory)) state.posCategory = 'Todos';

    const mobileCatalogBtn = el('button', {
      type: 'button', role: 'tab', 'aria-selected': String(state.posPane === 'catalog'),
      class: `seg-btn ${state.posPane === 'catalog' ? 'is-active' : ''}`,
      onClick: () => {
        state.posPane = 'catalog';
        layout.dataset.pane = 'catalog';
        syncMobileTabButtons();
        renderFab(false);
      }
    }, ICONS.box(16), 'Catálogo');
    const mobileTicketBtn = el('button', {
      type: 'button', role: 'tab', 'aria-selected': String(state.posPane === 'ticket'),
      class: `seg-btn ${state.posPane === 'ticket' ? 'is-active' : ''}`,
      onClick: () => {
        state.posPane = 'ticket';
        layout.dataset.pane = 'ticket';
        syncMobileTabButtons();
        renderFab(false);
      }
    }, POS_ICONS.receipt(16), `Ticket (${getTicketCount()})`);

    wrap.appendChild(el('div', { class: 'pos-mobile-tabs' },
      el('div', { class: 'segmented', role: 'tablist', 'aria-label': 'Vista de caja' }, mobileCatalogBtn, mobileTicketBtn)
    ));

    const searchInput = el('input', {
      type: 'search', class: 'input', 'aria-label': 'Buscar por nombre o SKU',
      placeholder: 'Buscar por nombre o SKU (ej: arroz, BEB-101...)',
      value: state.posSearch,
      onInput: S.debounce(() => {
        if (!searchInput.isConnected) return;
        const q = searchInput.value;
        if (q === state.posSearch) return;
        state.posSearch = q;
        populatePosGrid(true);
      }, 130)
    });

    const catRow = el('div', { class: 'cat-scroll', role: 'tablist', 'aria-label': 'Filtrar por categoría' });
    const catBtns = categories.map((cat) => el('button', {
      type: 'button', role: 'tab', 'aria-selected': String(state.posCategory === cat),
      class: `cat-chip ${state.posCategory === cat ? 'is-active' : ''}`,
      onClick: () => {
        if (state.posCategory === cat) return;
        state.posCategory = cat;
        catBtns.forEach((b, i) => {
          const active = categories[i] === cat;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        populatePosGrid(true);
      }
    }, cat));
    catRow.append(...catBtns);

    const grid = el('div', { class: 'pos-grid' });
    const ticketPane = el('aside', { class: 'pos-ticket-pane', 'aria-label': 'Ticket de venta' });
    const layout = el('div', { id: 'pos-layout', class: 'pos-layout', dataset: { pane: state.posPane } },
      el('section', { class: 'pos-catalog-pane', 'aria-label': 'Productos' },
        el('div', { class: 'pos-tools' },
          el('div', { class: 'search-box' }, el('span', { class: 'search-icon' }, ICONS.search(18)), searchInput),
          catRow
        ),
        grid
      ),
      ticketPane
    );

    posRefs = { layout, grid, ticketPane, mobileCatalogBtn, mobileTicketBtn, searchInput, catBtns, categories };
    populatePosGrid(false);
    renderTicketPane();
    wrap.appendChild(layout);
    appRoot.appendChild(wrap);
    renderFab(false);
  }

  // vista admin
  function openProductFormModal(existing = null) {
    const isEdit = Boolean(existing);
    let handle = null;
    const cats = Array.from(new Set(state.products.map((p) => p.category)));

    const skuIn = el('input', { class: 'input', maxlength: 24, value: existing?.sku || '', placeholder: 'Ej: BEB-115' });
    const nameIn = el('input', { class: 'input', maxlength: 80, value: existing?.name || '', placeholder: 'Ej: Jugo de Naranja 1 L' });
    const catIn = el('input', { class: 'input', maxlength: 40, list: 'sp-cat-list', value: existing?.category || cats[0] || '', placeholder: 'Ej: Bebidas' });
    const datalist = el('datalist', { id: 'sp-cat-list' }, ...cats.map((c) => el('option', { value: c })));
    const costIn = el('input', { class: 'input', type: 'number', inputMode: 'decimal', min: '0', step: '0.01', placeholder: '0.00', value: existing ? String(existing.cost) : '' });
    const priceIn = el('input', { class: 'input', type: 'number', inputMode: 'decimal', min: '0', step: '0.01', placeholder: '0.00', value: existing ? String(existing.price) : '' });
    const stockIn = el('input', { class: 'input', type: 'number', inputMode: 'numeric', min: '0', step: '1', placeholder: '0', value: existing ? String(intNonNeg(existing.stock)) : '10' });
    const minIn = el('input', { class: 'input', type: 'number', inputMode: 'numeric', min: '0', step: '1', placeholder: '5', value: existing ? String(intNonNeg(existing.minStock)) : '5' });

    const marginHint = el('span', { class: 'field-hint' });
    const updateMargin = () => {
      const c = parseFloat(costIn.value);
      const p = parseFloat(priceIn.value);
      if (Number.isFinite(c) && Number.isFinite(p) && p >= 0 && c >= 0) {
        const profit = round2(p - c);
        const pct = p > 0 ? Math.round((profit / p) * 100) : 0;
        marginHint.textContent = profit >= 0
          ? `Ganancia por unidad: ${money(profit)} (margen ${pct}%)`
          : `Atención: vendes por debajo del costo (${money(profit)}).`;
      } else {
        marginHint.textContent = 'Se usa para calcular tu ganancia bruta estimada.';
      }
    };
    updateMargin();

    [skuIn, nameIn, catIn, costIn, priceIn, stockIn, minIn].forEach((inp) => inp.addEventListener('input', () => {
      S.clearFieldError(inp);
      if (inp === costIn || inp === priceIn) updateMargin();
    }));

    const content = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } },
      el('div', { class: 'two-col' },
        el('div', { class: 'field' }, el('label', {}, 'SKU / Código *'), skuIn),
        el('div', { class: 'field' }, el('label', {}, 'Categoría *'), catIn, datalist)
      ),
      el('div', { class: 'field' }, el('label', {}, 'Nombre del producto *'), nameIn),
      el('div', { class: 'two-col' },
        el('div', { class: 'field' }, el('label', {}, `Costo unitario (${state.settings.currency || '$'}) *`), costIn),
        el('div', { class: 'field' }, el('label', {}, `Precio venta (${state.settings.currency || '$'}) *`), priceIn)
      ),
      marginHint,
      el('div', { class: 'two-col' },
        el('div', { class: 'field' }, el('label', {}, isEdit ? 'Stock actual (solo lectura: usa Ajustar)' : 'Stock inicial *'), isEdit ? Object.assign(stockIn, { readOnly: true, disabled: true }) : stockIn),
        el('div', { class: 'field' }, el('label', {}, 'Stock mínimo (alerta) *'), minIn)
      )
    );

    const saveBtn = el('button', {
      type: 'button', class: 'btn btn-primary',
      onClick: () => {
        S.clearFormErrors(content);
        const sku = skuIn.value.trim().toUpperCase();
        const name = nameIn.value.trim();
        const cat = catIn.value.trim();
        const cost = parseFloat(costIn.value);
        const price = parseFloat(priceIn.value);
        const stock = isEdit ? intNonNeg(existing.stock) : Number(stockIn.value);
        const minStock = Number(minIn.value);

        if (!sku) { S.setFieldError(skuIn, 'Escribe un código SKU (ej: BEB-115).'); skuIn.focus(); return; }
        const dup = state.products.find((p) => p.sku.toUpperCase() === sku && (!isEdit || p.id !== existing.id));
        if (dup) { S.setFieldError(skuIn, `El SKU "${sku}" ya está usado por "${dup.name}".`); skuIn.focus(); return; }
        if (!name) { S.setFieldError(nameIn, 'Escribe el nombre del producto.'); nameIn.focus(); return; }
        if (!cat) { S.setFieldError(catIn, 'Indica una categoría.'); catIn.focus(); return; }
        if (!Number.isFinite(cost) || cost < 0) { S.setFieldError(costIn, 'Ingresa un costo válido (0 o mayor).'); costIn.focus(); return; }
        if (!Number.isFinite(price) || price < 0) { S.setFieldError(priceIn, 'Ingresa un precio válido (0 o mayor).'); priceIn.focus(); return; }
        if (!isEdit && (!Number.isFinite(stock) || stock < 0 || !Number.isInteger(stock))) { S.setFieldError(stockIn, 'Usa un entero 0 o mayor.'); stockIn.focus(); return; }
        if (!Number.isFinite(minStock) || minStock < 0 || !Number.isInteger(minStock)) { S.setFieldError(minIn, 'Usa un entero 0 o mayor.'); minIn.focus(); return; }

        if (isEdit) {
          existing.sku = sku;
          existing.name = name;
          existing.category = cat;
          existing.cost = round2(cost);
          existing.price = round2(price);
          existing.minStock = minStock;
          persist.products();
          if (handle) handle.close();
          renderAll(false, true);
          S.showToast('Producto actualizado.', 'success');
        } else {
          const newProd = {
            id: `p-${Date.now()}`, sku, name, category: cat,
            cost: round2(cost), price: round2(price),
            stock: intNonNeg(stock), minStock: intNonNeg(minStock)
          };
          state.products.unshift(newProd);
          if (newProd.stock > 0) {
            pushMovement({ product: newProd, type: 'in', qty: newProd.stock, reason: 'Inventario inicial' });
            persist.movements();
          }
          persist.products();
          if (handle) handle.close();
          renderAll(false, true);
          S.showToast(`Producto "${name}" creado.`, 'success');
        }
      }
    }, isEdit ? 'Guardar cambios' : 'Crear producto');

    handle = S.openModal({
      title: isEdit ? `Editar ${existing.sku}` : 'Nuevo producto',
      content,
      footer: [el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => handle && handle.close() }, 'Cancelar'), saveBtn]
    });
  }

  function openStockAdjustModal(product) {
    let handle = null;
    let type = 'in';
    const currentStock = intNonNeg(product.stock);
    const qtyIn = el('input', { type: 'number', inputMode: 'numeric', class: 'input', min: '1', step: '1', placeholder: 'Ej: 10', value: '5' });
    const reasonIn = el('input', { class: 'input', maxlength: 80, placeholder: 'Ej: Reposición proveedor / Merma' });
    const previewEl = el('div', { class: 'pay-feedback is-exact' });

    const refreshPreview = () => {
      const q = intNonNeg(qtyIn.value);
      const next = type === 'in' ? currentStock + q : currentStock - q;
      clear(previewEl);
      previewEl.className = `pay-feedback ${next < 0 ? 'is-due' : (type === 'in' ? 'is-change' : 'is-exact')}`;
      previewEl.append(
        el('span', {}, `Stock resultante (${currentStock} ${type === 'in' ? '+' : '−'} ${q})`),
        el('span', {}, next < 0 ? 'Inválido (< 0)' : `${next} und.`)
      );
    };

    const inBtn = el('button', {
      type: 'button', class: 'seg-btn is-active',
      onClick: () => { type = 'in'; inBtn.classList.add('is-active'); outBtn.classList.remove('is-active'); S.clearFieldError(qtyIn); refreshPreview(); }
    }, ICONS.plus(15), 'Entrada (+ Stock)');
    const outBtn = el('button', {
      type: 'button', class: 'seg-btn',
      onClick: () => { type = 'out'; outBtn.classList.add('is-active'); inBtn.classList.remove('is-active'); S.clearFieldError(qtyIn); refreshPreview(); }
    }, ICONS.minus(15), 'Salida (− Stock)');

    qtyIn.addEventListener('input', () => { S.clearFieldError(qtyIn); refreshPreview(); });
    refreshPreview();

    const content = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } },
      el('div', { style: { fontSize: '0.9rem' } },
        el('strong', {}, product.name),
        el('div', { class: 'field-hint' }, `${product.sku} · Stock actual: ${currentStock} und. · Mínimo: ${intNonNeg(product.minStock)} und.`)
      ),
      el('div', { class: 'segmented', style: { alignSelf: 'flex-start' } }, inBtn, outBtn),
      el('div', { class: 'field' }, el('label', {}, 'Cantidad de unidades *'), qtyIn),
      el('div', { class: 'field' }, el('label', {}, 'Motivo corto'), reasonIn),
      previewEl
    );

    const saveBtn = el('button', {
      type: 'button', class: 'btn btn-primary',
      onClick: () => {
        S.clearFieldError(qtyIn);
        const raw = Number(qtyIn.value);
        if (!Number.isFinite(raw) || !Number.isInteger(raw) || raw <= 0) {
          S.setFieldError(qtyIn, 'Ingresa una cantidad entera mayor que 0.');
          qtyIn.focus();
          return;
        }
        if (type === 'out' && raw > currentStock) {
          S.setFieldError(qtyIn, `No puedes sacar más de ${currentStock} unidades disponibles.`);
          qtyIn.focus();
          return;
        }
        product.stock = type === 'in' ? currentStock + raw : currentStock - raw;
        pushMovement({
          product, type, qty: raw,
          reason: reasonIn.value.trim() || (type === 'in' ? 'Reposición manual' : 'Ajuste de salida')
        });
        persist.products();
        persist.movements();
        if (handle) handle.close();
        renderAll(false, true);
        S.showToast(`Stock de ${product.sku} actualizado a ${product.stock} und.`, 'success');
      }
    }, ICONS.check(16), 'Aplicar ajuste');

    handle = S.openModal({
      title: 'Ajustar inventario',
      content,
      footer: [el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => handle && handle.close() }, 'Cancelar'), saveBtn]
    });
  }

  function renderAdminInventoryTab(container) {
    const lowCount = getLowStockProducts().length;
    const outCount = state.products.filter((p) => intNonNeg(p.stock) === 0).length;
    const filters = ['Todos', `Stock bajo (${lowCount})`, `Agotados (${outCount})`, ...Array.from(new Set(state.products.map((p) => p.category)))];
    const normalizeFilter = (f) => {
      if (f.startsWith('Stock bajo')) return 'Stock bajo';
      if (f.startsWith('Agotados')) return 'Agotados';
      return f;
    };

    const listWrap = el('div', { class: 'admin-list' });
    const populate = () => {
      clear(listWrap);
      const q = state.invSearch.trim().toLowerCase();
      const filtered = state.products.filter((p) => {
        const s = intNonNeg(p.stock);
        const m = intNonNeg(p.minStock);
        const matchFilter = state.invFilter === 'Todos'
          || (state.invFilter === 'Stock bajo' && s <= m)
          || (state.invFilter === 'Agotados' && s === 0)
          || p.category === state.invFilter;
        const matchQ = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
        return matchFilter && matchQ;
      });

      if (!filtered.length) {
        listWrap.appendChild(el('div', { class: 'card empty-state' }, ICONS.box(34), el('strong', {}, 'No hay productos en este filtro')));
        return;
      }

      filtered.forEach((p, idx) => {
        const stock = intNonNeg(p.stock);
        const min = intNonNeg(p.minStock);
        const margin = p.price > 0 ? Math.round(((p.price - p.cost) / p.price) * 100) : 0;
        const statusBadge = stock === 0
          ? el('span', { class: 'badge badge-danger' }, 'Agotado')
          : (stock <= min ? el('span', { class: 'badge badge-warning' }, 'Stock bajo') : el('span', { class: 'badge badge-success' }, 'OK'));

        listWrap.appendChild(el('div', { class: 'card inv-row anim-fade-up', style: { '--i': idx } },
          el('div', { class: 'inv-info' },
            el('div', { class: 'inv-title-line' },
              el('span', { class: 'pos-sku' }, p.sku),
              el('span', { class: 'inv-name' }, p.name),
              statusBadge
            ),
            el('div', { class: 'inv-meta' },
              el('span', {}, p.category),
              el('span', {}, `Costo: ${money(p.cost)}`),
              el('span', {}, `Venta: ${money(p.price)} (${margin}%)`),
              el('span', { style: { fontWeight: '700', color: stock <= min ? 'var(--warning)' : 'var(--text)' } }, `Stock: ${stock} / mín ${min}`)
            )
          ),
          el('div', { class: 'inv-actions' },
            el('button', {
              type: 'button', class: 'btn btn-secondary btn-sm inv-stock-btn',
              onClick: () => openStockAdjustModal(p)
            }, ICONS.plus(14), 'Ajustar stock'),
            el('button', { type: 'button', class: 'btn btn-secondary btn-icon', 'aria-label': `Editar ${p.name}`, onClick: () => openProductFormModal(p) }, ICONS.edit(16)),
            el('button', {
              type: 'button', class: 'btn btn-danger btn-icon', 'aria-label': `Eliminar ${p.name}`,
              onClick: async () => {
                if (!await S.confirmDialog({ title: 'Eliminar producto', message: `¿Eliminar "${p.name}" (${p.sku}) del inventario?`, confirmText: 'Eliminar', danger: true })) return;
                state.products = state.products.filter((x) => x.id !== p.id);
                state.ticket = state.ticket.filter((l) => l.productId !== p.id);
                persist.products(); persist.ticket();
                renderAll(false, true);
                S.showToast('Producto eliminado.', 'info');
              }
            }, ICONS.trash(16))
          )
        ));
      });
    };

    const searchIn = el('input', {
      type: 'search', class: 'input', placeholder: 'Buscar por SKU, nombre o categoría...',
      value: state.invSearch,
      onInput: S.debounce(() => {
        if (!searchIn.isConnected) return;
        state.invSearch = searchIn.value;
        populate();
      }, 130)
    });

    const chipRow = el('div', { class: 'cat-scroll', style: { marginBottom: '12px' } });
    const chipBtns = filters.map((label) => {
      const key = normalizeFilter(label);
      return el('button', {
        type: 'button', class: `cat-chip ${state.invFilter === key ? 'is-active' : ''}`,
        onClick: () => {
          state.invFilter = key;
          chipBtns.forEach((b, i) => b.classList.toggle('is-active', normalizeFilter(filters[i]) === key));
          populate();
        }
      }, label);
    });
    chipRow.append(...chipBtns);

    container.append(
      el('div', { class: 'section-bar' },
        el('strong', { style: { fontSize: '1.02rem' } }, `Inventario (${state.products.length} productos)`),
        el('button', { type: 'button', class: 'btn btn-primary btn-sm', onClick: () => openProductFormModal(null) }, ICONS.plus(16), 'Nuevo producto')
      ),
      el('p', { class: 'tab-hint' }, 'Pulsa "Ajustar stock" para registrar entradas o salidas con motivo en el kardex.'),
      el('div', { class: 'search-box', style: { marginBottom: '10px' } }, el('span', { class: 'search-icon' }, ICONS.search(18)), searchIn),
      chipRow,
      listWrap
    );
    populate();
  }

  function renderAdminSalesTab(container) {
    const listWrap = el('div', { class: 'admin-list' });
    const getFiltered = () => {
      const q = state.salesSearch.trim().toLowerCase();
      return state.sales.filter((s) => {
        const matchMethod = state.salesMethod === 'Todas' || s.paymentMethod === state.salesMethod;
        const dk = toLocalDateKey(s.createdAt);
        const matchQ = !q || s.id.toLowerCase().includes(q) || dk.includes(q) || (s.note || '').toLowerCase().includes(q) || (s.ref || '').toLowerCase().includes(q);
        return matchMethod && matchQ;
      });
    };

    const populate = () => {
      clear(listWrap);
      const filtered = getFiltered();
      if (!filtered.length) {
        listWrap.appendChild(el('div', { class: 'card empty-state' }, POS_ICONS.receipt(34), el('strong', {}, 'Sin ventas en este filtro')));
        return;
      }
      filtered.forEach((sale, idx) => {
        const gross = round2((Number(sale.subtotal) - Number(sale.discountAmount || 0)) - Number(sale.totalCost || 0));
        listWrap.appendChild(el('article', { class: 'card sale-card anim-fade-up', style: { '--i': idx } },
          el('div', { class: 'sale-head' },
            el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } },
              el('span', { class: 'sale-folio' }, sale.id),
              el('span', { class: 'badge badge-info' }, sale.paymentMethod),
              sale.discountAmount > 0 ? el('span', { class: 'badge badge-success' }, `Desc. -${money(sale.discountAmount)}`) : null,
              sale.taxAmount > 0 ? el('span', { class: 'badge badge-neutral' }, `Imp. ${money(sale.taxAmount)}`) : null
            ),
            el('span', { style: { fontSize: '0.78rem', color: 'var(--text-muted)' } }, formatDate(sale.createdAt))
          ),
          el('div', { class: 'sale-items-line' },
            sale.items.map((i) => `${i.qty}x ${i.name}`).join(' · '),
            sale.ref ? ` · Ref: ${sale.ref}` : '',
            sale.note ? ` · "${sale.note}"` : ''
          ),
          el('div', { class: 'sale-foot' },
            el('div', { style: { display: 'flex', flexDirection: 'column' } },
              el('strong', { style: { fontSize: '1.08rem', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' } }, money(sale.total)),
              el('span', { style: { fontSize: '0.76rem', color: 'var(--success)', fontWeight: '700' } }, `Ganancia est.: ${money(gross)}`)
            ),
            el('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap' } },
              el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: () => openReceiptModal(sale, false) }, ICONS.print(15), 'Ver / Imprimir'),
              el('button', { type: 'button', class: 'btn btn-wa btn-sm', onClick: () => S.openWhatsAppModal({
                title: `Reenviar recibo ${sale.id}`,
                subtitle: 'Mensaje formateado listo para enviar al cliente.',
                message: formatReceiptWhatsApp(sale)
              }) }, ICONS.wa(15), 'WA')
            )
          )
        ));
      });
    };

    const searchIn = el('input', {
      type: 'search', class: 'input', placeholder: 'Buscar por folio (TK-2044), fecha (AAAA-MM-DD) o nota...',
      value: state.salesSearch,
      onInput: S.debounce(() => {
        if (!searchIn.isConnected) return;
        state.salesSearch = searchIn.value;
        populate();
      }, 130)
    });

    const methodRow = el('div', { class: 'cat-scroll', style: { marginBottom: '12px' } });
    const methods = ['Todas', ...PAY_METHODS];
    const mBtns = methods.map((m) => el('button', {
      type: 'button', class: `cat-chip ${state.salesMethod === m ? 'is-active' : ''}`,
      onClick: () => {
        state.salesMethod = m;
        mBtns.forEach((b, i) => b.classList.toggle('is-active', methods[i] === m));
        populate();
      }
    }, m));
    methodRow.append(...mBtns);

    container.append(
      el('div', { class: 'section-bar' },
        el('strong', { style: { fontSize: '1.02rem' } }, `Historial de ventas (${state.sales.length})`),
        el('button', { type: 'button', class: 'btn btn-primary btn-sm', onClick: () => exportSalesCSV(getFiltered()) }, ICONS.download(16), 'Exportar ventas CSV')
      ),
      el('p', { class: 'tab-hint' }, 'Exporta en CSV UTF-8 con separador ";" para abrir directo en Excel sin caracteres raros.'),
      el('div', { class: 'search-box', style: { marginBottom: '10px' } }, el('span', { class: 'search-icon' }, ICONS.search(18)), searchIn),
      methodRow,
      listWrap
    );
    populate();
  }

  function renderAdminCutTab(container) {
    const daySales = state.sales.filter((s) => toLocalDateKey(s.createdAt) === state.cutDate);
    const byMethod = {};
    PAY_METHODS.forEach((m) => { byMethod[m] = { count: 0, total: 0 }; });
    let totalGross = 0;
    let totalDiscounts = 0;
    let totalTaxes = 0;
    let totalCollected = 0;
    let realCash = 0;
    let realElectronic = 0;

    daySales.forEach((s) => {
      const m = byMethod[s.paymentMethod] ? s.paymentMethod : 'Efectivo';
      byMethod[m].count += 1;
      byMethod[m].total = round2(byMethod[m].total + Number(s.total || 0));
      totalCollected = round2(totalCollected + Number(s.total || 0));
      totalDiscounts = round2(totalDiscounts + Number(s.discountAmount || 0));
      totalTaxes = round2(totalTaxes + Number(s.taxAmount || 0));
      totalGross = round2(totalGross + ((Number(s.subtotal || 0) - Number(s.discountAmount || 0)) - Number(s.totalCost || 0)));

      if (s.paymentMethod === 'Mixto' && s.paymentDetails) {
        realCash = round2(realCash + Number(s.paymentDetails.cash || 0));
        realElectronic = round2(realElectronic + Number(s.paymentDetails.electronic || 0));
      } else if (s.paymentMethod === 'Efectivo') {
        realCash = round2(realCash + Number(s.total || 0));
      } else {
        realElectronic = round2(realElectronic + Number(s.total || 0));
      }
    });

    const cutSummaryText = [
      `*Corte de Caja · ${state.settings.storeName}*`,
      `Fecha: ${state.cutDate}`,
      `Tickets emitidos: ${daySales.length}`,
      '', '*Por método de pago:*',
      ...PAY_METHODS.map((m) => `• ${m} (${byMethod[m].count}): ${money(byMethod[m].total)}`),
      '', '*Arqueo real:*',
      `Efectivo en caja: *${money(realCash)}*`,
      `Medios electrónicos: *${money(realElectronic)}*`,
      '', `*Total recaudado: ${money(totalCollected)}*`,
      `Ganancia bruta est.: ${money(totalGross)}`
    ].join('\n');

    const printableReport = el('div', { class: 'print-report' },
      el('h2', {}, `Corte de Caja — ${state.settings.storeName}`),
      el('div', {}, `Fecha: ${state.cutDate} · Tickets: ${daySales.length}`),
      el('hr', {}),
      el('h3', {}, 'Desglose por método de pago'),
      ...PAY_METHODS.map((m) => el('div', { class: 'cut-row' }, el('span', {}, `${m} (${byMethod[m].count})`), el('strong', {}, money(byMethod[m].total)))),
      el('hr', {}),
      el('h3', {}, 'Arqueo de caja'),
      el('div', { class: 'cut-row' }, el('span', {}, 'Efectivo físico estimado'), el('strong', {}, money(realCash))),
      el('div', { class: 'cut-row' }, el('span', {}, 'Transferencia + Tarjeta'), el('strong', {}, money(realElectronic))),
      el('div', { class: 'cut-row' }, el('span', {}, 'Descuentos aplicados'), el('span', {}, money(totalDiscounts))),
      el('div', { class: 'cut-row' }, el('span', {}, 'Impuestos recaudados'), el('span', {}, money(totalTaxes))),
      el('hr', {}),
      el('div', { class: 'cut-row is-total' }, el('span', {}, 'TOTAL RECAUDADO'), el('span', {}, money(totalCollected))),
      el('div', { class: 'cut-row' }, el('span', {}, 'Ganancia bruta estimada (sin imp.)'), el('strong', {}, money(totalGross)))
    );

    const dateIn = el('input', {
      type: 'date', class: 'input', value: state.cutDate, 'aria-label': 'Fecha del corte',
      onChange: (e) => { if (e.target.value) { state.cutDate = e.target.value; renderAll(false, true); } }
    });

    container.append(
      el('div', { class: 'section-bar' },
        el('strong', { style: { fontSize: '1.02rem' } }, `Corte / Cierre de caja · ${S.formatShortDate(state.cutDate)}`),
        el('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap' } },
          el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: () => S.printNode(printableReport, 'print-report') }, ICONS.print(15), 'Imprimir'),
          el('button', { type: 'button', class: 'btn btn-primary btn-sm', onClick: () => exportSalesCSV(daySales, `corte-${state.cutDate}`) }, ICONS.download(15), 'CSV del día'),
          el('button', { type: 'button', class: 'btn btn-wa btn-sm', onClick: () => S.openWhatsAppModal({
            title: `Resumen de corte · ${state.cutDate}`,
            subtitle: 'Envía el cierre diario al dueño por WhatsApp.',
            message: cutSummaryText
          }) }, ICONS.wa(15), 'Enviar corte')
        )
      ),
      el('div', { class: 'cut-controls' },
        el('button', { type: 'button', class: `cat-chip ${state.cutDate === S.todayISO() ? 'is-active' : ''}`, onClick: () => { state.cutDate = S.todayISO(); renderAll(false, true); } }, 'Hoy'),
        el('button', { type: 'button', class: `cat-chip ${state.cutDate === S.addDaysISO(-1) ? 'is-active' : ''}`, onClick: () => { state.cutDate = S.addDaysISO(-1); renderAll(false, true); } }, 'Ayer'),
        dateIn
      ),
      el('div', { class: 'cut-grid' },
        el('section', { class: 'card cut-panel anim-fade-up' },
          el('h3', {}, 'Por método de pago'),
          ...PAY_METHODS.map((m) => el('div', { class: 'cut-row' },
            el('span', {}, `${m} (${byMethod[m].count} ${byMethod[m].count === 1 ? 'ticket' : 'tickets'})`),
            el('strong', {}, money(byMethod[m].total))
          )),
          el('div', { class: 'cut-row is-total' },
            el('span', {}, 'Total recaudado'),
            el('span', {}, money(totalCollected))
          )
        ),
        el('section', { class: 'card cut-panel anim-fade-up', style: { '--i': 1 } },
          el('h3', {}, 'Arqueo real y margen'),
          el('div', { class: 'cut-row' }, el('span', {}, 'Efectivo físico esperado'), el('strong', { style: { color: 'var(--success)' } }, money(realCash))),
          el('div', { class: 'cut-row' }, el('span', {}, 'Electrónico (Transf. + Tarjeta)'), el('strong', {}, money(realElectronic))),
          el('div', { class: 'cut-row' }, el('span', {}, 'Descuentos otorgados'), el('span', {}, money(totalDiscounts))),
          el('div', { class: 'cut-row' }, el('span', {}, 'Impuestos cobrados'), el('span', {}, money(totalTaxes))),
          el('div', { class: 'cut-row is-total' },
            el('span', {}, 'Ganancia bruta est.'),
            el('span', { style: { color: 'var(--accent-ink)' } }, money(totalGross))
          )
        )
      )
    );
  }

  function renderAdminMovementsTab(container) {
    const listWrap = el('div', { class: 'admin-list' });
    const populate = () => {
      clear(listWrap);
      const q = state.movSearch.trim().toLowerCase();
      const filtered = state.movements.filter((m) => {
        const matchT = state.movFilter === 'all' || m.type === state.movFilter;
        const matchQ = !q || m.name.toLowerCase().includes(q) || m.sku.toLowerCase().includes(q) || m.reason.toLowerCase().includes(q);
        return matchT && matchQ;
      });

      if (!filtered.length) {
        listWrap.appendChild(el('div', { class: 'card empty-state' }, POS_ICONS.history(34), el('strong', {}, 'Sin movimientos en este filtro')));
        return;
      }

      filtered.forEach((m, idx) => {
        const isIn = m.type === 'in';
        listWrap.appendChild(el('div', { class: 'card mov-row anim-fade-up', style: { '--i': Math.min(idx, 10) } },
          el('div', { class: 'mov-info' },
            el('div', { class: 'inv-title-line' },
              el('span', { class: `badge ${isIn ? 'badge-success' : 'badge-danger'}` }, isIn ? 'Entrada' : 'Salida'),
              el('span', { class: 'pos-sku' }, m.sku),
              el('strong', { style: { fontSize: '0.92rem' } }, m.name)
            ),
            el('div', { class: 'inv-meta' },
              el('span', {}, m.reason),
              el('span', {}, formatDate(m.createdAt))
            )
          ),
          el('div', { class: 'mov-right' },
            el('span', { class: `mov-delta ${isIn ? 'is-in' : 'is-out'}` }, `${isIn ? '+' : '−'}${m.qty}`),
            el('span', { class: 'badge badge-neutral' }, `Queda: ${m.resultingStock}`)
          )
        ));
      });
    };

    const searchIn = el('input', {
      type: 'search', class: 'input', placeholder: 'Buscar por SKU, producto o motivo...',
      value: state.movSearch,
      onInput: S.debounce(() => {
        if (!searchIn.isConnected) return;
        state.movSearch = searchIn.value;
        populate();
      }, 130)
    });

    const filters = [
      { id: 'all', label: 'Todos' },
      { id: 'in', label: 'Entradas' },
      { id: 'out', label: 'Salidas' }
    ];
    const chipRow = el('div', { class: 'cat-scroll', style: { marginBottom: '12px' } });
    const fBtns = filters.map((f) => el('button', {
      type: 'button', class: `cat-chip ${state.movFilter === f.id ? 'is-active' : ''}`,
      onClick: () => {
        state.movFilter = f.id;
        fBtns.forEach((b, i) => b.classList.toggle('is-active', filters[i].id === f.id));
        populate();
      }
    }, f.label));
    chipRow.append(...fBtns);

    container.append(
      el('div', { class: 'section-bar' },
        el('strong', { style: { fontSize: '1.02rem' } }, `Kardex / Movimientos (${state.movements.length})`)
      ),
      el('p', { class: 'tab-hint' }, 'Trazabilidad automática de cada venta en POS y cada ajuste manual de inventario.'),
      el('div', { class: 'search-box', style: { marginBottom: '10px' } }, el('span', { class: 'search-icon' }, ICONS.search(18)), searchIn),
      chipRow,
      listWrap
    );
    populate();
  }

  function renderAdminSettingsTab(container) {
    const st = state.settings;
    const nameIn = el('input', { class: 'input', maxlength: 60, value: st.storeName });
    const tagIn = el('input', { class: 'input', maxlength: 100, value: st.tagline });
    const addrIn = el('input', { class: 'input', maxlength: 120, value: st.address });
    const footerIn = el('input', { class: 'input', maxlength: 120, value: st.receiptFooter });
    const currSel = el('select', { class: 'select', value: st.currency || '$' }, ...CURRENCIES.map((c) => el('option', { value: c.symbol }, c.label)));
    const widthSel = el('select', { class: 'select', value: st.receiptWidth === '58' ? '58' : '80' },
      el('option', { value: '80' }, 'Térmica 80 mm'),
      el('option', { value: '58' }, 'Térmica 58 mm')
    );
    const taxRateIn = el('input', { type: 'number', inputMode: 'decimal', class: 'input', min: '0', max: '50', step: '0.5', value: String(st.taxRate) });
    const taxChk = el('input', { type: 'checkbox', checked: Boolean(st.taxEnabled), style: { width: '18px', height: '18px', accentColor: 'var(--accent)' } });

    [nameIn, taxRateIn].forEach((i) => i.addEventListener('input', () => S.clearFieldError(i)));

    const card = el('div', { class: 'card', style: { padding: '18px', display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '14px' } },
      el('strong', { style: { fontSize: '1.02rem' } }, 'Configuración de caja y recibo'),
      el('div', { class: 'two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Nombre de la tienda *'), nameIn),
        el('div', { class: 'field' }, el('label', {}, 'Moneda'), currSel)
      ),
      el('div', { class: 'field' }, el('label', {}, 'Subtítulo corto'), tagIn),
      el('div', { class: 'field' }, el('label', {}, 'Dirección en recibo'), addrIn),
      el('div', { class: 'two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Porcentaje de impuesto (%)'), taxRateIn),
        el('div', { class: 'field' }, el('label', {}, 'Ancho de ticket por defecto'), widthSel)
      ),
      el('div', { class: 'field' }, el('label', {}, 'Pie de ticket'), footerIn),
      el('label', { style: { display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem' } }, taxChk, 'Activar impuesto por defecto en nuevos tickets'),
      el('div', { style: { display: 'flex', justifyContent: 'flex-end', marginTop: '6px' } },
        el('button', { type: 'button', class: 'btn btn-primary', onClick: () => {
          S.clearFormErrors(card);
          const cleanName = nameIn.value.trim();
          const taxVal = parseFloat(taxRateIn.value);
          if (!cleanName) { S.setFieldError(nameIn, 'El nombre no puede quedar vacío.'); nameIn.focus(); return; }
          if (!Number.isFinite(taxVal) || taxVal < 0 || taxVal > 50) { S.setFieldError(taxRateIn, 'Usa un valor entre 0 y 50.'); taxRateIn.focus(); return; }
          st.storeName = cleanName;
          st.tagline = tagIn.value.trim();
          st.address = addrIn.value.trim();
          st.receiptFooter = footerIn.value.trim();
          st.currency = currSel.value;
          st.receiptWidth = widthSel.value;
          st.taxRate = round2(taxVal);
          st.taxEnabled = taxChk.checked;
          state.applyTax = st.taxEnabled;
          persist.settings();
          renderAll(false, true);
          S.showToast('Ajustes guardados.', 'success');
        } }, ICONS.check(17), 'Guardar ajustes')
      )
    );
    container.appendChild(card);
  }

  function renderAdminView(animate = true) {
    clear(fabRoot);
    const wrap = el('div', { class: animate ? 'view-enter' : '' });
    const todayKey = S.todayISO();
    const todaySales = state.sales.filter((s) => toLocalDateKey(s.createdAt) === todayKey);
    const salesTotal = round2(todaySales.reduce((s, x) => s + Number(x.total || 0), 0));
    const profitTotal = round2(todaySales.reduce((s, x) => s + ((Number(x.subtotal || 0) - Number(x.discountAmount || 0)) - Number(x.totalCost || 0)), 0));
    const lowStock = getLowStockProducts().length;

    const kpis = el('section', { class: 'kpi-grid', 'aria-label': 'Indicadores clave' },
      el('div', { class: 'card kpi-card' },
        el('div', { class: 'kpi-label' }, 'Ventas hoy'),
        el('div', { class: 'kpi-value' }, money(salesTotal)),
        el('div', { class: 'kpi-sub' }, `${state.sales.length} en historial`)
      ),
      el('div', { class: 'card kpi-card' },
        el('div', { class: 'kpi-label' }, 'Ganancia bruta'),
        el('div', { class: 'kpi-value', style: { color: 'var(--success)' } }, money(profitTotal)),
        el('div', { class: 'kpi-sub' }, 'Hoy (venta − costo)')
      ),
      el('div', { class: 'card kpi-card' },
        el('div', { class: 'kpi-label' }, 'Tickets hoy'),
        el('div', { class: 'kpi-value' }, String(todaySales.length)),
        el('div', { class: 'kpi-sub' }, todaySales.length ? `Promedio ${money(round2(salesTotal / todaySales.length))}` : 'Sin cobros aún')
      ),
      el('div', { class: 'card kpi-card', style: { borderTopColor: lowStock > 0 ? 'var(--warning)' : 'var(--success)' } },
        el('div', { class: 'kpi-label' }, 'Alertas stock'),
        el('div', { class: 'kpi-value', style: { color: lowStock > 0 ? 'var(--warning)' : 'var(--success)' } }, String(lowStock)),
        el('div', { class: 'kpi-sub' }, lowStock > 0 ? 'Stock ≤ mínimo' : 'Todo abastecido')
      )
    );

    const tabs = [
      { id: 'inventory', label: `Inventario (${lowStock} bajo)`, icon: ICONS.box(16) },
      { id: 'sales', label: `Ventas (${state.sales.length})`, icon: POS_ICONS.receipt(16) },
      { id: 'cut', label: 'Corte de caja', icon: POS_ICONS.cash(16) },
      { id: 'movements', label: 'Kardex', icon: POS_ICONS.history(16) },
      { id: 'settings', label: 'Ajustes', icon: ICONS.settings(16) }
    ];
    const tabBar = el('nav', { class: 'admin-tabs', role: 'tablist', 'aria-label': 'Secciones de administración' },
      ...tabs.map((t) => el('button', {
        type: 'button', role: 'tab', 'aria-selected': String(state.adminTab === t.id),
        class: `admin-tab ${state.adminTab === t.id ? 'is-active' : ''}`,
        onClick: () => { state.adminTab = t.id; renderAll(false, false); }
      }, t.icon, t.label))
    );

    const body = el('div', {});
    if (state.adminTab === 'inventory') renderAdminInventoryTab(body);
    else if (state.adminTab === 'sales') renderAdminSalesTab(body);
    else if (state.adminTab === 'cut') renderAdminCutTab(body);
    else if (state.adminTab === 'movements') renderAdminMovementsTab(body);
    else renderAdminSettingsTab(body);

    wrap.append(kpis, tabBar, body);
    appRoot.appendChild(wrap);
  }

  function renderAll(animate = false, preserveScroll = false) {
    const sy = preserveScroll ? window.scrollY : 0;
    renderTopbar();
    clear(appRoot);
    if (state.role === 'admin') renderAdminView(animate);
    else renderCashierView(animate);
    renderFooter();
    if (preserveScroll) {
      try { window.scrollTo({ top: sy, behavior: 'instant' }); }
      catch { window.scrollTo(0, sy); }
    }
  }

  renderAll(true, false);
})();
