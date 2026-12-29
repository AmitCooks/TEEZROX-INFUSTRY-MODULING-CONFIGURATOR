/* TEEZROX INDUSTRIAL CONFIGURE — quotation-print.js
   Builds the A4 multi-page technical quotation document and the export document pack.
   Printed offline through the browser print dialog ("Save as PDF"). */
(function () {
  const U = TZ.util;
  const esc = U.esc;

  function co(q) { return q.company || TZ.db.state.company; }
  function curName(cur) { const c = TZ.pricing.currencies[cur]; return c ? c.name : cur; }
  function money(v, cur) { return U.money(v, cur); }
  function amountCell(it, q) {
    return Math.abs(it.amountINR) < 0.5 ? 'Included' : money(it.amountDisp, q.pricing.currency);
  }

  function brand(q, docTitle, pageRef) {
    const c = co(q);
    let logo = c.logo;
    if (!logo) {
      try { logo = new URL('assets/images/logo.svg', location.href).href; }
      catch (e) { logo = 'assets/images/logo.svg'; }
    }
    return '<div class="sheet-head">' +
      '<div class="sh-brand">' +
        '<img class="sh-logo" src="' + esc(logo) + '" alt="Manufacturer logo">' +
        '<div>' +
          '<div class="sh-co-name">' + esc(c.name || 'Manufacturer') + '</div>' +
          '<div class="sh-co-sub">' + esc(c.address || '') + (c.city ? ', ' + esc(c.city) : '') + (c.pin ? ' ' + esc(c.pin) : '') + (c.state ? ', ' + esc(c.state) : '') + (c.country ? ', ' + esc(c.country) : '') + '<br>' +
            esc(c.phone || '') + ' · ' + esc(c.email || '') + (c.website ? ' · ' + esc(c.website) : '') + '<br>' +
            'GSTIN: ' + esc(c.gstin || '—') + ' · IEC: ' + esc(c.iec || '—') + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="sh-doc">' +
        '<div class="sh-doc-title">' + esc(docTitle) + '</div>' +
        '<div class="sh-doc-ref">' + esc(q.quoteNo || pageRef || '') + '</div>' +
        '<div class="sh-doc-meta">Date: ' + U.fmtDate(q.date) + ' · Valid until: ' + U.fmtDate(q.validUntil) + '</div>' +
        '<span class="sh-doc-demo">DEMONSTRATION QUOTATION</span>' +
      '</div>' +
    '</div>';
  }

  function foot(q, pageNo, total, docLabel) {
    const c = co(q);
    return '<div class="sheet-foot">' +
      '<span>' + esc(c.name || '') + ' · ' + esc(c.email || '') + ' · ' + esc(c.phone || '') + '</span>' +
      '<span><b>Page ' + pageNo + ' of ' + total + '</b></span>' +
      '<span>' + esc(docLabel || 'DEMONSTRATION DOCUMENT — NOT A COMMERCIAL OFFER') + '</span>' +
    '</div>';
  }

  function sheet(q, innerHtml, pageNo, total, opts) {
    opts = opts || {};
    return '<section class="sheet">' +
      '<div class="wm"><span>' + esc(opts.watermark || 'DEMONSTRATION QUOTATION') + '</span></div>' +
      brand(q, opts.docTitle || 'TECHNICAL QUOTATION', opts.pageRef) +
      '<div class="sheet-body">' + innerHtml + '</div>' +
      foot(q, pageNo, total, opts.footLabel) +
    '</section>';
  }

  function productLike(q, p) {
    return { id: p.productId || q.productId, code: p.productCode || q.productCode, name: p.productName || q.productName, drawing: p.drawing || q.drawing, drawVariant: p.drawVariant || q.drawVariant || '', rev: 'A' };
  }

  function configRows(q) {
    return q.pricing.items.map(function (it) {
      return '<tr><td class="k" style="width:34%">' + esc(it.label) + '</td><td>' + esc(it.text) + '</td><td class="num" style="width:20%">' + esc(amountCell(it, q)) + '</td></tr>';
    }).join('');
  }

  /* ================= PAGE 1 — COVER ================= */
  function page1(q) {
    const cust = q.customer || {};
    const isIntl = cust.type === 'International';
    const items = q.pricing.items;
    const top = items.slice(0, 7);
    const prodImg = (function () {
      /* product image not snapshotted on quote: use the engineering front view */
      const prod = productLike(q, {});
      return TZ.draw.render(prod, 'front', q.dims);
    })();
    const cfgRows = top.map(function (it) {
      return '<div class="row"><span>' + esc(it.label) + '</span><span>' + esc(it.text) + '</span></div>';
    }).join('') || '<div class="row"><span>Configuration</span><span>Standard configuration</span></div>';
    return sheet(q,
      '<div class="p-kicker">Technical quotation · Demonstration platform</div>' +
      '<div class="cover-title">Technical Quotation</div>' +
      '<div class="cover-sub">' + esc(q.productName) + ' — configured for ' + esc(cust.company || 'prospective buyer') + '</div>' +
      '<div class="ref-band">' +
        '<div class="ref-cell"><div class="k">Quotation reference</div><div class="v">' + esc(q.quoteNo || '—') + '</div><div class="s">Validity: ' + (q.meta.quoteValidityDays || 30) + ' days</div></div>' +
        '<div class="ref-cell"><div class="k">Date</div><div class="v">' + U.fmtDate(q.date) + '</div><div class="s">Valid until ' + U.fmtDate(q.validUntil) + '</div></div>' +
        '<div class="ref-cell"><div class="k">Configuration ref</div><div class="v">' + esc(q.configRef || '—') + '</div><div class="s">' + esc(q.subtype || q.family || '') + '</div></div>' +
        '<div class="ref-cell"><div class="k">Buyer type</div><div class="v">' + (isIntl ? 'EXPORT' : 'DOMESTIC') + '</div><div class="s">' + esc(isIntl ? (cust.destinationCountry || cust.country || '') : (cust.state || cust.country || '')) + '</div></div>' +
      '</div>' +
      '<div class="cover-cols">' +
        '<div class="box tint"><h4>Quotation to (buyer)</h4>' +
          '<div class="co">' + esc(cust.company || '—') + '</div>' +
          '<div class="line">' + esc(cust.contact || '') + '<br>' + esc(cust.billingAddress || '') + (cust.city ? ', ' + esc(cust.city) : '') + '<br>' + esc(cust.country || '') + '</div>' +
          '<div class="line" style="margin-top:1.2mm">Email: <b>' + esc(cust.email || '—') + '</b> · Phone: <b>' + esc(cust.phone || '—') + '</b><br>GSTIN: <b>' + esc(cust.gstin || 'Not applicable / not provided') + '</b></div>' +
        '</div>' +
        '<div class="box"><h4>Product &amp; configuration</h4>' +
          '<div class="co">' + esc(q.productName) + '</div>' +
          '<div class="line"><b>Code:</b> ' + esc(q.productCode) + ' · <b>Family:</b> ' + esc(q.family || '') + '<br><b>Quantity:</b> ' + esc(cust.qty || '1 unit (indicative)') + ' · <b>Target delivery:</b> ' + esc(cust.targetDate ? U.fmtDate(cust.targetDate) : 'To be agreed') + '<br><b>Drawing ref:</b> ' + esc(TZ.draw.ref({ code: q.productCode, id: q.productId })) + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="cover-product">' +
        '<div class="cover-illu">' + prodImg + '</div>' +
        '<div class="cover-prodinfo">' +
          '<div class="cover-prodname">' + esc(q.productName) + '</div>' +
          '<div class="cover-prodcode">' + esc(q.productCode) + ' · ' + esc(q.subtype || '') + '</div>' +
          '<div class="cover-config">' + cfgRows +
            (items.length > top.length ? '<div class="row"><span>Further parameters</span><span>+' + (items.length - top.length) + ' more — see page 2</span></div>' : '') +
            '<div class="row"><span>Overall dimensions (W × H × L, mm)</span><span>' + q.dims.W + ' × ' + q.dims.H + ' × ' + q.dims.L + '</span></div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="total-banner">' +
        '<div><div class="tl">Total estimated quotation value</div><div class="ts">Inclusive of GST / export tax @ ' + q.pricing.gstPct + '%' + (q.pricing.discountPct ? ' · after ' + q.pricing.discountPct + '% discount' : '') + ' · Illustrative demonstration pricing</div></div>' +
        '<div style="text-align:right"><div class="tv">' + esc(money(q.pricing.totalDisp, q.pricing.currency)) + '</div><div class="tc">' + esc(curName(q.pricing.currency)) + (q.pricing.currency !== 'INR' ? ' · at manual demo rate 1 ' + q.pricing.currency + ' = ₹' + esc(q.pricing.rate) : '') + '</div></div>' +
      '</div>',
      1, 5, { docTitle: 'TECHNICAL QUOTATION', pageRef: q.quoteNo });
  }

  /* ================= PAGE 2 — TECHNICAL SPECIFICATIONS ================= */
  function page2(q) {
    const cfgRows = configRows(q) || '<tr><td colspan="3">Standard configuration — no optional parameters selected.</td></tr>';
    const specRows = (q.specs || []).map(function (s) {
      return '<tr><td class="k">' + esc(s.label) + '</td><td colspan="2">' + esc(s.value) + '</td></tr>';
    }).join('');
    return sheet(q,
      '<div class="p-kicker">Section 02</div>' +
      '<div class="p-title">Technical Specifications</div>' +
      '<div class="p-lead">Exact selected configuration for ' + esc(q.productCode) + ' — ' + esc(q.productName) + '. Configuration reference ' + esc(q.configRef || '—') + '.</div>' +
      '<div class="section-cap">Product identification</div>' +
      '<table class="p-table two-col"><tbody>' +
        '<tr><td class="k">Product code</td><td>' + esc(q.productCode) + '</td><td class="k">Product family</td><td>' + esc(q.family || '') + '</td></tr>' +
        '<tr><td class="k">Machine / product model</td><td>' + esc(q.productName) + '</td><td class="k">Sub-type</td><td>' + esc(q.subtype || '—') + '</td></tr>' +
        '<tr><td class="k">Overall dimensions (mm)</td><td>W ' + q.dims.W + ' × H ' + q.dims.H + ' × L ' + q.dims.L + '</td><td class="k">Drawing reference</td><td>' + esc(TZ.draw.ref({ code: q.productCode, id: q.productId })) + ' · Rev A</td></tr>' +
      '</tbody></table>' +
      '<div class="section-cap">Selected configuration parameters</div>' +
      '<table class="p-table"><thead><tr><th>Parameter</th><th>Selected value</th><th class="num">Price impact</th></tr></thead><tbody>' + cfgRows + '</tbody></table>' +
      '<div class="section-cap">Standard technical data</div>' +
      '<table class="p-table two-col"><tbody>' + (specRows || '<tr><td class="k">Specification</td><td colspan="2">Refer to approved drawing.</td></tr>') + '</tbody></table>' +
      (q.meta && q.meta.shippingNotes && q.customer && q.customer.type === 'International' ? '<div class="note-box"><b>Export / shipping preference:</b> ' + esc(q.meta.shippingNotes) + '</div>' : ''),
      2, 5, { docTitle: 'TECHNICAL QUOTATION', pageRef: q.quoteNo });
  }

  /* ================= PAGE 3 — ENGINEERING DRAWINGS ================= */
  function page3(q) {
    const prod = productLike(q, {});
    const views = ['front', 'side', 'top'];
    const list = views.map(function (v) {
      return '<div class="dwg-print-item">' + TZ.draw.render(prod, v, q.dims) + '</div>';
    }).join('');
    return sheet(q,
      '<div class="p-kicker">Section 03</div>' +
      '<div class="p-title">Engineering Drawings — Front · Side · Top</div>' +
      '<div class="p-lead">Illustrative general-arrangement views for ' + esc(q.productCode) + '. Overall envelope: W ' + q.dims.W + ' mm × H ' + q.dims.H + ' mm × L ' + q.dims.L + ' mm. All dimensions in millimetres.</div>' +
      '<div class="dwg-page-list">' + list + '</div>' +
      '<div class="print-note">DEMONSTRATION DRAWING — NOT FOR MANUFACTURING. Illustrative views only. Certified drawings are issued after technical approval of the order.</div>',
      3, 5, { docTitle: 'TECHNICAL QUOTATION', pageRef: q.quoteNo });
  }

  /* ================= PAGE 4 — COMMERCIAL BREAKDOWN ================= */
  function page4(q) {
    const p = q.pricing;
    const cust = q.customer || {};
    const isIntl = cust.type === 'International';
    const rows = [];
    rows.push('<tr><td>Base price — standard configuration (' + esc(q.productCode) + ')</td><td class="num">' + esc(money(p.baseDisp, p.currency)) + '</td></tr>');
    p.items.forEach(function (it) {
      rows.push('<tr><td>' + esc(it.label) + ': ' + esc(it.text) + '</td><td class="num">' + esc(amountCell(it, q)) + '</td></tr>');
    });
    rows.push('<tr class="sub"><td>Subtotal</td><td class="num">' + esc(money(p.subtotalDisp, p.currency)) + '</td></tr>');
    if (p.discountPct) rows.push('<tr><td>Discount @ ' + p.discountPct + '%</td><td class="num">− ' + esc(money(p.discountDisp, p.currency)) + '</td></tr>');
    rows.push('<tr><td>Taxable amount</td><td class="num">' + esc(money(p.taxableDisp, p.currency)) + '</td></tr>');
    rows.push('<tr><td>' + (isIntl ? 'GST / export tax @ ' : 'GST @ ') + p.gstPct + '%' + (isIntl && p.gstPct === 0 ? ' (export — zero rated)' : '') + '</td><td class="num">' + esc(money(p.gstDisp, p.currency)) + '</td></tr>');
    rows.push('<tr class="grand"><td>Grand total — estimated quotation value</td><td class="num">' + esc(money(p.totalDisp, p.currency)) + '</td></tr>');

    const cg = function (k, v) { return '<div class="cg-item"><div class="k">' + esc(k) + '</div><div class="v">' + esc(v || '—') + '</div></div>'; };

    return sheet(q,
      '<div class="p-kicker">Section 04</div>' +
      '<div class="p-title">Commercial Breakdown</div>' +
      '<div class="p-lead">Currency: ' + esc(p.currency) + ' (' + esc(curName(p.currency)) + '). ' + (p.currency !== 'INR' ? 'Converted at the administrator-entered demonstration rate 1 ' + esc(p.currency) + ' = ₹' + esc(p.rate) + '. ' : '') + 'All values are illustrative demonstration prices.</div>' +
      '<table class="p-table"><thead><tr><th>Description</th><th class="num">Amount (' + esc(p.currency) + ')</th></tr></thead><tbody>' + rows.join('') + '</tbody></table>' +
      '<div class="section-cap">Commercial terms</div>' +
      '<div class="commercial-grid">' +
        cg('Currency', p.currency + ' — ' + curName(p.currency)) +
        cg('Payment terms', q.meta.paymentTerms) +
        cg('Delivery lead time', q.meta.leadTime) +
        cg('Warranty', q.meta.warranty) +
        cg('Incoterm', q.meta.incoterm + (isIntl ? ' (international)' : ' (domestic sale)')) +
        cg('Quotation validity', (q.meta.quoteValidityDays || 30) + ' days — valid until ' + U.fmtDate(q.validUntil)) +
        (isIntl ? cg('Port of loading', q.meta.portLoading) : '') +
        (isIntl ? cg('Destination port', q.meta.portDestination) : '') +
        (isIntl ? cg('Destination country', cust.destinationCountry || cust.country) : '') +
        cg('Expected order quantity', cust.qty || 'To be confirmed') +
        cg('Target delivery date', cust.targetDate ? U.fmtDate(cust.targetDate) : 'To be agreed') +
      '</div>' +
      (q.meta.shippingNotes ? '<div class="cg-item" style="margin-top:1mm"><div class="k">Shipping notes</div><div class="v">' + esc(q.meta.shippingNotes) + '</div></div>' : '') +
      (cust.requirements ? '<div class="note-box"><b>Buyer requirements:</b> ' + esc(cust.requirements) + '</div>' : '') +
      '<div class="note-box warn"><b>Demonstration pricing:</b> Freight, customs duties and other levies are not included unless stated. Final terms are confirmed in the manufacturer\'s formal offer.</div>',
      4, 5, { docTitle: 'TECHNICAL QUOTATION', pageRef: q.quoteNo });
  }

  /* ================= PAGE 5 — TERMS AND CONDITIONS ================= */
  function page5(q) {
    const c = co(q);
    const terms = (q.terms && q.terms.length ? q.terms : TZ.db.defaultTerms());
    return sheet(q,
      '<div class="p-kicker">Section 05</div>' +
      '<div class="p-title">Terms and Conditions</div>' +
      '<div class="p-lead">Standard terms for quotation ' + esc(q.quoteNo || '') + '. Editable in Company Settings.</div>' +
      '<div class="terms-list">' + terms.map(function (t, i) {
        return '<div class="term-item"><div class="term-no">' + (i + 1) + '</div><div class="term-main"><h5>' + esc(t.title) + '</h5><p>' + esc(t.text) + '</p></div></div>';
      }).join('') + '</div>' +
      '<div class="sign-block">' +
        '<div class="acceptance"><b>Buyer acceptance</b><br>We accept the above quotation, configuration and commercial terms. Signed copy to be returned with the purchase order.<br><br>Signature: ____________________<br>Name &amp; designation: ____________________<br>Company seal &amp; date: ____________________</div>' +
        '<div class="sign-box"><div class="sign-for">For and on behalf of<br><b>' + esc(c.name || '') + '</b><br>' + esc(c.city || '') + (c.country ? ', ' + esc(c.country) : '') + '<br><br>Date: ' + U.fmtDate(q.date) + '</div><div class="sign-line">' + esc(c.signatoryName || 'Authorised Signatory') + '</div><div class="sign-sub">' + esc(c.signatoryDesignation || '') + '</div></div>' +
      '</div>',
      5, 5, { docTitle: 'TECHNICAL QUOTATION', pageRef: q.quoteNo });
  }

  function buildQuote(q) {
    return '<div class="doc">' + page1(q) + page2(q) + page3(q) + page4(q) + page5(q) + '</div>';
  }

  /* ================= EXPORT DOCUMENT PACK ================= */
  function buildExportPack(q) {
    const c = co(q);
    const cust = q.customer || {};
    const p = q.pricing;
    const docs = TZ.db.state.settings.exportDocList || [];
    const reqByBuyer = cust.exportDocs || [];
    const checked = q.exportDocs || {};
    const sheets = [];

    /* sheet 1 — commercial invoice summary */
    const itemRows = '<tr><td>' + esc(q.productCode) + ' — ' + esc(q.productName) + '</td><td>' + esc(q.subtype || '') + '</td><td class="num">' + esc(cust.qty || '1') + '</td><td class="num">' + esc(p.currency) + '</td></tr>';
    sheets.push(sheet(q,
      '<div class="p-kicker">Export documentation · Page 1 of 3</div>' +
      '<div class="p-title">Export Commercial Invoice — Summary</div>' +
      '<div class="p-lead">Demonstration export document pack generated from quotation ' + esc(q.quoteNo || '') + '. Template for demonstration only — not a customs document.</div>' +
      '<div class="cover-cols">' +
        '<div class="box tint"><h4>Exporter / seller</h4><div class="co">' + esc(c.name || '') + '</div><div class="line">' + esc(c.address || '') + ', ' + esc(c.city || '') + ' ' + esc(c.pin || '') + ', ' + esc(c.country || '') + '<br>GSTIN: <b>' + esc(c.gstin || '—') + '</b> · IEC: <b>' + esc(c.iec || '—') + '</b><br>Export contact: <b>' + esc((c.exportContact && c.exportContact.name) || '—') + '</b> · ' + esc((c.exportContact && c.exportContact.email) || '') + ' · ' + esc((c.exportContact && c.exportContact.phone) || '') + '</div></div>' +
        '<div class="box"><h4>Consignee / buyer</h4><div class="co">' + esc(cust.company || '—') + '</div><div class="line">' + esc(cust.contact || '') + '<br>' + esc(cust.deliveryAddress || cust.billingAddress || '') + '<br>' + esc(cust.city || '') + ', ' + esc(cust.destinationCountry || cust.country || '') + '<br>Email: <b>' + esc(cust.email || '—') + '</b> · Phone: <b>' + esc(cust.phone || '—') + '</b></div></div>' +
      '</div>' +
      '<div class="section-cap">Goods</div>' +
      '<table class="p-table"><thead><tr><th>Description of goods</th><th>Type / model</th><th class="num">Qty</th><th class="num">Currency</th></tr></thead><tbody>' + itemRows + '</tbody></table>' +
      '<div class="section-cap">Shipment and commercial terms</div>' +
      '<div class="commercial-grid">' +
        '<div class="cg-item"><div class="k">Quotation reference</div><div class="v">' + esc(q.quoteNo || '') + ' dated ' + U.fmtDate(q.date) + '</div></div>' +
        '<div class="cg-item"><div class="k">Incoterm</div><div class="v">' + esc(q.meta.incoterm || 'EXW') + '</div></div>' +
        '<div class="cg-item"><div class="k">Port of loading</div><div class="v">' + esc(q.meta.portLoading || '—') + '</div></div>' +
        '<div class="cg-item"><div class="k">Destination port</div><div class="v">' + esc(q.meta.portDestination || '—') + '</div></div>' +
        '<div class="cg-item"><div class="k">Country of origin</div><div class="v">' + esc(c.country || 'India') + '</div></div>' +
        '<div class="cg-item"><div class="k">Country of destination</div><div class="v">' + esc(cust.destinationCountry || cust.country || '—') + '</div></div>' +
        '<div class="cg-item"><div class="k">Payment terms</div><div class="v">' + esc(q.meta.paymentTerms || '') + '</div></div>' +
        '<div class="cg-item"><div class="k">Shipping preference</div><div class="v">' + esc(cust.shippingPreference || q.meta.shippingNotes || '—') + '</div></div>' +
      '</div>' +
      '<div class="section-cap">Value</div>' +
      '<table class="p-table"><thead><tr><th>Description</th><th class="num">Amount (' + esc(p.currency) + ')</th></tr></thead><tbody>' +
        '<tr><td>Ex-works value of goods (taxable amount)</td><td class="num">' + esc(money(p.taxableDisp, p.currency)) + '</td></tr>' +
        '<tr><td>GST / export tax @ ' + p.gstPct + '%</td><td class="num">' + esc(money(p.gstDisp, p.currency)) + '</td></tr>' +
        '<tr class="grand"><td>Total invoice value (estimated)</td><td class="num">' + esc(money(p.totalDisp, p.currency)) + '</td></tr>' +
      '</tbody></table>' +
      '<div class="note-box"><b>Bank details:</b> ' + esc((c.bank && c.bank.name) || '—') + ', ' + esc((c.bank && c.bank.branch) || '') + ' · A/c name: ' + esc((c.bank && c.bank.accountName) || '') + ' · A/c no: ' + esc((c.bank && c.bank.accountNo) || '') + ' · IFSC: ' + esc((c.bank && c.bank.ifsc) || '') + ' · SWIFT: ' + esc((c.bank && c.bank.swift) || '') + '</div>' +
      '<div class="note-box warn">Freight, insurance and destination charges are not calculated by this application. Enter agreed values in the final commercial invoice.</div>',
      1, 3, { docTitle: 'EXPORT DOCUMENT PACK', watermark: 'DEMONSTRATION EXPORT PACK', footLabel: 'DEMONSTRATION EXPORT PACK — NOT A CUSTOMS DOCUMENT' }));

    /* sheet 2 — packing list template */
    sheets.push(sheet(q,
      '<div class="p-kicker">Export documentation · Page 2 of 3</div>' +
      '<div class="p-title">Packing List — Template</div>' +
      '<div class="p-lead">Packing details are completed at dispatch. Standard export packing lines are pre-filled from the quotation.</div>' +
      '<table class="p-table"><thead><tr><th>Sr.</th><th>Description</th><th>Code</th><th class="num">Qty</th><th class="num">Net weight (kg)</th><th class="num">Gross weight (kg)</th><th>Dimensions (mm)</th></tr></thead><tbody>' +
        '<tr><td>1</td><td>' + esc(q.productName) + '</td><td>' + esc(q.productCode) + '</td><td class="num">' + esc(cust.qty || '1') + '</td><td class="num">—</td><td class="num">—</td><td>W ' + q.dims.W + ' × H ' + q.dims.H + ' × L ' + q.dims.L + ' (machine envelope)</td></tr>' +
        '<tr><td>2</td><td>Accessories, spares and tool kit</td><td>—</td><td class="num">1 set</td><td class="num">—</td><td class="num">—</td><td>—</td></tr>' +
        '<tr><td>3</td><td>Documentation folder (manual, test certificates, warranty)</td><td>—</td><td class="num">1 set</td><td class="num">—</td><td class="num">—</td><td>—</td></tr>' +
      '</tbody></table>' +
      '<div class="section-cap">Packing and marking</div>' +
      '<div class="commercial-grid">' +
        '<div class="cg-item"><div class="k">Packing type</div><div class="v">Export seaworthy packing — plywood case / stretch wrapped pallets as applicable</div></div>' +
        '<div class="cg-item"><div class="k">Marking</div><div class="v">Buyer name, quotation ref ' + esc(q.quoteNo || '') + ', case number, gross / net weight, dimensions</div></div>' +
        '<div class="cg-item"><div class="k">Total cases</div><div class="v">To be confirmed at dispatch</div></div>' +
        '<div class="cg-item"><div class="k">Fumigation</div><div class="v">ISPM-15 heat treated pallets / crates as per destination rules</div></div>' +
      '</div>' +
      '<div class="section-cap">Export document checklist</div>' +
      '<ul class="chk-list">' + docs.map(function (d) {
        const on = checked[d] === true || checked[d] === 'Yes';
        return '<li><span class="chk-box">' + (on ? '✓' : '') + '</span>' + esc(d) + (reqByBuyer.indexOf(d) !== -1 ? ' <span class="muted">(requested by buyer)</span>' : '') + '</li>';
      }).join('') + '</ul>' +
      '<div class="note-box">Checklist state is saved against quotation ' + esc(q.quoteNo || '') + ' in this browser. Use the Export Documentation module to update it.</div>',
      2, 3, { docTitle: 'EXPORT DOCUMENT PACK', watermark: 'DEMONSTRATION EXPORT PACK', footLabel: 'DEMONSTRATION EXPORT PACK — NOT A CUSTOMS DOCUMENT' }));

    /* sheet 3 — declaration & sign-off */
    sheets.push(sheet(q,
      '<div class="p-kicker">Export documentation · Page 3 of 3</div>' +
      '<div class="p-title">Exporter Declaration and Sign-off</div>' +
      '<div class="p-lead">Declaration text for demonstration. Replace with the manufacturer\'s standard declaration before commercial use.</div>' +
      '<div class="terms-list">' +
        '<div class="term-item"><div class="term-no">1</div><div class="term-main"><h5>Goods declaration</h5><p>We declare that the goods described in this document pack are of ' + esc(c.country || 'Indian') + ' origin and that the particulars given are true and correct to the best of our knowledge.</p></div></div>' +
        '<div class="term-item"><div class="term-no">2</div><div class="term-main"><h5>Export incentives</h5><p>We undertake to abide by the provisions of the Foreign Trade (Development and Regulation) Act and the rules made thereunder. IEC: ' + esc(c.iec || '—') + '.</p></div></div>' +
        '<div class="term-item"><div class="term-no">3</div><div class="term-main"><h5>Tax status</h5><p>GSTIN: ' + esc(c.gstin || '—') + '. Export supplies are zero-rated subject to the prescribed export documents and realisation of proceeds.</p></div></div>' +
        '<div class="term-item"><div class="term-no">4</div><div class="term-main"><h5>Demonstration notice</h5><p>This document pack is generated by the TEEZROX INDUSTRIAL CONFIGURE demonstration platform. It is not a statutory customs document and carries illustrative values only.</p></div></div>' +
      '</div>' +
      '<div class="sign-block">' +
        '<div class="acceptance"><b>Shipping / CHA details</b><br>Freight forwarder: ____________________<br>Container / seal no: ____________________<br>Vessel / flight: ____________________<br>Date of shipment: ____________________</div>' +
        '<div class="sign-box"><div class="sign-for">For and on behalf of<br><b>' + esc(c.name || '') + '</b><br>' + esc(c.city || '') + (c.country ? ', ' + esc(c.country) : '') + '<br><br>Date: ' + U.todayISO() + '</div><div class="sign-line">' + esc(c.signatoryName || 'Authorised Signatory') + '</div><div class="sign-sub">' + esc(c.signatoryDesignation || '') + '</div></div>' +
      '</div>',
      3, 3, { docTitle: 'EXPORT DOCUMENT PACK', watermark: 'DEMONSTRATION EXPORT PACK', footLabel: 'DEMONSTRATION EXPORT PACK — NOT A CUSTOMS DOCUMENT' }));

    return '<div class="doc">' + sheets.join('') + '</div>';
  }

  TZ.quotationPrint = { buildQuote: buildQuote, buildExportPack: buildExportPack };
})();
