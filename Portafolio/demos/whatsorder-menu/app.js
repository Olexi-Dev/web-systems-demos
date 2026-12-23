(function () {
  'use strict';

  const S = window.Shared;
  const { el, clear, svg, ICONS, formatDate, round2, clampNonNeg } = S;

  const DB = S.StorageDB('wo_v1_');
  const ORDER_STATUSES = ['Pendiente', 'En preparación', 'Listo', 'Entregado'];
  const STATUS_BADGE = {
    'Pendiente': 'badge-warning',
    'En preparación': 'badge-info',
    'Listo': 'badge-success',
    'Entregado': 'badge-neutral'
  };

  const GRADIENT_PRESETS = [
    { label: 'Naranja Brasa', value: 'linear-gradient(135deg, #fb923c 0%, #c2410c 100%)' },
    { label: 'Ámbar Dorado', value: 'linear-gradient(135deg, #fbbf24 0%, #d97706 100%)' },
    { label: 'Rojo Tomate', value: 'linear-gradient(135deg, #f87171 0%, #b91c1c 100%)' },
    { label: 'Verde Fresh', value: 'linear-gradient(135deg, #34d399 0%, #047857 100%)' },
    { label: 'Chocolate', value: 'linear-gradient(135deg, #a16207 0%, #451a03 100%)' },
    { label: 'Índigo Studio', value: 'linear-gradient(135deg, #818cf8 0%, #3730a3 100%)' },
    { label: 'Cian Urbano', value: 'linear-gradient(135deg, #38bdf8 0%, #0369a1 100%)' },
    { label: 'Pizarra Mate', value: 'linear-gradient(135deg, #64748b 0%, #1e293b 100%)' },
    { label: 'Rosa Boutique', value: 'linear-gradient(135deg, #f472b6 0%, #be185d 100%)' }
  ];

  const ART_KEYS = {
    pizza: 'Pizza', burger: 'Hamburguesa', combo: 'Combo', cake: 'Postre', drink: 'Bebida',
    shirt: 'Ropa', cap: 'Accesorio', home: 'Hogar', tech: 'Tecnología', gift: 'Regalo'
  };

  const BRAND_COLORS = [
    { id: 'auto', label: 'Automático', swatch: 'linear-gradient(135deg, #ea580c 50%, #4f46e5 50%)' },
    { id: 'orange', label: 'Naranja', swatch: '#ea580c' },
    { id: 'emerald', label: 'Verde', swatch: '#0f766e' },
    { id: 'indigo', label: 'Índigo', swatch: '#4f46e5' },
    { id: 'rose', label: 'Rosa', swatch: '#e11d48' },
    { id: 'slate', label: 'Grafito', swatch: '#334155' }
  ];

  const CURRENCIES = [
    { symbol: '$', label: '$ (USD)' },
    { symbol: '€', label: '€ (EUR)' },
    { symbol: 'Bs.', label: 'Bs. (VES)' },
    { symbol: 'MX$', label: 'MX$ (MXN)' },
    { symbol: 'COP $', label: 'COP $ (COP)' },
    { symbol: 'S/', label: 'S/ (PEN)' },
    { symbol: 'RD$', label: 'RD$ (DOP)' }
  ];

  function createArtIcon(key, size = 48) {
    const specs = {
      pizza: [['path', { d: 'M12 2L3 20l18-5z' }], ['circle', { cx: 10, cy: 13, r: 1.5 }], ['circle', { cx: 14, cy: 15, r: 1.5 }]],
      burger: [['path', { d: 'M4 11a8 6 0 0 1 16 0H4z' }], ['path', { d: 'M3 14h18M4 17h16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z' }]],
      combo: [['rect', { x: 3, y: 8, width: 10, height: 12, rx: 2 }], ['path', { d: 'M16 7h5l-1 13h-3zM18.5 7V3' }]],
      cake: [['path', { d: 'M4 12h16v8H4zM4 15c2 1.5 4 1.5 6 0s4-1.5 6 0 2 1 4 0M12 4v5M9 9h6' }]],
      drink: [['path', { d: 'M6 4h12l-1.5 16h-9zM8 9h8M14 4l2-2' }]],
      shirt: [['path', { d: 'M8 4l-4 3-2 4 4 1v8h12v-8l4-1-2-4-4-3a4 4 0 0 1-8 0z' }]],
      cap: [['path', { d: 'M4 14a8 7 0 0 1 16 0H4z' }], ['path', { d: 'M14 14h7a2 2 0 0 1 0 3H4v-3' }]],
      home: [['path', { d: 'M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z' }], ['path', { d: 'M9 21v-7h6v7' }]],
      tech: [['rect', { x: 5, y: 5, width: 14, height: 10, rx: 2 }], ['path', { d: 'M9 19h6M12 15v4' }]],
      gift: [['rect', { x: 3, y: 8, width: 18, height: 12, rx: 2 }], ['path', { d: 'M12 8v12M3 12h18M12 8c-2-4-6-3-5 0M12 8c2-4 6-3 5 0' }]]
    };
    return svg('0 0 24 24', specs[key] || specs.gift, { size, stroke: '#ffffff', strokeWidth: 1.8, class: 'product-art-icon' });
  }

  function buildSeedData() {
    const minAgo = (m) => new Date(Date.now() - m * 60000).toISOString();
    return {
      mode: 'food',
      seq: 104,
      storeSettings: {
        defaultMode: 'food',
        food: {
          name: 'Brasa & Masa Demo', tagline: 'Pizzas artesanales, burgers y combos al momento',
          hours: 'Lun–Dom · 11:30 a 22:30', address: 'Av. Principal Demo #124, Zona Centro (ficticia)',
          isOpen: true, deliveryFee: 2.5, currency: '$', brandColor: 'auto', customBrand: false
        },
        retail: {
          name: 'Norte Studio Demo', tagline: 'Básicos urbanos, hogar y regalos listos para entrega',
          hours: 'Lun–Sáb · 09:30 a 19:00', address: 'C.C. Galería Norte, Local 18 (ficticia)',
          isOpen: true, deliveryFee: 3.0, currency: '$', brandColor: 'auto', customBrand: false
        }
      },
      products: {
        food: [
          { id: 'f-1', name: 'Pizza Margarita Artesanal', category: 'Pizzas', price: 9.5, description: 'Masa madre horneada, salsa natural de tomate, mozzarella y albahaca.', available: true, featured: true, art: 'pizza', gradient: GRADIENT_PRESETS[0].value, variants: [{ name: 'Personal (25 cm)', extra: 0 }, { name: 'Familiar (38 cm)', extra: 5.5 }], extras: [{ name: 'Queso extra', price: 1.5 }, { name: 'Borde de ajo', price: 1.0 }] },
          { id: 'f-2', name: 'Pizza Pepperoni Suprema', category: 'Pizzas', price: 12.0, description: 'Doble pepperoni crocante, mezcla de quesos y orégano fresco.', available: true, featured: true, art: 'pizza', gradient: GRADIENT_PRESETS[2].value, variants: [{ name: 'Personal (25 cm)', extra: 0 }, { name: 'Familiar (38 cm)', extra: 6.0 }], extras: [{ name: 'Queso extra', price: 1.5 }, { name: 'Jalapeños', price: 0.75 }] },
          { id: 'f-3', name: 'Burger Clásica Doble', category: 'Hamburguesas', price: 8.5, description: 'Doble carne smash, cheddar fundido, cebolla caramelizada y salsa de la casa.', available: true, featured: true, art: 'burger', gradient: GRADIENT_PRESETS[1].value, variants: [{ name: 'Sola', extra: 0 }, { name: 'Con papas', extra: 2.0 }], extras: [{ name: 'Tocineta', price: 1.5 }, { name: 'Huevo plancha', price: 1.0 }] },
          { id: 'f-4', name: 'Burger Crispy Chicken', category: 'Hamburguesas', price: 7.5, description: 'Pechuga crujiente especiada, lechuga fresca, pepinillos y mayonesa cítrica.', available: true, featured: false, art: 'burger', gradient: GRADIENT_PRESETS[0].value, variants: [{ name: 'Sola', extra: 0 }, { name: 'Con papas', extra: 2.0 }], extras: [{ name: 'Salsa picante', price: 0.5 }, { name: 'Cheddar extra', price: 1.0 }] },
          { id: 'f-5', name: 'Combo Dúo Pizza + Bebidas', category: 'Combos', price: 16.5, description: 'Pizza familiar a elección + 2 bebidas frías de 500 ml.', available: true, featured: true, art: 'combo', gradient: GRADIENT_PRESETS[2].value, variants: [{ name: 'Margarita', extra: 0 }, { name: 'Pepperoni', extra: 1.5 }], extras: [{ name: 'Palitos de ajo (6 und)', price: 3.0 }] },
          { id: 'f-6', name: 'Combo Burger Box', category: 'Combos', price: 13.0, description: 'Dos burgers clásicas sencillas + porción grande de papas fritas.', available: true, featured: false, art: 'combo', gradient: GRADIENT_PRESETS[1].value, variants: [{ name: 'Clásica', extra: 0 }, { name: 'Mixta (Res + Pollo)', extra: 0.5 }], extras: [{ name: 'Dos bebidas', price: 2.5 }] },
          { id: 'f-7', name: 'Brownie Tibio con Helado', category: 'Postres', price: 4.5, description: 'Porción de chocolate semi-amargo con bola de vainilla y sirope.', available: true, featured: false, art: 'cake', gradient: GRADIENT_PRESETS[4].value, variants: [{ name: '1 porción', extra: 0 }, { name: 'Para compartir (x2)', extra: 3.5 }], extras: [{ name: 'Nueces picadas', price: 0.75 }] },
          { id: 'f-8', name: 'Cheesecake de Fresa', category: 'Postres', price: 5.0, description: 'Base de galleta crujiente, crema suave y reducción natural de fresas.', available: false, featured: false, art: 'cake', gradient: GRADIENT_PRESETS[8].value, variants: [{ name: 'Rebanada', extra: 0 }], extras: [{ name: 'Extra topping fresa', price: 0.75 }] },
          { id: 'f-9', name: 'Limonada de Hierbabuena', category: 'Bebidas', price: 2.75, description: 'Recién exprimida, fría y con hojas frescas de hierbabuena.', available: true, featured: false, art: 'drink', gradient: GRADIENT_PRESETS[3].value, variants: [{ name: 'Vaso 16 oz', extra: 0 }, { name: 'Litro', extra: 2.25 }], extras: [{ name: 'Sin azúcar', price: 0 }] },
          { id: 'f-10', name: 'Refresco Familiar 1.5 L', category: 'Bebidas', price: 3.0, description: 'Botella bien fría ideal para compartir con pizzas o combos.', available: true, featured: false, art: 'drink', gradient: GRADIENT_PRESETS[6].value, variants: [{ name: 'Cola', extra: 0 }, { name: 'Naranja', extra: 0 }], extras: [{ name: 'Hielo y vasos', price: 0.5 }] }
        ],
        retail: [
          { id: 'r-1', name: 'Camiseta Oversize Algodón', category: 'Ropa', price: 16.0, description: 'Algodón peinado 220g, caída relajada y cuello reforzado.', available: true, featured: true, art: 'shirt', gradient: GRADIENT_PRESETS[7].value, variants: [{ name: 'Talla S', extra: 0 }, { name: 'Talla M', extra: 0 }, { name: 'Talla L', extra: 0 }], extras: [{ name: 'Bolsa regalo', price: 1.5 }, { name: 'Tarjeta dedicatoria', price: 1.0 }] },
          { id: 'r-2', name: 'Hoodie Minimalista Unisex', category: 'Ropa', price: 32.0, description: 'Felpa suave de gramaje medio con bolsillo canguro sin estampado.', available: true, featured: true, art: 'shirt', gradient: GRADIENT_PRESETS[5].value, variants: [{ name: 'Talla M', extra: 0 }, { name: 'Talla L', extra: 0 }, { name: 'Talla XL', extra: 2.0 }], extras: [{ name: 'Empaque caja premium', price: 3.0 }] },
          { id: 'r-3', name: 'Gorra Curva Bordada', category: 'Accesorios', price: 12.5, description: 'Visera curva de algodón lavado con hebilla metálica ajustable.', available: true, featured: false, art: 'cap', gradient: GRADIENT_PRESETS[6].value, variants: [{ name: 'Negro', extra: 0 }, { name: 'Arena', extra: 0 }, { name: 'Azul marino', extra: 0 }], extras: [{ name: 'Bolsa protectora', price: 1.0 }] },
          { id: 'r-4', name: 'Tote Bag Lona Gruesa', category: 'Accesorios', price: 10.0, description: 'Bolsa reutilizable resistente con bolsillo interior para llaves o móvil.', available: true, featured: false, art: 'cap', gradient: GRADIENT_PRESETS[3].value, variants: [{ name: 'Crudo natural', extra: 0 }, { name: 'Grafito', extra: 0.5 }], extras: [{ name: 'Pin decorativo', price: 1.5 }] },
          { id: 'r-5', name: 'Vela Aromática Vainilla', category: 'Hogar', price: 9.0, description: 'Cera vegetal vertida a mano en frasco reutilizable (~35 horas).', available: true, featured: true, art: 'home', gradient: GRADIENT_PRESETS[1].value, variants: [{ name: '180 g', extra: 0 }, { name: '320 g', extra: 5.0 }], extras: [{ name: 'Caja kraft regalo', price: 1.5 }] },
          { id: 'r-6', name: 'Taza Cerámica Mate 350 ml', category: 'Hogar', price: 8.5, description: 'Acabado satinado térmico apta para microondas y lavavajillas.', available: true, featured: false, art: 'home', gradient: GRADIENT_PRESETS[7].value, variants: [{ name: 'Blanco hueso', extra: 0 }, { name: 'Gris piedra', extra: 0 }], extras: [{ name: 'Tarjeta dedicatoria', price: 1.0 }] },
          { id: 'r-7', name: 'Audífonos TWS Compactos', category: 'Tecnología', price: 24.0, description: 'Estuche de carga USB-C, emparejamiento rápido y hasta 18 h totales.', available: true, featured: true, art: 'tech', gradient: GRADIENT_PRESETS[5].value, variants: [{ name: 'Negro mate', extra: 0 }, { name: 'Blanco perla', extra: 0 }], extras: [{ name: 'Funda silicona', price: 3.0 }] },
          { id: 'r-8', name: 'Cable USB-C Trenzado 2 m', category: 'Tecnología', price: 7.5, description: 'Carga rápida hasta 60 W con conectores reforzados en aluminio.', available: false, featured: false, art: 'tech', gradient: GRADIENT_PRESETS[6].value, variants: [{ name: '2 metros', extra: 0 }], extras: [{ name: 'Organizador velcro', price: 0.75 }] },
          { id: 'r-9', name: 'Caja Regalo Edición Studio', category: 'Regalos', price: 19.5, description: 'Incluye taza cerámica mate, vela pequeña y tarjeta personalizada.', available: true, featured: true, art: 'gift', gradient: GRADIENT_PRESETS[8].value, variants: [{ name: 'Clásica', extra: 0 }, { name: 'Premium + lazo tela', extra: 3.0 }], extras: [{ name: 'Nota caligrafiada', price: 1.5 }] },
          { id: 'r-10', name: 'Set Libreta + Bolígrafo', category: 'Regalos', price: 11.0, description: 'Tapa dura A5 de hojas punteadas con bolígrafo metálico de tinta gel.', available: true, featured: false, art: 'gift', gradient: GRADIENT_PRESETS[0].value, variants: [{ name: 'Negro', extra: 0 }, { name: 'Verde oliva', extra: 0 }], extras: [{ name: 'Envoltura regalo', price: 1.5 }] }
        ]
      },
      cart: { food: [], retail: [] },
      orders: [
        { id: 'WO-101', mode: 'food', createdAt: minAgo(48), status: 'En preparación', customerName: 'Lucía M. (Demo)', deliveryType: 'delivery', address: 'Calle Los Robles #12 (ficticia)', paymentMethod: 'Transferencia', notes: 'Sin cebolla en la burger', items: [{ name: 'Pizza Margarita Artesanal', variant: 'Familiar (38 cm)', extras: ['Queso extra'], qty: 1, unitPrice: 16.5, note: '' }, { name: 'Limonada de Hierbabuena', variant: 'Litro', extras: [], qty: 1, unitPrice: 5.0, note: '' }], subtotal: 21.5, deliveryFee: 2.5, total: 24.0 },
        { id: 'WO-102', mode: 'food', createdAt: minAgo(19), status: 'Pendiente', customerName: 'Carlos R. (Demo)', deliveryType: 'pickup', address: '', paymentMethod: 'Efectivo', notes: 'Paso en 20 min', items: [{ name: 'Burger Clásica Doble', variant: 'Con papas', extras: ['Tocineta'], qty: 2, unitPrice: 12.0, note: 'Bien cocida' }], subtotal: 24.0, deliveryFee: 0, total: 24.0 },
        { id: 'WO-103', mode: 'retail', createdAt: minAgo(62), status: 'Listo', customerName: 'Sofía V. (Demo)', deliveryType: 'delivery', address: 'Av. Bolívar Edif. Sol, Piso 3 (ficticia)', paymentMethod: 'Tarjeta', notes: 'Confirmar antes de salir', items: [{ name: 'Caja Regalo Edición Studio', variant: 'Premium + lazo tela', extras: ['Nota caligrafiada'], qty: 1, unitPrice: 24.0, note: 'Feliz cumpleaños' }], subtotal: 24.0, deliveryFee: 3.0, total: 27.0 }
      ],
      guide: { hidden: false, addedItem: false, placedOrder: false, checkedAdmin: false, branded: false },
      lastOrderId: null,
      seenOrderIds: ['WO-101', 'WO-102', 'WO-103']
    };
  }

  // validadores de esquema
  const isSettings = (v) => v && typeof v === 'object' && v.food && v.retail;
  const isDualArr = (v) => v && typeof v === 'object' && Array.isArray(v.food) && Array.isArray(v.retail);
  const isArr = (v) => Array.isArray(v);
  const isGuide = (v) => v && typeof v === 'object';

  const seed = buildSeedData();
  const state = {
    role: S.getRole('client', ['client', 'admin']),
    mode: 'food',
    storeSettings: DB.get('storeSettings', seed.storeSettings, isSettings),
    products: DB.get('products', seed.products, isDualArr),
    cart: DB.get('cart', seed.cart, isDualArr),
    orders: DB.get('orders', seed.orders, isArr),
    seq: Number(DB.get('seq', seed.seq, (n) => Number.isFinite(Number(n)))) || 104,
    guide: DB.get('guide', seed.guide, isGuide),
    lastOrderId: DB.get('lastOrderId', null),
    seenOrderIds: DB.get('seenOrderIds', seed.seenOrderIds, isArr),
    search: '',
    category: 'Todos',
    adminTab: 'orders',
    adminOrderFilter: 'Todas',
    lastCartCount: 0
  };

  const normalizeState = () => {
    ['food', 'retail'].forEach((m) => {
      state.storeSettings[m] = { ...seed.storeSettings[m], ...state.storeSettings[m] };
    });
    state.guide = { ...seed.guide, ...state.guide };
  };
  normalizeState();

  const urlMode = S.getMode(null, ['food', 'retail']);
  const storedMode = DB.get('mode', null);
  state.mode = urlMode || ((storedMode === 'food' || storedMode === 'retail') ? storedMode : (state.storeSettings.defaultMode === 'retail' ? 'retail' : 'food'));
  DB.set('mode', state.mode);
  S.setQueryParams({ role: state.role, mode: state.mode });

  const topbarRoot = document.getElementById('topbar-root');
  const modeBarRoot = document.getElementById('mode-bar-root');
  const appRoot = document.getElementById('app-root');
  const fabRoot = document.getElementById('fab-cart-root');
  const footerRoot = document.getElementById('demo-footer-root');

  const getStore = () => state.storeSettings[state.mode];
  const getProducts = () => state.products[state.mode];
  const getCart = () => state.cart[state.mode];
  const getModeOrders = () => state.orders.filter((o) => o.mode === state.mode);
  const formatCurrency = (amount) => S.formatCurrency(amount, getStore().currency || '$');
  const getInitials = (name) => String(name || 'MN').trim().split(/\s+/).slice(0, 2).map((w) => w[0] || '').join('').toUpperCase() || 'MN';
  const getUnseenOrdersCount = () => getModeOrders().filter((o) => !state.seenOrderIds.includes(o.id)).length;
  const markOrdersSeen = () => {
    const ids = getModeOrders().map((o) => o.id);
    if (!ids.some((id) => !state.seenOrderIds.includes(id))) return;
    state.seenOrderIds = Array.from(new Set([...state.seenOrderIds, ...ids]));
    persist.seen();
  };

  const persist = {
    products: () => DB.set('products', state.products),
    cart: () => DB.set('cart', state.cart),
    orders: () => DB.set('orders', state.orders),
    settings: () => DB.set('storeSettings', state.storeSettings),
    mode: () => DB.set('mode', state.mode),
    seq: () => DB.set('seq', state.seq),
    guide: () => DB.set('guide', state.guide),
    lastOrder: () => DB.set('lastOrderId', state.lastOrderId),
    seen: () => DB.set('seenOrderIds', state.seenOrderIds)
  };

  window.addEventListener('storage', (e) => {
    if (!e.key || !e.key.startsWith('wo_v1_')) return;
    state.storeSettings = DB.get('storeSettings', state.storeSettings, isSettings);
    state.products = DB.get('products', state.products, isDualArr);
    state.cart = DB.get('cart', state.cart, isDualArr);
    state.orders = DB.get('orders', state.orders, isArr);
    state.seq = Number(DB.get('seq', state.seq)) || state.seq;
    state.guide = DB.get('guide', state.guide, isGuide);
    state.lastOrderId = DB.get('lastOrderId', state.lastOrderId);
    state.seenOrderIds = DB.get('seenOrderIds', state.seenOrderIds, isArr);
    normalizeState();
    renderAll(false, true);
  });

  // qr
  function buildDemoQR(seedText, sizePx = 192) {
    const N = 25;
    let h = 2166136261;
    for (let i = 0; i < seedText.length; i++) { h ^= seedText.charCodeAt(i); h = Math.imul(h, 16777619); }
    const nextBit = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10) > 4; };
    const isFinder = (r, c) => (r < 7 && c < 7) || (r < 7 && c >= N - 7) || (r >= N - 7 && c < 7);
    const isFinderDark = (r, c, or, oc) => {
      const lr = r - or; const lc = c - oc;
      return lr === 0 || lr === 6 || lc === 0 || lc === 6 || (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4);
    };
    const rects = [['rect', { x: 0, y: 0, width: N, height: N, fill: '#ffffff' }]];
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        let dark = false;
        if (r < 7 && c < 7) dark = isFinderDark(r, c, 0, 0);
        else if (r < 7 && c >= N - 7) dark = isFinderDark(r, c, 0, N - 7);
        else if (r >= N - 7 && c < 7) dark = isFinderDark(r, c, N - 7, 0);
        else if ((r === 7 && (c < 8 || c >= N - 8)) || (c === 7 && (r < 8 || r >= N - 8)) || (r === N - 8 && c < 8)) dark = false;
        else if (r === 6 || c === 6) dark = (r + c) % 2 === 0;
        else if (!isFinder(r, c)) dark = nextBit();
        if (dark) rects.push(['rect', { x: c, y: r, width: 1.02, height: 1.02, fill: '#0f172a' }]);
      }
    }
    return svg(`0 0 ${N} ${N}`, rects, { size: sizePx, fill: '#0f172a', stroke: 'none', strokeWidth: 0 });
  }

  function buildQRCardNode(store) {
    const demoUrl = `https://${S.slugify(store.name)}.tudominio.com/?mode=${state.mode}`;
    return el('div', { class: 'qr-card' },
      el('span', { class: 'badge badge-info' }, state.mode === 'food' ? 'MENÚ DIGITAL QR' : 'CATÁLOGO DIGITAL QR'),
      el('h3', { style: { margin: '0', fontSize: '1.25rem' } }, store.name),
      el('p', { style: { margin: '0', fontSize: '0.84rem', color: '#475569' } }, store.tagline),
      el('div', { class: 'qr-frame' }, buildDemoQR(`${store.name}|${state.mode}`, 192)),
      el('div', { style: { fontWeight: '700', fontSize: '0.94rem' } },
        state.mode === 'food' ? 'Escanea para ordenar desde tu mesa' : 'Escanea para ver el catálogo completo'
      ),
      el('div', { class: 'qr-url-demo' }, demoUrl),
      el('div', { style: { fontSize: '0.74rem', color: '#64748b' } },
        'Vista previa: QR ilustrativo listo para enlazar al dominio final de tu negocio.'
      )
    );
  }

  function openQRModal() {
    const card = buildQRCardNode(getStore());
    let handle = null;
    handle = S.openModal({
      title: 'Código QR para mesas o mostrador',
      content: el('div', { class: 'qr-card-wrap' }, card),
      footer: [
        el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => handle && handle.close() }, 'Cerrar'),
        el('button', { type: 'button', class: 'btn btn-primary', onClick: () => S.printNode(card, 'print-card') }, ICONS.print(17), 'Imprimir tarjeta')
      ]
    });
  }

  function switchRole() {
    state.role = state.role === 'client' ? 'admin' : 'client';
    if (state.role === 'admin') {
      state.guide.checkedAdmin = true;
      persist.guide();
      if (state.adminTab === 'orders') markOrdersSeen();
    }
    S.setQueryParams({ role: state.role, mode: state.mode });
    renderAll(true, false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function switchMode(newMode) {
    if (newMode === state.mode) return;
    state.mode = newMode;
    state.category = 'Todos';
    state.search = '';
    state.adminOrderFilter = 'Todas';
    persist.mode();
    S.setQueryParams({ role: state.role, mode: state.mode });
    renderAll(true, false);
  }

  async function handleResetDemo() {
    const ok = await S.confirmDialog({
      title: '¿Volver al inicio?',
      message: 'Se borrarán tus cambios de prueba y regresarán los productos, pedidos y ajustes originales.',
      confirmText: 'Sí, reiniciar', danger: true
    });
    if (!ok) return;
    const fresh = buildSeedData();
    DB.reset(fresh);
    state.storeSettings = fresh.storeSettings;
    state.products = fresh.products;
    state.cart = fresh.cart;
    state.orders = fresh.orders;
    state.seq = fresh.seq;
    state.guide = fresh.guide;
    state.lastOrderId = null;
    state.seenOrderIds = fresh.seenOrderIds;
    state.category = 'Todos'; state.search = ''; state.adminOrderFilter = 'Todas';
    renderAll(true, false);
    S.showToast('Listo: datos de fábrica restaurados.', 'success');
  }

  function renderTopbar() {
    const isAdmin = state.role === 'admin';
    const unseen = isAdmin ? 0 : getUnseenOrdersCount();
    S.renderDemoTopbar(topbarRoot, {
      title: getStore().customBrand ? getStore().name : 'WhatsOrder Menu',
      roleBadge: isAdmin ? 'Panel Dueño' : 'Vista Cliente',
      roleBadgeClass: isAdmin ? 'badge-warning' : 'badge-success',
      roleToggleLabel: isAdmin ? 'Volver a Cliente' : 'Panel Dueño',
      roleToggleClass: isAdmin ? 'btn-secondary' : 'btn-primary',
      roleToggleBadge: unseen,
      onToggleRole: switchRole,
      onReset: handleResetDemo
    });
  }

  function renderModeBar() {
    clear(modeBarRoot);
    const unseen = state.role === 'client' ? getUnseenOrdersCount() : 0;
    modeBarRoot.appendChild(el('div', { class: 'container mode-strip-inner' },
      el('div', { class: 'segmented', role: 'tablist', 'aria-label': 'Tipo de negocio' },
        el('button', {
          type: 'button', role: 'tab', 'aria-selected': String(state.mode === 'food'),
          class: `seg-btn ${state.mode === 'food' ? 'is-active' : ''}`, onClick: () => switchMode('food')
        }, ICONS.utensils(16), 'Restaurante'),
        el('button', {
          type: 'button', role: 'tab', 'aria-selected': String(state.mode === 'retail'),
          class: `seg-btn ${state.mode === 'retail' ? 'is-active' : ''}`, onClick: () => switchMode('retail')
        }, ICONS.bag(16), 'Tienda / Catálogo')
      ),
      el('span', { class: 'sync-hint' },
        state.role === 'admin'
          ? 'Todo lo que edites aquí cambia al instante en la Vista Cliente.'
          : (unseen > 0
              ? `Tienes ${unseen} pedido(s) nuevo(s): pulsa "Panel Dueño" arriba para atenderlo.`
              : 'Prueba ambas caras: pide aquí y gestiona como dueño arriba.')
      )
    ));
  }

  // perzonalizacion de marca
  function openBrandSetupModal() {
    let handle = null;
    let targetMode = state.mode;
    let selectedColor = getStore().brandColor || 'auto';
    const current = state.storeSettings[targetMode];

    const nameIn = el('input', {
      id: 'br-name', class: 'input', maxlength: 60,
      placeholder: targetMode === 'food' ? 'Ej: Pizzería Don Pepe' : 'Ej: Boutique Sol',
      value: current.customBrand ? current.name : ''
    });
    const tagIn = el('input', {
      id: 'br-tag', class: 'input', maxlength: 100,
      placeholder: 'Ej: Entregas rápidas en tu zona',
      value: current.customBrand ? current.tagline : ''
    });
    const modeSel = el('select', { class: 'select', value: targetMode },
      el('option', { value: 'food' }, 'Restaurante / Comida'),
      el('option', { value: 'retail' }, 'Tienda / Catálogo general')
    );
    const currSel = el('select', { class: 'select', value: current.currency || '$' },
      ...CURRENCIES.map((c) => el('option', { value: c.symbol }, c.label))
    );
    const feeIn = el('input', {
      class: 'input', type: 'number', min: '0', step: '0.25',
      value: String(current.deliveryFee), placeholder: '0'
    });

    const previewDot = el('div', { class: 'brand-preview-dot' });
    const previewName = el('strong', { style: { fontSize: '1rem' } });
    const previewTag = el('div', { style: { fontSize: '0.8rem', color: 'var(--text-muted)' } });
    const colorHex = (id) => {
      const m = { orange: '#ea580c', emerald: '#0f766e', indigo: '#4f46e5', rose: '#e11d48', slate: '#334155' };
      return m[id] || (targetMode === 'food' ? '#ea580c' : '#4f46e5');
    };
    const updatePreview = () => {
      const nm = nameIn.value.trim() || 'Tu Negocio Aquí';
      previewDot.style.background = colorHex(selectedColor);
      previewDot.textContent = getInitials(nm);
      previewName.textContent = nm;
      previewTag.textContent = tagIn.value.trim() || 'Así se verá tu encabezado, pedidos y tarjeta QR';
    };

    const swatchBtns = BRAND_COLORS.map((c) => el('button', {
      type: 'button', class: `color-swatch ${c.id === selectedColor ? 'is-selected' : ''}`,
      title: c.label, 'aria-label': `Color ${c.label}`,
      style: { background: c.swatch },
      onClick: () => {
        selectedColor = c.id;
        swatchBtns.forEach((b, i) => b.classList.toggle('is-selected', BRAND_COLORS[i].id === c.id));
        updatePreview();
      }
    }));

    nameIn.addEventListener('input', () => { S.clearFieldError(nameIn); updatePreview(); });
    tagIn.addEventListener('input', updatePreview);
    feeIn.addEventListener('input', () => S.clearFieldError(feeIn));
    modeSel.addEventListener('change', () => {
      targetMode = modeSel.value;
      nameIn.placeholder = targetMode === 'food' ? 'Ej: Pizzería Don Pepe' : 'Ej: Boutique Sol';
      updatePreview();
    });
    updatePreview();

    const formWrap = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } },
      el('div', { class: 'brand-preview' }, previewDot, el('div', { style: { minWidth: '0' } }, previewName, previewTag)),
      el('div', { class: 'field' },
        el('label', { for: 'br-name' }, 'Nombre de tu negocio *'),
        nameIn,
        el('span', { class: 'field-hint' }, 'Se mostrará arriba, en el resumen del pedido y en tu código QR.')
      ),
      el('div', { class: 'field' }, el('label', { for: 'br-tag' }, 'Frase corta (opcional)'), tagIn),
      el('div', { class: 'two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Tipo de catálogo'), modeSel),
        el('div', { class: 'field' }, el('label', {}, 'Moneda'), currSel)
      ),
      el('div', { class: 'field' },
        el('label', {}, 'Costo de delivery'),
        feeIn,
        el('span', { class: 'field-hint' }, 'Escribe 0 si tu entrega es gratis.')
      ),
      el('div', { class: 'field' },
        el('div', { class: 'field-label' }, 'Color principal'),
        el('div', { class: 'color-swatches' }, ...swatchBtns)
      )
    );

    const saveBtn = el('button', {
      type: 'button', class: 'btn btn-primary',
      onClick: () => {
        S.clearFormErrors(formWrap);
        const cleanName = nameIn.value.trim();
        const feeVal = feeIn.value.trim() === '' ? 0 : parseFloat(feeIn.value);
        if (!cleanName) { S.setFieldError(nameIn, 'Escribe el nombre de tu negocio (ej: Pizzería El Sol).'); nameIn.focus(); return; }
        if (!Number.isFinite(feeVal) || feeVal < 0) { S.setFieldError(feeIn, 'Ingresa un monto válido (0 o mayor).'); feeIn.focus(); return; }

        const dst = state.storeSettings[targetMode];
        dst.name = cleanName;
        dst.tagline = tagIn.value.trim() || dst.tagline;
        dst.currency = currSel.value;
        dst.brandColor = selectedColor;
        dst.deliveryFee = round2(feeVal);
        dst.customBrand = true;

        state.mode = targetMode;
        state.guide.branded = true;
        persist.settings(); persist.mode(); persist.guide();
        S.setQueryParams({ role: state.role, mode: state.mode });
        if (handle) handle.close();
        renderAll(true, false);
        S.showToast(`¡Listo! Ahora toda la app usa la marca "${cleanName}".`, 'success', 3400);
      }
    }, ICONS.check(17), 'Aplicar mi marca');

    handle = S.openModal({
      title: 'Ponle tu marca en 10 segundos', content: formWrap,
      footer: [el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => handle && handle.close() }, 'Cancelar'), saveBtn]
    });
  }

  function renderGuideCard() {
    if (state.guide.hidden) return null;
    const steps = [
      { done: state.guide.branded, num: '1', label: 'Ponle tu nombre y color', action: openBrandSetupModal },
      { done: state.guide.addedItem, num: '2', label: 'Toca un producto y agrégalo', action: () => { const f = getProducts().find((p) => p.available); if (f) openProductDetailModal(f); } },
      { done: state.guide.placedOrder, num: '3', label: 'Confirma en "Ver pedido"', action: () => { if (getCart().length) openCartDrawer(); else S.showToast('Primero agrega al menos un producto abajo.', 'info'); } },
      { done: state.guide.checkedAdmin, num: '4', label: 'Recíbelo en "Panel Dueño"', action: switchRole }
    ];
    return el('section', { class: 'card guide-card', 'aria-label': 'Guía rápida' },
      el('div', { class: 'guide-head' },
        el('strong', { style: { fontSize: '0.88rem' } }, 'Pruébalo en 4 pasos rápidos (toca cada paso):'),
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

  function renderLastOrderTracker() {
    if (!state.lastOrderId) return null;
    const order = state.orders.find((o) => o.id === state.lastOrderId && o.mode === state.mode);
    if (!order) return null;
    const sIdx = Math.max(0, ORDER_STATUSES.indexOf(order.status));
    return el('section', { class: 'card tracker-card anim-fade-up', 'aria-label': 'Seguimiento de tu último pedido' },
      el('div', { class: 'order-head' },
        el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } },
          el('strong', {}, `Tu pedido ${order.id}`),
          el('span', { class: `badge ${STATUS_BADGE[order.status] || 'badge-neutral'}` }, order.status)
        ),
        el('strong', {}, formatCurrency(order.total))
      ),
      el('div', { class: 'status-track', style: { '--steps': 4 }, 'aria-hidden': 'true' },
        ...ORDER_STATUSES.map((_, i) => el('span', { class: `status-seg ${i <= sIdx ? 'is-done' : ''}` }))
      ),
      el('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px', fontSize: '0.82rem', color: 'var(--text-muted)' } },
        el('span', {}, 'Cambia su estado en Panel Dueño y vuelve aquí para verlo avanzar en vivo.'),
        el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: switchRole }, 'Atender como Dueño')
      )
    );
  }

  function renderFooter() {
    clear(footerRoot);
    footerRoot.appendChild(el('div', { class: 'container demo-footer-inner' },
      el('span', {}, 'Versión interactiva de prueba · Todos los datos son de ejemplo y los cambios que hagas se guardan únicamente en este navegador.'),
      state.guide.hidden
        ? el('button', { type: 'button', class: 'btn btn-ghost btn-sm', onClick: () => { state.guide.hidden = false; persist.guide(); renderAll(false, true); } }, 'Mostrar guía rápida de 4 pasos')
        : null
    ));
  }

  // vista cliente
  function getCartStats() {
    const cart = getCart();
    return {
      count: cart.reduce((s, i) => s + i.qty, 0),
      subtotal: round2(cart.reduce((s, i) => s + i.unitPrice * i.qty, 0))
    };
  }

  function renderFabCart(forcePop = false) {
    clear(fabRoot);
    if (state.role !== 'client') return;
    const { count, subtotal } = getCartStats();
    if (count === 0) { state.lastCartCount = 0; return; }
    const shouldPop = forcePop || count !== state.lastCartCount;
    state.lastCartCount = count;
    fabRoot.appendChild(el('button', { type: 'button', class: 'fab-cart', onClick: openCartDrawer },
      el('div', { class: 'fab-cart-left' },
        el('span', { class: `cart-count-pill ${shouldPop ? 'anim-pop' : ''}` }, String(count)),
        ICONS.cart(19), el('span', {}, 'Ver pedido')
      ),
      el('span', { style: { fontWeight: '800', fontSize: '1.02rem' } }, formatCurrency(subtotal))
    ));
  }

  function openProductDetailModal(prod) {
    if (!prod.available) return;
    const variants = Array.isArray(prod.variants) && prod.variants.length ? prod.variants : [{ name: 'Estándar', extra: 0 }];
    const extras = Array.isArray(prod.extras) ? prod.extras : [];
    const inCartQty = getCart().filter((c) => c.productId === prod.id).reduce((s, c) => s + c.qty, 0);
    let selectedVariantIdx = 0;
    const selectedExtras = new Set();
    let qty = 1;
    let handle = null;

    const noteInput = el('textarea', {
      class: 'textarea', maxlength: 180,
      placeholder: state.mode === 'food' ? 'Ej: sin cebolla, salsa aparte...' : 'Ej: color preferido o dedicatoria...'
    });
    const qtyValEl = el('span', { class: 'stepper-val' }, '1');
    const ctaText = el('span', {}, '');

    const calcUnit = () => {
      const vExtra = Number(variants[selectedVariantIdx]?.extra) || 0;
      let exSum = 0;
      selectedExtras.forEach((i) => { exSum += Number(extras[i]?.price) || 0; });
      return round2(prod.price + vExtra + exSum);
    };
    const refreshTotal = () => {
      qtyValEl.textContent = String(qty);
      ctaText.textContent = `Agregar · ${formatCurrency(calcUnit() * qty)}`;
    };

    const variantBtns = variants.map((v, idx) => el('button', {
      type: 'button', class: `option-pill ${idx === 0 ? 'is-selected' : ''}`,
      onClick: () => {
        selectedVariantIdx = idx;
        variantBtns.forEach((b, bi) => b.classList.toggle('is-selected', bi === idx));
        refreshTotal();
      }
    },
      el('strong', { style: { fontSize: '0.88rem' } }, v.name),
      el('span', { style: { fontSize: '0.78rem', color: 'var(--text-muted)' } }, v.extra > 0 ? `+${formatCurrency(v.extra)}` : 'Precio base')
    ));

    const extrasEl = extras.length ? el('div', { class: 'option-group' },
      el('div', { class: 'field-label' }, 'Extras opcionales'),
      ...extras.map((ex, idx) => {
        const cb = el('input', {
          type: 'checkbox',
          onChange: () => { cb.checked ? selectedExtras.add(idx) : selectedExtras.delete(idx); refreshTotal(); }
        });
        return el('label', { class: 'extra-row' },
          el('div', { style: { display: 'flex', alignItems: 'center', gap: '10px' } }, cb, el('span', { style: { fontSize: '0.9rem', fontWeight: '600' } }, ex.name)),
          el('span', { style: { fontSize: '0.85rem', fontWeight: '700', color: 'var(--accent)' } }, ex.price > 0 ? `+${formatCurrency(ex.price)}` : 'Gratis')
        );
      })
    ) : null;

    const content = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '14px' } },
      el('div', { style: { background: prod.gradient, borderRadius: 'var(--radius-md)', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', color: '#fff' } },
        createArtIcon(prod.art, 50),
        el('div', { style: { minWidth: '0' } },
          el('div', { style: { fontSize: '0.74rem', opacity: '0.9', fontWeight: '700', textTransform: 'uppercase' } }, prod.category),
          el('div', { style: { fontSize: '1.15rem', fontWeight: '800' } }, prod.name),
          el('div', { style: { fontSize: '0.94rem', fontWeight: '700', marginTop: '2px' } }, `Desde ${formatCurrency(prod.price)}`)
        )
      ),
      el('p', { style: { margin: '0', fontSize: '0.9rem', color: 'var(--text-muted)' } }, prod.description),
      inCartQty > 0 ? el('span', { class: 'badge badge-info', style: { alignSelf: 'flex-start' } }, `Ya tienes ${inCartQty} en tu pedido`) : null,
      el('div', { class: 'option-group' },
        el('div', { class: 'field-label' }, state.mode === 'food' ? 'Elige tamaño / presentación' : 'Elige variante'),
        el('div', { class: 'option-grid' }, ...variantBtns)
      ),
      extrasEl,
      el('div', { class: 'field' }, el('label', {}, 'Notas especiales (opcional)'), noteInput)
    );

    const stepper = el('div', { class: 'stepper' },
      el('button', { type: 'button', class: 'btn btn-ghost btn-icon', 'aria-label': 'Disminuir', onClick: () => { if (qty > 1) { qty -= 1; refreshTotal(); } } }, ICONS.minus(17)),
      qtyValEl,
      el('button', { type: 'button', class: 'btn btn-ghost btn-icon', 'aria-label': 'Aumentar', onClick: () => { if (qty < 50) { qty += 1; refreshTotal(); } } }, ICONS.plus(17))
    );

    const addBtn = el('button', {
      type: 'button', class: 'btn btn-primary', style: { flex: '1', minWidth: '170px' },
      onClick: () => {
        const chosenVariant = variants[selectedVariantIdx]?.name || 'Estándar';
        const chosenExtras = Array.from(selectedExtras).sort((a, b) => a - b).map((i) => extras[i].name);
        const note = noteInput.value.trim();
        const unitPrice = calcUnit();
        const sig = `${prod.id}|${chosenVariant}|${chosenExtras.join(',')}|${note}`;
        const cart = getCart();
        const existing = cart.find((c) => c.sig === sig);
        if (existing) existing.qty = Math.min(50, existing.qty + qty);
        else cart.push({ lineId: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, sig, productId: prod.id, name: prod.name, variant: chosenVariant, extras: chosenExtras, note, qty, unitPrice });
        state.guide.addedItem = true;
        persist.cart();
        persist.guide();
        if (handle) handle.close();
        renderAll(false, true);
        S.showToast(`Agregado: ${prod.name}`, 'success');
      }
    }, ctaText);

    refreshTotal();
    handle = S.openModal({ title: 'Personalizar producto', content, footer: [stepper, addBtn] });
  }

  function formatOrderWhatsApp(order, store) {
    const lines = [
      `*Nuevo pedido ${order.id}*`,
      `Negocio: ${store.name}`,
      `Cliente: ${order.customerName}`,
      `Entrega: ${order.deliveryType === 'delivery' ? `Delivery (${order.address})` : 'Retiro en tienda'}`,
      `Pago: ${order.paymentMethod}`,
      '', '*Detalle:*'
    ];
    order.items.forEach((it) => {
      const ex = it.extras?.length ? ` + ${it.extras.join(', ')}` : '';
      lines.push(`• ${it.qty}x ${it.name} (${it.variant}${ex}) — ${formatCurrency(it.unitPrice * it.qty)}`);
      if (it.note) lines.push(`  Nota: ${it.note}`);
    });
    lines.push('', `Subtotal: ${formatCurrency(order.subtotal)}`);
    if (order.deliveryType === 'delivery') lines.push(`Delivery: ${formatCurrency(order.deliveryFee)}`);
    lines.push(`*Total: ${formatCurrency(order.total)}*`);
    if (order.notes) lines.push(`Observaciones: ${order.notes}`);
    return lines.join('\n');
  }

  function formatStatusWhatsApp(order, store) {
    const map = {
      'Pendiente': `Recibimos tu pedido *${order.id}* en *${store.name}*. En breve comenzaremos a atenderlo.`,
      'En preparación': `Tu pedido *${order.id}* ya está *en preparación* en *${store.name}*.`,
      'Listo': order.deliveryType === 'delivery'
        ? `Tu pedido *${order.id}* está *listo* y pronto saldrá hacia (${order.address}).`
        : `Tu pedido *${order.id}* está *listo para retirar* en *${store.name}* (${store.address}).`,
      'Entregado': `Tu pedido *${order.id}* fue marcado como *entregado*. Gracias por preferir *${store.name}*.`
    };
    return [
      `Hola ${order.customerName},`,
      map[order.status] || `Actualización de tu pedido *${order.id}*: ${order.status}.`,
      '', `Resumen: ${order.items.map((i) => `${i.qty}x ${i.name}`).join(', ')}`,
      `Total: *${formatCurrency(order.total)}* (${order.paymentMethod})`
    ].join('\n');
  }

  function openCartDrawer() {
    const store = getStore();
    const deliveryFeeVal = clampNonNeg(store.deliveryFee);
    const formState = { deliveryType: 'delivery', name: '', paymentMethod: 'Efectivo', address: '', notes: '' };
    const bodyWrap = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '14px' } });
    const confirmBtn = el('button', { type: 'button', class: 'btn btn-wa', style: { flex: '1' } },
      ICONS.wa(18), store.isOpen ? 'Confirmar pedido' : 'Confirmar (programado)'
    );
    let drawer = null;
    let nameInputEl = null;
    let addrInputEl = null;

    function isLineBlocked(line) {
      const match = getProducts().find((p) => p.id === line.productId);
      return !match || !match.available;
    }

    function renderDrawerContent() {
      clear(bodyWrap);
      const cart = getCart();
      if (!cart.length) {
        confirmBtn.disabled = true;
        bodyWrap.appendChild(el('div', { class: 'empty-state' },
          ICONS.cart(42), el('strong', {}, 'Tu pedido está vacío'),
          el('span', { style: { fontSize: '0.86rem' } }, 'Cierra esta ventana y toca cualquier producto para agregarlo.')
        ));
        return;
      }
      confirmBtn.disabled = false;

      const listHeader = el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
        el('strong', {}, `Productos (${cart.reduce((s, i) => s + i.qty, 0)})`),
        el('button', {
          type: 'button', class: 'btn btn-ghost btn-sm', style: { color: 'var(--danger)' },
          onClick: async () => {
            if (!await S.confirmDialog({ title: 'Vaciar pedido', message: 'Se quitarán todos los productos seleccionados.', confirmText: 'Sí, vaciar', danger: true })) return;
            state.cart[state.mode] = []; persist.cart(); renderAll(false, true); renderDrawerContent();
          }
        }, ICONS.trash(15), 'Vaciar')
      );

      const itemsEl = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '8px' } },
        ...cart.map((line) => {
          const blocked = isLineBlocked(line);
          return el('div', { class: `cart-line ${blocked ? 'is-unavailable' : ''}` },
            el('div', { class: 'cart-line-top' },
              el('div', { style: { minWidth: '0' } },
                el('strong', { style: { fontSize: '0.92rem' } }, line.name),
                el('div', { class: 'cart-line-meta' }, `${line.variant}${line.extras.length ? ` · + ${line.extras.join(', ')}` : ''}`),
                line.note ? el('div', { class: 'cart-line-meta' }, `Nota: ${line.note}`) : null,
                blocked ? el('span', { class: 'badge badge-danger', style: { marginTop: '4px' } }, 'Agotado o eliminado — quítalo para continuar') : null
              ),
              el('strong', { style: { fontSize: '0.94rem', whiteSpace: 'nowrap' } }, formatCurrency(line.unitPrice * line.qty))
            ),
            el('div', { class: 'cart-line-bottom' },
              el('div', { class: 'stepper' },
                el('button', { type: 'button', class: 'btn btn-ghost btn-icon', 'aria-label': 'Restar uno', onClick: () => {
                  if (line.qty > 1) line.qty -= 1;
                  else state.cart[state.mode] = cart.filter((c) => c.lineId !== line.lineId);
                  persist.cart(); renderAll(false, true); renderDrawerContent();
                } }, ICONS.minus(15)),
                el('span', { class: 'stepper-val' }, String(line.qty)),
                el('button', { type: 'button', class: 'btn btn-ghost btn-icon', 'aria-label': 'Sumar uno', onClick: () => {
                  if (line.qty < 50) line.qty += 1;
                  persist.cart(); renderAll(false, true); renderDrawerContent();
                } }, ICONS.plus(15))
              ),
              el('button', { type: 'button', class: 'btn btn-ghost btn-sm', onClick: () => {
                state.cart[state.mode] = cart.filter((c) => c.lineId !== line.lineId);
                persist.cart(); renderAll(false, true); renderDrawerContent();
              } }, ICONS.trash(16), 'Quitar')
            )
          );
        })
      );

      addrInputEl = el('input', {
        id: 'co-addr', class: 'input', maxlength: 140,
        placeholder: 'Ej: Calle Los Pinos #12, portón gris',
        value: formState.address,
        onInput: (e) => { formState.address = e.target.value; S.clearFieldError(addrInputEl); }
      });
      const addressField = el('div', { class: 'field', style: { display: formState.deliveryType === 'delivery' ? 'flex' : 'none' } },
        el('label', { for: 'co-addr' }, 'Dirección o referencia de entrega *'),
        addrInputEl,
        el('span', { class: 'field-hint' }, 'Puedes poner cualquier dirección inventada para probar.')
      );

      nameInputEl = el('input', {
        id: 'co-name', class: 'input', maxlength: 80,
        placeholder: 'Ej: María López',
        value: formState.name,
        onInput: (e) => { formState.name = e.target.value; S.clearFieldError(nameInputEl); }
      });

      const totalsBox = el('div', { class: 'totals-box' });
      const refreshTotals = () => {
        clear(totalsBox);
        const subtotal = round2(getCart().reduce((s, i) => s + i.unitPrice * i.qty, 0));
        const fee = formState.deliveryType === 'delivery' ? deliveryFeeVal : 0;
        totalsBox.append(
          el('div', { class: 'totals-row' }, el('span', {}, 'Subtotal'), el('span', {}, formatCurrency(subtotal))),
          el('div', { class: 'totals-row' }, el('span', {}, formState.deliveryType === 'delivery' ? 'Delivery' : 'Retiro en tienda'), el('span', {}, fee > 0 ? formatCurrency(fee) : 'Gratis')),
          el('div', { class: 'totals-row is-grand' }, el('span', {}, 'Total a pagar'), el('span', {}, formatCurrency(subtotal + fee)))
        );
      };

      const checkoutForm = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px', paddingTop: '8px', borderTop: '1px solid var(--border)' } },
        el('strong', {}, 'Completa tus datos de prueba'),
        el('div', { class: 'field' },
          el('label', { for: 'co-name' }, 'Tu nombre *'),
          nameInputEl,
          el('span', { class: 'field-hint' }, 'Solo para simular el pedido; no se envía fuera de tu navegador.')
        ),
        el('div', { class: 'two-col' },
          el('div', { class: 'field' },
            el('label', { for: 'co-delivery' }, '¿Cómo lo recibes?'),
            el('select', { id: 'co-delivery', class: 'select', value: formState.deliveryType, onChange: (e) => {
              formState.deliveryType = e.target.value;
              addressField.style.display = formState.deliveryType === 'delivery' ? 'flex' : 'none';
              if (formState.deliveryType !== 'delivery') S.clearFieldError(addrInputEl);
              refreshTotals();
            } },
              el('option', { value: 'delivery' }, `A domicilio (${deliveryFeeVal > 0 ? formatCurrency(deliveryFeeVal) : 'Gratis'})`),
              el('option', { value: 'pickup' }, 'Retirar en el local (Gratis)')
            )
          ),
          el('div', { class: 'field' },
            el('label', { for: 'co-pay' }, 'Forma de pago'),
            el('select', { id: 'co-pay', class: 'select', value: formState.paymentMethod, onChange: (e) => { formState.paymentMethod = e.target.value; } },
              el('option', { value: 'Efectivo' }, 'Efectivo'),
              el('option', { value: 'Transferencia' }, 'Transferencia'),
              el('option', { value: 'Tarjeta' }, 'Tarjeta')
            )
          )
        ),
        addressField,
        el('div', { class: 'field' },
          el('label', { for: 'co-notes' }, 'Indicaciones extra (opcional)'),
          el('textarea', { id: 'co-notes', class: 'textarea', maxlength: 200, placeholder: 'Ej: pago con billete de 20, tocar el timbre...', value: formState.notes, onInput: (e) => { formState.notes = e.target.value; } })
        )
      );

      refreshTotals();
      bodyWrap.append(listHeader, itemsEl, checkoutForm, totalsBox);
    }

    confirmBtn.addEventListener('click', () => {
      const cart = getCart();
      if (!cart.length) return;
      S.clearFormErrors(bodyWrap);

      const unavailable = cart.find(isLineBlocked);
      if (unavailable) {
        renderDrawerContent();
        S.showToast(`"${unavailable.name}" está agotado. Pulsa "Quitar" en la fila roja.`, 'warning', 3600);
        return;
      }

      const cleanName = formState.name.trim();
      const cleanAddr = formState.address.trim();
      if (!cleanName) {
        S.setFieldError(nameInputEl, 'Falta tu nombre (ej: María López).');
        nameInputEl.focus(); nameInputEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      if (formState.deliveryType === 'delivery' && !cleanAddr) {
        S.setFieldError(addrInputEl, 'Escribe una dirección o cambia a "Retirar en el local".');
        addrInputEl.focus(); addrInputEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      const subtotal = round2(cart.reduce((s, i) => s + i.unitPrice * i.qty, 0));
      const deliveryFee = formState.deliveryType === 'delivery' ? deliveryFeeVal : 0;
      state.seq += 1;
      const order = {
        id: `WO-${state.seq}`, mode: state.mode, createdAt: new Date().toISOString(), status: 'Pendiente',
        customerName: cleanName, deliveryType: formState.deliveryType,
        address: formState.deliveryType === 'delivery' ? cleanAddr : '',
        paymentMethod: formState.paymentMethod, notes: formState.notes.trim(),
        items: cart.map((c) => ({ name: c.name, variant: c.variant, extras: [...c.extras], qty: c.qty, unitPrice: c.unitPrice, note: c.note })),
        subtotal, deliveryFee, total: round2(subtotal + deliveryFee)
      };

      state.orders.unshift(order);
      state.cart[state.mode] = [];
      state.lastOrderId = order.id;
      state.guide.placedOrder = true;
      persist.seq(); persist.orders(); persist.cart(); persist.lastOrder(); persist.guide();
      if (drawer) drawer.close();
      renderAll(false, true);
      S.showToast(`¡Pedido ${order.id} enviado! Pulsa "Panel Dueño" arriba para recibirlo.`, 'success', 4000);

      S.openWhatsAppModal({
        title: `¡Pedido ${order.id} recibido!`,
        subtitle: 'Ya llegó al "Panel Dueño" (arriba verás un aviso rojo). Así recibiría el negocio tu mensaje:',
        message: formatOrderWhatsApp(order, store)
      });
    });

    renderDrawerContent();
    drawer = S.openDrawer({
      title: 'Tu pedido', content: bodyWrap,
      footer: [el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => drawer && drawer.close() }, 'Seguir viendo'), confirmBtn]
    });
  }

  function renderClientView(animate = true) {
    const store = getStore();
    const products = getProducts();
    const categories = ['Todos', ...Array.from(new Set(products.map((p) => p.category)))];
    if (!categories.includes(state.category)) state.category = 'Todos';

    const wrap = el('div', { class: animate ? 'view-enter' : '' });
    const guideEl = renderGuideCard();
    if (guideEl) wrap.appendChild(guideEl);

    const avatarEl = store.customBrand
      ? el('div', { class: 'store-avatar is-initials' }, getInitials(store.name))
      : el('div', { class: 'store-avatar' }, state.mode === 'food' ? ICONS.utensils(28) : ICONS.bag(28));

    const hero = el('section', { class: 'store-hero' },
      el('div', { class: 'store-identity' },
        avatarEl,
        el('div', { style: { minWidth: '0' } },
          el('h1', { class: 'store-name' }, store.name),
          el('p', { class: 'store-tagline' }, store.tagline),
          el('div', { class: 'store-meta' },
            el('span', { class: `badge ${store.isOpen ? 'badge-success' : 'badge-danger'}` },
              el('span', { class: `pulse-dot ${store.isOpen ? 'is-live' : ''}` }),
              store.isOpen ? 'Abierto ahora' : 'Cerrado'
            ),
            el('span', { class: 'store-meta-item' }, ICONS.clock(14), store.hours),
            el('span', { class: 'store-meta-item' }, ICONS.mapPin(14), store.address)
          )
        )
      ),
      el('div', { class: 'hero-actions' },
        el('button', { type: 'button', class: 'btn btn-primary btn-sm', onClick: openBrandSetupModal }, ICONS.edit(16), 'Ponle tu marca'),
        el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: openQRModal }, ICONS.qr(16), 'Ver QR')
      )
    );

    wrap.appendChild(hero);
    if (!store.isOpen) {
      wrap.appendChild(el('div', { class: 'closed-banner', role: 'status' },
        ICONS.alert(18),
        'Este negocio figura como cerrado ahora mismo. Igual puedes armar pedidos para probar cómo se programan.'
      ));
    }
    const tracker = renderLastOrderTracker();
    if (tracker) wrap.appendChild(tracker);

    const gridWrap = el('div', { class: 'product-grid' });
    const populateGrid = (reanimate = false) => {
      clear(gridWrap);
      if (reanimate) void gridWrap.offsetWidth;
      const q = state.search.trim().toLowerCase();
      const cart = getCart();
      const filtered = products.filter((p) =>
        (state.category === 'Todos' || p.category === state.category) &&
        (!q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))
      );

      if (!filtered.length) {
        gridWrap.appendChild(el('div', { class: 'card empty-state anim-fade-up', style: { gridColumn: '1 / -1' } },
          ICONS.search(36), el('strong', {}, 'No encontramos productos con ese filtro'),
          el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: resetCatalogFilters }, 'Ver todo el catálogo')
        ));
        return;
      }

      filtered.forEach((p, idx) => {
        const qtyInCart = cart.filter((c) => c.productId === p.id).reduce((s, c) => s + c.qty, 0);
        const openIfAvail = () => { if (p.available) openProductDetailModal(p); };
        gridWrap.appendChild(el('article', {
          class: `card product-card anim-fade-up ${!p.available ? 'is-soldout' : ''}`, style: { '--i': idx }
        },
          el('div', { class: `product-art ${p.available ? 'is-clickable' : ''}`, style: { background: p.gradient }, onClick: openIfAvail },
            el('div', { class: 'product-art-badges' },
              !p.available ? el('span', { class: 'badge badge-danger' }, 'Agotado') : null,
              p.available && qtyInCart > 0 ? el('span', { class: 'badge badge-info' }, `${qtyInCart} en pedido`) : null,
              p.available && p.featured && qtyInCart === 0 ? el('span', { class: 'badge', style: { background: 'rgba(15,23,42,0.78)', color: '#fff' } }, 'Popular') : null
            ),
            createArtIcon(p.art, 46)
          ),
          el('div', { class: 'product-content' },
            el('span', { class: 'product-cat' }, p.category),
            el('h2', {
              class: `product-title ${p.available ? 'is-clickable' : ''}`,
              role: p.available ? 'button' : undefined,
              tabindex: p.available ? '0' : undefined,
              onClick: openIfAvail,
              onKeydown: (e) => { if (p.available && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openIfAvail(); } }
            }, p.name),
            el('p', { class: 'product-desc' }, p.description),
            el('div', { class: 'product-footer' },
              el('span', { class: 'product-price' }, formatCurrency(p.price)),
              el('button', {
                type: 'button', class: `btn btn-sm ${p.available ? 'btn-primary' : 'btn-secondary'}`,
                disabled: !p.available, onClick: openIfAvail
              }, p.available ? [ICONS.plus(15), 'Agregar'] : 'Agotado')
            )
          )
        ));
      });
    };

    const searchInput = el('input', {
      type: 'search', class: 'input', 'aria-label': 'Buscar producto',
      placeholder: state.mode === 'food' ? 'Buscar por nombre (ej: pizza, burger, combo...)' : 'Buscar por nombre (ej: gorra, taza, regalo...)',
      value: state.search,
      onInput: S.debounce(() => {
        if (!searchInput.isConnected) return;
        const nextQ = searchInput.value;
        if (nextQ === state.search) return;
        state.search = nextQ;
        populateGrid(true);
      }, 140)
    });

    const catRow = el('div', { class: 'cat-scroll', role: 'tablist', 'aria-label': 'Filtrar por categoría' });
    const catBtns = categories.map((cat) => el('button', {
      type: 'button', role: 'tab', 'aria-selected': String(state.category === cat),
      class: `cat-chip ${state.category === cat ? 'is-active' : ''}`,
      onClick: () => {
        if (state.category === cat) return;
        state.category = cat;
        catBtns.forEach((b, i) => {
          const active = categories[i] === cat;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        populateGrid(true);
      }
    }, cat));
    catRow.append(...catBtns);

    const resetCatalogFilters = () => {
      state.search = '';
      state.category = 'Todos';
      searchInput.value = '';
      catBtns.forEach((b, i) => {
        const active = categories[i] === 'Todos';
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      if (catRow.scrollTo) catRow.scrollTo({ left: 0, behavior: 'smooth' });
      else catRow.scrollLeft = 0;
      populateGrid(true);
    };

    wrap.append(el('div', { class: 'catalog-tools' }, el('div', { class: 'search-box' }, el('span', { class: 'search-icon' }, ICONS.search(18)), searchInput), catRow), gridWrap);
    populateGrid();
    appRoot.appendChild(wrap);
    renderFabCart(false);
  }

  // vista admin
  function buildDynamicRowsEditor(initialRows, { namePh, pricePh, priceKey, addLabel }) {
    const rows = initialRows.map((r) => ({ name: r.name || '', val: String(r[priceKey] ?? 0) }));
    const listEl = el('div', { class: 'dyn-list' });

    const renderRows = () => {
      clear(listEl);
      if (!rows.length) {
        listEl.appendChild(el('span', { class: 'field-hint' }, 'Ninguno agregado todavía.'));
        return;
      }
      rows.forEach((row, idx) => {
        const nIn = el('input', { type: 'text', class: 'input', maxlength: 40, placeholder: namePh, value: row.name, onInput: (e) => { row.name = e.target.value; } });
        const pIn = el('input', { type: 'number', class: 'input', min: '0', step: '0.25', placeholder: pricePh, value: row.val, onInput: (e) => { row.val = e.target.value; } });
        const delBtn = el('button', {
          type: 'button', class: 'btn btn-danger btn-icon', 'aria-label': 'Quitar fila',
          onClick: () => { rows.splice(idx, 1); renderRows(); }
        }, ICONS.trash(15));
        listEl.appendChild(el('div', { class: 'dyn-row' }, nIn, pIn, delBtn));
      });
    };

    renderRows();
    const wrap = el('div', { class: 'field' },
      listEl,
      el('button', {
        type: 'button', class: 'btn btn-secondary btn-sm', style: { alignSelf: 'flex-start' },
        onClick: () => { rows.push({ name: '', val: '0' }); renderRows(); }
      }, ICONS.plus(15), addLabel)
    );
    return {
      node: wrap,
      getValues: () => rows.map((r) => ({ name: r.name.trim(), [priceKey]: clampNonNeg(parseFloat(r.val) || 0) })).filter((x) => x.name)
    };
  }

  function openProductFormModal(existing = null) {
    const isEdit = Boolean(existing);
    let handle = null;
    const categories = Array.from(new Set(getProducts().map((p) => p.category)));

    const nameIn = el('input', { class: 'input', maxlength: 80, value: existing?.name || '', placeholder: 'Ej: Pizza Hawaiana' });
    const catIn = el('input', { class: 'input', maxlength: 40, list: 'wo-cat-list', value: existing?.category || categories[0] || '', placeholder: 'Ej: Pizzas' });
    const datalist = el('datalist', { id: 'wo-cat-list' }, ...categories.map((c) => el('option', { value: c })));
    const priceIn = el('input', { class: 'input', type: 'number', min: '0', step: '0.01', placeholder: '0.00', value: existing ? String(existing.price) : '' });
    const descIn = el('textarea', { class: 'textarea', maxlength: 200, value: existing?.description || '', placeholder: 'Cuenta brevemente qué incluye...' });
    const artSel = el('select', { class: 'select', value: existing?.art || (state.mode === 'food' ? 'pizza' : 'gift') }, ...Object.entries(ART_KEYS).map(([k, lbl]) => el('option', { value: k }, lbl)));
    const gradSel = el('select', { class: 'select', value: existing?.gradient || GRADIENT_PRESETS[0].value }, ...GRADIENT_PRESETS.map((g) => el('option', { value: g.value }, g.label)));
    const availChk = el('input', { type: 'checkbox', checked: existing ? Boolean(existing.available) : true, style: { width: '18px', height: '18px', accentColor: 'var(--accent)' } });
    const featChk = el('input', { type: 'checkbox', checked: Boolean(existing?.featured), style: { width: '18px', height: '18px', accentColor: 'var(--accent)' } });

    [nameIn, catIn, priceIn].forEach((inp) => inp.addEventListener('input', () => S.clearFieldError(inp)));

    const variantsEditor = buildDynamicRowsEditor(
      existing?.variants?.length ? existing.variants : [{ name: 'Estándar', extra: 0 }],
      { namePh: 'Ej: Grande / Talla M', pricePh: '+ Extra', priceKey: 'extra', addLabel: 'Añadir tamaño o variante' }
    );
    const extrasEditor = buildDynamicRowsEditor(
      existing?.extras || [],
      { namePh: 'Ej: Queso extra / Caja regalo', pricePh: 'Precio', priceKey: 'price', addLabel: 'Añadir extra opcional' }
    );

    const content = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } },
      el('div', { class: 'field' }, el('label', {}, 'Nombre del producto *'), nameIn),
      el('div', { class: 'two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Categoría *'), catIn, datalist),
        el('div', { class: 'field' }, el('label', {}, `Precio base (${getStore().currency || '$'}) *`), priceIn)
      ),
      el('div', { class: 'two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Icono'), artSel),
        el('div', { class: 'field' }, el('label', {}, 'Color de fondo'), gradSel)
      ),
      el('div', { class: 'field' }, el('label', {}, 'Descripción corta'), descIn),
      el('div', { style: { display: 'flex', gap: '18px', flexWrap: 'wrap' } },
        el('label', { style: { display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '0.88rem' } }, availChk, 'Disponible para la venta'),
        el('label', { style: { display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '0.88rem' } }, featChk, 'Mostrar etiqueta "Popular"')
      ),
      el('div', { class: 'field' },
        el('div', { class: 'field-label' }, 'Tamaños o variantes (opcional: monto extra sobre el precio base)'),
        variantsEditor.node
      ),
      el('div', { class: 'field' },
        el('div', { class: 'field-label' }, 'Extras opcionales (nombre y precio adicional)'),
        extrasEditor.node
      )
    );

    const saveBtn = el('button', {
      type: 'button', class: 'btn btn-primary',
      onClick: () => {
        S.clearFormErrors(content);
        const cleanName = nameIn.value.trim();
        const cleanCat = catIn.value.trim();
        const priceVal = parseFloat(priceIn.value);
        if (!cleanName) { S.setFieldError(nameIn, 'Escribe un nombre para el producto.'); nameIn.focus(); return; }
        if (!cleanCat) { S.setFieldError(catIn, 'Elige o escribe una categoría.'); catIn.focus(); return; }
        if (!Number.isFinite(priceVal) || priceVal < 0) { S.setFieldError(priceIn, 'Ingresa un precio válido (0 o mayor).'); priceIn.focus(); return; }

        const variants = variantsEditor.getValues();
        const payload = {
          id: existing ? existing.id : `${state.mode[0]}-${Date.now()}`,
          name: cleanName, category: cleanCat, price: round2(priceVal), description: descIn.value.trim(),
          art: artSel.value, gradient: gradSel.value, available: availChk.checked, featured: featChk.checked,
          variants: variants.length ? variants : [{ name: 'Estándar', extra: 0 }],
          extras: extrasEditor.getValues()
        };
        const list = getProducts();
        if (isEdit) {
          const idx = list.findIndex((p) => p.id === existing.id);
          if (idx !== -1) list[idx] = payload;
        } else list.unshift(payload);
        persist.products();
        if (handle) handle.close();
        renderAll(false, true);
        S.showToast(isEdit ? 'Producto actualizado.' : 'Producto agregado al catálogo.', 'success');
      }
    }, isEdit ? 'Guardar cambios' : 'Crear producto');

    handle = S.openModal({
      title: isEdit ? 'Editar producto' : 'Agregar nuevo producto', content,
      footer: [el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => handle && handle.close() }, 'Cancelar'), saveBtn]
    });
  }

  function renderAdminOrdersTab(container) {
    const modeOrders = getModeOrders();
    const filterRow = el('div', { class: 'cat-scroll', style: { marginBottom: '10px' } });
    ['Todas', ...ORDER_STATUSES].forEach((st) => filterRow.appendChild(el('button', {
      type: 'button', class: `cat-chip ${state.adminOrderFilter === st ? 'is-active' : ''}`,
      onClick: () => { state.adminOrderFilter = st; renderAll(false, true); }
    }, st)));

    const filtered = state.adminOrderFilter === 'Todas' ? modeOrders : modeOrders.filter((o) => o.status === state.adminOrderFilter);
    container.append(
      el('div', { class: 'section-bar' },
        el('strong', { style: { fontSize: '1.02rem' } }, `Pedidos recibidos (${filtered.length})`),
        el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: switchRole }, 'Probar nuevo pedido')
      ),
      el('p', { class: 'tab-hint' }, 'Aquí llegan los pedidos de la Vista Cliente. Cambia su estado con un clic o pulsa "Avisar por WhatsApp".'),
      filterRow
    );

    if (!filtered.length) {
      container.appendChild(el('div', { class: 'card empty-state' }, ICONS.list(34), el('strong', {}, 'No hay pedidos en este filtro'), el('span', { style: { fontSize: '0.85rem' } }, 'Cambia a Vista Cliente y realiza una orden de prueba.')));
      return;
    }

    const list = el('div', { class: 'order-list' });
    filtered.forEach((order, idx) => {
      const sIdx = Math.max(0, ORDER_STATUSES.indexOf(order.status));
      const nextStatus = ORDER_STATUSES[sIdx + 1] || null;
      const statusSel = el('select', {
        class: 'select', value: order.status, 'aria-label': `Estado de ${order.id}`,
        style: { width: 'auto', minWidth: '150px', minHeight: '40px', padding: '6px 10px', fontSize: '0.84rem' },
        onChange: (e) => { order.status = e.target.value; persist.orders(); renderAll(false, true); S.showToast(`${order.id} → ${order.status}`, 'success'); }
      }, ...ORDER_STATUSES.map((st) => el('option', { value: st }, st)));

      list.appendChild(el('article', { class: 'card order-card anim-fade-up', style: { '--i': idx } },
        el('div', { class: 'order-head' },
          el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } },
            el('span', { class: 'order-code' }, order.id),
            el('span', { class: `badge ${STATUS_BADGE[order.status] || 'badge-neutral'}` }, order.status),
            el('span', { class: 'badge badge-neutral' }, order.deliveryType === 'delivery' ? 'Delivery' : 'Retiro')
          ),
          el('span', { style: { fontSize: '0.78rem', color: 'var(--text-muted)' } }, formatDate(order.createdAt))
        ),
        el('div', { class: 'status-track', style: { '--steps': 4 }, 'aria-hidden': 'true' },
          ...ORDER_STATUSES.map((_, i) => el('span', { class: `status-seg ${i <= sIdx ? 'is-done' : ''}` }))
        ),
        el('div', { style: { display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '6px', fontSize: '0.9rem' } },
          el('div', {},
            el('strong', {}, order.customerName),
            el('div', { style: { fontSize: '0.8rem', color: 'var(--text-muted)' } }, `${order.paymentMethod}${order.address ? ` · ${order.address}` : ''}`)
          ),
          el('strong', { style: { fontSize: '1.08rem' } }, formatCurrency(order.total))
        ),
        el('div', { class: 'order-items-box' },
          ...order.items.map((it) => el('div', {}, `${it.qty}x ${it.name} (${it.variant}${it.extras?.length ? ` + ${it.extras.join(', ')}` : ''})${it.note ? ` — "${it.note}"` : ''}`)),
          order.notes ? el('div', { style: { color: 'var(--warning)', fontWeight: '600', marginTop: '4px' } }, `Obs: ${order.notes}`) : null
        ),
        el('div', { class: 'order-actions' },
          el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } },
            statusSel,
            nextStatus ? el('button', { type: 'button', class: 'btn btn-primary btn-sm', onClick: () => {
              order.status = nextStatus; persist.orders(); renderAll(false, true); S.showToast(`${order.id} avanzado a ${nextStatus}.`, 'success');
            } }, `→ ${nextStatus}`) : null
          ),
          el('button', { type: 'button', class: 'btn btn-wa btn-sm', onClick: () => S.openWhatsAppModal({
            title: `Avisar por WhatsApp · ${order.id}`,
            subtitle: `Mensaje listo según el estado "${order.status}".`,
            message: formatStatusWhatsApp(order, getStore())
          }) }, ICONS.wa(16), 'Avisar por WhatsApp')
        )
      ));
    });
    container.appendChild(list);
  }

  function renderAdminProductsTab(container) {
    const products = getProducts();
    container.append(
      el('div', { class: 'section-bar' },
        el('strong', { style: { fontSize: '1.02rem' } }, `Catálogo (${products.length} productos)`),
        el('button', { type: 'button', class: 'btn btn-primary btn-sm', onClick: () => openProductFormModal(null) }, ICONS.plus(16), 'Nuevo producto')
      ),
      el('p', { class: 'tab-hint' }, 'Activa o apaga un producto al instante: si lo apagas, aparecerá como "Agotado" en la Vista Cliente.')
    );
    const list = el('div', { class: 'admin-prod-list' });
    products.forEach((p, idx) => {
      list.appendChild(el('div', { class: 'card admin-prod-row anim-fade-up', style: { '--i': idx } },
        el('div', { class: 'admin-prod-info' },
          el('div', { class: 'admin-thumb', style: { background: p.gradient } }, createArtIcon(p.art, 24)),
          el('div', { class: 'admin-prod-meta' },
            el('div', { style: { fontWeight: '700', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, p.name),
            el('div', { style: { fontSize: '0.8rem', color: 'var(--text-muted)' } }, `${p.category} · ${formatCurrency(p.price)}`)
          )
        ),
        el('div', { class: 'admin-prod-actions' },
          el('div', { class: 'switch-wrap' },
            el('button', {
              type: 'button', class: 'switch', role: 'switch', 'aria-checked': String(Boolean(p.available)),
              'aria-label': `Disponibilidad de ${p.name}`,
              onClick: () => { p.available = !p.available; persist.products(); renderAll(false, true); S.showToast(`${p.name}: ${p.available ? 'Disponible' : 'Agotado'}.`, p.available ? 'success' : 'warning'); }
            }),
            el('span', { class: 'admin-prod-status', style: { color: p.available ? 'var(--success)' : 'var(--danger)' } }, p.available ? 'Disponible' : 'Agotado')
          ),
          el('button', { type: 'button', class: 'btn btn-secondary btn-icon', 'aria-label': `Editar ${p.name}`, onClick: () => openProductFormModal(p) }, ICONS.edit(16)),
          el('button', {
            type: 'button', class: 'btn btn-danger btn-icon', 'aria-label': `Eliminar ${p.name}`,
            onClick: async () => {
              if (!await S.confirmDialog({ title: 'Eliminar producto', message: `¿Eliminar "${p.name}" del catálogo?`, confirmText: 'Eliminar', danger: true })) return;
              state.products[state.mode] = products.filter((x) => x.id !== p.id);
              persist.products(); renderAll(false, true); S.showToast('Producto eliminado.', 'info');
            }
          }, ICONS.trash(16))
        )
      ));
    });
    container.appendChild(list);
  }

  function renderAdminSettingsTab(container) {
    const store = getStore();
    const nameIn = el('input', { class: 'input', maxlength: 60, value: store.name, placeholder: 'Ej: Pizzería El Sol' });
    const tagIn = el('input', { class: 'input', maxlength: 110, value: store.tagline, placeholder: 'Promesa corta de tu negocio' });
    const hoursIn = el('input', { class: 'input', maxlength: 60, value: store.hours, placeholder: 'Ej: Lun–Dom · 10:00 a 22:00' });
    const addrIn = el('input', { class: 'input', maxlength: 120, value: store.address, placeholder: 'Dirección o zona' });
    const feeIn = el('input', { class: 'input', type: 'number', min: '0', step: '0.25', value: String(store.deliveryFee), placeholder: '0' });
    const currSel = el('select', { class: 'select', value: store.currency || '$' },
      ...CURRENCIES.map((c) => el('option', { value: c.symbol }, c.label))
    );
    const brandSel = el('select', { class: 'select', value: store.brandColor || 'auto' },
      ...BRAND_COLORS.map((c) => el('option', { value: c.id }, c.label))
    );
    const defModeSel = el('select', { class: 'select', value: state.storeSettings.defaultMode },
      el('option', { value: 'food' }, 'Restaurante'),
      el('option', { value: 'retail' }, 'Tienda / Catálogo')
    );
    const openChk = el('input', { type: 'checkbox', checked: Boolean(store.isOpen), style: { width: '18px', height: '18px', accentColor: 'var(--success)' } });

    nameIn.addEventListener('input', () => S.clearFieldError(nameIn));
    feeIn.addEventListener('input', () => S.clearFieldError(feeIn));

    const formCard = el('div', { class: 'card', style: { padding: '18px', display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '14px' } },
      el('strong', { style: { fontSize: '1.02rem' } }, `Ajustes rápidos · ${state.mode === 'food' ? 'Restaurante' : 'Tienda / Catálogo'}`),
      el('div', { class: 'two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Nombre del negocio *'), nameIn),
        el('div', { class: 'field' }, el('label', {}, 'Costo de Delivery (0 = gratis)'), feeIn)
      ),
      el('div', { class: 'two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Moneda'), currSel),
        el('div', { class: 'field' }, el('label', {}, 'Color de marca'), brandSel)
      ),
      el('div', { class: 'field' }, el('label', {}, 'Subtítulo / promesa corta'), tagIn),
      el('div', { class: 'two-col' },
        el('div', { class: 'field' }, el('label', {}, 'Horario'), hoursIn),
        el('div', { class: 'field' }, el('label', {}, 'Vista inicial por defecto'), defModeSel)
      ),
      el('div', { class: 'field' }, el('label', {}, 'Dirección o referencia'), addrIn),
      el('label', { style: { display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem' } }, openChk, 'Negocio abierto actualmente'),
      el('div', { style: { display: 'flex', justifyContent: 'flex-end', marginTop: '6px' } },
        el('button', { type: 'button', class: 'btn btn-primary', onClick: () => {
          S.clearFormErrors(formCard);
          const feeVal = feeIn.value.trim() === '' ? 0 : parseFloat(feeIn.value);
          if (!nameIn.value.trim()) { S.setFieldError(nameIn, 'El nombre no puede quedar vacío.'); nameIn.focus(); return; }
          if (!Number.isFinite(feeVal) || feeVal < 0) { S.setFieldError(feeIn, 'Ingresa un monto válido (0 o mayor).'); feeIn.focus(); return; }

          store.name = nameIn.value.trim();
          store.tagline = tagIn.value.trim();
          store.hours = hoursIn.value.trim();
          store.address = addrIn.value.trim();
          store.deliveryFee = round2(feeVal);
          store.isOpen = openChk.checked;
          store.currency = currSel.value;
          store.brandColor = brandSel.value;
          store.customBrand = true;
          state.storeSettings.defaultMode = defModeSel.value;
          state.guide.branded = true;
          persist.settings(); persist.guide();
          renderAll(false, true);
          S.showToast('Ajustes guardados y aplicados.', 'success');
        } }, ICONS.check(17), 'Guardar ajustes')
      )
    );
    container.appendChild(formCard);
  }

  function renderAdminQRTab(container) {
    const card = buildQRCardNode(getStore());
    container.append(
      el('div', { class: 'section-bar' },
        el('strong', { style: { fontSize: '1.02rem' } }, 'Tarjeta QR imprimible'),
        el('button', { type: 'button', class: 'btn btn-primary btn-sm', onClick: () => S.printNode(card, 'print-card') }, ICONS.print(16), 'Imprimir tarjeta QR')
      ),
      el('p', { class: 'tab-hint' }, 'Al imprimir solo saldrá esta tarjeta limpia en blanco, lista para colocar en mesas o mostrador.'),
      el('div', { class: 'qr-card-wrap' }, card)
    );
  }

  function renderAdminView(animate = true) {
    clear(fabRoot);
    const wrap = el('div', { class: animate ? 'view-enter' : '' });
    const modeOrders = getModeOrders();
    const todayKey = new Date().toDateString();
    const ordersToday = modeOrders.filter((o) => new Date(o.createdAt).toDateString() === todayKey);
    const totalSales = round2(modeOrders.reduce((s, o) => s + (Number(o.total) || 0), 0));
    const pendingCount = modeOrders.filter((o) => o.status === 'Pendiente').length;
    const prepCount = modeOrders.filter((o) => o.status === 'En preparación').length;
    const freq = {};
    modeOrders.forEach((o) => o.items.forEach((it) => { freq[it.name] = (freq[it.name] || 0) + (Number(it.qty) || 0); }));
    const topEntry = Object.entries(freq).sort((a, b) => b[1] - a[1])[0];

    const kpis = el('section', { class: 'kpi-grid', 'aria-label': 'Indicadores clave' },
      el('div', { class: 'card kpi-card' }, el('div', { class: 'kpi-label' }, 'Pedidos hoy'), el('div', { class: 'kpi-value' }, String(ordersToday.length)), el('div', { class: 'kpi-sub' }, `${modeOrders.length} en historial`)),
      el('div', { class: 'card kpi-card' }, el('div', { class: 'kpi-label' }, 'Total ventas'), el('div', { class: 'kpi-value' }, formatCurrency(totalSales)), el('div', { class: 'kpi-sub' }, state.mode === 'food' ? 'Restaurante' : 'Tienda / Catálogo')),
      el('div', { class: 'card kpi-card' }, el('div', { class: 'kpi-label' }, 'Por atender'), el('div', { class: 'kpi-value' }, String(pendingCount)), el('div', { class: 'kpi-sub' }, `En preparación: ${prepCount}`)),
      el('div', { class: 'card kpi-card' }, el('div', { class: 'kpi-label' }, 'Más vendido'), el('div', { class: 'kpi-value', style: { fontSize: '1.02rem' }, title: topEntry ? topEntry[0] : '—' }, topEntry ? topEntry[0] : '—'), el('div', { class: 'kpi-sub' }, topEntry ? `${topEntry[1]} und.` : 'Sin ventas'))
    );

    const tabs = [
      { id: 'orders', label: `Pedidos (${pendingCount + prepCount})`, icon: ICONS.list(16) },
      { id: 'products', label: 'Productos', icon: ICONS.box(16) },
      { id: 'settings', label: 'Ajustes', icon: ICONS.settings(16) },
      { id: 'qr', label: 'Tarjeta QR', icon: ICONS.qr(16) }
    ];
    const tabBar = el('nav', { class: 'admin-tabs', role: 'tablist' },
      ...tabs.map((t) => el('button', {
        type: 'button', role: 'tab', 'aria-selected': String(state.adminTab === t.id),
        class: `admin-tab ${state.adminTab === t.id ? 'is-active' : ''}`,
        onClick: () => {
          state.adminTab = t.id;
          if (t.id === 'orders') markOrdersSeen();
          renderAll(false, false);
        }
      }, t.icon, t.label))
    );

    const body = el('div', {});
    if (state.adminTab === 'orders') renderAdminOrdersTab(body);
    else if (state.adminTab === 'products') renderAdminProductsTab(body);
    else if (state.adminTab === 'settings') renderAdminSettingsTab(body);
    else renderAdminQRTab(body);

    wrap.append(kpis, tabBar, body);
    appRoot.appendChild(wrap);
  }

  function renderAll(animate = false, preserveScroll = false) {
    const sy = preserveScroll ? window.scrollY : 0;
    document.body.dataset.mode = state.mode;
    const brand = getStore().brandColor || 'auto';
    if (brand === 'auto') delete document.body.dataset.brand;
    else document.body.dataset.brand = brand;
    renderTopbar();
    renderModeBar();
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
