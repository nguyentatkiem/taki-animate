// Bộ não AI: chọn model theo vai, lưu ở du-lieu/cau-hinh.json; ghi nhật ký từng lần gọi ở du-lieu/nhat-ky-ai.jsonl.
import fs from 'node:fs';
import path from 'node:path';

export const VAI_MODEL = { chung: 'Agent chat và việc nhỏ', viet: 'Biên kịch và viết lớn', cham: 'Giám khảo chấm điểm', nhin: 'Nhìn ảnh, vẽ đồ vật' } as const;
export type VaiModel = keyof typeof VAI_MODEL;
export const MODEL_CHON = ['haiku', 'sonnet', 'opus'] as const;
const TEP = path.join(process.cwd(), 'du-lieu', 'cau-hinh.json'), NHAT_KY = path.join(process.cwd(), 'du-lieu', 'nhat-ky-ai.jsonl');
const MAC_DINH: Record<VaiModel, string> = { chung: process.env.TAKI_ANIMATE_MODEL || 'sonnet', viet: process.env.TAKI_MODEL_VIET || 'opus', cham: process.env.TAKI_MODEL_CHAM || 'opus', nhin: 'opus' };

export function docCauHinh(): Record<VaiModel, string> {
  try { const d = JSON.parse(fs.readFileSync(TEP, 'utf8')); return { ...MAC_DINH, ...Object.fromEntries(Object.entries(d.model ?? {}).filter(([k, v]) => k in VAI_MODEL && MODEL_CHON.includes(v as never))) }; } catch { return { ...MAC_DINH }; }
}
export const modelCua = (vai: VaiModel) => docCauHinh()[vai];
export function ghiCauHinh(m: Partial<Record<VaiModel, string>>) {
  const moi = { ...docCauHinh(), ...Object.fromEntries(Object.entries(m).filter(([k, v]) => k in VAI_MODEL && MODEL_CHON.includes(v as never))) };
  fs.mkdirSync(path.dirname(TEP), { recursive: true }); fs.writeFileSync(TEP, JSON.stringify({ model: moi }, null, 1)); return moi;
}
export interface LanGoi { luc: number; model: string; giay: number; viec: string; ok: boolean; kyTu: number; anh: number }
export function ghiLanGoi(l: LanGoi) { try { fs.mkdirSync(path.dirname(NHAT_KY), { recursive: true }); fs.appendFileSync(NHAT_KY, JSON.stringify(l) + '\n'); } catch { /* nhật ký hỏng không chặn việc chính */ } }
export function docNhatKy(so = 200): LanGoi[] {
  try { return fs.readFileSync(NHAT_KY, 'utf8').trim().split('\n').slice(-so).map(d => JSON.parse(d) as LanGoi).reverse(); } catch { return []; }
}
