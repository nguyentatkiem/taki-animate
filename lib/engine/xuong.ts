// Khung xương 14 khớp và diễn xuất. Tư thế là một bảng góc khớp; động tác là hàm (giây) -> tư thế.
// Vì mọi kiểu vẽ đều "mặc da" lên cùng bộ khớp này, một động tác viết một lần dùng cho mọi kiểu vẽ.
export interface TuThe {
  dx: number; dy: number; nghieng: number; xoay: number; // gốc: dời ngang, nhấc lên, ngả cả người (độ), lật ngang (1 đến -1)
  than: number; dau: number; dauY: number;                // nghiêng thân, nghiêng đầu (độ), hạ đầu
  vaiT: number; khuyuT: number; vaiP: number; khuyuP: number; // tay trái, tay phải trên màn hình (độ, 0 là buông thẳng xuống)
  hangT: number; goiT: number; hangP: number; goiP: number;   // chân trái, chân phải
}
export interface TiLe { dauR: number; vaiY: number; hongY: number; vaiRong: number; hongRong: number; coDai: number; tay: [number, number]; chan: [number, number] }
export type Diem = [number, number];
export interface Khop { dau: Diem; co: Diem; than: Diem; hong: Diem; vaiT: Diem; vaiP: Diem; khuyuT: Diem; khuyuP: Diem; coTayT: Diem; coTayP: Diem; hangT: Diem; hangP: Diem; goiT: Diem; goiP: Diem; coChanT: Diem; coChanP: Diem }
export const TEN_KHOP = ['dau', 'co', 'than', 'hong', 'vaiT', 'vaiP', 'khuyuT', 'khuyuP', 'coTayT', 'coTayP', 'goiT', 'goiP', 'coChanT', 'coChanP'] as const;
export const DAT = 150; // mặt đất trong hệ toạ độ nhân vật 100 x 160

export const DUNG: TuThe = { dx: 0, dy: 0, nghieng: 0, xoay: 1, than: 0, dau: 0, dauY: 0, vaiT: -12, khuyuT: 6, vaiP: 12, khuyuP: -6, hangT: 0, goiT: 0, hangP: 0, goiP: 0 };
/** 20 tư thế tay. om: ôm đầu, xoe: xòe hai tay giải thích, chong: chống cằm suy nghĩ, dem: giơ tay đếm, nguc: đặt tay lên ngực. */
export const TAY: Record<string, Partial<TuThe>> = {
  buong: {}, hong: { vaiT: -52, khuyuT: 112, vaiP: 52, khuyuP: -112 }, chi: { vaiP: 100, khuyuP: -8 }, gio: { vaiP: 155, khuyuP: 12 },
  so: { vaiT: -24, khuyuT: 96, vaiP: 24, khuyuP: -96 }, khoanh: { vaiT: -18, khuyuT: 112, vaiP: 18, khuyuP: -112 }, vay: { vaiP: 150, khuyuP: 20 },
  om: { vaiT: -100, khuyuT: -80, vaiP: 100, khuyuP: 80 }, xoe: { vaiT: -40, khuyuT: -50, vaiP: 40, khuyuP: 50 }, chong: { vaiT: -18, khuyuT: 112, vaiP: 25, khuyuP: 170 },
  dem: { vaiP: 50, khuyuP: 110 }, nguc: { vaiP: 28, khuyuP: -165 },
};
/** Góc vai và khuỷu để bàn tay tới điểm (x, y) tính từ vai của tay đó; ben = phía khuỷu gập ra (1 là phải). Tính theo tay dài 23 + 22 của kiểu Dẻo. */
export function voiTay(x: number, y: number, ben: 1 | -1): [number, number] {
  const a = 23, b = 22, d = Math.max(2, Math.min(a + b - 0.2, Math.hypot(x, y))), do_ = 180 / Math.PI, g0 = Math.atan2(x, y), g1 = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))));
  // Hai cách gập, lấy cách khuỷu chìa ra ngoài người hơn để cẳng tay không vắt qua mặt.
  const vai = Math.sin(g0 + g1) * ben >= Math.sin(g0 - g1) * ben ? g0 + g1 : g0 - g1;
  const kx = Math.sin(vai) * a, ky = Math.cos(vai) * a, h = Math.atan2(x, y), tx = Math.sin(h) * d - kx, ty = Math.cos(h) * d - ky; let kh = (Math.atan2(tx, ty) - vai) * do_; while (kh > 180) kh -= 360; while (kh < -180) kh += 360;
  return [Math.round(vai * do_), Math.round(kh)];
}
/** Hai bàn tay đặt tại hai điểm tính từ giữa ngực (vai cách giữa 12). */
const haiTay = (t: Diem | null, p: Diem | null): Partial<TuThe> => { const r: Partial<TuThe> = {}; if (t) [r.vaiT, r.khuyuT] = voiTay(t[0] + 12, t[1], -1); if (p) [r.vaiP, r.khuyuP] = voiTay(p[0] - 12, p[1], 1); return r; };
Object.assign(TAY, { be: haiTay([-13, 24], [13, 24]), bit: haiTay([-5, -13], [6, -12]), vuot: haiTay([-20, 26], [14, -44]), cao: haiTay([-34, -34], [34, -34]), chitroi: haiTay([-20, 26], [30, -32]), giang: haiTay([-52, -2], [52, -2]), nghe: haiTay([-18, 28], [29, -22]), day: haiTay([34, 6], [46, 0]) });
/** Giây nhân vật bật giật mình trong động tác cúi nhìn rồi giật mình. */
export const MOC_GIAT = 0.5;
/** Giây đồ vật rơi chạm đầu (khớp MOC_ROI ở canh-dien.ts cộng 0,2 giây chờ). */
export const MOC_TRUNG = 0.82;
const KHOA = Object.keys(DUNG) as (keyof TuThe)[];
export const tron = (a: TuThe, b: TuThe, k: number): TuThe => { const r = {} as TuThe, q = Math.max(0, Math.min(1, k)); for (const x of KHOA) r[x] = a[x] + (b[x] - a[x]) * q; return r; };
const sin = Math.sin, abs = Math.abs;
/** 32 động tác. Nhận tư thế nền (đã gồm tư thế tay) và giây, trả tư thế tại giây đó. */
export const DONG_TAC: Record<string, (n: TuThe, t: number) => TuThe> = {
  tho: (n, t) => ({ ...n, dy: sin(t * 3) * 0.7 }),
  di: (n, t) => { const s = sin(t * 9); return { ...n, hangT: 24 * s, hangP: -24 * s, goiT: -20 * Math.max(0, s), goiP: 20 * Math.max(0, -s), vaiT: n.vaiT - 14 * s, vaiP: n.vaiP - 14 * s, dy: -abs(s) * 1.6 }; },
  chay: (n, t) => { const s = sin(t * 14); return { ...n, than: 7, hangT: 38 * s, hangP: -38 * s, goiT: -45 * Math.max(0, s), goiP: 45 * Math.max(0, -s), vaiT: -28 - 34 * s, khuyuT: 78, vaiP: 28 - 34 * s, khuyuP: -78, dy: -abs(s) * 3.2 }; },
  noi: (n, t) => ({ ...n, dau: sin(t * 2.3) * 2.2, dauY: sin(t * 5) * 0.5, dy: sin(t * 3) * 0.6, vaiP: n.vaiP + (n.vaiP < 30 ? 7 + sin(t * 3.1) * 7 : 0), khuyuP: n.khuyuP + (n.vaiP < 30 ? -18 - sin(t * 3.1) * 14 : 0) }),
  gat: (n, t) => ({ ...n, dauY: (sin(t * 7) + 1) * 1.9, dau: sin(t * 3.5) * 1.5 }),
  lac: (n, t) => ({ ...n, dau: sin(t * 8) * 9 }),
  quay: (n, t) => ({ ...n, xoay: Math.cos(t * 2.4) }),
  ngoi: n => ({ ...n, hangT: -66, goiT: 66, hangP: 66, goiP: -66 }),
  cui: (n, t) => { const p = (sin(t * 2.6 - 1.57) + 1) / 2; return { ...n, than: 16 * p, dau: 12 * p, dauY: 6 * p }; },
  nga: (n, t) => { const k = Math.min(1, t / 0.55), e = k * k; return { ...n, nghieng: 84 * e, vaiT: n.vaiT - 120 * e, vaiP: n.vaiP + 120 * e, hangT: -14 * e, hangP: 14 * e }; },
  nhay: (n, t) => { const s = abs(sin(t * 6)), d = 1 - s; return { ...n, dy: -s * 15, vaiT: n.vaiT - 118 * s, vaiP: n.vaiP + 118 * s, hangT: -12 * d, goiT: 24 * d, hangP: 12 * d, goiP: -24 * d }; },
  vay: (n, t) => ({ ...n, vaiP: 150, khuyuP: 18 + sin(t * 11) * 28, dy: sin(t * 3) * 0.6 }),
  // Giật mình: bật lùi, hai tay hất lên trong 0,2 giây đầu cảnh rồi dịu dần trong khoảng 3 giây, người hơi run, còn ngả ra sau. Dùng cho cảnh mở đầu có chuyển động ngay giây đầu.
  giat: (n, t) => { const k = Math.min(1, t / 0.18), r = Math.exp(-Math.max(0, t - 0.18) * 0.9), a = k * (0.35 + 0.65 * r), run = sin(t * 19) * 1.2 * a; return { ...n, than: -9 * a + run * 0.4, dy: -6 * a * r, dauY: -2 * a, dau: run, vaiT: n.vaiT - 50 * a * r, vaiP: n.vaiP + 50 * a * r }; },
  // Cúi nhìn rồi giật mình (cảnh mở đầu có vật): nửa giây đầu cúi đọc, hai tay cầm vật trước ngực, rồi bật giật mình. Giám khảo đo 16/12/2026 đòi nhân vật có hành động trước khi sốc.
  nhingiat: (n, t) => { const doc: TuThe = { ...n, ...TAY.so, than: 5, dau: 3, dauY: 3.5, dy: sin(t * 3) * 0.5 }; return t < MOC_GIAT ? doc : tron(doc, DONG_TAC.giat(n, t - MOC_GIAT), (t - MOC_GIAT) / 0.1); },
  // Bốn động tác cảm xúc của phim dài: đấm tay giận, run sợ, rũ người buồn, rung vai cười; và bị vật rơi trúng đầu.
  dam: (n, t) => { const p = (t * 1.5) % 1, h = p < 0.35 ? p / 0.35 : Math.max(0, 1 - (p - 0.35) / 0.12); return { ...n, vaiT: -28, khuyuT: 100, vaiP: 28 + 112 * h, khuyuP: -100 + 60 * h, than: 5 - 9 * h, dau: sin(t * 22) * 1.4, dy: p > 0.45 && p < 0.55 ? -2 : 0 }; },
  run: (n, t) => ({ ...n, dx: sin(t * 46) * 0.9, than: -3 + sin(t * 1.7) * 2.5, dau: sin(t * 38) * 1.3, dauY: 2.2, goiT: 6 + sin(t * 40) * 3, goiP: -6 - sin(t * 40) * 3 }),
  ru: (n, t) => { const k = Math.min(1, t / 0.7), e = k * (2 - k); return { ...n, than: 11 * e, dau: 15 * e + sin(t * 1.8) * 2, dauY: 6 * e, vaiT: -4 - 6 * e, khuyuT: 0, vaiP: 4 - 14 * e, khuyuP: 0, dy: sin(t * 2) * 0.5 }; },
  cuoirung: (n, t) => { const s = abs(sin(t * 10)); return { ...n, than: -6 + sin(t * 2) * 3, dau: -5 + sin(t * 10) * 2, dy: -s * 2.6, vaiT: n.vaiT - 7 * s, vaiP: n.vaiP + 7 * s }; },
  trungvat: (n, t) => { const q = t - MOC_TRUNG; if (q < 0) return { ...n, dau: sin(t * 3) * 2, dy: sin(t * 3) * 0.6 }; const a = Math.exp(-q * 5), w = Math.exp(-q * 0.6); return { ...n, dy: 5 * a, dauY: 9 * a, than: sin(q * 6) * 9 * w, dau: sin(q * 6 - 0.7) * 13 * w, vaiT: n.vaiT - 40 * w, vaiP: n.vaiP + 40 * w, khuyuT: -30 * w, khuyuP: 30 * w }; },
  // Hành động với đồ vật và nhấn mạnh của kiểu Dẻo: có lấy đà, có quá đà rồi mới dừng.
  be: (n, t) => { const s = sin(t * 5); return { ...n, ...TAY.be, than: -7 + s * 1.5, dau: 4 + s * 3, dy: -abs(s) * 1.4, hangT: 10 * s, hangP: -10 * s, goiT: 8, goiP: -8 }; },
  go: (n, t) => { const a = haiTay([6, 22 + sin(t * 23) * 2.6], [23, 22 + sin(t * 23 + 2.4) * 2.6]); return { ...n, ...a, than: 5 + sin(t * 1.3) * 2, dau: 5 + sin(t * 2.1) * 3, dauY: 1.5 }; },
  demtien: (n, t) => { const p = (t * 3) % 1; return { ...n, ...haiTay([-3, 18], [5 + 11 * p, 16 - sin(p * 3.14) * 9]), than: 3, dau: 7 + sin(t * 2.4) * 4, dauY: 2 }; },
  dapban: (n, t) => { const p = (t * 1.1) % 1, h = p < 0.45 ? sin(p / 0.45 * 1.57) : Math.max(0, 1 - (p - 0.45) / 0.07), va = p > 0.52 ? Math.exp(-(p - 0.52) * 14) : 0; return { ...n, ...haiTay([-24, 22 - 58 * h], [24, 22 - 58 * h]), than: 10 - 17 * h, dauY: 5 * va - 2 * h, dy: -4 * h, dau: sin(t * 40) * 2.5 * va }; },
  chidap: (n, t) => { const p = (t * 1.6) % 1, h = p < 0.25 ? p / 0.25 : Math.exp(-(p - 0.25) * 2.2); return { ...n, ...haiTay([-22, 24], [26 + 28 * h, 6 - 8 * h]), than: -3 + 12 * h, dau: 5 * h - 2, dy: -1.5 * h }; },
  nguong: (n, t) => { const k = Math.min(1, t / 0.5), e = k * (2 - k); return { ...n, ...haiTay([-20, 26], [22, -24]), than: 17 * e + sin(t * 1.6) * 2, dau: 8 * e + sin(t * 2.2) * 4, hangT: -12 * e, goiP: -6 * e }; },
  ngabat: (n, t) => { const k = Math.min(1, t / 0.16), r = Math.exp(-Math.max(0, t - 0.16) * 1.5), a = k * (0.3 + 0.7 * r); return { ...n, ...tron(n, { ...n, ...TAY.cao } as TuThe, a * 1.2), than: -24 * a, dau: -12 * a + sin(t * 26) * 2 * r * k, dy: -11 * a * r, dx: -9 * a, hangP: 34 * a * r, hangT: 12 * a * r, goiP: -22 * a * r }; },
  vuot: (n, t) => { const p = (sin(t * 2.6) + 1) / 2; return { ...n, ...haiTay([-20, 26], [18 - 24 * p, -44 + 3 * p]), than: -3 + sin(t * 1.4) * 2, dau: -6 + 7 * p, dauY: 1.5, dy: sin(t * 4) * 0.9 }; },
  nhunnhay: (n, t) => { const s = sin(t * 7), c = Math.cos(t * 7); return { ...n, ...haiTay([-28, -4 - 26 * s], [28, -4 + 26 * s]), than: 8 * s, dau: -9 * s, dx: 3 * s, dy: -abs(c) * 4, hangT: -8 - 8 * s, hangP: 8 - 8 * s, goiT: 10, goiP: -10 }; },
  day: (n, t) => { const s = sin(t * 5); return { ...n, ...TAY.day, than: 21 + s * 2, dau: 6 + s * 2, dauY: 1, dx: -4 + s * 1.5, hangT: -30 + 8 * s, goiT: 6, hangP: 8 - 8 * s, goiP: -16 }; },
  goidt: (n, t) => ({ ...n, ...haiTay([-22 - 8 * abs(sin(t * 2.2)), 18 - 14 * abs(sin(t * 2.2))], [28, -24]), dau: 7 + sin(t * 2.6) * 3, than: sin(t * 1.5) * 4, dy: sin(t * 4) * 0.8 }),
  nhun: (n, t) => { const s = Math.max(0, sin(t * 3.2)); return { ...n, dy: -1.5 * s, dauY: 1.5 * s, vaiT: n.vaiT - 18 * s, vaiP: n.vaiP + 18 * s, dau: sin(t * 1.6) * 3 }; },
  // Cưỡi ngựa: ngồi dạng chân hai bên lưng ngựa, tay cầm cương phía trước, người nhún theo nhịp phi. Con ngựa do lớp ghép vẽ thêm.
  cuoi: (n, t) => { const s = sin(t * 9); return { ...n, than: 6 + s * 2, dau: -s * 1.5, vaiT: 40, khuyuT: 70, vaiP: 52, khuyuP: 62, hangT: -62, goiT: 74, hangP: -48, goiP: 66, dy: abs(s) * -1.4 }; },
};
const rad = (d: number) => d * Math.PI / 180, huong = (d: number, l: number): Diem => [sin(rad(d)) * l, Math.cos(rad(d)) * l], cong = (a: Diem, b: Diem): Diem => [a[0] + b[0], a[1] + b[1]];
/** Tính vị trí 14 khớp (và hai ổ háng) từ tư thế. Chân thấp nhất luôn chạm đất; nhảy và ngả người do lớp vẽ áp sau. */
export function tinhKhop(p: TuThe, tl: TiLe): Khop {
  const U: Diem = [sin(rad(p.than)), -Math.cos(rad(p.than))], R: Diem = [Math.cos(rad(p.than)), sin(rad(p.than))], nhan = (v: Diem, k: number): Diem => [v[0] * k, v[1] * k];
  const hong: Diem = [50, tl.hongY], than = cong(hong, nhan(U, tl.hongY - tl.vaiY)), co = cong(than, nhan(U, tl.coDai)), dau = cong(cong(co, nhan(U, tl.dauR * 0.85)), [0, p.dauY]);
  const vaiT = cong(than, nhan(R, -tl.vaiRong)), vaiP = cong(than, nhan(R, tl.vaiRong)), hangT: Diem = [50 - tl.hongRong, tl.hongY], hangP: Diem = [50 + tl.hongRong, tl.hongY];
  const khuyuT = cong(vaiT, huong(p.vaiT, tl.tay[0])), khuyuP = cong(vaiP, huong(p.vaiP, tl.tay[0])), coTayT = cong(khuyuT, huong(p.vaiT + p.khuyuT, tl.tay[1])), coTayP = cong(khuyuP, huong(p.vaiP + p.khuyuP, tl.tay[1]));
  const goiT = cong(hangT, huong(p.hangT, tl.chan[0])), goiP = cong(hangP, huong(p.hangP, tl.chan[0])), coChanT = cong(goiT, huong(p.hangT + p.goiT, tl.chan[1])), coChanP = cong(goiP, huong(p.hangP + p.goiP, tl.chan[1]));
  const k: Khop = { dau, co, than, hong, vaiT, vaiP, khuyuT, khuyuP, coTayT, coTayP, hangT, hangP, goiT, goiP, coChanT, coChanP };
  const ha = DAT - Math.max(coChanT[1], coChanP[1]);
  for (const x of Object.values(k) as Diem[]) x[1] += ha;
  return k;
}
/** 6 khẩu hình. Đã lồng tiếng (có mo = độ to của tiếng lúc này, 0 đến 1): tiếng nhỏ thì ngậm miệng, tiếng to thì mở theo nguyên âm của tiếng đang đọc.
 * Chưa lồng tiếng: khớp theo nguyên âm của từng tiếng trong câu, chia đều theo thời lượng câu. */
export type KhauHinh = 'A' | 'E' | 'O' | 'U' | 'M' | 'nghi';
export function khauHinh(cau: string, tiLe: number, mo?: number): KhauHinh {
  const tieng = cau.replace(/\*/g, '').trim().split(/\s+/).filter(Boolean); if (!tieng.length) return 'nghi';
  const buoc = Math.floor(Math.max(0, Math.min(0.999, tiLe)) * tieng.length * 2);
  if (mo !== undefined) { if (mo < 0.24) return 'M'; } else if (buoc % 2) return 'M';
  const s = tieng[buoc >> 1].normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').toLowerCase();
  const h: KhauHinh = /a/.test(s) ? 'A' : /o/.test(s) ? 'O' : /u/.test(s) ? 'U' : /[eiy]/.test(s) ? 'E' : 'M';
  return mo !== undefined && mo < 0.5 && h === 'A' ? 'E' : h; // tiếng vừa phải thì miệng mở hẹp hơn
}
export const chopMat = (t: number, hat: number) => (t + hat * 1.37) % 3.3 < 0.12;

export interface VaiDien { x: number; mat: string; tay: string; vao?: string; dt?: string }
/** lac: góc đung đưa của tóc và vạt váy. ngua: giây của nhịp ngựa phi khi động tác là cưỡi ngựa (không có thì không vẽ ngựa). */
export interface KetQuaDien { tuThe: TuThe; mat: string; mieng: KhauHinh; nham: boolean; x: number; lac: number; ngua?: number }
/** Biên độ đung đưa (độ) theo động tác: chạy, nhảy, cưỡi ngựa lắc mạnh; đứng thở chỉ khẽ lay. */
const LAC: Record<string, [number, number]> = { tho: [1.5, 2.2], noi: [2, 2.6], gat: [2.5, 7], lac: [6, 8], vay: [3, 5], di: [6, 9], chay: [11, 14], nhay: [13, 6], quay: [7, 2.4], ngoi: [1, 2], cui: [5, 2.6], nga: [0, 1], cuoi: [9, 9], giat: [5, 6], nhingiat: [5, 6], nhun: [2.5, 3.2], dam: [5, 9], run: [3, 20], ru: [1.5, 1.8], cuoirung: [5, 10], trungvat: [6, 6], be: [3, 5], go: [1.5, 4], demtien: [1.5, 3], dapban: [8, 7], chidap: [6, 10], nguong: [4, 2.5], ngabat: [9, 7], vuot: [2.5, 2.6], nhunnhay: [11, 7], day: [3, 5], goidt: [3, 2.6] };
/** Diễn xuất của một vai tại giây lt của cảnh. lt = null là tư thế tĩnh lúc dựng. Đi vào xong tự trộn sang động tác chính trong 0,2 giây. */
/** Tư thế trung bình của 5 thời điểm trong 0,2 giây vừa qua: đổi tay, đổi động tác giữa câu thì tay lướt sang chứ không nhảy bậc. */
export function muotTuThe(lay: (luiLai: number) => TuThe): TuThe { const ds = [0, 0.05, 0.1, 0.15, 0.2].map(lay), r = {} as TuThe; for (const x of KHOA) r[x] = ds.reduce((a, t) => a + t[x], 0) / ds.length; return r; }
export function dienXuat(n: VaiDien, lt: number | null, o: { noi?: { cau: string; tiLe: number; mo?: number } | null; hat?: number } = {}): KetQuaDien {
  const nen: TuThe = { ...DUNG, ...(TAY[n.tay] ?? {}) };
  if (lt === null) return n.dt === 'cuoi' ? { tuThe: DONG_TAC.cuoi(nen, 0), mat: n.mat, mieng: 'nghi', nham: false, x: n.x, lac: 0, ngua: 0 } : { tuThe: nen, mat: n.mat, mieng: 'nghi', nham: false, x: n.x, lac: 0 };
  const ma = n.dt ?? (o.noi ? 'noi' : 'tho'), chinh = (DONG_TAC[ma] ?? DONG_TAC.tho)(nen, lt), vao = n.vao ?? 'san';
  const [bien, nhip] = LAC[ma] ?? LAC.tho, lac = bien * sin(lt * nhip - 0.6 + (o.hat ?? 0)); // tóc trễ nhịp so với thân một chút
  let tuThe = chinh, x = n.x;
  if (vao !== 'san' && lt < 1.1) { const tu = vao === 'trai' ? -0.15 : 1.15; x = lt < 0.9 ? tu + (n.x - tu) * (lt / 0.9) : n.x; tuThe = tron(DONG_TAC.di(nen, lt), chinh, (lt - 0.9) / 0.2); }
  return { tuThe, mat: ma === 'nhingiat' && lt < MOC_GIAT ? 'nghi' : n.mat, mieng: o.noi ? khauHinh(o.noi.cau, o.noi.tiLe, o.noi.mo) : 'nghi', nham: chopMat(lt, o.hat ?? 0), x, lac: vao !== 'san' && lt < 0.9 ? LAC.di[0] * sin(lt * LAC.di[1]) : lac, ...(ma === 'cuoi' ? { ngua: lt } : {}) };
}
