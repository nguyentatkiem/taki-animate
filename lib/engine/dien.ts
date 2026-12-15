// Diễn theo lời: nhân vật đổi tay, nét mặt, gật hay lắc đầu theo nghĩa của câu đang nói, người nghe có phản ứng.
// Mục đích: hết cảnh "đứng nói" suốt phim. Chỉ đè lên vai đang ở động tác nói hoặc đứng thở; động tác người dùng chọn riêng (chạy, ngồi, cưỡi ngựa...) giữ nguyên.
import type { VaiDien } from './xuong';

const bo = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
/** Nét mặt theo cảm xúc ghi trong kịch bản (cột thứ hai của mỗi câu lời). */
export function matTheoCamXuc(camXuc: string): string | null {
  const c = bo(camXuc);
  if (/ngac|sung sot|bat ngo|soc/.test(c)) return 'ngac';
  if (/lo|bon chon|cang thang|so/.test(c)) return 'lo';
  if (/buon|tiec|that vong|chan nan/.test(c)) return 'buon';
  if (/nghiem|kien quyet|dut khoat/.test(c)) return 'nghiem';
  if (/(^|\s)(tuc|gian|buc)/.test(c)) return 'tuc';
  if (/suy nghi|ban khoan|tham do|tho mo|nghi ngo/.test(c)) return 'nghi';
  if (/hao hung|phan khoi|vui ve|tu hao|hai long|cuoi/.test(c)) return 'cuoi';
  return null;
}
export type KieuCau = 'hoi' | 'cam' | 'phu' | 'dong' | 'chao' | 'so' | 'thuong';
/** Kiểu câu theo chữ: hỏi, cảm thán, phủ định, đồng ý, chào, có số hay từ nhấn, câu thường. */
export function kieuCau(cau: string): KieuCau {
  const c = bo(cau.replace(/\*/g, '')).trim(), v = cau.replace(/\*/g, '').toLowerCase().trim(), het = '(?=[\\s,.!?]|$)';
  if (/^(xin chao|chao|kinh chao)\b/.test(c)) return 'chao';
  if (/\?\s*$/.test(c)) return 'hoi';
  // Dấu phải giữ: "đúng" (đồng ý) và "đừng" (phủ định) bỏ dấu thì như nhau.
  if (new RegExp(`^(không|đừng|chẳng|sai)${het}`).test(v) || /không phải|đừng bao giờ|sai lầm|chưa bao giờ/.test(v)) return 'phu';
  if (new RegExp(`^(đúng rồi|đúng thế|vâng|dạ|ừ|chính xác|được)${het}`).test(v)) return 'dong';
  if (/!\s*$/.test(c)) return 'cam';
  if (/\d|\*/.test(cau)) return 'so';
  return 'thuong';
}
export interface NgCanh { cau: string; camXuc: string; j: number; tien: number; laNguoiNoi: boolean; xNguoiNoi?: number }
/**
 * Vai diễn đã chỉnh theo câu đang nói. j = số thứ tự câu trong cảnh, tien = tiến độ câu 0 đến 1.
 * Người nói: tay và đầu theo kiểu câu, nét mặt theo cảm xúc. Người nghe: quay về phía người nói, gật nhẹ, ngạc nhiên khi câu cảm thán.
 */
export function dienTheoCau<T extends VaiDien & { h?: number }>(n: T, o: NgCanh): T {
  if (n.dt && n.dt !== 'noi' && n.dt !== 'tho') return n;
  const tayTuDo = !n.tay || n.tay === 'buong' || n.tay === 'chi';
  if (o.laNguoiNoi) {
    const k = kieuCau(o.cau), mat = matTheoCamXuc(o.camXuc) ?? n.mat, dau = o.tien < 0.65; // động tác nhấn ở phần đầu câu, cuối câu về tư thế nói
    const r: T = { ...n, mat, dt: 'noi' };
    if (k === 'phu' && dau) r.dt = 'lac';
    else if (k === 'dong' && dau) r.dt = 'gat';
    else if (k === 'chao' && dau) r.dt = 'vay';
    if (tayTuDo) r.tay = k === 'cam' && dau ? 'gio' : k === 'hoi' ? 'hong' : k === 'so' && dau ? 'chi' : k === 'thuong' ? (o.j % 2 ? 'chi' : 'buong') : n.tay ?? 'buong';
    return r;
  }
  if (o.xNguoiNoi === undefined) return n;
  const k = kieuCau(o.cau), r: T = { ...n, h: o.xNguoiNoi >= n.x ? 1 : -1 };
  if ((k === 'cam' || matTheoCamXuc(o.camXuc) === 'ngac') && o.tien > 0.4) r.mat = 'ngac';
  else if (k === 'hoi') r.mat = 'nghi';
  else if (o.tien > 0.5 && o.j % 2 === 0) r.dt = 'gat'; // gật nhẹ ở nửa sau câu, câu cách câu, để không gật liên tục
  else r.dt = 'tho';
  return r;
}
