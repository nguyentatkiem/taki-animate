// Công thức vật lý của các cụm dụng cụ. Hàm thuần theo giây nên tua tới đâu cũng ra đúng một hình; không cần three.js để kiểm thử tính lại được.
export const G = 9.8;
const kep = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// ---------- Đòn bẩy ----------
/** Lực tay cần để bẩy, tính theo phần của sức nặng: tay đòn phía vật chia tay đòn phía tay. */
export const lucBay = (donVat: number, donTay: number) => donVat / donTay;
/** Điểm tựa dời từ giữa thanh về sát vật khi k đi từ 0 tới 1. Trả về hai tay đòn theo phần của cả thanh. */
export const tayDon = (k: number) => { const vat = 0.5 - 0.3 * kep(k); return { vat, tay: 1 - vat }; };
/** Cùng một sức xoay thì cầm càng gần trục càng phải ấn mạnh. k từ 0 (cầm tận đầu) tới 1 (cầm sát trục, còn một phần tư tay đòn). Trả về tay đòn và lực, lấy lúc cầm tận đầu làm 1. */
export const lucXoay = (k: number) => { const tay = 1 - 0.75 * kep(k); return { tay, luc: 1 / tay }; };

// ---------- Ròng rọc ----------
/** Ròng rọc động có n nhánh dây đỡ: lực kéo còn một phần n, dây phải kéo dài gấp n. */
export const rongRoc = (n: number, cao: number) => ({ luc: 1 / n, day: cao * n });

// ---------- Mặt phẳng nghiêng ----------
export const MA_SAT = 0.3;
/** Độ nghiêng của mặt dốc theo mức 0 tới 1: 5 tới 40 độ. */
export const gocDoc = (k: number) => ((5 + 35 * kep(k)) * Math.PI) / 180;
/** Gia tốc trượt xuống; không đủ dốc để thắng ma sát thì bằng 0. */
export const giaTocTruot = (goc: number, mu = MA_SAT, g = G) => Math.max(0, g * (Math.sin(goc) - mu * Math.cos(goc)));
/** Đã trượt được bao xa sau q giây kể từ lúc thả; xuống tới chân dốc thì nằm lại nghi giây rồi thả lại từ đỉnh. */
export function daTruot(goc: number, q: number, dai: number, mu = MA_SAT, nghi = 1.2): number { const a = giaTocTruot(goc, mu); if (a < 1e-6 || q <= 0) return 0; const het = Math.sqrt((2 * dai) / a), u = q % (het + nghi); return Math.min(dai, 0.5 * a * u * u); }

// ---------- Con lắc ----------
/** Chu kỳ chỉ phụ thuộc chiều dài dây, không phụ thuộc quả nặng. */
export const chuKy = (dai: number, g = G) => 2 * Math.PI * Math.sqrt(dai / g);
/** Góc lệch sau q giây, tắt dần vì sức cản không khí. */
export const gocLac = (dai: number, q: number, bien = 0.6, tat = 14, g = G) => bien * Math.exp(-Math.max(0, q) / tat) * Math.cos((2 * Math.PI * q) / chuKy(dai, g));

// ---------- Lực kế ----------
/** Lò xo dãn tỉ lệ với sức nặng (định luật Húc): phần dãn theo mức hút, 1 là Trái Đất. */
export const doDan = (hut: number, dayDu: number) => dayDu * kep(hut);
/** Nhún quanh chỗ cân bằng rồi tắt dần. */
export const nhunLoXo = (q: number, bien: number, chuKyS = 0.7, tat = 0.55) => (q < 0 ? 0 : bien * Math.exp(-q / tat) * Math.sin((2 * Math.PI * q) / chuKyS));

// ---------- Máy ép thủy lực ----------
/** Dầu không nén được: thể tích bên nhỏ tụt bao nhiêu thì bên lớn dâng bấy nhiêu. Lực nhân lên đúng bằng số lần diện tích. */
export function epThuyLuc(rNho: number, rLon: number, tut: number) { const lan = (rLon / rNho) ** 2; return { lan, dang: tut / lan }; }

// ---------- Ánh sáng ----------
/** Khúc xạ ở mặt phân cách (định luật Snell); null là phản xạ toàn phần. */
export const khucXa = (i: number, n1: number, n2: number): number | null => { const s = (n1 * Math.sin(i)) / n2; return Math.abs(s) > 1 ? null : Math.asin(s); };
type V2 = [number, number];
/** Tia phản xạ trên gương có pháp tuyến n: góc tới bằng góc phản xạ. */
export const phanXa = (d: V2, n: V2): V2 => { const c = 2 * (d[0] * n[0] + d[1] * n[1]); return [d[0] - c * n[0], d[1] - c * n[1]]; };
/** Tia khúc xạ dạng vectơ. n hướng về phía tia tới. */
export function beTia(d: V2, n: V2, n1: number, n2: number): V2 | null { const r = n1 / n2, c = -(d[0] * n[0] + d[1] * n[1]), s2 = r * r * (1 - c * c); if (s2 > 1) return null; const k = r * c - Math.sqrt(1 - s2); return [r * d[0] + k * n[0], r * d[1] + k * n[1]]; }
/** Chiết suất bảy màu, đỏ bẻ ít nhất, tím bẻ nhiều nhất. Thủy tinh thật chỉ chênh khoảng 0,02; ở đây nới rộng cho mắt thấy được. */
export const CHIET_SUAT = [1.44, 1.462, 1.484, 1.506, 1.528, 1.55, 1.572];
/** Đường tia đi qua lăng kính (đa giác đỉnh ngược chiều kim đồng hồ): điểm vào, điểm ra và hướng ra. */
export function quaLangKinh(goc: V2, huong: V2, dinh: V2[], n: number): { vao: V2; ra: V2; huong: V2 } | null {
  const cat = (o: V2, d: V2) => { let t0 = 1e9, ph: V2 = [0, 0]; dinh.forEach((a, i) => { const b = dinh[(i + 1) % dinh.length], e: V2 = [b[0] - a[0], b[1] - a[1]], m = d[0] * e[1] - d[1] * e[0]; if (Math.abs(m) < 1e-9) return; const w: V2 = [a[0] - o[0], a[1] - o[1]], t = (w[0] * e[1] - w[1] * e[0]) / m, u = (w[0] * d[1] - w[1] * d[0]) / m; if (t > 1e-6 && t < t0 && u >= 0 && u <= 1) { t0 = t; const l = Math.hypot(...e); ph = [e[1] / l, -e[0] / l]; } }); return t0 < 1e9 ? { p: [o[0] + d[0] * t0, o[1] + d[1] * t0] as V2, n: ph } : null; };
  const a = cat(goc, huong); if (!a) return null; const trong = beTia(huong, a.n, 1, n); if (!trong) return null; const b = cat(a.p, trong); if (!b) return null; const ra = beTia(trong, [-b.n[0], -b.n[1]], n, 1); return ra ? { vao: a.p, ra: b.p, huong: ra } : null;
}

// ---------- Sóng ----------
/** Gợn sóng phát ra cách đây tuoi giây, nhìn từ nguồn đang chạy sang phải với tốc độ v: tâm tụt lại phía sau, bán kính nở theo tốc độ sóng c. */
export const gonSong = (tuoi: number, v: number, c: number) => ({ tam: -v * tuoi, r: c * tuoi });
/** Khoảng cách hai gợn liền nhau ở phía trước và phía sau nguồn. Dồn lại thì nghe cao, giãn ra thì nghe trầm. */
export const buocSong = (v: number, c: number, chuKyS: number) => ({ truoc: (c - v) * chuKyS, sau: (c + v) * chuKyS });

// ---------- Rơi tự do ----------
/** Đã rơi bao xa sau q giây, chạm đất thì dừng. */
export const daRoi = (q: number, cao: number, g = G) => Math.min(cao, 0.5 * g * Math.max(0, q) ** 2);
