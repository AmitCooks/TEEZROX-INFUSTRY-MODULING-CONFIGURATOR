/* TEEZROX INDUSTRIAL CONFIGURE — configurator.js
   Multi-step interactive product configurator with live summary, validation and saving. */
(function () {
  const U = TZ.util;

  const session = {
    productId: null,
    values: {},
    step: 0,
    configId: null,
    configRef: null,
    customerName: '',
    notes: '',
    errors: {}
  };
  TZ.session = session;

  session.setProduct = function (id, keepValues, meta) {
    const p = TZ.db.product(id);
    if (!p) return false;
    session.productId = id;
    session.values = keepValues ? Object.assign({}, keepValues) : TZ.db.defaultValues(p);
    session.step = 0;
    session.errors = {};
    session.configId = (meta && meta.configId) || null;
    session.configRef = (meta && meta.configRef) || null;
    session.customerName = (meta && meta.customerName) || '';
    session.notes = (meta && meta.notes) || '';
    return true;
  };

  session.loadConfig = function (cfg) {
    if (!cfg) return false;
    const p = TZ.db.product(cfg.productId);
    if (!p) { U.toast('The product for this configuration is not in the catalogue.', 'error'); return false; }
    const values = TZ.db.defaultValues(p);
    Object.assign(values, U.clone(cfg.values || {}));
    session.setProduct(p.id, values, { configId: cfg.id, configRef: cfg.ref, customerName: (cfg.customer && cfg.customer.company) || cfg.customerName || '', notes: cfg.notes || '' });
    return true;
  };

  session.product = function () { return TZ.db.product(session.productId); };

  session.dims = function () {
    const p = session.product();
    return p ? TZ.draw.computeDims(p, session.values) : { W: 0, H: 0, L: 0, params: {} };
  };

  session.pricing = function (opts) {
    const p = session.product();
    if (!p) return null;
    return TZ.pricing.compute(p, session.values, TZ.db.state.settings, opts || {});
  };

  function currency() { return TZ.db.state.settings.displayCurrency || 'INR'; }

  function diffLabel(amountINR, perUnit) {
    if (Math.abs(amountINR) < 0.5) return 'Included';
    const st = TZ.db.state.settings;
    const cur = currency();
    const v = TZ.pricing.convert(amountINR, cur, st);
    return (amountINR > 0 ? '+ ' : '− ') + U.money(Math.abs(v), cur) + (perUnit ? ' / unit' : '');
  }

  function defaultChoicePrice(o) {
    if (o.type !== 'select' && o.type !== 'radio') return 0;
    const dc = (o.choices || []).find(function (c) { return c.value === String(o.default); });
    return dc ? Number(dc.price) || 0 : 0;
  }

  function steps(product) {
    const out = [];
    TZ.pricing.visible(product, session.values).forEach(function (o) {
      const sec = o.section || 'General';
      let s = out.find(function (x) { return x.title === sec; });
      if (!s) { s = { title: sec, options: [] }; out.push(s); }
      s.options.push(o);
    });
    return out;
  }

  function validateOption(o, value) {
    if (!U.isVisible(o, session.values)) return '';
    if (o.required) {
      if (o.type === 'select' || o.type === 'radio') {
        if (value === '' || value == null) return 'Select ' + o.label + '.';
      } else if (o.type === 'checks') {
        if (!Array.isArray(value) || !value.length) return 'Select at least one option for ' + o.label + '.';
      } else if (o.type === 'number') {
        if (value === '' || value == null) return 'Enter ' + o.label + '.';
      } else if (o.type === 'text' || o.type === 'file') {
        if (!String(value || '').trim()) return 'Enter ' + o.label + '.';
      }
    }
    if (o.type === 'number' && value !== '' && value != null) {
      const n = Number(value);
      if (!isFinite(n)) return o.label + ' must be a number.';
      if (o.min !== undefined && n < o.min) return o.label + ' must be at least ' + o.min + (o.unit ? ' ' + o.unit : '') + '.';
      if (o.max !== undefined && n > o.max) return o.label + ' must not exceed ' + o.max + (o.unit ? ' ' + o.unit : '') + '.';
    }
    return '';
  }

  function validateSteps(product) {
    session.errors = {};
    let firstBad = -1;
    steps(product).forEach(function (s, si) {
      s.options.forEach(function (o) {
        const err = validateOption(o, session.values[o.key]);
        if (err) { session.errors[o.key] = err; if (firstBad === -1) firstBad = si; }
      });
    });
    return firstBad;
  }

  /* ---------- markup ---------- */
  function fieldHtml(o) {
    const val = session.values[o.key];
    const err = session.errors[o.key] || '';
    const hint = o.hint ? '<div class="field-hint">' + U.esc(o.hint) + '</div>' : '';
    const errHtml = err ? '<div class="field-err">' + U.esc(err) + '</div>' : '';
    const req = o.required ? '<span class="req">*</span>' : '';
    let control = '';
    const key = U.esc(o.key);

    if (o.type === 'select') {
      control = '<select class="input" data-key="' + key + '" data-type="select">' +
        (o.choices || []).map(function (c) {
          const diff = (Number(c.price) || 0) - defaultChoicePrice(o);
          return '<option value="' + U.esc(c.value) + '"' + (String(val) === c.value ? ' selected' : '') + '>' + U.esc(c.label) + ' — ' + U.esc(diffLabel(diff)) + '</option>';
        }).join('') + '</select>';
    } else if (o.type === 'radio') {
      control = '<div class="radio-cards">' + (o.choices || []).map(function (c) {
        const diff = (Number(c.price) || 0) - defaultChoicePrice(o);
        const on = String(val) === c.value;
        return '<label class="radio-card' + (on ? ' is-on' : '') + '">' +
          '<input type="radio" name="opt_' + key + '" data-key="' + key + '" data-type="radio" value="' + U.esc(c.value) + '"' + (on ? ' checked' : '') + '>' +
          '<span class="rc-dot"></span><span class="rc-main"><span class="rc-label">' + U.esc(c.label) + '</span>' +
          '<span class="rc-price">' + U.esc(diffLabel(diff)) + '</span></span></label>';
      }).join('') + '</div>';
    } else if (o.type === 'checks') {
      const arr = Array.isArray(val) ? val.map(String) : [];
      control = '<div class="check-grid">' + (o.choices || []).map(function (c) {
        const on = arr.indexOf(c.value) !== -1;
        return '<label class="check-card' + (on ? ' is-on' : '') + '">' +
          '<input type="checkbox" data-key="' + key + '" data-type="checks" value="' + U.esc(c.value) + '"' + (on ? ' checked' : '') + '>' +
          '<span class="rc-dot"></span><span class="rc-main"><span class="rc-label">' + U.esc(c.label) + '</span>' +
          '<span class="rc-price">' + U.esc(diffLabel(Number(c.price) || 0)) + '</span></span></label>';
      }).join('') + '</div>';
    } else if (o.type === 'checkbox') {
      const on = val === true || val === 'true';
      control = '<label class="check-card check-wide' + (on ? ' is-on' : '') + '">' +
        '<input type="checkbox" data-key="' + key + '" data-type="checkbox"' + (on ? ' checked' : '') + '>' +
        '<span class="rc-dot"></span><span class="rc-main"><span class="rc-label">' + U.esc(o.label) + '</span>' +
        '<span class="rc-price">' + U.esc(diffLabel(Number(o.price) || 0)) + '</span></span></label>';
    } else if (o.type === 'number') {
      const ppu = Number(o.pricePerUnit) || 0;
      let priceNote = '';
      if (ppu) {
        const cur0 = currency();
        const rate0 = TZ.pricing.convert(ppu, cur0, TZ.db.state.settings);
        priceNote = 'Rate: ' + U.esc(U.money(rate0, cur0)) + (o.unit ? ' per ' + U.esc(o.unit) : '') +
          ' above or below the standard value of ' + U.esc(o.default) + (o.unit ? ' ' + U.esc(o.unit) : '') + '.';
      }
      control = '<div class="num-wrap"><input type="number" class="input" data-key="' + key + '" data-type="number" value="' + U.esc(val == null ? '' : val) + '"' +
        (o.min !== undefined ? ' min="' + o.min + '"' : '') + (o.max !== undefined ? ' max="' + o.max + '"' : '') + (o.step ? ' step="' + o.step + '"' : '') + '>' +
        (o.unit ? '<span class="num-unit">' + U.esc(o.unit) + '</span>' : '') + '</div>' +
        '<div class="field-hint">' + (o.min !== undefined ? 'Range ' + o.min + ' – ' + o.max + ' ' + U.esc(o.unit || '') + '. ' : '') + priceNote + '</div>';
    } else if (o.type === 'text') {
      control = '<input type="text" class="input" data-key="' + key + '" data-type="text" value="' + U.esc(val || '') + '" placeholder="' + U.esc(o.placeholder || '') + '"' + (o.maxLength ? ' maxlength="' + o.maxLength + '"' : '') + '>';
    } else if (o.type === 'file') {
      control = '<div class="file-row"><input type="file" class="input file-input" data-key="' + key + '" data-type="file" accept=".pdf,.dwg,.dxf,.step,.stp,.igs,.iges,.stl,.png,.jpg,.jpeg,.zip">' +
        '<span class="file-name">' + (val ? U.esc(val) : 'No file selected') + '</span>' +
        (val ? '<button type="button" class="btn btn-ghost btn-sm" data-clear-file="' + key + '">Clear</button>' : '') + '</div>';
    }
    return '<div class="field' + (err ? ' has-error' : '') + '" data-field="' + key + '">' +
      '<label class="field-label">' + U.esc(o.label) + ' ' + req + '</label>' + control + hint + errHtml + '</div>';
  }

  function summaryHtml() {
    const p = session.product();
    if (!p) return '';
    const st = TZ.db.state.settings;
    const cur = currency();
    const pr = session.pricing({ currency: cur });
    const D = session.dims();
    const items = pr.items;
    let rows = '';
    if (!items.length) {
      rows = '<li class="sum-empty">Standard configuration — no options selected yet.</li>';
    } else {
      items.forEach(function (it) {
        const amt = Math.abs(it.amountINR) < 0.5 ? '<span class="sum-inc">Included</span>' : '<span class="sum-amt">' + U.esc(diffLabel(it.amountINR)) + '</span>';
        rows += '<li><span class="sum-lab">' + U.esc(it.label) + '</span><span class="sum-val">' + U.esc(it.text) + '</span>' + amt + '</li>';
      });
    }
    return '<div class="sum-head"><span class="badge badge-violet">Live configuration</span><span class="mono sum-ref">' + U.esc(session.configRef || 'UNSAVED') + '</span></div>' +
      '<h3 class="sum-title">' + U.esc(p.name) + '</h3>' +
      '<div class="sum-meta"><span class="mono">' + U.esc(p.code) + '</span><span>·</span><span>' + U.esc(TZ.db.categoryName(p.category)) + '</span></div>' +
      '<ul class="sum-list">' + rows + '</ul>' +
      '<div class="sum-dims"><span>W <b>' + D.W + '</b> mm</span><span>H <b>' + D.H + '</b> mm</span><span>L <b>' + D.L + '</b> mm</span></div>' +
      '<div class="price-box">' +
        '<div class="prow"><span>Base price — standard configuration</span><b>' + U.money(pr.baseDisp, cur) + '</b></div>' +
        '<div class="prow"><span>Customisation charges</span><b>' + (pr.optionsTotalDisp > 0 ? '+' : '') + U.money(pr.optionsTotalDisp, cur) + '</b></div>' +
        '<div class="prow prow-sub"><span>Subtotal</span><b>' + U.money(pr.subtotalDisp, cur) + '</b></div>' +
        '<div class="prow prow-dim"><span>GST @ ' + pr.gstPct + '% (estimate)</span><b>' + U.money(pr.gstDisp, cur) + '</b></div>' +
        '<div class="prow prow-total"><span>Estimated quotation value</span><b>' + U.money(pr.totalDisp, cur) + '</b></div>' +
      '</div>' +
      '<p class="demo-note">Illustrative demonstration prices in ' + cur + '. Not a manufacturer-approved selling price.</p>' +
      '<div class="side-dwg"><div class="mini-label">FRONT VIEW · DEMONSTRATION DRAWING — NOT FOR MANUFACTURING</div>' + TZ.draw.render(p, 'front', D) + '</div>' +
      '<div class="side-actions">' +
        '<a class="btn btn-outline btn-sm" href="#/drawings">Technical drawings</a>' +
        '<a class="btn btn-primary btn-sm" href="#/quotation">Price &amp; quotation</a>' +
      '</div>';
  }

  /* ---------- render ---------- */
  function render(view) {
    const db = TZ.db;
    const enabled = db.enabledProducts();
    if (!enabled.length) {
      view.innerHTML = '<div class="panel">' + U.emptyState('▦', 'No products available', 'Add or enable products in Catalogue Management.', '<a class="btn btn-primary" href="#/manage">Open Catalogue Management</a>') + '</div>';
      return;
    }
    if (!session.productId || !db.product(session.productId) || db.product(session.productId).enabled === false) {
      const keep = session.productId && db.product(session.productId) ? session.productId : enabled[0].id;
      if (!db.product(keep)) session.setProduct(enabled[0].id); else if (!session.productId) session.setProduct(enabled[0].id);
    }
    const p = session.product();
    let st = steps(p);
    if (!st.length) st = [{ title: 'Configuration', options: [] }];
    if (session.step > st.length - 1) session.step = st.length - 1;
    if (session.step < 0) session.step = 0;
    const step = st[session.step];

    const groups = db.state.categories.map(function (c) {
      const items = enabled.filter(function (x) { return x.category === c.id; });
      if (!items.length) return '';
      return '<optgroup label="' + U.esc(c.name) + '">' + items.map(function (x) {
        return '<option value="' + U.esc(x.id) + '"' + (x.id === p.id ? ' selected' : '') + '>' + U.esc(x.name) + ' (' + U.esc(x.code) + ')</option>';
      }).join('') + '</optgroup>';
    }).join('');

    view.innerHTML =
      '<div class="cfg-layout">' +
        '<section class="panel cfg-main">' +
          '<div class="cfg-product-row">' +
            '<div class="cfg-picker"><label class="field-label">Selected product</label><select class="input" id="cfg-product">' + groups + '</select></div>' +
            '<div class="cfg-prod-meta"><span class="badge badge-silver">' + U.esc(TZ.db.categoryName(p.category)) + '</span>' +
              '<span class="cfg-subtype">' + U.esc(p.subtype || '') + '</span></div>' +
            '<button type="button" class="btn btn-ghost btn-sm" id="cfg-reset-all" title="Reset product to standard configuration">Reset product</button>' +
          '</div>' +
          '<ol class="steps" id="cfg-steps">' + st.map(function (s, i) {
            const cls = i === session.step ? 'is-current' : (i < session.step ? 'is-done' : '');
            return '<li><button type="button" class="step-btn ' + cls + '" data-goto="' + i + '"><span class="step-num">' + (i < session.step ? '✓' : (i + 1)) + '</span><span class="step-name">' + U.esc(s.title) + '</span></button></li>';
          }).join('') + '</ol>' +
          '<div class="step-head"><div class="step-count">Step ' + (session.step + 1) + ' of ' + st.length + '</div><h2 class="step-title">' + U.esc(step.title) + '</h2></div>' +
          '<div class="cfg-form" id="cfg-form">' + (step.options.length ? step.options.map(fieldHtml).join('') : '<p class="muted">This product has no configurable options. You can still save it and generate a quotation.</p>') + '</div>' +
          '<div class="cfg-nav">' +
            '<button type="button" class="btn btn-outline" id="cfg-prev"' + (session.step === 0 ? ' disabled' : '') + '>← Previous</button>' +
            '<div class="cfg-nav-right">' +
              '<button type="button" class="btn btn-ghost" id="cfg-clear">Clear selections</button>' +
              '<button type="button" class="btn btn-outline" id="cfg-save">Save configuration</button>' +
              (session.step < st.length - 1
                ? '<button type="button" class="btn btn-primary" id="cfg-next">Next →</button>'
                : '<button type="button" class="btn btn-primary" id="cfg-finish">Finish &amp; build quotation →</button>') +
            '</div>' +
          '</div>' +
        '</section>' +
        '<aside class="panel cfg-side" id="cfg-side">' + summaryHtml() + '</aside>' +
      '</div>';

    const formEl = U.$('#cfg-form', view);
    const sideEl = U.$('#cfg-side', view);

    function refreshSide() { sideEl.innerHTML = summaryHtml(); bindSideLinks(); }
    function bindSideLinks() { /* links are plain anchors */ }
    function refreshForm() {
      const st2 = steps(p);
      const cur = Math.min(session.step, st2.length - 1);
      const s = st2[cur];
      const stepHead = U.$('.step-title', view);
      if (stepHead) stepHead.textContent = s.title;
      const count = U.$('.step-count', view);
      if (count) count.textContent = 'Step ' + (cur + 1) + ' of ' + st2.length;
      formEl.innerHTML = s.options.length ? s.options.map(fieldHtml).join('') : '<p class="muted">This product has no configurable options. You can still save it and generate a quotation.</p>';
      /* update step indicator */
      const stepsEl = U.$('#cfg-steps', view);
      if (stepsEl) stepsEl.innerHTML = st2.map(function (x, i) {
        const cls = i === cur ? 'is-current' : (i < cur ? 'is-done' : '');
        return '<li><button type="button" class="step-btn ' + cls + '" data-goto="' + i + '"><span class="step-num">' + (i < cur ? '✓' : (i + 1)) + '</span><span class="step-name">' + U.esc(x.title) + '</span></button></li>';
      }).join('');
      bindNav();
      /* swap finish/next button if visibility changed the step count */
    }

    function updateValueFromTarget(t) {
      const key = t.getAttribute('data-key');
      const type = t.getAttribute('data-type');
      if (!key) return false;
      if (type === 'radio') { if (t.checked) session.values[key] = t.value; }
      else if (type === 'select') session.values[key] = t.value;
      else if (type === 'checkbox') session.values[key] = !!t.checked;
      else if (type === 'checks') {
        const arr = U.$$('input[data-key="' + key + '"]:checked', formEl).map(function (i) { return i.value; });
        session.values[key] = arr;
      }
      else if (type === 'number') {
        session.values[key] = t.value === '' ? '' : t.value;
        return 'soft';
      }
      else if (type === 'text') { session.values[key] = t.value; return 'soft'; }
      else if (type === 'file') { session.values[key] = t.files && t.files[0] ? t.files[0].name : ''; }
      return true;
    }

    formEl.addEventListener('input', function (e) {
      const t = e.target;
      if (!t || !t.getAttribute) return;
      const res = updateValueFromTarget(t);
      if (res === 'soft') {
        /* live update without re-render (keeps focus in number/text inputs) */
        if (session.errors[t.getAttribute('data-key')]) { delete session.errors[t.getAttribute('data-key')]; }
        refreshSide();
      }
    });

    formEl.addEventListener('change', function (e) {
      const t = e.target;
      if (!t || !t.getAttribute) return;
      const key = t.getAttribute('data-key');
      if (t.getAttribute('data-type') === 'file') {
        updateValueFromTarget(t);
        refreshSide();
        return;
      }
      if (t.getAttribute('data-type') === 'number' || t.getAttribute('data-type') === 'text') {
        updateValueFromTarget(t);
        const err = validateOption(findOption(p, key), session.values[key]);
        if (err) session.errors[key] = err; else delete session.errors[key];
        refreshSide();
        const fld = formEl.querySelector('[data-field="' + key + '"]');
        if (fld) {
          fld.classList.toggle('has-error', !!err);
          const old = fld.querySelector('.field-err'); if (old) old.remove();
          if (err) fld.insertAdjacentHTML('beforeend', '<div class="field-err">' + U.esc(err) + '</div>');
        }
        return;
      }
      if (t.getAttribute('data-type') === 'radio' && !t.checked) return;
      updateValueFromTarget(t);
      if (key && session.errors[key]) delete session.errors[key];
      refreshForm();
      refreshSide();
    });

    formEl.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-clear-file]');
      if (!btn) return;
      const key = btn.getAttribute('data-clear-file');
      session.values[key] = '';
      refreshForm(); refreshSide();
    });

    function findOption(prod, key) { return (prod.options || []).find(function (o) { return o.key === key; }); }

    function goToStep(target) {
      /* validate all steps before target when moving forward */
      session.errors = {};
      const st2 = steps(p);
      let bad = -1;
      for (let i = 0; i < target; i++) {
        st2[i].options.forEach(function (o) {
          const err = validateOption(o, session.values[o.key]);
          if (err) { session.errors[o.key] = err; if (bad === -1) bad = i; }
        });
      }
      if (bad !== -1) {
        session.step = bad;
        U.toast('Complete the required fields on step ' + (bad + 1) + ' first.', 'warn');
        render(view);
        return;
      }
      session.step = Math.max(0, Math.min(target, st2.length - 1));
      render(view);
    }

    function bindNav() {
      const stepsEl = U.$('#cfg-steps', view);
      if (stepsEl) {
        stepsEl.onclick = function (e) {
          const b = e.target.closest('[data-goto]');
          if (b) goToStep(Number(b.getAttribute('data-goto')));
        };
      }
      const prev = U.$('#cfg-prev', view);
      if (prev) prev.onclick = function () { session.step = Math.max(0, session.step - 1); render(view); };
      const next = U.$('#cfg-next', view);
      if (next) next.onclick = function () {
        session.errors = {};
        let bad = false;
        steps(p)[session.step].options.forEach(function (o) {
          const err = validateOption(o, session.values[o.key]);
          if (err) { session.errors[o.key] = err; bad = true; }
        });
        if (bad) {
          U.toast('Please correct the highlighted fields.', 'error');
          refreshForm();
          return;
        }
        session.step += 1;
        render(view);
      };
      const clear = U.$('#cfg-clear', view);
      if (clear) clear.onclick = function () {
        session.values = TZ.db.defaultValues(p);
        session.errors = {};
        session.step = 0;
        U.toast('Selections cleared. Standard configuration restored.', 'info');
        render(view);
      };
      const resetAll = U.$('#cfg-reset-all', view);
      if (resetAll) resetAll.onclick = function () {
        session.setProduct(p.id);
        U.toast('Product reset to standard configuration.', 'info');
        render(view);
      };
      const save = U.$('#cfg-save', view);
      if (save) save.onclick = function () { saveConfig(); };
      const fin = U.$('#cfg-finish', view);
      if (fin) fin.onclick = function () {
        const bad = validateSteps(p);
        if (bad !== -1) { session.step = bad; U.toast('Please correct the required fields first.', 'error'); render(view); return; }
        saveConfig(function () { location.hash = '#/quotation'; });
      };
    }

    function saveConfig(after) {
      if (!p) return;
      const bad = validateSteps(p);
      if (bad !== -1) {
        session.step = bad;
        U.toast('Please correct the highlighted fields before saving.', 'error');
        render(view);
        return;
      }
      const pr = session.pricing({ currency: 'INR' });
      const D = session.dims();
      U.openModal({
        title: 'Save configuration',
        body: '<div class="form-grid">' +
          '<div class="field"><label class="field-label">Customer / project reference (optional)</label><input class="input" id="sv-customer" value="' + U.esc(session.customerName || '') + '" placeholder="e.g. Shakti Plastics — insert moulding cell"></div>' +
          '<div class="field"><label class="field-label">Configuration remarks (optional)</label><textarea class="input" id="sv-notes" rows="3" placeholder="Application notes, target delivery, special requirements">' + U.esc(session.notes || '') + '</textarea></div>' +
          '<p class="demo-note">Saved configuration: ' + U.esc(p.code) + ' · ' + U.esc(p.name) + ' · W ' + D.W + ' × H ' + D.H + ' × L ' + D.L + ' mm · ' + U.money(pr.totalDisp, pr.currency) + '</p>' +
        '</div>',
        actions: [
          { label: 'Cancel', cls: 'btn-outline' },
          {
            label: session.configId ? 'Update configuration' : 'Save configuration', cls: 'btn-primary',
            onClick: function (close, wrap) {
              const cname = (wrap.querySelector('#sv-customer').value || '').trim();
              const notes = (wrap.querySelector('#sv-notes').value || '').trim();
              session.customerName = cname; session.notes = notes;
              const existing = session.configId ? TZ.db.config(session.configId) : null;
              const rec = existing || {
                id: U.uid('cfg'), ref: TZ.db.nextRef('config'), date: U.todayISO(),
                productId: p.id, productName: p.name, productCode: p.code, family: p.family,
                currency: 'INR', status: 'New', customer: null
              };
              rec.values = U.clone(session.values);
              rec.dims = D;
              rec.priceINR = pr.totalINR;
              rec.customerName = cname;
              rec.notes = notes;
              if (cname && (!rec.customer || !rec.customer.company)) rec.customer = Object.assign({}, rec.customer || {}, { company: cname });
              if (existing) TZ.db.updateConfig(existing.id, rec); else { TZ.db.state.configurations.unshift(rec); TZ.db.save(); }
              session.configId = rec.id;
              session.configRef = rec.ref;
              U.toast('Configuration ' + rec.ref + ' saved. It is available in Saved Configurations.', 'success');
              render(view);
              if (after) after();
            }
          }
        ]
      });
    }

    U.$('#cfg-product', view).addEventListener('change', function (e) {
      const id = e.target.value;
      const cur = session.product();
      if (cur && session.configId && cur.id !== id) {
        U.confirm('Change product?', 'You are editing a saved configuration. Changing the product starts a new configuration with default values.', 'Change product').then(function (ok) {
          if (ok) { session.setProduct(id); render(view); } else { e.target.value = cur.id; }
        });
      } else {
        session.setProduct(id);
        render(view);
      }
    });

    bindNav();
  }

  TZ.configurator = { render: render, steps: steps };
})();
