// Góc máy, góc nền, hiệu ứng gây cười và người qua lại của một cảnh. Hàm thuần, mọi thứ máy tự vẽ, không gọi AI.
import { chiemCho } from '../hinh-dong';
import type { TCanh } from '../schema';

/** Cỡ cảnh: toàn (thấy cả người và nền), trung (mặc định), cận (mặt đầy khung). */
export const TEN_CO_CANH: Record<string, string> = { toan: 'Toàn cảnh', trung: 'Trung cảnh', can: 'Cận mặt' };
/** Góc nền: phóng s lần quanh điểm (x, NEO_NEN) của nền 320 x 180, lat = lật gương. */
export const GOC_NEN: Record<string, { ten: string; s: number; x: number; lat?: boolean }> = {
  chinh: { ten: 'Chính diện', s: 1, x: 160 }, trai: { ten: 'Lệch trái, gần', s: 1.45, x: 112 }, phai: { ten: 'Lệch phải, gần', s: 1.45, x: 208 },
  lat: { ten: 'Phía đối diện', s: 1.12, x: 160, lat: true }, sat: { ten: 'Sát vách', s: 1.62, x: 60 }, satlat: { ten: 'Sát vách đối diện', s: 1.62, x: 60, lat: true },
};
/** Neo cao hơn mặt đất (y 135) để góc gần vẫn thấy kệ, cửa sổ, biển hiệu ở nửa trên. */
export const NEO_NEN = 110;
/** Mép trên của mặt đất theo góc nền, tính theo phần chiều cao khung ngang. Đồ vật và người qua đường dựa vào đây để không lơ lửng. */
export const matDat = (goc?: string) => (NEO_NEN + (135 - NEO_NEN) * (GOC_NEN[goc ?? 'chinh'] ?? GOC_NEN.chinh).s) / 180;
/** Nền nhấn thay cho bối cảnh khi cảm xúc lên cao. */
export const TEN_NEN: Record<string, string> = { tia: 'Tia tốc độ', toi: 'Tối quanh, sáng giữa' };
export const TEN_GAG: Record<string, string> = {
  mohoi: 'Vã mồ hôi', hoi: 'Dấu hỏi quanh đầu', than: 'Dấu chấm than', khoi: 'Xì khói tai', mua: 'Mây mưa trên đầu', laplanh: 'Lấp lánh', den: 'Bóng đèn sáng',
  tienbay: 'Tiền mọc cánh bay', vong: 'Sao quay quanh đầu', roi: 'Vật rơi trúng đầu',
};
/** Tiếng động đi kèm từng hiệu ứng và giây kêu. */
export const TIENG_GAG: Record<string, { k: string; t: number }> = { than: { k: 'pop', t: 0.25 }, hoi: { k: 'pop_soft', t: 0.3 }, khoi: { k: 'whoosh', t: 0.4 }, laplanh: { k: 'sparkle_soft', t: 0.3 }, den: { k: 'ding', t: 0.4 }, tienbay: { k: 'coin', t: 0.35 }, roi: { k: 'impact', t: 0.62 }, mua: { k: 'stinger_sad', t: 0.3 } };
/** Giây vật chạm đầu trong hiệu ứng vật rơi. */
export const MOC_ROI = 0.62;

const f = (n: number) => n.toFixed(1), kep = (v: number) => Math.max(0, Math.min(1, v)), sin = Math.sin;
/** Bật ra có nảy: 0 lên quá 1 một chút rồi về 1. */
const nay = (t: number, dai = 0.3) => { const k = kep(t / dai); return k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2; };
const g = (x: number, y: number, s: number, ve: string, xoay = 0, mo = 1) => (s <= 0.02 || mo <= 0.02 ? '' : `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(xoay)}) scale(${s.toFixed(3)})" opacity="${mo.toFixed(2)}">${ve}</g>`);
const HOI = '<path d="M-7 -8 Q-7 -17 1 -17 Q9 -17 9 -9 Q9 -3 1 0 L1 5" fill="none" style="stroke:#1b2433;stroke-width:9px"/><path d="M-7 -8 Q-7 -17 1 -17 Q9 -17 9 -9 Q9 -3 1 0 L1 5" fill="none" style="stroke:#FACC15;stroke-width:4.6px"/><circle cx="1" cy="14" r="3.6" fill="#FACC15"/>';
const THAN = '<path d="M-5 -20 L5 -20 L2.6 3 L-2.6 3Z" fill="#EF4444"/><circle cx="0" cy="11" r="4" fill="#EF4444"/>';
const GIOT = '<path d="M0 -8 Q7 2 5 6 Q0 12 -5 6 Q-7 2 0 -8Z" fill="#7DD3FC"/>';
const TO_TIEN = '<path d="M-12 -2 Q-26 -14 -30 -4 Q-24 2 -12 4Z" fill="#fff"/><path d="M12 -2 Q26 -14 30 -4 Q24 2 12 4Z" fill="#fff"/><rect x="-13" y="-7" width="26" height="15" rx="2" fill="#4ADE80"/><circle cx="0" cy="0.5" r="4.2" fill="#DCFCE7"/>';
const SAO = '<path d="M0 -9 L2.6 -3 L9 -2.6 L4 1.6 L5.8 8 L0 4.4 L-5.8 8 L-4 1.6 L-9 -2.6 L-2.6 -3Z" fill="#FACC15"/>', LANH = '<path d="M0 -10 Q1.4 -1.4 10 0 Q1.4 1.4 0 10 Q-1.4 1.4 -10 0 Q-1.4 -1.4 0 -10Z" fill="#FDE047"/>';
const KHOI = '<circle cx="0" cy="0" r="6" fill="#F1F5F9"/><circle cx="7" cy="-3" r="5" fill="#F1F5F9"/><circle cx="4" cy="4" r="4.5" fill="#F1F5F9"/>';
const DEN = '<circle cx="0" cy="-4" r="11" fill="#FDE047"/><path d="M-5 6 L5 6 L4 13 L-4 13Z" fill="#94A3B8"/><path d="M-4 -4 L-1 1 L1 -4 L4 1" fill="none" style="stroke-width:1.4px"/>';
const MAY = '<path d="M-26 6 Q-34 -8 -18 -10 Q-12 -22 2 -16 Q16 -22 20 -8 Q34 -6 26 6Z" fill="#94A3B8"/>';

/**
 * Hình của một hiệu ứng trong ô nhân vật 100 x 160. (dx, dy, r) là tâm và bán kính đầu, lt là giây từ lúc hiệu ứng bắt đầu.
 * vat: hình đồ vật 60 x 60 cho hiệu ứng vật rơi.
 */
export function veGag(k: string, lt: number, dx: number, dy: number, r: number, vat = ''): string {
  if (lt < 0) return ''; const s = r / 30, tren = dy - r;
  if (k === 'mohoi') return [0, 1, 2].map(i => { const p = (lt * 0.85 + i * 0.37) % 1, ben = i % 2 ? -1 : 1; return g(dx + ben * r * (0.92 + p * 0.35), dy - r * 0.55 + p * p * r * 1.7, s * 0.75 * nay(lt - i * 0.12), GIOT, ben * -12, p > 0.75 ? (1 - p) * 4 : 1); }).join('');
  if (k === 'hoi') return [[-1.25, -0.35, 0.8], [0.05, -1.5, 1.05], [1.3, -0.4, 0.9]].map(([a, b, c], i) => g(dx + a * r, dy + b * r + sin(lt * 3 + i * 2) * 2.4, s * c * nay(lt - i * 0.16), HOI, sin(lt * 2.4 + i) * 10 + a * 8)).join('');
  if (k === 'than') return [1.2, 1.62].map((a, i) => g(dx + a * r, dy - r * (0.75 - i * 0.12) + (lt < 1.2 ? sin(lt * 42) * 1.6 * (1.2 - lt) : 0), s * (1.25 - i * 0.2) * nay(lt - i * 0.09, 0.22), THAN, a * 14)).join('');
  if (k === 'khoi') return [-1, 1].flatMap(ben => [0, 1, 2].map(i => { const p = (lt * 1.5 + i / 3) % 1; return g(dx + ben * r * (1.05 + p * 0.95), dy - r * 0.1 - p * r * 0.75, s * (0.35 + p * 0.75), KHOI, 0, lt < i * 0.15 ? 0 : 1 - p); })).join('');
  if (k === 'mua') { const y = tren - r * 0.55, e = nay(lt, 0.45); return Array.from({ length: 5 }, (_, i) => { const p = (lt * 1.7 + i * 0.23) % 1; return g(dx + (i - 2) * r * 0.32, y + 6 * s + p * r * 1.5, s * 0.36 * e, GIOT, 0, 1 - p); }).join('') + g(dx + sin(lt * 1.3) * 3, y, s * 0.95 * e, MAY); }
  if (k === 'laplanh') return [[-1.35, -0.7], [1.3, -0.9], [-0.9, -1.45], [1.55, 0.1], [0.4, -1.6]].map(([a, b], i) => g(dx + a * r, dy + b * r, s * 0.8 * Math.max(0, sin(lt * 4.2 + i * 1.7)) * kep(lt * 4), LANH, lt * 40)).join('');
  if (k === 'den') { const e = nay(lt, 0.35), y = tren - r * 0.62; return (lt > 0.3 ? Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4 + 0.4, d = 17 + sin(lt * 8) * 1.5; return `<path d="M${f(dx + Math.cos(a) * d * s)} ${f(y - 4 * s + sin(a) * d * s)} L${f(dx + Math.cos(a) * (d + 6) * s)} ${f(y - 4 * s + sin(a) * (d + 6) * s)}" fill="none" style="stroke:#F59E0B;stroke-width:${f(2.6 * s)}px"/>`; }).join('') : '') + g(dx, y, s * e, DEN); }
  if (k === 'tienbay') return [0, 1, 2, 3].map(i => { const p = (lt * 0.42 + i * 0.27) % 1, ben = i % 2 ? 1 : -1; return g(dx + ben * r * (0.75 + p * 1.1) + sin(lt * 4 + i) * 3, dy + r * 1.3 - p * r * 3.6, s * (0.62 + 0.12 * sin(lt * 18 + i)) * nay(lt - i * 0.15), TO_TIEN, ben * 10 + sin(lt * 5 + i) * 8, p > 0.8 ? (1 - p) * 5 : 1); }).join('');
  if (k === 'vong') return [0, 1, 2, 3].map(i => { const a = lt * 4.4 + i * Math.PI / 2; return g(dx + Math.cos(a) * r * 1.15, tren - r * 0.12 + sin(a) * r * 0.26, s * (0.62 + 0.16 * sin(a)) * nay(lt), SAO, lt * 90); }).join('');
  if (k === 'roi') { // rơi nhanh dần, chạm đầu, nảy sang bên rồi rơi xuống đất
    const c = 0.95 * s, o = (x: number, y: number, xoay: number, mo = 1) => g(x, y, c, `<g transform="translate(-30 -30)">${vat}</g>`, xoay, mo);
    if (lt < MOC_ROI) { const p = lt / MOC_ROI; return o(dx, tren - 14 * s - (1 - p * p) * 150, p * 25); }
    const q = lt - MOC_ROI, x = dx + Math.min(q, 0.8) * r * 2.6, y = Math.min(140, tren - 14 * s - q * 95 + q * q * 330); return o(x, y, 25 + Math.min(q, 0.8) * 190) + (q > 0.15 ? veGag('vong', q - 0.15, dx, dy, r) : '');
  }
  return '';
}

// ---------- Nhịp cắt trong cảnh ----------
export interface Nhip { t: number; co: string; vai?: string }
/** Mốc câu j bắt đầu, theo tiếng đã lồng; chưa lồng thì chia đều thời lượng. */
const dauCau = (c: TCanh, j: number) => c.tieng?.[j]?.bd ?? (c.dai * j) / Math.max(1, c.loi.length);
/**
 * Các cỡ cảnh nối nhau trong một cảnh, để hình không đứng một khung quá lâu.
 * Cảnh nhiều câu: cắt theo người nói. Cảnh một câu dài từ 3,4 giây: cắt một nhát ở đầu tiếng gần giữa câu. Cảnh có hình thông tin giữ một khung.
 */
export function nhipCat(c: TCanh): Nhip[] {
  const dau: Nhip = { t: 0, co: c.co ?? 'trung', vai: c.loi[0]?.[0] };
  if (chiemCho(c.hinh) || c.tach || c.clip || c.anh || !c.nv.length || c.chu.some(u => u.k === 'cg') || c.mau === 'So sánh kích thước') return [{ ...dau, co: 'trung' }];
  const r = [dau], xa = (t: number) => t - r[r.length - 1].t >= 1.3 && c.dai - t >= 1;
  c.loi.forEach((l, j) => { const t = dauCau(c, j); if (j && l[0] !== c.loi[j - 1][0] && xa(t)) r.push({ t, co: c.nv.some(n => n.id === l[0]) ? 'can' : 'trung', vai: l[0] }); });
  if (r.length === 1 && c.dai >= 3.4) {
    const moc = (c.tieng?.[0]?.tu ?? []).map(x => c.tieng![0].bd + x), giua = c.dai * 0.5, t = moc.length ? moc.reduce((a, b) => (Math.abs(b - giua) < Math.abs(a - giua) ? b : a)) : giua;
    if (xa(t)) r.push({ t, co: dau.co === 'can' ? 'trung' : 'can', vai: dau.vai });
  }
  return r;
}
export const nhipLuc = (ds: Nhip[], lt: number) => ds.reduce((a, b) => (lt >= b.t ? b : a), ds[0]);

/** Kẹp dời hình để lớp nền phóng to luôn phủ kín khung, không hở mép. */
export function phuKin(m: { s: number; dx: number; dy: number; r: number; ox: number; oy: number }, W: number, H: number) {
  const le = 0.02 + Math.abs(m.r) * 0.6, s = Math.max(m.s, 1 + le * 2), kepT = (d: number, o: number, L: number) => Math.max((1 + le / 2) * L - (o + (L - o) * s), Math.min(-le / 2 * L - (o - o * s), d));
  return { ...m, s, dx: kepT(m.dx, m.ox, W), dy: kepT(m.dy, m.oy, H) };
}
/** Bối cảnh có người qua lại phía sau. */
export const CO_NGUOI_QUA = new Set(['shop', 'pho', 'cho', 'cafe', 'que']);

/** Đồ vật nằm trên bàn khi cảnh có bàn; vật khác vẫn đứng dưới đất hoặc treo như thường. */
export const TREN_BAN = new Set(['laptop', 'pc', 'mt', 'mayin', 'can', 'ket', 'heo', 'tag', 'hopqua', 'bill', 'so', 'tien', 'vi', 'xu', 'hop', 'chia', 'loa', 'the', 'cup']);
/** Động tác nhấn chỉ diễn trong vài giây đầu rồi trở lại nói bình thường; hành động với đồ vật thì giữ cả cảnh. */
export const DT_NHAN = new Set(['giat', 'ngabat', 'dam', 'dapban', 'chidap', 'run', 'vuot', 'nhay', 'nhunnhay', 'cuoirung', 'nguong']), DAI_NHAN = 2.3;
/** Hướng mặt và con ngươi của kiểu Dẻo tại giây lt: nhìn người đối diện hoặc bảng, thỉnh thoảng liếc về người xem. */
export function huongNhin(lt: number, hat: number, coDich: boolean, noi: boolean): { nhin: number; liec?: [number, number] } {
  const nhip = lt * 0.62 + hat * 0.37, pha = nhip - Math.floor(nhip), raNgoai = noi ? pha > 0.6 && pha < 0.88 : pha > 0.85, mem = (a: number, b: number) => { const d = Math.min(1, Math.min(Math.abs(pha - 0.6), Math.abs(pha - 0.88)) / 0.05); return raNgoai ? b + (a - b) * (1 - d) * 0.5 : a + (b - a) * (1 - d) * 0.5; };
  return { nhin: coDich ? mem(0.85, 0.1) : mem(0.3, -0.12) };
}

/** Màu riêng của từng nơi trong phim dài, để người xem nhận ra đã đổi chỗ: [tường trên, tường dưới, sàn, gỗ, nhấn 1, nhấn 2, sáng]. Nơi không có trong bảng thì theo gói phong cách. */
export const MAU_NOI: Record<string, string[]> = {
  shop: ['#F2B66D', '#FBE3B5', '#D9925A', '#8A4B2A', '#E2553D', '#2F9C95', '#FFF4D2'], kho: ['#7FA3B5', '#A9C3CC', '#B9A58C', '#A8703C', '#E08A3C', '#4F7F93', '#E8F1EE'],
  song: ['#8FD0E8', '#C9ECF2', '#D8B98A', '#8A5A34', '#F08A4B', '#5DAE6B', '#FFFDEB'], pho: ['#6FB7DC', '#B9E0EE', '#8D93A3', '#7A5238', '#EE7B4D', '#3E9C86', '#FFF1BF'],
  cho: ['#F7C66B', '#FCE4A8', '#C98A5C', '#9A5A32', '#E4573D', '#2E9E78', '#FFF6D8'], vanphong: ['#7CC4BC', '#BFE3DA', '#C7A07A', '#8B5E3C', '#F2994A', '#3E8E7E', '#F2FBF6'],
  phonghop: ['#8C9AD0', '#C3CCEA', '#A88B78', '#6E4A3A', '#F2A65A', '#4F67B0', '#F7F6FF'], xuong: ['#D98A6A', '#F0C2A2', '#A97255', '#7B4630', '#E8B04A', '#5F8F8B', '#FFF0DC'],
  nha: ['#F0A8A0', '#FAD9CC', '#C58F6C', '#8C5638', '#E5734F', '#6BA38C', '#FFF5E6'], cafe: ['#A9744F', '#DDB68F', '#8D5B3E', '#5F3A26', '#E9A23B', '#5E8C6A', '#FFEFD0'],
  lop: ['#8CCB9B', '#CDE9CF', '#C99F74', '#8B5E3C', '#F2994A', '#3E8E7E', '#FFFBE6'], que: ['#8FD3EC', '#D3EFF0', '#B9A45E', '#8A5A34', '#EF8E4E', '#58A862', '#FFFBE0'], sankhau: ['#7A2238', '#A63A4A', '#8A4B2A', '#5F2A20', '#F2B134', '#4C6FA8', '#FFE9B8'],
};
/** Đồ vật chỉ nằm trên bàn khi người viết phim tự đặt cảnh có bàn, máy không tự chọn. */
export const TREN_BAN_THEM = new Set([...TREN_BAN, 'dt', 'meo', 'mamcom', 'loa', 'dongho']);
