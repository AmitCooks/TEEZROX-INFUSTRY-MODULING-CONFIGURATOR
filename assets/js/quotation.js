/* TEEZROX INDUSTRIAL CONFIGURE — quotation.js
   Price & Quotation Builder, customer / international buyer details, PDF generation trigger
   and Export Documentation module. */
(function () {
  const U = TZ.util;

  function blankCustomer() {
    return {
      company: '', contact: '', email: '', phone: '', country: 'India', city: '', billingAddress: '', deliveryAddress: '',
      gstin: '', type: 'Domestic', requirements: '', qty: '', targetDate: '',
      destinationCountry: '', currency: 'USD', incoterm: 'FOB', portLoading: '', portDestination: '', shippingPreference: '', exportDocs: []
    };
  }

  const builder = {
    customer: blankCustomer(),
    meta: null,
    errors: {},
    exportSel: ''
  };
  TZ.quotationState = builder;

  function settings() { return TZ.db.state.settings; }

  function initMeta() {
    if (builder.meta) return;
    const st = settings();
    builder.meta = {
      currency: st.displayCurrency || 'INR',
      discountPct: 0, gstPct: st.gstPct,
      leadTime: st.defaultLeadTime, paymentTerms: st.defaultPaymentTerms, warranty: st.defaultWarranty,
      shippingNotes: st.defaultShippingNotes, _edited: {}
    };
  }
  function currency() { initMeta(); return builder.meta.currency; }

  function prefillFromConfig(cfg) {
    initMeta();
    if (cfg && cfg.customer) builder.customer = Object.assign(blankCustomer(), U.clone(cfg.customer));
    if (cfg && cfg.customerName && !builder.customer.company) builder.customer.company = cfg.customerName;
  }

  function prefillFromQuote(q) {
    initMeta();
    builder.customer = Object.assign(blankCustomer(), U.clone(q.customer || {}));
    builder.meta.currency = q.pricing.currency;
    builder.meta.discountPct = q.pricing.discountPct || 0;
    builder.meta.gstPct = q.pricing.gstPct;
    builder.meta.leadTime = q.meta.leadTime || '';
    builder.meta.paymentTerms = q.meta.paymentTerms || '';
    builder.meta.warranty = q.meta.warranty || '';
    builder.meta.shippingNotes = q.meta.shippingNotes || '';
    builder.errors = {};
  }

  function isIntl() { return builder.customer.type === 'International'; }

  function currentPricing() {
    initMeta();
    const p = TZ.session.product();
    if (!p) return null;
    return TZ.pricing.compute(p, TZ.session.values, settings(), { currency: builder.meta.currency, discountPct: builder.meta.discountPct, gstPct: builder.meta.gstPct });
  }

  /* ================= validation ================= */
  function validate() {
    const c = builder.customer, e = {};
    const req = function (k, label) { if (!String(c[k] || '').trim()) e[k] = label + ' is required.'; };
    req('company', 'Company name'); req('contact', 'Contact person'); req('email', 'Email'); req('phone', 'Phone number');
    req('country', 'Country'); req('city', 'City'); req('billingAddress', 'Billing address'); req('deliveryAddress', 'Delivery address');
    if (c.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) e.email = 'Enter a valid email address.';
    if (isIntl()) {
      req('destinationCountry', 'Destination country');
      if (!String(c.portDestination || '').trim()) e.portDestination = 'Destination port is required for international buyers.';
    }
    const d = Number(builder.meta.discountPct);
    if (!isFinite(d) || d < 0 || d > 100) e.discountPct = 'Discount must be between 0 and 100.';
    const g = Number(builder.meta.gstPct);
    if (!isFinite(g) || g < 0 || g > 50) e.gstPct = 'Tax rate must be between 0 and 50.';
    builder.errors = e;
    return Object.keys(e).length === 0;
  }

  /* ================= markup helpers ================= */
  function val(k) { return U.esc(builder.customer[k] == null ? '' : builder.customer[k]); }
  function inp(k, label, opts) {
    opts = opts || {};
    const err = builder.errors[k];
    const type = opts.type || 'text';
    return '<div class="field' + (err ? ' has-error' : '') + '" data-f="' + k + '">' +
      '<label class="field-label">' + U.esc(label) + ' ' + (opts.required ? '<span class="req">*</span>' : '') + '</label>' +
      '<input class="input" type="' + type + '" data-c="' + k + '" value="' + val(k) + '" placeholder="' + U.esc(opts.placeholder || '') + '">' +
      (err ? '<div class="field-err">' + U.esc(err) + '</div>' : '') +
    '</div>';
  }
  function area(k, label, opts) {
    opts = opts || {};
    const err = builder.errors[k];
    return '<div class="field' + (err ? ' has-error' : '') + '" data-f="' + k + '">' +
      '<label class="field-label">' + U.esc(label) + ' ' + (opts.required ? '<span class="req">*</span>' : '') + '</label>' +
      '<textarea class="input" rows="' + (opts.rows || 2) + '" data-c="' + k + '" placeholder="' + U.esc(opts.placeholder || '') + '">' + val(k) + '</textarea>' +
      (err ? '<div class="field-err">' + U.esc(err) + '</div>' : '') +
    '</div>';
  }

  function sideHtml() {
    const p = TZ.session.product();
    if (!p) return '';
    initMeta();
    const pr = currentPricing();
    const D = TZ.session.dims();
    const cur = pr.currency;
    const st = settings();
    const rows = pr.items.length ? pr.items.map(function (it) {
      const amt = Math.abs(it.amountINR) < 0.5 ? '<span class="sum-inc">Included</span>' : '<span class="sum-amt">' + (it.amountDisp > 0 ? '+ ' : (it.amountDisp < 0 ? '− ' : '')) + U.esc(U.money(Math.abs(it.amountDisp), cur)) + '</span>';
      return '<li><span class="sum-lab">' + U.esc(it.label) + '</span><span class="sum-val">' + U.esc(it.text) + '</span>' + amt + '</li>';
    }).join('') : '<li class="sum-empty">Standard configuration — no options selected.</li>';

    const currencyOpts = Object.keys(TZ.pricing.currencies).map(function (c) {
      return '<option value="' + c + '"' + (c === cur ? ' selected' : '') + '>' + c + ' — ' + U.esc(TZ.pricing.currencies[c].name) + '</option>';
    }).join('');

    return '<div class="sum-head"><span class="badge badge-violet">Quotation builder</span><span class="mono sum-ref">' + U.esc(TZ.session.configRef || 'UNSAVED') + '</span></div>' +
      '<h3 class="sum-title">' + U.esc(p.name) + '</h3>' +
      '<div class="sum-meta"><span class="mono">' + U.esc(p.code) + '</span><span>·</span><span>' + U.esc(TZ.db.categoryName(p.category)) + '</span></div>' +
      '<ul class="sum-list">' + rows + '</ul>' +
      '<div class="sum-dims"><span>W <b>' + D.W + '</b> mm</span><span>H <b>' + D.H + '</b> mm</span><span>L <b>' + D.L + '</b> mm</span></div>' +
      '<div class="price-box">' +
        '<div class="prow"><span>Base price — standard configuration</span><b id="qt-base">' + U.money(pr.baseDisp, cur) + '</b></div>' +
        '<div class="prow"><span>Customisation charges</span><b id="qt-opt">' + (pr.optionsTotalDisp < 0 ? '− ' : '+ ') + U.money(Math.abs(pr.optionsTotalDisp), cur) + '</b></div>' +
        '<div class="prow"><span>Accessories &amp; attachments</span><span class="panel-sub">included in customisation above</span></div>' +
        '<div class="prow prow-sub"><span>Subtotal</span><b id="qt-sub">' + U.money(pr.subtotalDisp, cur) + '</b></div>' +
        '<div class="prow" id="qt-disc-row"><span>Discount @ <span id="qt-disc-pct">' + pr.discountPct + '</span>%</span><b id="qt-disc">− ' + U.money(pr.discountDisp, cur) + '</b></div>' +
        '<div class="prow"><span>Taxable amount</span><b id="qt-taxable">' + U.money(pr.taxableDisp, cur) + '</b></div>' +
        '<div class="prow prow-dim"><span>GST @ <span id="qt-gst-pct">' + pr.gstPct + '</span>%</span><b id="qt-gst">' + U.money(pr.gstDisp, cur) + '</b></div>' +
        '<div class="prow prow-total"><span>Total estimated value</span><b id="qt-total">' + U.money(pr.totalDisp, cur) + '</b></div>' +
      '</div>' +
      '<div class="grid-2" style="margin-top:10px">' +
        '<div class="field" data-f="currency"><label class="field-label">Currency</label><select class="input" data-meta="currency">' + currencyOpts + '</select>' + (builder.errors.currency ? '<div class="field-err">' + builder.errors.currency + '</div>' : '') + '</div>' +
        '<div class="field" data-f="discountPct"><label class="field-label">Discount %</label><input class="input" type="number" min="0" max="100" step="0.5" data-meta="discountPct" value="' + (builder.meta.discountPct || 0) + '">' + (builder.errors.discountPct ? '<div class="field-err">' + builder.errors.discountPct + '</div>' : '') + '</div>' +
      '</div>' +
      '<div class="grid-2">' +
        '<div class="field" data-f="gstPct"><label class="field-label">GST / tax %</label><input class="input" type="number" min="0" max="50" step="0.5" data-meta="gstPct" value="' + (builder.meta.gstPct || 0) + '">' + (builder.errors.gstPct ? '<div class="field-err">' + builder.errors.gstPct + '</div>' : '') + '</div>' +
        '<div class="field"><label class="field-label">Exchange rate</label><div class="input mono" style="color:#8d95a9;background:#0b0e14">' + (cur === 'INR' ? 'Base currency' : '1 ' + cur + ' = ₹' + pr.rate) + '</div></div>' +
      '</div>' +
      (isIntl() ? '<p class="field-hint">Export quotation: set GST % to 0 for zero-rated export (default ' + (st.exportGstPct || 0) + '%).</p>' : '') +
      '<p class="demo-note">All prices are illustrative demonstration prices. Exchange rates are entered manually by the administrator and are not live rates. Freight and customs duties are not calculated.</p>' +
      '<div class="side-actions"><a class="btn btn-outline btn-sm" href="#/drawings">Drawings</a><a class="btn btn-outline btn-sm" href="#/configurator">Edit configuration</a></div>';
  }

  function updateTotals(view) {
    const pr = currentPricing();
    if (!pr) return;
    const cur = pr.currency;
    const set = function (id, txt) { const el = U.$('#' + id, view); if (el) el.textContent = txt; };
    set('qt-base', U.money(pr.baseDisp, cur));
    set('qt-opt', (pr.optionsTotalDisp < 0 ? '− ' : '+ ') + U.money(Math.abs(pr.optionsTotalDisp), cur));
    set('qt-sub', U.money(pr.subtotalDisp, cur));
    set('qt-disc-pct', String(pr.discountPct));
    set('qt-gst-pct', String(pr.gstPct));
    set('qt-disc', '− ' + U.money(pr.discountDisp, cur));
    set('qt-taxable', U.money(pr.taxableDisp, cur));
    set('qt-gst', U.money(pr.gstDisp, cur));
    set('qt-total', U.money(pr.totalDisp, cur));
  }

  function exportDocChecks() {
    const list = settings().exportDocList || [];
    const sel = builder.customer.exportDocs || [];
    return '<div class="check-grid">' + list.map(function (d) {
      const on = sel.indexOf(d) !== -1;
      return '<label class="check-card' + (on ? ' is-on' : '') + '"><input type="checkbox" data-cdoc value="' + U.esc(d) + '"' + (on ? ' checked' : '') + '>' +
        '<span class="rc-dot"></span><span class="rc-main"><span class="rc-label">' + U.esc(d) + '</span></span></label>';
    }).join('') + '</div>';
  }

  /* ================= builder render ================= */
  function render(view) {
    initMeta();
    if (TZ.session.configId) {
      const cfg = TZ.db.config(TZ.session.configId);
      if (cfg && cfg.customer && !builder.customer.company && !builder._loaded) {
        builder.customer = Object.assign(blankCustomer(), U.clone(cfg.customer));
      }
    }
    let p = TZ.session.product();
    if (!p) {
      const enabled = TZ.db.enabledProducts();
      if (!enabled.length) {
        view.innerHTML = '<div class="panel">' + U.emptyState('◈', 'No product available', 'Add or enable a product in Catalogue Management first.', '<a class="btn btn-primary" href="#/manage">Open Catalogue Management</a>') + '</div>';
        return;
      }
      TZ.session.setProduct(enabled[0].id);
      p = TZ.session.product();
    }
    const intl = isIntl();

    view.innerHTML =
      '<div class="page-head"><div>' +
        '<h2 class="page-title">Price &amp; Quotation Builder <span class="badge badge-amber">DEMO PRICING</span></h2>' +
        '<p class="page-sub">Review the live price breakdown, enter buyer details, then generate the quotation. The PDF is produced offline through the browser print dialog — choose "Save as PDF".</p>' +
      '</div><div class="page-actions">' +
        '<button class="btn btn-outline" id="qt-save-enq">Save as enquiry only</button>' +
        '<button class="btn btn-primary" id="qt-generate">GENERATE TECHNICAL QUOTATION PDF</button>' +
      '</div></div>' +
      '<div class="cfg-layout">' +
        '<section class="panel cfg-main">' +
          '<div class="form-section-title" style="margin-top:0">Customer details</div>' +
          '<div class="grid-2">' + inp('company', 'Company name', { required: true, placeholder: 'Buyer company legal name' }) + inp('contact', 'Contact person', { required: true }) + '</div>' +
          '<div class="grid-2">' + inp('email', 'Email', { required: true, type: 'email', placeholder: 'name@company.com' }) + inp('phone', 'Phone number', { required: true, placeholder: '+91 …' }) + '</div>' +
          '<div class="grid-3">' + inp('country', 'Country', { required: true }) + inp('city', 'City', { required: true }) + inp('gstin', 'GSTIN (optional)') + '</div>' +
          '<div class="grid-2">' + area('billingAddress', 'Billing address', { required: true }) + area('deliveryAddress', 'Delivery address', { required: true }) + '</div>' +
          '<div class="field"><label class="field-label">Customer type <span class="req">*</span></label>' +
            '<div class="radio-cards">' +
              '<label class="radio-card' + (!intl ? ' is-on' : '') + '"><input type="radio" name="qt-type" data-ctype value="Domestic"' + (!intl ? ' checked' : '') + '><span class="rc-dot"></span><span class="rc-main"><span class="rc-label">Domestic buyer</span><span class="rc-price">India · GST applies</span></span></label>' +
              '<label class="radio-card' + (intl ? ' is-on' : '') + '"><input type="radio" name="qt-type" data-ctype value="International"' + (intl ? ' checked' : '') + '><span class="rc-dot"></span><span class="rc-main"><span class="rc-label">International buyer</span><span class="rc-price">Export · Incoterms &amp; docs</span></span></label>' +
            '</div>' +
          '</div>' +
          '<div class="form-section-title">Buyer requirements</div>' +
          area('requirements', 'Buyer requirements / application notes', { rows: 3, placeholder: 'Application, material, cycle time, site conditions, approvals…' }) +
          '<div class="grid-2">' + inp('qty', 'Expected order quantity', { placeholder: 'e.g. 2 machines' }) + inp('targetDate', 'Target delivery date', { type: 'date' }) + '</div>' +

          (intl ?
            '<div class="form-section-title">International buyer details</div>' +
            '<div class="grid-2">' +
              inp('destinationCountry', 'Destination country', { required: true }) +
              '<div class="field" data-f="currency"><label class="field-label">Preferred currency</label><select class="input" data-meta="currency">' +
                Object.keys(TZ.pricing.currencies).map(function (c) { return '<option value="' + c + '"' + (c === builder.meta.currency ? ' selected' : '') + '>' + c + ' — ' + U.esc(TZ.pricing.currencies[c].name) + '</option>'; }).join('') +
              '</select></div>' +
            '</div>' +
            '<div class="grid-3">' +
              '<div class="field"><label class="field-label">Preferred Incoterm <span class="req">*</span></label><select class="input" data-meta="incoterm">' +
                ['EXW', 'FOB', 'CIF', 'CFR', 'FCA', 'DAP', 'DDP'].map(function (x) { return '<option' + (builder.customer.incoterm === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') +
              '</select></div>' +
              inp('portLoading', 'Port of loading', { placeholder: 'e.g. Nhava Sheva (JNPT), India' }) +
              inp('portDestination', 'Destination port', { required: true, placeholder: 'e.g. Jebel Ali, Dubai' }) +
            '</div>' +
            area('shippingPreference', 'Shipping preference', { placeholder: 'Sea / air, container type, packing, consolidation…' }) +
            '<div class="field"><label class="field-label">Export documentation requirements</label>' + exportDocChecks() + '</div>'
          : '') +

          '<div class="form-section-title">Commercial terms (editable for this quotation)</div>' +
          '<div class="grid-2">' +
            '<div class="field"><label class="field-label">Delivery lead time</label><input class="input" data-meta="leadTime" value="' + U.esc(builder.meta.leadTime || '') + '"></div>' +
            '<div class="field"><label class="field-label">Warranty</label><input class="input" data-meta="warranty" value="' + U.esc(builder.meta.warranty || '') + '"></div>' +
          '</div>' +
          '<div class="field"><label class="field-label">Payment terms</label><input class="input" data-meta="paymentTerms" value="' + U.esc(builder.meta.paymentTerms || '') + '"></div>' +
          '<div class="field"><label class="field-label">Shipping notes</label><textarea class="input" rows="2" data-meta="shippingNotes">' + U.esc(builder.meta.shippingNotes || '') + '</textarea></div>' +
          '<div class="note-box" style="border-left:2px solid #7c3aed;background:rgba(124,58,237,.07);padding:10px 12px;border-radius:0 8px 8px 0;font-size:12px;color:#b9c0d0">' +
            'On generation, this quotation is stored in <b>Saved Configurations</b> and a record is added in <b>Customer Enquiries</b> with status "Quotation Sent".' +
          '</div>' +
        '</section>' +
        '<aside class="panel cfg-side" id="qt-side">' + sideHtml() + '</aside>' +
      '</div>';

    bind(view);
  }

  function bind(view) {
    const main = U.$('.cfg-main', view);
    const side = U.$('#qt-side', view);

    main.addEventListener('input', function (e) {
      const t = e.target;
      if (t.hasAttribute && t.hasAttribute('data-meta')) {
        const k = t.getAttribute('data-meta');
        builder.meta[k] = t.type === 'number' ? (t.value === '' ? 0 : Number(t.value)) : t.value;
        const fld = t.closest('.field'); if (fld) fld.classList.remove('has-error');
        return;
      }
      if (t.hasAttribute && t.hasAttribute('data-c')) {
        builder.customer[t.getAttribute('data-c')] = t.value;
        const fld = t.closest('.field'); if (fld) { fld.classList.remove('has-error'); const er = fld.querySelector('.field-err'); if (er) er.remove(); }
      }
    });

    main.addEventListener('change', function (e) {
      const t = e.target;
      if (t.hasAttribute && t.hasAttribute('data-ctype')) {
        const prev = builder.customer.type;
        builder.customer.type = t.value;
        if (t.value === 'International' && prev !== 'International') {
          if (builder.meta.currency === 'INR') builder.meta.currency = builder.customer.currency || 'USD';
          builder.meta.gstPct = settings().exportGstPct;
        } else if (t.value === 'Domestic' && prev !== 'Domestic') {
          builder.meta.currency = settings().displayCurrency || 'INR';
          builder.meta.gstPct = settings().gstPct;
        }
        render(view);
        return;
      }
      if (t.hasAttribute && t.hasAttribute('data-meta')) {
        const k = t.getAttribute('data-meta');
        if (k === 'incoterm') { builder.customer.incoterm = t.value; }
        else if (k === 'currency') { builder.meta.currency = t.value; builder.customer.currency = t.value; render(view); return; }
        else builder.meta[k] = t.type === 'number' ? Number(t.value) || 0 : t.value;
        return;
      }
      if (t.hasAttribute && t.hasAttribute('data-cdoc')) {
        const arr = U.$$('[data-cdoc]:checked', main).map(function (i) { return i.value; });
        builder.customer.exportDocs = arr;
        t.closest('.check-card').classList.toggle('is-on', t.checked);
      }
    });

    side.addEventListener('input', function (e) {
      const t = e.target;
      if (t.hasAttribute && t.hasAttribute('data-meta')) {
        const k = t.getAttribute('data-meta');
        if (k === 'currency') return;
        builder.meta[k] = t.value === '' ? 0 : Number(t.value);
        const fld = t.closest('.field'); if (fld) fld.classList.remove('has-error');
        updateTotals(view);
      }
    });

    side.addEventListener('change', function (e) {
      const t = e.target;
      if (t.hasAttribute && t.hasAttribute('data-meta')) {
        const k = t.getAttribute('data-meta');
        if (k === 'currency') {
          builder.meta.currency = t.value;
          if (isIntl()) builder.customer.currency = t.value;
          render(view);
        } else if (k === 'incoterm') {
          builder.customer.incoterm = t.value;
        }
      }
    });

    U.$('#qt-generate', view).addEventListener('click', function () { generate(view, true); });
    U.$('#qt-save-enq', view).addEventListener('click', function () { generate(view, false); });
  }

  /* ================= generate quotation ================= */
  function generate(view, doPrint) {
    const ok = validate();
    if (!ok) {
      const keys = Object.keys(builder.errors);
      U.toast('Please correct ' + keys.length + ' field' + (keys.length > 1 ? 's' : '') + ': ' + builder.errors[keys[0]], 'error');
      render(view);
      const first = U.$('.has-error', view);
      if (first && first.scrollIntoView) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    initMeta();
    const p = TZ.session.product();
    const D = TZ.session.dims();
    const st = settings();
    const cur = currency();
    const pr = TZ.pricing.compute(p, TZ.session.values, st, { currency: cur, discountPct: builder.meta.discountPct, gstPct: builder.meta.gstPct });

    const customer = U.clone(builder.customer);
    customer.currency = cur;
    if (customer.type !== 'International') {
      customer.incoterm = 'EXW'; customer.portLoading = ''; customer.portDestination = '';
      customer.destinationCountry = ''; customer.shippingPreference = ''; customer.exportDocs = [];
    }
    if (!customer.incoterm) customer.incoterm = 'EXW';

    /* 1. configuration record */
    let cfg = TZ.session.configId ? TZ.db.config(TZ.session.configId) : null;
    if (!cfg) {
      cfg = {
        id: U.uid('cfg'), ref: TZ.db.nextRef('config'), date: U.todayISO(),
        productId: p.id, productName: p.name, productCode: p.code, family: p.family, currency: 'INR', status: 'New'
      };
    }
    cfg.values = U.clone(TZ.session.values);
    cfg.dims = D;
    cfg.priceINR = pr.totalINR;
    cfg.customer = customer;
    cfg.customerName = customer.company;
    cfg.status = 'Quotation Sent';
    cfg.notes = customer.requirements || cfg.notes || '';
    if (TZ.db.config(cfg.id)) TZ.db.updateConfig(cfg.id, cfg);
    else { TZ.db.state.configurations.unshift(cfg); }
    TZ.session.configId = cfg.id;
    TZ.session.configRef = cfg.ref;

    /* 2. quotation record */
    const rec = TZ.db.buildQuoteRecord({
      product: p, values: TZ.session.values, dims: D, customer: customer, pricing: pr,
      configId: cfg.id, configRef: cfg.ref, status: 'Quotation Sent',
      leadTime: builder.meta.leadTime, paymentTerms: builder.meta.paymentTerms, warranty: builder.meta.warranty,
      incoterm: customer.incoterm, portLoading: customer.portLoading, portDestination: customer.portDestination,
      shippingNotes: builder.meta.shippingNotes
    });
    const q = TZ.db.addQuotation(rec);
    cfg.quotationNo = q.quoteNo;
    cfg.status = 'Quotation Sent';
    TZ.db.save();

    /* 3. enquiry record */
    const existing = TZ.db.state.enquiries.find(function (e) { return e.configId === cfg.id; });
    const enq = {
      quoteId: q.id, quoteNo: q.quoteNo, configId: cfg.id, configRef: cfg.ref, date: q.date,
      company: customer.company, contact: customer.contact, country: customer.country, type: customer.type,
      productName: p.name, amount: q.pricing.totalDisp, currency: q.pricing.currency, totalINR: q.pricing.totalINR,
      status: 'Quotation Sent', requirements: customer.requirements || ''
    };
    if (existing) TZ.db.updateEnquiry(existing.id, enq); else TZ.db.addEnquiry(enq);

    U.toast('Quotation ' + q.quoteNo + ' generated for ' + customer.company + '. Saved in Saved Configurations and Customer Enquiries.', 'success');
    render(view);

    if (doPrint) {
      print(q);
    }
  }

  function print(q) {
    const root = document.getElementById('print-root');
    if (!root) return;
    root.innerHTML = TZ.quotationPrint.buildQuote(q);
    U.toast('Opening print dialog. Select "Save as PDF" as the destination to download quotation ' + q.quoteNo + '.', 'info');
    setTimeout(function () { window.print(); }, 220);
  }

  function printExportPack(q) {
    const root = document.getElementById('print-root');
    if (!root) return;
    root.innerHTML = TZ.quotationPrint.buildExportPack(q);
    U.toast('Opening print dialog for the export document pack. Select "Save as PDF".', 'info');
    setTimeout(function () { window.print(); }, 220);
  }

  function exportCSV() {
    const rows = [['Quotation ref', 'Date', 'Valid until', 'Customer', 'Contact', 'Country', 'Customer type', 'Product code', 'Product', 'Configuration ref', 'Currency', 'Base', 'Customisation', 'Discount', 'Taxable', 'GST %', 'GST', 'Grand total', 'Grand total INR', 'Incoterm', 'Status']];
    TZ.db.state.quotations.forEach(function (q) {
      const c = q.customer || {}, p = q.pricing;
      rows.push([q.quoteNo, q.date, q.validUntil, c.company, c.contact, c.country, c.type, q.productCode, q.productName, q.configRef, p.currency,
        Math.round(p.baseDisp), Math.round(p.optionsTotalDisp), Math.round(p.discountDisp), Math.round(p.taxableDisp), p.gstPct, Math.round(p.gstDisp),
        Math.round(p.totalDisp), Math.round(p.totalINR), q.meta.incoterm, q.status]);
    });
    U.download('teezrox-quotations-' + U.todayISO() + '.csv', U.toCSV(rows), 'text/csv');
  }

  /* ================= export documentation module ================= */
  function exportView(view) {
    const quotes = TZ.db.state.quotations;
    if (!quotes.length) {
      view.innerHTML = '<div class="page-head"><div><h2 class="page-title">Export Documentation</h2><p class="page-sub">Export document checklists, commercial invoice summary and packing list pack for international quotations.</p></div></div>' +
        '<div class="panel">' + U.emptyState('⛴', 'No quotations yet', 'Generate an international quotation in the Price & Quotation Builder. The export documentation workspace uses saved quotations.', '<a class="btn btn-primary" href="#/quotation">Open quotation builder</a>') + '</div>';
      return;
    }
    let sel = quotes.find(function (q) { return q.id === builder.exportSel; });
    if (!sel) { sel = quotes.find(function (q) { return q.customer && q.customer.type === 'International'; }) || quotes[0]; builder.exportSel = sel.id; }
    const c = sel.company || TZ.db.state.company;
    const cust = sel.customer || {};
    const isIntl = cust.type === 'International';
    const docs = settings().exportDocList || [];
    const checked = sel.exportDocs || {};
    const reqByBuyer = cust.exportDocs || [];
    const co = TZ.db.state.company;
    const missing = [];
    if (!co.iec || /demo/i.test(co.iec)) missing.push('IEC (demo placeholder in Company Settings)');
    if (!co.bank || !co.bank.swift) missing.push('Bank SWIFT details');
    if (!cust.destinationCountry && isIntl) missing.push('Destination country');
    if (!cust.portDestination && isIntl) missing.push('Destination port');

    view.innerHTML =
      '<div class="page-head"><div>' +
        '<h2 class="page-title">Export Documentation</h2>' +
        '<p class="page-sub">Export readiness, buyer document requirements and printable export document pack (commercial invoice summary, packing list template, exporter declaration). Freight and duties are not calculated by the application.</p>' +
      '</div><div class="page-actions">' +
        '<button class="btn btn-primary" id="ex-print">Print export document pack</button>' +
      '</div></div>' +
      '<div class="panel" style="margin-bottom:16px">' +
        '<div class="toolbar" style="margin-bottom:0">' +
          '<div class="field" style="margin:0;flex:1 1 420px"><label class="field-label">Select quotation</label><select class="input" id="ex-select">' +
            quotes.map(function (q) {
              return '<option value="' + U.esc(q.id) + '"' + (q.id === sel.id ? ' selected' : '') + '>' + U.esc(q.quoteNo) + ' — ' + U.esc((q.customer && q.customer.company) || '—') + ' · ' + U.esc(q.productCode) + ' · ' + (q.customer && q.customer.type === 'International' ? 'International' : 'Domestic') + '</option>';
            }).join('') + '</select></div>' +
          '<div class="field" style="margin:0"><label class="field-label">Buyer type</label><div>' + (isIntl ? '<span class="badge badge-blue">International</span>' : '<span class="badge badge-dim">Domestic</span>') + '</div></div>' +
          '<div class="field" style="margin:0"><label class="field-label">Quotation value</label><div class="mono" style="padding-top:8px">' + U.money(sel.pricing.totalDisp, sel.pricing.currency) + '</div></div>' +
        '</div>' +
      '</div>' +
      '<div class="dash-grid">' +
        '<div>' +
          '<div class="panel"><div class="panel-head"><div class="panel-title"><span class="dot"></span>Export details</div><span class="panel-sub mono">' + U.esc(sel.quoteNo) + '</span></div>' +
            '<dl class="kv">' +
              '<dt>Exporter</dt><dd>' + U.esc(c.name || '—') + ' · IEC ' + U.esc(c.iec || '—') + '</dd>' +
              '<dt>Buyer / consignee</dt><dd>' + U.esc(cust.company || '—') + (cust.contact ? ' · ' + U.esc(cust.contact) : '') + '</dd>' +
              '<dt>Destination</dt><dd>' + U.esc(cust.destinationCountry || '—') + (cust.portDestination ? ' · ' + U.esc(cust.portDestination) : '') + '</dd>' +
              '<dt>Port of loading</dt><dd>' + U.esc(sel.meta.portLoading || '—') + '</dd>' +
              '<dt>Incoterm</dt><dd>' + U.esc(sel.meta.incoterm || 'EXW') + '</dd>' +
              '<dt>Currency</dt><dd>' + U.esc(sel.pricing.currency) + ' — ' + U.esc((TZ.pricing.currencies[sel.pricing.currency] || {}).name || '') + '</dd>' +
              '<dt>Shipping preference</dt><dd>' + U.esc(cust.shippingPreference || sel.meta.shippingNotes || '—') + '</dd>' +
              '<dt>Export contact</dt><dd>' + U.esc((co.exportContact && co.exportContact.name) || '—') + ' · ' + U.esc((co.exportContact && co.exportContact.email) || '') + ' · ' + U.esc((co.exportContact && co.exportContact.phone) || '') + '</dd>' +
              '<dt>Bank</dt><dd>' + U.esc((co.bank && co.bank.name) || '—') + ' · ' + U.esc((co.bank && co.bank.accountNo) || '') + ' · SWIFT ' + U.esc((co.bank && co.bank.swift) || '—') + '</dd>' +
            '</dl>' +
            (missing.length ? '<div class="note-box warn" style="margin-top:12px">Readiness check — review in Company Settings: ' + U.esc(missing.join('; ')) + '.</div>' : '<p class="demo-note" style="color:#7be8bf">Readiness check: basic exporter details are present (demo data).</p>') +
          '</div>' +
          '<div class="panel"><div class="panel-head"><div class="panel-title"><span class="dot"></span>Document checklist</div><span class="panel-sub">Saved per quotation</span></div>' +
            '<div class="check-grid">' + docs.map(function (d) {
              const on = checked[d] === true;
              return '<label class="check-card' + (on ? ' is-on' : '') + '"><input type="checkbox" data-exdoc value="' + U.esc(d) + '"' + (on ? ' checked' : '') + '>' +
                '<span class="rc-dot"></span><span class="rc-main"><span class="rc-label">' + U.esc(d) + '</span><span class="rc-price">' + (reqByBuyer.indexOf(d) !== -1 ? 'Requested by buyer' : 'Standard') + '</span></span></label>';
            }).join('') + '</div>' +
            '<p class="demo-note">Checklist state is stored in this browser and printed in the export document pack.</p>' +
          '</div>' +
        '</div>' +
        '<div>' +
          '<div class="panel"><div class="panel-head"><div class="panel-title"><span class="dot"></span>Document pack preview</div></div>' +
            '<div class="feed">' +
              '<div class="feed-item"><div class="feed-ico">01</div><div class="feed-main"><div class="feed-title">Export Commercial Invoice — Summary</div><div class="feed-sub">Exporter, consignee, goods, shipment terms, value, bank details</div></div></div>' +
              '<div class="feed-item"><div class="feed-ico">02</div><div class="feed-main"><div class="feed-title">Packing List — Template</div><div class="feed-sub">Goods lines, packing and marking, document checklist</div></div></div>' +
              '<div class="feed-item"><div class="feed-ico">03</div><div class="feed-main"><div class="feed-title">Exporter Declaration and Sign-off</div><div class="feed-sub">Declaration clauses, shipping details and signature block</div></div></div>' +
            '</div>' +
            '<p class="demo-note">The document pack is printed with the browser print dialog and watermarked "DEMONSTRATION EXPORT PACK". It is not a customs document.</p>' +
            '<button class="btn btn-primary btn-block" id="ex-print-2" style="margin-top:10px">Print export document pack (3 pages A4)</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    U.$('#ex-select', view).addEventListener('change', function (e) { builder.exportSel = e.target.value; exportView(view); });
    const doPrintPack = function () { printExportPack(sel); };
    U.$('#ex-print', view).addEventListener('click', doPrintPack);
    U.$('#ex-print-2', view).addEventListener('click', doPrintPack);
    view.addEventListener('change', function (e) {
      const t = e.target;
      if (!t.hasAttribute || !t.hasAttribute('data-exdoc')) return;
      sel.exportDocs = sel.exportDocs || {};
      if (t.checked) sel.exportDocs[t.value] = true; else delete sel.exportDocs[t.value];
      TZ.db.save();
      t.closest('.check-card').classList.toggle('is-on', t.checked);
    });
  }

  TZ.quotation = {
    render: render,
    print: print,
    printExportPack: printExportPack,
    prefillFromConfig: prefillFromConfig,
    prefillFromQuote: prefillFromQuote,
    exportCSV: exportCSV,
    exportView: exportView
  };
})();
