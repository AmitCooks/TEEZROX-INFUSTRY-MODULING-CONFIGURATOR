/* TEEZROX INDUSTRIAL CONFIGURE — settings.js
   Company Settings: identity, registrations, bank, export contact, commercial defaults,
   exchange rates, terms and conditions, backup / restore, demonstration data reset. */
(function () {
  const U = TZ.util;

  function fld(id, label, value, opts) {
    opts = opts || {};
    return '<div class="field' + (opts.span ? ' ' + opts.span : '') + '"><label class="field-label">' + U.esc(label) + '</label>' +
      (opts.area
        ? '<textarea class="input" id="' + id + '" rows="' + (opts.rows || 2) + '">' + U.esc(value == null ? '' : value) + '</textarea>'
        : '<input class="input" id="' + id + '" type="' + (opts.type || 'text') + '" value="' + U.esc(value == null ? '' : value) + '"' + (opts.attrs || '') + '>') +
      (opts.hint ? '<div class="field-hint">' + U.esc(opts.hint) + '</div>' : '') + '</div>';
  }

  function render(view) {
    const st = TZ.db.state.settings;
    const c = TZ.db.state.company;

    view.innerHTML =
      '<div class="page-head"><div>' +
        '<h2 class="page-title">Company Settings</h2>' +
        '<p class="page-sub">Manufacturer identity, export registrations, bank details, demonstration exchange rates, quotation defaults and terms. All values are stored in this browser and appear in the printed quotation.</p>' +
      '</div><div class="page-actions">' +
        '<button class="btn btn-outline" id="st-backup">Download full backup (JSON)</button>' +
        '<button class="btn btn-outline" id="st-restore">Restore backup (JSON)</button>' +
        '<button class="btn btn-primary" id="st-save">Save settings</button>' +
      '</div></div>' +
      '<div class="dash-grid">' +
        '<div>' +
          '<div class="panel"><div class="panel-head"><div class="panel-title"><span class="dot"></span>Manufacturer identity</div></div>' +
            '<div class="grid-2">' + fld('st-name', 'Manufacturer name', c.name) + fld('st-tagline', 'Tagline / catalogue line', c.tagline) + '</div>' +
            '<div class="grid-2">' + fld('st-address', 'Address line', c.address) + fld('st-city', 'City', c.city) + '</div>' +
            '<div class="grid-4">' + fld('st-state', 'State', c.state) + fld('st-pin', 'PIN / ZIP', c.pin) + fld('st-country', 'Country', c.country) + fld('st-website', 'Website', c.website) + '</div>' +
            '<div class="grid-3">' + fld('st-phone', 'Phone', c.phone) + fld('st-email', 'Email', c.email) + fld('st-gstin', 'GSTIN', c.gstin) + '</div>' +
            '<div class="grid-3">' + fld('st-iec', 'IEC (Import Export Code)', c.iec) + fld('st-signame', 'Authorised signatory name', c.signatoryName) + fld('st-sigdesig', 'Signatory designation', c.signatoryDesignation) + '</div>' +
            '<div class="grid-2">' +
              '<div class="field"><label class="field-label">Manufacturer logo (used in PDF header)</label><input class="input" type="file" id="st-logo" accept="image/*"><div class="field-hint">Local image, stored as a data URL. PNG or SVG up to 300 KB is recommended.</div>' +
                '<div class="row" style="margin-top:8px"><img id="st-logo-prev" src="' + U.esc(c.logo || 'assets/images/logo.svg') + '" alt="Logo preview" style="height:52px;background:#0b0e14;border:1px solid #232938;border-radius:8px;padding:6px">' +
                (c.logo ? '<button type="button" class="btn btn-ghost btn-sm" id="st-logo-clear">Use default logo</button>' : '') + '</div></div>' +
              '<div class="field"><label class="field-label">Default logo file</label><div class="input mono" style="color:#8d95a9">assets/images/logo.svg (local)</div><div class="field-hint">Replace this file to change the default brand mark for all documents.</div></div>' +
            '</div>' +
          '</div>' +

          '<div class="panel"><div class="panel-head"><div class="panel-title"><span class="dot"></span>Bank details (printed on export documents)</div></div>' +
            '<div class="grid-3">' + fld('st-bank-name', 'Bank name', c.bank.name) + fld('st-bank-branch', 'Branch', c.bank.branch) + fld('st-bank-accname', 'Account name', c.bank.accountName) + '</div>' +
            '<div class="grid-4">' + fld('st-bank-accno', 'Account number', c.bank.accountNo) + fld('st-bank-ifsc', 'IFSC', c.bank.ifsc) + fld('st-bank-swift', 'SWIFT / BIC', c.bank.swift) + fld('st-ex-name', 'Export contact name', c.exportContact.name) + '</div>' +
            '<div class="grid-3">' + fld('st-ex-email', 'Export contact email', c.exportContact.email) + fld('st-ex-phone', 'Export contact phone', c.exportContact.phone) + '</div>' +
          '</div>' +

          '<div class="panel"><div class="panel-head"><div class="panel-title"><span class="dot"></span>Terms and conditions (editable placeholders)</div><span class="panel-sub">Printed on page 5 of every quotation</span></div>' +
            '<div id="st-terms">' + (st.terms || []).map(function (t, i) {
              return '<div class="opt-editor" data-term="' + i + '">' +
                '<div class="row" style="margin-bottom:6px"><span class="badge badge-silver">Clause ' + (i + 1) + '</span><input class="input" data-tf="title" value="' + U.esc(t.title) + '" style="flex:1;min-width:200px"></div>' +
                '<textarea class="input" data-tf="text" rows="2">' + U.esc(t.text) + '</textarea>' +
              '</div>';
            }).join('') + '</div>' +
            '<button type="button" class="btn btn-ghost btn-sm" id="st-term-add">+ Add clause</button>' +
          '</div>' +
        '</div>' +

        '<div>' +
          '<div class="panel"><div class="panel-head"><div class="panel-title"><span class="dot"></span>Commercial defaults</div></div>' +
            '<div class="grid-2">' +
              '<div class="field"><label class="field-label">Display currency</label><select class="input" id="st-display-cur">' + Object.keys(TZ.pricing.currencies).map(function (k) { return '<option value="' + k + '"' + (st.displayCurrency === k ? ' selected' : '') + '>' + k + ' — ' + U.esc(TZ.pricing.currencies[k].name) + '</option>'; }).join('') + '</select></div>' +
              fld('st-gst', 'Default GST % (domestic)', st.gstPct, { type: 'number' }) +
            '</div>' +
            '<div class="grid-3">' + fld('st-exgst', 'Export tax %', st.exportGstPct, { type: 'number' }) + fld('st-disc', 'Default discount %', st.defaultDiscountPct, { type: 'number' }) + fld('st-valid', 'Quotation validity (days)', st.quoteValidityDays, { type: 'number' }) + '</div>' +
            '<div class="grid-2">' + fld('st-prefix', 'Quotation number prefix', st.quotePrefix) + fld('st-incoterm', 'Default Incoterm', st.defaultIncoterm) + '</div>' +
            fld('st-port', 'Default port of loading', st.defaultPortLoading) +
            fld('st-lead', 'Default delivery lead time', st.defaultLeadTime) +
            fld('st-pay', 'Default payment terms', st.defaultPaymentTerms) +
            fld('st-warranty', 'Default warranty', st.defaultWarranty) +
            fld('st-ship', 'Default shipping notes', st.defaultShippingNotes, { area: true }) +
          '</div>' +

          '<div class="panel"><div class="panel-head"><div class="panel-title"><span class="dot"></span>Manual exchange rates</div><span class="badge badge-amber">Not live rates</span></div>' +
            '<p class="field-hint" style="margin-bottom:10px">Enter rates manually. 1 unit of foreign currency = INR. These rates are illustrative demonstration values and are never fetched from the internet.</p>' +
            '<div class="grid-4">' +
              ['USD', 'EUR', 'AED', 'GBP'].map(function (k) {
                return '<div class="field"><label class="field-label">1 ' + k + ' = ? INR</label><input class="input" type="number" step="0.01" min="0.01" id="st-rate-' + k + '" value="' + (st.rates[k] || '') + '"></div>';
              }).join('') +
            '</div>' +
            '<div class="field"><label class="field-label">Base currency</label><div class="input mono" style="color:#8d95a9">INR — all product and option prices are stored in INR</div></div>' +
          '</div>' +

          '<div class="panel"><div class="panel-head"><div class="panel-title"><span class="dot"></span>Export document list</div></div>' +
            '<div class="field"><label class="field-label">One document per line</label><textarea class="input" id="st-exportdocs" rows="9">' + U.esc((st.exportDocList || []).join('\n')) + '</textarea>' +
            '<div class="field-hint">Used by the international buyer form and the Export Documentation module.</div></div>' +
          '</div>' +

          '<div class="panel"><div class="panel-head"><div class="panel-title"><span class="dot"></span>Danger zone</div></div>' +
            '<p class="field-hint" style="margin-bottom:10px">Reset removes all products, configurations, quotations and enquiries from this browser and restores the demonstration catalogue.</p>' +
            '<button class="btn btn-danger" id="st-reset">Reset all data to demonstration catalogue</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<input type="file" id="st-restore-file" accept=".json,application/json" style="display:none">';

    let pendingLogo = c.logo || null;

    U.$('#st-logo', view).addEventListener('change', function (e) {
      const f = e.target.files[0]; if (!f) return;
      if (f.size > 500000) U.toast('Logo is large. Use an image below 500 KB for best results.', 'warn');
      const rd = new FileReader();
      rd.onload = function () {
        pendingLogo = String(rd.result || '');
        U.$('#st-logo-prev', view).src = pendingLogo;
        U.toast('Logo loaded. Press "Save settings" to apply.', 'info');
      };
      rd.readAsDataURL(f);
    });
    const lc = U.$('#st-logo-clear', view);
    if (lc) lc.addEventListener('click', function () {
      pendingLogo = null;
      U.$('#st-logo-prev', view).src = 'assets/images/logo.svg';
      U.toast('Default logo selected. Press "Save settings" to apply.', 'info');
    });

    U.$('#st-term-add', view).addEventListener('click', function () {
      U.toast('Add the clause by saving first, then edit it here. Reloading the terms list.', 'info');
      /* append directly as a new editable block without saving */
      const wrap = U.$('#st-terms', view);
      const idx = wrap.querySelectorAll('[data-term]').length;
      const div = document.createElement('div');
      div.className = 'opt-editor';
      div.setAttribute('data-term', idx);
      div.innerHTML = '<div class="row" style="margin-bottom:6px"><span class="badge badge-silver">Clause ' + (idx + 1) + '</span><input class="input" data-tf="title" value="New clause" style="flex:1;min-width:200px"></div><textarea class="input" data-tf="text" rows="2">Enter clause text.</textarea>';
      wrap.appendChild(div);
    });

    U.$('#st-save', view).addEventListener('click', function () {
      const g = function (id) { const el = U.$('#' + id, view); return el ? el.value.trim() : ''; };
      const n = function (id, d) { const v = Number(g(id)); return isFinite(v) ? v : d; };
      /* company */
      c.name = g('st-name'); c.tagline = g('st-tagline'); c.address = g('st-address'); c.city = g('st-city');
      c.state = g('st-state'); c.pin = g('st-pin'); c.country = g('st-country'); c.website = g('st-website');
      c.phone = g('st-phone'); c.email = g('st-email'); c.gstin = g('st-gstin'); c.iec = g('st-iec');
      c.signatoryName = g('st-signame'); c.signatoryDesignation = g('st-sigdesig');
      c.logo = pendingLogo;
      c.bank = { name: g('st-bank-name'), branch: g('st-bank-branch'), accountName: g('st-bank-accname'), accountNo: g('st-bank-accno'), ifsc: g('st-bank-ifsc'), swift: g('st-bank-swift') };
      c.exportContact = { name: g('st-ex-name'), email: g('st-ex-email'), phone: g('st-ex-phone') };
      /* settings */
      st.displayCurrency = g('st-display-cur') || 'INR';
      st.gstPct = Math.max(0, n('st-gst', 18));
      st.exportGstPct = Math.max(0, n('st-exgst', 0));
      st.defaultDiscountPct = Math.max(0, n('st-disc', 0));
      st.quoteValidityDays = Math.max(1, n('st-valid', 30));
      st.quotePrefix = g('st-prefix') || 'TZX/QT';
      st.defaultIncoterm = g('st-incoterm') || 'EXW';
      st.defaultPortLoading = g('st-port');
      st.defaultLeadTime = g('st-lead');
      st.defaultPaymentTerms = g('st-pay');
      st.defaultWarranty = g('st-warranty');
      st.defaultShippingNotes = g('st-ship');
      ['USD', 'EUR', 'AED', 'GBP'].forEach(function (k) {
        const v = Number(g('st-rate-' + k));
        if (isFinite(v) && v > 0) st.rates[k] = v;
      });
      st.exportDocList = g('st-exportdocs').split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
      st.terms = U.$$('#st-terms [data-term]', view).map(function (block) {
        return { title: block.querySelector('[data-tf="title"]').value.trim() || 'Clause', text: block.querySelector('[data-tf="text"]').value.trim() };
      }).filter(function (t) { return t.text; });
      TZ.db.save();
      if (typeof TZ.app !== 'undefined' && TZ.app.updateChrome) TZ.app.updateChrome();
      U.toast('Company settings saved. New quotations and documents use these values.', 'success');
    });

    U.$('#st-backup', view).addEventListener('click', function () {
      TZ.db.exportBackup();
      U.toast('Full backup downloaded as JSON.', 'success');
    });
    const rf = U.$('#st-restore-file', view);
    U.$('#st-restore', view).addEventListener('click', function () { rf.click(); });
    rf.addEventListener('change', function () {
      const f = rf.files[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = function () {
        const res = TZ.db.restoreBackup(String(rd.result || ''));
        if (!res.ok) U.toast(res.error, 'error');
        else { U.toast('Backup restored. Reloading.', 'success'); setTimeout(function () { location.reload(); }, 600); }
      };
      rd.readAsText(f);
      rf.value = '';
    });

    U.$('#st-reset', view).addEventListener('click', function () {
      U.confirm('Reset all data?', 'This deletes all catalogue edits, saved configurations, quotations and enquiries from this browser and restores the demonstration data.', 'Reset to demo data', true).then(function (ok) {
        if (!ok) return;
        TZ.db.reset();
        TZ.db.seedDemo();
        if (TZ.app && TZ.app.resetSession) TZ.app.resetSession();
        U.toast('Demonstration data restored.', 'success');
        location.hash = '#/dashboard';
        setTimeout(function () { location.reload(); }, 400);
      });
    });
  }

  TZ.settings = { render: render };
})();
