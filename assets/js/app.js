/* TEEZROX INDUSTRIAL CONFIGURE — app.js
   Application shell: navigation, hash router, dashboard, technical drawings workspace and startup. */
(function () {
  const U = TZ.util;

  const ICONS = {
    dashboard: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    catalogue: '<path d="M12 3 21 7.5v9L12 21 3 16.5v-9z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>',
    configurator: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    drawings: '<path d="M3 21h18M5 21V8l7-5 7 5v13"/><path d="M9 21v-6h6v6M9 11h6"/>',
    quotation: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h7M9 8h3"/>',
    export: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
    saved: '<path d="M6 3h12v18l-6-4-6 4z"/>',
    enquiries: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    manage: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3.9a7 7 0 0 0-2-1.2L14.2 3h-4l-.4 2.6a7 7 0 0 0-2 1.2l-2.3-.9-2 3.4 2 1.5A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.5 2 3.4 2.3-.9a7 7 0 0 0 2 1.2l.4 2.6h4l.4-2.6a7 7 0 0 0 2-1.2l2.3.9 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z"/>'
  };
  function icon(name) {
    return '<svg class="nav-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || '') + '</svg>';
  }

  const NAV = [
    { path: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
    { path: '/catalogue', label: 'Product Catalogue', icon: 'catalogue' },
    { path: '/configurator', label: 'Product Configurator', icon: 'configurator' },
    { path: '/drawings', label: 'Technical Drawings', icon: 'drawings' },
    { path: '/quotation', label: 'Price & Quotation Builder', icon: 'quotation' },
    { path: '/export', label: 'Export Documentation', icon: 'export' },
    { path: '/saved', label: 'Saved Configurations', icon: 'saved' },
    { path: '/enquiries', label: 'Customer Enquiries', icon: 'enquiries' },
    { path: '/manage', label: 'Catalogue Management', icon: 'manage' },
    { path: '/settings', label: 'Company Settings', icon: 'settings' }
  ];

  function renderNav() {
    const nav = U.$('#nav');
    nav.innerHTML = NAV.map(function (n) {
      return '<a class="nav-item" href="#' + n.path + '" data-path="' + n.path + '">' + icon(n.icon) +
        '<span class="nav-label">' + U.esc(n.label) + '</span><span class="nav-count" data-count="' + n.path + '"></span></a>';
    }).join('');
  }

  function updateCounts() {
    const set = function (path, val) {
      const el = U.$('[data-count="' + path + '"]');
      if (el) el.textContent = val ? String(val) : '';
    };
    const openEnq = TZ.db.state.enquiries.filter(function (e) { return e.status !== 'Closed'; }).length;
    set('/catalogue', TZ.db.enabledProducts().length);
    set('/saved', TZ.db.state.configurations.length);
    set('/enquiries', openEnq);
    set('/quotation', TZ.db.state.quotations.length);
  }

  function updateChrome() {
    const st = TZ.db.state.settings;
    const cur = U.$('#tb-currency');
    if (cur) cur.textContent = 'CURRENCY · ' + (st.displayCurrency || 'INR');
    const d = U.$('#tb-date');
    if (d) d.textContent = U.fmtDate(U.todayISO());
    updateCounts();
  }

  /* ================= DASHBOARD ================= */
  function donut(data, centerTop, centerSub) {
    const total = data.reduce(function (s, d) { return s + d.value; }, 0) || 1;
    const C = 2 * Math.PI * 44;
    let off = 0;
    const circles = data.filter(function (d) { return d.value > 0; }).map(function (d) {
      const len = C * d.value / total;
      const el = '<circle cx="60" cy="60" r="44" fill="none" stroke="' + d.color + '" stroke-width="14" stroke-dasharray="' + len.toFixed(2) + ' ' + (C - len).toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '" transform="rotate(-90 60 60)"/>';
      off += len;
      return el;
    }).join('');
    return '<svg viewBox="0 0 120 120" width="138" height="138" style="flex:0 0 138px" role="img" aria-label="Enquiry pipeline">' +
      '<circle cx="60" cy="60" r="44" fill="none" stroke="#161b26" stroke-width="14"/>' + circles +
      '<text x="60" y="58" text-anchor="middle" fill="#f3f5fa" font-size="21" font-weight="700">' + centerTop + '</text>' +
      '<text x="60" y="72" text-anchor="middle" fill="#8d95a9" font-size="7" letter-spacing="1.3">' + U.esc(centerSub) + '</text></svg>';
  }

  function barChart(data) {
    const W = 560, H = 196, padL = 38, padB = 26, padT = 18;
    const max = Math.max(1, Math.max.apply(null, data.map(function (d) { return d.value; })));
    const n = data.length || 1;
    const slot = (W - padL - 10) / n;
    const bw = Math.min(44, slot * 0.52);
    let s = '';
    const ticks = [];
    if (max <= 4) { for (let t = 1; t <= max; t++) ticks.push(t); }
    else { for (let i = 1; i <= 3; i++) ticks.push(Math.round(max * i / 3)); }
    ticks.forEach(function (tv) {
      const y = H - padB - (H - padB - padT) * (tv / max);
      s += '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - 6) + '" y2="' + y + '" stroke="#161b26" stroke-width="1"/>' +
        '<text x="' + (padL - 6) + '" y="' + (y + 3) + '" text-anchor="end" class="chart-txt">' + tv + '</text>';
    });
    s += '<line x1="' + padL + '" y1="' + (H - padB) + '" x2="' + (W - 6) + '" y2="' + (H - padB) + '" class="chart-axis"/>';
    data.forEach(function (d, i) {
      const h = (H - padB - padT) * (d.value / max);
      const x = padL + slot * i + (slot - bw) / 2;
      const y = H - padB - h;
      s += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(h, 1).toFixed(1) + '" rx="3" class="chart-bar"/>';
      if (d.value > 0) s += '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (y - 6).toFixed(1) + '" text-anchor="middle" class="chart-val">' + d.value + '</text>';
      s += '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (H - 9) + '" text-anchor="middle" class="chart-txt">' + U.esc(d.label) + '</text>';
    });
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" class="chart-svg" role="img" aria-label="Quotation activity chart">' + s + '</svg>';
  }

  function dashboard(view) {
    const db = TZ.db;
    const st = db.state.settings;
    const cur = st.displayCurrency || 'INR';
    const prods = db.state.products;
    const cfgs = db.state.configurations;
    const quotes = db.state.quotations;
    const enqs = db.state.enquiries;

    const quotedINR = quotes.reduce(function (s, q) { return s + (Number(q.pricing && q.pricing.totalINR) || 0); }, 0);
    const openEnq = enqs.filter(function (e) { return e.status !== 'Closed' && e.status !== 'Confirmed'; }).length;
    const intlCount = cfgs.filter(function (c) { return c.customer && c.customer.type === 'International'; }).length;

    const catCounts = db.state.categories.map(function (c) {
      return { id: c.id, name: c.name, value: prods.filter(function (p) { return p.category === c.id; }).length };
    });
    const maxCat = Math.max(1, Math.max.apply(null, catCounts.map(function (c) { return c.value; })));

    const colors = { 'New': '#4da3ff', 'Under Review': '#f5a524', 'Engineering Review': '#9b6bff', 'Quotation Sent': '#c9d1e0', 'Negotiation': '#ff9f43', 'Confirmed': '#2ecc8f', 'Closed': '#626b7f' };
    const pipeline = db.STATUSES.map(function (s) {
      return { name: s, value: enqs.filter(function (e) { return (e.status || 'New') === s; }).length, color: colors[s] };
    });

    /* quotation activity, last 6 months */
    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
      months.push({ key: key, label: U.monthLabel(key), value: quotes.filter(function (q) { return U.monthKey(q.date) === key; }).length });
    }

    /* popular categories by activity (configs + quotations + enquiries) */
    const prodCat = function (productId) { const p = db.product(productId); return p ? p.category : null; };
    const pop = db.state.categories.map(function (c) {
      let n = 0;
      cfgs.forEach(function (x) { if (prodCat(x.productId) === c.id) n++; });
      quotes.forEach(function (x) { if (prodCat(x.productId) === c.id) n++; });
      enqs.forEach(function (x) { const q = quotes.find(function (y) { return y.id === x.quoteId; }); if (q && prodCat(q.productId) === c.id) n++; });
      return { name: c.name, value: n };
    }).sort(function (a, b) { return b.value - a.value; }).slice(0, 6);
    const maxPop = Math.max(1, Math.max.apply(null, pop.map(function (c) { return c.value; })));

    const recentEnq = enqs.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }).slice(0, 5);
    const recentCfg = cfgs.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }).slice(0, 5);
    const recentQuotes = quotes.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }).slice(0, 5);

    const kpi = function (label, value, sub, small) {
      return '<div class="kpi"><div class="kpi-label"><span>' + U.esc(label) + '</span></div><div class="kpi-value' + (small ? ' small' : '') + '">' + value + '</div><div class="kpi-sub">' + U.esc(sub) + '</div></div>';
    };

    view.innerHTML =
      '<div class="page-head"><div>' +
        '<h2 class="page-title">Business Dashboard <span class="badge badge-amber">DEMONSTRATION DATA</span></h2>' +
        '<p class="page-sub">Overview of the demonstration catalogue, configurator activity, enquiry pipeline and quotation register. Every figure on this page is generated demonstration data stored in this browser — it is not real company performance.</p>' +
      '</div><div class="page-actions">' +
        '<a class="btn btn-outline" href="#/catalogue">Browse catalogue</a>' +
        '<a class="btn btn-primary" href="#/configurator">Start a configuration</a>' +
      '</div></div>' +

      '<div class="kpi-grid">' +
        kpi('Products in catalogue', prods.length, prods.filter(function (p) { return p.enabled !== false; }).length + ' enabled · demo catalogue') +
        kpi('Product categories', db.state.categories.length, 'machine, mould, screw, recycling, pipe, auxiliary') +
        kpi('Saved configurations', cfgs.length, intlCount + ' international · demonstration records') +
        kpi('Generated quotations', quotes.length, 'Quotation register · demo') +
        kpi('Open enquiries', openEnq, 'of ' + enqs.length + ' total enquiries') +
        kpi('Quoted value', U.money(TZ.pricing.convert(quotedINR, cur, st), cur), 'Total demo quotation value (' + cur + ')', true) +
      '</div>' +

      '<div class="dash-grid">' +
        '<div class="panel"><div class="panel-head"><div class="panel-title"><span class="dot"></span>Catalogue coverage — products by category</div><span class="badge badge-dim">DEMO DATA</span></div>' +
          '<div class="bar-list">' + catCounts.map(function (c) {
            return '<div class="bar-row"><span class="bar-name">' + U.esc(c.name) + '</span><div class="bar-track"><div class="bar-fill" style="width:' + Math.round(c.value / maxCat * 100) + '%"></div></div><span class="bar-val">' + c.value + '</span></div>';
          }).join('') + '</div>' +
          '<p class="demo-note">Number of demonstration products in each product family.</p>' +
        '</div>' +
        '<div class="panel"><div class="panel-head"><div class="panel-title"><span class="dot"></span>Enquiry pipeline</div><span class="badge badge-dim">DEMO DATA</span></div>' +
          '<div class="donut-wrap">' + donut(pipeline, enqs.length, 'ENQUIRIES') +
            '<div class="legend">' + pipeline.map(function (p) {
              return '<div class="legend-item"><span class="legend-swatch" style="background:' + p.color + '"></span>' + U.esc(p.name) + '<b>' + p.value + '</b></div>';
            }).join('') + '</div>' +
          '</div>' +
          '<p class="demo-note">Enquiries by status across the demonstration pipeline.</p>' +
        '</div>' +
      '</div>' +

      '<div class="dash-grid">' +
        '<div class="panel"><div class="panel-head"><div class="panel-title"><span class="dot"></span>Quotation activity — last 6 months</div><span class="badge badge-dim">DEMO DATA</span></div>' +
          barChart(months) +
          '<p class="demo-note">Number of demonstration quotations generated per month.</p>' +
        '</div>' +
        '<div class="panel"><div class="panel-head"><div class="panel-title"><span class="dot"></span>Popular product categories</div><span class="badge badge-dim">DEMO DATA</span></div>' +
          '<div class="bar-list">' + pop.map(function (c) {
            return '<div class="bar-row"><span class="bar-name">' + U.esc(c.name) + '</span><div class="bar-track"><div class="bar-fill" style="width:' + Math.round(c.value / maxPop * 100) + '%"></div></div><span class="bar-val">' + c.value + '</span></div>';
          }).join('') + '</div>' +
          '<p class="demo-note">Configurations, quotations and enquiries raised per product family.</p>' +
        '</div>' +
      '</div>' +

      '<div class="dash-grid">' +
        '<div class="panel"><div class="panel-head"><div class="panel-title"><span class="dot"></span>Recent customer enquiries</div><a class="btn btn-ghost btn-sm" href="#/enquiries">Open register →</a></div>' +
          (recentEnq.length ? '<div class="table-wrap"><table class="table"><thead><tr><th>Enquiry</th><th>Customer</th><th>Product</th><th class="t-right">Value</th><th>Status</th></tr></thead><tbody>' +
            recentEnq.map(function (e) {
              return '<tr><td class="mono">' + U.esc(e.ref) + '<div class="t-sub">' + U.fmtDate(e.date) + '</div></td>' +
                '<td><div class="t-strong">' + U.esc(e.company || '—') + '</div><div class="t-sub">' + U.esc(e.country || '') + (e.type === 'International' ? ' · Export' : ' · Domestic') + '</div></td>' +
                '<td>' + U.esc(e.productName) + '</td><td class="t-right mono nowrap">' + U.money(e.amount, e.currency || 'INR') + '</td>' +
                '<td>' + TZ.customers.statusBadge(e.status) + '</td></tr>';
            }).join('') + '</tbody></table></div>' : U.emptyState('✉', 'No enquiries yet', 'Generate a quotation to create the first enquiry record.')) +
        '</div>' +
        '<div class="panel"><div class="panel-head"><div class="panel-title"><span class="dot"></span>Recent quotation activity</div><a class="btn btn-ghost btn-sm" href="#/saved">Saved configurations →</a></div>' +
          (recentQuotes.length ? '<div class="feed">' + recentQuotes.map(function (q) {
            return '<div class="feed-item"><div class="feed-ico">QT</div><div class="feed-main"><div class="feed-title">' + U.esc(q.quoteNo) + ' · ' + U.esc((q.customer && q.customer.company) || '—') + '</div><div class="feed-sub">' + U.esc(q.productName) + ' · ' + U.fmtDate(q.date) + '</div></div>' +
              '<div class="feed-right"><div class="mono">' + U.money(q.pricing.totalDisp, q.pricing.currency) + '</div><div style="margin-top:3px">' + TZ.customers.statusBadge(q.status) + '</div></div></div>';
          }).join('') + '</div>' : U.emptyState('◈', 'No quotations yet', 'Use the Price & Quotation Builder to generate a quotation.')) +
        '</div>' +
      '</div>' +

      '<div class="panel" style="margin-top:16px"><div class="panel-head"><div class="panel-title"><span class="dot"></span>Recently configured products</div><a class="btn btn-ghost btn-sm" href="#/saved">All saved configurations →</a></div>' +
        (recentCfg.length ? '<div class="table-wrap"><table class="table"><thead><tr><th>Reference</th><th>Date</th><th>Customer / project</th><th>Product</th><th>Dimensions (mm)</th><th class="t-right">Value</th><th>Status</th></tr></thead><tbody>' +
          recentCfg.map(function (c) {
            return '<tr><td class="mono t-strong">' + U.esc(c.ref) + '</td><td class="nowrap">' + U.fmtDate(c.date) + '</td>' +
              '<td>' + U.esc((c.customer && c.customer.company) || c.customerName || '—') + '</td><td>' + U.esc(c.productName) + '</td>' +
              '<td class="mono">' + (c.dims ? c.dims.W + ' × ' + c.dims.H + ' × ' + c.dims.L : '—') + '</td>' +
              '<td class="t-right mono nowrap">' + U.money(c.priceINR, 'INR') + '</td><td>' + TZ.customers.statusBadge(c.status) + '</td></tr>';
          }).join('') + '</tbody></table></div>' : U.emptyState('◫', 'No saved configurations yet', 'Open the Product Configurator, customise a product and press "Save configuration".')) +
      '</div>' +
      '<p class="demo-note" style="margin-top:14px">TEEZROX INDUSTRIAL SYSTEMS — DEMONSTRATION CATALOGUE. All statistics, products and prices shown in this application are fictional demonstration data for presentation purposes.</p>';
  }

  /* ================= TECHNICAL DRAWINGS WORKSPACE ================= */
  const drawState = { view: 'all' };

  function drawingsView(view) {
    const db = TZ.db;
    const enabled = db.enabledProducts();
    if (!enabled.length) {
      view.innerHTML = '<div class="panel">' + U.emptyState('▦', 'No products available', 'Enable a product in Catalogue Management to see technical drawings.', '<a class="btn btn-primary" href="#/manage">Open Catalogue Management</a>') + '</div>';
      return;
    }
    if (!TZ.session.productId || !db.product(TZ.session.productId)) TZ.session.setProduct(enabled[0].id);
    const p = TZ.session.product();
    const D = TZ.session.dims();
    const ref = TZ.draw.ref(p);

    const groups = db.state.categories.map(function (c) {
      const items = enabled.filter(function (x) { return x.category === c.id; });
      if (!items.length) return '';
      return '<optgroup label="' + U.esc(c.name) + '">' + items.map(function (x) {
        return '<option value="' + U.esc(x.id) + '"' + (x.id === p.id ? ' selected' : '') + '>' + U.esc(x.name) + '</option>';
      }).join('') + '</optgroup>';
    }).join('');

    let stage = '';
    if (drawState.view === 'all') stage = TZ.draw.renderAll(p, D);
    else stage = '<figure class="dwg-fig">' + TZ.draw.render(p, drawState.view, D) + '</figure>';

    view.innerHTML =
      '<div class="page-head"><div>' +
        '<h2 class="page-title">Technical Drawings <span class="badge badge-amber">DEMONSTRATION DRAWING — NOT FOR MANUFACTURING</span></h2>' +
        '<p class="page-sub">Front, side and top engineering-style views of the current configuration. Dimension values update live from the selected options (width W, height H, length L in mm).</p>' +
      '</div><div class="page-actions">' +
        '<a class="btn btn-outline" href="#/configurator">Open configurator</a>' +
        '<a class="btn btn-primary" href="#/quotation">Price &amp; quotation →</a>' +
      '</div></div>' +
      '<div class="panel">' +
        '<div class="dwg-toolbar">' +
          '<div class="field"><label class="field-label">Product</label><select class="input" id="dw-product">' + groups + '</select></div>' +
          '<div class="field" style="flex:0 0 auto"><label class="field-label">View</label><div class="view-tabs" id="dw-tabs">' +
            ['all', 'front', 'side', 'top'].map(function (v) {
              return '<button type="button" class="view-tab' + (drawState.view === v ? ' is-active' : '') + '" data-view="' + v + '">' + (v === 'all' ? 'ALL VIEWS' : U.esc(TZ.draw.viewLabel[v])) + '</button>';
            }).join('') +
          '</div></div>' +
          '<div class="field" style="flex:0 0 auto"><label class="field-label">Configuration envelope</label><div class="dwg-chips" style="padding-top:6px">' +
            '<span class="dwg-chip">W <b>' + D.W + '</b> mm</span><span class="dwg-chip">H <b>' + D.H + '</b> mm</span><span class="dwg-chip">L <b>' + D.L + '</b> mm</span>' +
            '<span class="dwg-chip">REF <b>' + U.esc(ref) + '</b></span><span class="dwg-chip">REV <b>' + U.esc(p.rev || 'A') + '</b></span>' +
          '</div></div>' +
        '</div>' +
        '<div class="dwg-stage" id="dw-stage">' + stage + '</div>' +
        '<p class="demo-note">DEMONSTRATION DRAWING — NOT FOR MANUFACTURING. Views are illustrative engineering-style illustrations. Overall proportions follow the configured width, height and length, but internal details are not to scale. Certified general-arrangement drawings are issued after technical approval.</p>' +
      '</div>';

    U.$('#dw-product', view).addEventListener('change', function (e) {
      TZ.session.setProduct(e.target.value);
      drawingsView(view);
    });
    U.$('#dw-tabs', view).addEventListener('click', function (e) {
      const b = e.target.closest('[data-view]');
      if (!b) return;
      drawState.view = b.getAttribute('data-view');
      drawingsView(view);
    });
  }

  /* ================= ROUTER ================= */
  const ROUTES = {
    '/dashboard': { title: 'Dashboard', crumb: 'OVERVIEW', render: dashboard },
    '/catalogue': { title: 'Product Catalogue', crumb: 'CATALOGUE', render: function (v) { TZ.catalogue.render(v); } },
    '/configurator': { title: 'Product Configurator', crumb: 'CONFIGURE', render: function (v) { TZ.configurator.render(v); } },
    '/drawings': { title: 'Technical Drawings', crumb: 'VISUALISE', render: drawingsView },
    '/quotation': { title: 'Price & Quotation Builder', crumb: 'SPECIFY · REQUEST', render: function (v) { TZ.quotation.render(v); } },
    '/export': { title: 'Export Documentation', crumb: 'EXPORT', render: function (v) { TZ.quotation.exportView(v); } },
    '/saved': { title: 'Saved Configurations', crumb: 'REGISTER', render: function (v) { TZ.customers.saved(v); } },
    '/enquiries': { title: 'Customer Enquiries', crumb: 'PIPELINE', render: function (v) { TZ.customers.enquiries(v); } },
    '/manage': { title: 'Catalogue Management', crumb: 'ADMINISTRATION', render: function (v) { TZ.catalogue.manage(v); } },
    '/settings': { title: 'Company Settings', crumb: 'ADMINISTRATION', render: function (v) { TZ.settings.render(v); } }
  };

  function currentPath() {
    const h = (location.hash || '#/dashboard').replace(/^#/, '').split('?')[0];
    return ROUTES[h] ? h : '/dashboard';
  }

  function route() {
    const path = currentPath();
    const r = ROUTES[path];
    /* replace the view node so container-level listeners from the previous module are removed */
    const oldView = U.$('#view');
    const view = oldView.cloneNode(false);
    oldView.parentNode.replaceChild(view, oldView);
    U.$('#tb-title').textContent = r.title;
    U.$('#tb-crumb').textContent = 'TEEZROX INDUSTRIAL CONFIGURE · ' + r.crumb;
    U.$$('.nav-item').forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('data-path') === path); });
    try {
      r.render(view);
    } catch (err) {
      console.error(err);
      view.innerHTML = '<div class="panel">' + U.emptyState('!', 'This module could not be displayed', String(err && err.message || err)) + '</div>';
    }
    updateCounts();
    window.scrollTo(0, 0);
  }

  function resetSession() {
    TZ.session.productId = null;
    TZ.session.values = {};
    TZ.session.step = 0;
    TZ.session.configId = null;
    TZ.session.configRef = null;
    TZ.session.customerName = '';
    TZ.session.notes = '';
  }

  TZ.app = { route: route, updateChrome: updateChrome, updateCounts: updateCounts, resetSession: resetSession };

  function init() {
    TZ.db.load();
    TZ.db.seedDemo();
    renderNav();
    updateChrome();
    const menu = U.$('#tb-menu');
    if (menu) menu.addEventListener('click', function () {
      const sb = U.$('#sidebar');
      sb.classList.toggle('is-closed');
    });
    window.addEventListener('hashchange', route);
    if (!location.hash) location.hash = '#/dashboard';
    route();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
