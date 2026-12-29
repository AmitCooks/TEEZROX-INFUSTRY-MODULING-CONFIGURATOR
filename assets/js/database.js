/* TEEZROX INDUSTRIAL CONFIGURE — database.js
   LocalStorage persistence, catalogue CRUD, reference numbering, CSV / JSON import-export,
   quotation record builder and demonstration data seeding. */
(function () {
  const U = TZ.util;
  const KEY = 'teezrox_industrial_configure_v1';

  function defaultTerms() {
    return [
      { title: 'Payment terms', text: '50% advance along with confirmed purchase order. Balance 50% before dispatch. Payment by NEFT / RTGS or as agreed in the order.' },
      { title: 'Delivery schedule', text: 'Indicative lead time is stated in the commercial section. The delivery schedule starts from the date of technical approval of the configuration and receipt of advance.' },
      { title: 'Installation and commissioning', text: 'Installation and commissioning at buyer site is included on a chargeable basis unless stated otherwise. Site must be ready with power, air and material before the engineer visits.' },
      { title: 'Warranty', text: '12 months from date of commissioning or 18 months from dispatch, whichever is earlier, for manufacturing defects. Wear parts, consumables and misuse are excluded.' },
      { title: 'Freight and insurance', text: 'Freight, packing and transit insurance are extra unless included in the quoted Incoterm. Risk passes as per the agreed Incoterm.' },
      { title: 'Taxes and duties', text: 'GST is charged as applicable at the date of invoice. Export quotations are zero-rated subject to submission of valid export documents. Customs duties at destination are to buyer account.' },
      { title: 'Cancellation policy', text: 'Orders cancelled after technical approval attract cancellation charges against work completed and non-returnable bought-out items.' },
      { title: 'Technical clarifications', text: 'All dimensions, drawings and illustrations in this quotation are demonstration / indicative values unless separately certified. Final specifications are confirmed in the technically approved drawing.' },
      { title: 'Authorised signature', text: 'This quotation is valid for the period stated and is subject to confirmation by an authorised signatory of the manufacturer.' }
    ];
  }

  function defaultSettings() {
    return {
      displayCurrency: 'INR',
      rates: { INR: 1, USD: 84, EUR: 91, AED: 23, GBP: 106 },
      gstPct: 18,
      exportGstPct: 0,
      defaultDiscountPct: 0,
      quoteValidityDays: 30,
      quotePrefix: 'TZX/QT',
      defaultLeadTime: '10 – 12 weeks from date of technical approval and advance payment',
      defaultPaymentTerms: '50% advance with purchase order, 50% before dispatch',
      defaultWarranty: '12 months from commissioning or 18 months from dispatch, whichever is earlier',
      defaultIncoterm: 'EXW',
      defaultPortLoading: 'Nhava Sheva (JNPT), India',
      defaultShippingNotes: 'Sea freight, packing and insurance to be confirmed at order stage.',
      exportDocList: ['Commercial Invoice', 'Packing List', 'Certificate of Origin', 'Bill of Lading / Airway Bill', 'Marine Insurance Certificate', 'IEC Copy', 'Test / Inspection Certificate', 'Third-party Inspection Report'],
      counters: { config: 0, quote: 1000, enquiry: 0 },
      terms: defaultTerms()
    };
  }

  function defaultCompany() {
    return {
      name: 'TEEZROX Industrial Systems',
      tagline: 'Industrial machinery and tooling — demonstration catalogue',
      address: 'Plot 42, Industrial Estate, Phase II',
      city: 'Pune', state: 'Maharashtra', pin: '411019', country: 'India',
      phone: '+91 20 0000 0000', email: 'sales@teezrox-demo.in', website: 'www.teezrox-demo.in',
      gstin: '27XXXXX0000X0Z0 (demo)', iec: 'XXXXXXXXXX (demo)',
      bank: { name: 'Demo Bank Ltd.', branch: 'Industrial Branch', accountName: 'TEEZROX Industrial Systems', accountNo: '000000000000 (demo)', ifsc: 'DEMO0000000', swift: 'DEMOINBBXXX' },
      exportContact: { name: 'Export Desk', email: 'exports@teezrox-demo.in', phone: '+91 20 0000 0001' },
      logo: null,
      signatoryName: 'Authorised Signatory', signatoryDesignation: 'Director — Sales & Exports'
    };
  }

  function freshState() {
    const products = [].concat(window.TZ_SEED_PRODUCTS_A || [], window.TZ_SEED_PRODUCTS_B || []);
    return {
      version: 1,
      seeded: false,
      settings: defaultSettings(),
      company: defaultCompany(),
      categories: U.clone(window.TZ_SEED_PARTS.CATEGORIES),
      products: products,
      configurations: [],
      quotations: [],
      enquiries: []
    };
  }

  const db = {
    KEY: KEY,
    state: null,
    defaultSettings: defaultSettings,
    defaultCompany: defaultCompany,
    defaultTerms: defaultTerms
  };

  db.load = function () {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { s = null; }
    if (!s || !Array.isArray(s.products)) { s = freshState(); }
    const f = freshState();
    s.settings = Object.assign({}, f.settings, s.settings || {});
    s.settings.rates = Object.assign({}, f.settings.rates, s.settings.rates || {});
    s.settings.counters = Object.assign({}, f.settings.counters, s.settings.counters || {});
    if (!Array.isArray(s.settings.terms) || !s.settings.terms.length) s.settings.terms = f.settings.terms;
    s.company = Object.assign({}, f.company, s.company || {});
    s.company.bank = Object.assign({}, f.company.bank, s.company.bank || {});
    s.company.exportContact = Object.assign({}, f.company.exportContact, s.company.exportContact || {});
    if (!Array.isArray(s.categories) || !s.categories.length) s.categories = f.categories;
    ['configurations', 'quotations', 'enquiries'].forEach(function (k) { if (!Array.isArray(s[k])) s[k] = []; });
    db.state = s;
    return s;
  };

  db.save = function () {
    try { localStorage.setItem(KEY, JSON.stringify(db.state)); }
    catch (e) { U.toast('Local storage is full or blocked. Remove large images or export a backup.', 'error'); }
  };

  db.reset = function () {
    db.state = freshState();
    db.save();
  };

  /* ---------- lookups ---------- */
  db.product = function (id) { return db.state.products.find(function (p) { return p.id === id; }); };
  db.category = function (id) { return db.state.categories.find(function (c) { return c.id === id; }); };
  db.categoryName = function (id) { const c = db.category(id); return c ? c.name : id; };
  db.enabledProducts = function () { return db.state.products.filter(function (p) { return p.enabled !== false; }); };

  db.defaultValues = function (product) {
    const v = {};
    (product.options || []).forEach(function (o) { v[o.key] = U.defaultValue(o); });
    return v;
  };

  db.newProduct = function () {
    return {
      id: U.uid('prd'), code: 'TZX-NEW-' + Math.floor(100 + Math.random() * 900), name: 'New Product',
      category: 'injection', family: 'injection', subtype: '', description: '',
      image: null, drawing: 'injection', drawVariant: '', baseDims: { W: 1000, H: 1500, L: 2000 }, drawDefaults: {},
      basePrice: 100000, enabled: true, notes: '', specs: [], options: []
    };
  };

  db.saveProduct = function (p) {
    const i = db.state.products.findIndex(function (x) { return x.id === p.id; });
    if (i === -1) db.state.products.push(p); else db.state.products[i] = p;
    db.save();
  };

  db.deleteProduct = function (id) {
    db.state.products = db.state.products.filter(function (p) { return p.id !== id; });
    db.save();
  };

  /* ---------- reference numbers ---------- */
  db.nextRef = function (kind) {
    const c = db.state.settings.counters;
    const d = new Date();
    const yy = String(d.getFullYear()).slice(2);
    if (kind === 'config') { c.config = (c.config || 0) + 1; return 'CFG-' + yy + '-' + U.pad(c.config, 4); }
    if (kind === 'enquiry') { c.enquiry = (c.enquiry || 0) + 1; return 'ENQ-' + U.pad(c.enquiry, 4); }
    c.quote = (c.quote || 1000) + 1;
    const fy = yy + '-' + String(Number(yy) + 1).padStart(2, '0');
    return (db.state.settings.quotePrefix || 'QT') + '/' + fy + '/' + U.pad(c.quote, 4);
  };

  /* ---------- configurations / quotations / enquiries ---------- */
  db.addConfig = function (cfg) {
    cfg.id = cfg.id || U.uid('cfg');
    if (!cfg.ref) cfg.ref = db.nextRef('config');
    if (!cfg.date) cfg.date = U.todayISO();
    db.state.configurations.unshift(cfg);
    db.save();
    return cfg;
  };
  db.config = function (id) { return db.state.configurations.find(function (c) { return c.id === id; }); };
  db.updateConfig = function (id, patch) {
    const c = db.config(id); if (!c) return null;
    Object.assign(c, patch); db.save(); return c;
  };
  db.deleteConfig = function (id) {
    db.state.configurations = db.state.configurations.filter(function (c) { return c.id !== id; });
    db.save();
  };

  db.addQuotation = function (q) {
    q.id = q.id || U.uid('qte');
    if (!q.quoteNo) q.quoteNo = db.nextRef('quote');
    if (!q.date) q.date = U.todayISO();
    db.state.quotations.unshift(q);
    db.save();
    return q;
  };
  db.quotation = function (id) { return db.state.quotations.find(function (q) { return q.id === id; }); };
  db.updateQuotation = function (id, patch) {
    const q = db.quotation(id); if (!q) return null;
    Object.assign(q, patch); db.save(); return q;
  };
  db.deleteQuotation = function (id) {
    db.state.quotations = db.state.quotations.filter(function (q) { return q.id !== id; });
    db.save();
  };

  db.addEnquiry = function (e) {
    e.id = e.id || U.uid('enq');
    if (!e.ref) e.ref = db.nextRef('enquiry');
    if (!e.date) e.date = U.todayISO();
    if (!e.status) e.status = 'New';
    db.state.enquiries.unshift(e);
    db.save();
    return e;
  };
  db.enquiry = function (id) { return db.state.enquiries.find(function (e) { return e.id === id; }); };
  db.updateEnquiry = function (id, patch) {
    const e = db.enquiry(id); if (!e) return null;
    Object.assign(e, patch); db.save(); return e;
  };
  db.deleteEnquiry = function (id) {
    db.state.enquiries = db.state.enquiries.filter(function (e) { return e.id !== id; });
    db.save();
  };

  db.STATUSES = ['New', 'Under Review', 'Engineering Review', 'Quotation Sent', 'Negotiation', 'Confirmed', 'Closed'];

  db.setEnquiryStatus = function (id, status) {
    const e = db.enquiry(id); if (!e) return;
    e.status = status;
    if (e.quoteId) { const q = db.quotation(e.quoteId); if (q) q.status = status; }
    if (e.configId) { const c = db.config(e.configId); if (c) c.status = status; }
    db.save();
  };

  /* ---------- quotation record builder ---------- */
  db.buildQuoteRecord = function (o) {
    const st = db.state.settings;
    const cust = o.customer || {};
    const isIntl = cust.type === 'International';
    const base = {
      date: o.date || U.todayISO(),
      status: o.status || 'Quotation Sent',
      configId: o.configId || null,
      configRef: o.configRef || '',
      productId: o.product.id, productCode: o.product.code, productName: o.product.name,
      subtype: o.product.subtype || '', family: o.product.family, category: o.product.category,
      drawing: o.product.drawing, drawVariant: o.product.drawVariant || '',
      baseDims: U.clone(o.product.baseDims || { W: 0, H: 0, L: 0 }), drawDefaults: U.clone(o.product.drawDefaults || {}),
      values: U.clone(o.values || {}), dims: U.clone(o.dims), specs: U.clone(o.product.specs || []),
      pricing: U.clone(o.pricing), customer: U.clone(cust),
      company: U.clone(db.state.company),
      terms: U.clone(st.terms),
      meta: {
        quoteValidityDays: st.quoteValidityDays,
        leadTime: o.leadTime || st.defaultLeadTime,
        paymentTerms: o.paymentTerms || st.defaultPaymentTerms,
        warranty: o.warranty || st.defaultWarranty,
        incoterm: o.incoterm || (isIntl ? (cust.incoterm || st.defaultIncoterm) : 'EXW'),
        portLoading: o.portLoading || (isIntl ? (cust.portLoading || st.defaultPortLoading) : ''),
        portDestination: o.portDestination || (isIntl ? (cust.portDestination || '') : ''),
        shippingNotes: o.shippingNotes || (isIntl ? (cust.shippingPreference || st.defaultShippingNotes) : 'Ex-works, buyer arranges transport.'),
        rateNote: 'Illustrative demonstration exchange rate entered manually by the administrator. Not a live rate.'
      },
      exportDocs: {}
    };
    base.validUntil = U.addDays(base.date, st.quoteValidityDays);
    return base;
  };

  /* ---------- product CSV ---------- */
  db.productsToCSV = function () {
    const rows = [['id', 'code', 'name', 'category', 'family', 'subtype', 'description', 'drawing', 'drawVariant', 'basePrice', 'baseW', 'baseH', 'baseL', 'enabled', 'notes', 'specs', 'options', 'image']];
    db.state.products.forEach(function (p) {
      rows.push([
        p.id, p.code, p.name, p.category, p.family, p.subtype || '', p.description || '', p.drawing || p.family, p.drawVariant || '',
        p.basePrice, p.baseDims.W, p.baseDims.H, p.baseDims.L, p.enabled === false ? 'FALSE' : 'TRUE', p.notes || '',
        JSON.stringify(p.specs || []), JSON.stringify(p.options || []), p.image || ''
      ]);
    });
    return U.toCSV(rows);
  };

  db.importProductsCSV = function (text) {
    const rows = U.parseCSV(text);
    if (rows.length < 2) return { added: 0, updated: 0, skipped: 0, error: 'CSV has no product rows.' };
    const head = rows[0].map(function (h) { return h.trim().toLowerCase(); });
    const col = function (name) { return head.indexOf(name.toLowerCase()); };
    if (col('name') === -1 || col('code') === -1) return { added: 0, updated: 0, skipped: 0, error: 'CSV must contain name and code columns.' };
    const res = { added: 0, updated: 0, skipped: 0 };
    const validFamilies = ['injection', 'blow', 'extrusion', 'mould', 'screw', 'recycling', 'pipe', 'auxiliary'];
    const cats = db.state.categories;
    for (let r = 1; r < rows.length; r++) {
      const row = rows[r];
      const get = function (name) { const i = col(name); return i === -1 ? '' : (row[i] || '').trim(); };
      const name = get('name'), code = get('code');
      if (!name || !code) { res.skipped++; continue; }
      let family = get('family').toLowerCase();
      if (validFamilies.indexOf(family) === -1) {
        const cat = cats.find(function (c) { return c.id === get('category').toLowerCase() || c.name.toLowerCase() === get('category').toLowerCase(); });
        family = cat ? cat.family : 'injection';
      }
      const cat = cats.find(function (c) { return c.family === family; });
      let specs = [], options = [];
      try { specs = JSON.parse(get('specs') || '[]'); } catch (e) { specs = []; }
      try { options = JSON.parse(get('options') || '[]'); } catch (e) { options = []; }
      const existing = db.state.products.find(function (p) { return p.id === get('id') || p.code === code; });
      const p = existing || db.newProduct();
      p.code = code; p.name = name; p.category = cat ? cat.id : (get('category') || 'injection'); p.family = family;
      p.subtype = get('subtype'); p.description = get('description');
      p.drawing = get('drawing') || family; p.drawVariant = get('drawVariant');
      p.basePrice = Number(String(get('basePrice')).replace(/[^0-9.\-]/g, '')) || 0;
      p.baseDims = { W: Number(get('baseW')) || 1000, H: Number(get('baseH')) || 1000, L: Number(get('baseL')) || 1000 };
      p.enabled = !/^(false|no|0)$/i.test(get('enabled'));
      p.notes = get('notes'); p.specs = Array.isArray(specs) ? specs : [];
      p.options = Array.isArray(options) ? options : [];
      if (get('image')) p.image = get('image');
      if (existing) res.updated++; else { db.state.products.push(p); res.added++; }
    }
    db.save();
    return res;
  };

  /* ---------- backup / restore ---------- */
  db.exportBackup = function () {
    U.download('teezrox-backup-' + U.todayISO() + '.json', JSON.stringify(db.state, null, 2), 'application/json');
  };

  db.restoreBackup = function (text) {
    let s;
    try { s = JSON.parse(text); } catch (e) { return { ok: false, error: 'The file is not valid JSON.' }; }
    if (!s || !Array.isArray(s.products) || !s.settings || !s.company) return { ok: false, error: 'The JSON file does not contain TEEZROX backup data.' };
    const f = freshState();
    s.settings = Object.assign({}, f.settings, s.settings);
    s.settings.rates = Object.assign({}, f.settings.rates, s.settings.rates || {});
    s.settings.counters = Object.assign({}, f.settings.counters, s.settings.counters || {});
    if (!Array.isArray(s.settings.terms) || !s.settings.terms.length) s.settings.terms = f.settings.terms;
    s.company = Object.assign({}, f.company, s.company);
    s.company.bank = Object.assign({}, f.company.bank, s.company.bank || {});
    s.company.exportContact = Object.assign({}, f.company.exportContact, s.company.exportContact || {});
    if (!Array.isArray(s.categories) || !s.categories.length) s.categories = f.categories;
    ['configurations', 'quotations', 'enquiries'].forEach(function (k) { if (!Array.isArray(s[k])) s[k] = []; });
    db.state = s;
    db.save();
    return { ok: true };
  };

  /* ---------- demonstration seeding ---------- */
  function demoCustomer(o) {
    return Object.assign({
      company: '', contact: '', email: '', phone: '', country: 'India', city: '', billingAddress: '', deliveryAddress: '',
      gstin: '', type: 'Domestic', requirements: '', qty: '', targetDate: '',
      destinationCountry: '', currency: 'INR', incoterm: 'EXW', portLoading: '', portDestination: '', shippingPreference: '', exportDocs: []
    }, o);
  }

  db.seedDemo = function () {
    if (db.state.seeded) return;
    const st = db.state.settings;

    function mkConfig(productId, overrides, customer, status, daysAgo, notes) {
      const p = db.product(productId); if (!p) return null;
      const values = db.defaultValues(p);
      Object.assign(values, overrides || {});
      const dims = TZ.draw.computeDims(p, values);
      const pr = TZ.pricing.compute(p, values, st, { currency: 'INR' });
      const cfg = {
        id: U.uid('cfg'), ref: db.nextRef('config'), date: U.addDays(U.todayISO(), -daysAgo),
        productId: p.id, productName: p.name, productCode: p.code, family: p.family,
        values: values, dims: dims, priceINR: pr.totalINR, currency: 'INR', customer: customer || null, status: status, notes: notes || ''
      };
      db.state.configurations.push(cfg);
      return cfg;
    }

    function mkQuote(cfg, customer, daysAgo, status, opts) {
      const p = db.product(cfg.productId);
      const cur = customer.type === 'International' ? (customer.currency || 'USD') : 'INR';
      const gstPct = customer.type === 'International' ? st.exportGstPct : st.gstPct;
      const pr = TZ.pricing.compute(p, cfg.values, st, { currency: cur, discountPct: (opts && opts.discountPct) || 0, gstPct: gstPct });
      const rec = db.buildQuoteRecord({ product: p, values: cfg.values, dims: cfg.dims, customer: customer, pricing: pr, configId: cfg.id, configRef: cfg.ref, date: U.addDays(U.todayISO(), -daysAgo), status: status, leadTime: opts && opts.leadTime, shippingNotes: opts && opts.shippingNotes });
      const q = db.addQuotation(rec);
      cfg.quotationNo = q.quoteNo;
      return q;
    }

    function mkEnquiry(cfg, q, customer, status) {
      return db.addEnquiry({
        quoteId: q ? q.id : null, quoteNo: q ? q.quoteNo : '', configId: cfg.id, configRef: cfg.ref,
        date: q ? q.date : cfg.date, company: customer.company, contact: customer.contact, country: customer.country,
        type: customer.type, productName: cfg.productName, amount: q ? q.pricing.totalDisp : cfg.priceINR,
        currency: q ? q.pricing.currency : 'INR', totalINR: q ? q.pricing.totalINR : cfg.priceINR, status: status, requirements: customer.requirements || ''
      });
    }

    const c1 = demoCustomer({ company: 'Shakti Plastics Pvt. Ltd.', contact: 'Rakesh Deshmukh', email: 'rakesh@shaktiplastics.example', phone: '+91 98220 00001', city: 'Pune', country: 'India', billingAddress: 'Plot 18, Bhosari MIDC, Pune 411026', deliveryAddress: 'Plot 18, Bhosari MIDC, Pune 411026', gstin: '27AABCS0001D1Z1 (demo)', type: 'Domestic', requirements: 'Insert moulding of brass terminals for switchgear. Cycle time target 22 s.', qty: '2 machines', targetDate: U.addDays(U.todayISO(), 45) });
    const c2 = demoCustomer({ company: 'Kaveri Polymers', contact: 'S. Kavitha', email: 'kavitha@kaveripolymers.example', phone: '+91 98430 00002', city: 'Coimbatore', country: 'India', billingAddress: 'SF 112, SIDCO Industrial Estate, Coimbatore 641021', deliveryAddress: 'SF 112, SIDCO Industrial Estate, Coimbatore 641021', gstin: '33AABCK0002E1Z2 (demo)', type: 'Domestic', requirements: '5 L lubricant jerry cans. Need in-mould deflashing with servo parison control.', qty: '1 machine', targetDate: U.addDays(U.todayISO(), 60) });
    const c3 = demoCustomer({ company: 'Deccan Extrusions', contact: 'M. Srinivas', email: 'srinivas@deccanextrusions.example', phone: '+91 98490 00003', city: 'Hyderabad', country: 'India', billingAddress: 'Plot 9, IDA Cherlapally, Hyderabad 500051', deliveryAddress: 'Plot 9, IDA Cherlapally, Hyderabad 500051', gstin: '36AABCD0003F1Z3 (demo)', type: 'Domestic', requirements: 'Replacement screw barrel set to match existing 150 mm pipe extruder.', qty: '1 set', targetDate: U.addDays(U.todayISO(), 30) });
    const c4 = demoCustomer({ company: 'Narmada Pipes', contact: 'Jignesh Patel', email: 'jignesh@narmadapipes.example', phone: '+91 98250 00004', city: 'Vadodara', country: 'India', billingAddress: 'Survey 221, GIDC Savli, Vadodara 391775', deliveryAddress: 'Survey 221, GIDC Savli, Vadodara 391775', gstin: '24AABCN0004G1Z4 (demo)', type: 'Domestic', requirements: 'Slotting machine for drip irrigation lateral pipes with two heads.', qty: '1 machine', targetDate: U.addDays(U.todayISO(), 40) });
    const c5 = demoCustomer({ company: 'Gulf Packaging LLC', contact: 'Ahmed Al Mansoori', email: 'ahmed@gulfpackaging.example', phone: '+971 50 000 0005', city: 'Dubai', country: 'United Arab Emirates', billingAddress: 'Warehouse 14, Al Quoz Industrial Area 3, Dubai', deliveryAddress: 'Warehouse 14, Al Quoz Industrial Area 3, Dubai', gstin: '', type: 'International', requirements: 'PET preform mould for 28 mm PCO neck. 12 cavities with hot runner.', qty: '1 mould', targetDate: U.addDays(U.todayISO(), 75), destinationCountry: 'United Arab Emirates', currency: 'AED', incoterm: 'CIF', portLoading: 'Nhava Sheva (JNPT), India', portDestination: 'Jebel Ali, Dubai', shippingPreference: 'Sea freight, 20 ft container, export packing with fumigation certificate.', exportDocs: ['Commercial Invoice', 'Packing List', 'Certificate of Origin', 'Bill of Lading / Airway Bill', 'Marine Insurance Certificate', 'IEC Copy'] });
    const c6 = demoCustomer({ company: 'RePoly Industries', contact: 'Hardik Shah', email: 'hardik@repoly.example', phone: '+91 98790 00006', city: 'Ahmedabad', country: 'India', billingAddress: 'Plot 77, GIDC Vatva, Ahmedabad 382445', deliveryAddress: 'Plot 77, GIDC Vatva, Ahmedabad 382445', gstin: '24AABCR0006H1Z6 (demo)', type: 'Domestic', requirements: 'Recycling line for mixed PP / HDPE rigid scrap with densifier for film.', qty: '1 line', targetDate: U.addDays(U.todayISO(), 90) });

    const cfgA = mkConfig('imm-v100', { driveType: 'Servo-hydraulic', automation: ['Robot', 'Conveyor'], attachments: ['Core-puller'], specialNotes: 'Insert loading fixture for brass terminals' }, c1, 'Quotation Sent', 46, 'Insert moulding cell — switchgear terminals');
    const cfgB = mkConfig('bm-a05', { deflashing: true, parison: 'Servo', vstrip: true }, c2, 'Engineering Review', 31, '5 L jerry can line');
    const cfgC = mkConfig('rc-250', { throughput: '500', washing: 'Cold', densifier: true, material: ['PP', 'HDPE', 'LDPE'] }, c6, 'Negotiation', 22, '500 kg/hr rigid + film recycling');
    const cfgD = mkConfig('md-pet8', { cavities: '12', coreCavityMaterial: 'S136', cooling: 'Baffle' }, c5, 'New', 6, '12-cavity preform mould — export enquiry');
    const cfgE = mkConfig('sb-150', { surfaceTreatment: ['Nitriding', 'Chrome'], grooveFeed: true }, c3, 'Under Review', 3, 'Replacement screw barrel set');
    const cfgF = mkConfig('pp-sl110', { heads: '2', controlSystem: 'PLC-Servo', slotPitch: 30, capacity: 900 }, c4, 'Confirmed', 74, 'Drip irrigation lateral slotting');

    const qA = mkQuote(cfgA, c1, 45, 'Quotation Sent', { leadTime: '12 – 14 weeks from date of technical approval' });
    const qB = mkQuote(cfgB, c2, 30, 'Engineering Review', {});
    const qC = mkQuote(cfgC, c6, 20, 'Negotiation', {});
    const qD = mkQuote(cfgD, c5, 5, 'Quotation Sent', { leadTime: '8 – 10 weeks ex-works', shippingNotes: 'CIF Jebel Ali. Sea freight, export packing, fumigation certificate included in freight estimate at order stage.' });
    const qF = mkQuote(cfgF, c4, 72, 'Confirmed', {});

    mkEnquiry(cfgA, qA, c1, 'Quotation Sent');
    mkEnquiry(cfgB, qB, c2, 'Engineering Review');
    mkEnquiry(cfgC, qC, c6, 'Negotiation');
    mkEnquiry(cfgD, qD, c5, 'New');
    mkEnquiry(cfgE, null, c3, 'Under Review');
    mkEnquiry(cfgF, qF, c4, 'Confirmed');

    db.state.seeded = true;
    db.save();
  };

  TZ.db = db;
})();
