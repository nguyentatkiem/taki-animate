// Bước CHỈNH của phim 1 chạm: bạn nói bằng lời ("đổi câu mở", "cho chị Mai cầm máy tính ở cảnh 9"), Agent Đạo diễn đổi tệp phim của việc,
// máy biết lời có đổi không: đổi lời thì lồng tiếng lại (câu không đổi dùng lại tiếng cũ), không đổi lời thì chỉ quay và chấm lại.
// Mỗi lần chỉnh lưu bản trước để hoàn tác. Lời người dùng là ưu tiên: giám khảo vẫn chấm, nhưng ghi rõ đây là bản bạn đã chỉnh.
import { z } from 'zod';
import { goiAI, HE_THONG, loiNhac, rutJson } from '../ai';
import { apLenh, Lenh } from '../ops';
import { soat } from '../soat';
import type { TPhim } from '../schema';
import { doc, layViec, lenhViec, viet } from './day-chuyen';
import { kiemPhimMoi } from './kiem-moi';

export interface LanChinh { luc: number; loi: string; tra: string; buoc: string[]; doiLoi: boolean; tuTram: number; soLenh: number }
const TraLoi = z.object({ tra: z.string().max(1200).default(''), buoc: z.array(z.string().max(200)).max(14).default([]), lenh: z.array(Lenh).min(1).max(80) });
const LUAT = `BẠN ĐANG CHỈNH MỘT PHIM ĐÃ DỰNG THEO LỜI NGƯỜI DÙNG. Trả JSON {"tra":"một câu nói đã đổi gì","buoc":["..."],"lenh":[...]}.
- Làm đúng và đủ điều người dùng nói, không đổi thứ người dùng không nhắc.
- Được đổi lời (canh.N.loi) khi người dùng yêu cầu: mỗi cảnh tối đa 3 câu, câu ngắn đọc được, không ngoặc, không ký hiệu. Đổi lời thì XÓA tiếng cũ của cảnh đó (đặt canh.N.tieng về []), máy sẽ lồng lại.
- Đổi lời thì giữ độ dài cảnh đủ cho lời mới (khoảng 4 tiếng mỗi giây).
- Câu mở là câu đầu của cảnh 1: người xem phải dừng lại trong 3 giây, nêu nghịch lý hay con số cụ thể.
- Không thêm số liệu mới mà phim chưa có; không hứa thu nhập; không chê đối thủ.`;

export const daDoiLoi = (a: TPhim, b: TPhim) => a.canh.length !== b.canh.length || a.canh.some((c, i) => JSON.stringify(c.loi) !== JSON.stringify(b.canh[i].loi)); // đổi chữ, người nói hay giọng điệu đều phải đọc lại

/** Chỉnh phim của một việc bằng lời. Trả lại lần chỉnh và việc đã được cho chạy lại từ trạm phù hợp. */
export async function chinhViec(id: string, loiNhan: string, canh = 0, ai: typeof goiAI = goiAI) {
  const v = layViec(id); if (!v) throw new Error('Không thấy việc này');
  if (v.tt === 'chay' || v.tt === 'cho') throw new Error('Phim đang được dựng, chờ dừng hoặc xong rồi chỉnh');
  const p = await doc<TPhim>(id, 'phim.json'); if (!p || v.tram[4].tt !== 'xong') throw new Error('Phim chưa qua trạm Đạo diễn, chưa có gì để chỉnh');
  let loiTruoc: string[] | undefined, moi: TPhim | null = null, d: z.infer<typeof TraLoi> | null = null;
  for (let lan = 0; lan < 2 && !moi; lan++) {
    let r; try { r = TraLoi.safeParse(rutJson(await ai(HE_THONG, `${loiNhac(p, Math.max(0, Math.min(p.canh.length - 1, canh)), loiNhan, loiTruoc)}\n\n${LUAT}`, [], undefined, { nhanh: true }))); } catch (e) { loiTruoc = [(e as Error).message]; continue; }
    if (!r.success) { loiTruoc = r.error.issues.slice(0, 5).map(i => `${i.path.join('.')}: ${i.message}`); continue; }
    const k = apLenh(p, r.data.lenh); if (!k.ok) { loiTruoc = k.loi.slice(0, 5); continue; }
    const kp = kiemPhimMoi(k.phim); if (!kp.ok) { loiTruoc = kp.loi.slice(0, 5); continue; }
    const bc = soat(kp.phim).filter(x => x.loai === 'bc'); if (bc.length) { loiTruoc = bc.slice(0, 4).map(x => `lỗi bố cục: ${x.moTa}`); continue; }
    moi = kp.phim; d = r.data;
  }
  if (!moi || !d) throw new Error(`Agent Đạo diễn chưa chỉnh được: ${(loiTruoc ?? []).join('; ')}`);
  // Cảnh nào lời đổi thì bỏ tiếng cũ của cảnh đó, trạm Lồng tiếng chỉ đọc lại những cảnh này.
  moi = { ...moi, canh: moi.canh.map((c, i) => (p.canh[i] && JSON.stringify(c.loi) === JSON.stringify(p.canh[i].loi) ? c : { ...c, tieng: [] })) };
  const doiLoi = daDoiLoi(p, moi), tuTram = doiLoi ? 7 : 8, ls = (await doc<LanChinh[]>(id, 'chinh.json')) ?? [];
  await viet(id, `phim-truoc-chinh-${ls.length + 1}.json`, p); await viet(id, 'phim.json', moi);
  const l: LanChinh = { luc: Date.now(), loi: loiNhan.slice(0, 600), tra: d.tra, buoc: d.buoc, doiLoi, tuTram, soLenh: d.lenh.length };
  await viet(id, 'chinh.json', [...ls, l]);
  const vv = await lenhViec(id, 'chayLai', { tram: tuTram });
  vv.nhatKy.push({ luc: Date.now(), tram: tuTram, chu: `Bạn chỉnh bằng lời: "${loiNhan.slice(0, 160)}". Agent Đạo diễn đổi ${d.lenh.length} chỗ${doiLoi ? ', lời đổi nên lồng tiếng lại' : ', lời giữ nguyên nên chỉ quay lại'}` });
  return { lan: l, viec: vv };
}

/** Hoàn tác lần chỉnh cuối: trả tệp phim về bản trước rồi quay lại từ trạm phù hợp. */
export async function hoanTac(id: string) {
  const v = layViec(id); if (!v) throw new Error('Không thấy việc này');
  if (v.tt === 'chay' || v.tt === 'cho') throw new Error('Phim đang được dựng, chờ dừng hoặc xong rồi hoàn tác');
  const ls = (await doc<LanChinh[]>(id, 'chinh.json')) ?? []; if (!ls.length) throw new Error('Chưa có lần chỉnh nào');
  const cu = await doc<TPhim>(id, `phim-truoc-chinh-${ls.length}.json`); if (!cu) throw new Error('Không thấy bản trước lần chỉnh');
  const l = ls[ls.length - 1]; await viet(id, 'phim.json', cu); await viet(id, 'chinh.json', ls.slice(0, -1));
  const vv = await lenhViec(id, 'chayLai', { tram: l.tuTram }); vv.nhatKy.push({ luc: Date.now(), tram: l.tuTram, chu: `Bạn hoàn tác lần chỉnh "${l.loi.slice(0, 120)}"` });
  return { viec: vv };
}
