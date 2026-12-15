// Agent Vẽ bối cảnh: kho chưa có nơi câu chuyện cần (bến sông, ruộng lúa, xưởng may...) thì AI vẽ nền 320x180 cùng kiểu với kho,
// trình duyệt không giao diện chụp hình theo bảng màu mặc định, giám khảo nhìn ảnh chấm thang 10. Tối đa 2 lần vẽ; từ 7 điểm vào kho.
// Màu dùng biến của phong cách (--t1, --t2, --dat, --go, --n1, --n2, --sang) nên bối cảnh mới đổi màu theo mọi gói phong cách như nền có sẵn.
import { existsSync, readFileSync } from 'node:fs';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { goiAI, rutJson } from '../ai';
import { KHO, type ManhVe } from '../kho';
import { gopBoiCanh, kiemNen, maBoiCanh, NGUONG_DAT, type BoiCanhAI } from '../kho-ve';
import { phongCachCua } from '../phongcach';
import { timChrome } from './chrome';
import { modelCua } from './cau-hinh';
import { THU_MUC_KV } from './ve-do-vat';

const TEP_BC = path.join(THU_MUC_KV, 'boi-canh.json');
export const dsBoiCanhAI = (): Record<string, BoiCanhAI> => { try { return JSON.parse(readFileSync(TEP_BC, 'utf8')); } catch { return {}; } };
export function napBoiCanh() { if (existsSync(TEP_BC)) gopBoiCanh(dsBoiCanhAI()); }
napBoiCanh();

let hangGhi = Promise.resolve();
const ghiNoi = (f: () => Promise<void>) => (hangGhi = hangGhi.then(f, f));

/** Chụp nền 320x180 theo bảng màu gói mặc định; nét như bộ vẽ (mảnh class="ko" không viền). Trả PNG base64. */
export async function chupNen(ve: string, mau: string[] = []): Promise<string> {
  const exe = timChrome(); if (!exe) throw new Error('Không tìm thấy trình duyệt không giao diện để chụp hình');
  const g = phongCachCua({ goi: 'vien' }).mau as Record<string, string>, bien = ['t1', 't2', 'dat', 'go', 'n1', 'n2', 'sang'].map(k => `--${k}:${g[k] ?? '#ccc'}`).join(';');
  const svg = (v: string, w: number) => `<svg viewBox="0 0 320 180" width="${w}" height="${w * 180 / 320}" style="${bien}"><g stroke="#1F2937" stroke-width="1.6" stroke-linejoin="round" fill="#ccc">${v}</g></svg>`;
  const html = `<html><head><style>.ko{stroke:none}</style></head><body style="margin:0;background:#fff"><div style="display:flex;flex-direction:column;gap:8px;padding:8px;width:640px">
    ${svg(ve, 640)}${mau.length ? `<div style="display:flex;gap:8px">${mau.map(m => svg(m, 208)).join('')}</div>` : ''}</div></body></html>`;
  const { chromium } = await import('playwright-core');
  const tr = await chromium.launch({ executablePath: exe, headless: true });
  try { const t = await tr.newPage({ viewport: { width: 660, height: 560 } }); await t.setContent(html); return (await t.locator('div').first().screenshot({ type: 'png' })).toString('base64'); }
  finally { await tr.close().catch(() => {}); }
}

const HE_THONG_VE = `Bạn là Agent Vẽ bối cảnh của xưởng phim hoạt hình. Vẽ MỘT bối cảnh (nền phía sau nhân vật) thành mã hình vector khung 320x180, kiểu phẳng, nét đậm, giống các nền mẫu của kho.
LUẬT MÃ HÌNH
- Chỉ dùng thẻ path, rect, circle, ellipse, g. Không text, image, gradient, class khác "ko", url().
- Mảnh đầu tiên: <rect class="ko" x="0" y="0" width="320" height="180" style="fill:var(--t1)"/> (bầu trời hoặc tường).
- Mặt đất hoặc sàn: <rect x="-5" y="135" width="330" height="50" style="fill:var(--dat)"/>. Nhân vật đứng ở dải y 100 đến 160 giữa khung, nên vùng x 90 đến 230, y 70 đến 160 để TRỐNG, chỉ đặt vật thấp hoặc xa.
- Màu chỉ dùng biến: var(--t1) trời hay tường, var(--t2) mảng xa, var(--dat) đất sàn, var(--go) gỗ đồ đạc, var(--n1) var(--n2) điểm nhấn, var(--sang) cửa sổ, đèn, nước sáng. Viết dạng style="fill:var(--x)". Nét trang trí không tô thì fill="none".
- Mảng lớn không cần viền (mây, núi xa, trời) thì thêm class="ko".
- 10 đến 30 mảnh, chi tiết đặt ở hai bên và phía trên; nhận ra ngay đây là nơi nào. Không chữ, không logo.
Chỉ trả JSON: {"ve":"<rect .../>..."}`;
const HE_THONG_CHAM = `Bạn là giám khảo bối cảnh phim hoạt hình. Ảnh trên cùng là bối cảnh mới; hàng dưới là nền mẫu của kho để so kiểu nét.
Chấm thang 10: nhận ra ngay đúng nơi được yêu cầu (4 điểm), bố cục gọn, chừa vùng giữa cho nhân vật đứng, không mảnh lạc chỗ (3 điểm), đúng kiểu phẳng nét đậm như mẫu (3 điểm).
Mỗi lỗi một câu ngắn chỉ rõ chỗ nào và sửa thế nào. Chỉ trả JSON: {"diem":số 0 đến 10,"nhanRa":"nơi bạn nhìn thấy","loi":["..."]}`;

export interface KetVeBc { ma?: string; diem: number; lan: number; loi: string[]; ghi: string[] }
type GoiAi = (h: string, l: string, anh?: { loai: string; duLieu: string }[], model?: string) => Promise<string>;
/** Vẽ một bối cảnh mới. goiAi cho phép dây chuyền đếm số lần gọi AI theo trần của phim. */
export async function veBoiCanh(ten: string, moTa = '', o: { goiAi?: GoiAi; toiDaLan?: number } = {}): Promise<KetVeBc> {
  const ai = o.goiAi ?? goiAI, ghi: string[] = [], mau = Object.entries(KHO.boiCanh).filter(([k]) => !k.startsWith('ai-')).slice(0, 3) as [string, ManhVe][];
  let tot: { ve: string; diem: number; loi: string[] } | null = null, gopY: string[] = [], truoc = '', lan = 0;
  for (lan = 1; lan <= (o.toiDaLan ?? 2); lan++) {
    const loi = `NƠI CẦN VẼ: ${ten}${moTa ? `\nMÔ TẢ: ${moTa}` : ''}\n\nNỀN MẪU CỦA KHO (học kiểu nét và độ chi tiết, không chép):\n${mau.map(([, v]) => `${v.ten}: ${v.ve}`).join('\n')}${truoc ? `\n\nBẢN TRƯỚC:\n${truoc}\nLỖI CẦN SỬA:\n${gopY.map(g => `- ${g}`).join('\n')}` : ''}`;
    const tra = await ai(HE_THONG_VE, loi); // lỗi trần hay hủy của dây chuyền phải nổi lên, không nuốt
    let r: { ve?: string }; try { r = rutJson(tra) as typeof r; } catch { ghi.push(`Lần ${lan}: agent trả sai dạng`); continue; }
    const ve = String(r.ve ?? '').trim().replace(/^<svg[^>]*>|<\/svg>\s*$/gi, '').trim();
    const lk = kiemNen(ve); if (lk.length) { gopY = lk; truoc = ve; ghi.push(`Lần ${lan}: mã hình lỗi: ${lk.join('; ')}`); continue; }
    const anh = await chupNen(ve, mau.map(([, v]) => v.ve));
    const d = rutJson(await ai(HE_THONG_CHAM, `Nơi cần vẽ: ${ten}${moTa ? ` (${moTa})` : ''}`, [{ loai: 'image/png', duLieu: anh }], modelCua('nhin'))) as { diem?: number; nhanRa?: string; loi?: unknown[] };
    const diem = Math.max(0, Math.min(10, Math.round(Number(d.diem) || 0))), ds = (d.loi ?? []).map(String).filter(Boolean).slice(0, 6);
    ghi.push(`Lần ${lan}: ${diem}/10${d.nhanRa ? `, giám khảo thấy "${d.nhanRa}"` : ''}${ds.length ? `; lỗi: ${ds.join('; ')}` : ''}`);
    if (!tot || diem > tot.diem) tot = { ve, diem, loi: ds };
    if (diem >= 8) break; gopY = ds; truoc = ve;
  }
  if (!tot || tot.diem < NGUONG_DAT) return { diem: tot?.diem ?? 0, lan: lan - 1, loi: tot?.loi ?? ['Không ra được hình hợp lệ'], ghi };
  const bc: BoiCanhAI = { ten: ten.slice(0, 40), ve: tot.ve, diem: tot.diem, tu: 'ai', tao: Date.now(), moTa: moTa.slice(0, 200), loi: tot.loi }; let ma = '';
  await ghiNoi(async () => { const ds = dsBoiCanhAI(); ma = maBoiCanh(ten, k => !!KHO.boiCanh[k] || !!ds[k]); ds[ma] = bc; await fs.mkdir(THU_MUC_KV, { recursive: true }); await fs.writeFile(TEP_BC, JSON.stringify(ds, null, 1)); gopBoiCanh({ [ma]: bc }); });
  return { ma, diem: tot.diem, lan: Math.min(lan, o.toiDaLan ?? 2), loi: tot.loi, ghi };
}
