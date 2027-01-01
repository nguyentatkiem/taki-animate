// Nhịp hội thoại của phim 3D: câu nào đáp nhanh, câu nào ngập ngừng, đọc nhanh hay chậm, miệng tròn hay bẹt.
// Phần thuần, không cần three.js, nên máy chủ và kiểm thử dùng được.
import type { TCanh } from '../schema';
type Loi = TCanh['loi'][number];
const DAN = /^d(ẫ|a)n/i, NHANH = /hoảng|vội|hốt|cuống|gấp/, GAT = /tức|giận|quát|gắt|bực/, VUI = /vui|hào hứng|mừng|khoái|phấn khởi/, TRAM = /buồn|nghẹn|thất vọng|mệt|khóc|rầu/, NGAP = /lo|ngại|ngượng|xấu hổ|áy náy|ngập|nghi|dò|sững|sốc|choáng/, NHO = /thì thầm|khẽ|nhỏ nhẹ|lẩm bẩm/;
/** Tốc độ đọc riêng của một câu theo cảm xúc. Lời kể giữ nguyên tốc độ của phim. */
export function tocCau(l: Loi): number { const c = l[1].toLowerCase(); return NHANH.test(c) ? 1.1 : GAT.test(c) ? 1.06 : VUI.test(c) ? 1.04 : NHO.test(c) ? 0.94 : TRAM.test(c) ? 0.91 : NGAP.test(c) ? 0.96 : 1; }
/** Độ to riêng của một câu: gắt thì to hơn, thì thầm và buồn thì nhỏ lại. */
export function toCau(l: Loi): number { const c = l[1].toLowerCase(); return GAT.test(c) ? 1.16 : NHANH.test(c) ? 1.1 : NHO.test(c) ? 0.72 : TRAM.test(c) ? 0.85 : 1; }
const bam = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
/** Khoảng nghỉ giữa hai câu liền nhau (giây): đáp nhanh khi gắt hay vội, ngập ngừng khi lo, lặng đi sau câu sốc. */
export function nghiGiua(a: Loi, b: Loi): number {
  const da = DAN.test(a[1]), db = DAN.test(b[1]), ca = a[1].toLowerCase(), cb = b[1].toLowerCase(), lech = ((bam(a[2] + b[2]) % 9) - 4) * 0.01; let n: number;
  if (da && db) n = /[,;:]$/.test(a[2].trim()) ? 0.1 : 0.24;
  else if (da) n = 0.28;
  else if (db) n = 0.34;
  else if (a[0] === b[0]) n = 0.16;
  else if (GAT.test(cb) || NHANH.test(cb)) n = 0.05;
  else if (/^(ừ|dạ|vâng|ơ|hả|gì|thôi|không|đâu|có)(?!\p{L})/iu.test(b[2].trim())) n = 0.1;
  else if (/\?["”]?$/.test(a[2].trim())) n = 0.15;
  else n = 0.2;
  if (!db && a[0] !== b[0] && (NGAP.test(cb) || TRAM.test(cb))) n += 0.26;
  if (/(…|\.\.\.)["”]?$/.test(a[2].trim()) && !GAT.test(cb) && !NHANH.test(cb)) n += 0.22;
  if (/sốc|sững|choáng/.test(ca)) n += 0.18;
  return Math.round(Math.max(0.02, n + lech) * 100) / 100;
}
/** Xếp lại giờ các câu đã lồng tiếng. Cảnh vào bằng kiểu chuyển mềm thì lời cất lên ngay khi hình còn đang chuyển, để tiếng dắt hình qua. */
export function xepThoai(ds: TCanh[]): TCanh[] {
  return ds.map((c, i) => {
    if (!c.tieng?.length || c.tieng.length !== c.loi.length) return c; const mem = (x?: TCanh) => !!x?.chuyen && x.chuyen !== 'Cắt thẳng', sau = ds[i + 1], cuoi = c.loi.at(-1)!;
    let t = i === 0 ? 0.15 : mem(c) ? 0.24 : DAN.test(c.loi[0][1]) ? 0.14 : 0.1;
    const tieng = c.tieng.map((x, j) => { if (j) t += nghiGiua(c.loi[j - 1], c.loi[j]) + (!sau && j === c.loi.length - 1 && c.loi.length > 1 ? 0.2 : 0); const r = { ...x, bd: Math.round(t * 100) / 100 }; t += x.dai; return r; });
    const duoi = !sau ? 1 : (mem(sau) ? 0.2 : 0.16) + (/sốc|sững|choáng|nghẹn|buồn|khóc/.test(cuoi[1].toLowerCase()) ? 0.3 : 0);
    return { ...c, tieng, dai: Math.min(40, Math.max(1.5, Math.ceil((t + duoi) * 10 - 0.001) / 10)) };
  });
}
/** Khuôn miệng của một tiếng Việt: rộng (1 là thường, nhỏ là chúm), cao, có mím môi lúc đầu hay lúc cuối không. */
export function khuonMieng(tu: string): { rong: number; cao: number; dau: boolean; cuoi: boolean } {
  const s = tu.toLowerCase().normalize('NFD').replace(/[\u0300\u0301\u0303\u0309\u0323]/g, '').normalize('NFC').replace(/[^\p{L}]/gu, ''), m = s.match(/^(?:qu|gi(?=[aăâeêoôơuư])|[^aăâeêioôơuưy]*)([aăâeêioôơuưy]+)([^aăâeêioôơuưy]*)$/u), am = m?.[1] ?? 'a', cu = m?.[2] ?? '';
  const chinh = [...am].find(x => 'ăâêôơư'.includes(x)) ?? (am.length > 1 && 'ou'.includes(am[0]) && 'aei'.includes(am[1]) ? am[1] : am[0]);
  const [rong, cao] = 'aăâ'.includes(chinh) ? [1, 1.15] : 'oôu'.includes(chinh) ? [0.58, 1] : 'iyeê'.includes(chinh) ? [1.16, 0.72] : [0.9, 0.85];
  return { rong, cao, dau: /^(m|b|p(?!h))/.test(s), cuoi: /^[mp]$/.test(cu) };
}
/** Miệng của người nói tại giây q trong câu: nội suy đường bao tiếng cho mượt, mím ở phụ âm môi, chúm hay bẹt theo nguyên âm. */
export function miengTai(t: { dai: number; bien: string; tu?: number[] }, cau: string, q: number): { mo: number; rong: number; kin: boolean } {
  const x = q * 20 - 0.5, i = Math.floor(x), so = (k: number) => (Number(t.bien[Math.max(0, Math.min(t.bien.length - 1, k))]) || 0) / 9, bao = so(i) + (so(i + 1) - so(i)) * (x - i), ds = cau.replace(/\*/g, '').split(/\s+/).filter(Boolean);
  if (!t.tu?.length || !ds.length) return { mo: bao, rong: 1, kin: false };
  let j = 0; for (let k = 0; k < t.tu.length; k++) if (q >= t.tu[k]) j = k; const het = t.tu[j + 1] ?? t.dai, tt = q - t.tu[j], h = khuonMieng(ds[Math.min(j, ds.length - 1)]), truoc = j ? khuonMieng(ds[Math.min(j - 1, ds.length - 1)]).rong : 1;
  const kin = (h.dau && tt < 0.07) || (h.cuoi && het - q < 0.07), k = Math.min(1, tt / 0.1); return { mo: kin ? 0 : Math.min(1, bao * h.cao * 1.15), rong: truoc + (h.rong - truoc) * k, kin };
}
/** Những chỗ nhấn trong câu (giây tính từ đầu câu): con số và tiếng đọc to nhất, cách nhau ít nhất 0,7 giây. Tay và đầu nhấn đúng vào đó. */
export function choNhan(t: { dai: number; bien: string; tu?: number[] }, cau: string): number[] {
  const ds = cau.replace(/\*/g, '').split(/\s+/).filter(Boolean); if (!t.tu?.length) return [];
  const diem = t.tu.map((x, j) => { const b = Math.floor(x * 20), to = Math.max(0, ...[...t.bien.slice(b, b + 5)].map(Number)), w = (ds[j] ?? '').toLowerCase(); return { x, d: to + (/\d|^(một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười|trăm|nghìn|triệu|không|chưa|đừng|nhất|hết|cả)[.,!?]*$/.test(w) ? 3 : 0) }; }).filter(x => x.d >= 7).sort((a, b) => b.d - a.d);
  const ra: number[] = []; for (const x of diem) if (ra.every(y => Math.abs(y - x.x) >= 0.7)) ra.push(x.x); return ra.sort((a, b) => a - b);
}
/** Chọn kiểu chuyển vào từng cảnh theo quan hệ với cảnh trước: cùng chỗ thì cắt, sang chỗ khác thì lia, qua ngày thì mờ, hồi tưởng thì nháy sáng. */
export function datChuyen(ds: TCanh[]): TCanh[] {
  let doi = 0; return ds.map((c, i) => {
    const a = ds[i - 1]; if (!a) return c; const noi = (c.bc3 ?? c.bc) !== (a.bc3 ?? a.bc), gio = (c.gio ?? 'ngay') !== (a.gio ?? 'ngay'), loi = (c.loi[0]?.[2] ?? '').toLowerCase(), nhan = c.chu.some(x => x.k === 'nh') && c.chu[0]?.t !== a.chu[0]?.t;
    let k = 'Cắt thẳng';
    if (/lùi lại|nhớ lại|hồi đó|hồi ấy|ngày xưa|năm trước|hồi còn/.test(loi) || (c.bc3 === 'giacmo') !== (a.bc3 === 'giacmo')) k = 'Nháy sáng';
    else if (c.gio === 'dem' && gio) k = 'Tối dần';
    else if (nhan || gio || /(hôm|sáng|trưa|chiều|tối|tuần|tháng|năm|ngày) (sau|đó|ấy)|hôm sau|phút sau|tiếng sau/.test(loi)) k = 'Mờ dần';
    else if (noi) k = doi++ % 2 ? 'Phóng qua' : 'Lia nhanh';
    return { ...c, chuyen: k };
  });
}
/** Chuyển cảnh dài bao lâu (giây). */
export const DAI_CHUYEN_KIEU: Record<string, number> = { 'Lia nhanh': 0.42, 'Phóng qua': 0.46, 'Nháy sáng': 0.5, 'Tối dần': 0.7 };
