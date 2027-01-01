// Kịch bản ánh sáng: câu chuyện buồn vui tới đâu thì nền, độ ấm và độ đậm của màu đi theo tới đó.
// Lý do: đo 42 phim hoạt hình trên YouTube ngày 01/01/2027, độ sáng của họ lên xuống 0,17 trong một phim còn phim của app chỉ 0,10,
// và mặt nhân vật của họ sáng hơn nền 0,07 còn của app ngang bằng nền. Chỉ nền bị hạ, mặt người giữ sáng.
import type { TCanh } from '../schema';
import { laDan, type Cu } from './dao-dien';
/** nen: hạ sáng nền 0 đến 1, số âm là sáng thêm; am: âm là lạnh, dương là ấm; dam: độ đậm của màu, 1 là thường. */
export interface Sac { nen: number; am: number; dam: number }
const THUONG: Sac = { nen: 0.2, am: 0, dam: 1 };
const SAC: Record<string, Sac> = {
  vui: { nen: -0.04, am: 0.2, dam: 1.06 }, cuoi: { nen: -0.08, am: 0.25, dam: 1.08 }, haha: { nen: -0.12, am: 0.3, dam: 1.12 }, tutin: { nen: 0.1, am: 0.25, dam: 1.08 }, yeu: { nen: 0.1, am: 0.45, dam: 1.08 },
  buon: { nen: 0.76, am: -0.85, dam: 0.72 }, khoc: { nen: 0.84, am: -0.95, dam: 0.68 }, met: { nen: 0.52, am: -0.4, dam: 0.84 }, lo: { nen: 0.5, am: -0.4, dam: 0.9 },
  tuc: { nen: 0.66, am: 0.25, dam: 1.1 }, so: { nen: 0.82, am: -0.95, dam: 0.8 }, soc: { nen: 0.72, am: -0.6, dam: 0.9 }, nghiem: { nen: 0.42, am: -0.2, dam: 0.95 }, nghingo: { nen: 0.46, am: -0.25, dam: 0.95 },
};
/** Cảm xúc của câu nói ra nét mặt, dùng khi cú máy không ghi nét mặt. */
export function matTheoLoi(cx: string): string | undefined { const s = cx.toLowerCase(); return /giận|tức|quát|gắt/.test(s) ? 'tuc' : /hốt|hoảng|sốc|choáng/.test(s) ? 'soc' : /ngạc|bất ngờ|sững/.test(s) ? 'ngac' : /buồn|nghẹn|thất vọng/.test(s) ? 'buon' : /khóc/.test(s) ? 'khoc' : /lo|ngại|áy náy|ngượng|xấu hổ/.test(s) ? 'lo' : /sợ|run/.test(s) ? 'so' : /cười to|phá lên|khoái/.test(s) ? 'haha' : /vui|hào hứng|mừng|tươi/.test(s) ? 'cuoi' : /nghi|dò|mỉa/.test(s) ? 'nghingo' : /mệt/.test(s) ? 'met' : /gồng|gắng/.test(s) ? 'chiu' : /nghiêm|dứt khoát|lạnh/.test(s) ? 'nghiem' : undefined; }
/** Những nét mặt cần giữ máy lâu để người xem kịp thấm. */
export const LANG = new Set(['buon', 'khoc']);
const bdLoi = (c: TCanh, j: number) => (c.tieng?.length === c.loi.length ? c.tieng[j].bd : (c.dai * j) / Math.max(1, c.loi.length));
/** Nét mặt chi phối cú máy: ghi ở cú máy trước, rồi cảm xúc câu đang nói, rồi nét mặt chung của người đó trong cảnh. */
export function matCu(c: TCanh, cu: Pick<Cu, 'bd' | 'kt' | 'mat' | 'v'>): string | undefined {
  if (cu.mat) return cu.mat; const t = (cu.bd + cu.kt) / 2; let k = -1; for (let j = 0; j < c.loi.length; j++) if (t >= bdLoi(c, j) - 0.05) k = j;
  const l = c.loi[k]; return (l && !laDan(l[1]) ? matTheoLoi(l[1]) : undefined) ?? c.nv.find(n => n.id === cu.v)?.mat;
}
/** Cảnh rộng kể giờ và nơi chốn nên chỉ nhận bốn phần mười cảm xúc; cú cận nhận đủ. */
const RONG = new Set(['toan', 'hai', 'noi']);
/** Kéo sắc thái về mức thường, k là phần cảm xúc còn giữ. */
export const nhatBot = (s: Sac, k: number): Sac => ({ nen: THUONG.nen + (s.nen - THUONG.nen) * k, am: THUONG.am + (s.am - THUONG.am) * k, dam: THUONG.dam + (s.dam - THUONG.dam) * k });
/** Sắc thái tại giây lt: trung bình các cú máy gần đó, cú càng gần càng nặng. Đèn chuyển dần trong khoảng hai giây chứ không nháy theo chỗ cắt. */
export function sacTai(c: TCanh, ds: Cu[], lt: number): Sac {
  let w = 0; const r: Sac = { nen: 0, am: 0, dam: 0 };
  for (const x of ds) { const xa = Math.max(0, x.bd - lt, lt - x.kt), g = Math.exp(-((xa / 1.3) ** 2)) * Math.min(2.5, x.kt - x.bd), s = nhatBot(SAC[matCu(c, x) ?? ''] ?? THUONG, RONG.has(x.co) ? 0.4 : 1); if (g < 1e-4) continue; w += g; r.nen += s.nen * g; r.am += s.am * g; r.dam += s.dam * g; }
  return w ? { nen: r.nen / w, am: r.am / w, dam: r.dam / w } : THUONG;
}
