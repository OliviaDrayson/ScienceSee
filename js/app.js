{
const $ = id => document.getElementById(id), C = window.CVD, LIMIT = 10, MAXPX = 2400;
const hex = C.rgbToHex, rgb = C.hexToRgb;
const S = { kind: 'd', sev: 100, method: 'auto', pal: 'best', sim: false };
try { Object.assign(S, JSON.parse(localStorage.getItem('sciencesee') || '{}')); } catch {}
const remember = () => { try { localStorage.setItem('sciencesee', JSON.stringify(S)); } catch {} };
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const swatch = c => { const s = el('span', { className: 'sw' }); s.style.background = typeof c === 'string' ? c : hex(c); return s; };

let src = null, adapted = null, info = null, used = 'none', pdf = null, page = 1, name = 'figure', job = 0;

/* ---------- sample figures, drawn here from made-up data ---------- */
function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
function canvas(w, h, bg) { const c = el('canvas', { width: w, height: h }), g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = bg; g.fillRect(0, 0, w, h); return [c, g]; }
const text = (g, s, x, y, size = 26, align = 'left') => { g.fillStyle = '#222'; g.font = size + 'px sans-serif'; g.textAlign = align; g.fillText(s, x, y); };
const SAMPLES = {
  lines: ['Line chart', () => {
    const [c, g] = canvas(1100, 820, '#fff'), names = ['Control', 'Drug A', 'Drug B', 'A + B', 'Vehicle'], cols = ['#1f77b4', '#d62728', '#2ca02c', '#8c564b', '#9467bd'];
    const X = t => 110 + t * 70, Y = v => 700 - v * 600;
    g.strokeStyle = '#ddd'; g.lineWidth = 2;
    for (let i = 0; i <= 5; i++) { g.beginPath(); g.moveTo(110, Y(i / 5)); g.lineTo(810, Y(i / 5)); g.stroke(); text(g, String(i * 20), 96, Y(i / 5) + 9, 24, 'right'); }
    for (let i = 0; i <= 10; i += 2) text(g, String(i * 6), X(i), 738, 24, 'center');
    text(g, 'Time (hours)', 460, 785, 26, 'center'); text(g, 'Viability (%), made-up data', 110, 50, 28);
    const f = [t => .93 - .012 * t, t => .2 + .72 * Math.exp(-t / 3.4), t => .32 + .6 * Math.exp(-t / 4.6), t => .07 + .86 * Math.exp(-t / 2.4), t => .84 - .02 * t];
    f.forEach((q, i) => {
      g.strokeStyle = g.fillStyle = cols[i]; g.lineWidth = 6; g.beginPath();
      for (let t = 0; t <= 10; t += .1) g.lineTo(X(t), Y(q(t))); g.stroke();
      for (let t = 0; t <= 10; t += 2) { g.beginPath(); g.arc(X(t), Y(q(t)), 10, 0, 7); g.fill(); }
      g.fillRect(850, 165 + i * 48, 44, 10); text(g, names[i], 910, 180 + i * 48);
    });
    return c;
  }],
  bars: ['Histogram', () => {
    const [c, g] = canvas(1100, 820, '#fff'), cols = ['#F8766D', '#A3A500', '#00BF7D', '#00B0F6', '#E76BF3'], r = rng(42);
    text(g, 'Five repeats, made-up data', 90, 46, 28);
    cols.forEach((k, i) => {
      const y = 70 + i * 134; g.fillStyle = '#ebebeb'; g.fillRect(90, y, 720, 122);
      g.strokeStyle = '#fff'; g.lineWidth = 2; for (let x = 180; x < 800; x += 90) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 122); g.stroke(); }
      g.fillStyle = k; for (let b = 0; b < 30; b++) { const h = Math.max(0, Math.round(5.4 * Math.exp(-(((b - 9 - i * 3) / 5) ** 2)) + r() * 2 - 1)); g.fillRect(100 + b * 23, y + 118 - h * 18, 23, h * 18); }
      g.fillRect(860, 260 + i * 50, 38, 38); text(g, 'Repeat ' + (i + 1), 912, 288 + i * 50);
    });
    text(g, 'Relative accuracy', 450, 785, 26, 'center'); return c;
  }],
  heat: ['Rainbow heatmap', () => {
    const [c, g] = canvas(1100, 820, '#fff'), im = g.createImageData(760, 660);
    for (let y = 0; y < 660; y++) for (let x = 0; x < 760; x++) {
      const u = x / 760, v = y / 660, z = .95 * Math.exp(-((u - .32) ** 2 + (v - .38) ** 2) / .035) + .62 * Math.exp(-((u - .72) ** 2 + (v - .66) ** 2) / .05) + .1 * Math.sin(7 * u + 4 * v) + .1;
      const k = C.sample(C.MAPS.jet, z), i = (y * 760 + x) * 4; im.data[i] = k[0]; im.data[i + 1] = k[1]; im.data[i + 2] = k[2]; im.data[i + 3] = 255;
    }
    g.putImageData(im, 90, 80);
    for (let y = 0; y < 660; y++) { g.fillStyle = hex(C.sample(C.MAPS.jet, 1 - y / 659)); g.fillRect(900, 80 + y, 50, 1); }
    for (let i = 0; i <= 4; i++) text(g, String(i * 25), 965, 748 - i * 165, 24);
    text(g, 'Expression level, made-up data', 90, 50, 28); return c;
  }],
  cells: ['Red and green cells', () => {
    const [c, g] = canvas(1100, 820, '#000'), r = rng(11); g.globalCompositeOperation = 'lighter';
    const spots = [[190, 190], [500, 150], [850, 200], [330, 440], [680, 430], [950, 530], [150, 660], [500, 690], [790, 700]];
    spots.forEach(([x, y], n) => {
      const R = 120 + r() * 25, sides = 9, pts = Array.from({ length: sides }, (_, i) => { const a = i / sides * 6.283, q = R * (.75 + r() * .45); return [x + Math.cos(a) * q * 1.15, y + Math.sin(a) * q * .9]; });
      const path = () => { g.beginPath(); pts.forEach((p, i) => { const q = pts[(i + 1) % sides], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; i ? g.quadraticCurveTo(p[0], p[1], m[0], m[1]) : g.moveTo((pts[sides - 1][0] + p[0]) / 2, (pts[sides - 1][1] + p[1]) / 2); if (!i) g.quadraticCurveTo(p[0], p[1], m[0], m[1]); }); g.closePath(); };
      g.save(); path(); g.clip();
      g.fillStyle = '#480000'; g.fillRect(x - 260, y - 260, 520, 520);
      const tilt = r() * 3; g.lineWidth = 2.2; g.strokeStyle = '#c0000088'; // red fibres
      for (let i = -14; i <= 14; i++) { const o = i * 13 + r() * 6, dx = Math.cos(tilt) * 220, dy = Math.sin(tilt) * 220, ox = -Math.sin(tilt) * o, oy = Math.cos(tilt) * o, b = 30 * (r() - .5); g.beginPath(); g.moveTo(x + ox - dx, y + oy - dy); g.quadraticCurveTo(x + ox + b, y + oy + b, x + ox + dx, y + oy + dy); g.stroke(); }
      for (let i = 0; i < 70; i++) { const a = r() * 6.283, q = 45 + r() * 75, z = 2 + r() * 4; g.fillStyle = i % 3 ? '#00e000' : '#ff3000'; g.beginPath(); g.arc(x + Math.cos(a) * q, y + Math.sin(a) * q, z, 0, 7); g.fill(); if (i % 5 === 0) { g.fillStyle = '#ff0000'; g.fill(); } }
      g.restore(); path(); g.strokeStyle = '#d00000'; g.lineWidth = 4; g.stroke();
      if (n % 3 !== 1) { g.fillStyle = '#00a800'; g.beginPath(); g.ellipse(x, y, 44, 33, tilt, 0, 7); g.fill(); g.fillStyle = '#005000'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(x + (r() - .5) * 46, y + (r() - .5) * 30, 7, 0, 7); g.fill(); } }
    });
    g.globalCompositeOperation = 'source-over'; g.fillStyle = '#fff'; g.fillRect(930, 780, 130, 8); g.font = '24px sans-serif'; g.fillText('Illustration, not real cells', 30, 794); return c;
  }]
};

/* ---------- loading ---------- */
const hueOf = ([r, g, b]) => Math.atan2(Math.sqrt(3) * (g - b), 2 * r - g - b) * 180 / Math.PI;
const hueGap = (a, b) => { const d = Math.abs(hueOf(a) - hueOf(b)); return Math.min(d, 360 - d); };
// Every flat colour that covers a real area, including pale or minor ones that are not worth changing on their own.
function seenIn(data) {
  const bins = new Map();
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2]; if (Math.max(r, g, b) - Math.min(r, g, b) < 20) continue;
    const k = r << 16 | g << 8 | b; bins.set(k, (bins.get(k) || 0) + 1);
  }
  const min = Math.max(8, data.length / 4 * .00004); return [...bins].filter(e => e[1] >= min).map(([k]) => [k >> 16, k >> 8 & 255, k & 255]);
}
// Everything the page needs to know about the colours in one picture.
function readColours(img) {
  const { width: w, height: h } = img;
  // Read colours by picking whole pixels, because smoothing would invent new ones.
  const st = Math.max(1, Math.round(Math.sqrt(w * h / 350000))), small = [];
  for (let y = 0; y < h; y += st) for (let x = 0; x < w; x += st) { const i = (y * w + x) * 4; small.push(img.data[i], img.data[i + 1], img.data[i + 2], 255); }
  const info = C.analyse(small); info.main = C.mainColours(small);
  info.panels = C.findPanels(img); const area = info.panels.reduce((t, p) => t + p.w * p.h, 0) / (w * h);
  info.light = null; info.stains = stainsIn(info.panels, img);
  for (const p of info.panels) if (!p.single) p.merge = C.matchMerge(img, p, info.panels);
  info.seen = seenIn(small);
  if (area > 0.005 && area < 0.85) { // charts and titles around the panels are judged on their own
    const rest = []; for (let y = 0; y < h; y += st) for (let x = 0; x < w; x += st) if (!info.panels.some(p => x >= p.x - 1 && x <= p.x + p.w && y >= p.y - 1 && y <= p.y + p.h)) { const i = (y * w + x) * 4; rest.push(img.data[i], img.data[i + 1], img.data[i + 2], 255); }
    info.light = C.analyse(rest); info.seen = seenIn(rest);
    // Thin text and outlines have many soft-edge tints. Keep one colour for each hue.
    info.light.peaks = info.light.peaks.filter((p, i, a) => !a.slice(0, i).some(q => C.tint(p.c, q.c)[2] < 34 || hueGap(p.c, q.c) < 28));
  }
  return info;
}
function setSource(c) {
  document.body.classList.remove('empty'); // swaps the upload box for the two pictures
  zoom = 1;
  const k = Math.min(1, MAXPX / Math.max(c.width, c.height)), w = Math.max(1, Math.round(c.width * k)), h = Math.max(1, Math.round(c.height * k));
  const [t, g] = canvas(w, h, '#fff'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, w, h);
  src = g.getImageData(0, 0, w, h);
  info = readColours(src);
  update();
}
let own = false;
// Which signal colours the dark panels contain, as [colour, name].
function stainsIn(panels, src) {
  const kinds = [['red', 0], ['yellow', 60], ['green', 120], ['cyan', 180], ['blue', 240], ['magenta', 300]].map(k => [...k, 0]); let n = 0;
  for (const p of panels) for (let y = p.y; y < p.y + p.h; y += 3) for (let x = p.x; x < p.x + p.w; x += 3) {
    const i = (y * src.width + x) * 4, r = src.data[i], g = src.data[i + 1], b = src.data[i + 2], m = Math.max(r, g, b), d = m - Math.min(r, g, b);
    if (m < 60) continue; n++; if (d < m * .6) continue;
    const h = 60 * (m === r ? ((g - b) / d + 6) % 6 : m === g ? (b - r) / d + 2 : (r - g) / d + 4); kinds[Math.round(h / 60) % 6][2]++;
  }
  const rgbOf = h => [0, 120, 240].map(o => { const q = Math.abs(((h - o + 540) % 360) - 180); return q <= 60 ? 255 : q >= 120 ? 0 : 255 * (120 - q) / 60; });
  return kinds.filter(k => k[2] > n * .02).map(k => rgbOf(k[1]));
}
function openSample(id) {
  job++; own = false; pdf = null; name = id; pagerOn(false); marks(); $('err').textContent = ''; setSource(SAMPLES[id][1]());
}
function marks() { $('ex').value = SAMPLES[name] && !own ? name : ''; }
function pagerOn(on) { paper = null; $('scan').textContent = ''; $('pager').hidden = !on; $('savepdf').hidden = !on; $('savepdf').disabled = false; $('save').textContent = on ? 'Download this page (PNG)' : 'Download adapted'; $('exw').hidden = on; }
const loadScript = u => new Promise((ok, no) => { const s = el('script', { src: u, onload: ok, onerror: () => no(new Error('The PDF reader did not load. Check the connection and try again.')) }); document.head.append(s); });
async function openFile(f) {
  if (!f) return; const me = ++job; let doc = null; $('err').textContent = 'Opening ' + f.name + '…'; go('compare');
  try {
    if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) {
      if (!window.pdfjsLib) {
        const base = 'js/pdfjs/';
        await loadScript(base + 'pdf.min.js'); window.pdfjsLib.GlobalWorkerOptions.workerSrc = base + 'pdf.worker.min.js';
      }
      // isEvalSupported:false closes CVE-2024-4367 in this version of pdf.js.
      doc = await window.pdfjsLib.getDocument({ data: new Uint8Array(await f.arrayBuffer()), isEvalSupported: false }).promise;
      if (me !== job) return; pdf = doc; page = 1; name = f.name.replace(/\.[^.]+$/, ''); own = true; marks(); pagerOn(true); await showPage(); $('err').textContent = ''; reading = readPaper(doc);
    } else {
      const bmp = await createImageBitmap(f); if (me !== job) return;
      pdf = null; name = f.name.replace(/\.[^.]+$/, ''); own = true; pagerOn(false); marks(); $('err').textContent = ''; setSource(bmp);
    }
  } catch (e) {
    if (me === job || (doc && doc === pdf)) $('err').textContent = e.name === 'PasswordException' ? 'This PDF needs a password, so it could not be opened.' : 'Could not open ' + f.name + '. ' + (e.message || 'Try a PNG, JPEG or PDF.');
  }
}
async function drawPage(doc, n, size = 1900) {
  const p = await doc.getPage(n), v1 = p.getViewport({ scale: 1 }), v = p.getViewport({ scale: size / Math.max(v1.width, v1.height) });
  const [c, g] = canvas(Math.round(v.width), Math.round(v.height), '#fff'); await p.render({ canvasContext: g, viewport: v }).promise;
  return [c, g, v1];
}
// Read the colours on every page, so a colour can be changed the same way throughout the paper.
let paper = null, reading = null;
async function readPaper(doc) {
  const pages = [], say = t => { $('scan').textContent = t; }; paper = null;
  for (let n = 1; n <= doc.numPages; n++) {
    if (doc !== pdf) return; say(`Matching colours across the paper, page ${n} of ${doc.numPages}`);
    try { const [c, g] = await drawPage(doc, n); pages.push(readColours(g.getImageData(0, 0, c.width, c.height))); } catch { pages.push(null); } // a page that cannot be drawn has no colours to match
    await new Promise(r => setTimeout(r));
  }
  if (doc !== pdf) return; say(''); paper = { pages, plans: {} }; update();
}
async function showPage() {
  const me = ++job; $('pno').textContent = 'Page ' + page + ' of ' + pdf.numPages; $('prev').disabled = page <= 1; $('next').disabled = page >= pdf.numPages;
  const [c] = await drawPage(pdf, page);
  if (me === job) setSource(c);
}
const turn = d => showPage(page += d).catch(e => { $('err').textContent = 'That page could not be drawn. ' + e.message; });

/* ---------- adapting and drawing ---------- */
const sims = () => C.vision(S.kind, S.sev);
const viewSim = () => S.kind === 'all' ? C.simulator('d', 100) : C.simulator(S.kind, S.sev);
// Which palettes suit the method in use. A heatmap needs a continuous scale; stains need separate colours.
const SCALES = ['viridis', 'cividis', 'roma'];
let pal = 'best';
const palettesFor = used => ['best', ...(used === 'rainbow' ? [] : Object.keys(C.PALETTES)), ...(used === 'panels' ? [] : SCALES)];
function offerPalettes(used) {
  const ok = palettesFor(used);
  $('pal').replaceChildren(...ok.map(k => new Option(k === 'best' ? 'Best for this reader' : k[0].toUpperCase() + k.slice(1), k))); $('pal').value = pal;
}
const colourSource = (pal, count) => pal === 'best' ? null : C.PALETTES[pal] ? C.PALETTES[pal].map(rgb).filter(c => Math.max(...c) - Math.min(...c) > 40)
  : Array.from({ length: Math.max(2, count) }, (_, i, n = Math.max(2, count)) => C.sample(C.MAPS[pal], i / (n - 1) * .94));
// One full-size grey panel for each channel that holds coloured signal, stacked.
function splitChannels(d) {
  const { width: w, height: h, data } = d, sum = [0, 0, 0];
  for (let i = 0; i < data.length; i += 4) { const lo = Math.min(data[i], data[i + 1], data[i + 2]); for (let k = 0; k < 3; k++) if (data[i + k] - lo > 40) sum[k]++; }
  const show = [0, 1, 2].filter(k => sum[k] > w * h * .002), n = show.length || 1, gap = Math.round(h / 60), [c, g] = canvas(w, h * n + gap * (n - 1), '#fff');
  (show.length ? show : [0]).forEach((k, p) => {
    const o = new ImageData(w, h); for (let i = 0; i < data.length; i += 4) { o.data[i] = o.data[i + 1] = o.data[i + 2] = data[i + k]; o.data[i + 3] = 255; }
    const y = p * (h + gap), z = Math.max(16, w / 34), t = ['Red', 'Green', 'Blue'][k] + ' channel'; g.putImageData(o, 0, y);
    g.font = `${z}px sans-serif`; g.textBaseline = 'top'; g.fillStyle = '#000'; g.fillRect(0, y, g.measureText(t).width + z, z * 1.7); g.fillStyle = '#fff'; g.fillText(t, z / 2, y + z * .35);
  });
  return g.getImageData(0, 0, c.width, c.height);
}
// Colours this figure is judged on, which pairs of them matter, and the brightness levels to compare them at.
function judged(how, info) {
  if (how === 'panels') {
    const a = info.light ? info.light.peaks.map(p => p.c) : [], n = a.length;
    return [[...a, ...info.stains], pairsOf([...a, ...info.stains]).filter(([i, j]) => (i < n) === (j < n) && (S.kind !== 'm' || i < n) && typical([i, j], [...a, ...info.stains])), n];
  }
  const cols = how === 'swap' ? info.peaks.map(p => p.c) : how === 'rainbow' ? [0, .15, .3, .4, .5, .6, .7, .85, 1].map(t => C.sample(C.MAPS.jet, t)) : info.main;
  // On a scale, neighbouring values should look alike. Only distant values that look alike mislead.
  return [cols, pairsOf(cols).filter(([i, j]) => (how !== 'rainbow' || j - i > 2) && typical([i, j], cols)), cols.length];
}
// A clash only counts if typical vision sees the two colours as clearly different.
const typical = ([i, j], cols) => C.deltaE(C.rgbToLab(cols[i]), C.rgbToLab(cols[j])) >= 20;
// Stains are compared bright and dim, because most signal in a real image is dim.
const dim = (c, v) => c.map(x => x * v);
const BLUE = '0,0,255', MAGENTA = '255,0,255', RED = '255,0,0';
const looks = (a, b) => [[dim(a, .8), dim(b, .8)], [dim(a, .45), dim(b, .45)],
  ...([BLUE, MAGENTA].every(k => k === String(a) || k === String(b)) ? [[[89, 0, 242], [0, 0, 204]]] : [])]; // faint magenta lying on a blue stain
const apart = (a, b, stain, s, f = c => c) => stain ? Math.min(...looks(a, b).map(([x, y]) => C.seenDiff(f(x), f(y), s))) : C.seenDiff(a, b, s);
const guess = info => info.panels.length && (info.light || info.stains.some(c => c[2])) && info.stains.length > 1 ? 'panels' : C.suggest(info);
// The merged panels can show one channel on its own terms, in a colour the author never used.
const LEADS = [['red', [255, 0, 0]], ['green', [0, 255, 0]], ['blue', [0, 0, 255]], ['cyan', [0, 255, 255]], ['magenta', [255, 0, 255]]];
function leadsIn(info) {
  const m = info.panels.filter(p => !p.single), fromParts = m.flatMap(p => p.merge ? p.merge.parts.map(q => C.leadOf(q.p.hue)) : []);
  const has = fromParts.length ? fromParts : info.stains.map(c => LEADS.findIndex(l => String(l[1]) === String(c)));
  const list = m.length ? LEADS.map((l, i) => [l[0], i]).filter(([, i]) => has.includes(i)) : [];
  return list.length < 2 ? [] : list;
}
function offerLead() {
  const list = leadsIn(info), old = $('lead').value; $('leadw').hidden = !list.length;
  $('lead').replaceChildren(new Option('All channels', '-1'), ...list.map(([n, i]) => new Option('Make ' + n + ' stand out', i)));
  $('lead').value = old; if ($('lead').selectedIndex < 0) $('lead').value = '-1';
}
const clashes = (how, info, sv) => { const [cs, ps, ns] = judged(how, info); return ps.some(([i, j]) => apart(cs[i], cs[j], i >= ns, sv) < LIMIT); };
// One set of new colours for a whole paper. A colour changes only if it clashes on some page, and then it changes on all of them.
const close = (a, b) => Math.hypot(...a.map((v, x) => v - b[x])) < 24;
// A title or bar in a stain's own pure colour. It should follow that stain, not the charts.
const stainLabel = (c, info) => Math.min(...c) < Math.max(...c) * .2 && info.stains.some(s => hueGap(s, c) < 20);
// Which stains the figure has, or all the figures in a paper, and whether any of them need new colours.
function stainPlan(info) {
  const key = ['stains', S.kind, S.sev].join(); if (paper && paper.plans[key]) return paper.plans[key];
  const all = (paper ? paper.pages.filter(i => i && guess(i) === 'panels') : [info]), sv = sims(), names = i => i.stains.map(String);
  const list = all.length ? all : [info], some = k => list.some(i => names(i).includes(k));
  const out = { magenta: some(MAGENTA) && !some(RED), present: LEADS.map((l, i) => i).filter(i => some(String(LEADS[i][1]))),
    change: list.some(i => i.panels.some(p => p.merge) || clashes('panels', S.kind === 'm' ? i : { ...i, light: null }, sv)) };
  return paper ? paper.plans[key] = out : out;
}
function paperPlan(pal) {
  const key = [S.kind, S.sev, S.method, pal].join(); if (key in paper.plans) return paper.plans[key];
  const sv = sims(), all = S.method === 'swap' || pal !== 'best', list = [], uses = [];
  const kindOf = info => S.method === 'swap' ? 'swap' : guess(info), pages = paper.pages.filter(Boolean).map(i => [kindOf(i), i]);
  // Charts beside microscopy panels join in last, so their stain labels can be told from colours the charts use.
  for (let [how, info] of [...pages.filter(p => p[0] !== 'panels'), ...pages.filter(p => p[0] === 'panels')]) {
    if (how === 'panels') { const all = info; how = 'swap'; info = { peaks: all.light ? all.light.peaks.filter(p => !stainLabel(p.c, all) || list.some(q => close(q.c, p.c))) : [] }; }
    if (!info.peaks.length || (how !== 'swap' && how !== 'shift')) continue;
    const clash = clashes(how, info, sv); if (how === 'shift' && clash) continue;
    const on = new Set();
    for (const p of info.peaks) {
      let i = list.findIndex((q, k) => !on.has(k) && Math.hypot(...q.c.map((v, x) => v - p.c[x])) < 24);
      if (i < 0) i = list.push({ c: p.c, n: 0 }) - 1;
      list[i].n += p.n; on.add(i);
    }
    uses.push({ on, busy: all || clash });
  }
  let plan = null;
  if (uses.some(u => u.busy)) {
    const order = list.map((_, i) => i).sort((a, b) => list[b].n - list[a].n), busy = order.map(i => uses.some(u => u.busy && u.on.has(i)));
    // Colours that share a page must stay well apart. Colours that never meet only need to differ a little.
    const need = order.map(i => order.map(j => Math.max(6, ...uses.map(u => u.on.has(i) && u.on.has(j) ? u.busy ? 20 : 12 : 0))));
    plan = C.swapPlan(order.map(i => list[i]), sv, colourSource(pal, list.length), 20, null, { target: (i, j) => need[i][j], fixed: i => !busy[i], kin: (i, j) => need[i][j] > 6,
      weight: i => (1 + uses.filter(u => u.on.has(order[i])).length) / 2 }); // so the colour on the fewest pages gives way
    plan.peaks = order.map(i => list[i].c);
  }
  return paper.plans[key] = plan;
}
// The part of the paper's plan that this page uses.
function pagePlan(info, pal) {
  const all = paper && paperPlan(pal); if (!all) return null;
  const gap = (p, c) => Math.hypot(...p.c.map((v, x) => v - c[x]));
  const k = [...new Set(info.peaks.map(p => all.peaks.reduce((b, c, i) => gap(p, c) < gap(p, all.peaks[b]) ? i : b, 0)).filter((i, n) => gap(info.peaks[n], all.peaks[i]) < 24)
    .concat(all.peaks.map((_, i) => i).filter(i => (info.seen || []).some(c => gap({ c }, all.peaks[i]) < 9))).map(i => all.of[i]))];
  return k.length ? { from: k.map(i => all.from[i]), to: k.map(i => all.to[i]) } : null;
}
// Everything that decides how one picture is recoloured, worked out from its colours and the settings.
function decide(info, lead) {
  const sv = sims(); let used = S.method === 'auto' ? guess(info) : S.method; if (used === 'panels' && !info.panels.length) used = C.suggest(info);
  const pal = palettesFor(used).includes(S.pal) ? S.pal : 'best', offer = used;
  // Leave a figure alone when this reader has no trouble with it. Rainbow scales mislead everyone, so they always change.
  let clear = S.method === 'auto' && pal === 'best' && used !== 'rainbow' && !info.panels.some(p => p.merge) && !clashes(used, info, sv);
  if (lead >= 0) { used = 'panels'; clear = false; }
  const charts = used === 'panels' && info.light ? info.light.peaks : [], stain = used === 'panels' ? stainPlan(info) : null;
  const shared = used === 'swap' ? pagePlan(info, pal) : clear && used === 'shift' ? pagePlan({ peaks: info.peaks }, pal) : used === 'panels' ? pagePlan({ peaks: charts, seen: info.seen }, pal) : null;
  // In a paper, stains change on every page or on none.
  const restain = used === 'panels' && (paper && S.method === 'auto' && pal === 'best' && lead < 0 ? stain.change : !clear);
  const matched = clear && (restain || (!!shared && shared.from.some((c, i) => c !== shared.to[i])));
  if (matched) { clear = false; if (used !== 'panels') used = 'swap'; }
  const way = used; if (clear) used = 'none'; else if (S.method === 'auto' && used === 'fluor' && (S.kind === 't' || S.kind === 'm')) used = 'split';
  const scale = C.MAPS[pal] ? pal : C.scaleFor(S.kind);
  let fn = c => c, stainFn = fn; // colours stay as they are unless a method below changes them
  if (used === 'swap' && info.peaks.length) fn = C.swapper(shared || C.swapPlan(info.peaks, sv, colourSource(pal, info.peaks.length)));
  else if (used === 'rainbow') fn = C.rainbowTo(scale, info.scale);
  else if (used === 'fluor') fn = C.magentaGreen;
  else if (used === 'shift') fn = C.shifter(S.kind, S.sev);
  else if (used === 'split') fn = null;
  else if (used === 'panels') {
    if (restain) stainFn = C.restain(S.kind, C.PALETTES[pal] ? C.stainsFrom(C.PALETTES[pal].map(rgb), stain.present, sv, S.kind, stain.magenta) : C.stainSet(S.kind, stain.magenta));
    const known = shared ? paperPlan(pal).peaks : [], rest = charts.filter(p => !known.some(c => close(c, p.c))), pool = C.PALETTES[pal] ? colourSource(pal, 0) : null;
    // A title or bar in a stain's hue should become that stain's new colour, dark enough to read on white.
    const named = b => { const top = Math.max(...b), low = Math.min(...b), l = C.rgbToLab(stainFn(b.map(v => (v - low) / (top - low || 1) * 255))); return C.labToRgb([Math.max(35, Math.min(60, l[0])), l[1], l[2]]); };
    // In a paper, chart colours belong to the shared plan, so only labels named after a stain change here.
    const peaks = paper ? rest.filter(p => stainLabel(p.c, info)) : rest, keep = rest.filter(p => !peaks.includes(p)).map(p => p.c);
    const own = peaks.length && restain ? C.swapPlan(peaks, sv, pool, 20, S.kind === 'm' ? null : named) : { from: peaks.map(p => p.c), to: [] };
    if (!own.to.length) own.to = own.from;
    if (shared || charts.length) fn = C.swapper({ from: [...(shared ? shared.from : []), ...own.from, ...keep], to: [...(shared ? shared.to : []), ...own.to, ...keep] });
  }
  return { used, way, pal, offer, clear, matched, restain, scale, fn, stainFn, leadFn: lead >= 0 ? C.spotlight(S.kind, lead, stain.magenta || lead === 4) : stainFn };
}
// The recoloured copy of a picture, following a decision.
function paint(src, info, d) {
  if (d.used === 'split') return splitChannels(src);
  const out = new ImageData(src.width, src.height); C.apply(src.data, out.data, C.table(d.fn));
  if (d.used === 'panels') C.paintPanels(src, out.data, info.panels, d.stainFn, d.leadFn);
  return out;
}
let scale = 'rainbow_d', matched = false, restain = false, fn = c => c, clear = false, stainFn = c => c, way = 'none';
function update() {
  if (!src) return;
  offerLead(); const d = decide(info, +$('lead').value);
  ({ used, way, pal, clear, matched, restain, scale, fn, stainFn } = d); offerPalettes(d.offer);
  adapted = paint(src, info, d); draw(); report();
}
function draw() {
  if (!src) return;
  const t = S.sim ? C.table(viewSim()) : null;
  for (const [id, d] of [['cl', src], ['cr', adapted]]) {
    const c = $(id); if (c.width !== d.width || c.height !== d.height) { c.width = d.width; c.height = d.height; }
    let o = d; if (t) { o = new ImageData(d.width, d.height); C.apply(d.data, o.data, t); }
    c.getContext('2d').putImageData(o, 0, 0);
  }
  layout();
  const as = S.kind === 'all' ? 'with deuteranopia' : 'by this reader';
  $('capl').textContent = S.sim ? 'Original, as seen ' + as : 'Original'; $('capr').textContent = S.sim ? 'Adapted, as seen ' + as : 'Adapted';
  $('vsim').checked = S.sim;
}

/* ---------- linked zoom ---------- */
let zoom = 1;
function layout() {
  for (const [p, c] of [['pl', 'cl'], ['pr', 'cr']]) {
    const box = $(p), fit = box.clientWidth * $(c).height / $(c).width;
    box.style.height = Math.min(fit, innerHeight * .78) + 2 + 'px'; $(c).style.width = zoom * 100 + '%';
    $(c).style.imageRendering = box.clientWidth * zoom > $(c).width * 2 ? 'pixelated' : 'auto'; box.classList.toggle('grab', zoom > 1);
  }
  $('zv').textContent = Math.round(zoom * 100) + '%'; $('zout').disabled = zoom <= 1; $('zin').disabled = zoom >= 16; $('zfit').disabled = zoom === 1;
}
// Zoom while keeping the spot at (x, y), measured inside the pane, where it is.
function zoomTo(z, x, y, pane = $('pl')) {
  z = Math.max(1, Math.min(16, z)); if (z === zoom) return;
  x ??= pane.clientWidth / 2; y ??= pane.clientHeight / 2;
  const k = z / zoom, l = (pane.scrollLeft + x) * k - x, t = (pane.scrollTop + y) * k - y; zoom = z; layout();
  for (const p of ['pl', 'pr']) { $(p).scrollLeft = l; $(p).scrollTop = t; }
}

/* ---------- report ---------- */
const WHY = {
  swap: 'Flat chart colours found. Only colours that clash for this reader were replaced, and black, white and grey were left alone.',
  rainbow: 'Rainbow scale found. Each colour was matched to its place on the scale and redrawn on a clearer one. This assumes the original used a jet or turbo scale.',
  fluor: 'Dark image with coloured signal. Red is shown as magenta, so overlap with green turns white. The same fix suits both red-green types. If the image also has a blue channel, use separate channels.',
  split: 'Each channel is shown in grey, which every reader can compare.',
  shift: 'No flat colours or known scale found. Hues were shifted onto the axis this reader sees best. Some new clashes are possible, so check the pairs below.',
  panels: 'Microscopy panels and the rest of the figure were treated separately. Each stain got a new colour that stays apart from the others, and titles or bars in that colour follow it where they can.',
  none: 'No colours were changed.'
};
const pairsOf = a => a.flatMap((x, i) => a.slice(i + 1).map((y, j) => [i, i + 1 + j]));
const meter = (label, v) => { const i = el('i'), b = el('b'); i.style.width = Math.min(100, v * 2) + '%'; b.style.left = LIMIT * 2 + '%'; return el('div', { className: 'm' }, el('span', { textContent: label }), el('div', { className: 'track' }, i, b), el('span', { textContent: Math.round(v) + (v < LIMIT ? ', confused' : ', distinct') })); };
function report() {
  const why = WHY[used === 'panels' && !restain ? 'swap' : used]; let extra = '';
  const s = sims(), [cols, P, ns] = judged(used === 'none' ? guess(info) : used, info), before = P.map(([i, j]) => apart(cols[i], cols[j], i >= ns, s));
  if (used === 'panels') { const m = info.panels.filter(p => !p.single), k = m.filter(p => p.merge).length; if (k) extra = ` ${k === m.length ? 'The merged panels were' : k + ' of ' + m.length + ' merged panels were'} rebuilt by adding up their separate channel panels, because green plus blue looks the same as cyan in the original merge.`; if (+$('lead').value >= 0) extra += ' In the merged panels, the channel you picked has one strong colour and the others share a quiet one.'; }
  const now = fn ? cols.map((c, i) => i >= ns ? stainFn(c) : fn(c)) : null;
  const after = now ? P.map(([i, j]) => i < ns ? C.seenDiff(now[i], now[j], s) : apart(cols[i], cols[j], true, s, stainFn)) : null;
  const nb = before.filter(v => v < LIMIT).length, na = after && after.filter(v => v < LIMIT).length;
  if (used === 'swap' && na) extra = ' This figure has more colours than this reader can separate, so add labels or patterns too.';
  if (used === 'rainbow') extra = scale.startsWith('rainbow') ? ' The new rainbow keeps the same order, with softer edges and clearer greens and yellows. To use a different scale, choose one under New colours from.' : ` The new scale is ${scale}.`;
  $('why').textContent = why.replace('Only colours that clash for this reader were replaced', pal === 'best' ? 'Only colours that clash for this reader were replaced' : 'All were replaced from the palette you chose') + extra;
  $('palw').hidden = !['swap', 'rainbow', 'panels'].includes(way);
  const names = v => { // up to three clashing pairs, worst first, in words
    const k = P.map((_, i) => i).filter(i => v[i] < LIMIT).sort((a, b) => v[a] - v[b]), t = [...new Set(k.map(i => { const [a, b] = P[i].map(j => C.nameOf(cols[j])); return a === b ? 'two shades of ' + a : a + ' with ' + b; }))];
    return t.slice(0, 3).join(', ') + (t.length > 3 ? ` and ${t.length - 3} more` : '');
  };
  const good = used === 'panels' && info.panels.some(p => p.merge) ? 'This reader can tell the single stains apart, but the merge blends them, so it was rebuilt with clearer colours.' : used === 'rainbow' ? scale.startsWith('rainbow') ? 'The rainbow was smoothed, with softer edges and steps this reader can tell apart more easily.' : 'The rainbow scale was replaced with one whose steps are easier to tell apart.' : clear ? 'This reader can tell these colours apart, so nothing was changed.' : matched ? 'This reader can tell these colours apart. Some were changed to match the rest of the paper.' : 'This reader can tell these colours apart.';
  const li = +$('lead').value, L = li >= 0 && C.nameOf(C.spotlight(S.kind, li)(LEADS[li][1]));
  $('rh').textContent = L ? `In the merged panels, the ${LEADS[li][0]} channel is now ${L} and the others are ${S.kind === 'm' ? 'dimmed' : S.kind === 't' ? 'teal' : 'blue'}.` : !nb ? good : `This reader would confuse ${names(before)}.` + (!after ? ' The adapted version shows each channel in grey.' : na ? ` ${na} ${na === 1 ? 'pair is' : 'pairs are'} still close in the adapted version.` : ' The adapted version fixes that.');
  $('rp').textContent = P.length ? 'The hardest pairs for this reader. Left of the line is easily confused.' : '';
  const order = P.map((_, k) => k).sort((a, b) => before[a] - before[b]).slice(0, 3);
  $('pairs').replaceChildren(...order.map(k => {
    const [i, j] = P[k], a = cols[i], b = cols[j];
    return el('li', {}, el('div', { className: 'row', style: 'margin-bottom:6px' }, swatch(a), swatch(b), el('strong', { textContent: C.nameOf(a) + ' and ' + C.nameOf(b) })), meter('Original', before[k]), ...(after ? [meter('Adapted', after[k])] : []));
  }));
  $('key').replaceChildren(...(!cols.length ? [el('li', { textContent: 'There are no colours to change here.' })] : now ? cols.map((c, i) => {
    const same = C.deltaE(C.rgbToLab(c), C.rgbToLab(now[i])) < 3;
    return el('li', { className: 'row' }, swatch(c), el('span', { textContent: same ? C.nameOf(c) + ' stays the same' : C.nameOf(c) + ' is now' }), ...(same ? [] : [swatch(now[i]), el('span', { textContent: C.nameOf(now[i]) + ' ' + hex(now[i]) })]));
  }) : [el('li', { textContent: 'Colours became separate grey panels.' })]));
}

/* ---------- palettes ---------- */
async function copy(text, b) { const was = b.textContent; try { await navigator.clipboard.writeText(text); b.textContent = 'Copied'; } catch { b.textContent = 'Blocked'; } setTimeout(() => { b.textContent = was; }, 1400); }
const FORMATS = { hex: l => l.join(' '), py: l => 'colors = [' + l.map(c => `"${c}"`).join(', ') + ']', r: l => 'colors <- c(' + l.map(c => `"${c}"`).join(', ') + ')' };
const formats = (list, about) => { const b = el('button', { textContent: 'Copy' }); b.setAttribute('aria-label', 'Copy ' + about); b.onclick = () => copy(FORMATS[$('fmt').value](list), b); return b; };
const everyone = C.vision('all', 100);
const strip = list => el('div', { className: 'strip' }, ...list.map(c => { const s = el('span', { title: c }); s.style.background = c; return s; }));
function palettes() {
  const n = Math.max(2, Math.min(8, Math.round(+$('ncat').value) || 5)), s = everyone;
  const rows = Object.entries(C.PALETTES).filter(([, p]) => p.length >= n).map(([k, p]) => {
    // choose the n members of the palette that stay furthest apart for this reader
    let best = [], score = -1; const gap = p.map(a => p.map(b => a === b ? 99 : C.seenDiff(rgb(a), rgb(b), s)));
    const pick = (from, set) => { if (set.length === n) { let m = 99; for (const [i, j] of pairsOf(set)) m = Math.min(m, gap[set[i]][set[j]]); if (m > score) { score = m; best = set; } return; } for (let i = from; i < p.length; i++) pick(i + 1, [...set, i]); };
    pick(0, []); return [k, best.map(i => p[i]), score];
  }).sort((a, b) => b[2] - a[2]).slice(0, 3);
  $('pals').replaceChildren(...rows.map(([k, p, m]) => el('li', { className: 'pal' }, el('div', {}, el('h3', { textContent: k }), ...(m < LIMIT ? [el('span', { className: 'note', textContent: 'Some colours are close, so add labels.' })] : [])), strip(p), formats(p, k))));
}
const maps = [['viridis', 'Low to high'], ['cividis', 'Low to high, alike for nearly everyone'], ['roma', 'Many colours, a safer rainbow. Not for greyscale'], ['PuOr', 'Above and below a midpoint']];
$('maps').replaceChildren(...maps.map(([k, d]) => { const p = C.MAPS[k].map(hex), few = [0, 2, 4, 6, 8, 10, 12, 14, 16].map(i => p[i]); return el('li', { className: 'pal' }, el('div', {}, el('h3', { textContent: k }), el('span', { className: 'note', textContent: d })), strip(p), formats(few, k)); }));
function checkMine() {
  const list = ($('mine').value.match(/#?\b(?:[0-9a-f]{6}|[0-9a-f]{3})\b/gi) || []).slice(0, 10).map(rgb), out = $('mineout'), s = everyone;
  if (list.length < 2) { out.textContent = 'Add at least two hex codes, such as #0072B2 #E69F00.'; return; }
  const bad = pairsOf(list).filter(([i, j]) => C.seenDiff(list[i], list[j], s) < LIMIT);
  const kids = [...list.map(swatch), el('p', { textContent: bad.length ? 'Easily confused: ' + bad.map(([i, j]) => hex(list[i]) + ' and ' + hex(list[j])).join('; ') + '.' : 'Every pair stays distinct.', style: 'width:100%;margin:0' })];
  if (bad.length) {
    const p = C.swapPlan(list.map(c => ({ c })), s), to = list.map(c => hex(C.swapper(p)(c)));
    kids.push(el('span', { textContent: 'Try instead' }), ...to.map(swatch), el('span', { textContent: to.join(' '), style: 'width:100%' }), formats(to, 'suggested colours'));
  }
  out.replaceChildren(...kids);
}

/* ---------- controls ---------- */
$('ex').append(Object.assign(new Option('Try an example', ''), { disabled: true }), ...Object.entries(SAMPLES).map(([id, [t]]) => new Option('Example: ' + t.toLowerCase(), id)));
$('ex').addEventListener('change', () => SAMPLES[$('ex').value] && openSample($('ex').value));
$('tryex').onclick = () => { openSample('lines'); $('ex').focus({ preventScroll: true }); };
$('testb').onclick = () => { const t = $('test'); t.hidden = !t.hidden; $('testb').setAttribute('aria-expanded', String(!t.hidden)); };
// Three views, on the hash so each can be linked to. Compare is the first.
function go(v) { if (location.hash !== '#' + v) location.hash = v; show(); }
function show() {
  const v = ['palettes', 'about'].find(k => location.hash === '#' + k) || 'compare';
  for (const k of ['compare', 'palettes', 'about']) $('v' + k).hidden = k !== v;
  for (const a of document.querySelectorAll('nav a')) if (a.hash === '#' + v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  if (v === 'compare' && src) layout();
}
addEventListener('hashchange', () => { show(); scrollTo(0, 0); }); show();
for (const id of ['kind', 'sev', 'method']) { $(id).value = S[id]; if ($(id).value !== String(S[id])) S[id] = $(id).value; }
const sevText = () => { const all = S.kind === 'all'; $('sev').disabled = all; $('sevl').textContent = all ? 'Severity: full, for all three' : `Severity: ${S.sev}%${S.sev >= 100 ? ', cone type missing' : S.sev >= 60 ? ', strong' : S.sev >= 30 ? ', moderate' : ', mild'}`; if (S.kind === 'm' && S.sev >= 100) $('sevl').textContent = 'Severity: 100%, greyscale only'; };
let timer;
const change = id => { S[id] = id === 'sev' ? +$(id).value : $(id).value; remember(); sevText(); clearTimeout(timer); timer = setTimeout(update, 60); };
$('lead').addEventListener('change', update);
for (const id of ['kind', 'method', 'pal']) $(id).addEventListener('change', () => change(id));
$('sev').addEventListener('input', () => change('sev'));
$('vsim').addEventListener('change', () => { S.sim = $('vsim').checked; remember(); draw(); });
$('ncat').addEventListener('input', () => { if (+$('ncat').value >= 2) palettes(); }); $('mine').addEventListener('input', checkMine);
for (const id of ['file', 'file2']) $(id).addEventListener('change', e => { openFile(e.target.files[0]); e.target.value = ''; });
$('prev').onclick = () => page > 1 && turn(-1); $('next').onclick = () => pdf && page < pdf.numPages && turn(1);
addEventListener('paste', e => { const f = [...(e.clipboardData?.files || [])][0]; if (f) openFile(f); });
addEventListener('dragover', e => { e.preventDefault(); $('drop').hidden = false; });
addEventListener('dragleave', e => { if (!e.relatedTarget) $('drop').hidden = true; });
addEventListener('drop', e => { e.preventDefault(); $('drop').hidden = true; openFile(e.dataTransfer.files[0]); });
for (const [a, b] of [['pl', 'pr'], ['pr', 'pl']]) {
  const p = $(a), q = $(b); let from = null;
  p.addEventListener('scroll', () => { if (Math.abs(q.scrollLeft - p.scrollLeft) > 1) q.scrollLeft = p.scrollLeft; if (Math.abs(q.scrollTop - p.scrollTop) > 1) q.scrollTop = p.scrollTop; });
  const at = e => { const r = p.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  p.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoomTo(zoom * Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * .01), ...at(e), p); }, { passive: false });
  let span = 0; // two-finger pinch on touch screens
  const two = e => [Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY), { clientX: (e.touches[0].clientX + e.touches[1].clientX) / 2, clientY: (e.touches[0].clientY + e.touches[1].clientY) / 2 }];
  p.addEventListener('touchstart', e => { span = e.touches.length === 2 ? two(e)[0] : 0; }, { passive: true });
  p.addEventListener('touchmove', e => { if (e.touches.length !== 2 || !span) return; e.preventDefault(); const [d, c] = two(e); zoomTo(zoom * d / span, ...at(c), p); span = d; }, { passive: false });
  p.addEventListener('dblclick', e => zoomTo(zoom >= 16 ? 1 : zoom * 2, ...at(e), p));
  p.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0 && zoom > 1) { from = [e.clientX, e.clientY, p.scrollLeft, p.scrollTop]; p.setPointerCapture(e.pointerId); } });
  p.addEventListener('pointermove', e => { if (from) { p.scrollLeft = from[2] + from[0] - e.clientX; p.scrollTop = from[3] + from[1] - e.clientY; } });
  for (const n of ['pointerup', 'pointercancel']) p.addEventListener(n, () => { from = null; });
  p.addEventListener('keydown', e => { if (e.key === '+' || e.key === '=') zoomTo(zoom * 1.5); else if (e.key === '-') zoomTo(zoom / 1.5); else if (e.key === '0') zoomTo(1); });
}
$('zin').onclick = () => zoomTo(zoom * 1.5); $('zout').onclick = () => zoomTo(zoom / 1.5); $('zfit').onclick = () => zoomTo(1);
addEventListener('resize', () => src && layout());
const probe = e => {
  if (!src || (used === 'split' && e.currentTarget.id === 'cr')) return; const r = e.currentTarget.getBoundingClientRect(), x = Math.min(src.width - 1, Math.max(0, Math.floor((e.clientX - r.left) / r.width * src.width))), y = Math.min(src.height - 1, Math.max(0, Math.floor((e.clientY - r.top) / r.height * src.height)));
  const i = (y * src.width + x) * 4, a = [...src.data.slice(i, i + 3)], b = [...adapted.data.slice(i, i + 3)];
  const hit = (t, c) => el('span', { className: 'hit' }, swatch(c), `${t}: ${C.nameOf(c)} ${hex(c)}`);
  $('read').replaceChildren(hit('Original', a), ...(used === 'split' ? [] : [hit('Adapted', b)]));
};
for (const id of ['cl', 'cr']) { $(id).addEventListener('pointermove', probe); $(id).addEventListener('pointerdown', probe); }
function download(blob, file) {
  const url = URL.createObjectURL(blob), a = el('a', { href: url, download: file });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 10000);
}
$('save').hidden = false;
$('save').onclick = () => {
  const [c, g] = canvas(adapted.width, adapted.height, '#fff'), file = `${name}${pdf ? '-page-' + page : ''}-adapted.png`; g.putImageData(adapted, 0, 0);
  c.toBlob(b => download(b, file));
};

/* ---------- the whole paper as a PDF ---------- */
const jpeg = async c => new Uint8Array(await (await new Promise(ok => c.toBlob(ok, 'image/jpeg', .93))).arrayBuffer());
// Fit a picture of another shape, such as separate channels, onto the page.
function fitTo(a, w, h) {
  const [c, g] = canvas(w, h, '#fff'), [t, q] = canvas(a.width, a.height, '#fff'), k = Math.min(w / a.width, h / a.height); q.putImageData(a, 0, 0);
  g.imageSmoothingQuality = 'high'; g.drawImage(t, (w - a.width * k) / 2, (h - a.height * k) / 2, a.width * k, a.height * k); return g.getImageData(0, 0, w, h);
}
// Which pixels to cover: the changed ones and a thin rim, so no original colour shows at the edges. Null if nothing changed.
function changed(a, b) {
  const { width: w, height: h } = a, m = new Uint8Array(w * h), R = 2; let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
    if (Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]) < 4) continue;
    const l = Math.max(0, x - R), r = Math.min(w - 1, x + R), t = Math.max(0, y - R), u = Math.min(h - 1, y + R);
    for (let v = t; v <= u; v++) m.fill(255, v * w + l, v * w + r + 1);
    if (l < x0) x0 = l; if (r > x1) x1 = r; if (t < y0) y0 = t; if (u > y1) y1 = u;
  }
  return x1 < 0 ? null : { m, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}
// Paint the changed pixels over the original page. Its text stays underneath, so it can still be searched and copied.
async function cover(out, sheet, a, box) {
  const L = window.PDFLib, N = L.PDFName, W = a.width, n = box.w * box.h, col = new Uint8Array(n * 3), mask = new Uint8Array(n);
  for (let y = 0, k = 0; y < box.h; y++) for (let x = 0; x < box.w; x++, k++) { const i = (y + box.y) * W + x + box.x; mask[k] = box.m[i]; for (let q = 0; q < 3; q++) col[k * 3 + q] = a.data[i * 4 + q]; }
  const dict = space => ({ Type: 'XObject', Subtype: 'Image', Width: box.w, Height: box.h, BitsPerComponent: 8, ColorSpace: space });
  const soft = out.context.register(out.context.flateStream(mask, dict('DeviceGray')));
  let pic = out.context.flateStream(col, dict('DeviceRGB')), ref;
  if (pic.getContentsSize() > 2e6) { // photos are far smaller as JPEG
    const [c, g] = canvas(box.w, box.h, '#fff'); g.putImageData(a, -box.x, -box.y);
    const j = await out.embedJpg(await jpeg(c)); await j.embed(); ref = j.ref; pic = out.context.lookup(ref);
  } else ref = out.context.register(pic);
  pic.dict.set(N.of('SMask'), soft);
  const me = sheet.getMediaBox(), cr = sheet.getCropBox(), x = Math.max(me.x, cr.x), y = Math.max(me.y, cr.y), w = Math.min(me.x + me.width, cr.x + cr.width) - x, h = Math.min(me.y + me.height, cr.y + cr.height) - y;
  const turn = ((sheet.getRotation().angle % 360) + 360) % 360;
  // From a place on the page as shown (0 to 1, from the top left) to the PDF's own coordinates.
  const at = (u, v) => turn === 90 ? [x + v * w, y + u * h] : turn === 180 ? [x + (1 - u) * w, y + v * h] : turn === 270 ? [x + (1 - v) * w, y + (1 - u) * h] : [x + u * w, y + (1 - v) * h];
  const l = box.x / W, r = (box.x + box.w) / W, t = box.y / a.height, b = (box.y + box.h) / a.height, o = at(l, b), p = at(r, b), q = at(l, t);
  sheet.pushOperators(L.pushGraphicsState(), L.concatTransformationMatrix(p[0] - o[0], p[1] - o[1], q[0] - o[0], q[1] - o[1], o[0], o[1]), L.drawObject(sheet.node.newXObject('Adapted', ref)), L.popGraphicsState());
}
async function savePaper() {
  const doc = pdf, file = name + '-adapted.pdf', gone = () => doc !== pdf, say = t => { if (!gone()) $('scan').textContent = t; };
  $('savepdf').disabled = true; $('err').textContent = '';
  try {
    await reading; if (gone()) return;
    // Settle every page first, so changing a setting part way cannot mix two sets of colours.
    const lead = +$('lead').value, pages = paper.pages, plans = pages.map(i => i && decide(i, leadsIn(i).some(l => l[1] === lead) ? lead : -1));
    say('Making your PDF');
    if (!window.PDFLib) await loadScript('js/pdf-lib/pdf-lib.min.js');
    let out, locked = false, count = 0;
    try { out = await window.PDFLib.PDFDocument.load(await doc.getData(), { updateMetadata: false }); if (out.getPageCount() !== doc.numPages) throw 0; }
    catch { out = await window.PDFLib.PDFDocument.create(); locked = true; } // a protected file cannot be edited, so its pages are saved as pictures
    for (let n = 1; n <= doc.numPages; n++) {
      const i = pages[n - 1], d = plans[n - 1]; if (!locked && (!d || d.used === 'none')) continue;
      say(`Making your PDF, page ${n} of ${doc.numPages}`); await new Promise(r => setTimeout(r));
      // Panels were measured at the usual size. Everything else can be drawn sharper.
      const [c, g, v] = await drawPage(doc, n, d && ['panels', 'split'].includes(d.used) ? 1900 : 2800); if (gone()) return;
      const a = g.getImageData(0, 0, c.width, c.height); let b = d ? paint(a, i, d) : a;
      if (b.width !== a.width || b.height !== a.height) b = fitTo(b, a.width, a.height);
      const box = changed(a, b); if (box) count++;
      if (locked) { g.putImageData(b, 0, 0); out.addPage([v.width, v.height]).drawImage(await out.embedJpg(await jpeg(c)), { x: 0, y: 0, width: v.width, height: v.height }); }
      else if (box) await cover(out, out.getPage(n - 1), b, box);
    }
    if (!count) { say('This reader can tell the colours in this paper apart, so there is nothing to change.'); return; }
    const bytes = await out.save(); if (gone()) return;
    download(new Blob([bytes], { type: 'application/pdf' }), file);
    say(`Saved, with ${count} of ${doc.numPages} pages changed.` + (locked ? ' This PDF is protected, so its pages were saved as pictures.' : ''));
  } catch (e) { if (!gone()) { say(''); $('err').textContent = 'The PDF could not be made. ' + (e.message || ''); } }
  finally { if (!gone()) $('savepdf').disabled = false; }
}
$('savepdf').onclick = savePaper;
// The About page example, made with the same engine as the Compare page.
function demo() {
  const red = '#d62728', green = '#2ca02c', [c, g] = canvas(660, 520, '#fff'), r = rng(11);
  g.strokeStyle = '#999'; g.lineWidth = 3; g.beginPath(); g.moveTo(56, 84); g.lineTo(56, 464); g.lineTo(630, 464); g.stroke();
  const dot = (x, y, col, z = 11) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, z, 0, 7); g.fill(); };
  for (let i = 0; i < 44; i++) { const t = r(), a = i % 2; dot(90 + t * 500, (a ? 400 - t * 270 : 250 + t * 130) + (r() - .5) * 90, a ? red : green); }
  dot(70, 40, red); text(g, 'Treated', 92, 50, 30); dot(250, 40, green); text(g, 'Control', 272, 50, 30); text(g, 'Dose', 343, 504, 28, 'center');
  const o = g.getImageData(0, 0, 660, 520), cols = [red, green].map(rgb), swap = C.swapper(C.swapPlan(cols.map(c => ({ c })), C.vision('d', 100), C.PALETTES['Tol muted'].map(rgb).filter(c => Math.max(...c) - Math.min(...c) > 40))), see = C.simulator('d', 100);
  const list = [['Original figure', null], ['What a colour-blind reader sees', see], ['Adapted, as the same reader sees it', p => see(swap(p))]];
  $('demo').replaceChildren(...list.map(([t, f]) => {
    const [k, q] = canvas(660, 520, '#fff'), d = new ImageData(660, 520); if (f) C.apply(o.data, d.data, C.table(f)); q.putImageData(f ? d : o, 0, 0);
    k.setAttribute('role', 'img'); k.setAttribute('aria-label', t + ': scatter plot of a treated and a control group'); return el('figure', {}, el('figcaption', { textContent: t }), k);
  }));
}
demo(); palettes(); checkMine(); sevText();
}
