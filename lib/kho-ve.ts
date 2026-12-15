// Phần thuần của kho đồ vật AI vẽ: kiểm mã hình, đặt mã đồ vật, gộp vào kho chung, sổ tay tự học.
// Dùng chung cho máy chủ, giao diện và kiểm thử.
import { KHO, type DoVat, type ManhVe } from './kho';

export interface DoVatAI extends DoVat { tu: 'ai'; tao: number; moTa: string; lan: number; loi: string[] }
export const NHOM_VAT = ['Bán hàng', 'Tiền và số', 'Thiết bị', 'Ý tưởng', 'Lịch sử', 'Máy móc', 'Đồ ăn uống', 'Động vật', 'Kiến trúc', 'Thiên nhiên'] as const;
export const NGUONG_MAU = 8; // hình từ 8 điểm thành mẫu học
export const NGUONG_DAT = 7; // hình dưới 7 điểm không vào kho

const THE_DUOC = new Set(['path', 'rect', 'circle', 'ellipse', 'g']);
/** Kiểm mã hình AI trả về: chỉ các thẻ bộ vẽ hiểu, không chữ, không ảnh, không liên kết, toạ độ nằm trong khung 60x60. Trả danh sách lỗi. */
export function kiemHinh(ve: string, khung = 60): string[] {
  const loi: string[] = [];
  if (!ve.trim()) return ['Hình rỗng'];
  const dai = khung > 60 ? 16000 : 6000; if (ve.length > dai) loi.push(`Mã hình quá dài, tối đa ${dai} ký tự`);
  const the = [...ve.matchAll(/<\/?([a-zA-Z]+)/g)].map(m => m[1].toLowerCase()), la = [...new Set(the.filter(t => !THE_DUOC.has(t)))];
  if (la.length) loi.push(`Thẻ không được dùng: ${la.join(', ')}`);
  if (/url\(|href|<script|on\w+=|javascript:/i.test(ve)) loi.push('Không được dùng liên kết, mã chạy hay url()');
  if (the.filter(t => t !== 'g').length < 2) loi.push('Hình quá ít mảnh, cần từ 2 mảnh');
  const so = [...ve.matchAll(/\b(?:x|y|cx|cy|width|height|r|rx|ry)="(-?[\d.]+)"/g)].map(m => Number(m[1]));
  if (so.some(v => v < -10 || v > khung + 10)) loi.push(`Có toạ độ nằm ngoài khung ${khung}x${khung}`);
  const dsD = [...ve.matchAll(/\bd="([^"]*)"/g)].flatMap(m => [...m[1].matchAll(/-?\d+(?:\.\d+)?/g)].map(x => Number(x[0])));
  if (dsD.some(v => v < -10 || v > khung + 10)) loi.push(`Có điểm của đường nằm ngoài khung ${khung}x${khung}`);
  return loi;
}
/** Mã đồ vật từ tên tiếng Việt: không dấu, gạch nối, có tiền tố ai- để không đè mã kho gốc. */
export function maDoVat(ten: string, daCo: (k: string) => boolean = k => !!KHO.doVat[k]): string {
  const goc = 'ai-' + (ten.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) || 'vat');
  let ma = goc, n = 2; while (daCo(ma)) ma = `${goc}-${n++}`; return ma;
}
/** Gộp đồ vật AI vẽ vào kho chung, để mọi màn, agent và bộ kiểm phim nhận như đồ có sẵn. */
export function gopKhoVe(ds: Record<string, DoVatAI>) { for (const [k, v] of Object.entries(ds)) if (/^ai-[a-z0-9-]{1,40}$/.test(k) && !kiemHinh(v.ve, v.khung).length) KHO.doVat[k] = v; }
/** Bối cảnh AI vẽ: nền 320x180 dùng biến màu phong cách. */
export interface BoiCanhAI extends ManhVe { diem: number; tu: 'ai'; tao: number; moTa: string; loi: string[] }
/** Kiểm mã nền: như kiểm đồ vật nhưng khung 320x180, phải có mảng trời và mảng đất, màu chỉ dùng biến phong cách hoặc none. */
export function kiemNen(ve: string): string[] {
  const loi = kiemHinh(ve, 320).filter(l => !l.startsWith('Mã hình quá dài') && !l.startsWith('Có điểm của đường')); // đường tương đối có số âm hợp lệ
  if (ve.length > 16000) loi.push('Mã hình quá dài, tối đa 16000 ký tự');
  const so = [...ve.matchAll(/\b(?:y|cy|height|ry)="(-?[\d.]+)"/g)].map(m => Number(m[1])); if (so.some(v => v > 200)) loi.push('Có toạ độ dọc nằm ngoài khung 180');
  if (!/var\(--t[12]\)/.test(ve)) loi.push('Thiếu mảng trời hoặc tường var(--t1)');
  if (!/var\(--dat\)/.test(ve)) loi.push('Thiếu mảng đất hoặc sàn var(--dat)');
  const mauLa = [...ve.matchAll(/fill(?:="|:)\s*(#[0-9a-f]{3,8}|rgb[^;"]*)/gi)].map(m => m[1]); if (mauLa.length) loi.push(`Màu phải dùng biến phong cách, không dùng mã màu cứng (${mauLa.slice(0, 3).join(', ')})`);
  if (the(ve) < 6) loi.push('Bối cảnh quá sơ sài, cần từ 6 mảnh');
  return loi;
}
const the = (ve: string) => [...ve.matchAll(/<(path|rect|circle|ellipse)\b/g)].length;
export function maBoiCanh(ten: string, daCo: (k: string) => boolean = k => !!KHO.boiCanh[k]): string { return maDoVat(ten, daCo); }
/** Gộp bối cảnh AI vẽ vào kho chung, để biên kịch, bộ kiểm phim và bộ vẽ nhận như nền có sẵn. */
export function gopBoiCanh(ds: Record<string, BoiCanhAI>) { for (const [k, v] of Object.entries(ds)) if (/^ai-[a-z0-9-]{1,40}$/.test(k) && !kiemNen(v.ve).length) KHO.boiCanh[k] = v; }
/** Biên kịch đặt bc = "moi:<tên nơi>" khi kho chưa có; tách tên ra. */
export const bcMoi = (v?: string) => vatMoi(v);
/** Biên kịch được đặt vat = "moi:<tên vật>" khi kho chưa có; tách tên ra. */
export const vatMoi = (v?: string) => (v && /^moi:/i.test(v) ? v.slice(4).trim().slice(0, 40) : null);

/** Sổ tay tự học: mẫu học theo nhóm (hình từ 8 điểm) và luật rút từ lỗi lặp lại. Lưu dạng chữ thường để model nào cũng đọc được. */
export interface SoTay { luat: Record<string, string[]>; loiCho: Record<string, string[]> }
export function soTayThanhChu(s: SoTay, kho: Record<string, DoVat>): string {
  const nhom = [...new Set([...Object.keys(s.luat), ...Object.values(kho).map(v => v.nhom)])];
  return `# Sổ tay tay nghề vẽ đồ vật\n\nTự sinh bởi TAKI Animate. Hình từ ${NGUONG_MAU} điểm là mẫu học; luật rút từ lỗi giám khảo bắt được nhiều lần.\n\n` + nhom.map(n => {
    const mau = Object.entries(kho).filter(([, v]) => v.nhom === n && v.diem >= NGUONG_MAU).map(([k, v]) => `${v.ten} (${k}, ${v.diem} điểm)`);
    return `## ${n}\nMẫu học: ${mau.join(', ') || 'chưa có'}\nLuật:\n${(s.luat[n] ?? []).map(l => `- ${l}`).join('\n') || '- chưa có'}\nLỗi chờ rút luật: ${(s.loiCho[n] ?? []).length}\n`;
  }).join('\n');
}
/** Chọn mẫu học đưa vào lời vẽ: hình điểm cao nhất cùng nhóm, rồi nhóm khác, tối đa n hình. */
export function mauHoc(nhom: string, kho: Record<string, DoVat>, n = 3): [string, DoVat][] {
  const ds = Object.entries(kho).filter(([, v]) => v.diem >= NGUONG_MAU).sort((a, b) => Number(b[1].nhom === nhom) - Number(a[1].nhom === nhom) || b[1].diem - a[1].diem);
  return ds.slice(0, n);
}
