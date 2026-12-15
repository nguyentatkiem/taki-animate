// Agent Vẽ đồ vật: AI viết hình vector 60x60 cùng kiểu với kho, trình duyệt không giao diện chụp hình, giám khảo nhìn ảnh chấm thang 10.
// Tối đa 3 lần vẽ, mỗi lần sửa theo lỗi giám khảo. Hình từ 7 điểm vào kho; từ 8 điểm thành mẫu học cho lần sau.
// Lỗi giám khảo bắt được dồn vào sổ tay theo nhóm, đủ 3 lỗi thì agent rút thành luật và tự chèn vào lời vẽ lần sau (đặc tả mục 4.5).
import { existsSync, readFileSync } from 'node:fs';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { goiAI, rutJson } from '../ai';
import { KHO } from '../kho';
import { gopKhoVe, kiemHinh, maDoVat, mauHoc, NGUONG_DAT, NHOM_VAT, soTayThanhChu, type DoVatAI, type SoTay } from '../kho-ve';
import { timChrome } from './chrome';
import { modelCua } from './cau-hinh';

export const THU_MUC_KV = path.join(process.cwd(), 'du-lieu', 'kho-ve');
const TEP_VAT = path.join(THU_MUC_KV, 'do-vat.json'), TEP_SO = path.join(THU_MUC_KV, 'so-tay.json');
const docJson = <T>(f: string, md: T): T => { try { return JSON.parse(readFileSync(f, 'utf8')) as T; } catch { return md; } };
export const dsVatAI = () => docJson<Record<string, DoVatAI>>(TEP_VAT, {});
export const soTay = () => docJson<SoTay>(TEP_SO, { luat: {}, loiCho: {} });
/** Gộp đồ vật AI đã vẽ vào kho chung. Gọi khi máy chủ mở và trước khi kiểm phim. */
export function napKhoVe() { if (existsSync(TEP_VAT)) gopKhoVe(dsVatAI()); }
napKhoVe();

let hangGhi = Promise.resolve();
const ghiNoi = (f: () => Promise<void>) => (hangGhi = hangGhi.then(f, f));

/** Chụp hình: ô lớn là hình mới, hàng dưới là vài mẫu kho để giám khảo so kiểu nét. Trả PNG base64. */
export async function chupHinh(ve: string, mau: string[] = [], khung = 60): Promise<string> {
  const exe = timChrome(); if (!exe) throw new Error('Không tìm thấy trình duyệt không giao diện để chụp hình');
  const vb = `-${khung / 15} -${khung / 15} ${khung * 17 / 15} ${khung * 17 / 15}`, nhom = (v: string) => `<g stroke="#1F2937" stroke-width="${khung > 60 ? 2.4 : 2.2}" stroke-linejoin="round" stroke-linecap="round">${v.replace(/fill="var\(--[\w-]+(?:,([^)]+))?\)"/g, (_m, md) => `fill="${md ?? '#F4E3C1'}"`)}</g>`;
  const html = `<html><body style="margin:0;background:#fff;font-family:Arial"><div style="display:flex;flex-direction:column;align-items:center;padding:12px;gap:10px;width:456px">
    <div style="border:1px solid #ddd"><svg viewBox="${vb}" width="420" height="420">${nhom(ve)}</svg></div>
    ${mau.length ? `<div style="display:flex;gap:8px">${mau.map(m => `<div style="border:1px solid #eee"><svg viewBox="${vb}" width="100" height="100">${nhom(m)}</svg></div>`).join('')}</div>` : ''}</div></body></html>`;
  const { chromium } = await import('playwright-core');
  const tr = await chromium.launch({ executablePath: exe, headless: true });
  try { const t = await tr.newPage({ viewport: { width: 480, height: 600 } }); await t.setContent(html); const anh = await t.locator('div').first().screenshot({ type: 'png' }); return anh.toString('base64'); }
  finally { await tr.close().catch(() => {}); }
}

const HE_THONG_VE = (nhom: string, luat: string[], chiTiet = false) => (chiTiet ? `Bạn là Agent Vẽ đồ vật của xưởng phim hoạt hình. Vẽ MỘT đồ vật CHI TIẾT thành mã hình vector trong khung 120x120 (toạ độ 0 đến 120), kiểu tranh minh họa giải mã: nét đen đậm do phần mềm tự thêm, mảng màu phẳng có thêm mảng tối hơn làm khối và mảng sáng làm điểm bắt sáng, thấy được cấu tạo (ống, bulông, cánh quạt, khung, ô cửa, lớp vỏ), nhìn từ xa vẫn nhận ra hình tổng.\nLUẬT MÃ HÌNH\n- Chỉ dùng thẻ path, rect, circle, ellipse, g. Không dùng text, image, linearGradient, style, class, url().\n- Thuộc tính: d, x, y, width, height, rx, cx, cy, r, ry, fill, transform. Đường nét trang trí không tô thì fill="none".\n- Phần mềm tự kẻ viền tối quanh MỌI mảnh. Vì vậy chi tiết nhỏ (dòng chữ trên giấy, khe, vạch, ốc) không vẽ bằng rect hay hình tô bé, vì sẽ thành vệt đen: vẽ bằng path fill="none" để ra nét mảnh, hoặc làm mảng đủ rộng (từ 5 đơn vị) để còn thấy màu bên trong. Giấy, màn hình, nhãn để khoảng trắng nhiều.
- 12 đến 40 mảnh, vẽ từ khối lớn ra chi tiết nhỏ. Vật nằm giữa khung, chiếm khoảng 75 đến 92 phần trăm, chân vật chạm khoảng y = 110.\n- Màu đúng màu thật của vật, tối đa 7 màu kể cả mảng tối và mảng sáng; không chữ, không logo, không nhãn hiệu thật.\n` : `Bạn là Agent Vẽ đồ vật của xưởng phim hoạt hình. Vẽ MỘT đồ vật thành mã hình vector trong khung 60x60 (toạ độ 0 đến 60), cùng kiểu với kho: nét đen đậm do phần mềm tự thêm, mảng màu phẳng, ít chi tiết, nhìn từ xa vẫn nhận ra.
LUẬT MÃ HÌNH
- Chỉ dùng thẻ path, rect, circle, ellipse, g. Không dùng text, image, linearGradient, style, class, url().
- Thuộc tính: d, x, y, width, height, rx, cx, cy, r, ry, fill, transform. Đường nét trang trí không tô thì fill="none".
- 4 đến 14 mảnh. Vật nằm giữa khung, chiếm khoảng 70 đến 90 phần trăm, chân vật chạm khoảng y = 54.
- Màu ấm, dịu, đúng màu thật của vật; tối đa 5 màu; không chữ, không logo, không nhãn hiệu thật.
`) + `${luat.length ? `LUẬT RÚT TỪ CÁC LẦN VẼ TRƯỚC (nhóm ${nhom}), BẮT BUỘC THEO\n${luat.map(l => `- ${l}`).join('\n')}\n` : ''}Chỉ trả JSON: {"ve":"<path .../>...","nhom":"một trong: ${NHOM_VAT.join(', ')}"}`;
const HE_THONG_CHAM = `Bạn là giám khảo hình vẽ đồ vật cho phim hoạt hình. Ảnh có ô lớn là hình mới; hàng dưới (nếu có) là hình mẫu của kho để so kiểu nét.
Chấm thang 10: nhận ra ngay đúng vật (4 điểm), hình gọn, cân, không méo, không mảnh lạc chỗ (3 điểm), đúng kiểu được yêu cầu: hình thường thì nét đậm, mảng phẳng, ít chi tiết; hình CHI TIẾT thì thấy rõ cấu tạo, có khối sáng tối, chi tiết nhỏ không rối (3 điểm).
Nêu lỗi cụ thể, mỗi lỗi một câu ngắn chỉ rõ chỗ nào và sửa thế nào (ví dụ "quai cốc rời khỏi thân, kéo quai sát vào cạnh phải").
Chỉ trả JSON: {"diem":số 0 đến 10,"nhanRa":"vật bạn nhìn thấy","loi":["..."]}`;
const HE_THONG_RUT = `Bạn là người giữ sổ tay tay nghề vẽ. Từ danh sách lỗi giám khảo bắt được ở nhiều lần vẽ trong cùng một nhóm, rút ra tối đa 6 luật ngắn, chung, áp được cho lần vẽ sau (ví dụ "vật có quai thì quai phải dính liền thân"). Gộp lỗi trùng ý; bỏ lỗi chỉ đúng với một vật. Giữ lại luật cũ còn đúng.
Chỉ trả JSON: {"luat":["..."]}`;

export interface KetVe { ma?: string; vat?: DoVatAI; diem: number; lan: number; loi: string[]; anh?: string; ghi: string[] }
/** Vẽ một đồ vật mới. goiAi cho phép dây chuyền đếm số lần gọi AI theo trần của phim. */
export async function veDoVat(ten: string, moTa = '', o: { goiAi?: (h: string, l: string, anh?: { loai: string; duLieu: string }[], model?: string) => Promise<string>; nhom?: string; toiDaLan?: number; du?: number; chiTiet?: boolean } = {}): Promise<KetVe> {
  const khung = o.chiTiet ? 120 : 60;
  const ai = o.goiAi ?? goiAI, so = soTay(), ghi: string[] = [];
  let nhom = o.nhom && (NHOM_VAT as readonly string[]).includes(o.nhom) ? o.nhom : '', tot: { ve: string; diem: number; loi: string[]; anh: string } | null = null, gopY: string[] = [], truoc = '', lan = 0;
  const toiDa = o.toiDaLan ?? 3, du = o.du ?? 9;
  for (lan = 1; lan <= toiDa; lan++) {
    const mau = mauHoc(nhom || 'Bán hàng', Object.fromEntries(Object.entries(KHO.doVat).filter(([, v]) => (v.khung ?? 60) === khung)) as Record<string, DoVatAI>, 3);
    const loiNhac = `VẬT CẦN VẼ: ${ten}${moTa ? `\nMÔ TẢ: ${moTa}` : ''}\n\nMẪU HỌC CỦA KHO (hình đã đạt điểm cao, học kiểu nét và độ chi tiết, không chép):\n${mau.map(([k, v]) => `${v.ten} (${k}): ${v.ve}`).join('\n')}${truoc ? `\n\nBẢN TRƯỚC CỦA BẠN (sửa trên bản này):\n${truoc}\nGIÁM KHẢO BẮT LỖI:\n${gopY.map(g => `- ${g}`).join('\n')}` : ''}`;
    let r: { ve?: string; nhom?: string };
    const tra = await ai(HE_THONG_VE(nhom, so.luat[nhom] ?? [], !!o.chiTiet), loiNhac); // lỗi trần hay hủy của dây chuyền phải nổi lên, không nuốt
    try { r = rutJson(tra) as typeof r; } catch { ghi.push(`Lần ${lan}: agent trả sai dạng`); continue; }
    const ve = String(r.ve ?? '').trim().replace(/^<svg[^>]*>|<\/svg>\s*$/gi, '').trim(); // agent hay bọc cả thẻ svg, gỡ ra if (!nhom && r.nhom && (NHOM_VAT as readonly string[]).includes(r.nhom)) nhom = r.nhom;
    const lk = kiemHinh(ve, khung); if (lk.length) { gopY = lk; truoc = ve; ghi.push(`Lần ${lan}: mã hình lỗi: ${lk.join('; ')}`); continue; }
    const anh = await chupHinh(ve, mau.map(([, v]) => v.ve), khung);
    const d = rutJson(await ai(HE_THONG_CHAM, `Vật cần vẽ: ${ten}${moTa ? ` (${moTa})` : ''}${o.chiTiet ? '. Đây là hình CHI TIẾT.' : ''}`, [{ loai: 'image/png', duLieu: anh }], modelCua('nhin'))) as { diem?: number; nhanRa?: string; loi?: unknown[] };
    const diem = Math.max(0, Math.min(10, Math.round(Number(d.diem) || 0))), loi = (d.loi ?? []).map(String).filter(Boolean).slice(0, 6);
    ghi.push(`Lần ${lan}: ${diem}/10${d.nhanRa ? `, giám khảo thấy "${d.nhanRa}"` : ''}${loi.length ? `; lỗi: ${loi.join('; ')}` : ''}`);
    if (!tot || diem > tot.diem) tot = { ve, diem, loi, anh };
    if (loi.length) await ghiNoi(async () => { const s = soTay(); s.loiCho[nhom || 'Khác'] = [...(s.loiCho[nhom || 'Khác'] ?? []), ...loi.map(l => `${ten}: ${l}`)].slice(-40); await luuSoTay(s); });
    if (diem >= du) break;
    gopY = loi; truoc = ve;
  }
  await rutLuat(nhom || 'Khác', ai).catch(e => ghi.push(`Chưa rút được luật: ${(e as Error).message}`));
  if (!tot || tot.diem < NGUONG_DAT) return { diem: tot?.diem ?? 0, lan: lan - 1, loi: tot?.loi ?? ['Không ra được hình hợp lệ'], anh: tot?.anh, ghi };
  const vat: DoVatAI = { ten: ten.slice(0, 40), ve: tot.ve, diem: tot.diem, nhom: nhom || 'Ý tưởng', tu: 'ai', tao: Date.now(), moTa: moTa.slice(0, 200), lan: Math.min(lan, toiDa), loi: tot.loi, ...(khung > 60 ? { khung } : {}) };
  let ma = '';
  await ghiNoi(async () => { const ds = dsVatAI(); ma = maDoVat(ten, k => !!KHO.doVat[k] || !!ds[k]); ds[ma] = vat; await fs.mkdir(THU_MUC_KV, { recursive: true }); await fs.writeFile(TEP_VAT, JSON.stringify(ds, null, 1)); gopKhoVe({ [ma]: vat }); await luuSoTay(soTay()); });
  return { ma, vat, diem: tot.diem, lan: Math.min(lan, toiDa), loi: tot.loi, anh: tot.anh, ghi };
}
async function luuSoTay(s: SoTay) { await fs.mkdir(THU_MUC_KV, { recursive: true }); await fs.writeFile(TEP_SO, JSON.stringify(s, null, 1)); await fs.writeFile(path.join(THU_MUC_KV, 'so-tay.md'), soTayThanhChu(s, KHO.doVat)); }
/** Đủ 3 lỗi chờ trong một nhóm thì rút thành luật, rồi xóa hàng lỗi chờ. */
async function rutLuat(nhom: string, ai: NonNullable<Parameters<typeof veDoVat>[2]>['goiAi'] & {}) {
  const s = soTay(), cho = s.loiCho[nhom] ?? []; if (cho.length < 3) return;
  const r = rutJson(await ai(HE_THONG_RUT, `NHÓM: ${nhom}\nLUẬT ĐANG CÓ:\n${(s.luat[nhom] ?? []).map(l => `- ${l}`).join('\n') || '(chưa có)'}\nLỖI MỚI:\n${cho.map(l => `- ${l}`).join('\n')}`)) as { luat?: unknown[] };
  const luat = (r.luat ?? []).map(String).filter(Boolean).slice(0, 6);
  if (luat.length) await ghiNoi(async () => { const s2 = soTay(); s2.luat[nhom] = luat; s2.loiCho[nhom] = []; await luuSoTay(s2); });
}
export async function xoaVatAI(ma: string) {
  await ghiNoi(async () => { const ds = dsVatAI(); if (!ds[ma]) throw new Error('Không có đồ vật này'); delete ds[ma]; await fs.writeFile(TEP_VAT, JSON.stringify(ds, null, 1)); delete (KHO.doVat as Record<string, unknown>)[ma]; });
}
