// Bộ não AI: chọn model theo vai, lưu ở du-lieu/cau-hinh.json; ghi nhật ký từng lần gọi ở du-lieu/nhat-ky-ai.jsonl.
import fs from 'node:fs';
import path from 'node:path';

export const VAI_MODEL = { chung: 'Agent chat và việc nhỏ', viet: 'Biên kịch và viết lớn', cham: 'Giám khảo chấm điểm', nhin: 'Nhìn ảnh, vẽ đồ vật', viet3d: 'Biên kịch phim 3D' } as const;
export type VaiModel = keyof typeof VAI_MODEL;
export const MODEL_CHON = ['haiku', 'sonnet', 'opus'] as const;
const TEP = path.join(process.cwd(), 'du-lieu', 'cau-hinh.json'), NHAT_KY = path.join(process.cwd(), 'du-lieu', 'nhat-ky-ai.jsonl');
const MAC_DINH: Record<VaiModel, string> = { chung: process.env.TAKI_ANIMATE_MODEL || 'sonnet', viet: process.env.TAKI_MODEL_VIET || 'opus', cham: process.env.TAKI_MODEL_CHAM || 'opus', nhin: 'opus', viet3d: process.env.TAKI_MODEL_VIET_3D || 'sonnet' };

/** Mức nỗ lực cho từng model: tudong là để model tự liệu; cao hơn thì kỹ hơn nhưng chậm và tốn lượt hơn. */
export const MUC_NO_LUC = ['tudong', 'low', 'medium', 'high', 'xhigh', 'max'] as const;
export type MucNoLuc = typeof MUC_NO_LUC[number];
export const TEN_NO_LUC: Record<MucNoLuc, string> = { tudong: 'Tự động', low: 'Thấp', medium: 'Vừa', high: 'Cao', xhigh: 'Rất cao', max: 'Tối đa' };
const docTep = (): { model?: Record<string, string>; noLuc?: Record<string, string> } => { try { return JSON.parse(fs.readFileSync(TEP, 'utf8')); } catch { return {}; } };
export function docNoLuc(): Record<string, MucNoLuc> {
  const d = docTep().noLuc ?? {}; return Object.fromEntries(MODEL_CHON.map(m => [m, (MUC_NO_LUC as readonly string[]).includes(d[m]) ? d[m] as MucNoLuc : 'tudong']));
}
export function ghiNoLuc(m: Record<string, string>) {
  const moi = { ...docNoLuc(), ...Object.fromEntries(Object.entries(m).filter(([k, v]) => MODEL_CHON.includes(k as never) && (MUC_NO_LUC as readonly string[]).includes(v))) };
  fs.mkdirSync(path.dirname(TEP), { recursive: true }); fs.writeFileSync(TEP, JSON.stringify({ ...docTep(), noLuc: moi }, null, 1)); return moi;
}
export function docCauHinh(): Record<VaiModel, string> {
  try { const d = JSON.parse(fs.readFileSync(TEP, 'utf8')); return { ...MAC_DINH, ...Object.fromEntries(Object.entries(d.model ?? {}).filter(([k, v]) => k in VAI_MODEL && MODEL_CHON.includes(v as never))) }; } catch { return { ...MAC_DINH }; }
}
export const modelCua = (vai: VaiModel) => docCauHinh()[vai];
export function ghiCauHinh(m: Partial<Record<VaiModel, string>>) {
  const moi = { ...docCauHinh(), ...Object.fromEntries(Object.entries(m).filter(([k, v]) => k in VAI_MODEL && MODEL_CHON.includes(v as never))) };
  fs.mkdirSync(path.dirname(TEP), { recursive: true }); fs.writeFileSync(TEP, JSON.stringify({ ...docTep(), model: moi }, null, 1)); return moi;
}
export interface TokDung { vao: number; nho: number; ra: number }
export interface LanGoi { tok?: TokDung; luc: number; model: string; giay: number; viec: string; ok: boolean; kyTu: number; anh: number; noLuc?: string; duPhong?: boolean; nguon?: 'chatgpt'; loi?: string }
export function ghiLanGoi(l: LanGoi) { try { fs.mkdirSync(path.dirname(NHAT_KY), { recursive: true }); fs.appendFileSync(NHAT_KY, JSON.stringify(l) + '\n'); } catch { /* nhật ký hỏng không chặn việc chính */ } }
export function docNhatKy(so = 200): LanGoi[] {
  try { return fs.readFileSync(NHAT_KY, 'utf8').trim().split('\n').slice(-so).map(d => JSON.parse(d) as LanGoi).reverse(); } catch { return []; }
}
