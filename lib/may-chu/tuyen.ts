// Kho tuyến nhân vật trên máy (du-lieu/tuyen/<mã>.json) và hai agent của tuyến:
// Người giữ tuyến: phim của tuyến xuất xong thì đọc lại phim, ghi sổ tập, cập nhật trạng thái nhân vật, đề xuất 3 hướng tập sau,
// đề xuất nhân vật mới khi tuyến cần (chờ bạn duyệt). Agent Dựng tuyến: từ một đoạn mô tả, dựng hồ sơ nhân vật và 6 nấc.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { goiAI, rutJson } from '../ai';
import { KENH } from '../kenh';
import type { TPhim } from '../schema';
import { danTuyen, ghiTap, kiemTuyen, NAC, NvMoi, type TTuyen } from '../tuyen';
import { TUYEN_MAU } from '../tuyen-mau';
import { modelCua } from './cau-hinh';

export const THU_MUC_TUYEN = path.join(process.cwd(), 'du-lieu', 'tuyen');
const tep = (ma: string) => path.join(THU_MUC_TUYEN, `${ma}.json`);
const maHopLe = (ma: string) => /^[a-z0-9-]{1,40}$/.test(ma);

let hang = Promise.resolve();
const noiTiep = <T>(f: () => Promise<T>): Promise<T> => { const p = hang.then(f, f); hang = p.then(() => {}, () => {}); return p; };

/** Danh sách tuyến. Máy chưa có tuyến nào thì nạp tuyến mẫu của kênh taki-kinh-doanh. */
export async function dsTuyen(): Promise<TTuyen[]> {
  if (!existsSync(THU_MUC_TUYEN) || !readdirSync(THU_MUC_TUYEN).some(f => f.endsWith('.json'))) await luuTuyen({ ...TUYEN_MAU, tao: Date.now(), sua: Date.now() });
  return readdirSync(THU_MUC_TUYEN).filter(f => f.endsWith('.json')).flatMap(f => { const t = docTuyen(f.slice(0, -5)); return t ? [t] : []; }).sort((a, b) => b.sua - a.sua);
}
export function docTuyen(ma: string): TTuyen | null {
  if (!maHopLe(ma)) return null;
  try { const k = kiemTuyen(JSON.parse(readFileSync(tep(ma), 'utf8'))); return k.ok ? k.tuyen : null; } catch { return null; }
}
export async function luuTuyen(t: TTuyen): Promise<TTuyen> {
  const k = kiemTuyen({ ...t, sua: Date.now(), tao: t.tao || Date.now() }); if (!k.ok) throw new Error(k.loi.join('; '));
  await noiTiep(async () => { await fs.mkdir(THU_MUC_TUYEN, { recursive: true }); await fs.writeFile(tep(k.tuyen.ma), JSON.stringify(k.tuyen, null, 1)); });
  return k.tuyen;
}
export async function xoaTuyen(ma: string) { if (!maHopLe(ma)) throw new Error('Mã tuyến không hợp lệ'); await fs.unlink(tep(ma)); }

const kichBanGon = (p: TPhim) => p.canh.map((c, i) => `Cảnh ${i + 1}: ${c.loi.map(l => `${p.dienVien.find(d => d.id === l[0])?.ten ?? l[0]}: ${l[2].replace(/\*/g, '')}`).join(' / ')}`).join('\n');

const LUAT_DIEN_VIEN = `"dienVien" của nhân vật mới: {"id":"trùng mã hồ sơ","ten":"tên gọi có vai vế, ví dụ Chị Hà","vai":"nghề hoặc vai","nhom":"Cửa hàng|Văn phòng|Khách|Gia đình","ao":"#RRGGBB","giong":"một trong: ke, nutre, nugia, namtre, namtram, namgia, trecon"}. Mã chỉ gồm chữ thường không dấu, số, gạch nối. Nhân vật hư cấu: không dùng tên hay hình người thật, người nổi tiếng, nhân vật có bản quyền.`;

const HE_THONG_NHAT_QUAN = `Bạn là người soát tính nhất quán của một tuyến nhân vật phim hoạt hình. Đọc hồ sơ tuyến (nhân vật, các tập đã phát, nấc của tập này) và kịch bản tập mới.
Bắt các lỗi làm khán giả theo dõi tuyến thấy "sai người":
- Nhân vật nói hay làm trái tính cách, cách nói, mong muốn, nỗi sợ trong hồ sơ mà kịch bản không cho lý do.
- Mâu thuẫn với điều đã xảy ra ở tập trước (sự kiện không được mâu thuẫn), hoặc quên mất thay đổi nhân vật đã có (ví dụ đã học được bài học mà lại hành xử như chưa học, không có lý do).
- Xưng hô giữa hai nhân vật khác với quan hệ trong hồ sơ.
- Tập đi ngược hướng của nấc được giao (ví dụ nấc "Thất bại" mà tập kết thúc thắng lợi, nấc "Nhận ra" mà nhân vật chưa nhận ra gì).
Mục tiêu của nấc chỉ là hướng đi, không phải danh sách bắt buộc: KHÔNG bắt thiếu hay khác một con số, một việc, một vật, một chi tiết cụ thể trong mục tiêu nấc, miễn tập vẫn đi đúng hướng đó.
Chỉ so với các tập đã phát được liệt kê; không đòi những việc mà chưa tập nào kể.
Không bắt lỗi văn, nhịp, số liệu, cách đặt tên con số; chỉ bắt lỗi nhân vật và mạch chuyện. Kịch bản đúng hồ sơ thì trả mảng rỗng. Tối đa 4 lỗi, lỗi nặng trước.
Chỉ trả JSON: {"loi":[{"canh":số cảnh,"viec":"chỗ lệch và cách sửa, một câu"}]}`;
/** Cổng nhất quán của tuyến: kịch bản tập mới có lệch hồ sơ hay sổ tập không. */
export async function kiemNhatQuan(t: TTuyen, buoc: number | undefined, kichBan: string, ai: (h: string, l: string) => Promise<string>): Promise<{ loi: { canh?: number; viec: string }[] }> {
  const r = rutJson(await ai(HE_THONG_NHAT_QUAN, `${danTuyen(t, buoc)}

KỊCH BẢN TẬP MỚI:
${kichBan}`)) as { loi?: unknown[] };
  const loi = (Array.isArray(r.loi) ? r.loi : []).flatMap(x => { const o = (x ?? {}) as { canh?: unknown; viec?: unknown }; const viec = String(o.viec ?? '').trim().slice(0, 300);
    return viec ? [{ ...(Number(o.canh) > 0 ? { canh: Math.round(Number(o.canh)) } : {}), viec }] : []; }).slice(0, 4);
  return { loi };
}

const HE_THONG_GIU = `Bạn là Người giữ tuyến của một xưởng phim hoạt hình. Một tập mới của tuyến nhân vật vừa làm xong. Đọc hồ sơ tuyến và kịch bản tập, rồi ghi sổ.
Việc cần làm:
1. "tomTat": tóm tập này trong 1 đến 3 câu, đủ để tập sau nhắc lại đúng.
2. "suKien": tối đa 5 điều đã xảy ra mà các tập sau không được mâu thuẫn (ai biết gì, ai hứa gì, ai đổi cách làm gì).
3. "capNhat": trạng thái mới của từng nhân vật có thay đổi sau tập (1 đến 2 câu, nói nhân vật đang ở đâu trên hành trình của mình).
4. "doi": nhân vật nào đổi rõ rệt thì ghi trước và sau.
5. "deXuat": đúng 3 hướng cho tập kế tiếp (tập nào có saoBanCham hay luotXemThat cao thì đi tiếp hướng của tập đó, tập thấp thì tránh lối kể của nó), mỗi hướng 1 câu gồm tình huống và bài học; bám nấc kế tiếp của kế hoạch nếu có, có xung đột thật, không lặp tập cũ.
6. "nvMoi": chỉ khi tuyến thật sự cần vai mới (người hướng dẫn, đối thủ, khách khó) để tập sau hay hơn; tối đa 1 nhân vật, kèm "lyDo". Không cần thì để [].
   Hồ sơ nhân vật mới: {"id","tinhCach":[1 đến 3 nét],"mongMuon","noiSo","khuyetDiem","cauCuaMieng","cachNoi","quanHe":[{"voi":"mã nhân vật","kieu":"..."}],"trangThai","dienVien":{...}}.
   ${LUAT_DIEN_VIEN}
Không hứa thu nhập, không chê đối thủ đích danh, không dùng số liệu không có trong kịch bản.
Chỉ trả JSON: {"tomTat":"","suKien":[],"capNhat":[{"nv":"mã","trangThai":""}],"doi":[{"nv":"mã","truoc":"","sau":""}],"deXuat":["","",""],"nvMoi":[{"hoSo":{},"lyDo":""}]}`;

/** Ghi tập vừa xong vào sổ tuyến. goiAi cho phép dây chuyền đếm lượt gọi. */
export async function giuTuyen(ma: string, tap: { viec: string; ten: string; buoc?: number; diem?: number }, p: TPhim, ai: typeof goiAI = goiAI): Promise<{ tuyen: TTuyen; ghi: string }> {
  const t = docTuyen(ma); if (!t) throw new Error(`Không thấy tuyến ${ma}`);
  const b = tap.buoc !== undefined ? t.buoc[tap.buoc] : undefined, ke = t.buoc.find((x, i) => !x.tap && i !== tap.buoc);
  const loi = `HỒ SƠ TUYẾN:\n${JSON.stringify({ ten: t.ten, moTa: t.moTa, thongDiep: t.thongDiep, nhanVat: t.nhanVat.map(({ dienVien, ...n }) => ({ ...n, ten: dienVien.ten, vai: dienVien.vai })), soTap: t.so.slice(-6).map(x => ({ ten: x.ten, tomTat: x.tomTat, suKien: x.suKien, ...(x.sao ? { saoBanCham: x.sao } : {}), ...(x.luotXem !== undefined ? { luotXemThat: x.luotXem } : {}) })) })}\n\n` +
    `TẬP VỪA XONG: "${tap.ten}"${b ? ` (nấc ${b.nac}: ${b.ten})` : ''}\n${kichBanGon(p)}\n\nNẤC KẾ TIẾP CỦA KẾ HOẠCH: ${ke ? `${ke.nac}: ${ke.ten}. ${ke.muc}` : 'đã đi hết kế hoạch, đề xuất hướng mở rộng tuyến'}`;
  const r = rutJson(await ai(HE_THONG_GIU, loi, [], modelCua('chung'))) as { tomTat?: string; suKien?: unknown[]; capNhat?: { nv?: string; trangThai?: string }[]; doi?: { nv?: string; truoc?: string; sau?: string }[]; deXuat?: unknown[]; nvMoi?: unknown[] };
  const ids = new Set(t.nhanVat.map(n => n.id));
  const nvMoi = (r.nvMoi ?? []).flatMap(n => { const k = NvMoi.safeParse(n); return k.success && k.data.hoSo.dienVien.id === k.data.hoSo.id && !ids.has(k.data.hoSo.id) ? [k.data] : []; });
  const moi = ghiTap(t, { viec: tap.viec, ten: tap.ten.slice(0, 120), tao: Date.now(), buoc: tap.buoc, diem: tap.diem, tomTat: String(r.tomTat ?? '').slice(0, 600) || 'Chưa tóm được',
    suKien: (r.suKien ?? []).map(String).filter(Boolean).slice(0, 8).map(s => s.slice(0, 200)),
    doi: (r.doi ?? []).filter(d => d.nv && ids.has(d.nv)).slice(0, 8).map(d => ({ nv: d.nv!, truoc: String(d.truoc ?? '').slice(0, 200), sau: String(d.sau ?? '').slice(0, 200) })) },
  (r.capNhat ?? []).filter(c => c.nv && ids.has(c.nv) && c.trangThai).map(c => ({ nv: c.nv!, trangThai: c.trangThai! })), (r.deXuat ?? []).map(String).filter(Boolean).map(s => s.slice(0, 300)), nvMoi);
  await luuTuyen(moi);
  return { tuyen: moi, ghi: `Người giữ tuyến ghi tập vào sổ "${t.ten}" (tập ${moi.so.length}), cập nhật ${(r.capNhat ?? []).length} nhân vật, ${moi.deXuat.length} hướng cho tập sau${nvMoi.length ? `, đề xuất nhân vật mới ${nvMoi[0].hoSo.dienVien.ten} chờ bạn duyệt` : ''}` };
}

const HE_THONG_DUNG = `Bạn là Agent Dựng tuyến của một xưởng phim hoạt hình giải thích ngắn cho chủ doanh nghiệp Việt Nam. Từ mô tả của người dùng, dựng một tuyến nhân vật dùng được qua nhiều tập.
- 3 đến 5 nhân vật: một nhân vật chính có khuyết điểm rõ để thay đổi qua các tập, một người dẫn chuyện hoặc người hướng dẫn (giọng "dan"), một hai vai tạo xung đột (khách, nhân viên, người nhà).
- Mỗi nhân vật: {"id","tinhCach":[đúng 3 nét],"mongMuon","noiSo","khuyetDiem","cauCuaMieng","cachNoi","quanHe":[{"voi":"mã","kieu":"..."}],"trangThai":"điểm xuất phát","dienVien":{...}}.
  ${LUAT_DIEN_VIEN} Người dẫn chuyện dùng giọng "dan".
- "buoc": đúng 6 nấc theo thứ tự ${NAC.join(', ')}; mỗi nấc {"nac","ten":"tên tập, cụ thể","muc":"chuyện xảy ra và bài học làm được ngay"}.
- "docTen": tên riêng hay chữ viết tắt dễ bị đọc sai, ghi cách đọc tiếng Việt (ví dụ {"TAKI":"Ta ki"}); không có thì {}.
- Bối cảnh, nghề, sản phẩm đúng như mô tả. Không hứa thu nhập, không chê đối thủ đích danh, không bịa số liệu.
Chỉ trả JSON: {"ma":"ma-khong-dau","ten":"","moTa":"","thongDiep":"","nhanVat":[],"buoc":[],"docTen":{}}`;

/** Dựng tuyến mới từ mô tả. Sai dạng thì cho agent sửa một lần theo lỗi. */
export async function dungTuyen(moTa: string, kenh?: string, ai: typeof goiAI = goiAI): Promise<TTuyen> {
  const k = kenh ? KENH[kenh] : undefined;
  let loiNhac = `MÔ TẢ CỦA NGƯỜI DÙNG: ${moTa}${k ? `\nKÊNH: ${k.ten}, ${k.mo}` : ''}`, loiCu: string[] = [];
  for (let lan = 0; lan < 2; lan++) {
    const r = rutJson(await ai(HE_THONG_DUNG, loiNhac + (loiCu.length ? `\n\nBẢN TRƯỚC SAI, SỬA ĐÚNG CÁC LỖI: ${loiCu.join('; ')}` : ''), [], modelCua('viet'))) as Partial<TTuyen>;
    let ma = String(r.ma ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'tuyen';
    while (docTuyen(ma)) ma = `${ma.slice(0, 36)}-${Math.random().toString(36).slice(2, 5)}`;
    const kq = kiemTuyen({ ...r, ma, kenh, so: [], deXuat: [], choDuyet: [], tao: Date.now(), sua: Date.now() });
    if (kq.ok) return luuTuyen(kq.tuyen);
    loiCu = kq.loi;
  }
  throw new Error(`Agent Dựng tuyến chưa ra hồ sơ hợp lệ: ${loiCu.join('; ')}`);
}

