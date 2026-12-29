/* TEEZROX INDUSTRIAL CONFIGURE — utilities.js
   Shared helpers: DOM, formatting, CSV, downloads, toasts, modals. */
window.TZ = window.TZ || {};

(function () {
  const U = {};

  U.$ = (sel, root) => (root || document).querySelector(sel);
  U.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  U.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  };

  U.uid = function (prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  };

  U.clone = function (o) { return JSON.parse(JSON.stringify(o)); };

  U.num = function (v, d) {
    const n = Number(v);
    return isFinite(n) ? n : (d === undefined ? 0 : d);
  };

  U.round = function (n, step) {
    step = step || 1;
    return Math.round(n / step) * step;
  };

  U.todayISO = function () {
    const d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  };

  U.addDays = function (iso, days) {
    const d = new Date(iso + 'T00:00:00');
    d.setDate(d.getDate() + Number(days || 0));
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  };

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  U.fmtDate = function (iso) {
    if (!iso) return '—';
    const d = new Date(String(iso).slice(0, 10) + 'T00:00:00');
    if (isNaN(d.getTime())) return String(iso);
    return String(d.getDate()).padStart(2, '0') + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  };

  U.monthKey = function (iso) { return String(iso || '').slice(0, 7); };
  U.monthLabel = function (key) {
    const parts = String(key).split('-');
    return MONTHS[Number(parts[1]) - 1] + " '" + String(parts[0]).slice(2);
  };

  U.currencyMeta = {
    INR: { locale: 'en-IN', name: 'Indian Rupee', symbol: '₹' },
    USD: { locale: 'en-US', name: 'US Dollar', symbol: '$' },
    EUR: { locale: 'de-DE', name: 'Euro', symbol: '€' },
    AED: { locale: 'en-AE', name: 'UAE Dirham', symbol: 'AED' },
    GBP: { locale: 'en-GB', name: 'Pound Sterling', symbol: '£' }
  };

  U.money = function (amount, currency) {
    currency = U.currencyMeta[currency] ? currency : 'INR';
    const meta = U.currencyMeta[currency];
    const n = Math.round(Number(amount) || 0);
    try {
      return new Intl.NumberFormat(meta.locale, {
        style: 'currency', currency: currency, minimumFractionDigits: 0, maximumFractionDigits: 0
      }).format(n).replace(/\u00a0/g, ' ');
    } catch (e) {
      return meta.symbol + ' ' + n.toLocaleString('en-IN');
    }
  };

  U.signedMoney = function (amount, currency) {
    const n = Number(amount) || 0;
    if (Math.abs(n) < 0.5) return 'Included';
    return (n > 0 ? '+ ' : '− ') + U.money(Math.abs(n), currency);
  };

  U.pad = function (n, len) { return String(n).padStart(len || 4, '0'); };

  U.isVisible = function (option, values) {
    if (!option || !option.showIf || !option.showIf.length) return true;
    values = values || {};
    return option.showIf.every(function (cond) {
      const v = values[cond.option];
      const list = cond.in || [cond.equals];
      return list.map(String).indexOf(String(v)) !== -1;
    });
  };

  U.defaultValue = function (option) {
    if (option.default !== undefined && option.default !== null && option.default !== '') return U.clone(option.default);
    switch (option.type) {
      case 'select':
      case 'radio':
        return option.choices && option.choices.length ? option.choices[0].value : '';
      case 'checks':
        return [];
      case 'checkbox':
        return false;
      case 'number':
        return option.min !== undefined ? option.min : 0;
      default:
        return '';
    }
  };

  /* ---------- CSV ---------- */
  U.parseCSV = function (text) {
    const rows = [];
    let row = [], cell = '', inQ = false;
    text = String(text || '').replace(/^\uFEFF/, '');
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (inQ) {
        if (ch === '"') {
          if (text[i + 1] === '"') { cell += '"'; i++; } else inQ = false;
        } else cell += ch;
      } else if (ch === '"') inQ = true;
      else if (ch === ',') { row.push(cell); cell = ''; }
      else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
      else if (ch !== '\r') cell += ch;
    }
    if (cell.length || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (c) { return String(c).trim() !== ''; }); });
  };

  U.toCSV = function (rows) {
    return rows.map(function (r) {
      return r.map(function (c) {
        c = c == null ? '' : String(c);
        return /[",\n\r]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c;
      }).join(',');
    }).join('\r\n');
  };

  /* ---------- Download ---------- */
  U.download = function (filename, content, mime) {
    const blob = new Blob([content], { type: (mime || 'text/plain') + ';charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  };

  /* ---------- Toast ---------- */
  U.toast = function (message, type) {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const el = document.createElement('div');
    el.className = 'toast toast-' + (type || 'info');
    el.innerHTML = '<span class="toast-dot"></span><span>' + U.esc(message) + '</span>';
    root.appendChild(el);
    setTimeout(function () { el.classList.add('toast-out'); }, 3200);
    setTimeout(function () { el.remove(); }, 3700);
  };

  /* ---------- Modal ---------- */
  U.openModal = function (opts) {
    opts = opts || {};
    const root = document.getElementById('modal-root');
    const wrap = document.createElement('div');
    wrap.className = 'modal-backdrop';
    const actions = opts.actions || [];
    wrap.innerHTML =
      '<div class="modal ' + (opts.size || '') + '" role="dialog" aria-modal="true">' +
        '<div class="modal-head"><h3>' + U.esc(opts.title || '') + '</h3>' +
          '<button class="modal-x" data-close aria-label="Close">✕</button></div>' +
        '<div class="modal-body">' + (opts.body || '') + '</div>' +
        (actions.length ? '<div class="modal-foot">' + actions.map(function (a, i) {
          return '<button class="btn ' + (a.cls || 'btn-outline') + '" data-act="' + i + '">' + U.esc(a.label) + '</button>';
        }).join('') + '</div>' : '') +
      '</div>';
    function close() {
      wrap.remove();
      document.removeEventListener('keydown', onKey);
      if (opts.onClose) opts.onClose();
    }
    function onKey(e) { if (e.key === 'Escape') close(); }
    wrap.addEventListener('mousedown', function (e) { if (e.target === wrap && opts.static !== true) close(); });
    wrap.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', close); });
    actions.forEach(function (a, i) {
      const b = wrap.querySelector('[data-act="' + i + '"]');
      if (b) b.addEventListener('click', function () {
        const res = a.onClick ? a.onClick(close, wrap) : undefined;
        if (res !== false && a.keepOpen !== true) close();
      });
    });
    root.appendChild(wrap);
    document.addEventListener('keydown', onKey);
    if (opts.onMount) opts.onMount(wrap, close);
    if (opts.focus !== false) {
      const first = wrap.querySelector('.modal-body input:not([type=hidden]), .modal-body select, .modal-body textarea');
      if (first) setTimeout(function () { try { first.focus(); } catch (e) {} }, 40);
    }
    return { el: wrap, close: close };
  };

  U.confirm = function (title, message, okLabel, danger) {
    return new Promise(function (resolve) {
      let settled = false;
      U.openModal({
        title: title,
        body: '<p class="confirm-msg">' + U.esc(message) + '</p>',
        actions: [
          { label: 'Cancel', cls: 'btn-outline', onClick: function () { settled = true; resolve(false); } },
          { label: okLabel || 'Confirm', cls: danger ? 'btn-danger' : 'btn-primary', onClick: function () { settled = true; resolve(true); } }
        ],
        onClose: function () { if (!settled) resolve(false); }
      });
    });
  };

  U.emptyState = function (icon, title, text, actionHtml) {
    return '<div class="empty-state"><div class="empty-icon">' + (icon || '◇') + '</div>' +
      '<h4>' + U.esc(title || 'Nothing here yet') + '</h4>' +
      '<p>' + U.esc(text || '') + '</p>' + (actionHtml || '') + '</div>';
  };

  U.debounce = function (fn, ms) {
    let t;
    return function () {
      const args = arguments, self = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(self, args); }, ms || 200);
    };
  };

  TZ.util = U;
})();
