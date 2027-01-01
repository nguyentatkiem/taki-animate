// Nặn khối: mô tả thân người bằng hàm khoảng cách (các khối trộn mềm vào nhau) rồi phủ lưới lên mặt khối.
// Nhờ vậy vai, khuỷu, gối liền mạch như đất nặn, không lộ khớp như ghép hình trụ. Mọi hàm thuần, không giữ trạng thái.
export type V3 = [number, number, number];
export type Khoi = (x: number, y: number, z: number) => number;

export const kep = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const muot = (v: number) => { const k = kep(v); return k * k * (3 - 2 * k); };
export const tron2 = (a: number, b: number, k: number) => { const h = kep(0.5 + (0.5 * (b - a)) / k); return b + (a - b) * h - k * h * (1 - h); };
/** Khối bầu dục. */
export const bau = (c: V3, r: V3): Khoi => (x, y, z) => { const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2], k0 = Math.hypot(a, b, d), k1 = Math.hypot(a / r[0], b / r[1], d / r[2]); return k1 < 1e-6 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1; };
/** Ống nối hai điểm, hai đầu to nhỏ khác nhau; det: bẹp theo trục z. */
export const ong = (a: V3, b: V3, ra: number, rb: number, det = 1): Khoi => {
  const ax = b[0] - a[0], ay = b[1] - a[1], az = (b[2] - a[2]) / det, d2 = ax * ax + ay * ay + az * az || 1e-9;
  return (x, y, z) => { const px = x - a[0], py = y - a[1], pz = (z - a[2]) / det, h = kep((px * ax + py * ay + pz * az) / d2); return Math.hypot(px - ax * h, py - ay * h, pz - az * h) - (ra + (rb - ra) * h); };
};
/** Hộp bo góc. */
export const hopBo = (c: V3, n: V3, r: number): Khoi => (x, y, z) => { const a = Math.abs(x - c[0]) - n[0] + r, b = Math.abs(y - c[1]) - n[1] + r, d = Math.abs(z - c[2]) - n[2] + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(d, 0)) + Math.min(Math.max(a, b, d), 0) - r; };
/** Trộn mềm nhiều khối. */
export const hop = (k: number, ...ds: Khoi[]): Khoi => (x, y, z) => { let d = ds[0](x, y, z); for (let i = 1; i < ds.length; i++) d = tron2(d, ds[i](x, y, z), k); return d; };
export const tru = (a: Khoi, b: Khoi, k = 0.01): Khoi => (x, y, z) => -tron2(-a(x, y, z), b(x, y, z), k);
export const giao = (a: Khoi, b: Khoi, k = 0.01): Khoi => (x, y, z) => -tron2(-a(x, y, z), -b(x, y, z), k);

export interface Luoi { vt: Float32Array; pt: Float32Array; mat: Uint32Array }
/** Phủ lưới (surface nets) lên khối f trong hộp a..b, ô h. */
export function phuLuoi(f: Khoi, a: V3, b: V3, h: number): Luoi {
  const n = a.map((v, i) => Math.ceil((b[i] - v) / h) + 2) as V3, [nx, ny, nz] = n, g = new Float32Array(nx * ny * nz), id = (i: number, j: number, k: number) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) g[id(i, j, k)] = f(a[0] + i * h, a[1] + j * h, a[2] + k * h);
  const o = new Int32Array(g.length).fill(-1), p: number[] = [], m: number[] = [];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let sx = 0, sy = 0, sz = 0, c = 0;
    const thu = (x: number, y: number, z: number, u: number, v: number, w: number) => { const da = g[id(i + x, j + y, k + z)], db = g[id(i + u, j + v, k + w)]; if (da < 0 === db < 0) return; const t = da / (da - db); sx += x + (u - x) * t; sy += y + (v - y) * t; sz += z + (w - z) * t; c++; };
    thu(0, 0, 0, 1, 0, 0); thu(0, 1, 0, 1, 1, 0); thu(0, 0, 1, 1, 0, 1); thu(0, 1, 1, 1, 1, 1);
    thu(0, 0, 0, 0, 1, 0); thu(1, 0, 0, 1, 1, 0); thu(0, 0, 1, 0, 1, 1); thu(1, 0, 1, 1, 1, 1);
    thu(0, 0, 0, 0, 0, 1); thu(1, 0, 0, 1, 0, 1); thu(0, 1, 0, 0, 1, 1); thu(1, 1, 0, 1, 1, 1);
    if (c) { o[id(i, j, k)] = p.length / 3; p.push(a[0] + (i + sx / c) * h, a[1] + (j + sy / c) * h, a[2] + (k + sz / c) * h); }
  }
  const quad = (q: number[], dao: boolean) => { if (q.some(v => v < 0)) return; const [x, y, z, w] = dao ? [q[3], q[2], q[1], q[0]] : q; m.push(x, y, z, x, z, w); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const d = g[id(i, j, k)] < 0;
    if (d !== g[id(i + 1, j, k)] < 0) quad([o[id(i, j - 1, k - 1)], o[id(i, j, k - 1)], o[id(i, j, k)], o[id(i, j - 1, k)]], !d);
    if (d !== g[id(i, j + 1, k)] < 0) quad([o[id(i - 1, j, k - 1)], o[id(i - 1, j, k)], o[id(i, j, k)], o[id(i, j, k - 1)]], !d);
    if (d !== g[id(i, j, k + 1)] < 0) quad([o[id(i - 1, j - 1, k)], o[id(i, j - 1, k)], o[id(i, j, k)], o[id(i - 1, j, k)]], !d);
  }
  const vt = new Float32Array(p), pt = new Float32Array(p.length), e = h * 0.4;
  for (let i = 0; i < p.length; i += 3) {
    let [x, y, z] = [vt[i], vt[i + 1], vt[i + 2]], nxx = 0, nyy = 1, nzz = 0;
    for (let l = 0; l < 3; l++) {
      nxx = f(x + e, y, z) - f(x - e, y, z); nyy = f(x, y + e, z) - f(x, y - e, z); nzz = f(x, y, z + e) - f(x, y, z - e); const q = Math.hypot(nxx, nyy, nzz) || 1; nxx /= q; nyy /= q; nzz /= q;
      if (l < 2) { const d = kep(f(x, y, z), -h / 2, h / 2); x -= nxx * d; y -= nyy * d; z -= nzz * d; }
    }
    vt.set([x, y, z], i); pt.set([nxx, nyy, nzz], i);
  }
  return { vt, pt, mat: new Uint32Array(m) };
}
/** Trọng số bám xương: mỗi đỉnh theo tối đa 4 đoạn xương gần nhất. doan: [mã xương, đầu, cuối, bán kính]. */
export function bamXuong(vt: Float32Array, doan: [number, V3, V3, number][]): { chi: Uint16Array; tl: Float32Array } {
  const n = vt.length / 3, chi = new Uint16Array(n * 4), tl = new Float32Array(n * 4), ds = doan.map(([k, a, b, r]) => [k, ong(a, b, r, r)] as const);
  for (let i = 0; i < n; i++) {
    const w = ds.map(([k, f]) => [k, 1 / Math.pow(Math.max(0, f(vt[i * 3], vt[i * 3 + 1], vt[i * 3 + 2])) + 0.022, 5)] as const).sort((x, y) => y[1] - x[1]).slice(0, 4), s = w.reduce((q, x) => q + x[1], 0);
    w.forEach(([k, v], j) => { chi[i * 4 + j] = k; tl[i * 4 + j] = v / s; });
  }
  return { chi, tl };
}
/** San trọng số giữa các đỉnh kề nhau: chỗ nách, khuỷu gập đều ra chứ không gãy thành nếp nhọn. */
export function lamMem(l: Luoi, q: { chi: Uint16Array; tl: Float32Array }, lan: number): { chi: Uint16Array; tl: Float32Array } {
  const n = l.vt.length / 3, m = Math.max(...q.chi) + 1; let a = new Float32Array(n * m), b = new Float32Array(n * m); const dem = new Float32Array(n);
  for (let i = 0; i < n * 4; i++) a[(i >> 2) * m + q.chi[i]] += q.tl[i];
  for (let t = 0; t < l.mat.length; t += 3) for (let k = 0; k < 3; k++) { dem[l.mat[t + k]]++; }
  for (let v = 0; v < lan; v++) {
    b.fill(0); for (let t = 0; t < l.mat.length; t += 3) for (let k = 0; k < 3; k++) { const x = l.mat[t + k] * m, y = l.mat[t + ((k + 1) % 3)] * m; for (let j = 0; j < m; j++) b[x + j] += a[y + j]; }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) b[i * m + j] = dem[i] ? a[i * m + j] * 0.35 + (b[i * m + j] / dem[i]) * 0.65 : a[i * m + j];
    [a, b] = [b, a];
  }
  const chi = new Uint16Array(n * 4), tl = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { const w = Array.from({ length: m }, (_, j) => [j, a[i * m + j]] as const).sort((x, y) => y[1] - x[1]).slice(0, 4), s = w.reduce((x, y) => x + y[1], 0) || 1; w.forEach(([k, v], j) => { chi[i * 4 + j] = k; tl[i * 4 + j] = v / s; }); }
  return { chi, tl };
}
