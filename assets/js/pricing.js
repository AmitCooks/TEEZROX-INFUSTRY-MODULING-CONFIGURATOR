/* TEEZROX INDUSTRIAL CONFIGURE — pricing.js
   Live price calculation. All prices are illustrative demonstration prices (INR base).
   Option prices are differences against the product's standard (default) configuration. */
(function () {
  const U = TZ.util;

  const CURRENCIES = {
    INR: { locale: 'en-IN', name: 'Indian Rupee', symbol: '₹' },
    USD: { locale: 'en-US', name: 'US Dollar', symbol: '$' },
    EUR: { locale: 'de-DE', name: 'Euro', symbol: '€' },
    AED: { locale: 'en-AE', name: 'UAE Dirham', symbol: 'AED' },
    GBP: { locale: 'en-GB', name: 'Pound Sterling', symbol: '£' }
  };

  function rate(currency, settings) {
    if (!currency || currency === 'INR') return 1;
    const r = Number(settings && settings.rates && settings.rates[currency]);
    return r > 0 ? r : 1;
  }

  function convert(amountINR, currency, settings) {
    return (Number(amountINR) || 0) / rate(currency, settings);
  }

  function visible(product, values) {
    return (product.options || []).filter(function (o) { return U.isVisible(o, values || {}); });
  }

  function findChoice(option, value) {
    return (option.choices || []).find(function (c) { return c.value === String(value); });
  }

  /* Returns {text, amount} for a visible option value; amount is the INR delta vs default. */
  function lineFor(option, value) {
    const type = option.type;
    if (type === 'select' || type === 'radio') {
      const c = findChoice(option, value);
      if (!c) return null;
      const dc = findChoice(option, option.default);
      return { text: c.label, amount: (Number(c.price) || 0) - (dc ? Number(dc.price) || 0 : 0), choice: c };
    }
    if (type === 'checks') {
      const arr = Array.isArray(value) ? value.map(String) : [];
      const defs = Array.isArray(option.default) ? option.default.map(String) : [];
      const chosen = (option.choices || []).filter(function (c) { return arr.indexOf(c.value) !== -1; });
      if (!chosen.length) return null;
      return {
        text: chosen.map(function (c) { return c.label; }).join(', '),
        /* choices in the standard configuration are included in the base price */
        amount: chosen.reduce(function (s, c) { return s + (defs.indexOf(c.value) !== -1 ? 0 : (Number(c.price) || 0)); }, 0)
      };
    }
    if (type === 'checkbox') {
      const on = value === true || value === 'true';
      return on ? { text: 'Yes', amount: Number(option.price) || 0 } : null;
    }
    if (type === 'number') {
      if (value === '' || value === null || value === undefined) return null;
      const n = Number(value) || 0;
      return { text: n + (option.unit ? ' ' + option.unit : ''), amount: (n - (Number(option.default) || 0)) * (Number(option.pricePerUnit) || 0) };
    }
    if (type === 'text' || type === 'file') {
      const s = String(value == null ? '' : value).trim();
      return s ? { text: s, amount: 0 } : null;
    }
    return null;
  }

  function items(product, values) {
    const out = [];
    visible(product, values).forEach(function (o) {
      const l = lineFor(o, (values || {})[o.key]);
      if (l) out.push({ key: o.key, section: o.section || 'General', label: o.label, text: l.text, amount: l.amount, type: o.type });
    });
    return out;
  }

  function compute(product, values, settings, opts) {
    opts = opts || {};
    settings = settings || {};
    const currency = CURRENCIES[opts.currency] ? opts.currency : (settings.displayCurrency || 'INR');
    const it = items(product, values || {});
    const base = Number(product.basePrice) || 0;
    const optionsTotal = it.reduce(function (s, i) { return s + i.amount; }, 0);
    const subtotal = base + optionsTotal;
    const discountPct = Math.max(0, Math.min(100, Number(opts.discountPct !== undefined ? opts.discountPct : (settings.defaultDiscountPct || 0)) || 0));
    const discount = subtotal * discountPct / 100;
    const taxable = subtotal - discount;
    const gstPct = Math.max(0, Number(opts.gstPct !== undefined ? opts.gstPct : (settings.gstPct || 0)) || 0);
    const gst = taxable * gstPct / 100;
    const totalINR = taxable + gst;
    const r = rate(currency, settings);
    const cv = function (v) { return v / r; };
    return {
      currency: currency, rate: r,
      base: base,
      items: it.map(function (i) { return Object.assign({}, i, { amountINR: i.amount, amountDisp: cv(i.amount) }); }),
      optionsTotal: optionsTotal,
      subtotal: subtotal,
      discountPct: discountPct, discount: discount,
      taxable: taxable,
      gstPct: gstPct, gst: gst,
      totalINR: totalINR,
      baseDisp: cv(base), optionsTotalDisp: cv(optionsTotal), subtotalDisp: cv(subtotal),
      discountDisp: cv(discount), taxableDisp: cv(taxable), gstDisp: cv(gst), totalDisp: cv(totalINR)
    };
  }

  TZ.pricing = {
    currencies: CURRENCIES,
    rate: rate,
    convert: convert,
    visible: visible,
    lineFor: lineFor,
    items: items,
    compute: compute
  };
})();
