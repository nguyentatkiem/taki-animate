// Dịch phim sang ngôn ngữ khác: rút mọi chữ người xem thấy hoặc nghe (tên phim, lời, chữ trên hình, hình thông tin, chú thích ảnh),
// gửi AI dịch một lượt theo đúng thứ tự, rồi ghi lại bằng lệnh sửa nên kiểm được và hoàn tác được.
import { goiAI, rutJson } from '../ai';
import { apLenh } from '../ops';
import { TEN_NGON, type TPhim } from '../schema';
import type { TLenh } from '../ops';

interface Muc { duong: string; t: string; toiDa: number }
export function rutChu(p: TPhim): Muc[] {
  const ds: Muc[] = [{ duong: 'ten', t: p.ten, toiDa: 120 }];
  p.canh.forEach((c, i) => {
    c.loi.forEach((l, j) => ds.push({ duong: `canh.${i}.loi.${j}.2`, t: l[2], toiDa: 200 }));
    c.chu.forEach((x, j) => ds.push({ duong: `canh.${i}.chu.${j}.t`, t: x.t, toiDa: 60 }));
    if (c.hinh?.td) ds.push({ duong: `canh.${i}.hinh.td`, t: c.hinh.td, toiDa: 40 });
    c.hinh?.muc.forEach((m, j) => ds.push({ duong: `canh.${i}.hinh.muc.${j}.t`, t: m.t, toiDa: 70 }));
    if (c.anh?.chu) ds.push({ duong: `canh.${i}.anh.chu`, t: c.anh.chu, toiDa: 60 });
  });
  return ds;
}
const HE = (ngon: string) => `Bạn là người dịch phim hoạt hình giải thích. Dịch từng dòng sang ${TEN_NGON[ngon]}. Giữ nghĩa, giữ số liệu và đơn vị, giữ dấu * bao quanh từ nhấn nếu có, giữ tên riêng người Việt. Câu nói phải tự nhiên như người bản xứ nói, ngắn gọn. Mỗi dòng có giới hạn ký tự trong ngoặc vuông, không được vượt. Trả về DUY NHẤT JSON {"dich":["..."]} đúng số dòng, đúng thứ tự.`;
export async function dichPhim(p: TPhim, ngon: string, ai = goiAI): Promise<{ phim: TPhim; soDong: number }> {
  if (!(ngon in TEN_NGON)) throw new Error('Ngôn ngữ chưa hỗ trợ');
  const ds = rutChu(p), kq: string[] = [];
  for (let a = 0; a < ds.length; a += 60) { // chia lô 60 dòng để câu trả lời không bị cắt
    const lo = ds.slice(a, a + 60), r = rutJson(await ai(HE(ngon), lo.map((m, i) => `${i + 1}. [${m.toiDa}] ${m.t}`).join('\n'))) as { dich?: unknown[] };
    if (!Array.isArray(r.dich) || r.dich.length !== lo.length) throw new Error('AI dịch thiếu dòng, thử lại');
    kq.push(...r.dich.map((x, i) => String(x).trim().slice(0, lo[i].toiDa) || lo[i].t));
  }
  const lenh: TLenh[] = ds.map((m, i) => ({ op: 'dat', duong: m.duong, giaTri: kq[i] }));
  // Đổi ngôn ngữ thì tiếng cũ không còn khớp lời: bỏ tiếng để lồng lại bằng giọng đúng ngôn ngữ.
  lenh.push({ op: 'dat', duong: 'ngon', giaTri: ngon }, ...p.canh.map((_, i) => ({ op: 'dat' as const, duong: `canh.${i}.tieng`, giaTri: undefined })));
  const k = apLenh(p, lenh); if (!k.ok) throw new Error('Bản dịch không hợp lệ: ' + k.loi.slice(0, 3).join('; '));
  return { phim: k.phim, soDong: ds.length };
}
