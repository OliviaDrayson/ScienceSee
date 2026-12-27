// Colour engine for the figure viewer. No page code here, so it can be tested on its own.
// Exposed as window.CVD in the page and module.exports in Node.
(function (root) {
'use strict';

// Machado, Oliveira & Fernandes (2009) simulation matrices for linear RGB, severity 0 to 100% in steps of 10.
const MACHADO = {"p":[[1.0,0.0,-0.0,0.0,1.0,0.0,-0.0,-0.0,1.0],[0.856167,0.182038,-0.038205,0.029342,0.955115,0.015544,-0.00288,-0.001563,1.004443],[0.734766,0.334872,-0.069637,0.05184,0.919198,0.028963,-0.004928,-0.004209,1.009137],[0.630323,0.465641,-0.095964,0.069181,0.890046,0.040773,-0.006308,-0.007724,1.014032],[0.539009,0.579343,-0.118352,0.082546,0.866121,0.051332,-0.007136,-0.011959,1.019095],[0.458064,0.679578,-0.137642,0.092785,0.846313,0.060902,-0.007494,-0.016807,1.024301],[0.38545,0.769005,-0.154455,0.100526,0.829802,0.069673,-0.007442,-0.02219,1.029632],[0.319627,0.849633,-0.169261,0.106241,0.815969,0.07779,-0.007025,-0.028051,1.035076],[0.259411,0.923008,-0.18242,0.110296,0.80434,0.085364,-0.006276,-0.034346,1.040622],[0.203876,0.990338,-0.194214,0.112975,0.794542,0.092483,-0.005222,-0.041043,1.046265],[0.152286,1.052583,-0.204868,0.114503,0.786281,0.099216,-0.003882,-0.048116,1.051998]],"d":[[1.0,0.0,-0.0,0.0,1.0,0.0,-0.0,-0.0,1.0],[0.866435,0.177704,-0.044139,0.049567,0.939063,0.01137,-0.003453,0.007233,0.99622],[0.760729,0.319078,-0.079807,0.090568,0.889315,0.020117,-0.006027,0.013325,0.992702],[0.675425,0.43385,-0.109275,0.125303,0.847755,0.026942,-0.00795,0.018572,0.989378],[0.605511,0.52856,-0.134071,0.155318,0.812366,0.032316,-0.009376,0.023176,0.9862],[0.547494,0.607765,-0.155259,0.181692,0.781742,0.036566,-0.01041,0.027275,0.983136],[0.498864,0.674741,-0.173604,0.205199,0.754872,0.039929,-0.011131,0.030969,0.980162],[0.457771,0.731899,-0.18967,0.226409,0.731012,0.042579,-0.011595,0.034333,0.977261],[0.422823,0.781057,-0.203881,0.245752,0.709602,0.044646,-0.011843,0.037423,0.974421],[0.392952,0.82361,-0.216562,0.263559,0.69021,0.046232,-0.01191,0.040281,0.97163],[0.367322,0.860646,-0.227968,0.280085,0.672501,0.047413,-0.01182,0.04294,0.968881]],"t":[[1.0,0.0,-0.0,0.0,1.0,0.0,-0.0,-0.0,1.0],[0.92667,0.092514,-0.019184,0.021191,0.964503,0.014306,0.008437,0.054813,0.93675],[0.89572,0.13333,-0.02905,0.029997,0.9454,0.024603,0.013027,0.104707,0.882266],[0.905871,0.127791,-0.033662,0.026856,0.941251,0.031893,0.01341,0.148296,0.838294],[0.948035,0.08949,-0.037526,0.014364,0.946792,0.038844,0.010853,0.193991,0.795156],[1.017277,0.027029,-0.044306,-0.006113,0.958479,0.047634,0.006379,0.248708,0.744913],[1.104996,-0.046633,-0.058363,-0.032137,0.971635,0.060503,0.001336,0.317922,0.680742],[1.193214,-0.109812,-0.083402,-0.058496,0.97941,0.079086,-0.002346,0.403492,0.598854],[1.257728,-0.139648,-0.118081,-0.078003,0.975409,0.102594,-0.003316,0.501214,0.502102],[1.278864,-0.125333,-0.153531,-0.084748,0.957674,0.127074,-0.000989,0.601151,0.399838],[1.255528,-0.076749,-0.178779,-0.078411,0.930809,0.147602,0.004733,0.691367,0.3039]]};

const MAPS = {
  jet: '000080 0000a4 0000c8 0000ed 0000ff 0020ff 0040ff 0060ff 0080ff 00a0ff 00c0ff 00e0fb 16ffe1 30ffc7 49ffad 63ff94 7dff7a 97ff60 b1ff46 caff2c e4ff13 feed00 ffd000 ffb200 ff9400 ff7700 ff5900 ff3b00 ff1e00 e80000 c40000 9f0000 800000',
  turbo: '30123b 4040a2 466be3 4294ff 28bceb 18ddc2 32f298 6dfe62 a4fc3c cdec34 eecf3a fdac34 fb7e21 eb500e d02f05 a91601 7a0403',
  viridis: '440154 48186a 472d7b 424086 3b528b 33638d 2c728e 26828e 21918c 1fa088 28ae80 3fbc73 5ec962 84d44b addc30 d8e219 fde725',
  cividis: '00224e 002e6a 1a386f 32436d 434e6c 535a6d 61656f 6f7073 7d7c78 8c8878 9b9476 aba072 bcae6c cdbb63 dec958 f0d846 fee838',
  batlow: '011959 0d315d 114360 175262 226061 356a59 4d734d 677b3e 828231 a18a2b c09036 dd954d f29d6d fca993 fdb4b6 fcc0d8 faccfa',
  // Smoothed rainbows, one for each type, found by numerical search. Each stays near jet while evening out its steps.
  // CIEDE2000 between values 9% apart, as the type sees it: at least 7 (jet: 3 for weak green), at most 26 (jet: 40, at
  // the blue-green edge).
  rainbow_d: '000074 0e01ba 272eed 5760f5 5e93db 5abadd 68dad2 51f6cf 8bffbd b8fe87 e4e956 fbc301 fd9800 f96505 e7270f bb0104 8a0003',
  rainbow_p: '000072 2a01b1 432ee2 4763fc 5c95e4 62bcda 62dbd6 5af3d4 8affa6 b1ff66 dce714 f9c300 ff9a08 ff6a1c ef3310 be0504 7f0001',
  rainbow_t: '000073 1900b9 3129ef 405eff 4191f1 34bae7 2fdbdd 49f6c3 abfa7d d1f639 dce916 f8c915 ffa125 ff6f1f f32813 bd0205 830002',
  rainbow_all: '02006f 240bb1 3f35e5 5869f7 659ada 6bbed9 67ded6 88f3d5 c2f8c0 dcf595 e0e839 f3c201 f69900 f26b04 de3c0e b81011 840006',
  // Crameri's roma, reversed: runs blue to red like a rainbow, but stays readable without red-green or blue-yellow vision.
  roma: '033198 194fa5 226ab1 2b84bc 399dc7 53b8d1 79d2d7 a2e5d4 c1eac2 d1e19e cfc86f c3a848 b58b31 a97023 9c5717 8e3a0b 7e1700',
  PuOr: '7f3b08 a04d07 be630a db7d12 ef9e3c fdbd6e fed7a2 fbe9cf f6f6f7 e3e4ef cecde4 b6b0d4 988dbe 7967a6 5d3790 44176f 2d004b',
  RdBu_r: '053061 175290 2a71b2 3f8ec0 6bacd1 9bc9e0 c2ddec e0ecf3 f7f6f6 fbe5d8 fbccb4 f5aa89 e48066 d05548 ba2832 930e26 67001f'
};
for (const k in MAPS) MAPS[k] = MAPS[k].split(' ').map(hexToRgb);

const PALETTES = {
  'Okabe–Ito': '000000 E69F00 56B4E9 009E73 F0E442 0072B2 D55E00 CC79A7',
  'Tol bright': '4477AA EE6677 228833 CCBB44 66CCEE AA3377 BBBBBB',
  'Tol high contrast': '004488 DDAA33 BB5566 000000',
  'Tol vibrant': 'EE7733 0077BB 33BBEE EE3377 CC3311 009988 BBBBBB',
  'Tol muted': 'CC6677 332288 DDCC77 117733 88CCEE 882255 44AA99 999933 AA4499 DDDDDD'
};
for (const k in PALETTES) PALETTES[k] = PALETTES[k].split(' ').map(h => '#' + h);

/* ---------- basic colour maths ---------- */
function hexToRgb(h) {
  h = h.replace('#', '');
  if (h.length === 3) h = h.replace(/./g, '$&$&');
  return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
}
const clamp = v => v < 0 ? 0 : v > 255 ? 255 : v;
const rgbToHex = c => '#' + c.map(v => Math.round(clamp(v)).toString(16).padStart(2, '0')).join('');
const toLin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const toSrgb = v => 255 * (v <= 0 ? 0 : v >= 1 ? 1 : v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

function rgbToLab(c) {
  const [r, g, b] = c.map(toLin);
  const f = t => t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116;
  const x = f((0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047);
  const y = f(0.2126729 * r + 0.7151522 * g + 0.0721750 * b);
  const z = f((0.0193339 * r + 0.1191920 * g + 0.9503041 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
function labToRgb([L, a, b]) {
  const y = (L + 16) / 116, x = y + a / 500, z = y - b / 200;
  const g = t => t ** 3 > 216 / 24389 ? t ** 3 : (116 * t - 16) / (24389 / 27);
  const X = g(x) * 0.95047, Y = g(y), Z = g(z) * 1.08883;
  return [3.2404542 * X - 1.5371385 * Y - 0.4985314 * Z,
    -0.9692660 * X + 1.8760108 * Y + 0.0415560 * Z,
    0.0556434 * X - 0.2040259 * Y + 1.0572252 * Z].map(toSrgb);
}
function deltaE(p, q) { // CIEDE2000 on Lab triples
  const rad = Math.PI / 180, [L1, a1, b1] = p, [L2, a2, b2] = q;
  const Cm = (Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2;
  const G = 0.5 * (1 - Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)));
  const A1 = a1 * (1 + G), A2 = a2 * (1 + G), C1 = Math.hypot(A1, b1), C2 = Math.hypot(A2, b2);
  const hue = (a, b) => a || b ? (Math.atan2(b, a) / rad + 360) % 360 : 0;
  const h1 = hue(A1, b1), h2 = hue(A2, b2);
  let dh = 0, hm = h1 + h2;
  if (C1 * C2) {
    dh = h2 - h1; if (dh > 180) dh -= 360; else if (dh < -180) dh += 360;
    hm = Math.abs(h1 - h2) <= 180 ? hm / 2 : hm < 360 ? hm / 2 + 180 : hm / 2 - 180;
  }
  const dH = 2 * Math.sqrt(C1 * C2) * Math.sin(dh / 2 * rad), Lm = (L1 + L2) / 2, C = (C1 + C2) / 2;
  const T = 1 - 0.17 * Math.cos((hm - 30) * rad) + 0.24 * Math.cos(2 * hm * rad)
    + 0.32 * Math.cos((3 * hm + 6) * rad) - 0.2 * Math.cos((4 * hm - 63) * rad);
  const sl = 1 + 0.015 * (Lm - 50) ** 2 / Math.sqrt(20 + (Lm - 50) ** 2), sc = 1 + 0.045 * C, sh = 1 + 0.015 * C * T;
  const rt = -Math.sin(60 * Math.exp(-(((hm - 275) / 25) ** 2)) * rad) * 2 * Math.sqrt(C ** 7 / (C ** 7 + 25 ** 7));
  const l = (L2 - L1) / sl, c = (C2 - C1) / sc, h = dH / sh;
  return Math.sqrt(l * l + c * c + h * h + rt * c * h);
}

/* ---------- simulation ---------- */
// kind: 'd' deuteranomaly, 'p' protanomaly, 't' tritanomaly, 'm' monochromacy. severity: 0..100
// Machado's matrices suit red-green types but are known to be poor for blue-yellow, so 't' uses
// Brettel, Viénot & Mollon (1997): two half-planes, blended with the original for partial severity.
const TRITAN = {
  a: [1.013542, 0.142682, -0.156224, -0.011805, 0.875612, 0.136194, 0.077073, 0.812081, 0.110847],
  b: [0.93337, 0.19999, -0.13336, 0.058087, 0.825652, 0.116261, -0.379228, 1.13825, 0.240978],
  n: [0.039601, -0.028307, -0.011294]
};
function simulator(kind, severity) {
  if (kind === 't') return c => {
    const p = c.map(toLin), s = severity / 100, side = TRITAN.n[0] * p[0] + TRITAN.n[1] * p[1] + TRITAN.n[2] * p[2];
    const T = side < 0 ? TRITAN.b : TRITAN.a;
    return [0, 1, 2].map(i => toSrgb(s * (T[i * 3] * p[0] + T[i * 3 + 1] * p[1] + T[i * 3 + 2] * p[2]) + (1 - s) * p[i]));
  };
  let M;
  if (kind === 'm') {
    const s = severity / 100, w = [0.2126, 0.7152, 0.0722];
    M = [0, 1, 2].flatMap(i => w.map((v, j) => s * v + (1 - s) * (i === j ? 1 : 0)));
  } else {
    const lo = Math.min(9, Math.floor(severity / 10)), f = severity / 10 - lo;
    M = MACHADO[kind][lo].map((v, i) => v * (1 - f) + MACHADO[kind][lo + 1][i] * f);
  }
  return c => {
    const r = toLin(c[0]), g = toLin(c[1]), b = toLin(c[2]);
    return [0, 3, 6].map(i => toSrgb(M[i] * r + M[i + 1] * g + M[i + 2] * b));
  };
}
// A "vision" is the list of simulators a colour set has to survive.
function vision(kind, severity) {
  return kind === 'all' ? ['d', 'p', 't'].map(k => simulator(k, 100)) : [simulator(kind, severity)];
}
// Smallest difference between two colours across those simulations.
const seenDiff = (a, b, sims) => Math.min(...sims.map(s => deltaE(rgbToLab(s(a)), rgbToLab(s(b)))));

/* ---------- finding the colours a figure uses ---------- */
const sat = c => Math.max(...c) - Math.min(...c);
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// Fit pixel p as a tint or shade of base colour B: p = a*B + g*white. Returns [a, g, residual].
function tint(p, B) {
  const mp = (p[0] + p[1] + p[2]) / 3, mB = (B[0] + B[1] + B[2]) / 3;
  let sb = 0, bb = 0;
  for (let i = 0; i < 3; i++) { sb += (p[i] - mp) * (B[i] - mB); bb += (B[i] - mB) ** 2; }
  let a = bb ? sb / bb : 0;
  a = a < 0 ? 0 : a > 1.6 ? 1.6 : a;
  let g = mp - a * mB;
  if (g < 0) { // darker than black allows: refit through the origin
    g = 0; const n = B[0] ** 2 + B[1] ** 2 + B[2] ** 2;
    a = Math.max(0, Math.min(1.6, (p[0] * B[0] + p[1] * B[1] + p[2] * B[2]) / n));
  }
  return [a, g, Math.hypot(p[0] - a * B[0] - g, p[1] - a * B[1] - g, p[2] - a * B[2] - g)];
}

function analyse(data) { // RGBA bytes of a reduced copy of the figure
  const bins = new Map(); let n = 0, dark = 0, light = 0, chroma = 0;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2], m = Math.max(r, g, b), s = m - Math.min(r, g, b);
    n++; if (m < 60) dark++; if (m > 235 && s < 16) light++; if (s > 40) chroma++;
    const k = (r >> 3) << 10 | (g >> 3) << 5 | b >> 3;
    let e = bins.get(k); if (!e) bins.set(k, e = [0, 0, 0, 0]);
    e[0]++; e[1] += r; e[2] += g; e[3] += b;
  }
  const all = [...bins.values()].map(e => ({ n: e[0], c: [e[1] / e[0], e[2] / e[0], e[3] / e[0]] })).sort((a, b) => b.n - a.n);
  const col = all.filter(e => sat(e.c) > 40);
  // Flat colours are tall, narrow peaks. Blurred edges between colours are not.
  const peaks = [];
  for (const e of col) {
    if (e.n < Math.max(6, n * 0.00015) || peaks.length >= 10) break;
    if (peaks.some(p => dist(p.c, e.c) < 30)) continue;
    const near = col.reduce((t, q) => t + (dist(q.c, e.c) < 12 ? q.n : 0), 0);
    // a fainter tint of a colour already found is that colour's soft edge unless it covers real area
    const edge = peaks.some(p => { const t = tint(e.c, p.c); return t[2] < 14 && e.n < p.n * 0.25; });
    const mix = peaks.length > 1 && e.n < peaks[0].n * 0.06 && peaks.some((p, i) => peaks.some((q, j) => {
      if (j <= i) return false;
      const d = dist(p.c, q.c), t = dist(p.c, e.c) + dist(e.c, q.c); return t < d * 1.03;
    }));
    if (!edge && !mix) peaks.push({ c: e.c.map(Math.round), n: near, share: near / n });
  }
  const covered = col.reduce((t, e) => t + (peaks.some(p => dist(p.c, e.c) < 24 || tint(e.c, p.c)[2] < 12) ? e.n : 0), 0);
  const tot = col.reduce((t, e) => t + e.n, 0) || 1;
  const exact = col.reduce((t, e) => t + (peaks.some(p => dist(p.c, e.c) < 14) ? e.n : 0), 0);
  let rainbow = 0, scale = 'jet';
  for (const name of ['jet', 'turbo']) {
    let hit = 0; const used = new Set();
    for (const e of col) { const [t, d] = nearest(MAPS[name], e.c); if (d < 26) { hit += e.n; if (e.n > tot * 0.0005) used.add(Math.floor(t * 15.99)); } }
    if (used.size >= 9) { if (hit / tot > rainbow) { rainbow = hit / tot; scale = name; } }
  }
  return { peaks, dark: dark / n, light: light / n, chroma: chroma / n, flat: exact / tot, covered: covered / tot, rainbow, scale };
}

// The colours that make up most of a picture, for reporting on photos and heatmaps.
function mainColours(data, max = 8) {
  const bins = new Map(); let n = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]) < 40) continue;
    const k = (data[i] >> 4) << 8 | (data[i + 1] >> 4) << 4 | data[i + 2] >> 4;
    let e = bins.get(k); if (!e) bins.set(k, e = [0, 0, 0, 0]);
    e[0]++; e[1] += data[i]; e[2] += data[i + 1]; e[3] += data[i + 2]; n++;
  }
  const out = [];
  for (const e of [...bins.values()].sort((a, b) => b[0] - a[0])) {
    if (out.length >= max || e[0] < n * 0.002) break;
    const c = [e[1] / e[0], e[2] / e[0], e[3] / e[0]].map(Math.round);
    if (out.every(o => dist(o, c) > 60)) out.push(c);
  }
  return out;
}

// Position (0..1) on a colour map closest to c, and how far away it is.
function nearest(map, c) {
  let best = 0, bd = 1e9;
  for (let i = 0; i < map.length - 1; i++) {
    const a = map[i], b = map[i + 1], v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    let t = ((c[0] - a[0]) * v[0] + (c[1] - a[1]) * v[1] + (c[2] - a[2]) * v[2]) / (v[0] ** 2 + v[1] ** 2 + v[2] ** 2 || 1);
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const d = Math.hypot(c[0] - a[0] - t * v[0], c[1] - a[1] - t * v[1], c[2] - a[2] - t * v[2]);
    if (d < bd) { bd = d; best = (i + t) / (map.length - 1); }
  }
  return [best, bd];
}
function sample(map, t) {
  const x = Math.max(0, Math.min(1, t)) * (map.length - 1), i = Math.min(map.length - 2, Math.floor(x)), f = x - i;
  return map[i].map((v, k) => v * (1 - f) + map[i + 1][k] * f);
}

function suggest(a) {
  if (a.chroma < 0.0005) return 'none';
  if (a.dark > 0.45 && a.light < 0.2) return 'fluor';
  if (a.rainbow > 0.72 && a.flat < 0.75) return 'rainbow';
  if (a.peaks.length && a.flat > 0.45) return 'swap';
  return 'shift';
}

/* ---------- adapting: every method returns a function colour -> colour ---------- */
const POOL = (() => {
  const p = [...new Set(Object.values(PALETTES).flat())].map(hexToRgb).filter(c => sat(c) > 40);
  for (const L of [28, 42, 56, 70, 83]) for (let h = 0; h < 360; h += 30) {
    const c = labToRgb([L, 52 * Math.cos(h * Math.PI / 180), 52 * Math.sin(h * Math.PI / 180)]);
    if (Math.abs(rgbToLab(c)[0] - L) < 4) p.push(c);
  }
  return p;
})();

// Replace as few base colours as possible until every pair is distinct for this vision.
// pool: limit the replacements to these colours (a named palette). Left out, the search is free and may keep originals.
// rules: for a whole paper. rules.target(i, j) is how far apart peaks i and j must be, rules.fixed(i) keeps peak i as it is,
// rules.kin(i, j) says whether one may be a tint of the other, and rules.weight(i) is how costly peak i is to change.
// prefer: maps a base colour to the colour it should become if it can, such as the new colour of the stain it names.
function swapPlan(peaks, sims, pool = null, target = 20, prefer = null, rules = null) {
  const bases = [], items = [];
  for (const [i, p] of peaks.entries()) {
    let b = bases.findIndex((q, k) => tint(p.c, q)[2] < 12 && (!rules || items.every((it, j) => it.b !== k || rules.kin(i, j))));
    if (b < 0) { bases.push(p.c); b = bases.length - 1; }
    items.push({ b, t: tint(p.c, bases[b]), c: p.c });
  }
  const labs = c => [rgbToLab(c), ...sims.map(s => rgbToLab(s(c)))];
  const held = bases.map((_, b) => !!rules && items.every((it, i) => it.b !== b || rules.fixed(i)));
  const made = (it, B) => it.t[0] === 1 ? B : B.map(v => clamp(it.t[0] * v + it.t[1]));
  const paper = labs([255, 255, 255]), ink = labs([0, 0, 0]);
  const want = bases.map(b => prefer ? prefer(b) : b), orig = want.map(b => rgbToLab(b));
  const gap = (x, y) => { let m = 1e9; for (let i = 0; i < x.length; i++) m = Math.min(m, deltaE(x[i], y[i])); return m; };
  // Thin text and outlines need more contrast with paper than filled bars.
  const free = prefer ? POOL.filter(c => rgbToLab(c)[0] < 66) : POOL, choices = i => held[i] ? [want[i]] : pool && !prefer ? pool : [want[i], ...(pool || free)];
  const dear = bases.map((_, b) => rules ? Math.max(...items.map((it, i) => it.b === b ? rules.weight(i) : 0)) : 1);
  // Only pairs whose colour moved since the last call are measured again.
  const now = items.map(() => null), L = [], near = items.map(() => []), page = [], known = items.map(() => new Map());
  const cost = set => {
    const moved = items.map((it, i) => now[i] !== set[it.b]); let bad = 0;
    items.forEach((it, i) => {
      if (!moved[i]) return; const B = now[i] = set[it.b];
      if (!known[i].has(B)) { const l = labs(made(it, B)); known[i].set(B, [l, Math.max(0, 16 - gap(l, paper)) ** 2 + Math.max(0, 14 - gap(l, ink)) ** 2]); }
      [L[i], page[i]] = known[i].get(B);
    });
    for (let i = 0; i < L.length; i++) {
      for (let j = i + 1; j < L.length; j++) { if (moved[i] || moved[j]) near[i][j] = Math.max(0, (rules ? rules.target(i, j) : target) - gap(L[i], L[j])) ** 2; bad += near[i][j]; }
      if (items[i].t[0] > 0.8) bad += page[i];
    }
    set.forEach((c, i) => { if (c !== want[i]) bad += (9 + (prefer ? 1 : 0.12) * deltaE(rgbToLab(c), orig[i])) * dear[i]; });
    return bad;
  };
  let best = null, bc = Infinity;
  const starts = pool && !prefer ? [] : [want.slice()], from = pool || free;
  for (let s = 0; s < 3; s++) starts.push(bases.map((b, i) => held[i] ? want[i] : from[(i * 3 + s * 5) % Math.min(12, from.length)]));
  for (const set of starts) {
    let c = cost(set);
    for (let pass = 0; pass < 6; pass++) {
      const before = c;
      for (let i = 0; i < set.length; i++) for (const cand of choices(i)) {
        const old = set[i]; if (cand === old) continue;
        set[i] = cand; const k = cost(set); if (k < c - 1e-9) c = k; else set[i] = old;
      }
      if (before - c < 1e-6) break;
    }
    if (c < bc) { bc = c; best = set.slice(); }
  }
  return { from: bases, to: best, of: items.map(it => it.b) }; // of: which base each peak belongs to
}

function swapper(plan) {
  const { from, to } = plan;
  if (from.every((b, i) => b === to[i])) return c => c;
  return p => {
    let W = 0, best = 1e9; const o = [0, 0, 0];
    for (let i = 0; i < from.length; i++) {
      const [a, g, r] = tint(p, from[i]), w = 1 / (r * r + 4) ** 2, B = to[i];
      best = Math.min(best, r); W += w;
      for (let k = 0; k < 3; k++) o[k] += w * (a * B[k] + g);
    }
    // Colours the plan does not know about (a photo on the same page, say) stay as they were.
    const keep = best < 30 ? 0 : best > 60 ? 1 : (best - 30) / 30;
    return o.map((v, k) => clamp((1 - keep) * v / W + keep * p[k]));
  };
}

// Move the difference the reader cannot see onto the axis they can, leaving greys alone.
function shifter(kind, severity) {
  const s = kind === 'all' ? 1 : severity / 100;
  return c => {
    let [L, a, b] = rgbToLab(c);
    if (kind === 't') { a += 0.6 * s * b; L -= 0.12 * s * b; }
    else if (kind === 'm') L += s * (0.22 * a - 0.12 * b);
    else { b -= 0.75 * s * a; L -= 0.14 * s * a; }
    return labToRgb([Math.max(0, Math.min(100, L)), a, b]);
  };
}
// source is the one scale the whole figure uses. Choosing it per pixel could move noisy pixels to a wrong value.
function rainbowTo(target, source = 'jet') {
  return c => {
    const s = sat(c), k = Math.max(0, Math.min(1, (s - 30) / 50)); if (!k) return c;
    const o = sample(MAPS[target], nearest(MAPS[source], c)[0]);
    return c.map((v, i) => v * (1 - k) + o[i] * k);
  };
}
// Stay as close to the original rainbow as the reader allows. With no colour vision only lightness is left,
// so that reader needs cividis, which only ever gets lighter.
const scaleFor = kind => kind === 'm' ? 'cividis' : 'rainbow_' + kind;
// Red channel is shown as magenta by copying it into blue.
const magentaGreen = c => [c[0], c[1], Math.max(c[0], c[2])];

/* ---------- microscopy panels ---------- */
// New colours for red, green, blue and cyan signal, found by numerical search so that single stains and their
// overlaps stay apart for the type and for typical vision. Cyan has its own colour, so it no longer equals green + blue.
const STAINS = {d: [[0.8, 0.36, 0.32], [1, 0.95, 0], [0.17, 0.38, 1], [0.61, 1, 1]], p: [[0.97, 0.36, 0.29], [0.79, 1, 0], [0.78, 0.14, 1], [0, 1, 1]], t: [[1, 0, 0], [1, 1, 0.16], [0.6, 0.25, 0.96], [0, 1, 1]], all: [[0.87, 0.35, 0.33], [1, 0.95, 0], [0.01, 0.31, 1], [0.39, 1, 1]], m: [[1, 1, 1], [1, 1, 1], [1, 1, 1], [1, 1, 1]]};
// The same for figures with a magenta stain and no red one. On screen magenta is red plus blue, so without its own colour
// (the fifth) it would share the new blue and blend into a blue stain such as DAPI.
const WITH_MAGENTA = { d: [[1, .8, .9], [1, .95, 0], [.17, .38, 1], [.61, 1, 1], [1, .8, .9]], p: [[1, .8, .9], [.79, 1, 0], [.01, .31, 1], [0, 1, 1], [1, .8, .9]], t: [[1, 0, .75], [1, 1, .16], [.2, .5, 1], [0, 1, 1], [1, 0, .75]], all: [[1, .8, .8], [.6, 1, 0], [.17, .38, 1], [.39, 1, 1], [1, .8, .8]], m: Array(5).fill([1, 1, 1]) };
const stainSet = (kind, magenta) => magenta ? WITH_MAGENTA[kind] : STAINS[kind];
// How much red, green, blue, cyan and magenta signal a pixel holds, above its grey part w.
function signals(c, magenta) {
  const w = Math.min(...c), cy = Math.min(c[1], c[2]) - w, mg = magenta ? Math.min(c[0], c[2]) - w : 0;
  return [w, [c[0] - w - mg, c[1] - w - cy, c[2] - w - cy - mg, cy, mg]];
}
// Split a pixel into its signals, then add up the new colours. Brightness of each signal is kept.
function restain(kind, S = STAINS[kind]) {
  return c => {
    if (kind === 'm') { const v = Math.max(...c); return [v, v, v]; }
    const [w, a] = signals(c, S.length > 4);
    return [0, 1, 2].map(q => clamp(S.reduce((t, s, i) => t + a[i] * s[q], w)));
  };
}

// Dark rectangles in a figure, such as fluorescence images on a white page.
function findPanels(img) {
  const { width: w, height: h, data } = img, seen = new Uint8Array(w * h), stack = new Int32Array(w * h), out = [];
  for (let i = 0; i < w * h; i++) if (data[i * 4] > 200 && data[i * 4 + 1] > 200 && data[i * 4 + 2] > 200) seen[i] = 1;
  for (let s = 0; s < w * h; s++) {
    if (seen[s]) continue;
    let top = 0, n = 0, dark = 0, x0 = w, x1 = 0, y0 = h, y1 = 0; stack[top++] = s; seen[s] = 1;
    while (top) {
      const i = stack[--top], x = i % w, y = (i - x) / w; n++;
      if (Math.max(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]) < 90) dark++;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (x && !seen[i - 1]) { seen[i - 1] = 1; stack[top++] = i - 1; } if (x < w - 1 && !seen[i + 1]) { seen[i + 1] = 1; stack[top++] = i + 1; }
      if (y && !seen[i - w]) { seen[i - w] = 1; stack[top++] = i - w; } if (y < h - 1 && !seen[i + w]) { seen[i + w] = 1; stack[top++] = i + w; }
    }
    const W = x1 - x0 + 1, H = y1 - y0 + 1;
    if (W > 30 && H > 30 && W * H > w * h * 0.003 && n > W * H * 0.85 && dark > n * 0.5) out.push({ x: x0, y: y0, w: W, h: H });
  }
  for (const p of out) { // one stain or several?
    const d = [0, 0, 0]; let all = 0, off = 0; const px = [];
    const e = 3 + Math.round(p.w * 0.01); // the outer rows blend with the page
    for (let y = p.y + e; y < p.y + p.h - e; y += 2) for (let x = p.x + e; x < p.x + p.w - e; x += 2) { const i = (y * w + x) * 4, c = [data[i], data[i + 1], data[i + 2]]; if (Math.max(...c) > 30) { px.push(c); c.forEach((v, k) => { d[k] += v; }); } }
    const m = Math.max(...d) || 1, u = d.map(v => v / m), uu = u[0] ** 2 + u[1] ** 2 + u[2] ** 2;
    for (const c of px) { const a = (c[0] * u[0] + c[1] * u[1] + c[2] * u[2]) / uu; off += Math.hypot(c[0] - a * u[0], c[1] - a * u[1], c[2] - a * u[2]); all += Math.hypot(...c); }
    p.hue = u; p.single = px.length > 0 && off < all * 0.15; p.stained = Math.max(...u) - Math.min(...u) > 0.35;
  }
  return out;
}

// A merge shows green + blue exactly like cyan, so colour alone cannot separate them. If the same row or column also
// holds the single stains, work out how they add up to the merge. Returns null unless the sum really matches it.
function matchMerge(img, m, panels) {
  const { width: w, data } = img, at = (x, y) => (y * w + x) * 4;
  const same = p => p.single && p.stained && Math.abs(p.w - m.w) < 5 && Math.abs(p.h - m.h) < 5;
  for (const line of [p => Math.abs(p.y - m.y) < 5, p => Math.abs(p.x - m.x) < 5]) {
    const set = panels.filter(p => same(p) && line(p));
    if (set.length < 2 || set.length > 5) continue;
    if (set.some((p, i) => set.some((q, j) => j > i && dist(p.hue, q.hue) < 0.4))) continue; // two panels of one stain
    const pad = 4, X0 = pad, Y0 = pad, X1 = m.w - pad - 4, Y1 = m.h - pad - 4, st = Math.max(1, Math.round(Math.sqrt((X1 - X0) * (Y1 - Y0) / 12000)));
    const pts = []; for (let y = Y0; y < Y1; y += st) for (let x = X0; x < X1; x += st) pts.push([x, y]);
    const val = (p, x, y) => { const i = at(p.x + x, p.y + y); return Math.max(data[i], data[i + 1], data[i + 2]); };
    const parts = set.map(p => { // best alignment, within 3 pixels
      let best = [-1, 0, 0];
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        let sa = 0, sb = 0, aa = 0, bb = 0, ab = 0; const n = pts.length;
        for (const [x, y] of pts) { const a = val(p, x + dx, y + dy), i = at(m.x + x, m.y + y), b = data[i] * p.hue[0] + data[i + 1] * p.hue[1] + data[i + 2] * p.hue[2]; sa += a; sb += b; aa += a * a; bb += b * b; ab += a * b; }
        const r = (n * ab - sa * sb) / Math.sqrt((n * aa - sa * sa) * (n * bb - sb * sb) || 1); if (r > best[0]) best = [r, dx, dy];
      }
      return { p, r: best[0], dx: best[1], dy: best[2], gain: 1 };
    });
    if (parts.some(q => q.r < 0.45)) continue;
    // least squares for one gain per stain, then check how much of the merge the sum explains
    const K = parts.length, A = parts.map(() => new Float64Array(K + 1)); let tot = 0, mean = [0, 0, 0];
    const rows = pts.map(([x, y]) => { const i = at(m.x + x, m.y + y), c = [data[i], data[i + 1], data[i + 2]]; c.forEach((v, q) => { mean[q] += v / pts.length; }); return [parts.map(k => val(k.p, x + k.dx, y + k.dy)), c]; });
    for (const [v, c] of rows) for (let q = 0; q < 3; q++) for (let i = 0; i < K; i++) { const e = v[i] * parts[i].p.hue[q]; for (let j = 0; j < K; j++) A[i][j] += e * v[j] * parts[j].p.hue[q]; A[i][K] += e * c[q]; }
    for (let i = 0; i < K; i++) for (let j = 0; j < K; j++) if (j !== i) { const f = A[j][i] / A[i][i]; for (let k = i; k <= K; k++) A[j][k] -= f * A[i][k]; }
    parts.forEach((q, i) => { q.gain = A[i][K] / A[i][i]; });
    let res = 0; for (const [v, c] of rows) for (let q = 0; q < 3; q++) { let e = 0; parts.forEach((k, i) => { e += k.gain * v[i] * k.p.hue[q]; }); res += (Math.min(255, e) - c[q]) ** 2; tot += (c[q] - mean[q]) ** 2; }
    const fit = 1 - res / tot;
    if (fit > 0.6 && parts.every(q => q.gain > 0.25 && q.gain < 4)) return { parts, fit };
  }
  return null;
}

// Give each stain present (0 red, 1 green, 2 blue, 3 cyan, 4 magenta) a colour from a named palette, choosing the set that stays
// furthest apart for this vision. Colours are brightened to full strength, because they sit on black.
function stainsFrom(palette, present, sims, kind, magenta) {
  const base = stainSet(kind, magenta);
  const full = c => { const m = Math.max(...c); return c.map(v => v / m); };
  let pool = palette.filter(c => Math.max(...c) > 60).map(full).filter(c => rgbToLab(c.map(v => v * 255))[0] > 40);
  if (pool.length < present.length) pool = [...pool, [1, 1, 1]];
  const S = base.map(c => c.slice()); if (pool.length < present.length) return S;
  const near = pool.map(c => base.map(d => deltaE(rgbToLab(c.map(v => v * 255)), rgbToLab(d.map(v => v * 255)))));
  const look = pool.map(c => [0.8, 0.45].flatMap(v => sims.map(s => rgbToLab(s(c.map(x => x * 255 * v))))));
  const gap = look.map(a => look.map(b => Math.min(...a.map((l, i) => deltaE(l, b[i])))));
  let best = null, top = -1e9;
  const pick = set => {
    if (set.length === present.length) {
      let m = 99, far = 0; set.forEach((a, i) => { far += near[a][present[i]]; for (let j = 0; j < i; j++) m = Math.min(m, gap[a][set[j]]); });
      const score = Math.min(m, 25) * 4 - far / set.length; if (score > top) { top = score; best = set; } return;
    }
    pool.forEach((_, i) => { if (!set.includes(i)) pick([...set, i]); });
  };
  pick([]); best.forEach((p, i) => { S[present[i]] = pool[p]; });
  if (magenta) S[0] = S[4]; // stray red in a magenta stain belongs to it
  return S;
}

// Make one signal stand out: it gets one strong colour and all the others share a quiet, opposite one.
// lead: 0 red, 1 green, 2 blue, 3 cyan, 4 magenta.
function spotlight(kind, lead, magenta = lead === 4) {
  const [hi, lo] = kind === 'm' ? [[1, 1, 1], [0.22, 0.22, 0.22]] : kind === 't' ? [[1, 0.3, 0.2], [0, 0.5, 0.55]] : [[1, 0.85, 0], [0.16, 0.3, 0.75]];
  return c => {
    const [w, a] = signals(c, magenta); if (magenta) { a[4] += a[0]; a[0] = 0; }
    let rest = w; a.forEach((v, i) => { if (i !== lead) rest += v; }); rest = Math.min(255, rest);
    return hi.map((v, q) => clamp(a[lead] * v + rest * lo[q]));
  };
}
const leadOf = hue => { const [r, g, b] = hue; return r > Math.max(g, b) && !(b > 0.6 && g < 0.5) ? 0 : Math.min(g, b) > 0.6 ? 3 : Math.min(r, b) > 0.6 && g < 0.5 ? 4 : g > b ? 1 : 2; };

// Recolour the panels inside dst. fn and mergeFn are restain() or spotlight() functions.
function paintPanels(img, dst, panels, fn, mergeFn = fn) {
  const w = img.width, single = table(fn), mixed = mergeFn === fn ? single : table(mergeFn), src = img.data;
  for (const m of panels) {
    const t = m.single ? single : mixed;
    for (let y = m.y; y < m.y + m.h; y++) apply(src.subarray((y * w + m.x) * 4, (y * w + m.x + m.w) * 4), dst.subarray((y * w + m.x) * 4, (y * w + m.x + m.w) * 4), t);
    if (!m.merge) continue;
    const cols = m.merge.parts.map(q => mergeFn(q.p.hue.map(v => v * 255)).map(v => v / 255 * q.gain));
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      const o = ((m.y + y) * w + m.x + x) * 4; let r = 0, g = 0, b = 0;
      if (Math.min(src[o], src[o + 1], src[o + 2]) > 200) continue; // labels and scale bars drawn on the merge
      m.merge.parts.forEach((q, k) => {
        const X = Math.max(2, Math.min(q.p.w - 3, x + q.dx)), Y = Math.max(2, Math.min(q.p.h - 3, y + q.dy)), i = ((q.p.y + Y) * w + q.p.x + X) * 4, v = Math.max(src[i], src[i + 1], src[i + 2]);
        r += v * cols[k][0]; g += v * cols[k][1]; b += v * cols[k][2];
      });
      dst[o] = r; dst[o + 1] = g; dst[o + 2] = b;
    }
  }
}

/* ---------- applying a colour function to pixels through a 52^3 table ---------- */
const N = 52, STEP = 5;
function table(fn) {
  const t = new Float32Array(N * N * N * 3); let o = 0;
  for (let r = 0; r < N; r++) for (let g = 0; g < N; g++) for (let b = 0; b < N; b++) {
    const c = fn([r * STEP, g * STEP, b * STEP]); t[o++] = c[0]; t[o++] = c[1]; t[o++] = c[2];
  }
  return t;
}
function apply(src, dst, t) {
  const dr = N * N * 3, dg = N * 3; let pk = -1, pr = 0, pg = 0, pb = 0;
  for (let i = 0; i < src.length; i += 4) {
    const r = src[i], g = src[i + 1], b = src[i + 2], k = r << 16 | g << 8 | b;
    if (k !== pk) {
      pk = k;
      const ri = r === 255 ? 50 : r / STEP | 0, gi = g === 255 ? 50 : g / STEP | 0, bi = b === 255 ? 50 : b / STEP | 0;
      const x = r / STEP - ri, y = g / STEP - gi, z = b / STEP - bi, q = ri * dr + gi * dg + bi * 3;
      const w0 = (1 - x) * (1 - y), w1 = (1 - x) * y, w2 = x * (1 - y), w3 = x * y, v = 1 - z;
      const f = j => w0 * (v * t[j] + z * t[j + 3]) + w1 * (v * t[j + dg] + z * t[j + dg + 3])
        + w2 * (v * t[j + dr] + z * t[j + dr + 3]) + w3 * (v * t[j + dr + dg] + z * t[j + dr + dg + 3]);
      pr = f(q); pg = f(q + 1); pb = f(q + 2);
    }
    dst[i] = pr; dst[i + 1] = pg; dst[i + 2] = pb; dst[i + 3] = 255;
  }
}

/* ---------- colour names, for readers who would rather not judge by eye ---------- */
const NAMES = Object.entries({ black: '000000', 'dark grey': '505050', grey: '8c8c8c', 'light grey': 'cfcfcf', white: 'ffffff',
  red: 'e01b1b', 'dark red': '8b0a14', pink: 'f48fb1', magenta: 'd81bb4', purple: '7b2fa0', violet: 'a98be0', navy: '14246e', blue: '1f4fe0',
  'mid blue': '3f7ab5', 'light blue': '7cc4f0', cyan: '10dce8', teal: '118c82', green: '22a040', 'bright green': '20e030', 'dark green': '14582a',
  'light green': '9adf8c', olive: '8a8a20', 'yellow-green': 'a8d820', yellow: 'f7e41c', 'pale yellow': 'f5efa0', gold: 'd8a820', orange: 'f58a14',
  vermilion: 'd9560c', brown: '80471c', tan: 'cfae80', salmon: 'ee7468', maroon: '6e1a3c' }).map(([n, h]) => [n, rgbToLab(hexToRgb(h))]);
const nameOf = c => { const l = rgbToLab(c); let b = '', d = 1e9; for (const [n, q] of NAMES) { const e = deltaE(l, q); if (e < d) { d = e; b = n; } } return b; };

const api = { stainSet, stainsFrom, spotlight, leadOf, tint, restain, findPanels, matchMerge, paintPanels, scaleFor, mainColours, MAPS, PALETTES, hexToRgb, rgbToHex, rgbToLab, labToRgb, deltaE, simulator, vision, seenDiff, analyse, suggest, swapPlan, swapper,
  shifter, rainbowTo, magentaGreen, table, apply, nameOf, sample };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CVD = api;
})(typeof window !== 'undefined' ? window : globalThis);
