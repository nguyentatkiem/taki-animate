// Âm thanh của phim, phần thuần (chạy được cả ở trình duyệt lẫn máy chủ): hồ sơ giọng, khóa của từng câu đã lồng tiếng,
// mốc thời gian câu trong cảnh, luật xếp câu. Phần gọi động cơ giọng và ffmpeg nằm ở lib/may-chu.
import type { TCanh, TDienVien, TPhim } from './schema';

/** Hồ sơ giọng. cao = lệch cao độ tính theo nửa cung so với giọng gốc của động cơ, toc = hệ số nhân thêm vào tốc độ nói của phim. */
export interface HoSoGiong { ten: string; mo: string; gioi: 'nu' | 'nam' | 'tre'; cao: number; toc: number }
export const GIONG: Record<string, HoSoGiong> = {
  ke: { ten: 'Nữ điềm đạm', mo: 'người dẫn chuyện', gioi: 'nu', cao: 0, toc: 1 },
  nutre: { ten: 'Nữ trẻ sáng', mo: 'nhân viên, bạn trẻ', gioi: 'nu', cao: 2, toc: 1.04 },
  nugia: { ten: 'Nữ lớn tuổi', mo: 'cô, bác, bà', gioi: 'nu', cao: -2, toc: 0.92 },
  namtre: { ten: 'Nam trẻ', mo: 'bạn trẻ, shipper', gioi: 'nam', cao: -4, toc: 1.03 },
  namtram: { ten: 'Nam trầm ấm', mo: 'anh, chú, người dẫn chuyện nam', gioi: 'nam', cao: -6, toc: 0.97 },
  namgia: { ten: 'Nam lớn tuổi', mo: 'ông, cố vấn', gioi: 'nam', cao: -7, toc: 0.88 },
  trecon: { ten: 'Trẻ con', mo: 'bé trai, bé gái', gioi: 'tre', cao: 5, toc: 1.06 },
};
export const TEN_GIONG: Record<string, string> = Object.fromEntries(Object.entries(GIONG).map(([k, v]) => [k, v.ten]));
export const TEN_DONG_CO: Record<string, string> = { may: 'Giọng của máy Mac (nghe thử)', http: 'Máy chủ giọng riêng', elevenlabs: 'ElevenLabs (trả phí)' };
export const NHAC: Record<string, { ten: string; tep: string; bai: string }> = {
  kinhdoanh: { ten: 'Kinh doanh, năng động', tep: 'corporate__energizing.mp3', bai: 'Energizing, Kevin MacLeod' },
  vui: { ten: 'Vui tươi', tep: 'upbeat__and-just-like-that.mp3', bai: 'And Just Like That, Bryan Teoh' },
  camhung: { ten: 'Truyền cảm hứng', tep: 'inspirational__from-page-to-practice.mp3', bai: 'From Page to Practice, Bryan Teoh' },
  nhe: { ten: 'Nhẹ nhàng', tep: 'calm__infinite-peace.mp3', bai: 'Infinite Peace, Kevin MacLeod' },
  hungtrang: { ten: 'Hùng tráng', tep: 'dramatic__honor-bound.mp3', bai: 'Honor Bound, Bryan Teoh' },
  suynghi: { ten: 'Suy ngẫm', tep: 'inspirational__adding-the-sun.mp3', bai: 'Adding the Sun, Kevin MacLeod' },
};
export const TEN_NHAC: Record<string, string> = Object.fromEntries(Object.entries(NHAC).map(([k, v]) => [k, v.ten]));
export const TOC_MAC_DINH = 1.15, AM_NHAC_MAC_DINH = 0.5, DAU_CANH = 0.3, NGHI_CAU = 0.18, CUOI_CANH = 0.4, NHIP_BIEN = 20;

const khongDau = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
/** Hồ sơ giọng của một diễn viên. Trường "giong" có thể là mã hồ sơ, hoặc lời tả tự do kiểu "Nam trầm ấm": lời tả được đoán về hồ sơ gần nhất. */
export function giongCua(d: TDienVien): string {
  const g = d.giong ?? ''; if (g in GIONG) return g;
  const s = khongDau(g + ' '), tre = (d.cao ?? 1) < 0.8;
  if (/tre con|be trai|be gai|thieu nhi/.test(s) || (!g && tre)) return 'trecon';
  const gia = /\b(lon tuoi|gia|cu|ong|ba)\b/.test(s);
  if (/\bnam\b/.test(s)) return gia ? 'namgia' : /\b(tram|cham|am)\b/.test(s) ? 'namtram' : 'namtre';
  if (/\bnu\b/.test(s)) return gia ? 'nugia' : /\b(tre|sang|nhanh)\b/.test(s) ? 'nutre' : 'ke';
  return 'ke';
}
export const tocCua = (p: TPhim) => p.tocNoi ?? TOC_MAC_DINH;
export const dongCoCua = (p: TPhim) => p.dongCo ?? 'may';
export const chuDoc = (cau: string) => cau.replace(/\*/g, '').replace(/\s+/g, ' ').trim();

function bam(s: string, hat: number): string { let h = hat >>> 0; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h.toString(16).padStart(8, '0'); }
/** Khóa của một câu đã lồng tiếng: đổi động cơ, giọng, tốc độ hoặc lời là ra khóa khác, nên tiếng cũ tự bị coi là hết hạn. */
export const khoaTieng = (dongCo: string, giong: string, toc: number, cau: string) => { const s = `${dongCo}|${giong}|${toc.toFixed(2)}|${chuDoc(cau)}`; return bam(s, 2166136261) + bam(s, 374761393); };
export const khoaCua = (p: TPhim, c: TCanh, j: number) => { const d = p.dienVien.find(x => x.id === c.loi[j][0]) ?? p.dienVien[0]; return khoaTieng(p.ngon && p.ngon !== 'vi' ? `${dongCoCua(p)}:${p.ngon}` : dongCoCua(p), giongCua(d), tocCua(p), c.loi[j][2]); };

export type TrangTieng = 'khong' | 'chua' | 'cu' | 'du';
const nhoTrang = new WeakMap<TPhim, TrangTieng[]>();
/** Trạng thái lồng tiếng của từng cảnh: không có lời, chưa lồng, tiếng cũ (lời hoặc giọng đã đổi), đủ. */
export function trangTieng(p: TPhim): TrangTieng[] {
  let r = nhoTrang.get(p); if (r) return r;
  r = p.canh.map(c => !c.loi.length ? 'khong' : !c.tieng?.length ? 'chua' : c.tieng.length === c.loi.length && c.tieng.every((t, j) => t.k === khoaCua(p, c, j)) ? 'du' : 'cu');
  nhoTrang.set(p, r); return r;
}
export const coTieng = (p: TPhim, i: number) => trangTieng(p)[i] === 'du';

export interface MocCau { cau: number; tiLe: number; noi: boolean; mo?: number }
/** Tại giây lt của cảnh: đang ở câu nào, đọc được bao nhiêu phần, có ai đang nói không, miệng mở cỡ nào (0 đến 1, chỉ có khi đã lồng tiếng). */
export function mocCau(c: TCanh, lt: number, daLong: boolean): MocCau {
  const n = c.loi.length; if (!n) return { cau: 0, tiLe: 0, noi: false };
  if (!daLong || !c.tieng) { const doan = c.dai / n, cau = Math.min(n - 1, Math.max(0, Math.floor(lt / doan))); return { cau, tiLe: Math.max(0, Math.min(1, (lt - cau * doan) / doan)), noi: true }; }
  let cau = 0; for (let j = 0; j < n; j++) if (lt >= c.tieng[j].bd) cau = j;
  const t = c.tieng[cau], q = (lt - t.bd) / t.dai, noi = q >= 0 && q <= 1;
  const mo = noi ? (Number(t.bien[Math.min(t.bien.length - 1, Math.floor((lt - t.bd) * NHIP_BIEN))]) || 0) / 9 : 0;
  return { cau, tiLe: Math.max(0, Math.min(1, q)), noi, mo };
}
/** Xếp các câu vào cảnh: câu đầu vào sau khi chuyển cảnh xong, giữa hai câu nghỉ một nhịp, cuối cảnh nghỉ 0,4 giây. */
export function xepCau(dai: number[]): { bd: number[]; daiCanh: number } {
  const bd: number[] = []; let t = DAU_CANH;
  for (const d of dai) { bd.push(Math.round(t * 100) / 100); t += d + NGHI_CAU; }
  return { bd, daiCanh: Math.max(1.5, Math.ceil((t - NGHI_CAU + CUOI_CANH) * 10) / 10) };
}
/** Giây kết thúc câu cuối của một cảnh đã lồng tiếng. */
export const hetTieng = (c: TCanh) => (c.tieng?.length ? Math.max(...c.tieng.map(t => t.bd + t.dai)) : 0);
/** Chữ ký của bản trộn tiếng: đổi bất cứ thứ gì nghe được (câu, mốc, nhạc, độ to nhạc) là ra chữ ký khác. */
export function chuKyTron(p: TPhim): string {
  const tr = trangTieng(p); let a = 0; const m: string[] = [p.nhac ?? '', String(p.amNhac ?? AM_NHAC_MAC_DINH)];
  p.canh.forEach((c, i) => { if (tr[i] === 'du') c.tieng!.forEach(t => m.push(`${t.k}@${(a + t.bd).toFixed(2)}`)); a += c.dai; }); m.push(a.toFixed(2));
  const s = m.join(','); return bam(s, 2166136261) + bam(s, 374761393);
}
/** Tự phân giọng: người có lời tả thì theo lời tả, hai người cùng một cảnh không được trùng giọng. Trả về mã diễn viên -> mã giọng cho những người cần đổi. */
export function phanGiong(p: TPhim): Record<string, string> {
  const g: Record<string, string> = Object.fromEntries(p.dienVien.map(d => [d.id, giongCua(d)])), doi: Record<string, string> = {};
  for (const c of p.canh) {
    const nguoi = [...new Set(c.loi.map(l => l[0]))];
    nguoi.forEach((id, j) => { const trung = nguoi.slice(0, j).some(x => g[x] === g[id]); if (!trung) return;
      const dang = new Set(nguoi.filter(x => x !== id).map(x => g[x])), gioi = GIONG[g[id]].gioi, ung = Object.keys(GIONG).filter(k => !dang.has(k));
      const moi = ung.find(k => GIONG[k].gioi === gioi) ?? ung[0]; if (moi) { g[id] = moi; doi[id] = moi; } });
  }
  return doi;
}
