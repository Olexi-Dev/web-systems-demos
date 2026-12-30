// Ubicación: hub.js
(function () {
  'use strict';

  const S = window.Shared;
  const { el, clear, svg, ICONS } = S;

  const topbarRoot = document.getElementById('hub-topbar');
  const appRoot = document.getElementById('app-root');
  const footerRoot = document.getElementById('hub-footer');

  const FILTERS = [
    { id: 'all', es: 'Todos (5)', en: 'All (5)' },
    { id: 'sales', es: 'Ventas y pedidos', en: 'Sales & Orders' },
    { id: 'ops', es: 'Agenda y taller', en: 'Booking & Repair' },
    { id: 'crm', es: 'Gestión CRM', en: 'CRM Pipeline' }
  ];

  const UI = {
    pageTitle: {
      es: 'Sistemas Web · Catálogo Interactivo',
      en: 'Web Systems · Interactive Catalog'
    },
    metaDesc: {
      es: 'Catálogo interactivo de 5 sistemas web de gestión comercial y operativa: pedidos, inventario y caja, agenda de turnos, CRM y órdenes de taller.',
      en: 'Interactive catalog of 5 business web systems for sales and operations: orders, inventory & POS, bookings, CRM, and repair tracking.'
    },
    brand: { es: 'Sistemas Web', en: 'Web Systems' },
    badge: { es: '5 Demos en vivo', en: '5 Live Demos' },
    eyebrow: {
      es: 'Portafolio interactivo · Vista previa funcional',
      en: 'Interactive portfolio · Functional preview'
    },
    heroTitle: {
      es: 'Sistemas web interactivos para gestión comercial y operativa',
      en: 'Interactive web systems for sales and daily operations'
    },
    heroSub: {
      es: 'Explora 5 soluciones diseñadas para flujos reales de negocio: pedidos, inventario, reservas, CRM y taller técnico. Cambia tema, idioma y navega entre aplicaciones desde el menú superior.',
      en: 'Explore 5 solutions built for real business workflows: orders, inventory, bookings, CRM, and repair tracking. Switch theme, language, and move between apps from the top menu.'
    },
    chips: {
      es: ['Ejecución local en navegador', 'Sin registro ni instalación', 'Móvil y escritorio'],
      en: ['Runs locally in browser', 'No sign-up or setup', 'Mobile & desktop']
    },
    openDemo: { es: 'Probar sistema', en: 'Launch preview' },
    infoBadge: { es: 'Guía rápida', en: 'Quick guide' },
    infoTitle: { es: 'Cómo evaluar este catálogo', en: 'How to evaluate this catalog' },
    infoItems: {
      es: [
        ['Navegación directa:', ' dentro de cada sistema, usa el menú superior para cambiar al instante entre las 5 aplicaciones.'],
        ['Edición libre:', ' agrega registros, aplica filtros o genera comprobantes; tus cambios se conservan en el almacenamiento local de tu navegador.'],
        ['Restablecer entorno:', ' pulsa Reiniciar dentro de cada aplicación para restaurar los datos iniciales de ejemplo en un clic.'],
        ['Mensajes y cobros:', ' operan en modo simulación segura; no se realizan envíos ni transacciones reales.']
      ],
      en: [
        ['Direct switching:', ' inside any system, use the top dropdown menu to jump instantly between all 5 apps.'],
        ['Full interaction:', ' add records, test filters, or generate receipts; all changes stay locally in your browser storage.'],
        ['Reset environment:', ' click Reset inside any app to restore the original sample dataset in one click.'],
        ['Messages & payments:', ' run in safe preview mode; no real messages or financial transactions are sent.']
      ]
    },
    infoNote: {
      es: 'Entorno de evaluación en el navegador. La implementación en producción para equipos y múltiples dispositivos integra servidor backend y base de datos dedicada.',
      en: 'Browser-based evaluation environment. Production deployments for teams and multiple devices run on a dedicated backend server and database.'
    },
    footer: {
      es: 'Catálogo interactivo de sistemas web · Entorno local de evaluación sin registro, envíos ni cobros reales.',
      en: 'Interactive web systems catalog · Local evaluation environment with no sign-up, real messages, or live payments.'
    },
    backTop: { es: '↑ Volver arriba', en: '↑ Back to top' }
  };

  let activeFilter = 'all';
  let revealObserver = null;
  let hasRevealedHero = false;
  let themeBtnRef = null;

  const arrowIcon = () => svg('0 0 24 24', [['path', { d: 'M5 12h14M13 5l7 7-7 7' }]], { size: 16 });

  function getAccentForTheme(demo) {
    const dark = S.getTheme() === 'dark';
    return {
      bg: dark ? demo.accentDark : demo.accent,
      ink: dark ? '#080f18' : '#ffffff'
    };
  }

  function syncThemeBtn() {
    if (!themeBtnRef) return;
    const dark = S.getTheme() === 'dark';
    const label = dark
      ? S.t('Cambiar a tema claro', 'Switch to light theme')
      : S.t('Cambiar a tema oscuro', 'Switch to dark theme');
    clear(themeBtnRef);
    themeBtnRef.appendChild(dark ? ICONS.sun(18) : ICONS.moon(18));
    themeBtnRef.setAttribute('aria-label', label);
    themeBtnRef.title = label;
  }

  function applyThemeToLiveCards() {
    const dark = S.getTheme() === 'dark';
    const demos = S.getDemoCatalog();

    document.querySelectorAll('.hub-shot-img').forEach((img) => {
      const target = dark ? img.dataset.dark : img.dataset.light;
      if (target && img.getAttribute('src') !== target) {
        img.closest('.hub-shot')?.classList.remove('is-broken');
        img.setAttribute('src', target);
      }
    });

    document.querySelectorAll('.hub-card[data-slug]').forEach((card) => {
      const d = demos.find((x) => x.slug === card.dataset.slug);
      if (!d) return;
      const a = getAccentForTheme(d);
      card.style.setProperty('--demo-accent', a.bg);
      card.style.setProperty('--demo-accent-ink', a.ink);
    });
  }

  function setupScrollReveal(scope = document) {
    if (revealObserver) revealObserver.disconnect();
    const targets = Array.from(scope.querySelectorAll('[data-reveal]:not(.is-visible)'));
    if (!targets.length) return;

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof IntersectionObserver !== 'function') {
      targets.forEach((n) => n.classList.add('is-visible'));
      return;
    }

    document.documentElement.classList.add('js-reveal-ready');
    revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });

    targets.forEach((n) => revealObserver.observe(n));
  }

  function renderTopbar() {
    const lang = S.getLang();
    clear(topbarRoot);

    const langBtn = el('button', {
      type: 'button',
      class: 'btn btn-ghost btn-sm lang-toggle-btn',
      title: lang === 'es' ? 'Switch to English' : 'Cambiar a Español',
      'aria-label': lang === 'es' ? 'Switch language to English' : 'Cambiar idioma a Español',
      onClick: () => S.toggleLang()
    }, ICONS.globe(15), lang.toUpperCase());

    themeBtnRef = el('button', {
      type: 'button',
      class: 'btn btn-ghost btn-icon',
      onClick: () => {
        S.toggleTheme();
        syncThemeBtn();
        applyThemeToLiveCards();
      }
    });
    syncThemeBtn();

    topbarRoot.appendChild(el('div', { class: 'hub-wrap hub-topbar-inner' },
      el('a', { href: '#top', class: 'hub-brand' },
        el('span', { class: 'hub-mark' }, ICONS.grid(16)),
        el('span', { class: 'hub-brand-name' }, UI.brand[lang]),
        el('span', { class: 'hub-brand-pill' }, UI.badge[lang])
      ),
      el('div', { class: 'hub-nav-actions' }, langBtn, themeBtnRef)
    ));
  }

  function buildDemoCard(demo, index, globalIdx) {
    const lang = S.getLang();
    const dark = S.getTheme() === 'dark';
    const colors = getAccentForTheme(demo);
    const lightSrc = `./assets/img/${demo.imgBase}-light.webp`;
    const darkSrc = `./assets/img/${demo.imgBase}-dark.webp`;
    const mainHref = S.buildDemoUrl(`./demos/${demo.slug}/index.html`, lang);

    const shotWrap = el('a', {
      href: mainHref, class: 'hub-shot', 'aria-label': `${UI.openDemo[lang]}: ${demo.title}`
    });
    const img = el('img', {
      class: 'hub-shot-img',
      src: dark ? darkSrc : lightSrc,
      dataset: { light: lightSrc, dark: darkSrc },
      alt: `${demo.title} — ${demo.niche[lang]}`,
      width: '800', height: '500',
      loading: index < 2 ? 'eager' : 'lazy',
      decoding: 'async'
    });
    if (index === 0) img.setAttribute('fetchpriority', 'high');
    img.addEventListener('error', () => shotWrap.classList.add('is-broken'));

    shotWrap.append(
      img,
      el('div', { class: 'hub-shot-fallback', 'aria-hidden': 'true' },
        ICONS.grid(26),
        el('span', {}, demo.title)
      ),
      el('span', { class: 'hub-shot-index' }, String(globalIdx + 1).padStart(2, '0'))
    );

    const quickRow = (Array.isArray(demo.quickViews) && demo.quickViews.length)
      ? el('div', { class: 'hub-quick-row' },
          ...demo.quickViews.map((qv) => el('a', {
            href: S.buildDemoUrl(`./demos/${demo.slug}/index.html`, lang, { role: qv.role }),
            class: 'hub-quick-btn'
          }, qv[lang]))
        )
      : null;

    return el('article', {
      class: 'hub-card',
      dataset: { slug: demo.slug, reveal: '1' },
      style: {
        '--demo-accent': colors.bg,
        '--demo-accent-ink': colors.ink,
        '--reveal-delay': `${Math.min(index * 55, 220)}ms`
      }
    },
      shotWrap,
      el('div', { class: 'hub-card-body' },
        el('span', { class: 'hub-niche' }, demo.niche[lang]),
        el('h2', { class: 'hub-card-title' }, demo.title),
        el('p', { class: 'hub-card-desc' }, demo.desc[lang]),
        el('div', { class: 'hub-tags' }, ...demo.tags[lang].map((tg) => el('span', { class: 'hub-tag' }, tg))),
        el('div', { class: 'hub-card-actions' },
          el('a', { href: mainHref, class: 'hub-cta' }, UI.openDemo[lang], arrowIcon()),
          quickRow
        )
      )
    );
  }

  function buildInfoCard(delayMs) {
    const lang = S.getLang();
    return el('article', {
      class: 'hub-card hub-info-card',
      dataset: { reveal: '1' },
      style: { '--reveal-delay': `${delayMs}ms` }
    },
      el('div', { class: 'hub-info-body' },
        el('span', { class: 'hub-niche', style: { '--demo-accent': 'var(--hub-text)' } }, UI.infoBadge[lang]),
        el('h2', { class: 'hub-card-title' }, UI.infoTitle[lang]),
        el('ul', { class: 'hub-info-list' },
          ...UI.infoItems[lang].map(([bold, rest]) => el('li', {}, el('strong', {}, bold), rest))
        ),
        el('div', { class: 'hub-info-note' }, UI.infoNote[lang])
      )
    );
  }

  function renderMain(runReveal = true) {
    const lang = S.getLang();
    const allDemos = S.getDemoCatalog();
    const visibleDemos = activeFilter === 'all' ? allDemos : allDemos.filter((d) => d.group === activeFilter);
    clear(appRoot);

    const grid = el('section', { class: 'hub-grid', 'aria-label': UI.brand[lang] },
      ...visibleDemos.map((d, i) => buildDemoCard(d, i, allDemos.findIndex((x) => x.slug === d.slug))),
      activeFilter === 'all' ? buildInfoCard(240) : null
    );

    const hero = el('section', {
      class: `hub-hero ${hasRevealedHero || !runReveal ? 'is-visible' : ''}`,
      dataset: { reveal: '1' }
    },
      el('div', { class: 'hub-eyebrow' }, UI.eyebrow[lang]),
      el('h1', { class: 'hub-title' }, UI.heroTitle[lang]),
      el('p', { class: 'hub-subtitle' }, UI.heroSub[lang]),
      el('div', { class: 'hub-meta-chips' },
        ...UI.chips[lang].map((label) => el('span', { class: 'hub-chip' }, ICONS.check(13), label))
      )
    );

    const wrap = el('div', { class: 'hub-wrap', id: 'top' },
      hero,
      el('nav', { class: 'hub-filters', 'aria-label': S.t('Filtrar sistemas', 'Filter systems') },
        ...FILTERS.map((f) => el('button', {
          type: 'button',
          class: `hub-filter-btn ${activeFilter === f.id ? 'is-active' : ''}`,
          'aria-pressed': activeFilter === f.id ? 'true' : 'false',
          onClick: () => {
            if (activeFilter === f.id) return;
            activeFilter = f.id;
            renderMain(true);
          }
        }, f[lang]))
      ),
      grid
    );

    appRoot.appendChild(wrap);
    if (runReveal) {
      setupScrollReveal(wrap);
      hasRevealedHero = true;
    } else {
      wrap.querySelectorAll('[data-reveal]').forEach((n) => n.classList.add('is-visible'));
    }
  }

  function renderFooter() {
    const lang = S.getLang();
    clear(footerRoot);
    footerRoot.appendChild(el('div', { class: 'hub-wrap hub-footer-inner' },
      el('span', {}, UI.footer[lang]),
      el('a', { href: '#top', class: 'hub-top-link' }, UI.backTop[lang])
    ));
  }

  function renderAll(runReveal = true) {
    const lang = S.getLang();
    document.title = UI.pageTitle[lang];
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', UI.metaDesc[lang]);
    renderTopbar();
    renderMain(runReveal);
    renderFooter();
  }

  window.addEventListener('hub:langchange', () => renderAll(false));
  window.addEventListener('storage', (e) => {
    if (e.key === 'hub_v1_theme') {
      syncThemeBtn();
      applyThemeToLiveCards();
    }
  });

  renderAll(true);
})();
