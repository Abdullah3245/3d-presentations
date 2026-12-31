/* Shapes. Letters, drawings and logos are traced into outlines, and an outline is turned into whatever a style needs:
   a solid slab, a soft balloon, splinters, strokes of light, a distance value. Nothing here draws. */
const SHAPE = (() => {
  'use strict';
  const { sin, cos, min, max, abs, sqrt, hypot, floor, ceil, round, PI } = Math, RES = 240; // RES: pixels per unit while tracing
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  /* ---------- tracing ---------- */
  // walks round everything more than half covered; outer loops come out anticlockwise, holes clockwise
  function march(a, W, H, lv = 127.5) {
    const nx = new Int32Array(W * H * 2).fill(-1), st = [], go = (p, q) => { nx[p] = q; st.push(p); };
    for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
      const i = y * W + x, c = (a[i] > lv) | (a[i + 1] > lv) << 1 | (a[i + W + 1] > lv) << 2 | (a[i + W] > lv) << 3; if (c === 0 || c === 15) continue;
      const T = i * 2, B = (i + W) * 2, L = T + 1, R = T + 3, full = a[i] + a[i + 1] + a[i + W] + a[i + W + 1] > lv * 4;
      if (c === 1) go(L, T); else if (c === 2) go(T, R); else if (c === 3) go(L, R); else if (c === 4) go(R, B); else if (c === 6) go(T, B); else if (c === 7) go(L, B); else if (c === 8) go(B, L); else if (c === 9) go(B, T); else if (c === 11) go(B, R); else if (c === 12) go(R, L); else if (c === 13) go(R, T); else if (c === 14) go(T, L);
      else if (c === 5) { if (full) { go(L, B); go(R, T); } else { go(L, T); go(R, B); } } else if (full) { go(T, L); go(B, R); } else { go(T, R); go(B, L); }
    }
    const loops = []; for (const s of st) { if (nx[s] < 0) continue; const P = []; let e = s; while (nx[e] >= 0) { const i = e >> 1, x = i % W, y = (i / W) | 0; P.push(e & 1 ? [x, y + (lv - a[i]) / (a[i + W] - a[i])] : [x + (lv - a[i]) / (a[i + 1] - a[i]), y]); const n = nx[e]; nx[e] = -1; e = n; } if (P.length > 6) loops.push(P); }
    return loops;
  }
  function thin(P, eps) { // drops points that add nothing, keeps corners
    const n = P.length, at = i => P[i % n], keep = new Uint8Array(n); let i0 = 0, i1 = 0, b = -1e9; P.forEach((p, i) => { if (p[0] + p[1] > b) { b = p[0] + p[1]; i0 = i; } }); b = -1; P.forEach((p, i) => { const d = hypot(p[0] - P[i0][0], p[1] - P[i0][1]); if (d > b) { b = d; i1 = i; } }); if (i1 < i0) i1 += n; keep[i0] = keep[i1 % n] = 1;
    const q = [[i0, i1], [i1, i0 + n]]; while (q.length) { const [s, e] = q.pop(); if (e - s < 2) continue; const A = at(s), B = at(e), ex = B[0] - A[0], ey = B[1] - A[1], l = hypot(ex, ey) || 1e-9; let m = -1, k = 0; for (let i = s + 1; i < e; i++) { const p = at(i), d = abs((p[0] - A[0]) * ey - (p[1] - A[1]) * ex) / l; if (d > m) { m = d; k = i; } } if (m > eps) { keep[k % n] = 1; q.push([s, k], [k, e]); } }
    return P.filter((_, i) => keep[i]);
  }
  function crisp(P) { // tracing cuts the tip off sharp corners; put it back where the two long edges meet
    let n = P.length; if (n < 5) return P; const out = P.map(p => p.slice()), drop = new Uint8Array(n), len = i => hypot(P[(i + 1) % n][0] - P[i][0], P[(i + 1) % n][1] - P[i][1]); for (let i = 0; i < n; i++) { const a = (i + n - 1) % n, b = i, c = (i + 1) % n, d = (i + 2) % n; if (len(b) > 3 || len(a) < 6 || len(c) < 6 || drop[b] || drop[c]) continue; const x1 = P[a][0], y1 = P[a][1], ux = P[b][0] - x1, uy = P[b][1] - y1, x2 = P[d][0], y2 = P[d][1], vx = P[c][0] - x2, vy = P[c][1] - y2, k = ux * vy - uy * vx; if (abs(k) < .3 * hypot(ux, uy) * hypot(vx, vy)) continue; const t = ((x2 - x1) * vy - (y2 - y1) * vx) / k, x = x1 + ux * t, y = y1 + uy * t; if (hypot(x - P[b][0], y - P[b][1]) < 5) { out[b] = [x, y]; drop[c] = 1; } } return out.filter((_, i) => !drop[i]); }
  const area = p => { let s = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return s / 2; };
  const within = (p, x, y) => { let w = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) w = !w; return w; };
  const tidy = p => p.filter((a, i) => { const b = p[(i + 1) % p.length]; return hypot(a[0] - b[0], a[1] - b[1]) > 1e-4; }); // no two points in the same place
  function make(loops) { // sorts holes into the outlines that hold them
    const L = loops.map(tidy).filter(p => p.length > 2).map(p => ({ p, a: area(p) })).filter(l => abs(l.a) > 3e-4), polys = L.filter(l => l.a > 0).map(l => ({ p: l.p, a: l.a, holes: [] }));
    for (const h of L) if (h.a < 0) { let o = null; for (const q of polys) if (within(q.p, h.p[0][0], h.p[0][1]) && (!o || q.a < o.a)) o = q; if (o) o.holes.push(h.p); }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const q of polys) for (const [x, y] of q.p) { x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y); } return { polys, box: [x0, y0, x1, y1] };
  }
  const shift = (S, dx, dy, k = 1) => make(S.polys.flatMap(q => [q.p, ...q.holes]).map(p => p.map(([x, y]) => [(x + dx) * k, (y + dy) * k])));
  const centre = S => { const [a, b, c, d] = S.box, x = (a + c) / 2, y = (b + d) / 2; return { shape: shift(S, -x, -y), x, y, w: c - a, h: d - b }; };
  const pieces = S => S.polys.map(q => make([q.p, ...q.holes])); // one shape for every separate island

  let cv; const sheet = (w, h) => { cv = cv || document.createElement('canvas'); cv.width = max(8, ceil(w)); cv.height = max(8, ceil(h)); return cv.getContext('2d', { willReadFrequently: true }); };
  function trace(w, h, paint, res = RES, eps = .2) { // paint(ctx) draws in units on a w x h sheet, y down; the shape comes back in units, y up, origin at the sheet's top left
    const m = 4, c = sheet(w * res + m * 2, h * res + m * 2), W = c.canvas.width, H = c.canvas.height; c.setTransform(res, 0, 0, res, m, m); paint(c); const d = c.getImageData(0, 0, W, H).data, a = new Uint8Array(W * H); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3];
    return make(march(a, W, H).map(p => crisp(thin(p, eps)).map(([x, y]) => [(x + .5 - m) / res, -(y + .5 - m) / res])).filter(p => p.length > 2));
  }

  /* ---------- the small drawing language used by the icons: ops split by |, a leading - cuts out ----------
     c cx,cy,r   e cx,cy,rx,ry,deg   r x,y,w,h,radius   p x,y x,y ...   l width x,y x,y ... (round line)   any SVG path data */
  function ops(c, s) {
    for (let o of s.split('|')) {
      o = o.trim(); const cut = o[0] === '-' && /[cerplMmt]/.test(o[1]); if (cut) o = o.slice(1); c.globalCompositeOperation = cut ? 'destination-out' : 'source-over'; c.fillStyle = c.strokeStyle = '#000'; c.lineCap = c.lineJoin = 'round'; const k = o[0], n = o.slice(1).trim().split(/[\s,]+/).map(Number); c.beginPath();
      if (k === 'c') { c.arc(n[0], n[1], n[2], 0, 7); c.fill(); } else if (k === 'e') { c.ellipse(n[0], n[1], n[2], n[3], (n[4] || 0) * PI / 180, 0, 7); c.fill(); } else if (k === 'r') { c.roundRect(n[0], n[1], n[2], n[3], n[4] || 0); c.fill(); }
      else if (k === 'p') { for (let i = 0; i < n.length; i += 2) c.lineTo(n[i], n[i + 1]); c.closePath(); c.fill(); } else if (k === 'l') { c.lineWidth = n[0]; for (let i = 1; i < n.length; i += 2) c.lineTo(n[i], n[i + 1]); c.stroke(); }
      else if (k === 't') { const [ch, size, x, y] = o.slice(1).split(','); c.font = `${FONT.weight} ${size}px ${FONT.css}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch, +x, +y); } else c.fill(new Path2D(o));
    }
    c.globalCompositeOperation = 'source-over';
  }
  const drawn = (s, k = .01) => shift(trace(1.5, 1.5, c => { c.translate(.25, .25); c.scale(k, k); ops(c, s); }), -.25, .25); // 100 drawing steps = 1 unit; a drawing may stick out of its sheet a little

  /* ---------- a logo or any picture in flat colours: one shape for every colour ---------- */
  function layers(img, most = 6) {
    const iw = img.naturalWidth || 300, ih = img.naturalHeight || 300, z = 1100 / max(iw, ih), W = max(8, round(iw * z)) + 8, H = max(8, round(ih * z)) + 8, c = sheet(W, H); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingQuality = 'high'; c.drawImage(img, 4, 4, W - 8, H - 8); const d = c.getImageData(0, 0, W, H).data, n = W * H, at = (x, y) => { const i = (y * W + x) * 4; return [d[i], d[i + 1], d[i + 2], d[i + 3]]; }, far = (a, b) => hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    // corners that agree and are solid are the paper, not part of the logo
    const K = [at(7, 7), at(W - 8, 7), at(7, H - 8), at(W - 8, H - 8)], paper = K.every(q => q[3] > 250 && far(q, K[0]) < 14) ? K[0] : null;
    const bin = new Map(); let solid = 0; for (let i = 0; i < n; i++) { const j = i * 4; if (d[j + 3] < 200 || (paper && hypot(d[j] - paper[0], d[j + 1] - paper[1], d[j + 2] - paper[2]) < 40)) continue; solid++; const k = (d[j] >> 3) << 10 | (d[j + 1] >> 3) << 5 | d[j + 2] >> 3, b = bin.get(k); if (b) { b[0]++; b[1] += d[j]; b[2] += d[j + 1]; b[3] += d[j + 2]; } else bin.set(k, [1, d[j], d[j + 1], d[j + 2]]); }
    const C = []; for (const b of [...bin.values()].sort((a, b) => b[0] - a[0])) { if (C.length >= most || b[0] < solid * .003) break; const q = [b[1] / b[0], b[2] / b[0], b[3] / b[0]]; if (C.every(o => far(o, q) > 52)) C.push(q); }
    let id = new Uint8Array(n), nx = new Uint8Array(n); const P = paper ? [paper, ...C] : C, off = paper ? 0 : 1; for (let i = 0; i < n; i++) { const j = i * 4; if (d[j + 3] < 128) continue; let b = 1e9, w = 0; for (let k = 0; k < P.length; k++) { const r = d[j] - P[k][0], g = d[j + 1] - P[k][1], h = d[j + 2] - P[k][2], e = r * r + g * g + h * h; if (e < b) { b = e; w = k + off; } } id[i] = w; }
    const cnt = new Uint8Array(C.length + 2); for (let t = 0; t < 2; t++) { for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) { const i = y * W + x, a = id[i]; if (id[i - 1] === a && id[i + 1] === a && id[i - W] === a && id[i + W] === a) { nx[i] = a; continue; } cnt.fill(0); for (let v = -2; v < 3; v++) for (let u = -2; u < 3; u++) cnt[id[i + v * W + u]]++; let w = a; for (let k = 0; k < cnt.length; k++) if (cnt[k] > cnt[w]) w = k; nx[i] = w; } [id, nx] = [nx, id]; } // soft edges between two colours belong to one of them
    const out = []; C.forEach((q, k) => { let a = new Uint8Array(n), b = new Uint8Array(n); for (let i = 0; i < n; i++) a[i] = id[i] === k + 1 ? 255 : 0; for (let t = 0; t < 2; t++) { for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; b[i] = (a[i] * 4 + (a[i - 1] + a[i + 1] + a[i - W] + a[i + W]) * 2 + a[i - W - 1] + a[i - W + 1] + a[i + W - 1] + a[i + W + 1]) >> 4; } [a, b] = [b, a]; } const L = march(a, W, H).filter(p => abs(area(p)) > 60).map(p => crisp(thin(p, .55)).map(([x, y]) => [x / 1100, -y / 1100])).filter(p => p.length > 2); if (!L.length) return; const s = make(L); if (!s.polys.length) return; out.push({ shape: s, c: '#' + q.map(v => max(0, min(255, round(v))).toString(16).padStart(2, '0')).join(''), area: s.polys.reduce((t, o) => t + abs(area(o.p)), 0) }); });
    return out.sort((a, b) => b.area - a.area);
  }

  /* ---------- letters ---------- */
  const FONT = { css: 'sans-serif', weight: 400 }, joined = /[\u0590-\u08FF\u0900-\u0DFF\u0E00-\u0EFF\u1780-\u17FF\uFB1D-\uFDFF\uFE70-\uFEFC]/;
  function text(str, size = 1, track = 0) { // [{shape, x, y, w, h, ch}] on one line, baseline at y = 0; scripts whose letters join are cut into separate strokes instead of letters
    const c = sheet(8, 8), set = q => { q.font = `${FONT.weight} 100px ${FONT.css}`; q.textBaseline = 'alphabetic'; q.fontKerning = 'normal'; }; set(c); const wide = s => { set(c); return c.measureText(s).width / 100 * size; };
    const out = [], whole = joined.test(str), cells = whole ? [str] : [...new Intl.Segmenter().segment(str)].map(s => s.segment); let head = '', i = 0; const cell = {};
    for (const g of cells) { const x = whole ? 0 : wide(head + g) - wide(g); head += g; i++; if (!g.trim()) continue; const w = wide(g), S = cell[g] || (cell[g] = trace(w + size * .5, size * 1.9, q => { set(q); q.scale(size / 100, size / 100); q.fillText(g, 25, 125); }, RES)); if (!S.polys.length) continue;
      const put = s => { const m = centre(s); out.push({ shape: m.shape, x: x + track * size * (i - 1) + m.x - size * .25, y: m.y + size * 1.25, w: m.w, h: m.h, ch: g, i }); }; whole ? pieces(S).forEach(put) : put(S); }
    return out;
  }

  /* ---------- distance to the outline: negative inside ---------- */
  function dist(S) {
    if (S.dist) return S.dist; const g = [], len = []; let run = 0; for (const q of S.polys) for (const p of [q.p, ...q.holes]) for (let i = 0, j = p.length - 1; i < p.length; j = i++) { g.push(p[j][0], p[j][1], p[i][0], p[i][1]); len.push(run); run += hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]); } const G = new Float32Array(g), n = G.length, f = (x, y) => {
      let d = 1e9, w = false, b = 0, bt = 0; for (let k = 0; k < n; k += 4) { const ax = G[k], ay = G[k + 1], ex = G[k + 2] - ax, ey = G[k + 3] - ay, px = x - ax, py = y - ay, l = ex * ex + ey * ey, t = l > 0 ? max(0, min(1, (px * ex + py * ey) / l)) : 0, u = px - ex * t, v = py - ey * t, q = u * u + v * v; if (q < d) { d = q; b = k; bt = t; } if ((ay > y) !== (ay + ey > y) && px < ex * py / ey) w = !w; }
      f.along = len[b >> 2] + bt * hypot(G[b + 2] - G[b], G[b + 3] - G[b + 1]); f.x = G[b] + (G[b + 2] - G[b]) * bt; f.y = G[b + 1] + (G[b + 3] - G[b + 1]) * bt; d = sqrt(d); return w ? -d : d; }; f.total = run; return S.dist = f;
  }

  /* ---------- a solid slab with rounded edges ---------- */
  const v2 = p => p.map(q => new THREE.Vector2(q[0], q[1]));
  function rim(p) { // outline points with the direction they face; sharp corners appear twice so they stay sharp
    const n = p.length, E = p.map((a, i) => { const b = p[(i + 1) % n], x = b[0] - a[0], y = b[1] - a[1], l = hypot(x, y) || 1; return [y / l, -x / l]; }), out = [];
    for (let i = 0; i < n; i++) { const a = E[(i + n - 1) % n], b = E[i], d = a[0] * b[0] + a[1] * b[1], k = 1 / max(.45, 1 + d), mx = (a[0] + b[0]) * k, my = (a[1] + b[1]) * k; if (d < .8) out.push([p[i][0], p[i][1], mx, my, a[0], a[1], i], [p[i][0], p[i][1], mx, my, b[0], b[1], i]); else { const l = hypot(a[0] + b[0], a[1] + b[1]); out.push([p[i][0], p[i][1], mx, my, (a[0] + b[0]) / l, (a[1] + b[1]) / l, i]); } }
    return out;
  }
  class Mesh3 { // collects triangles
    constructor() { this.p = []; this.n = []; this.s = []; this.i = []; }
    v(x, y, z, a, b, c, s = 0) { this.p.push(x, y, z); this.n.push(a, b, c); this.s.push(s); return this.p.length / 3 - 1; }
    geo(T = THREE) { const g = new T.BufferGeometry(), N = this.p.length / 3; g.setAttribute('position', new T.BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(this.n), 3)); g.setAttribute('aSide', new T.BufferAttribute(new Float32Array(this.s), 1)); g.setIndex(new T.BufferAttribute(N > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1)); return g; }
  }
  function slab(S, depth, { bevel = .05, seg = 3, back = true } = {}, M = new Mesh3()) { // aSide: 0 on the faces, 1 on the edge
    const h = depth / 2, b = min(bevel, h), prof = []; for (let k = 0; k <= seg; k++) { const a = k / seg * PI / 2; prof.push([b * (1 - sin(a)), h - b * (1 - cos(a)), sin(a), cos(a)]); } for (let k = seg; k >= 0; k--) { const [i, z, r, q] = prof[k]; prof.push([i, -z, r, -q]); }
    for (const q of S.polys) {
      for (const p of [q.p, ...q.holes]) { const R = rim(p), n = R.length, first = M.p.length / 3; for (const [ins, z, r, nz] of prof) for (const [x, y, mx, my, nx, ny] of R) M.v(x - mx * ins, y - my * ins, z, nx * r, ny * r, nz, 1); for (let k = 0; k < prof.length - 1; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; if (R[i][6] === R[j][6] && n > 1) continue; const a = first + k * n + i, d = first + k * n + j; M.i.push(a, a + n, d, d, a + n, d + n); } }
      const plan = THREE.ShapeUtils.triangulateShape(v2(q.p), q.holes.map(v2)), face = (z, s) => { const inset = p => { const n = p.length; return rim(p).filter((r, i, R) => i === 0 || r[6] !== R[i - 1][6]).map(r => [r[0] - r[2] * b, r[1] - r[3] * b]); }, C = inset(q.p), HH = q.holes.map(inset), all = [...C, ...HH.flat()], base = M.p.length / 3; for (const [x, y] of all) M.v(x, y, z, 0, 0, s, 0); for (const [x, y, w] of plan) M.i.push(...(s > 0 ? [base + x, base + y, base + w] : [base + x, base + w, base + y])); }; face(h, 1); if (back) face(-h, -1);
    }
    return M;
  }

  /* ---------- the same outline blown up like a balloon ---------- */
  function puff(S, { step = 1 / 40, fat = 1, cap = 9, flat = 0 } = {}, M = new Mesh3()) { // aSide: distance in from the seam; aAlong: place along the seam
    const D = dist(S), [x0, y0, x1, y1] = S.box, W = ceil((x1 - x0) / step) + 5, H = ceil((y1 - y0) / step) + 5, ox = x0 - 2 * step, oy = y0 - 2 * step, d = new Float32Array(W * H), al = new Float32Array(W * H), u = new Float32Array(W * H), C = []; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { d[j * W + i] = D(ox + i * step, oy + j * step); al[j * W + i] = D.along; }
    for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { const k = j * W + i; if (d[k] >= 0) continue; const th = q => d[q] < 0 ? 1 : max(.08, d[k] / (d[k] - d[q])), w = th(k - 1), e = th(k + 1), s = th(k - W), n = th(k + W), aw = 2 / (w * (w + e)), ae = 2 / (e * (w + e)), as = 2 / (s * (s + n)), an = 2 / (n * (s + n)); C.push([k, aw, ae, as, an, 1 / (aw + ae + as + an)]); }
    const it = min(420, 40 + 2.2 * max(W, H)), om = 2 / (1 + sin(PI / max(W, H) * 1.4)), s2 = step * step; for (let t = 0; t < it; t++) for (const [k, a, b, c, e, q] of C) u[k] += om * ((s2 + a * u[k - 1] + b * u[k + 1] + c * u[k - W] + e * u[k + W]) * q - u[k]); // a skin under pressure
    const hi = k => { const h = sqrt(2 * max(0, u[k])) * fat; return cap * Math.tanh(h / cap); }, vf = new Int32Array(W * H).fill(-1), vb = new Int32Array(W * H).fill(-1), ed = new Map(), along = []; const grid = (k, s) => { const m = s > 0 ? vf : vb; if (m[k] >= 0) return m[k]; const i = k % W, j = (k / W) | 0, z = hi(k), h0 = sqrt(2 * max(0, u[k])) * fat, sq = 1 / Math.cosh(h0 / cap) ** 2, gx = (u[k + 1] - u[k - 1]) / (2 * step), gy = (u[k + W] - u[k - W]) / (2 * step), nx = -gx * fat * fat * sq, ny = -gy * fat * fat * sq, nz = max(h0, .02) * (1 + flat), l = hypot(nx, ny, nz) || 1; along.push(al[k]); return m[k] = M.v(ox + i * step, oy + j * step, s * z, nx / l, ny / l, s * nz / l, -d[k]); };
    const edge = (a, b) => { const key = a < b ? a * 4194304 + b : b * 4194304 + a; if (ed.has(key)) return ed.get(key); const t = d[a] / (d[a] - d[b]), xa = a % W, ya = (a / W) | 0, xb = b % W, yb = (b / W) | 0, x = ox + (xa + (xb - xa) * t) * step, y = oy + (ya + (yb - ya) * t) * step, e = step * .6; const gx = D(x + e, y) - D(x - e, y), gy = D(x, y + e) - D(x, y - e), l = hypot(gx, gy) || 1; D(x, y); along.push(D.along); const v = M.v(x, y, 0, gx / l, gy / l, 0, 0); ed.set(key, v); return v; };
    for (let j = 0; j < H - 1; j++) for (let i = 0; i < W - 1; i++) { const q = [j * W + i, j * W + i + 1, (j + 1) * W + i + 1, (j + 1) * W + i], f = q.map(k => d[k] < 0); if (!f.some(Boolean)) continue; for (const s of [1, -1]) { const P = []; for (let e = 0; e < 4; e++) { const a = q[e], b = q[(e + 1) % 4]; if (f[e]) P.push(grid(a, s)); if (f[e] !== f[(e + 1) % 4]) P.push(edge(a, b)); } for (let e = 1; e < P.length - 1; e++) s > 0 ? M.i.push(P[0], P[e], P[e + 1]) : M.i.push(P[0], P[e + 1], P[e]); } }
    M.top = (x, y) => { const a = (x - ox) / step, b = (y - oy) / step, i = floor(a), j = floor(b); if (i < 0 || j < 0 || i >= W - 1 || j >= H - 1) return -1; const p = a - i, q = b - j, k = j * W + i, g = n => d[n] < 0 ? hi(n) : 0; if (d[k] >= 0 && d[k + 1] >= 0 && d[k + W] >= 0) return -1; return (g(k) * (1 - p) + g(k + 1) * p) * (1 - q) + (g(k + W) * (1 - p) + g(k + W + 1) * p) * q; };
    M.along = (M.along || []).concat(along); return M;
  }

  /* ---------- splinters: the slab broken from one point of impact ---------- */
  function shatter(S, depth, n, seed = 1, hit = null) { // [{geo, x, y, r}] each piece centred on itself
    const R = rng(seed), [x0, y0, x1, y1] = S.box, w = x1 - x0, h = y1 - y0, D = dist(S), far = hypot(w, h), P = []; hit = hit || [x0 + w * (.3 + .4 * R()), y0 + h * (.3 + .4 * R())]; for (let t = 0; P.length < n && t < n * 40; t++) { const a = R() * 7, r = far * R() ** 1.5, near = t % 2, x = near ? hit[0] + cos(a) * r : x0 + w * R(), y = near ? hit[1] + sin(a) * r : y0 + h * R(); if (D(x, y) < .05 && !P.some(q => hypot(q[0] - x, q[1] - y) < min(.035 + .10 * hypot(x - hit[0], y - hit[1]), .16 * far))) P.push([x, y]); } // small splinters at the hit, larger ones further off, and every letter breaks however far away it is
    const clip = (poly, a, b, c, tag) => { const out = []; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], dp = a * p[0] + b * p[1] - c, dq = a * q[0] + b * q[1] - c; if (dp <= 0) out.push(p); if ((dp < 0 && dq > 0) || (dp > 0 && dq < 0)) { const t = dp / (dp - dq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, dp <= 0 ? tag : p[2]]); } } return out; }; // point = [x, y, kind of the edge that starts here]
    const tris = []; for (const q of S.polys) { const all = [...q.p, ...q.holes.flat()], nxt = new Map(); let o = 0; for (const p of [q.p, ...q.holes]) { for (let i = 0; i < p.length; i++) nxt.set(o + i, o + (i + 1) % p.length); o += p.length; } for (const t of THREE.ShapeUtils.triangulateShape(v2(q.p), q.holes.map(v2))) { let T = t; if ((all[t[1]][0] - all[t[0]][0]) * (all[t[2]][1] - all[t[0]][1]) - (all[t[1]][1] - all[t[0]][1]) * (all[t[2]][0] - all[t[0]][0]) < 0) T = [t[0], t[2], t[1]]; tris.push(T.map((a, i) => [...all[a], nxt.get(a) === T[(i + 1) % 3] || nxt.get(T[(i + 1) % 3]) === a ? 1 : 0])); } }
    return P.map((c, i) => { const lines = []; P.forEach((o, j) => { if (j === i) return; const a = o[0] - c[0], b = o[1] - c[1], l = hypot(a, b); if (l < far) lines.push([a / l, b / l, (a * (o[0] + c[0]) + b * (o[1] + c[1])) / 2 / l, l]); }); lines.sort((a, b) => a[3] - b[3]); const bits = []; for (const t of tris) { let q = t; for (const [a, b, k] of lines) { q = clip(q, a, b, k, 2); if (q.length < 3) break; } if (q.length > 2) bits.push(q); } if (!bits.length) return null;
      let A = 0, cx = 0, cy = 0; for (const q of bits) for (let e = 1; e < q.length - 1; e++) { const a = ((q[e][0] - q[0][0]) * (q[e + 1][1] - q[0][1]) - (q[e][1] - q[0][1]) * (q[e + 1][0] - q[0][0])) / 2; A += a; cx += a * (q[0][0] + q[e][0] + q[e + 1][0]) / 3; cy += a * (q[0][1] + q[e][1] + q[e + 1][1]) / 3; } if (A < 2e-4) return null; cx /= A; cy /= A; const M = new Mesh3(), z = depth / 2;
      for (const q of bits) { for (const s of [1, -1]) { const v = q.map(p => M.v(p[0] - cx, p[1] - cy, s * z, 0, 0, s, 0)); for (let e = 1; e < v.length - 1; e++) s > 0 ? M.i.push(v[0], v[e], v[e + 1]) : M.i.push(v[0], v[e + 1], v[e]); } q.forEach((p, e) => { if (!p[2]) return; const o = q[(e + 1) % q.length], ex = o[0] - p[0], ey = o[1] - p[1], l = hypot(ex, ey); if (l < 1e-6) return; const nx = ey / l, ny = -ex / l, a = M.v(p[0] - cx, p[1] - cy, z, nx, ny, 0, 1), b = M.v(o[0] - cx, o[1] - cy, z, nx, ny, 0, 1), c2 = M.v(o[0] - cx, o[1] - cy, -z, nx, ny, 0, 1), d = M.v(p[0] - cx, p[1] - cy, -z, nx, ny, 0, 1); M.i.push(a, d, b, b, d, c2); }); }
      return { mesh: M, x: cx, y: cy, r: sqrt(A) }; }).filter(Boolean);
  }

  /* ---------- outlines as evenly spaced points ---------- */
  function walk(p, gap, closed = true) { const q = closed ? [...p, p[0]] : p; let L = 0; const s = [0]; for (let i = 1; i < q.length; i++) s.push(L += hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); const n = max(3, Math.round(L / gap)), out = []; let k = 0; for (let i = 0; i < n + (closed ? 0 : 1); i++) { const d = L * i / n; while (k < q.length - 2 && s[k + 1] < d) k++; const t = (d - s[k]) / (s[k + 1] - s[k] || 1); out.push([q[k][0] + (q[k + 1][0] - q[k][0]) * t, q[k][1] + (q[k + 1][1] - q[k][1]) * t]); } out.len = L; return out; }

  return { RES, FONT, layers, rng, trace, march, thin, make, shift, centre, pieces, drawn, ops, text, dist, slab, puff, shatter, walk, Mesh3, area, within };
})();
