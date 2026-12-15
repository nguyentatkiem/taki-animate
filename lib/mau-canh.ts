// Template cảnh (viên gạch) và template phim (công thức). Agent chỉ điền nội dung vào ô trống của mẫu;
// bố cục (ai đứng đâu, hình nằm ô nào, máy quay, độ dài) do phần mềm xếp, nên bản dựng thô xem được ngay không cần sửa tay.
import { z } from 'zod';
import { KHO } from './kho';
import { cachKeCua } from './phongcach';
import { demTieng, kiemPhim, TEN_HINH, type KetQuaKiem, type TCanh, type TDienVien, type TPhim } from './schema';

export interface MauCanh {
  nhom: string; mo: string; o: string; nv: [number, number]; dai: [number, number]; hinh?: string; cam?: string; ke: string[];
  /** mục ví dụ khi áp mẫu vào cảnh chưa có mục */ vd?: { t: string; v?: string }[]; soMuc?: [number, number]; vat?: string; td?: boolean;
}
const MOI = ['kinhdoanh', 'kienthuc', 'taihien', 'giaima', 'cothoai'];
export const MAU_CANH: Record<string, MauCanh> = {
  'Thẻ tiêu đề': { nhom: 'Mở và đóng', mo: 'tên phim chữ lớn giữa khung', o: 'muc[0].t = tên phim, muc[0].v = dòng phụ ngắn (tùy chọn)', nv: [0, 0], dai: [2.5, 4], hinh: 'the', cam: 'Đẩy vào chậm', ke: MOI, vd: [{ t: 'Tên phim', v: 'Phần 1' }], soMuc: [1, 1] },
  'Thẻ chương': { nhom: 'Mở và đóng', mo: 'mở một phần mới của phim', o: 'muc[0].t = tên chương, muc[0].v = "Phần 2"', nv: [0, 1], dai: [2.5, 4], hinh: 'the', cam: 'Đứng yên', ke: MOI, vd: [{ t: 'Tên chương', v: 'Phần 2' }], soMuc: [1, 1] },
  'Câu hỏi mở đầu': { nhom: 'Mở và đóng', mo: 'người dẫn ngạc nhiên, câu hỏi lớn trên đầu', o: 'td = câu hỏi tối đa 6 từ', nv: [1, 1], dai: [3, 5], cam: 'Zoom nhanh vào mặt', ke: MOI, vat: 'hoi', td: true },
  'Cảnh kết': { nhom: 'Mở và đóng', mo: 'lời chốt và kêu gọi theo dõi', o: 'muc[0].t = câu chốt tối đa 8 từ, muc[0].v = lời kêu gọi ngắn', nv: [1, 1], dai: [3.5, 5], hinh: 'the', cam: 'Lùi ra chậm', ke: MOI, vd: [{ t: 'Câu chốt của phim', v: 'Theo dõi kênh' }], soMuc: [1, 1] },
  'Thẻ nguồn': { nhom: 'Mở và đóng', mo: 'danh sách nguồn tham khảo', o: 'muc = các nguồn (t = tên tài liệu, v = năm)', nv: [0, 0], dai: [3, 4.5], hinh: 'liet', cam: 'Đứng yên', ke: MOI, vd: [{ t: 'Tên tài liệu tham khảo', v: '2024' }], soMuc: [1, 5] },
  'Một người dẫn chuyện': { nhom: 'Người', mo: 'một người đứng giữa kể chuyện, có thể kèm đồ vật', o: 'vat = đồ vật minh họa (tùy chọn), td = nhãn ngắn (tùy chọn)', nv: [1, 1], dai: [3.5, 6], cam: 'Đẩy vào chậm', ke: MOI, td: true },
  'Hai người đối thoại': { nhom: 'Người', mo: 'hai người quay vào nhau nói qua lại', o: 'nv = 2 diễn viên', nv: [2, 2], dai: [3.5, 6], cam: 'Đứng yên', ke: MOI },
  'Đám đông': { nhom: 'Người', mo: 'nhiều người phía sau, một người đứng trước', o: 'muc[0].v = số người khoảng 10 đến 40, nv[0] = người đứng trước, nv[1] = diễn viên làm đám đông', nv: [1, 2], dai: [3.5, 5.5], hinh: 'dong', cam: 'Lia ngang phải', ke: ['taihien', 'cothoai', 'kinhdoanh'], vd: [{ t: 'Đám đông', v: '20' }], soMuc: [1, 1] },
  'Cận mặt phản ứng': { nhom: 'Người', mo: 'máy quay sát mặt một người', o: 'nét mặt theo cảm xúc của lời', nv: [1, 1], dai: [2, 3.5], cam: 'Zoom nhanh vào mặt', ke: MOI },
  'Số liệu lớn': { nhom: 'Thông tin', mo: 'một con số thật to và chú thích', o: 'muc[0].v = con số (tối đa 8 ký tự), muc[0].t = chú thích', nv: [0, 1], dai: [3.5, 5.5], hinh: 'so', cam: 'Đẩy vào chậm', ke: MOI, vd: [{ t: 'chú thích con số', v: '100' }], soMuc: [1, 3] },
  'So sánh kích thước': { nhom: 'Thông tin', mo: 'người đứng cạnh một vật to để thấy cỡ', o: 'vat = vật so sánh, td = nhãn so sánh', nv: [1, 1], dai: [3.5, 5.5], cam: 'Lùi ra chậm', ke: ['kienthuc', 'giaima', 'kinhdoanh'], vat: 'hop', td: true },
  'Dòng thời gian': { nhom: 'Thông tin', mo: 'các mốc nối nhau theo thời gian', o: 'muc = các mốc (v = năm hoặc ngày, t = việc xảy ra)', nv: [0, 1], dai: [4.5, 7], hinh: 'moc', cam: 'Lia ngang phải', ke: MOI, vd: [{ t: 'Việc thứ nhất', v: 'Mốc 1' }, { t: 'Việc thứ hai', v: 'Mốc 2' }, { t: 'Việc thứ ba', v: 'Mốc 3' }], soMuc: [2, 6] },
  'Bản đồ có đường đi': { nhom: 'Thông tin', mo: 'các địa danh nối bằng đường đi nét đứt', o: 'muc = các điểm theo thứ tự đi (t = địa danh, v = ngày tháng)', nv: [0, 0], dai: [4.5, 7], hinh: 'bando', cam: 'Đẩy vào chậm', ke: ['taihien', 'kienthuc'], vd: [{ t: 'Điểm xuất phát' }, { t: 'Điểm giữa' }, { t: 'Điểm đến' }], soMuc: [2, 5] },
  'Bảng xếp hạng': { nhom: 'Thông tin', mo: 'các mục xếp hạng có thanh dài ngắn', o: 'muc = các mục từ hạng 1 (t = tên, v = số)', nv: [0, 1], dai: [4.5, 7], hinh: 'ds', cam: 'Đứng yên', ke: MOI, vd: [{ t: 'Mục thứ nhất', v: '50' }, { t: 'Mục thứ hai', v: '30' }, { t: 'Mục thứ ba', v: '20' }], soMuc: [2, 6] },
  'Trước và sau': { nhom: 'Thông tin', mo: 'hai ô trước và sau đặt cạnh nhau', o: 'muc[0] = trước, muc[1] = sau (t = mô tả, v = con số)', nv: [0, 1], dai: [4, 6], hinh: 'sosanh', cam: 'Đứng yên', ke: MOI, vd: [{ t: 'Trước khi làm', v: '10' }, { t: 'Sau khi làm', v: '30' }], soMuc: [2, 2] },
  'Hình cắt lớp đánh số': { nhom: 'Giải mã', mo: 'một vật có các chấm đánh số và chú thích', o: 'vat = vật được giải mã, muc = các bộ phận (t = tên, v = công dụng ngắn)', nv: [0, 1], dai: [5, 8], hinh: 'chuthich', cam: 'Đứng yên', ke: ['giaima', 'kienthuc'], vat: 'banhrang', vd: [{ t: 'Bộ phận một' }, { t: 'Bộ phận hai' }, { t: 'Bộ phận ba' }], soMuc: [2, 6] },
  'Phóng to chi tiết': { nhom: 'Giải mã', mo: 'kính lúp phóng to một chi tiết của vật', o: 'vat = vật, muc[0].t = chi tiết được phóng to, muc sau = giải thích', nv: [0, 1], dai: [4, 6], hinh: 'lup', cam: 'Đẩy vào chậm', ke: ['giaima', 'kienthuc'], vat: 'bill', vd: [{ t: 'Chi tiết cần nhìn kỹ' }, { t: 'Vì sao chi tiết này quan trọng' }], soMuc: [1, 4] },
  'Sơ đồ dòng chảy': { nhom: 'Giải mã', mo: 'các bước nối nhau bằng mũi tên', o: 'muc = các bước theo thứ tự (t = bước, v = con số tùy chọn)', nv: [0, 1], dai: [5, 8], hinh: 'buoc', cam: 'Đứng yên', ke: MOI, vd: [{ t: 'Bước một' }, { t: 'Bước hai' }, { t: 'Bước ba' }], soMuc: [2, 6] },
  'Tháo rời bộ phận': { nhom: 'Giải mã', mo: 'vật bung ra từng phần có số', o: 'vat = vật, muc = các phần', nv: [0, 0], dai: [5, 8], hinh: 'thao', cam: 'Lùi ra chậm', ke: ['giaima'], vat: 'banhrang', vd: [{ t: 'Phần một' }, { t: 'Phần hai' }, { t: 'Phần ba' }, { t: 'Phần bốn' }], soMuc: [2, 6] },
  'Ảnh thật dán kẹp': { nhom: 'Dẫn chứng', mo: 'ảnh thật kẹp cạnh nhân vật', o: 'anh = { chu: chú thích ảnh, gp: giấy phép }', nv: [1, 1], dai: [4, 6], cam: 'Đẩy vào chậm', ke: MOI },
  'Ảnh thật toàn màn': { nhom: 'Dẫn chứng', mo: 'ảnh thật chiếm cả khung, có nhãn', o: 'muc[0].t = chú thích ảnh, muc[0].v = giấy phép', nv: [0, 0], dai: [3.5, 6], hinh: 'anhto', cam: 'Đẩy vào chậm', ke: ['taihien', 'kienthuc', 'giaima'], vd: [{ t: 'Chú thích ảnh', v: 'CC BY-SA' }], soMuc: [1, 1] },
  'Trích dẫn': { nhom: 'Dẫn chứng', mo: 'một câu nói nguyên văn và người nói', o: 'muc[0].t = câu trích tối đa 70 ký tự, muc[0].v = người nói', nv: [0, 1], dai: [4, 6], hinh: 'trich', cam: 'Đẩy vào chậm', ke: MOI, vd: [{ t: 'Câu nói nguyên văn', v: 'Người nói' }], soMuc: [1, 1] },
  'Phễu khách hàng': { nhom: 'Kinh doanh', mo: 'phễu từ người xem đến người mua', o: 'muc = các tầng từ rộng đến hẹp (t = tầng, v = số người)', nv: [0, 1], dai: [5, 7], hinh: 'pheu', cam: 'Đứng yên', ke: ['kinhdoanh', 'kienthuc'], vd: [{ t: 'Người xem', v: '1000' }, { t: 'Người hỏi', v: '100' }, { t: 'Người mua', v: '10' }], soMuc: [2, 5] },
  'Bảng lãi lỗ': { nhom: 'Kinh doanh', mo: 'các khoản thu chi và dòng lãi cuối', o: 'muc = các dòng (t = khoản, v = số có dấu trừ nếu là chi), dòng cuối là lãi', nv: [0, 1], dai: [5, 8], hinh: 'lai', cam: 'Đứng yên', ke: ['kinhdoanh'], vd: [{ t: 'Giá bán', v: '200.000' }, { t: 'Giá vốn', v: '-120.000' }, { t: 'Lãi', v: '80.000' }], soMuc: [2, 6] },
};
export const NHOM_MAU = [...new Set(Object.values(MAU_CANH).map(m => m.nhom))];

/** Cảnh thô agent điền: chỉ có nội dung, không có bố cục. */
export const CanhTho = z.object({
  mau: z.string().refine(v => v in MAU_CANH, { error: i => `mẫu cảnh "${i.input}" không có` }), ten: z.string().min(1).max(60), bc: z.string().optional(),
  loi: z.array(z.tuple([z.string(), z.string().max(30), z.string().min(1).max(200)])).min(1).max(3),
  nv: z.array(z.string()).max(3).optional(), td: z.string().max(40).optional(), tdHinh: z.string().max(40).optional(),
  muc: z.array(z.object({ t: z.string().min(1).max(70), v: z.string().max(18).optional() })).max(6).optional(), vat: z.string().optional(), anh: z.object({ chu: z.string().max(60), gp: z.string().max(30) }).optional(),
  nguon: z.array(z.number().int().min(1)).max(8).optional(),
});
export type TCanhTho = z.infer<typeof CanhTho>;

const MAT: [RegExp, string][] = [[/ngạc|sốc|bất ngờ|hoảng/, 'ngac'], [/lo|sợ|băn khoăn|căng/, 'lo'], [/buồn|tiếc|thất vọng/, 'buon'], [/tức|giận|bực/, 'tuc'], [/nghĩ|ngẫm|trầm/, 'nghi'], [/cười|hào hứng|phấn khởi|tự hào/, 'cuoi'], [/vui|mừng|hài lòng/, 'vui']];
export const matTheo = (camXuc = '') => MAT.find(([r]) => r.test(camXuc.toLowerCase()))?.[1] ?? 'noi';
/** Chỗ đứng của nhân vật theo số người và việc có hình thông tin hay không. */
export function choDung(so: number, coHinh: boolean): number[] {
  if (coHinh) return so >= 2 ? [0.14, 0.34] : [0.19];
  return so >= 3 ? [0.2, 0.5, 0.8] : so === 2 ? [0.28, 0.72] : [0.5];
}
const tron1 = (v: number) => Math.round(v * 10) / 10;

/** Dựng một cảnh đầy đủ từ cảnh thô theo mẫu. Diễn viên lạ thì thay bằng người dẫn; mục thiếu thì lấy mục ví dụ của mẫu. */
export function dungCanh(p: Pick<TPhim, 'dienVien' | 'cachKe'>, x: TCanhTho, i: number, bcMacDinh = 'studio'): TCanh {
  const m = MAU_CANH[x.mau], ke = cachKeCua(p.cachKe), co = new Set(p.dienVien.map(d => d.id)), dan = p.dienVien[0].id, coHinh = !!m.hinh && m.hinh !== 'dong';
  const loi = x.loi.map(([id, cx, cau]) => [co.has(id) ? id : dan, cx || 'điềm đạm', cau] as [string, string, string]);
  let ai = [...new Set([...(x.nv ?? []).filter(id => co.has(id)), ...loi.map(l => l[0])])];
  const daoDong = m.hinh === 'dong' ? (x.nv ?? []).filter(id => co.has(id))[1] ?? p.dienVien.find(d => !ai.slice(0, 1).includes(d.id))?.id ?? dan : undefined;
  if (m.hinh === 'dong') ai = ai.filter(id => id !== daoDong);
  ai = ai.slice(0, m.nv[1]); while (ai.length < m.nv[0]) { const them = p.dienVien.find(d => !ai.includes(d.id)); if (!them) break; ai.push(them.id); }
  const cho = choDung(ai.length, coHinh), noiDau = (id: string) => loi.find(l => l[0] === id)?.[1];
  const nv = ai.map((id, j) => ({ id, x: cho[j] ?? 0.5, mat: matTheo(noiDau(id)), tay: x.mau === 'Cảnh kết' ? 'gio' : coHinh || x.mau === 'So sánh kích thước' ? 'chi' : j ? 'hong' : 'chi', h: (ai.length === 2 && !coHinh ? (j ? -1 : 1) : coHinh ? 1 : cho[j] > 0.5 ? -1 : 1) as 1 | -1, ...(x.mau === 'Hai người đối thoại' && j === 1 ? { vao: 'phai' } : {}) }));
  const muc = (x.muc?.length ? x.muc : m.vd ?? []).slice(0, m.soMuc?.[1] ?? 6), vat = x.vat && KHO.doVat[x.vat] ? x.vat : m.vat;
  const hinh = m.hinh ? { k: m.hinh, ...(x.tdHinh ? { td: x.tdHinh } : {}), muc, ...(vat && ['chuthich', 'thao', 'lup'].includes(m.hinh) ? { vat } : {}), ...(daoDong ? { nv: daoDong } : {}) } : undefined;
  const dv = !m.hinh && vat ? [x.mau === 'So sánh kích thước' ? { id: vat, x: 0.7, y: 0.42, s: 2.3 } : nv.length >= 2 ? { id: vat, x: 0.5, y: 0.3, s: 0.9 } : { id: vat, x: nv.length && nv[0].x < 0.5 ? 0.74 : 0.26, y: 0.4, s: 1.2 }] : [];
  const tu = loi.reduce((a, l) => a + demTieng(l[2]), 0), dai = tron1(Math.max(tu / 4.2 + 0.6, Math.min(Math.max(m.dai[0], ke.nhip[0]), Math.max(m.dai[1], ke.nhip[1]))));
  const cam = m.cam && ke.cam.includes(m.cam) ? m.cam : ke.cam[i % ke.cam.length];
  const td = m.td && x.td ? [{ k: (x.mau === 'Một người dẫn chuyện' || x.mau === 'So sánh kích thước' ? 'nh' : 'td') as 'td' | 'nh', t: x.td }] : [];
  return { ten: x.ten, dai: Math.min(20, dai), bc: x.bc && KHO.boiCanh[x.bc] ? x.bc : bcMacDinh, mau: x.mau, chu: td, nv, dv, anh: x.mau === 'Ảnh thật dán kẹp' ? x.anh ?? { chu: x.td ?? x.ten, gp: 'chưa có' } : null, loi, cam, ...(hinh ? { hinh } : {}) } as TCanh;
}
/** Áp một mẫu lên cảnh đang có: giữ tên, bối cảnh, lời, người và tiếng đã lồng; xếp lại bố cục và hình theo mẫu. */
export function apMau(p: TPhim, i: number, mau: string): KetQuaKiem {
  const c = p.canh[i], tho: TCanhTho = { mau, ten: c.ten, bc: c.bc, loi: c.loi.length ? c.loi : [[p.dienVien[0].id, 'điềm đạm', c.ten]], nv: [...c.nv.map(n => n.id), ...(c.hinh?.nv ? [c.hinh.nv] : [])], td: c.chu[0]?.t, tdHinh: c.hinh?.td, muc: c.hinh?.muc.length ? c.hinh.muc : undefined, vat: c.hinh?.vat ?? c.dv[0]?.id, anh: c.anh ?? undefined };
  const moi = dungCanh(p, tho, i, c.bc); if (!c.loi.length) moi.loi = [];
  if (c.tieng) { moi.tieng = c.tieng; moi.dai = c.dai; } if (c.gio) moi.gio = c.gio; if (c.chuyen) moi.chuyen = c.chuyen;
  return kiemPhim({ ...p, canh: p.canh.map((x, j) => (j === i ? moi : x)) });
}

// ---- Công thức phim ----
export interface Nhip { ten: string; viec: string; mau: string[]; so: [number, number] }
/** goc: công thức gốc gần nhất (dùng cụm tra cứu và luật soát của nó); rieng: công thức người dùng tạo, ví dụ sao chép từ video mẫu. */
/** luat: lời dặn riêng của công thức cho agent săn đề tài và biên kịch. khongTraCuu: phim hư cấu, bỏ qua trạm Tra cứu. */
export interface CongThuc { ten: string; mo: string; cachKe: string; giay: [number, number]; bc: string; nhac: string; goi?: string; doan: string; nhip: Nhip[]; goc?: string; luat?: string; khongTraCuu?: boolean; rieng?: { tuVideo: string; tao: number; soCat: number; giayMau: number } }
export const CONG_THUC: Record<string, CongThuc> = {
  kinhdoanh60: { ten: 'Bài học kinh doanh 60 giây', mo: 'một chủ shop gặp chuyện thật, người dẫn bóc bằng số, kết bằng cách làm', cachKe: 'kinhdoanh', giay: [50, 75], bc: 'shop', nhac: 'kinhdoanh', doan: 'người dẫn chuyện, một chủ shop, một nhân viên',
    nhip: [
      { ten: 'Câu móc', viec: 'một câu hỏi hoặc con số gây bất ngờ về đúng vấn đề', mau: ['Câu hỏi mở đầu', 'Số liệu lớn'], so: [1, 1] },
      { ten: 'Tình huống', viec: 'chủ shop gặp chuyện, kể bằng hai người nói qua lại', mau: ['Hai người đối thoại', 'Một người dẫn chuyện', 'Cận mặt phản ứng'], so: [2, 3] },
      { ten: 'Nguyên nhân', viec: 'bóc vì sao bằng số cụ thể, mỗi cảnh một nguyên nhân', mau: ['Số liệu lớn', 'Bảng lãi lỗ', 'Trước và sau', 'Bảng xếp hạng', 'Phễu khách hàng'], so: [2, 3] },
      { ten: 'Cách làm', viec: 'các bước làm được ngay', mau: ['Sơ đồ dòng chảy', 'Bảng lãi lỗ', 'Một người dẫn chuyện'], so: [2, 2] },
      { ten: 'Kết', viec: 'một câu bài học ngắn và lời kêu gọi theo dõi', mau: ['Cảnh kết'], so: [1, 1] },
    ] },
  trandanh: { ten: 'Trận đánh lịch sử', mo: 'kể một trận đánh có thật theo mốc thời gian, có bản đồ và nguồn', cachKe: 'taihien', giay: [90, 140], bc: 'que', nhac: 'hungtrang', goi: 'giaydo', doan: 'người dẫn chuyện, tướng mỗi bên, quân lính',
    nhip: [
      { ten: 'Câu móc', viec: 'kết quả gây sốc của trận đánh', mau: ['Số liệu lớn', 'Câu hỏi mở đầu'], so: [1, 1] },
      { ten: 'Thẻ tên', viec: 'tên trận đánh và năm', mau: ['Thẻ tiêu đề'], so: [1, 1] },
      { ten: 'Bối cảnh', viec: 'ai, ở đâu, năm nào', mau: ['Bản đồ có đường đi', 'Dòng thời gian', 'Một người dẫn chuyện'], so: [2, 3] },
      { ten: 'Hai phe', viec: 'tướng và lực lượng mỗi bên, quân số chỉ nêu khi có nguồn', mau: ['Hai người đối thoại', 'Trước và sau', 'Đám đông'], so: [2, 3] },
      { ten: 'Diễn biến', viec: 'theo mốc thời gian, mỗi cảnh một mốc', mau: ['Dòng thời gian', 'Bản đồ có đường đi', 'Đám đông', 'Một người dẫn chuyện', 'Cận mặt phản ứng'], so: [4, 6] },
      { ten: 'Bước ngoặt', viec: 'khoảnh khắc quyết định', mau: ['Cận mặt phản ứng', 'Trích dẫn', 'Ảnh thật dán kẹp'], so: [2, 3] },
      { ten: 'Kết quả và ý nghĩa', viec: 'kết quả và vì sao còn nhớ đến hôm nay', mau: ['Số liệu lớn', 'Một người dẫn chuyện'], so: [1, 2] },
      { ten: 'Kết', viec: 'câu hỏi cho người xem, rồi nguồn tham khảo', mau: ['Cảnh kết', 'Thẻ nguồn'], so: [2, 2] },
    ] },
  giaima: { ten: 'Giải mã cỗ máy', mo: 'bóc một cỗ máy hay một quy trình ra từng phần, đánh số, giải thích cách chạy', cachKe: 'giaima', giay: [60, 100], bc: 'studio', nhac: 'suynghi', goi: 'kythuat', doan: 'một người dẫn chuyện',
    nhip: [
      { ten: 'Câu móc', viec: 'một điều ít ai biết về cỗ máy này', mau: ['Câu hỏi mở đầu', 'Số liệu lớn'], so: [1, 1] },
      { ten: 'Toàn cảnh', viec: 'cỗ máy to cỡ nào, dùng để làm gì', mau: ['So sánh kích thước', 'Một người dẫn chuyện'], so: [1, 2] },
      { ten: 'Bóc lớp', viec: 'các bộ phận chính, đánh số', mau: ['Hình cắt lớp đánh số', 'Tháo rời bộ phận'], so: [2, 3] },
      { ten: 'Cách chạy', viec: 'các bước cỗ máy làm việc', mau: ['Sơ đồ dòng chảy', 'Phóng to chi tiết'], so: [2, 3] },
      { ten: 'Con số', viec: 'các con số đáng nhớ', mau: ['Số liệu lớn', 'Bảng xếp hạng', 'Trước và sau'], so: [1, 2] },
      { ten: 'Kết', viec: 'điều rút ra và lời kêu gọi', mau: ['Cảnh kết'], so: [1, 1] },
    ] },
  visao: { ten: 'Vì sao (khoa học đời sống)', mo: 'trả lời một câu hỏi "vì sao" quen thuộc trong đời sống bằng cơ chế khoa học dễ hiểu', cachKe: 'kienthuc', giay: [50, 85], bc: 'studio', nhac: 'suynghi', goi: 'pastel', doan: 'một người dẫn chuyện, một bạn nhỏ hay hỏi',
    luat: 'Giải thích ở mức phổ thông, đúng như nguồn; không đưa lời khuyên chữa bệnh hay liều dùng cụ thể. Câu hỏi phải là điều người xem tự thấy hằng ngày.',
    nhip: [
      { ten: 'Câu móc', viec: 'câu hỏi vì sao về một hiện tượng ai cũng từng thấy', mau: ['Câu hỏi mở đầu', 'Số liệu lớn'], so: [1, 1] },
      { ten: 'Hiểu lầm', viec: 'điều nhiều người vẫn tưởng, và vì sao chưa đúng', mau: ['Hai người đối thoại', 'Một người dẫn chuyện', 'Trước và sau'], so: [1, 2] },
      { ten: 'Cơ chế', viec: 'giải thích từng bước điều thật sự xảy ra, mỗi cảnh một bước', mau: ['Sơ đồ dòng chảy', 'Hình cắt lớp đánh số', 'Phóng to chi tiết', 'So sánh kích thước'], so: [2, 3] },
      { ten: 'Con số', viec: 'một hai con số đáng nhớ có trong nguồn', mau: ['Số liệu lớn', 'Bảng xếp hạng'], so: [1, 2] },
      { ten: 'Áp dụng', viec: 'điều người xem làm hoặc để ý được ngay trong đời sống', mau: ['Một người dẫn chuyện', 'Trước và sau', 'Sơ đồ dòng chảy'], so: [1, 2] },
      { ten: 'Kết', viec: 'câu hỏi cho người xem, rồi nguồn tham khảo', mau: ['Cảnh kết', 'Thẻ nguồn'], so: [2, 2] },
    ] },
  convat: { ten: 'Chuyện con vật', mo: 'kể một khả năng lạ có thật của một loài vật và giải thích vì sao nó làm được', cachKe: 'kienthuc', giay: [60, 95], bc: 'que', nhac: 'vui', goi: 'xanhla', doan: 'người dẫn chuyện, một bạn nhỏ cùng khám phá',
    luat: 'Con vật xuất hiện bằng đồ vật trong kho hoặc vật vẽ mới "moi:<tên con vật>" (tối đa 2 con). Không gán cho loài vật suy nghĩ, cảm xúc mà nguồn không nói; số đo phải đúng nguồn.',
    nhip: [
      { ten: 'Câu móc', viec: 'khả năng gây bất ngờ nhất của con vật', mau: ['Số liệu lớn', 'Câu hỏi mở đầu'], so: [1, 1] },
      { ten: 'Làm quen', viec: 'con vật sống ở đâu, to cỡ nào', mau: ['So sánh kích thước', 'Bản đồ có đường đi', 'Một người dẫn chuyện'], so: [1, 2] },
      { ten: 'Khả năng', viec: 'khả năng đặc biệt, mỗi cảnh một khả năng', mau: ['Phóng to chi tiết', 'Hình cắt lớp đánh số', 'Trước và sau'], so: [2, 3] },
      { ten: 'Vì sao làm được', viec: 'bộ phận hay cơ chế giúp nó làm được', mau: ['Sơ đồ dòng chảy', 'Hình cắt lớp đánh số', 'Phóng to chi tiết'], so: [1, 2] },
      { ten: 'Con số', viec: 'các con số đáng nhớ có trong nguồn', mau: ['Số liệu lớn', 'Bảng xếp hạng'], so: [1, 2] },
      { ten: 'Kết', viec: 'câu hỏi cho người xem, rồi nguồn tham khảo', mau: ['Cảnh kết', 'Thẻ nguồn'], so: [2, 2] },
    ] },
  vuan: { ten: 'Vụ án và hồ sơ', mo: 'mở hồ sơ một vụ án lịch sử đã khép lại, đi theo từng manh mối tới lời giải', cachKe: 'taihien', giay: [80, 130], bc: 'vanphong', nhac: 'suynghi', goi: 'baoin', doan: 'người dẫn chuyện trong vai người mở hồ sơ, các nhân vật lịch sử trong vụ án',
    luat: 'Chỉ chọn vụ án lịch sử đã khép lại từ lâu và có trong sách sử hoặc bách khoa; không nêu tên người còn sống, không tả chi tiết bạo lực, không kết luận ai có tội khi nguồn còn tranh cãi (nói rõ là còn tranh cãi).',
    nhip: [
      { ten: 'Câu móc', viec: 'điều bí ẩn nhất của vụ án', mau: ['Câu hỏi mở đầu', 'Số liệu lớn'], so: [1, 1] },
      { ten: 'Thẻ hồ sơ', viec: 'tên vụ án và năm', mau: ['Thẻ tiêu đề'], so: [1, 1] },
      { ten: 'Hiện trường', viec: 'chuyện gì, ở đâu, khi nào, những ai liên quan', mau: ['Bản đồ có đường đi', 'Dòng thời gian', 'Một người dẫn chuyện'], so: [2, 3] },
      { ten: 'Manh mối', viec: 'mỗi cảnh một manh mối có trong nguồn', mau: ['Phóng to chi tiết', 'Trích dẫn', 'Ảnh thật dán kẹp', 'Hai người đối thoại'], so: [3, 4] },
      { ten: 'Lật ngược', viec: 'điều làm thay đổi cách hiểu vụ án', mau: ['Cận mặt phản ứng', 'Trước và sau'], so: [1, 2] },
      { ten: 'Khép hồ sơ', viec: 'vụ án kết thúc thế nào, điều gì còn tranh cãi', mau: ['Một người dẫn chuyện', 'Dòng thời gian'], so: [1, 2] },
      { ten: 'Kết', viec: 'câu hỏi cho người xem, rồi nguồn tham khảo', mau: ['Cảnh kết', 'Thẻ nguồn'], so: [2, 2] },
    ] },
  truyenngan: { ten: 'Truyện ngắn có thoại', mo: 'một câu chuyện hư cấu ngắn, hai ba nhân vật nói qua lại, kết bằng một bài học', cachKe: 'cothoai', giay: [45, 80], bc: 'nha', nhac: 'nhe', doan: 'hai đến ba nhân vật có tên, người dẫn chuyện nói ít', khongTraCuu: true,
    luat: 'Truyện hư cấu: nhân vật tên Việt bình thường, không trùng tên người nổi tiếng; không nêu số liệu hay sự kiện như sự thật. Thoại tự nhiên, giọng Bắc, mỗi lượt thoại một câu ngắn; phần lớn lời là thoại của nhân vật.',
    nhip: [
      { ten: 'Mở cảnh', viec: 'nhân vật và tình huống trong một câu', mau: ['Một người dẫn chuyện', 'Hai người đối thoại'], so: [1, 1] },
      { ten: 'Xung đột', viec: 'hai người nói qua lại, mâu thuẫn rõ', mau: ['Hai người đối thoại', 'Cận mặt phản ứng'], so: [2, 3] },
      { ten: 'Leo thang', viec: 'chuyện căng hơn, có thêm áp lực', mau: ['Hai người đối thoại', 'Cận mặt phản ứng', 'Đám đông'], so: [1, 2] },
      { ten: 'Bước ngoặt', viec: 'một câu nói hoặc hành động đổi tình thế', mau: ['Cận mặt phản ứng', 'Trích dẫn'], so: [1, 1] },
      { ten: 'Giải quyết', viec: 'nhân vật làm gì để gỡ chuyện', mau: ['Hai người đối thoại', 'Trước và sau'], so: [1, 2] },
      { ten: 'Kết', viec: 'một câu bài học và câu hỏi cho người xem', mau: ['Cảnh kết'], so: [1, 1] },
    ] },
};
/** Nạp công thức riêng (sao chép từ video mẫu) vào bảng chung, để mọi màn và dây chuyền dùng như công thức có sẵn. */
export function dangKyCongThuc(ma: string, ct: CongThuc) { if (!/^rieng-[a-z0-9-]{1,40}$/.test(ma)) return false; CONG_THUC[ma] = ct; return true; }
export const boCongThuc = (ma: string) => { if (ma.startsWith('rieng-')) delete CONG_THUC[ma]; };
export const TEN_CONG_THUC: Record<string, string> = Object.fromEntries(Object.entries(CONG_THUC).map(([k, v]) => [k, v.ten]));
export const soCanhCua = (ct: CongThuc): [number, number] => [ct.nhip.reduce((a, n) => a + n.so[0], 0), ct.nhip.reduce((a, n) => a + n.so[1], 0)];

/** Bản thô agent trả về cho một công thức. themDV: diễn viên mới cần cho đề tài, nối vào đoàn. */
export const BanTho = z.object({ ten: z.string().min(1).max(120), themDV: z.array(z.record(z.string(), z.unknown())).max(6).default([]), canh: z.array(CanhTho.extend({ nhip: z.string().optional() })).min(3).max(30) });
export type TBanTho = z.infer<typeof BanTho>;
const catTu = (s: unknown, n: number) => { const t = String(s ?? '').trim(); if (t.length <= n) return t; const c = t.slice(0, n + 1).lastIndexOf(' '); return (c > n * 0.5 ? t.slice(0, c) : t.slice(0, n)).trim(); };
/** Nắn bản thô trước khi kiểm: lỗi định dạng vặt (mục thiếu chữ, chữ dài quá ô, thừa mục) thì sửa luôn, không bắt agent viết lại cả phim. */
export function nanBanTho(x: unknown): unknown {
  if (!x || typeof x !== 'object') return x; const o = x as Record<string, unknown>;
  if (!Array.isArray(o.canh)) return x;
  return { ...o, ten: catTu(o.ten, 120), canh: o.canh.slice(0, 30).map((c0: unknown) => { if (!c0 || typeof c0 !== 'object') return c0; const c = { ...(c0 as Record<string, unknown>) };
    if (typeof c.ten === 'string') c.ten = catTu(c.ten, 60); for (const k of ['td', 'tdHinh']) if (typeof c[k] === 'string') c[k] = catTu(c[k], 40); else delete c[k];
    if (Array.isArray(c.loi)) c.loi = c.loi.filter(l => Array.isArray(l) && l[2]).slice(0, 3).map(l => [String(l[0] ?? ''), catTu(l[1], 30), catTu(l[2], 200)]);
    if (Array.isArray(c.muc)) c.muc = c.muc.filter(m => m && typeof m === 'object' && ((m as { t?: unknown }).t || (m as { v?: unknown }).v)).slice(0, 6).map(m0 => { const m = m0 as { t?: unknown; v?: unknown }, t = m.t ? catTu(m.t, 70) : catTu(m.v, 70), v = m.t && m.v != null && String(m.v).trim() ? catTu(m.v, 18) : undefined; return v ? { t, v } : { t }; });
    else delete c.muc;
    if (Array.isArray(c.nguon)) c.nguon = [...new Set(c.nguon.map(Number).filter(n => Number.isInteger(n) && n >= 1))].slice(0, 8); else delete c.nguon; return c; }) };
}
/** Dựng cả phim từ bản thô. Trả về phim đã qua kiểm, kèm các điểm lệch công thức (thiếu nhịp, sai mẫu) để agent sửa ở lượt sau. */
export function dungPhim(p: TPhim, ma: string, tho: TBanTho): { kq: KetQuaKiem; lech: string[] } {
  const ct = CONG_THUC[ma], lech: string[] = [], moi = tho.themDV.filter(d => typeof d.id === 'string' && !p.dienVien.some(x => x.id === d.id)) as unknown as TDienVien[];
  const goc = { ...p, cachKe: ct.cachKe, dienVien: [...p.dienVien, ...moi] };
  const canh = tho.canh.map((x, i) => dungCanh(goc, x, i, ct.bc));
  for (const n of ct.nhip) { const so = tho.canh.filter(x => x.nhip === n.ten).length; if (so < n.so[0]) lech.push(`nhịp "${n.ten}" cần ít nhất ${n.so[0]} cảnh, mới có ${so}`); }
  tho.canh.forEach((x, i) => { const n = ct.nhip.find(y => y.ten === x.nhip); if (n && !n.mau.includes(x.mau)) lech.push(`cảnh ${i + 1} thuộc nhịp "${n.ten}" nhưng dùng mẫu "${x.mau}", nhịp này chỉ dùng: ${n.mau.join(', ')}`);
    const m = MAU_CANH[x.mau]; if (m.soMuc && (x.muc?.length ?? 0) < m.soMuc[0]) lech.push(`cảnh ${i + 1} (${x.mau}) cần ít nhất ${m.soMuc[0]} mục trong "muc"`); });
  return { kq: kiemPhim({ ...goc, ten: tho.ten, nhac: p.nhac ?? ct.nhac, nhacTheoDoan: p.nhacTheoDoan ?? true, nhanTuKhoa: p.nhanTuKhoa ?? true, ...(ct.goi && p.goi === 'vien' ? { goi: ct.goi } : {}), canh }), lech };
}
export const MO_HINH = Object.entries(TEN_HINH).map(([k, v]) => `${k}=${v}`).join(', ');
