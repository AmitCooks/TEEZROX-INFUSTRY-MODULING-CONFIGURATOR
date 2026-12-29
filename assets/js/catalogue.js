/* TEEZROX INDUSTRIAL CONFIGURE — catalogue.js
   Product catalogue browser and catalogue management (add / edit / import / export). */
(function () {
  const U = TZ.util;
  const state = { filter: 'all', q: '', sort: 'name' };

  function thumb(product) {
    if (product.image) return '<img src="' + U.esc(product.image) + '" alt="' + U.esc(product.name) + '">';
    return TZ.draw.render(product, 'front', TZ.draw.baseDims(product));
  }

  function priceLabel(inr) {
    const st = TZ.db.state.settings;
    return U.money(TZ.pricing.convert(inr, st.displayCurrency || 'INR', st), st.displayCurrency || 'INR');
  }

  function filtered() {
    const q = state.q.toLowerCase().trim();
    return TZ.db.enabledProducts().filter(function (p) {
      if (state.filter !== 'all' && p.category !== state.filter) return false;
      if (!q) return true;
      return (p.name + ' ' + p.code + ' ' + (p.subtype || '') + ' ' + (p.description || '') + ' ' + TZ.db.categoryName(p.category)).toLowerCase().indexOf(q) !== -1;
    }).sort(function (a, b) {
      if (state.sort === 'price-asc') return a.basePrice - b.basePrice;
      if (state.sort === 'price-desc') return b.basePrice - a.basePrice;
      if (state.sort === 'code') return a.code.localeCompare(b.code);
      return a.name.localeCompare(b.name);
    });
  }

  function cardHtml(p) {
    const specs = (p.specs || []).slice(0, 3);
    return '<article class="prod-card">' +
      '<div class="prod-thumb">' + thumb(p) +
        '<span class="prod-cat badge badge-silver">' + U.esc(TZ.db.categoryName(p.category)) + '</span>' +
      '</div>' +
      '<div class="prod-body">' +
        '<h3 class="prod-name">' + U.esc(p.name) + '</h3>' +
        '<div class="prod-meta"><span class="mono">' + U.esc(p.code) + '</span><span>·</span><span>' + U.esc(p.subtype || '') + '</span></div>' +
        '<p class="prod-desc">' + U.esc(p.description || '') + '</p>' +
        '<div class="prod-specs">' + specs.map(function (s) { return '<span>' + U.esc(s.label) + ': ' + U.esc(s.value) + '</span>'; }).join('') + '</div>' +
        '<div class="prod-foot">' +
          '<div class="prod-price"><small>BASE DEMO PRICE</small><b>' + priceLabel(p.basePrice) + '</b></div>' +
          '<div class="prod-actions">' +
            '<button class="btn btn-outline btn-sm" data-details="' + U.esc(p.id) + '">Details</button>' +
            '<button class="btn btn-primary btn-sm" data-configure="' + U.esc(p.id) + '">Configure</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function gridHtml() {
    const list = filtered();
    if (!list.length) return U.emptyState('▦', 'No products match', 'Change the category filter or search term.', '<button class="btn btn-outline btn-sm" id="cat-clear">Clear filters</button>');
    return '<div class="cat-grid">' + list.map(cardHtml).join('') + '</div>';
  }

  function bindGrid(root, view) {
    root.querySelectorAll('[data-configure]').forEach(function (b) {
      b.addEventListener('click', function () {
        TZ.session.setProduct(b.getAttribute('data-configure'));
        location.hash = '#/configurator';
      });
    });
    root.querySelectorAll('[data-details]').forEach(function (b) {
      b.addEventListener('click', function () { productModal(TZ.db.product(b.getAttribute('data-details'))); });
    });
    const clear = root.querySelector('#cat-clear');
    if (clear) clear.addEventListener('click', function () {
      state.filter = 'all'; state.q = '';
      const si = U.$('#cat-search', view); if (si) si.value = '';
      render(view);
    });
  }

  function productModal(p) {
    if (!p) return;
    const D = TZ.draw.baseDims(p);
    const cat = TZ.db.categoryName(p.category);
    U.openModal({
      title: p.name,
      size: 'modal-xl',
      body: '<div class="grid-2">' +
        '<div>' +
          '<div class="prod-thumb" style="border:1px solid #232938;border-radius:8px">' + thumb(p) + '</div>' +
          '<div class="dwg-chips" style="margin-top:10px"><span class="dwg-chip">W <b>' + D.W + '</b> mm</span><span class="dwg-chip">H <b>' + D.H + '</b> mm</span><span class="dwg-chip">L <b>' + D.L + '</b> mm</span></div>' +
          '<p class="demo-note">Demonstration illustration. Not a manufacturing drawing. Base dimensions are indicative and change with the configuration.</p>' +
        '</div>' +
        '<div>' +
          '<div class="row" style="gap:8px;margin-bottom:8px"><span class="badge badge-violet">' + U.esc(cat) + '</span><span class="mono muted">' + U.esc(p.code) + '</span></div>' +
          '<p class="muted" style="font-size:12.5px;line-height:1.6">' + U.esc(p.description || '') + '</p>' +
          '<div class="section-cap" style="margin-top:10px">Technical specifications</div>' +
          '<table class="spec-table">' + (p.specs || []).map(function (s) { return '<tr><td>' + U.esc(s.label) + '</td><td>' + U.esc(s.value) + '</td></tr>'; }).join('') + '</table>' +
          '<div class="row-between" style="margin-top:12px"><div class="prod-price"><small>BASE DEMONSTRATION PRICE</small><b>' + priceLabel(p.basePrice) + '</b></div>' +
          '<div class="row"><button class="btn btn-outline" data-close>Close</button><button class="btn btn-primary" id="pm-config">Configure this product</button></div></div>' +
          '<p class="demo-note">All prices are illustrative demonstration prices, not manufacturer-approved selling prices.</p>' +
        '</div>' +
      '</div>',
      onMount: function (wrap, close) {
        wrap.querySelector('#pm-config').addEventListener('click', function () {
          close();
          TZ.session.setProduct(p.id);
          location.hash = '#/configurator';
        });
      }
    });
  }

  /* ---------------- catalogue view ---------------- */
  function render(view) {
    const counts = { all: TZ.db.enabledProducts().length };
    TZ.db.state.categories.forEach(function (c) {
      counts[c.id] = TZ.db.enabledProducts().filter(function (p) { return p.category === c.id; }).length;
    });
    view.innerHTML =
      '<div class="page-head"><div>' +
        '<h2 class="page-title">Product Catalogue <span class="badge badge-silver">DEMO CATALOGUE</span></h2>' +
        '<p class="page-sub">TEEZROX INDUSTRIAL SYSTEMS — DEMONSTRATION CATALOGUE. Select a product, then configure specifications, view engineering drawings and build a quotation.</p>' +
      '</div><div class="page-actions">' +
        '<button class="btn btn-outline" id="cat-export">Export catalogue CSV</button>' +
        '<a class="btn btn-outline" href="#/manage">Catalogue management</a>' +
      '</div></div>' +
      '<div class="chips" id="cat-chips" style="margin-bottom:12px">' +
        ['all'].concat(TZ.db.state.categories.map(function (c) { return c.id; })).map(function (id) {
          const name = id === 'all' ? 'All products' : TZ.db.categoryName(id);
          return '<button class="chip' + (state.filter === id ? ' is-active' : '') + '" data-cat="' + id + '">' + U.esc(name) + ' <span class="cnt">' + (counts[id] || 0) + '</span></button>';
        }).join('') +
      '</div>' +
      '<div class="toolbar">' +
        '<input class="input search" id="cat-search" placeholder="Search by name, code, application…" value="' + U.esc(state.q) + '">' +
        '<select class="input" id="cat-sort" style="width:auto">' +
          '<option value="name"' + (state.sort === 'name' ? ' selected' : '') + '>Sort: name</option>' +
          '<option value="code"' + (state.sort === 'code' ? ' selected' : '') + '>Sort: product code</option>' +
          '<option value="price-asc"' + (state.sort === 'price-asc' ? ' selected' : '') + '>Sort: price (low → high)</option>' +
          '<option value="price-desc"' + (state.sort === 'price-desc' ? ' selected' : '') + '>Sort: price (high → low)</option>' +
        '</select>' +
        '<span class="panel-sub" id="cat-count">' + filtered().length + ' products</span>' +
      '</div>' +
      '<div id="cat-grid">' + gridHtml() + '</div>';

    const grid = U.$('#cat-grid', view);
    bindGrid(grid, view);
    U.$('#cat-chips', view).addEventListener('click', function (e) {
      const b = e.target.closest('[data-cat]');
      if (!b) return;
      state.filter = b.getAttribute('data-cat');
      U.$$('#cat-chips .chip', view).forEach(function (c) { c.classList.toggle('is-active', c === b); });
      grid.innerHTML = gridHtml(); bindGrid(grid, view);
      U.$('#cat-count', view).textContent = filtered().length + ' products';
    });
    U.$('#cat-search', view).addEventListener('input', U.debounce(function (e) {
      state.q = e.target.value;
      grid.innerHTML = gridHtml(); bindGrid(grid, view);
      U.$('#cat-count', view).textContent = filtered().length + ' products';
    }, 160));
    U.$('#cat-sort', view).addEventListener('change', function (e) {
      state.sort = e.target.value;
      grid.innerHTML = gridHtml(); bindGrid(grid, view);
    });
    U.$('#cat-export', view).addEventListener('click', function () {
      U.download('teezrox-product-catalogue-' + U.todayISO() + '.csv', TZ.db.productsToCSV(), 'text/csv');
      U.toast('Product catalogue exported as CSV.', 'success');
    });
  }

  /* ---------------- catalogue management ---------------- */
  function manage(view) {
    const products = TZ.db.state.products;
    view.innerHTML =
      '<div class="page-head"><div>' +
        '<h2 class="page-title">Catalogue Management</h2>' +
        '<p class="page-sub">Add and edit products, specifications, base prices, configuration options and option prices. Changes apply immediately in the configurator and quotations. All data is saved in this browser.</p>' +
      '</div><div class="page-actions">' +
        '<button class="btn btn-primary" id="mg-add">+ Add product</button>' +
        '<button class="btn btn-outline" id="mg-import">Import CSV</button>' +
        '<button class="btn btn-outline" id="mg-export">Export CSV</button>' +
        '<button class="btn btn-outline" id="mg-backup">Backup JSON</button>' +
        '<button class="btn btn-outline" id="mg-restore">Restore JSON</button>' +
      '</div></div>' +
      '<div class="manage-grid">' +
        '<div class="mini-stat"><b>' + products.length + '</b><span>Products</span></div>' +
        '<div class="mini-stat"><b>' + products.filter(function (p) { return p.enabled !== false; }).length + '</b><span>Enabled</span></div>' +
        '<div class="mini-stat"><b>' + TZ.db.state.categories.length + '</b><span>Categories</span></div>' +
        '<div class="mini-stat"><b>' + products.reduce(function (s, p) { return s + (p.options || []).length; }, 0) + '</b><span>Configurable options</span></div>' +
      '</div>' +
      '<div class="panel">' +
        '<div class="panel-head"><div class="panel-title"><span class="dot"></span>Product records</div>' +
          '<span class="panel-sub">Import / export uses the full option structure as JSON inside CSV cells.</span></div>' +
        '<div class="table-wrap"><table class="table"><thead><tr>' +
          '<th>Product</th><th>Category</th><th>Drawing</th><th class="t-right">Base price (INR)</th><th>Options</th><th>Status</th><th class="t-right">Actions</th>' +
        '</tr></thead><tbody>' + products.map(function (p) {
          return '<tr>' +
            '<td><div class="t-strong">' + U.esc(p.name) + '</div><div class="t-sub mono">' + U.esc(p.code) + '</div></td>' +
            '<td>' + U.esc(TZ.db.categoryName(p.category)) + '</td>' +
            '<td class="mono">' + U.esc(p.drawing || p.family) + '</td>' +
            '<td class="t-right mono">' + U.money(p.basePrice, 'INR') + '</td>' +
            '<td class="mono">' + (p.options || []).length + '</td>' +
            '<td>' + (p.enabled === false ? '<span class="badge badge-dim">Disabled</span>' : '<span class="badge badge-green">Enabled</span>') + '</td>' +
            '<td><div class="t-actions">' +
              '<button class="btn btn-outline btn-xs" data-edit="' + p.id + '">Edit</button>' +
              '<button class="btn btn-ghost btn-xs" data-dup="' + p.id + '">Duplicate</button>' +
              '<button class="btn btn-ghost btn-xs" data-toggle="' + p.id + '">' + (p.enabled === false ? 'Enable' : 'Disable') + '</button>' +
              '<button class="btn btn-danger btn-xs" data-del="' + p.id + '">Delete</button>' +
            '</div></td>' +
          '</tr>';
        }).join('') + '</tbody></table></div>' +
      '</div>' +
      '<input type="file" id="mg-file" accept=".csv,text/csv" style="display:none">' +
      '<input type="file" id="mg-json" accept=".json,application/json" style="display:none">';

    const file = U.$('#mg-file', view);
    const jsonFile = U.$('#mg-json', view);

    U.$('#mg-add', view).addEventListener('click', function () { editProduct(TZ.db.newProduct(), true, function () { manage(view); }); });
    U.$('#mg-import', view).addEventListener('click', function () { file.click(); });
    U.$('#mg-export', view).addEventListener('click', function () {
      U.download('teezrox-product-catalogue-' + U.todayISO() + '.csv', TZ.db.productsToCSV(), 'text/csv');
      U.toast('Catalogue exported as CSV.', 'success');
    });
    U.$('#mg-backup', view).addEventListener('click', function () {
      TZ.db.exportBackup();
      U.toast('Full application backup downloaded as JSON.', 'success');
    });
    U.$('#mg-restore', view).addEventListener('click', function () { jsonFile.click(); });

    file.addEventListener('change', function () {
      const f = file.files[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = function () {
        const res = TZ.db.importProductsCSV(String(rd.result || ''));
        if (res.error) U.toast(res.error, 'error');
        else U.toast('Catalogue import: ' + res.added + ' added, ' + res.updated + ' updated, ' + res.skipped + ' skipped.', res.added || res.updated ? 'success' : 'warn');
        manage(view);
      };
      rd.readAsText(f);
      file.value = '';
    });
    jsonFile.addEventListener('change', function () {
      const f = jsonFile.files[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = function () {
        const res = TZ.db.restoreBackup(String(rd.result || ''));
        if (!res.ok) U.toast(res.error, 'error');
        else { U.toast('Backup restored. Reloading data.', 'success'); setTimeout(function () { location.reload(); }, 600); }
      };
      rd.readAsText(f);
      jsonFile.value = '';
    });

    view.addEventListener('click', function (e) {
      const b = e.target.closest('[data-edit],[data-dup],[data-toggle],[data-del]');
      if (!b) return;
      if (b.hasAttribute('data-edit')) {
        const p = TZ.db.product(b.getAttribute('data-edit'));
        editProduct(U.clone(p), false, function () { manage(view); });
      } else if (b.hasAttribute('data-dup')) {
        const src = TZ.db.product(b.getAttribute('data-dup'));
        if (!src) return;
        const copy = U.clone(src);
        copy.id = U.uid('prd'); copy.code = src.code + '-C'; copy.name = src.name + ' (copy)';
        TZ.db.saveProduct(copy);
        U.toast('Product duplicated.', 'success');
        manage(view);
      } else if (b.hasAttribute('data-toggle')) {
        const p = TZ.db.product(b.getAttribute('data-toggle'));
        if (!p) return;
        p.enabled = p.enabled === false;
        TZ.db.saveProduct(p);
        manage(view);
      } else if (b.hasAttribute('data-del')) {
        const p = TZ.db.product(b.getAttribute('data-del'));
        if (!p) return;
        U.confirm('Delete product?', 'Delete "' + p.name + '"? Existing configurations and quotations keep their saved copies.', 'Delete product', true).then(function (ok) {
          if (!ok) return;
          TZ.db.deleteProduct(p.id);
          U.toast('Product deleted.', 'info');
          manage(view);
        });
      }
    });
  }

  /* ---------------- product editor ---------------- */
  function editProduct(p, isNew, done) {
    const cats = TZ.db.state.categories;
    const families = ['injection', 'blow', 'extrusion', 'mould', 'screw', 'recycling', 'pipe', 'auxiliary'];
    const drawingOpts = ['injection', 'blow', 'extruder', 'recycling', 'screw', 'mould', 'pipe', 'auxiliary'];
    let working = U.clone(p);

    function specsHtml() {
      return (working.specs || []).map(function (s, i) {
        return '<div class="ed-row ed-spec" data-spec="' + i + '"><input class="input" data-sf="label" value="' + U.esc(s.label) + '" placeholder="Label"><input class="input" data-sf="value" value="' + U.esc(s.value) + '" placeholder="Value"><button type="button" class="ed-del" data-spec-del="' + i + '">✕</button></div>';
      }).join('');
    }

    function choicesHtml(o, oi) {
      return (o.choices || []).map(function (c, ci) {
        return '<div class="ed-row ed-choice" data-choice="' + ci + '" data-json="' + U.esc(JSON.stringify(c)) + '">' +
          '<input class="input" data-cf="label" value="' + U.esc(c.label) + '" placeholder="Label">' +
          '<input class="input" data-cf="value" value="' + U.esc(c.value) + '" placeholder="Value">' +
          '<input class="input" data-cf="price" type="number" value="' + (Number(c.price) || 0) + '" placeholder="Price">' +
          '<input class="input ed-dims" data-cf="dW" type="number" value="' + (c.dims && c.dims.W || 0) + '" title="Δ width mm">' +
          '<input class="input ed-dims" data-cf="dH" type="number" value="' + (c.dims && c.dims.H || 0) + '" title="Δ height mm">' +
          '<input class="input ed-dims" data-cf="dL" type="number" value="' + (c.dims && c.dims.L || 0) + '" title="Δ length mm">' +
          '<button type="button" class="ed-del" data-choice-del="' + ci + '">✕</button>' +
        '</div>';
      }).join('');
    }

    function optionsHtml() {
      return (working.options || []).map(function (o, oi) {
        const needsChoices = ['select', 'radio', 'checks'].indexOf(o.type) !== -1;
        return '<div class="opt-editor" data-opt="' + oi + '" data-json="' + U.esc(JSON.stringify(o)) + '">' +
          '<div class="opt-editor-top">' +
            '<input class="input" data-of="label" value="' + U.esc(o.label) + '" placeholder="Option label">' +
            '<input class="input" data-of="key" value="' + U.esc(o.key) + '" placeholder="key">' +
            '<select class="input" data-of="type">' + ['select', 'radio', 'checkbox', 'checks', 'number', 'text', 'file'].map(function (t) { return '<option value="' + t + '"' + (o.type === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select>' +
            '<input class="input" data-of="section" value="' + U.esc(o.section || '') + '" placeholder="Step / section">' +
            '<label class="check-line" style="margin:0;font-size:11px"><input type="checkbox" data-of="required"' + (o.required ? ' checked' : '') + '> Required</label>' +
            '<button type="button" class="ed-del" data-opt-del="' + oi + '">✕</button>' +
          '</div>' +
          '<div class="grid-4">' +
            '<div class="field"><label class="field-label">Default</label><input class="input" data-of="default" value="' + U.esc(Array.isArray(o.default) ? o.default.join('|') : (o.default == null ? '' : o.default)) + '"></div>' +
            '<div class="field"><label class="field-label">Price / unit rate</label><input class="input" data-of="price" type="number" value="' + (o.price || o.pricePerUnit || 0) + '"></div>' +
            '<div class="field"><label class="field-label">Min / max</label><div class="row" style="gap:6px"><input class="input" data-of="min" type="number" value="' + (o.min == null ? '' : o.min) + '" placeholder="min"><input class="input" data-of="max" type="number" value="' + (o.max == null ? '' : o.max) + '" placeholder="max"></div></div>' +
            '<div class="field"><label class="field-label">Unit</label><input class="input" data-of="unit" value="' + U.esc(o.unit || '') + '" placeholder="mm, kW, T…"></div>' +
          '</div>' +
          (needsChoices ? '<div class="ed-opt-head"><span>Choice label</span><span>Value</span><span>Price ₹</span><span class="ed-dims-h">ΔW</span><span class="ed-dims-h">ΔH</span><span class="ed-dims-h">ΔL</span><span></span></div>' + choicesHtml(o, oi) +
            '<button type="button" class="btn btn-ghost btn-xs" data-choice-add="' + oi + '">+ Add choice</button>' : '') +
        '</div>';
      }).join('');
    }

    const body =
      '<div class="form-section-title">Product identity</div>' +
      '<div class="grid-2">' +
        '<div class="field"><label class="field-label">Product name</label><input class="input" id="pe-name" value="' + U.esc(working.name) + '"></div>' +
        '<div class="field"><label class="field-label">Product code</label><input class="input" id="pe-code" value="' + U.esc(working.code) + '"></div>' +
        '<div class="field"><label class="field-label">Category</label><select class="input" id="pe-cat">' + cats.map(function (c) { return '<option value="' + c.id + '"' + (working.category === c.id ? ' selected' : '') + '>' + U.esc(c.name) + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label class="field-label">Sub-type / short label</label><input class="input" id="pe-sub" value="' + U.esc(working.subtype || '') + '"></div>' +
      '</div>' +
      '<div class="field"><label class="field-label">Short description</label><textarea class="input" id="pe-desc" rows="2">' + U.esc(working.description || '') + '</textarea></div>' +
      '<div class="grid-4">' +
        '<div class="field"><label class="field-label">Base price (INR)</label><input class="input" id="pe-price" type="number" value="' + (Number(working.basePrice) || 0) + '"></div>' +
        '<div class="field"><label class="field-label">Base width W (mm)</label><input class="input" id="pe-w" type="number" value="' + (working.baseDims.W || 0) + '"></div>' +
        '<div class="field"><label class="field-label">Base height H (mm)</label><input class="input" id="pe-h" type="number" value="' + (working.baseDims.H || 0) + '"></div>' +
        '<div class="field"><label class="field-label">Base length L (mm)</label><input class="input" id="pe-l" type="number" value="' + (working.baseDims.L || 0) + '"></div>' +
      '</div>' +
      '<div class="grid-4">' +
        '<div class="field"><label class="field-label">Family (configurator)</label><select class="input" id="pe-family">' + families.map(function (f) { return '<option value="' + f + '"' + (working.family === f ? ' selected' : '') + '>' + f + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label class="field-label">Drawing</label><select class="input" id="pe-drawing">' + drawingOpts.map(function (f) { return '<option value="' + f + '"' + (working.drawing === f ? ' selected' : '') + '>' + f + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label class="field-label">Drawing variant (auxiliary)</label><select class="input" id="pe-variant">' + ['', 'dryer', 'chiller', 'screen'].map(function (f) { return '<option value="' + f + '"' + ((working.drawVariant || '') === f ? ' selected' : '') + '>' + (f || '—') + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label class="field-label">Status</label><label class="check-line" style="margin-top:8px"><input type="checkbox" id="pe-enabled"' + (working.enabled !== false ? ' checked' : '') + '> Product enabled in catalogue</label></div>' +
      '</div>' +
      '<div class="grid-2">' +
        '<div class="field"><label class="field-label">Local product image (optional)</label><input class="input" type="file" id="pe-image" accept="image/*"><div class="field-hint">Stored in this browser as a data URL. Keep images small (below 400 KB).</div><img class="img-preview' + (working.image ? '' : ' hidden') + '" id="pe-image-prev" src="' + U.esc(working.image || '') + '" alt="Product image preview"></div>' +
        '<div class="field"><label class="field-label">Technical notes (internal)</label><textarea class="input" id="pe-notes" rows="3">' + U.esc(working.notes || '') + '</textarea></div>' +
      '</div>' +
      '<div class="form-section-title">Technical specifications</div>' +
      '<div id="pe-specs">' + specsHtml() + '</div>' +
      '<button type="button" class="btn btn-ghost btn-sm" id="pe-spec-add">+ Add specification row</button>' +
      '<div class="form-section-title">Configuration options and option prices</div>' +
      '<p class="field-hint" style="margin-bottom:8px">Option prices are adders against the standard configuration. Delta width / height / length (mm) change the technical drawing dimensions.</p>' +
      '<div id="pe-options">' + optionsHtml() + '</div>' +
      '<button type="button" class="btn btn-ghost btn-sm" id="pe-opt-add">+ Add configuration option</button>' +
      '<div class="field" style="margin-top:12px"><label class="field-label">Default option values (optional, JSON)</label><input class="input" id="pe-drawdefaults" value="' + U.esc(JSON.stringify(working.drawDefaults || {})) + '" placeholder=\'{"cavities":4}\'></div>';

    const m = U.openModal({
      title: isNew ? 'Add product' : 'Edit product — ' + p.name,
      size: 'modal-xl',
      body: body,
      actions: [
        { label: 'Cancel', cls: 'btn-outline' },
        {
          label: isNew ? 'Create product' : 'Save product', cls: 'btn-primary',
          onClick: function (close, wrap) { save(wrap); }
        }
      ]
    });

    function collect(wrap) {
      const v = function (id) { const el = wrap.querySelector(id); return el ? el.value.trim() : ''; };
      const n = function (id) { return Number(v(id)) || 0; };
      working.name = v('#pe-name') || 'Untitled product';
      working.code = v('#pe-code') || 'TZX-NEW';
      working.category = v('#pe-cat');
      const cat = TZ.db.category(working.category);
      working.family = v('#pe-family') || (cat ? cat.family : 'injection');
      working.subtype = v('#pe-sub');
      working.description = v('#pe-desc');
      working.basePrice = n('#pe-price');
      working.baseDims = { W: n('#pe-w') || 1000, H: n('#pe-h') || 1000, L: n('#pe-l') || 1000 };
      working.drawing = v('#pe-drawing') || working.family;
      working.drawVariant = v('#pe-variant');
      working.enabled = wrap.querySelector('#pe-enabled').checked;
      working.notes = v('#pe-notes');
      try { working.drawDefaults = JSON.parse(v('#pe-drawdefaults') || '{}'); } catch (e) { working.drawDefaults = {}; }

      working.specs = [];
      wrap.querySelectorAll('.ed-spec').forEach(function (row) {
        const label = row.querySelector('[data-sf="label"]').value.trim();
        const value = row.querySelector('[data-sf="value"]').value.trim();
        if (label || value) working.specs.push({ label: label || 'Specification', value: value || '—' });
      });

      const original = (working.options || []);
      const opts = [];
      wrap.querySelectorAll('.opt-editor').forEach(function (block, oi) {
        let base = {};
        try { base = JSON.parse(block.getAttribute('data-json') || '{}'); } catch (e) { base = {}; }
        const o = Object.assign({}, base);
        o.label = block.querySelector('[data-of="label"]').value.trim() || 'Option';
        o.key = block.querySelector('[data-of="key"]').value.trim() || ('opt' + oi);
        o.type = block.querySelector('[data-of="type"]').value;
        o.section = block.querySelector('[data-of="section"]').value.trim() || 'General';
        o.required = block.querySelector('[data-of="required"]').checked;
        const defRaw = block.querySelector('[data-of="default"]').value.trim();
        if (o.type === 'checks') o.default = defRaw ? defRaw.split('|').map(function (s) { return s.trim(); }).filter(Boolean) : [];
        else if (o.type === 'checkbox') o.default = defRaw === 'true' || defRaw === 'on' || defRaw === '1';
        else if (o.type === 'number') o.default = defRaw === '' ? '' : Number(defRaw);
        else o.default = defRaw;
        const price = Number(block.querySelector('[data-of="price"]').value) || 0;
        if (o.type === 'number') o.pricePerUnit = price; else o.price = price;
        const min = block.querySelector('[data-of="min"]').value;
        const max = block.querySelector('[data-of="max"]').value;
        if (min !== '') o.min = Number(min); else delete o.min;
        if (max !== '') o.max = Number(max); else delete o.max;
        o.unit = block.querySelector('[data-of="unit"]').value.trim();
        if (['select', 'radio', 'checks'].indexOf(o.type) !== -1) {
          o.choices = [];
          block.querySelectorAll('.ed-choice').forEach(function (row) {
            let c = {};
            try { c = JSON.parse(row.getAttribute('data-json') || '{}'); } catch (e) { c = {}; }
            c.label = row.querySelector('[data-cf="label"]').value.trim();
            c.value = row.querySelector('[data-cf="value"]').value.trim() || c.label;
            c.price = Number(row.querySelector('[data-cf="price"]').value) || 0;
            const dW = Number(row.querySelector('[data-cf="dW"]').value) || 0;
            const dH = Number(row.querySelector('[data-cf="dH"]').value) || 0;
            const dL = Number(row.querySelector('[data-cf="dL"]').value) || 0;
            if (dW || dH || dL) c.dims = { W: dW, H: dH, L: dL }; else delete c.dims;
            if (c.label) o.choices.push(c);
          });
          if (!o.choices.length) o.choices = [{ value: 'Standard', label: 'Standard', price: 0 }];
        } else {
          delete o.choices;
        }
        opts.push(o);
      });
      working.options = opts;
    }

    function save(wrap) {
      collect(wrap);
      TZ.db.saveProduct(working);
      U.toast((isNew ? 'Product created: ' : 'Product saved: ') + working.name, 'success');
      if (done) done();
    }

    m.el.addEventListener('click', function (e) {
      const t = e.target;
      if (t.id === 'pe-spec-add') {
        collect(m.el);
        working.specs = working.specs || [];
        working.specs.push({ label: '', value: '' });
        m.el.querySelector('#pe-specs').innerHTML = specsHtml();
      } else if (t.hasAttribute('data-spec-del')) {
        collect(m.el);
        working.specs.splice(Number(t.getAttribute('data-spec-del')), 1);
        m.el.querySelector('#pe-specs').innerHTML = specsHtml();
      } else if (t.id === 'pe-opt-add') {
        collect(m.el);
        working.options = working.options || [];
        working.options.push({ key: 'newOption', label: 'New option', type: 'select', section: 'Configuration', default: '', choices: [{ value: 'Standard', label: 'Standard', price: 0 }] });
        m.el.querySelector('#pe-options').innerHTML = optionsHtml();
      } else if (t.hasAttribute('data-opt-del')) {
        collect(m.el);
        working.options.splice(Number(t.getAttribute('data-opt-del')), 1);
        m.el.querySelector('#pe-options').innerHTML = optionsHtml();
      } else if (t.hasAttribute('data-choice-add')) {
        collect(m.el);
        const oi = Number(t.getAttribute('data-choice-add'));
        working.options[oi].choices = working.options[oi].choices || [];
        working.options[oi].choices.push({ value: 'New', label: 'New choice', price: 0 });
        m.el.querySelector('#pe-options').innerHTML = optionsHtml();
      } else if (t.hasAttribute('data-choice-del')) {
        collect(m.el);
        const oi = Number(t.closest('.opt-editor').getAttribute('data-opt'));
        working.options[oi].choices.splice(Number(t.getAttribute('data-choice-del')), 1);
        m.el.querySelector('#pe-options').innerHTML = optionsHtml();
      }
    });

    m.el.querySelector('#pe-image').addEventListener('change', function (e) {
      const f = e.target.files[0]; if (!f) return;
      if (f.size > 700000) { U.toast('Image is large. Use an image below 700 KB.', 'warn'); }
      const rd = new FileReader();
      rd.onload = function () {
        working.image = String(rd.result || '');
        const prev = m.el.querySelector('#pe-image-prev');
        prev.src = working.image; prev.classList.remove('hidden');
      };
      rd.readAsDataURL(f);
    });
  }

  TZ.catalogue = { render: render, manage: manage, thumb: thumb, productModal: productModal };
})();
