/* TEEZROX INDUSTRIAL CONFIGURE — customers.js
   Saved configurations and customer enquiries registers with search, filters and status pipeline. */
(function () {
  const U = TZ.util;

  function statusSelect(id, current, kind) {
    return '<select class="input" data-status="' + U.esc(id) + '" data-kind="' + kind + '">' +
      TZ.db.STATUSES.map(function (s) { return '<option' + (s === current ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select>';
  }

  function statusBadge(s) {
    const map = { 'New': 'badge-blue', 'Under Review': 'badge-amber', 'Engineering Review': 'badge-violet', 'Quotation Sent': 'badge-silver', 'Negotiation': 'badge-amber', 'Confirmed': 'badge-green', 'Closed': 'badge-dim' };
    return '<span class="badge ' + (map[s] || 'badge-dim') + '">' + U.esc(s || 'New') + '</span>';
  }

  function cfgCustomer(c) { return (c.customer && c.customer.company) || c.customerName || '—'; }

  function quotationForConfig(cfg) {
    return TZ.db.state.quotations.find(function (q) { return q.configId === cfg.id || (cfg.quotationNo && q.quoteNo === cfg.quotationNo); });
  }

  /* ================= SAVED CONFIGURATIONS ================= */
  const st = { q: '', status: 'all', type: 'all' };

  function savedRows() {
    const q = st.q.toLowerCase().trim();
    return TZ.db.state.configurations.filter(function (c) {
      if (st.status !== 'all' && (c.status || 'New') !== st.status) return false;
      const isIntl = c.customer && c.customer.type === 'International';
      if (st.type === 'intl' && !isIntl) return false;
      if (st.type === 'dom' && isIntl) return false;
      if (!q) return true;
      return [c.ref, c.productName, c.productCode, cfgCustomer(c), c.notes || ''].join(' ').toLowerCase().indexOf(q) !== -1;
    });
  }

  function savedTable() {
    const rows = savedRows();
    if (!rows.length) {
      return U.emptyState('◫', TZ.db.state.configurations.length ? 'No configurations match the filter' : 'No saved configurations yet',
        TZ.db.state.configurations.length ? 'Change the search or filters.' : 'Configure a product and press "Save configuration". Saved configurations stay in this browser.',
        '<a class="btn btn-primary btn-sm" href="#/catalogue">Browse catalogue</a>');
    }
    return '<div class="table-wrap"><table class="table"><thead><tr>' +
      '<th>Reference</th><th>Date</th><th>Customer / project</th><th>Product</th><th>Type</th><th class="t-right">Quotation value</th><th>Status</th><th class="t-right">Actions</th>' +
      '</tr></thead><tbody>' + rows.map(function (c) {
        const isIntl = c.customer && c.customer.type === 'International';
        const q = quotationForConfig(c);
        return '<tr>' +
          '<td><div class="t-strong mono">' + U.esc(c.ref) + '</div>' + (q ? '<div class="t-sub mono">' + U.esc(q.quoteNo) + '</div>' : '') + '</td>' +
          '<td class="nowrap">' + U.fmtDate(c.date) + '</td>' +
          '<td><div class="t-strong">' + U.esc(cfgCustomer(c)) + '</div>' + (c.notes ? '<div class="t-sub">' + U.esc(c.notes) + '</div>' : '') + '</td>' +
          '<td><div>' + U.esc(c.productName) + '</div><div class="t-sub mono">' + U.esc(c.productCode) + '</div></td>' +
          '<td>' + (isIntl ? '<span class="badge badge-blue">International</span>' : '<span class="badge badge-dim">Domestic</span>') + '</td>' +
          '<td class="t-right mono nowrap">' + U.money(q ? q.pricing.totalDisp : c.priceINR, q ? q.pricing.currency : (c.currency || 'INR')) + '</td>' +
          '<td>' + statusSelect(c.id, c.status || 'New', 'config') + '</td>' +
          '<td><div class="t-actions">' +
            '<button class="btn btn-outline btn-xs" data-load="' + c.id + '">Load</button>' +
            '<button class="btn btn-outline btn-xs" data-quote="' + c.id + '">Quote</button>' +
            (q ? '<button class="btn btn-primary btn-xs" data-pdf="' + q.id + '">PDF</button>' : '') +
            '<button class="btn btn-danger btn-xs" data-del="' + c.id + '">Delete</button>' +
          '</div></td>' +
        '</tr>';
      }).join('') + '</tbody></table></div>';
  }

  function saved(view) {
    view.innerHTML =
      '<div class="page-head"><div>' +
        '<h2 class="page-title">Saved Configurations <span class="badge badge-violet">' + TZ.db.state.configurations.length + ' records</span></h2>' +
        '<p class="page-sub">Every configuration saved from the configurator, with customer, product, quotation value and enquiry status. Data is stored locally in this browser.</p>' +
      '</div><div class="page-actions">' +
        '<button class="btn btn-outline" id="sv-export-cfg">Export configurations CSV</button>' +
        '<button class="btn btn-outline" id="sv-export-quotes">Export quotations CSV</button>' +
        '<a class="btn btn-primary" href="#/configurator">New configuration</a>' +
      '</div></div>' +
      '<div class="panel">' +
        '<div class="toolbar">' +
          '<input class="input search" id="sv-q" placeholder="Search reference, customer, product…" value="' + U.esc(st.q) + '">' +
          '<select class="input" id="sv-status" style="width:auto"><option value="all">All statuses</option>' + TZ.db.STATUSES.map(function (s) { return '<option' + (st.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select>' +
          '<select class="input" id="sv-type" style="width:auto"><option value="all">Domestic + International</option><option value="dom"' + (st.type === 'dom' ? ' selected' : '') + '>Domestic only</option><option value="intl"' + (st.type === 'intl' ? ' selected' : '') + '>International only</option></select>' +
          '<span class="panel-sub" id="sv-count">' + savedRows().length + ' records</span>' +
        '</div>' +
        '<div id="sv-table">' + savedTable() + '</div>' +
      '</div>';

    const tableEl = U.$('#sv-table', view);
    function refresh() {
      tableEl.innerHTML = savedTable();
      U.$('#sv-count', view).textContent = savedRows().length + ' records';
    }
    U.$('#sv-q', view).addEventListener('input', U.debounce(function (e) { st.q = e.target.value; refresh(); }, 150));
    U.$('#sv-status', view).addEventListener('change', function (e) { st.status = e.target.value; refresh(); });
    U.$('#sv-type', view).addEventListener('change', function (e) { st.type = e.target.value; refresh(); });

    tableEl.addEventListener('change', function (e) {
      const sel = e.target.closest('[data-status]');
      if (!sel) return;
      const cfg = TZ.db.config(sel.getAttribute('data-status'));
      if (!cfg) return;
      const status = sel.value;
      cfg.status = status;
      const q = quotationForConfig(cfg);
      if (q) q.status = status;
      const enq = TZ.db.state.enquiries.find(function (x) { return x.configId === cfg.id; });
      if (enq) enq.status = status;
      TZ.db.save();
      U.toast('Status updated to "' + status + '".', 'success');
    });

    tableEl.addEventListener('click', function (e) {
      const b = e.target.closest('[data-load],[data-quote],[data-pdf],[data-del]');
      if (!b) return;
      if (b.hasAttribute('data-load')) {
        const cfg = TZ.db.config(b.getAttribute('data-load'));
        if (TZ.session.loadConfig(cfg)) location.hash = '#/configurator';
      } else if (b.hasAttribute('data-quote')) {
        const cfg = TZ.db.config(b.getAttribute('data-quote'));
        if (TZ.session.loadConfig(cfg)) { TZ.quotation.prefillFromConfig(cfg); location.hash = '#/quotation'; }
      } else if (b.hasAttribute('data-pdf')) {
        const q = TZ.db.quotation(b.getAttribute('data-pdf'));
        if (q) TZ.quotation.print(q);
      } else if (b.hasAttribute('data-del')) {
        const cfg = TZ.db.config(b.getAttribute('data-del'));
        if (!cfg) return;
        U.confirm('Delete configuration?', 'Delete configuration ' + cfg.ref + '? Linked quotations and enquiries are kept.', 'Delete', true).then(function (ok) {
          if (!ok) return;
          TZ.db.deleteConfig(cfg.id);
          if (TZ.session.configId === cfg.id) { TZ.session.configId = null; TZ.session.configRef = null; }
          U.toast('Configuration deleted.', 'info');
          renderRefresh(view);
        });
      }
    });

    U.$('#sv-export-cfg', view).addEventListener('click', function () {
      exportConfigurationsCSV(); U.toast('Configurations exported as CSV.', 'success');
    });
    U.$('#sv-export-quotes', view).addEventListener('click', function () {
      TZ.quotation.exportCSV(); U.toast('Quotations exported as CSV.', 'success');
    });
  }

  function renderRefresh(view) {
    /* re-render current module in place */
    const hash = location.hash || '#/saved';
    if (hash.indexOf('/saved') !== -1) saved(view);
    else if (hash.indexOf('/enquiries') !== -1) enquiries(view);
  }

  function exportConfigurationsCSV() {
    const rows = [['Reference', 'Date', 'Customer', 'Customer type', 'Country', 'Product code', 'Product', 'Configuration (JSON)', 'Width mm', 'Height mm', 'Length mm', 'Value INR', 'Currency', 'Quotation value', 'Quotation ref', 'Status', 'Notes']];
    TZ.db.state.configurations.forEach(function (c) {
      const q = quotationForConfig(c);
      const cust = c.customer || {};
      rows.push([c.ref, c.date, cfgCustomer(c), cust.type || 'Domestic', cust.country || '', c.productCode, c.productName, JSON.stringify(c.values || {}), c.dims ? c.dims.W : '', c.dims ? c.dims.H : '', c.dims ? c.dims.L : '', c.priceINR, q ? q.pricing.currency : 'INR', q ? Math.round(q.pricing.totalDisp) : c.priceINR, q ? q.quoteNo : '', c.status || 'New', c.notes || '']);
    });
    U.download('teezrox-configurations-' + U.todayISO() + '.csv', U.toCSV(rows), 'text/csv');
  }

  /* ================= CUSTOMER ENQUIRIES ================= */
  const eq = { q: '', status: 'all' };

  function enquiryRows() {
    const q = eq.q.toLowerCase().trim();
    return TZ.db.state.enquiries.filter(function (e) {
      if (eq.status !== 'all' && (e.status || 'New') !== eq.status) return false;
      if (!q) return true;
      return [e.ref, e.company, e.contact, e.country, e.productName, e.configRef, e.quoteNo].join(' ').toLowerCase().indexOf(q) !== -1;
    });
  }

  function enquiryTable() {
    const rows = enquiryRows();
    if (!rows.length) {
      return U.emptyState('✉', TZ.db.state.enquiries.length ? 'No enquiries match the filter' : 'No customer enquiries yet',
        'Generate a quotation from the Price & Quotation Builder. Each quotation creates an enquiry record here.',
        '<a class="btn btn-primary btn-sm" href="#/quotation">Open quotation builder</a>');
    }
    return '<div class="table-wrap"><table class="table"><thead><tr>' +
      '<th>Enquiry</th><th>Date</th><th>Customer</th><th>Product</th><th>Config ref</th><th>Type</th><th class="t-right">Amount</th><th>Status</th><th class="t-right">Actions</th>' +
      '</tr></thead><tbody>' + rows.map(function (e) {
        return '<tr>' +
          '<td><div class="t-strong mono">' + U.esc(e.ref) + '</div>' + (e.quoteNo ? '<div class="t-sub mono">' + U.esc(e.quoteNo) + '</div>' : '<div class="t-sub">No quotation yet</div>') + '</td>' +
          '<td class="nowrap">' + U.fmtDate(e.date) + '</td>' +
          '<td><div class="t-strong">' + U.esc(e.company || '—') + '</div><div class="t-sub">' + U.esc(e.contact || '') + (e.country ? ' · ' + U.esc(e.country) : '') + '</div></td>' +
          '<td>' + U.esc(e.productName) + '</td>' +
          '<td class="mono">' + U.esc(e.configRef || '—') + '</td>' +
          '<td>' + (e.type === 'International' ? '<span class="badge badge-blue">International</span>' : '<span class="badge badge-dim">Domestic</span>') + '</td>' +
          '<td class="t-right mono nowrap">' + U.money(e.amount, e.currency || 'INR') + '</td>' +
          '<td>' + statusSelect(e.id, e.status || 'New', 'enquiry') + '</td>' +
          '<td><div class="t-actions">' +
            '<button class="btn btn-outline btn-xs" data-view="' + e.id + '">View</button>' +
            (e.quoteId && TZ.db.quotation(e.quoteId) ? '<button class="btn btn-primary btn-xs" data-pdf="' + e.quoteId + '">PDF</button>' : '') +
            '<button class="btn btn-ghost btn-xs" data-open="' + e.id + '">Open</button>' +
            '<button class="btn btn-danger btn-xs" data-del="' + e.id + '">Delete</button>' +
          '</div></td>' +
        '</tr>';
      }).join('') + '</tbody></table></div>';
  }

  function enquiryModal(e) {
    const q = e.quoteId ? TZ.db.quotation(e.quoteId) : null;
    const cust = q ? q.customer : null;
    const kv = function (k, v) { return '<dt>' + U.esc(k) + '</dt><dd>' + U.esc(v || '—') + '</dd>'; };
    U.openModal({
      title: 'Enquiry ' + e.ref + ' — ' + (e.company || 'Customer'),
      size: 'modal-lg',
      body: '<div class="grid-2">' +
        '<div><div class="form-section-title" style="margin-top:0">Customer</div><dl class="kv">' +
          kv('Company', e.company) + kv('Contact', e.contact) + kv('Country', e.country) + kv('Customer type', e.type) +
          (cust ? kv('Email', cust.email) + kv('Phone', cust.phone) + kv('City', cust.city) + kv('GSTIN', cust.gstin) : '') +
        '</dl></div>' +
        '<div><div class="form-section-title" style="margin-top:0">Enquiry</div><dl class="kv">' +
          kv('Enquiry ref', e.ref) + kv('Date', U.fmtDate(e.date)) + kv('Status', e.status) + kv('Product', e.productName) +
          kv('Configuration ref', e.configRef) + kv('Quotation ref', e.quoteNo) + kv('Value', U.money(e.amount, e.currency || 'INR')) +
        '</dl></div>' +
      '</div>' +
      (e.requirements ? '<div class="form-section-title">Buyer requirements</div><p class="muted" style="font-size:12.5px">' + U.esc(e.requirements) + '</p>' : '') +
      (cust && cust.type === 'International' ? '<div class="form-section-title">International buyer details</div><dl class="kv">' +
        kv('Destination country', cust.destinationCountry) + kv('Preferred currency', cust.currency) + kv('Incoterm', cust.incoterm) +
        kv('Port of loading', cust.portLoading) + kv('Destination port', cust.portDestination) + kv('Shipping preference', cust.shippingPreference) +
        kv('Export documents', (cust.exportDocs || []).join(', ')) + '</dl>' : '') +
      (q ? '<div class="form-section-title">Quotation summary</div><div class="table-wrap"><table class="table"><thead><tr><th>Item</th><th class="t-right">Amount</th></tr></thead><tbody>' +
        '<tr><td class="t-strong">Base price — standard configuration</td><td class="t-right mono">' + U.money(q.pricing.baseDisp, q.pricing.currency) + '</td></tr>' +
        q.pricing.items.map(function (it) { return '<tr><td>' + U.esc(it.label) + ': ' + U.esc(it.text) + '</td><td class="t-right mono">' + (Math.abs(it.amountINR) < 0.5 ? 'Included' : U.money(it.amountDisp, q.pricing.currency)) + '</td></tr>'; }).join('') +
        '<tr><td class="t-strong">Grand total</td><td class="t-right mono t-strong">' + U.money(q.pricing.totalDisp, q.pricing.currency) + '</td></tr>' +
        '</tbody></table></div>' : ''),
      actions: q ? [
        { label: 'Close', cls: 'btn-outline' },
        { label: 'Open in quotation builder', cls: 'btn-outline', onClick: function () { TZ.session.loadConfig(TZ.db.config(q.configId) || { productId: q.productId, values: q.values, dims: q.dims }); TZ.quotation.prefillFromQuote(q); location.hash = '#/quotation'; } },
        { label: 'Download PDF quotation', cls: 'btn-primary', onClick: function () { TZ.quotation.print(q); } }
      ] : [{ label: 'Close', cls: 'btn-outline' }]
    });
  }

  function enquiries(view) {
    view.innerHTML =
      '<div class="page-head"><div>' +
        '<h2 class="page-title">Customer Enquiries <span class="badge badge-violet">' + TZ.db.state.enquiries.length + ' records</span></h2>' +
        '<p class="page-sub">Enquiry pipeline from first contact to confirmed order. Change the status inline. Statuses also update the linked configuration and quotation.</p>' +
      '</div><div class="page-actions">' +
        '<button class="btn btn-outline" id="eq-export">Export enquiries CSV</button>' +
        '<a class="btn btn-primary" href="#/quotation">New enquiry / quotation</a>' +
      '</div></div>' +
      '<div class="panel">' +
        '<div class="chips" id="eq-chips" style="margin-bottom:12px">' +
          ['all'].concat(TZ.db.STATUSES).map(function (s) {
            const n = s === 'all' ? TZ.db.state.enquiries.length : TZ.db.state.enquiries.filter(function (e) { return (e.status || 'New') === s; }).length;
            return '<button class="chip' + (eq.status === s ? ' is-active' : '') + '" data-st="' + U.esc(s) + '">' + U.esc(s === 'all' ? 'All' : s) + ' <span class="cnt">' + n + '</span></button>';
          }).join('') +
        '</div>' +
        '<div class="toolbar">' +
          '<input class="input search" id="eq-q" placeholder="Search enquiry, company, product, country…" value="' + U.esc(eq.q) + '">' +
          '<span class="panel-sub" id="eq-count">' + enquiryRows().length + ' records</span>' +
        '</div>' +
        '<div id="eq-table">' + enquiryTable() + '</div>' +
      '</div>';

    const tableEl = U.$('#eq-table', view);
    function refresh() {
      tableEl.innerHTML = enquiryTable();
      U.$('#eq-count', view).textContent = enquiryRows().length + ' records';
    }
    U.$('#eq-q', view).addEventListener('input', U.debounce(function (e) { eq.q = e.target.value; refresh(); }, 150));
    U.$('#eq-chips', view).addEventListener('click', function (e) {
      const b = e.target.closest('[data-st]');
      if (!b) return;
      eq.status = b.getAttribute('data-st');
      enquiries(view);
    });

    tableEl.addEventListener('change', function (e) {
      const sel = e.target.closest('[data-status]');
      if (!sel) return;
      TZ.db.setEnquiryStatus(sel.getAttribute('data-status'), sel.value);
      U.toast('Enquiry status updated to "' + sel.value + '".', 'success');
    });

    tableEl.addEventListener('click', function (e) {
      const b = e.target.closest('[data-view],[data-pdf],[data-open],[data-del]');
      if (!b) return;
      const id = b.getAttribute('data-view') || b.getAttribute('data-pdf') || b.getAttribute('data-open') || b.getAttribute('data-del');
      if (b.hasAttribute('data-view')) {
        const enq = TZ.db.enquiry(id); if (enq) enquiryModal(enq);
      } else if (b.hasAttribute('data-pdf')) {
        const q = TZ.db.quotation(id); if (q) TZ.quotation.print(q);
      } else if (b.hasAttribute('data-open')) {
        const enq = TZ.db.enquiry(id); if (!enq) return;
        const q = enq.quoteId ? TZ.db.quotation(enq.quoteId) : null;
        const cfg = enq.configId ? TZ.db.config(enq.configId) : null;
        if (cfg) TZ.session.loadConfig(cfg);
        else if (q) TZ.session.setProduct(q.productId, q.values, { configRef: q.configRef });
        if (q) TZ.quotation.prefillFromQuote(q);
        location.hash = '#/quotation';
      } else if (b.hasAttribute('data-del')) {
        const enq = TZ.db.enquiry(id); if (!enq) return;
        U.confirm('Delete enquiry?', 'Delete enquiry ' + enq.ref + '? The linked quotation is kept.', 'Delete', true).then(function (ok) {
          if (!ok) return;
          TZ.db.deleteEnquiry(id);
          U.toast('Enquiry deleted.', 'info');
          enquiries(view);
        });
      }
    });

    U.$('#eq-export', view).addEventListener('click', function () {
      const rows = [['Enquiry ref', 'Date', 'Company', 'Contact', 'Country', 'Type', 'Product', 'Config ref', 'Quotation ref', 'Amount', 'Currency', 'Amount INR', 'Status', 'Requirements']];
      TZ.db.state.enquiries.forEach(function (e) {
        rows.push([e.ref, e.date, e.company, e.contact, e.country, e.type, e.productName, e.configRef, e.quoteNo || '', e.amount, e.currency || 'INR', Math.round(e.totalINR || 0), e.status, e.requirements || '']);
      });
      U.download('teezrox-enquiries-' + U.todayISO() + '.csv', U.toCSV(rows), 'text/csv');
      U.toast('Enquiries exported as CSV.', 'success');
    });
  }

  TZ.customers = { saved: saved, enquiries: enquiries, statusBadge: statusBadge, exportConfigurationsCSV: exportConfigurationsCSV, quotationForConfig: quotationForConfig };
})();
