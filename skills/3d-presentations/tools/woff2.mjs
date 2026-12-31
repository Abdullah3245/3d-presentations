/* Unpacks a .woff2 web font to a plain TrueType font, renames it the way Windows and Office name faces, and wraps it the way
   PowerPoint stores a font inside a file. Only fonts whose own licence flag allows embedding are used. No packages needed. */
import zlib from 'zlib';

const TAGS = 'cmap head hhea hmtx maxp name OS/2 post cvt  fpgm glyf loca prep CFF  VORG EBDT EBLC gasp hdmx kern LTSH PCLT VDMX vhea vmtx BASE GDEF GPOS GSUB EBSC JSTF MATH CBDT CBLC COLR CPAL SVG  sbix acnt avar bdat bloc bsln cvar fdsc feat fmtx fvar gvar hsty just lcar mort morx opbd prop trak Zapf Silf Glat Gloc Feat Sill'.match(/.{4}(?: |$)/g).map(t => t.slice(0, 4));
class In { constructor(b, p = 0) { this.b = b; this.p = p; } u8() { return this.b[this.p++]; } u16() { const v = this.b.readUInt16BE(this.p); this.p += 2; return v; } i16() { const v = this.b.readInt16BE(this.p); this.p += 2; return v; } u32() { const v = this.b.readUInt32BE(this.p); this.p += 4; return v; } take(n) { const v = this.b.subarray(this.p, this.p + n); this.p += n; return v; }
  base128() { let v = 0; for (let i = 0; i < 5; i++) { const c = this.u8(); v = v * 128 + (c & 127); if (!(c & 128)) return v; } throw Error('bad length'); }
  short255() { const c = this.u8(); return c === 253 ? this.u16() : c === 255 ? this.u8() + 253 : c === 254 ? this.u8() + 506 : c; } }
class Out { constructor() { this.a = []; this.n = 0; } bytes(b) { this.a.push(b); this.n += b.length; return this; } u8(...v) { return this.bytes(Buffer.from(v.map(q => q & 255))); } u16(...v) { const b = Buffer.alloc(v.length * 2); v.forEach((q, i) => b.writeUInt16BE(q & 65535, i * 2)); return this.bytes(b); } u32(...v) { const b = Buffer.alloc(v.length * 4); v.forEach((q, i) => b.writeUInt32BE(q >>> 0, i * 4)); return this.bytes(b); } pad(k = 4) { const r = this.n % k; if (r) this.bytes(Buffer.alloc(k - r)); return this; } done() { return Buffer.concat(this.a); } }

/* the outlines are stored rearranged; this puts them back */
function outlines(data) {
  const r = new In(data); r.u16(); const opts = r.u16(), n = r.u16(), long = r.u16(), sizes = Array.from({ length: 7 }, () => r.u32()), S = sizes.map(z => new In(r.take(z))), [cont, pts, flg, gly, comp, bb, ins] = S, bits = bb.take(((n + 31) >> 5) << 2), over = opts & 1 ? r.take((n + 7) >> 3) : null, body = new Out(), at = [], left = [];
  const sign = (f, v) => f & 1 ? v : -v, triplet = (f, x) => { f &= 127; if (f < 10) return [0, sign(f, ((f & 14) << 7) + x[0])]; if (f < 20) return [sign(f, (((f - 10) & 14) << 7) + x[0]), 0]; if (f < 84) { const b = f - 20; return [sign(f, 1 + (b & 48) + (x[0] >> 4)), sign(f >> 1, 1 + ((b & 12) << 2) + (x[0] & 15))]; } if (f < 120) { const b = f - 84; return [sign(f, 1 + (Math.floor(b / 12) << 8) + x[0]), sign(f >> 1, 1 + (((b % 12) >> 2) << 8) + x[1])]; } if (f < 124) return [sign(f, (x[0] << 4) + (x[1] >> 4)), sign(f >> 1, ((x[1] & 15) << 8) + x[2])]; return [sign(f, (x[0] << 8) + x[1]), sign(f >> 1, (x[2] << 8) + x[3])]; }, need = f => (f &= 127) < 84 ? 1 : f < 120 ? 2 : f < 124 ? 3 : 4;
  for (let g = 0; g < n; g++) {
    at.push(body.n); const c = cont.i16(), own = bits[g >> 3] & (128 >> (g & 7)); if (!c) { left.push(0); continue; } const o = new Out();
    if (c > 0) {
      const ends = []; let k = -1; for (let i = 0; i < c; i++) { k += pts.short255(); ends.push(k); } let x = 0, y = 0; const P = []; for (let i = 0; i <= k; i++) { const f = flg.u8(), [dx, dy] = triplet(f, gly.take(need(f))); x += dx; y += dy; P.push([x, y, f & 128 ? 0 : 1, dx, dy]); } const il = gly.short255(), code = ins.take(il);
      const box = own ? [bb.i16(), bb.i16(), bb.i16(), bb.i16()] : [Math.min(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[0])), Math.max(...P.map(p => p[1]))]; left.push(box[0]); o.u16(c, ...box, ...ends, il).bytes(code);
      const F = [], X = new Out(), Y = new Out(); P.forEach(([, , on, dx, dy], i) => { let f = on | (i === 0 && over && over[g >> 3] & (128 >> (g & 7)) ? 64 : 0); if (!dx) f |= 16; else if (Math.abs(dx) < 256) { f |= 2 | (dx > 0 ? 16 : 0); X.u8(Math.abs(dx)); } else X.u16(dx); if (!dy) f |= 32; else if (Math.abs(dy) < 256) { f |= 4 | (dy > 0 ? 32 : 0); Y.u8(Math.abs(dy)); } else Y.u16(dy); F.push(f); });
      for (let i = 0; i < F.length;) { let q = 1; while (i + q < F.length && F[i + q] === F[i] && q < 256) q++; if (q > 1) o.u8(F[i] | 8, q - 1); else o.u8(F[i]); i += q; } o.bytes(X.done()).bytes(Y.done());
    } else {
      const box = [bb.i16(), bb.i16(), bb.i16(), bb.i16()]; left.push(box[0]); o.u16(-1, ...box); const from = comp.p; let f, code = false; do { f = comp.u16(); comp.p += 2 + (f & 1 ? 4 : 2) + (f & 8 ? 2 : f & 64 ? 4 : f & 128 ? 8 : 0); code ||= !!(f & 256); } while (f & 32); o.bytes(comp.b.subarray(from, comp.p)); if (code) { const il = gly.short255(); o.u16(il).bytes(ins.take(il)); }
    } body.bytes(o.done()).pad(4);
  }
  at.push(body.n); const loca = new Out(); if (long) loca.u32(...at); else loca.u16(...at.map(v => v / 2)); return { glyf: body.done(), loca: loca.done(), left };
}

export function unpack(b) { // .woff2 → its tables
  if (b.toString('latin1', 0, 4) !== 'wOF2') throw Error('not a woff2 font'); const r = new In(b, 4), kind = r.u32(); r.p = 12; const n = r.u16(); r.p = 20; const packed = r.u32(); r.p = 48; const list = []; if (kind === 0x74746366) throw Error('font collections are not supported');
  for (let i = 0; i < n; i++) { const f = r.u8(), tag = (f & 63) === 63 ? r.take(4).toString('latin1') : TAGS[f & 63], v = f >> 6, size = r.base128(), glyphs = tag === 'glyf' || tag === 'loca', turned = glyphs ? v !== 3 : v !== 0; list.push({ tag, turned, size, len: turned ? r.base128() : size }); }
  const d = new In(zlib.brotliDecompressSync(b.subarray(r.p, r.p + packed))), T = {}; for (const t of list) { t.data = d.take(t.len); T[t.tag] = t.data; } const g = list.find(t => t.tag === 'glyf'); let left = null; if (g?.turned) { const q = outlines(g.data); T.glyf = q.glyf; T.loca = q.loca; left = q.left; }
  const h = list.find(t => t.tag === 'hmtx'); if (h?.turned) { const count = T.hhea.readUInt16BE(34), glyphs = T.maxp.readUInt16BE(4), q = new In(h.data), f = q.u8(), w = Array.from({ length: count }, () => q.u16()), a = f & 1 ? left.slice(0, count) : Array.from({ length: count }, () => q.i16()), z = f & 2 ? left.slice(count) : Array.from({ length: glyphs - count }, () => q.i16()), o = new Out(); w.forEach((v, i) => o.u16(v, a[i])); z.forEach(v => o.u16(v)); T.hmtx = o.done(); }
  return { kind, T };
}

const sum = b => { let s = 0; const e = b.length & ~3; for (let i = 0; i < e; i += 4) s = (s + b.readUInt32BE(i)) >>> 0; if (b.length & 3) { const t = Buffer.alloc(4); b.copy(t, 0, e); s = (s + t.readUInt32BE(0)) >>> 0; } return s; }, be = t => { const b = Buffer.from(t, 'utf16le'); b.swap16(); return b; };
export function pack({ kind, T }) { // tables → .ttf
  const tags = Object.keys(T).filter(t => t !== 'DSIG').sort((a, b) => a < b ? -1 : 1), n = tags.length, p = Math.floor(Math.log2(n)), head = Buffer.from(T.head); head.writeUInt32BE(0, 8); T = { ...T, head }; const o = new Out().u32(kind).u16(n, 16 << p, p, n * 16 - (16 << p)); let at = 12 + n * 16; for (const t of tags) { o.bytes(Buffer.from(t, 'latin1')).u32(sum(T[t]), at, T[t].length); at += (T[t].length + 3) & ~3; } let where = 0; for (const t of tags) { if (t === 'head') where = o.n; o.bytes(T[t]).pad(4); } const f = o.done(); f.writeUInt32BE((0xB1B0AFBA - sum(f)) >>> 0, where + 8); return f;
}

const WEIGHT = { 100: 'Thin', 200: 'ExtraLight', 300: 'Light', 500: 'Medium', 600: 'SemiBold', 800: 'ExtraBold', 900: 'Black' };
export const faceName = (family, weight) => WEIGHT[weight] ? `${family} ${WEIGHT[weight]}` : family; // how Windows and Office call a face that is neither regular nor bold
export function rename(font, family, bold) { // give the face the plain two-weight name Office looks it up by
  const T = { ...font.T }, style = bold ? 'Bold' : 'Regular', full = bold ? family + ' Bold' : family, ps = (family.replace(/[^\w]/g, '') + '-' + style).slice(0, 63), old = {}; { const r = new In(T.name, 2), n = r.u16(), base = r.u16(); for (let i = 0; i < n; i++) { const [p, , , id, len, off] = [r.u16(), r.u16(), r.u16(), r.u16(), r.u16(), r.u16()]; if (p === 3 && [0, 5, 13, 14].includes(id)) { const s = Buffer.from(T.name.subarray(base + off, base + off + len)); if (!(len & 1)) old[id] = s.swap16().toString('utf16le'); } } }
  const rows = [[0, old[0]], [1, family], [2, style], [3, `${full};embedded`], [4, full], [5, old[5] || 'Version 1.0'], [6, ps], [13, old[13]], [14, old[14]]].filter(q => q[1]), text = new Out(), o = new Out().u16(0, rows.length, 6 + rows.length * 12); for (const [id, t] of rows) { const b = be(t); o.u16(3, 1, 1033, id, b.length, text.n); text.bytes(b); } T.name = Buffer.concat([o.done(), text.done()]);
  const os2 = Buffer.from(T['OS/2']); os2.writeUInt16BE(bold ? 700 : 400, 4); os2.writeUInt16BE((os2.readUInt16BE(62) & ~(1 | 32 | 64)) | (bold ? 32 : 64), 62); T['OS/2'] = os2; const head = Buffer.from(T.head); head.writeUInt16BE((head.readUInt16BE(44) & ~3) | (bold ? 1 : 0), 44); T.head = head; return { kind: font.kind, T };
}
export const metrics = ({ T }) => { const em = T.head.readUInt16BE(18); return { up: T.hhea.readInt16BE(4) / em, down: -T.hhea.readInt16BE(6) / em, gap: T.hhea.readInt16BE(8) / em }; }; // in ems: above and below the line, and extra
export const embeddable = ({ T }) => { const f = T['OS/2'].readUInt16BE(8); return !(f & 2) || !!(f & 12); }; // 2 alone means the maker forbids it

export function office(ttf, { T }, family, bold) { // the wrapper PowerPoint keeps fonts in
  const os2 = T['OS/2'], le = Buffer.alloc(82), head = ttf.readUInt32BE(12 + 16 * [...Array(ttf.readUInt16BE(4)).keys()].find(i => ttf.toString('latin1', 12 + 16 * i, 16 + 16 * i) === 'head') + 8), str = t => { const b = Buffer.from(t, 'utf16le'), n = Buffer.alloc(2); n.writeUInt16LE(b.length); return Buffer.concat([n, b, Buffer.alloc(2)]); };
  const names = Buffer.concat([str(family), str(bold ? 'Bold' : 'Regular'), str('Version 1.0'), str(bold ? family + ' Bold' : family), Buffer.alloc(2)]);
  le.writeUInt32LE(82 + names.length + ttf.length, 0); le.writeUInt32LE(ttf.length, 4); le.writeUInt32LE(0x00020001, 8); le.writeUInt32LE(0, 12); os2.copy(le, 16, 32, 42); le[26] = 1; le[27] = 0; le.writeUInt32LE(bold ? 700 : 400, 28); le.writeUInt16LE(os2.readUInt16BE(8), 32); le.writeUInt16LE(0x504C, 34); for (let i = 0; i < 4; i++) le.writeUInt32LE(os2.readUInt32BE(42 + i * 4), 36 + i * 4); if (os2.readUInt16BE(0) > 0) for (let i = 0; i < 2; i++) le.writeUInt32LE(os2.readUInt32BE(78 + i * 4), 52 + i * 4); le.writeUInt32LE(ttf.readUInt32BE(head + 8), 60);
  return Buffer.concat([le, names, ttf]);
}
