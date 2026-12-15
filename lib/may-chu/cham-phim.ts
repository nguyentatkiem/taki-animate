// Giám khảo chấm cả phim và vòng tự sửa ở trạm Dựng. Chạy trên máy chủ.
// Video mẫu chuẩn (du-lieu/mau-chuan) làm mốc so cho giám khảo, để điểm 90 có nghĩa là "ngang video tốt nhất cùng loại".
import { promises as fs, existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { HE_THONG, loiNhac, rutJson, type AnhGui } from '../ai';
import { apLenh, Lenh } from '../ops';
import { soat } from '../soat';
import { tongGiay, type TPhim } from '../schema';
import { ghepDiem, NGUONG_PHIM, suaTaiCho, TIEU_CHI_PHIM, type DiemMay, type KetChamPhim, type ViecSua } from '../cham-phim';

export const THU_MUC_MAU = () => path.join(process.cwd(), 'du-lieu', 'mau-chuan');
export interface MauChuan { id: string; ten: string; loai: string; diem: number; lyDo: string; loi: string; dai: number; bang: string; dau?: string; tao: number; giamKhao?: { tong: number; luc: number } }
/** Video mẫu chuẩn đã nạp, mới nhất trước. loai: mã công thức hoặc "chung". */
export function dsMauChuan(): MauChuan[] {
  const goc = THU_MUC_MAU(); if (!existsSync(goc)) return [];
  return readdirSync(goc).flatMap(id => { try { return [JSON.parse(readFileSync(path.join(goc, id, 'ghi.json'), 'utf8')) as MauChuan]; } catch { return []; } }).sort((a, b) => b.tao - a.tao);
}
const anhCua = async (tep: string): Promise<AnhGui> => ({ loai: 'image/jpeg', duLieu: (await fs.readFile(tep)).toString('base64') });

const thangTC = () => Object.entries(TIEU_CHI_PHIM).filter(([, t]) => t.boi === 'ai').map(([k, t]) => `- ${k} (${t.ten}, 0 đến ${t.toi}): ${t.mo}.`).join('\n');
export function heThongChamPhim(coMau: boolean): string {
  return `Bạn là giám khảo chấm cả một video hoạt hình giải thích ngắn trước khi đăng. Chấm thật, không nể: người làm phim là một model khác, và điểm 90 trở lên nghĩa là video ngang những video tốt nhất cùng loại trên mạng.
Bạn nhận: ẢNH 3 GIÂY ĐẦU (bốn khung ở 0,3 / 1 / 2 / 3 giây), BẢNG ẢNH MỖI CẢNH (nhãn "Cảnh N" ở dải tối phía trên không thuộc phim), LỜI và DÒNG THỜI GIAN từng cảnh.${coMau ? '\nTrước đó là VIDEO MẪU CHUẨN kèm điểm người dùng đặt cho nó. Dùng nó làm mốc: video đang chấm kém mẫu ở tiêu chí nào thì phải thấp hơn mẫu ở tiêu chí đó.' : ''}
Bạn chỉ chấm các tiêu chí dưới đây; tiếng, độ đa dạng và sự thật đã do máy đo, không chấm lại:
${thangTC()}
THANG CHUNG (quy theo tỉ lệ của trần từng tiêu chí): trên 90% trần là làm tốt, chỉ còn chỗ chỉnh nhỏ; 75 đến 90% là có một hai chỗ người xem sẽ vấp; 55 đến 75% là có lỗi rõ khiến người xem bỏ đi; dưới 55% là hỏng.
Trừ nặng: 3 giây đầu chỉ là tiêu đề tĩnh hoặc cảnh trống; nhân vật đứng yên suốt nhiều cảnh liền; chữ trên hình đọc không kịp hoặc bị che; hình minh họa lạc lời; kết không có câu mời tương tác.
"sua": tối đa 6 việc, việc làm tăng điểm nhiều nhất lên đầu. Mỗi việc ghi tiêu chí (tc), số cảnh nếu có, và việc cụ thể làm được trên tệp phim (đổi máy quay, đổi kiểu hình, đổi động tác, rút ngắn cảnh, đổi câu mở...).
Chỉ trả một đối tượng JSON, không rào mã:
{"mo":0,"kich":0,"hinh":0,"nhip":0,"ket":0,"sua":[{"tc":"mo","canh":1,"viec":"..."}],"nhanXet":"một câu"}`;
}
/** Dòng thời gian từng cảnh cho giám khảo đọc: giây bắt đầu, độ dài, kiểu hình, máy quay, động tác, lời. */
export function dongThoiGian(p: TPhim): string {
  let t = 0;
  return p.canh.map((c, i) => { const s = `Cảnh ${i + 1} (${t.toFixed(1)} giây, dài ${c.dai.toFixed(1)}): ${c.ten}; mẫu ${c.mau}; hình ${c.hinh?.k ?? (c.anh ? 'ảnh thật' : 'nhân vật')}; máy ${c.cam}; ${c.nv.map(v => `${v.id} ${v.dt ?? 'nói'}`).join(', ') || 'không nhân vật'}${c.chu.length ? `; chữ "${c.chu.map(x => x.t).join(' / ')}"` : ''}\n  Lời: ${c.loi.map(l => `${l[0]} (${l[1]}): ${l[2].replace(/\*/g, '')}`).join(' | ')}`; t += c.dai; return s; }).join('\n');
}
type GoiAi = (heThong: string, loi: string, anh?: AnhGui[], model?: string) => Promise<string>;
/** khongMau: không gửi video mẫu làm mốc (dùng khi hiệu chỉnh). loiThay: thay dòng thời gian bằng lời nghe được (video ngoài không có tệp phim). */
export interface DauVaoCham { p: TPhim; bang: string; dau?: string; may: DiemMay; loai: string; model?: string; khongMau?: boolean; loiThay?: string }
export async function chamPhim(ai: GoiAi, d: DauVaoCham): Promise<KetChamPhim> {
  const mau = d.khongMau ? [] : dsMauChuan().filter(m => m.loai === d.loai || m.loai === 'chung').slice(0, 2), anh: AnhGui[] = [], mo: string[] = [];
  for (const [k, m] of mau.entries()) { anh.push(await anhCua(path.join(THU_MUC_MAU(), m.id, m.bang))); mo.push(`VIDEO MẪU CHUẨN ${k + 1} (ảnh thứ ${anh.length}): "${m.ten}", dài ${Math.round(m.dai)} giây, người dùng đặt ${m.diem}/100 vì: ${m.lyDo || 'video tốt nhất cùng loại'}.\nLời: ${m.loi.slice(0, 1200)}`); }
  if (d.dau) anh.push(await anhCua(d.dau));
  anh.push(await anhCua(d.bang));
  const loi = `${mo.length ? mo.join('\n\n') + '\n\n' : ''}VIDEO ĐANG CHẤM: "${d.p.ten}", khổ ${d.p.kho}, ${d.p.canh.length} cảnh, dài ${Math.round(tongGiay(d.p))} giây. ${d.dau ? `Ảnh thứ ${anh.length - 1} là 3 giây đầu, ảnh cuối là bảng ảnh mỗi cảnh.` : 'Ảnh cuối là bảng ảnh mỗi cảnh.'}\nMÁY ĐÃ ĐO: ${d.may.ghi.length ? d.may.ghi.join('; ') : 'không có gì đáng nói'}${d.loiThay ? `\nLỜI CẢ VIDEO (máy nghe lại): ${d.loiThay}` : `\nDÒNG THỜI GIAN:\n${dongThoiGian(d.p)}`}`;
  const r = rutJson(await ai(heThongChamPhim(mau.length > 0), loi, anh, d.model)) as Record<string, unknown>;
  const g = ghepDiem(r, d.may), sua: ViecSua[] = (Array.isArray(r.sua) ? r.sua : []).slice(0, 6).map(x => typeof x === 'string' ? { tc: 'hinh', viec: x } : { tc: String((x as ViecSua).tc ?? 'hinh'), canh: Number((x as ViecSua).canh) || undefined, viec: String((x as ViecSua).viec ?? '') }).filter(x => x.viec);
  return { ...g, sua, nhanXet: String(r.nhanXet ?? '').slice(0, 300) };
}

const TraLoiSua = z.object({ lenh: z.array(Lenh).max(80).default([]), tra: z.string().max(1200).default('') });
/**
 * Sửa tệp phim theo góp ý của giám khảo bằng agent chính của xưởng (cùng bộ lệnh như người dùng ra lệnh trong Studio).
 * Chỉ làm việc sửa được tại chỗ (hình, nhịp, đa dạng). Không đổi lời để khỏi phải lồng tiếng lại; câu mở và kịch bản thì trả về trạm Biên kịch.
 */
export async function suaPhim(ai: GoiAi, p: TPhim, sua: ViecSua[]): Promise<{ phim: TPhim | null; soLenh: number; loi: string[] }> {
  const viec = sua.filter(x => suaTaiCho(x.tc)); if (!viec.length) return { phim: null, soLenh: 0, loi: ['không có việc sửa được tại chỗ'] };
  const yc = `GIÁM KHẢO CHẤM CẢ PHIM YÊU CẦU SỬA (làm hết, bằng "lenh"): ${viec.map(x => `${x.canh ? `cảnh ${x.canh}: ` : ''}${x.viec}`).join('; ')}.
LUẬT KHI SỬA: KHÔNG đổi canh.N.loi và canh.N.tieng (lời đã lồng tiếng), không đổi độ dài cảnh xuống dưới tổng độ dài các câu. Được đổi: cam (máy quay), hinh (kiểu và nội dung hình), nv.N.dt (động tác), nv.N.mat, nv.N.tay, nv.N.cam (đồ cầm tay), chu, chuyen, bc, gio, mau.`;
  let loiTruoc: string[] | undefined;
  for (let lan = 0; lan < 2; lan++) {
    let d; try { d = TraLoiSua.safeParse(rutJson(await ai(HE_THONG, loiNhac(p, Math.max(0, (viec[0].canh ?? 1) - 1), yc, loiTruoc)))); } catch (e) { loiTruoc = [(e as Error).message]; continue; }
    if (!d.success) { loiTruoc = d.error.issues.slice(0, 5).map(i => `${i.path.join('.')}: ${i.message}`); continue; }
    if (d.data.lenh.some(l => /\.(loi|tieng)(\.|$)/.test(l.duong))) { loiTruoc = ['không được sửa lời hay tiếng đã lồng']; continue; }
    const k = apLenh(p, d.data.lenh); if (!k.ok) { loiTruoc = k.loi.slice(0, 5); continue; }
    const bc = soat(k.phim).filter(x => x.loai === 'bc'); if (bc.length) { loiTruoc = bc.slice(0, 4).map(x => `lỗi bố cục: ${x.moTa}`); continue; }
    return { phim: k.phim, soLenh: d.data.lenh.length, loi: [] };
  }
  return { phim: null, soLenh: 0, loi: loiTruoc ?? [] };
}
export { NGUONG_PHIM };
