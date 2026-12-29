/* TEEZROX INDUSTRIAL CONFIGURE — drawings.js
   Illustrative engineering-style SVG drawings (front / side / top).
   All drawings are DEMONSTRATION DRAWINGS — NOT FOR MANUFACTURING. */
(function () {
  const U = TZ.util;
  const f = function (n) { return Math.round(n * 10) / 10; };

  /* ---------- dimension computation from configuration ---------- */
  function addDims(d, delta) {
    if (!delta) return;
    if (delta.W) d.W += Number(delta.W) || 0;
    if (delta.H) d.H += Number(delta.H) || 0;
    if (delta.L) d.L += Number(delta.L) || 0;
  }
  function diffDims(a, b) {
    return { W: (a && a.W || 0) - (b && b.W || 0), H: (a && a.H || 0) - (b && b.H || 0), L: (a && a.L || 0) - (b && b.L || 0) };
  }
  function findChoice(option, value) {
    return (option.choices || []).find(function (c) { return c.value === String(value); });
  }

  function computeDims(product, values) {
    const base = product.baseDims || { W: 1000, H: 1000, L: 1000 };
    const d = { W: Number(base.W) || 1000, H: Number(base.H) || 1000, L: Number(base.L) || 1000 };
    const params = Object.assign({}, product.drawDefaults || {});
    values = values || {};
    (product.options || []).forEach(function (o) {
      if (!U.isVisible(o, values)) return;
      const v = values[o.key];
      if (o.type === 'select' || o.type === 'radio') {
        const c = findChoice(o, v);
        const dc = findChoice(o, o.default);
        if (c) {
          addDims(d, diffDims(c.dims, dc && dc.dims));
          Object.assign(params, c.draw || {});
        }
      } else if (o.type === 'checks') {
        const arr = Array.isArray(v) ? v.map(String) : [];
        (o.choices || []).forEach(function (c) {
          if (arr.indexOf(c.value) !== -1) { addDims(d, c.dims); Object.assign(params, c.draw || {}); }
        });
      } else if (o.type === 'checkbox') {
        if (v === true || v === 'true') { addDims(d, o.dims); Object.assign(params, o.draw || {}); }
      } else if (o.type === 'number' && o.dimPerUnit) {
        const delta = (Number(v) || 0) - (Number(o.default) || 0);
        addDims(d, {
          W: (o.dimPerUnit.W || 0) * delta,
          H: (o.dimPerUnit.H || 0) * delta,
          L: (o.dimPerUnit.L || 0) * delta
        });
      }
    });
    d.W = Math.max(40, U.round(d.W, 5));
    d.H = Math.max(40, U.round(d.H, 5));
    d.L = Math.max(40, U.round(d.L, 5));
    return { W: d.W, H: d.H, L: d.L, params: params };
  }

  function baseDims(product) {
    const base = product.baseDims || { W: 1000, H: 1000, L: 1000 };
    return { W: base.W, H: base.H, L: base.L, params: Object.assign({}, product.drawDefaults || {}) };
  }

  /* ---------- geometry helpers ---------- */
  function makeGeo(realX, realY, area) {
    const scale = Math.min(area.w / Math.max(realX, 1), area.h / Math.max(realY, 1));
    const fw = realX * scale, fh = realY * scale;
    const fx = area.x + (area.w - fw) / 2;
    const fy = area.y + (area.h - fh);
    const X = function (u) { return fx + u * fw; };
    const Y = function (v) { return fy + v * fh; };
    return {
      fx: fx, fy: fy, fw: fw, fh: fh, X: X, Y: Y,
      r: function (u, v, w, h, cls) {
        return '<rect x="' + f(X(u)) + '" y="' + f(Y(v)) + '" width="' + f(w * fw) + '" height="' + f(h * fh) + '" class="' + (cls || 'fill2') + '"/>';
      },
      l: function (u1, v1, u2, v2, cls) {
        return '<line x1="' + f(X(u1)) + '" y1="' + f(Y(v1)) + '" x2="' + f(X(u2)) + '" y2="' + f(Y(v2)) + '" class="' + (cls || 'ln') + '"/>';
      },
      c: function (u, v, ru, rv, cls) {
        return '<ellipse cx="' + f(X(u)) + '" cy="' + f(Y(v)) + '" rx="' + f(ru * fw) + '" ry="' + f(rv * fh) + '" class="' + (cls || 'fill2') + '"/>';
      },
      dot: function (u, v, rx, ry, cls) {
        return '<ellipse cx="' + f(X(u)) + '" cy="' + f(Y(v)) + '" rx="' + f(rx) + '" ry="' + f(ry) + '" class="' + (cls || 'fill2') + '"/>';
      },
      p: function (pts, cls) {
        return '<polygon points="' + pts.map(function (pt) { return f(X(pt[0])) + ',' + f(Y(pt[1])); }).join(' ') + '" class="' + (cls || 'fill2') + '"/>';
      },
      txt: function (u, v, str, cls, anchor) {
        return '<text x="' + f(X(u)) + '" y="' + f(Y(v)) + '" text-anchor="' + (anchor || 'middle') + '" class="' + (cls || 'cmp') + '">' + U.esc(str) + '</text>';
      }
    };
  }

  function dimH(x1, x2, y, label) {
    const xm = (x1 + x2) / 2;
    return '<line x1="' + f(x1) + '" y1="' + f(y) + '" x2="' + f(x2) + '" y2="' + f(y) + '" class="dim"/>' +
      '<path d="M' + f(x1) + ' ' + f(y) + ' l9 -3.2 v6.4 z M' + f(x2) + ' ' + f(y) + ' l-9 -3.2 v6.4 z" class="dimfill"/>' +
      '<line x1="' + f(x1) + '" y1="' + f(y - 7) + '" x2="' + f(x1) + '" y2="' + f(y + 7) + '" class="dim"/>' +
      '<line x1="' + f(x2) + '" y1="' + f(y - 7) + '" x2="' + f(x2) + '" y2="' + f(y + 7) + '" class="dim"/>' +
      '<text x="' + f(xm) + '" y="' + f(y - 7) + '" text-anchor="middle" class="dimtxt">' + U.esc(label) + '</text>';
  }

  function dimV(x, y1, y2, label) {
    const ym = (y1 + y2) / 2;
    return '<line x1="' + f(x) + '" y1="' + f(y1) + '" x2="' + f(x) + '" y2="' + f(y2) + '" class="dim"/>' +
      '<path d="M' + f(x) + ' ' + f(y1) + ' l-3.2 9 h6.4 z M' + f(x) + ' ' + f(y2) + ' l-3.2 -9 h6.4 z" class="dimfill"/>' +
      '<line x1="' + f(x - 7) + '" y1="' + f(y1) + '" x2="' + f(x + 7) + '" y2="' + f(y1) + '" class="dim"/>' +
      '<line x1="' + f(x - 7) + '" y1="' + f(y2) + '" x2="' + f(x + 7) + '" y2="' + f(y2) + '" class="dim"/>' +
      '<text x="' + f(x - 9) + '" y="' + f(ym) + '" text-anchor="middle" transform="rotate(-90 ' + f(x - 9) + ' ' + f(ym) + ')" class="dimtxt">' + U.esc(label) + '</text>';
  }

  let GRID = '';
  (function () {
    let d = '';
    for (let x = 20; x < 680; x += 20) d += 'M' + x + ' 0V460';
    for (let y = 20; y < 460; y += 20) d += 'M0 ' + y + 'H680';
    GRID = '<path d="' + d + '" class="grid-l"/>';
  })();

  /* ---------- family drawing bodies ---------- */
  const FAM = {};

  FAM.injection = {
    front: function (g) {
      const s = [];
      s.push(g.r(0.02, 0.86, 0.96, 0.12, 'fill'));
      s.push(g.r(0.04, 0.30, 0.40, 0.56, 'fill2'));
      s.push(g.l(0.09, 0.30, 0.09, 0.86, 'thin'), g.l(0.38, 0.30, 0.38, 0.86, 'thin'));
      s.push(g.r(0.12, 0.38, 0.10, 0.42, 'thin'), g.r(0.26, 0.38, 0.10, 0.42, 'thin'));
      s.push(g.l(0.15, 0.59, 0.28, 0.59, 'dash'));
      s.push(g.r(0.50, 0.46, 0.32, 0.40, 'fill2'));
      s.push(g.r(0.46, 0.58, 0.06, 0.10, 'fill2'));
      s.push(g.p([[0.57, 0.14], [0.77, 0.14], [0.72, 0.46], [0.63, 0.46]], 'fill2'));
      s.push(g.l(0.64, 0.30, 0.74, 0.30, 'thin'));
      s.push(g.c(0.60, 0.77, 0.045, 0.07, 'thin'));
      s.push(g.r(0.85, 0.40, 0.12, 0.46, 'fill2'));
      s.push(g.r(0.875, 0.45, 0.07, 0.12, 'thin'));
      s.push(g.l(0.875, 0.63, 0.945, 0.63, 'thin'), g.l(0.875, 0.70, 0.945, 0.70, 'thin'));
      s.push(g.l(0.91, 0.40, 0.91, 0.31, 'thin'), g.dot(0.91, 0.28, 4, 4, 'fill'));
      s.push(g.txt(0.24, 0.935, 'CLAMP UNIT'), g.txt(0.66, 0.935, 'INJECTION UNIT'), g.txt(0.91, 0.935, 'CONTROL'));
      return s.join('');
    },
    side: function (g) {
      const s = [];
      s.push(g.r(0.02, 0.86, 0.96, 0.12, 'fill'));
      s.push(g.r(0.04, 0.28, 0.36, 0.58, 'fill2'));
      s.push(g.l(0.08, 0.34, 0.36, 0.34, 'thin'), g.l(0.08, 0.80, 0.36, 0.80, 'thin'));
      s.push(g.r(0.42, 0.60, 0.32, 0.09, 'fill2'));
      for (let i = 0; i < 5; i++) s.push(g.l(0.45 + i * 0.06, 0.60, 0.45 + i * 0.06, 0.69, 'thin'));
      s.push(g.p([[0.50, 0.18], [0.66, 0.18], [0.61, 0.42], [0.55, 0.42]], 'fill2'));
      s.push(g.c(0.60, 0.77, 0.05, 0.07, 'thin'));
      s.push(g.r(0.76, 0.50, 0.20, 0.26, 'fill2'));
      s.push(g.l(0.42, 0.645, 0.39, 0.645, 'ln'));
      s.push(g.r(0.86, 0.24, 0.10, 0.24, 'fill2'));
      return s.join('');
    },
    top: function (g) {
      const s = [];
      s.push(g.r(0.02, 0.06, 0.96, 0.88, 'fill'));
      s.push(g.r(0.05, 0.12, 0.34, 0.76, 'fill2'));
      s.push(g.dot(0.09, 0.20, 5, 5, 'thin'), g.dot(0.35, 0.20, 5, 5, 'thin'), g.dot(0.09, 0.80, 5, 5, 'thin'), g.dot(0.35, 0.80, 5, 5, 'thin'));
      s.push(g.r(0.13, 0.24, 0.18, 0.52, 'thin'));
      s.push(g.r(0.46, 0.34, 0.34, 0.32, 'fill2'));
      s.push(g.dot(0.63, 0.50, Math.min(g.fw, g.fh) * 0.13, Math.min(g.fw, g.fh) * 0.18, 'thin'));
      s.push(g.dot(0.63, 0.50, Math.min(g.fw, g.fh) * 0.06, Math.min(g.fw, g.fh) * 0.08, 'thin'));
      s.push(g.r(0.84, 0.32, 0.12, 0.36, 'fill2'));
      return s.join('');
    }
  };

  FAM.blow = {
    front: function (g, p) {
      const s = [];
      const heads = Math.max(1, Math.min(3, Number(p.heads) || 1));
      s.push(g.r(0.02, 0.86, 0.96, 0.12, 'fill'));
      s.push(g.r(0.14, 0.36, 0.34, 0.50, 'fill2'));
      s.push(g.l(0.31, 0.36, 0.31, 0.86, 'thin'));
      s.push(g.c(0.31, 0.60, 0.045, 0.08, 'thin'));
      s.push(g.c(0.22, 0.60, 0.02, 0.05, 'thin'), g.c(0.40, 0.60, 0.02, 0.05, 'thin'));
      for (let i = 0; i < heads; i++) {
        const cx = 0.31 + (i - (heads - 1) / 2) * 0.105;
        s.push(g.r(cx - 0.045, 0.20, 0.09, 0.16, 'fill'));
        s.push(g.p([[cx - 0.055, 0.20], [cx + 0.055, 0.20], [cx, 0.12]], 'fill2'));
      }
      s.push(g.r(0.44, 0.52, 0.36, 0.10, 'fill2'));
      for (let i = 0; i < 4; i++) s.push(g.l(0.48 + i * 0.07, 0.52, 0.48 + i * 0.07, 0.62, 'thin'));
      s.push(g.p([[0.58, 0.16], [0.74, 0.16], [0.69, 0.52], [0.63, 0.52]], 'fill2'));
      s.push(g.r(0.84, 0.42, 0.12, 0.44, 'fill2'));
      s.push(g.r(0.865, 0.47, 0.07, 0.11, 'thin'));
      s.push(g.l(0.865, 0.64, 0.935, 0.64, 'thin'), g.l(0.865, 0.70, 0.935, 0.70, 'thin'));
      s.push(g.txt(0.31, 0.935, 'MOULD CLAMP'), g.txt(0.65, 0.935, 'EXTRUDER'), g.txt(0.90, 0.935, 'CONTROL'));
      return s.join('');
    },
    side: function (g) {
      const s = [];
      s.push(g.r(0.02, 0.86, 0.96, 0.12, 'fill'));
      s.push(g.r(0.05, 0.58, 0.50, 0.12, 'fill2'));
      for (let i = 0; i < 4; i++) s.push(g.l(0.10 + i * 0.10, 0.58, 0.10 + i * 0.10, 0.70, 'thin'));
      s.push(g.p([[0.16, 0.20], [0.34, 0.20], [0.29, 0.58], [0.21, 0.58]], 'fill2'));
      s.push(g.r(0.62, 0.14, 0.09, 0.15, 'fill'));
      s.push(g.l(0.665, 0.29, 0.665, 0.40, 'thin'));
      s.push(g.r(0.58, 0.40, 0.17, 0.46, 'fill2'));
      s.push(g.l(0.665, 0.40, 0.665, 0.86, 'dash'));
      s.push(g.r(0.84, 0.42, 0.12, 0.44, 'fill2'));
      return s.join('');
    },
    top: function (g) {
      const s = [];
      s.push(g.r(0.02, 0.08, 0.96, 0.84, 'fill'));
      s.push(g.r(0.18, 0.18, 0.30, 0.64, 'fill2'));
      s.push(g.l(0.33, 0.18, 0.33, 0.82, 'thin'));
      s.push(g.dot(0.33, 0.50, Math.min(g.fw, g.fh) * 0.07, Math.min(g.fw, g.fh) * 0.07, 'thin'));
      s.push(g.r(0.53, 0.40, 0.28, 0.20, 'fill2'));
      s.push(g.dot(0.67, 0.50, Math.min(g.fw, g.fh) * 0.10, Math.min(g.fw, g.fh) * 0.10, 'thin'));
      s.push(g.r(0.84, 0.32, 0.12, 0.36, 'fill2'));
      return s.join('');
    }
  };

  FAM.extruder = {
    front: function (g) {
      const s = [];
      s.push(g.r(0.02, 0.86, 0.96, 0.12, 'fill'));
      s.push(g.r(0.03, 0.32, 0.20, 0.54, 'fill2'));
      s.push(g.r(0.07, 0.40, 0.12, 0.10, 'thin'));
      s.push(g.l(0.07, 0.60, 0.19, 0.60, 'thin'), g.l(0.07, 0.66, 0.19, 0.66, 'thin'), g.l(0.07, 0.72, 0.19, 0.72, 'thin'));
      s.push(g.r(0.25, 0.44, 0.13, 0.42, 'fill2'));
      s.push(g.r(0.38, 0.56, 0.54, 0.12, 'fill2'));
      for (let i = 0; i < 6; i++) s.push(g.l(0.44 + i * 0.075, 0.56, 0.44 + i * 0.075, 0.68, 'thin'));
      s.push(g.p([[0.44, 0.12], [0.68, 0.12], [0.62, 0.56], [0.52, 0.56]], 'fill2'));
      s.push(g.l(0.48, 0.30, 0.64, 0.30, 'thin'));
      s.push(g.r(0.92, 0.52, 0.06, 0.20, 'fill'));
      s.push(g.txt(0.13, 0.935, 'CONTROL'), g.txt(0.31, 0.935, 'GEARBOX'), g.txt(0.66, 0.935, 'BARREL + HEATER ZONES'));
      return s.join('');
    },
    side: function (g) {
      const s = [];
      s.push(g.r(0.02, 0.86, 0.96, 0.12, 'fill'));
      s.push(g.r(0.04, 0.58, 0.16, 0.28, 'fill2'));
      for (let i = 0; i < 3; i++) s.push(g.l(0.08 + i * 0.04, 0.58, 0.08 + i * 0.04, 0.72, 'thin'));
      s.push(g.r(0.22, 0.50, 0.12, 0.36, 'fill2'));
      s.push(g.r(0.36, 0.58, 0.58, 0.10, 'fill2'));
      for (let i = 0; i < 6; i++) s.push(g.l(0.44 + i * 0.08, 0.58, 0.44 + i * 0.08, 0.68, 'thin'));
      s.push(g.p([[0.44, 0.16], [0.66, 0.16], [0.60, 0.58], [0.50, 0.58]], 'fill2'));
      s.push(g.r(0.94, 0.54, 0.05, 0.18, 'fill'));
      return s.join('');
    },
    top: function (g) {
      const s = [];
      s.push(g.r(0.02, 0.10, 0.96, 0.80, 'fill'));
      s.push(g.r(0.05, 0.32, 0.14, 0.36, 'fill2'));
      s.push(g.r(0.22, 0.26, 0.12, 0.48, 'fill2'));
      s.push(g.r(0.36, 0.38, 0.58, 0.24, 'fill2'));
      const r = Math.min(g.fw, g.fh) * 0.18;
      s.push(g.dot(0.56, 0.50, r, r * 0.72, 'thin'));
      s.push(g.dot(0.56, 0.50, r * 0.5, r * 0.36, 'thin'));
      s.push(g.r(0.94, 0.34, 0.05, 0.32, 'fill'));
      return s.join('');
    }
  };

  FAM.recycling = {
    front: function (g) {
      const s = [];
      s.push(g.r(0.02, 0.86, 0.96, 0.12, 'fill'));
      s.push(g.r(0.04, 0.48, 0.20, 0.38, 'fill2'));
      s.push(g.p([[0.05, 0.16], [0.23, 0.16], [0.19, 0.48], [0.09, 0.48]], 'fill2'));
      s.push(g.l(0.08, 0.62, 0.20, 0.62, 'thin'), g.l(0.08, 0.70, 0.20, 0.70, 'thin'));
      s.push(g.r(0.27, 0.52, 0.11, 0.34, 'fill2'));
      s.push(g.c(0.325, 0.57, 0.035, 0.05, 'thin'));
      s.push(g.r(0.41, 0.60, 0.28, 0.10, 'fill2'));
      for (let i = 0; i < 5; i++) s.push(g.l(0.46 + i * 0.045, 0.60, 0.46 + i * 0.045, 0.70, 'thin'));
      s.push(g.p([[0.46, 0.36], [0.60, 0.36], [0.57, 0.60], [0.49, 0.60]], 'fill2'));
      s.push(g.r(0.70, 0.56, 0.06, 0.20, 'fill'));
      s.push(g.r(0.78, 0.46, 0.11, 0.40, 'fill2'));
      s.push(g.c(0.835, 0.58, 0.03, 0.045, 'thin'));
      s.push(g.r(0.90, 0.34, 0.08, 0.36, 'fill2'));
      s.push(g.txt(0.14, 0.935, 'CRUSHER / WASH'), g.txt(0.55, 0.935, 'EXTRUDER'), g.txt(0.84, 0.935, 'PELLETIZER'));
      return s.join('');
    },
    side: function (g) {
      const s = [];
      s.push(g.r(0.02, 0.86, 0.96, 0.12, 'fill'));
      s.push(g.r(0.04, 0.30, 0.20, 0.56, 'fill2'));
      s.push(g.p([[0.05, 0.10], [0.23, 0.10], [0.20, 0.30], [0.08, 0.30]], 'fill2'));
      s.push(g.l(0.08, 0.48, 0.20, 0.48, 'thin'), g.l(0.08, 0.66, 0.20, 0.66, 'thin'));
      s.push(g.r(0.26, 0.62, 0.52, 0.08, 'fill2'));
      for (let i = 0; i < 7; i++) s.push(g.l(0.31 + i * 0.065, 0.62, 0.31 + i * 0.065, 0.70, 'thin'));
      s.push(g.p([[0.40, 0.32], [0.54, 0.32], [0.50, 0.62], [0.44, 0.62]], 'fill2'));
      s.push(g.r(0.80, 0.42, 0.16, 0.44, 'fill2'));
      s.push(g.dot(0.88, 0.56, Math.min(g.fw, g.fh) * 0.09, Math.min(g.fw, g.fh) * 0.09, 'thin'));
      return s.join('');
    },
    top: function (g) {
      const s = [];
      const r = Math.min(g.fw, g.fh) * 0.16;
      s.push(g.r(0.02, 0.10, 0.96, 0.80, 'fill'));
      s.push(g.r(0.04, 0.18, 0.20, 0.64, 'fill2'));
      s.push(g.l(0.06, 0.26, 0.22, 0.26, 'thin'), g.l(0.06, 0.74, 0.22, 0.74, 'thin'));
      s.push(g.r(0.27, 0.32, 0.10, 0.36, 'fill2'));
      s.push(g.r(0.40, 0.40, 0.32, 0.20, 'fill2'));
      s.push(g.dot(0.56, 0.50, r, r * 0.8, 'thin'));
      s.push(g.r(0.75, 0.36, 0.10, 0.28, 'fill'));
      s.push(g.dot(0.90, 0.50, r * 0.8, r * 0.7, 'fill2'));
      return s.join('');
    }
  };

  FAM.screw = {
    front: function (g) {
      const s = [];
      s.push(g.r(0.00, 0.28, 0.09, 0.44, 'fill2'));
      s.push(g.r(0.09, 0.42, 0.82, 0.16, 'fill'));
      s.push(g.r(0.91, 0.38, 0.09, 0.24, 'fill2'));
      const flights = 16;
      for (let i = 0; i < flights; i++) {
        const u0 = 0.11 + i * (0.78 / flights);
        s.push(g.l(u0, 0.42, u0 + 0.03, 0.28, 'thin'));
        s.push(g.l(u0, 0.58, u0 + 0.03, 0.72, 'thin'));
      }
      s.push(g.l(0.10, 0.28, 0.90, 0.28, 'thin'), g.l(0.10, 0.72, 0.90, 0.72, 'thin'));
      s.push(g.l(0.0, 0.50, 1.0, 0.50, 'dash'));
      s.push(g.txt(0.05, 0.94, 'DRIVE SHANK'), g.txt(0.54, 0.94, 'SCREW FLIGHTS'), g.txt(0.95, 0.94, 'TIP'));
      return s.join('');
    },
    side: function (g) {
      const s = [];
      s.push(g.r(0.02, 0.22, 0.96, 0.56, 'fill2'));
      s.push(g.l(0.02, 0.36, 0.98, 0.36, 'thin'), g.l(0.02, 0.64, 0.98, 0.64, 'thin'));
      s.push(g.r(0.10, 0.08, 0.20, 0.14, 'fill2'));
      s.push(g.r(0.94, 0.10, 0.05, 0.80, 'fill'));
      s.push(g.dot(0.965, 0.20, 2.5, 2.5, 'thin'), g.dot(0.965, 0.80, 2.5, 2.5, 'thin'));
      for (let i = 0; i < 4; i++) {
        s.push(g.l(0.42 + i * 0.11, 0.22, 0.42 + i * 0.11, 0.29, 'thin'));
        s.push(g.l(0.42 + i * 0.11, 0.71, 0.42 + i * 0.11, 0.78, 'thin'));
      }
      s.push(g.l(0.0, 0.50, 1.0, 0.50, 'dash'));
      s.push(g.txt(0.20, 0.94, 'FEED OPENING'), g.txt(0.66, 0.94, 'BARREL · BIMETALLIC LINER'), g.txt(0.965, 0.94, 'FLANGE'));
      return s.join('');
    },
    top: function (g) {
      const s = [];
      s.push(g.r(0.02, 0.22, 0.96, 0.56, 'fill2'));
      s.push(g.r(0.10, 0.34, 0.20, 0.32, 'thin'));
      s.push(g.r(0.94, 0.10, 0.05, 0.80, 'fill'));
      s.push(g.l(0.02, 0.50, 0.94, 0.50, 'dash'));
      for (let i = 0; i < 4; i++) {
        s.push(g.l(0.42 + i * 0.11, 0.22, 0.42 + i * 0.11, 0.30, 'thin'));
        s.push(g.l(0.42 + i * 0.11, 0.70, 0.42 + i * 0.11, 0.78, 'thin'));
      }
      s.push(g.txt(0.20, 0.94, 'FEED THROAT'), g.txt(0.66, 0.94, 'HEATER BAND ZONES'), g.txt(0.965, 0.94, 'FLANGE'));
      return s.join('');
    }
  };

  FAM.mould = {
    front: function (g) {
      const s = [];
      s.push(g.r(0.12, 0.06, 0.76, 0.10, 'fill2'));
      s.push(g.r(0.16, 0.02, 0.68, 0.04, 'fill'));
      s.push(g.r(0.12, 0.16, 0.76, 0.20, 'fill2'));
      s.push(g.r(0.12, 0.36, 0.76, 0.22, 'fill2'));
      s.push(g.r(0.12, 0.58, 0.76, 0.08, 'fill2'));
      s.push(g.r(0.20, 0.66, 0.60, 0.16, 'thin'));
      s.push(g.r(0.10, 0.82, 0.80, 0.08, 'fill2'));
      s.push(g.r(0.15, 0.06, 0.035, 0.84, 'fill'), g.r(0.815, 0.06, 0.035, 0.84, 'fill'));
      s.push(g.p([[0.34, 0.36], [0.66, 0.36], [0.63, 0.29], [0.58, 0.36]], 'ln'));
      s.push(g.l(0.30, 0.36, 0.70, 0.36, 'dash'));
      s.push(g.l(0.38, 0.58, 0.38, 0.84, 'thin'), g.l(0.50, 0.58, 0.50, 0.84, 'thin'), g.l(0.62, 0.58, 0.62, 0.84, 'thin'));
      s.push(g.txt(0.50, 0.94, 'A PLATE / B PLATE · PARTING LINE'));
      return s.join('');
    },
    side: function (g) {
      const s = [];
      s.push(g.r(0.10, 0.06, 0.80, 0.10, 'fill2'));
      s.push(g.r(0.14, 0.16, 0.72, 0.20, 'fill2'));
      s.push(g.r(0.14, 0.36, 0.72, 0.22, 'fill2'));
      s.push(g.r(0.14, 0.58, 0.72, 0.08, 'fill2'));
      s.push(g.r(0.22, 0.66, 0.56, 0.16, 'thin'));
      s.push(g.r(0.08, 0.82, 0.84, 0.08, 'fill2'));
      s.push(g.dot(0.055, 0.26, 5, 5, 'fill'), g.dot(0.055, 0.46, 5, 5, 'fill'));
      s.push(g.dot(0.945, 0.26, 5, 5, 'fill'), g.dot(0.945, 0.46, 5, 5, 'fill'));
      s.push(g.l(0.055, 0.26, 0.14, 0.26, 'thin'), g.l(0.055, 0.46, 0.14, 0.46, 'thin'));
      s.push(g.l(0.86, 0.26, 0.945, 0.26, 'thin'), g.l(0.86, 0.46, 0.945, 0.46, 'thin'));
      s.push(g.l(0.30, 0.36, 0.70, 0.36, 'dash'));
      s.push(g.r(0.40, 0.29, 0.20, 0.07, 'thin'));
      s.push(g.txt(0.05, 0.94, 'COOLING PORT'), g.txt(0.5, 0.94, 'MOULD STACK'), g.txt(0.95, 0.94, 'COOLING PORT'));
      return s.join('');
    },
    top: function (g, p) {
      const s = [];
      const n = Math.max(1, Math.min(32, Number(p.cavities) || 4));
      s.push(g.r(0.04, 0.08, 0.92, 0.84, 'fill2'));
      s.push(g.r(0.09, 0.16, 0.82, 0.68, 'thin'));
      const cols = Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / cols);
      const x0 = 0.20, x1 = 0.80, y0 = 0.28, y1 = 0.74;
      const rpx = Math.min((x1 - x0) * g.fw / (cols * 2.6), (y1 - y0) * g.fh / (rows * 2.6), 20);
      let k = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols && k < n; c++, k++) {
          const u = cols === 1 ? 0.5 : x0 + (x1 - x0) * c / (cols - 1);
          const v = rows === 1 ? 0.5 : y0 + (y1 - y0) * r / (rows - 1);
          s.push(g.dot(u, v, rpx, rpx, 'fill'));
          s.push(g.dot(u, v, rpx * 0.45, rpx * 0.45, 'thin'));
        }
      }
      s.push(g.dot(0.09, 0.14, 7, 7, 'fill'), g.dot(0.91, 0.14, 7, 7, 'fill'), g.dot(0.09, 0.86, 7, 7, 'fill'), g.dot(0.91, 0.86, 7, 7, 'fill'));
      s.push(g.l(0.22, 0.16, 0.22, 0.84, 'dash'), g.l(0.78, 0.16, 0.78, 0.84, 'dash'));
      s.push(g.txt(0.5, 0.955, n + ' CAVITIES · GUIDE BUSHINGS AT CORNERS'));
      return s.join('');
    }
  };

  FAM.pipe = {
    front: function (g) {
      const s = [];
      s.push(g.r(0.02, 0.86, 0.96, 0.12, 'fill'));
      s.push(g.r(0.04, 0.74, 0.92, 0.12, 'fill2'));
      s.push(g.r(0.06, 0.48, 0.07, 0.26, 'fill2'));
      s.push(g.r(0.13, 0.56, 0.74, 0.10, 'fill2'));
      s.push(g.dot(0.13, 0.61, Math.min(g.fw * 0.014, 9), 14, 'fill2'));
      s.push(g.r(0.40, 0.24, 0.16, 0.38, 'fill2'));
      s.push(g.l(0.48, 0.24, 0.48, 0.56, 'thin'));
      s.push(g.c(0.48, 0.50, 0.025, 0.05, 'thin'));
      s.push(g.r(0.44, 0.16, 0.08, 0.08, 'fill'));
      s.push(g.r(0.84, 0.32, 0.12, 0.42, 'fill2'));
      s.push(g.r(0.865, 0.37, 0.07, 0.10, 'thin'));
      s.push(g.l(0.865, 0.54, 0.935, 0.54, 'thin'), g.l(0.865, 0.60, 0.935, 0.60, 'thin'));
      s.push(g.txt(0.48, 0.935, 'SLOTTING HEAD'), g.txt(0.90, 0.935, 'CONTROL'));
      return s.join('');
    },
    side: function (g) {
      const s = [];
      s.push(g.r(0.02, 0.86, 0.96, 0.12, 'fill'));
      s.push(g.r(0.04, 0.74, 0.92, 0.12, 'fill2'));
      s.push(g.r(0.07, 0.48, 0.06, 0.26, 'fill2'));
      s.push(g.r(0.13, 0.56, 0.76, 0.10, 'fill2'));
      s.push(g.dot(0.13, 0.61, Math.min(g.fw * 0.014, 9), 14, 'fill2'));
      s.push(g.r(0.42, 0.22, 0.14, 0.40, 'fill2'));
      s.push(g.c(0.49, 0.46, 0.025, 0.05, 'thin'));
      s.push(g.r(0.62, 0.52, 0.14, 0.22, 'fill2'));
      s.push(g.l(0.66, 0.52, 0.66, 0.64, 'thin'), g.l(0.70, 0.52, 0.70, 0.64, 'thin'));
      s.push(g.r(0.84, 0.32, 0.12, 0.42, 'fill2'));
      return s.join('');
    },
    top: function (g) {
      const s = [];
      s.push(g.r(0.03, 0.14, 0.94, 0.72, 'fill'));
      s.push(g.r(0.07, 0.44, 0.84, 0.12, 'fill2'));
      s.push(g.r(0.42, 0.24, 0.14, 0.52, 'fill2'));
      s.push(g.dot(0.49, 0.50, 6, 6, 'thin'));
      s.push(g.r(0.84, 0.20, 0.11, 0.60, 'fill2'));
      return s.join('');
    }
  };

  FAM.auxiliary = {
    front: function (g, p) {
      const variant = p.variant || 'dryer';
      const s = [];
      const R = Math.min(g.fw, g.fh);
      if (variant === 'chiller') {
        s.push(g.r(0.06, 0.86, 0.88, 0.12, 'fill'));
        s.push(g.r(0.10, 0.14, 0.80, 0.72, 'fill2'));
        s.push(g.r(0.64, 0.02, 0.26, 0.12, 'fill'));
        for (let i = 0; i < 5; i++) s.push(g.l(0.16, 0.32 + i * 0.09, 0.52, 0.32 + i * 0.09, 'thin'));
        s.push(g.r(0.62, 0.46, 0.20, 0.14, 'thin'));
        s.push(g.l(0.66, 0.66, 0.78, 0.66, 'thin'), g.l(0.66, 0.72, 0.78, 0.72, 'thin'));
        s.push(g.txt(0.5, 0.935, 'INDUSTRIAL CHILLER UNIT'));
      } else if (variant === 'screen') {
        s.push(g.r(0.02, 0.86, 0.96, 0.12, 'fill'));
        s.push(g.r(0.20, 0.30, 0.60, 0.46, 'fill2'));
        s.push(g.dot(0.36, 0.53, R * 0.16, R * 0.26, 'thin'));
        s.push(g.r(0.04, 0.40, 0.16, 0.26, 'fill'));
        s.push(g.l(0.10, 0.40, 0.10, 0.66, 'thin'));
        s.push(g.r(0.80, 0.24, 0.10, 0.58, 'fill2'));
        s.push(g.dot(0.86, 0.34, 3.5, 3.5, 'thin'), g.dot(0.86, 0.72, 3.5, 3.5, 'thin'));
        s.push(g.r(0.30, 0.22, 0.10, 0.08, 'fill'), g.dot(0.35, 0.26, 3, 3, 'thin'));
        s.push(g.txt(0.10, 0.935, 'HYD. CYLINDER'), g.txt(0.50, 0.935, 'FILTER BODY'), g.txt(0.85, 0.935, 'BREAKER PLATE'));
      } else {
        s.push(g.r(0.04, 0.86, 0.92, 0.12, 'fill'));
        s.push(g.l(0.14, 0.86, 0.14, 0.78, 'thin'), g.l(0.86, 0.86, 0.86, 0.78, 'thin'));
        s.push(g.p([[0.22, 0.06], [0.78, 0.06], [0.64, 0.62], [0.36, 0.62]], 'fill2'));
        s.push(g.l(0.40, 0.20, 0.60, 0.20, 'thin'), g.l(0.38, 0.34, 0.62, 0.34, 'thin'), g.l(0.36, 0.48, 0.64, 0.48, 'thin'));
        s.push(g.r(0.34, 0.62, 0.32, 0.16, 'fill'));
        s.push(g.dot(0.14, 0.66, R * 0.16, R * 0.22, 'fill2'));
        s.push(g.r(0.70, 0.44, 0.14, 0.26, 'fill2'));
        s.push(g.r(0.725, 0.48, 0.09, 0.08, 'thin'));
        s.push(g.txt(0.50, 0.935, 'HOPPER DRYER'));
      }
      return s.join('');
    },
    side: function (g, p) {
      const variant = p.variant || 'dryer';
      const s = [];
      const R = Math.min(g.fw, g.fh);
      if (variant === 'chiller') {
        s.push(g.r(0.06, 0.88, 0.88, 0.10, 'fill'));
        s.push(g.r(0.14, 0.12, 0.72, 0.76, 'fill2'));
        for (let i = 0; i < 6; i++) s.push(g.l(0.22, 0.24 + i * 0.08, 0.62, 0.24 + i * 0.08, 'thin'));
        s.push(g.dot(0.76, 0.30, R * 0.12, R * 0.12, 'thin'));
        s.push(g.r(0.20, 0.66, 0.36, 0.12, 'thin'));
      } else if (variant === 'screen') {
        s.push(g.r(0.02, 0.88, 0.96, 0.10, 'fill'));
        s.push(g.r(0.10, 0.30, 0.70, 0.46, 'fill2'));
        s.push(g.dot(0.30, 0.53, R * 0.16, R * 0.26, 'thin'));
        s.push(g.r(0.80, 0.38, 0.10, 0.30, 'fill'));
        s.push(g.l(0.80, 0.53, 0.68, 0.53, 'thin'), g.l(0.10, 0.53, 0.0, 0.53, 'thin'));
      } else {
        s.push(g.r(0.06, 0.88, 0.88, 0.10, 'fill'));
        s.push(g.p([[0.28, 0.06], [0.72, 0.06], [0.62, 0.58], [0.38, 0.58]], 'fill2'));
        s.push(g.l(0.34, 0.22, 0.66, 0.22, 'thin'), g.l(0.36, 0.38, 0.64, 0.38, 'thin'));
        s.push(g.r(0.38, 0.58, 0.24, 0.18, 'fill'));
        s.push(g.dot(0.18, 0.68, R * 0.18, R * 0.18, 'fill2'));
        s.push(g.l(0.18, 0.60, 0.38, 0.62, 'thin'));
        s.push(g.r(0.72, 0.46, 0.14, 0.26, 'fill2'));
      }
      return s.join('');
    },
    top: function (g, p) {
      const variant = p.variant || 'dryer';
      const s = [];
      const R = Math.min(g.fw, g.fh);
      if (variant === 'chiller') {
        s.push(g.r(0.06, 0.08, 0.88, 0.84, 'fill2'));
        s.push(g.dot(0.36, 0.50, R * 0.22, R * 0.30, 'thin'), g.dot(0.36, 0.50, R * 0.07, R * 0.09, 'thin'));
        s.push(g.dot(0.72, 0.50, R * 0.22, R * 0.30, 'thin'), g.dot(0.72, 0.50, R * 0.07, R * 0.09, 'thin'));
      } else if (variant === 'screen') {
        s.push(g.r(0.04, 0.10, 0.92, 0.80, 'fill'));
        s.push(g.r(0.14, 0.26, 0.52, 0.48, 'fill2'));
        s.push(g.dot(0.34, 0.50, R * 0.20, R * 0.26, 'thin'));
        s.push(g.r(0.66, 0.36, 0.22, 0.28, 'fill2'));
      } else {
        s.push(g.r(0.06, 0.12, 0.88, 0.76, 'fill'));
        s.push(g.dot(0.46, 0.50, R * 0.30, R * 0.36, 'fill2'));
        s.push(g.dot(0.46, 0.50, R * 0.20, R * 0.24, 'thin'));
        s.push(g.dot(0.46, 0.50, R * 0.06, R * 0.07, 'fill'));
        s.push(g.r(0.80, 0.32, 0.10, 0.36, 'fill2'));
      }
      return s.join('');
    }
  };

  const VIEW_LABEL = { front: 'FRONT VIEW', side: 'SIDE VIEW', top: 'TOP VIEW' };

  function sheet(viewLabel, meta, body) {
    let title = meta.title || '';
    if (title.length > 46) title = title.slice(0, 44) + '…';
    return '<svg viewBox="0 0 680 460" class="dwg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + U.esc(meta.title) + ' — ' + U.esc(viewLabel) + ' demonstration drawing">' +
      '<rect x="0" y="0" width="680" height="460" fill="#0a0d13"/>' +
      '<rect x="8" y="8" width="664" height="444" fill="none" stroke="#2a3142" stroke-width="1.2"/>' + GRID +
      '<rect x="8" y="8" width="664" height="34" fill="#0d1118"/>' +
      '<text x="22" y="30" class="ttl">' + U.esc(viewLabel) + '</text>' +
      '<text x="658" y="29" text-anchor="end" class="lbl">REF ' + U.esc(meta.ref) + ' · REV ' + U.esc(meta.rev) + ' · UNITS mm · SCALE NTS</text>' +
      '<line x1="8" y1="42" x2="672" y2="42" stroke="#2a3142" stroke-width="1"/>' +
      body +
      '<g>' +
        '<rect x="8" y="400" width="664" height="52" fill="#0d1118" stroke="#2a3142" stroke-width="1"/>' +
        '<line x1="8" y1="426" x2="672" y2="426" stroke="#2a3142"/>' +
        '<line x1="442" y1="400" x2="442" y2="452" stroke="#2a3142"/>' +
        '<line x1="566" y1="400" x2="566" y2="452" stroke="#2a3142"/>' +
        '<line x1="616" y1="400" x2="616" y2="452" stroke="#2a3142"/>' +
        '<text x="20" y="418" class="tb-val">' + U.esc(title) + '</text>' +
        '<text x="20" y="442" class="note">DEMONSTRATION DRAWING — NOT FOR MANUFACTURING</text>' +
        '<text x="450" y="412" class="tb-lbl">DRAWING REF</text>' +
        '<text x="450" y="423" class="tb-val">' + U.esc(meta.ref) + '</text>' +
        '<text x="574" y="412" class="tb-lbl">REV</text>' +
        '<text x="574" y="423" class="tb-val">' + U.esc(meta.rev) + '</text>' +
        '<text x="624" y="412" class="tb-lbl">SHEET</text>' +
        '<text x="624" y="423" class="tb-val">1 / 1</text>' +
        '<text x="450" y="438" class="tb-lbl">VIEW</text>' +
        '<text x="450" y="449" class="tb-val">' + U.esc(viewLabel.replace(' VIEW', '')) + '</text>' +
        '<text x="574" y="438" class="tb-lbl">SCALE</text>' +
        '<text x="574" y="449" class="tb-val">NTS</text>' +
        '<text x="624" y="438" class="tb-lbl">UNITS</text>' +
        '<text x="624" y="449" class="tb-val">mm</text>' +
      '</g>' +
      '</svg>';
  }

  function drawingRef(product) {
    return 'DWG-' + String(product.code || product.id || 'PRODUCT').toUpperCase().replace(/[^A-Z0-9]+/g, '-');
  }

  function render(product, view, D) {
    if (!product) return '';
    D = D || computeDims(product, (window.TZ.session && TZ.session.productId === product.id) ? TZ.session.values : {});
    const family = FAM[product.drawing] ? product.drawing : 'auxiliary';
    view = VIEW_LABEL[view] ? view : 'front';
    let rx, ry;
    if (view === 'top') { rx = D.L; ry = D.W; }
    else { rx = view === 'front' ? D.W : D.L; ry = D.H; }
    const area = { x: 86, y: 64, w: 558, h: 288 };
    const g = makeGeo(rx, ry, area);
    const params = Object.assign({}, D.params || {}, { variant: product.drawVariant || 'dryer' });
    let body = FAM[family][view](g, params, D);
    const yb = g.fy + g.fh;
    const dimY = Math.min(yb + 26, 386);
    const fmt = function (v) { return Math.round(v) + ' mm'; };
    body += dimH(g.fx, g.fx + g.fw, dimY, fmt(rx));
    body += dimV(Math.max(g.fx - 26, 34), g.fy, yb, fmt(ry));
    return sheet(VIEW_LABEL[view], {
      ref: drawingRef(product),
      rev: product.rev || 'A',
      title: product.name
    }, body);
  }

  function renderAll(product, D) {
    return '<div class="dwg-grid">' +
      ['front', 'side', 'top'].map(function (v) {
        return '<figure class="dwg-fig">' + render(product, v, D) + '</figure>';
      }).join('') + '</div>';
  }

  TZ.draw = {
    computeDims: computeDims,
    baseDims: baseDims,
    render: render,
    renderAll: renderAll,
    ref: drawingRef,
    viewLabel: VIEW_LABEL
  };
})();
