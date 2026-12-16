// Ý tưởng các xưởng: mỗi kênh (xưởng) có một sổ đề tài. Bạn ghi tay hoặc nhờ agent đề xuất, bấm "Giao" là đưa sang dây chuyền.
import { z } from 'zod';

export const YTuong = z.object({ id: z.string().regex(/^[a-z0-9]{6,16}$/), kenh: z.string().min(1).max(60), de: z.string().min(3).max(300), nguon: z.enum(['tay', 'agent']), luc: z.number(), daGiao: z.boolean().default(false) });
export type TYTuong = z.infer<typeof YTuong>;
const chuan = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
/** Thêm đề tài vào sổ, bỏ đề trùng (không phân biệt dấu, hoa thường) trong cùng kênh. Trả sổ mới và số đề thêm được. */
export function themYTuong(so: TYTuong[], kenh: string, ds: string[], nguon: TYTuong['nguon'], taoId: () => string, luc = Date.now()): { so: TYTuong[]; them: number } {
  const co = new Set(so.filter(x => x.kenh === kenh).map(x => chuan(x.de))), moi: TYTuong[] = [];
  for (const d of ds.map(s => s.trim()).filter(s => s.length >= 3)) { const c = chuan(d); if (co.has(c)) continue; co.add(c); moi.push({ id: taoId(), kenh, de: d.slice(0, 300), nguon, luc, daGiao: false }); }
  return { so: [...moi, ...so], them: moi.length };
}
/** Lời nhắc agent đề xuất đề tài cho một kênh: tránh trùng các đề đã có. */
export function loiNhacDeXuat(ten: string, mo: string, viDu: string[], daCo: string[], n = 10): string {
  return `KÊNH: ${ten}. NỘI DUNG KÊNH: ${mo}.\nVÍ DỤ ĐỀ TÀI CỦA KÊNH: ${viDu.join('; ')}.\nĐÃ CÓ TRONG SỔ (không lặp lại, không đổi chữ của đề cũ): ${daCo.slice(0, 40).join('; ') || 'chưa có'}.\nĐề xuất ${n} đề tài mới, mỗi đề một câu dưới 120 ký tự, cụ thể tới mức có thể tra cứu nguồn. Trả JSON: {"de": ["...", "..."]}`;
}
export const HE_THONG_DE_XUAT = 'Bạn là biên tập viên kênh video ngắn tiếng Việt. Chỉ đề xuất đề tài có thể kiểm chứng bằng nguồn công khai. Không hứa thu nhập, không chê đối thủ đích danh, không dùng nhân vật có bản quyền hay người nổi tiếng còn sống. Chỉ trả JSON.';
