// Cấu trúc tệp phim. Mọi thứ đi vào phim (người sửa, AI sửa, tệp nạp) đều phải qua kiemPhim().
import { HINH_DONG } from './hinh-dong';
import { z } from 'zod';
import { TEN_BC3_MA, TEN_CU, TEN_DT3, TEN_VAT_3D_MA, TEN_CHAT3, TEN_KHUON, TEN_MAT3, TEN_THAN3, TEN_KINH3, TEN_NET3, TEN_HU, TEN_PHUC3, TEN_TROI } from './ba-chieu/ten';
import { NEN_KH } from './ba-chieu/ten-khoa-hoc';
import { KHO, TEN_CO, TEN_DT, TEN_KIEU_NV, TEN_PHUC, TEN_VAO } from './kho';
import { GOC_NEN, TEN_CO_CANH, TEN_GAG, TEN_NEN } from './engine/canh-dien';
import { AM_NEN, GIONG, NHAC, TEN_DONG_CO, TIENG_DONG, VIENEU } from './tieng';
import { CACH_KE, HO_FONT, TEN_BONG, TEN_GIAY, TEN_GIO, TEN_KIEU_TD, TEN_NET, TEN_PHU_DE, TEN_TO } from './phongcach';

const mau = z.string().regex(/^#[0-9a-fA-F]{3,8}$/, 'màu phải dạng #RRGGBB');
const ma = z.string().regex(/^[a-z0-9_-]{1,32}$/, 'mã chỉ gồm chữ thường, số, gạch');
const trong = (tap: Record<string, unknown>, ten: string) => z.string().refine(v => v in tap, { error: i => `${ten} "${i.input}" không có trong kho` });

const mau6 = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'màu phải dạng #RRGGBB');
/** Tùy biến đè lên gói phong cách. Trường nào bỏ trống thì lấy theo gói. */
export const TuyBien = z.object({
  day: z.number().min(0).max(5), rung: z.number().min(0).max(1), to: trong(TEN_TO, 'kiểu tô'), kieuNet: trong(TEN_NET, 'kiểu nét'), giay: trong(TEN_GIAY, 'nền giấy'), bong: trong(TEN_BONG, 'kiểu bóng'), net: mau6,
  t1: mau6, t2: mau6, dat: mau6, go: mau6, n1: mau6, n2: mau6, sang: mau6,
  xam: z.number().min(0).max(1), nau: z.number().min(0).max(1), baoHoa: z.number().min(0).max(2), doSang: z.number().min(0.5).max(1.5),
  chu1: mau6, chu2: mau6, nhan: mau6, font: trong(HO_FONT, 'font chữ'), kieuTD: trong(TEN_KIEU_TD, 'kiểu tiêu đề'), phuDe: trong(TEN_PHU_DE, 'kiểu phụ đề'),
}).partial().strict();
export const TEN_CHAT_LUONG: Record<string, string> = {
  nhanh: 'Nhanh (Vector cơ bản)',
  studio: 'Studio 2D (Ánh sáng · Xóa phông · Khẩu hình)',
  cutout: 'Điện ảnh Lai (Nền HD · Cutout · Compositor)',
  tranhAI: 'Tranh AI Studio (95+ · Z-Image Turbo)',
};
export const TEN_AVATAR_STYLE: Record<string, string> = {
  khong: 'Mặc định xưởng',
  'open-peeps': 'Open Peeps (Minh họa họa sĩ)',
  lorelei: 'Lorelei (Anime nét mảnh)',
  notionists: 'Notionists (Biên tập hiện đại)',
  micah: 'Micah (Hoạt hình phẳng Studio)',
  adventurer: 'Adventurer (Hoạt hình sinh động)',
  cutout: 'Cutout HD (Ảnh tách nền)',
};
export const TEN_HAT: Record<string, string> = {
  tu: 'Tự động theo bối cảnh',
  khong: 'Tắt hạt',
  bui: 'Bụi nắng',
  mua: 'Mưa rơi',
  la: 'Lá bay',
  lua: 'Tia lửa',
  tuyet: 'Tuyết rơi',
  dom: 'Đom đóm',
};
export const AnhSang = z.object({
  xoaPhong: z.boolean().optional(),
  tiaNang: z.boolean().optional(),
  vignette: z.boolean().optional(),
  phatSang: z.boolean().optional(),
  hat: z.enum(['tu', 'khong', 'bui', 'mua', 'la', 'lua', 'tuyet', 'dom']).optional(),
});
export const DienVien = z.object({
  id: ma, ten: z.string().min(1).max(40), vai: z.string().max(80).default(''), nhom: z.string().default('Cửa hàng'),
  ao: mau, quan: mau.optional(), toc: mau.optional(), da: mau.optional(),
  kieu: trong(KHO.toc, 'kiểu tóc').optional(), pk: trong(KHO.tenPhuKien, 'phụ kiện').optional(),
  rau: z.union([z.number(), z.boolean()]).optional(), dang: z.number().min(0.7).max(1.4).optional(), cao: z.number().min(0.5).max(1.3).optional(),
  diem: z.number().optional(), giong: z.string().optional(), /* tên giọng VieNeu riêng của người này, thắng giọng chung của vai */ tenGiong: z.string().regex(/^[\p{L}\p{N}][\p{L}\p{N} .-]{0,40}$/u).optional(),
  phuc: trong(TEN_PHUC, 'trang phục').optional(), phuc3: trong(TEN_PHUC3, 'trang phục 3D').optional(), khuon: trong(TEN_KHUON, 'khuôn mặt 3D').optional(), mat3: trong(TEN_MAT3, 'kiểu mắt 3D').optional(), than3: trong(TEN_THAN3, 'dáng người 3D').optional(), kinh3: trong(TEN_KINH3, 'kính 3D').optional(), net3: z.partialRecord(trong(TEN_NET3, 'nét mặt riêng'), z.number().min(0).max(200)).optional(), nhan: z.number().int().min(0).max(2).optional(), mauPk: mau.optional(), co: trong(TEN_CO, 'đồ đeo cổ').optional(), mauCo: mau.optional(), mo: z.string().max(200).optional(), dauHieu: z.array(z.string().min(1).max(40)).max(3).optional(),
  avatarStyle: z.enum(['khong', 'open-peeps', 'lorelei', 'notionists', 'micah', 'adventurer', 'cutout']).optional(),
  cutout: z.string().regex(/^[a-z0-9_-]+\.png$/).optional(),
  bang: z.object({ giong: z.number().min(0).max(4), dauHieu: z.number().min(0).max(2), hinh: z.number().min(0).max(2), ro: z.number().min(0).max(2), nhanXet: z.string().max(300).default(''), nguon: z.string().max(40).default('') }).optional(),
});
export const VaiTrongCanh = z.object({
  id: ma, x: z.number().min(-0.2).max(1.2), mat: trong(KHO.netMat, 'nét mặt').default('vui'), tay: trong(KHO.tenTay, 'tư thế tay').default('buong'),
  h: z.union([z.literal(1), z.literal(-1)]).default(1), vao: trong(TEN_VAO, 'động tác vào').optional(), dt: trong(TEN_DT, 'động tác').optional(), cam: trong(KHO.doVat, 'đồ vật cầm tay').optional(),
  /** Phim 3D: màu áo riêng của cảnh này (đổi áo để báo ngày trôi qua), đồ vật khối cầm tay, động tác chỉ có trong phim 3D. */
  ao: mau.optional(), cam3: trong(TEN_VAT_3D_MA, 'đồ vật 3D').optional(), dt3: trong(TEN_DT3, 'động tác 3D').optional(),
});
/** Một cú máy của phim 3D. k: lúc bắt đầu, tính theo phần của cảnh (0 đến 1). v: vai được quay. */
export const CuMay = z.object({ k: z.number().min(0).max(1), co: trong(TEN_CU, 'cú máy'), v: ma.optional(), mat: trong(KHO.netMat, 'nét mặt').optional(), tay: trong(KHO.tenTay, 'tư thế tay').optional(), dt: z.string().max(12).optional(), vat: trong(TEN_VAT_3D_MA, 'đồ vật 3D').optional(), /** hiệu ứng hình của cú */ hu: trong(TEN_HU, 'hiệu ứng 3D').optional() });
export const DoVatTrongCanh = z.object({ id: trong(KHO.doVat, 'đồ vật'), x: z.number().min(0).max(1), y: z.number().min(0).max(1), s: z.number().min(0.3).max(2.5).default(1) });
/** Chữ trên hình. td: tiêu đề, nh: nhãn, cg: chú thích có mũi tên chỉ vào đồ vật (vat = thứ tự đồ vật trong cảnh, phu = dòng nhỏ). */
export const Chu = z.object({ k: z.enum(['td', 'nh', 'cg']), t: z.string().min(1).max(60), phu: z.string().max(50).optional(), vat: z.number().int().min(0).max(5).optional() });
/** Một câu đã lồng tiếng: khóa của tệp tiếng, giây bắt đầu trong cảnh, độ dài, đường bao âm lượng (mỗi chữ số là một nấc 0 đến 9, 20 nấc mỗi giây). */
export const Tieng = z.object({ k: z.string().regex(/^[0-9a-f]{16}$/), bd: z.number().min(0).max(40), dai: z.number().min(0.05).max(40), bien: z.string().regex(/^[0-9]*$/).max(900), tu: z.array(z.number().min(0).max(40)).max(80).optional(), viseme: z.array(z.tuple([z.number(), z.enum(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'X'])])).max(400).optional() });
export const TEN_HINH: Record<string, string> = { the: 'Thẻ chữ lớn', so: 'Số liệu lớn', ds: 'Bảng xếp hạng', liet: 'Danh sách', lai: 'Bảng lãi lỗ', moc: 'Dòng thời gian', buoc: 'Sơ đồ các bước', pheu: 'Phễu', trich: 'Trích dẫn', sosanh: 'Trước và sau', chuthich: 'Chú thích đánh số', thao: 'Tháo rời bộ phận', lup: 'Phóng to chi tiết', bando: 'Bản đồ có đường đi', anhto: 'Ảnh thật toàn màn', dong: 'Đám đông', chat: 'Khung tin nhắn', hd: 'Hình động' };
/** Hình thông tin của cảnh. muc: các mục (t = chữ, v = số hoặc mốc). vat: đồ vật được chú thích. dong: đám đông vẽ theo diễn viên nv. */
/** Ảnh thật đã tải về: tên tệp trong du-lieu/anh, trang gốc để ghi công, cụm tìm (tiếng Anh tìm Wikimedia tốt hơn). */
const ANH_THAT = { tep: z.string().regex(/^[0-9a-f]{16}\.(jpg|png)$/).optional(), trang: z.string().max(400).optional(), tim: z.string().max(80).optional() };
export const Hinh = z.object({ ...ANH_THAT, k: trong(TEN_HINH, 'kiểu hình'), /** mã trong kho hình động, chỉ dùng khi k = hd */ hd: trong(HINH_DONG, 'hình động').optional(), td: z.string().max(40).optional(), muc: z.array(z.object({ t: z.string().min(1).max(70), v: z.string().max(18).optional() })).max(6).default([]), vat: trong(KHO.doVat, 'đồ vật').optional(), nv: ma.optional() }).refine(h => h.k !== 'hd' || !!h.hd, { error: 'hình động thiếu mã hd' });
export const Loi = z.tuple([ma, z.string().max(30), z.string().min(1).max(200)]);
export const Canh = z.object({
  ten: z.string().min(1).max(60), dai: z.number().min(1.5).max(40), bc: trong(KHO.boiCanh, 'bối cảnh'), mau: z.string().default('Một người dẫn chuyện'),
  chu: z.array(Chu).max(3).default([]), nv: z.array(VaiTrongCanh).max(3), dv: z.array(DoVatTrongCanh).max(6).default([]),
  anh: z.object({ chu: z.string().max(60), gp: z.string().max(30), ...ANH_THAT }).nullable().default(null),
  loi: z.array(Loi).max(4), cam: z.string().default('Đẩy vào chậm'),
  gio: trong(TEN_GIO, 'giờ trong cảnh').optional(), chuyen: z.string().refine(v => KHO.chuyenCanh.includes(v), { error: 'kiểu chuyển cảnh không có trong kho' }).optional(),
  tieng: z.array(Tieng).max(4).optional(), hinh: Hinh.optional(),
  /** Tách cảnh thành 2 nhịp hình: trước giây này chỉ có hình thông tin chiếm gần cả khung, từ giây này cắt sang cận mặt nhân vật chính. */
  tach: z.number().min(0.5).max(3).optional(),
  /** Phóng nhân vật của cảnh (1 là cỡ thường): cảnh mở đầu cho nhân vật chính to giữa khung. */
  to: z.number().min(1).max(1.6).optional(),
  /** Dàn hình: cỡ cảnh lúc mở, góc nền, nền nhấn, hiệu ứng gây cười quanh người nói (vat: đồ vật rơi). Phim dài tự điền theo lời, sửa tay được. */
  co: trong(TEN_CO_CANH, 'cỡ cảnh').optional(), goc: trong(GOC_NEN, 'góc nền').optional(), nen: trong(TEN_NEN, 'nền nhấn').optional(),
  gag: z.object({ k: trong(TEN_GAG, 'hiệu ứng'), vat: trong(KHO.doVat, 'đồ vật').optional() }).optional(),
  /** Bàn trước mặt nhân vật: đồ vật nhỏ của cảnh đặt trên bàn, người đứng sau bàn. */
  ban: z.boolean().optional(),
  /** Clip quay bằng Google Flow đã nhập (du-lieu/clip/<ma>): phủ kín khung cảnh, chữ và phụ đề vẫn vẽ trên clip. tieng: clip có tiếng thì trộn vào như giọng. */
  clip: z.object({ ma: z.string().regex(/^[0-9a-f]{16}$/), dai: z.number().min(0.3).max(20), so: z.number().int().min(1).max(400), tieng: z.boolean() }).optional(),
  /** Âm nền của cảnh: bỏ trống là tự chọn theo bối cảnh, chuỗi rỗng là tắt. dong: tiếng động người dùng đặt (giây tính từ đầu cảnh), bỏ trống là tự đặt. */
  amNen: z.string().refine(v => v === '' || v in AM_NEN, { error: 'âm nền không có trong kho' }).optional(),
  dong: z.array(z.object({ k: trong(TIENG_DONG, 'tiếng động'), t: z.number().min(0).max(40) })).max(8).optional(),
  /** Đổi nhạc nền bắt đầu từ cảnh này (chuyển mềm 1 giây). Chuỗi rỗng là tắt nhạc từ cảnh này. */
  nhac: z.string().refine(v => v === '' || v in NHAC, { error: 'nhạc nền không có trong kho' }).optional(),
  /** Graphics 2.0: ảnh nền HD minh họa (du-lieu/do-hoa/<ten>), cờ tranh AI toàn cảnh (không đè nhân vật SVG) và hiệu ứng Lottie FX. */
  nenAnh: z.string().regex(/^[a-z0-9_-]+\.(jpg|png|webp)$/).optional(),
  tranhAI: z.boolean().optional(),
  lottie: z.string().max(40).optional(),
  /** Phim 3D: bối cảnh khối, danh sách cú máy (bỏ trống thì máy tự cắt theo lời), trời mưa. */
  /** Phim khoa học: mỗi câu một dòng lệnh cho bàn dựng mô hình. n: nhãn, s: sự cố. */
  kh: z.array(z.object({ j: z.number().int().min(0).max(5), k: z.number().min(0).max(1), lenh: z.array(z.string().max(80)).max(8), n: z.string().max(40).optional(), s: z.string().max(40).optional() })).max(6).optional(),
  bc3: trong(TEN_BC3_MA, 'bối cảnh 3D').optional(), quay: z.array(CuMay).max(16).optional(), mua: z.boolean().optional(), dong3: z.boolean().optional(), troi3: trong(TEN_TROI, 'trời 3D').optional(), dv3: z.array(trong(TEN_VAT_3D_MA, 'đồ vật 3D')).max(4).optional(),
});
export const Phim = z.object({
  phienBan: z.literal(1).default(1), ten: z.string().min(1).max(120), kho: z.enum(['16:9', '9:16', '1:1']).default('16:9'),
  goi: z.string().refine(v => KHO.goi.some(g => g.k === v), { error: 'gói phong cách không có trong kho' }).default('vien'),
  kieuNV: trong(TEN_KIEU_NV, 'kiểu vẽ nhân vật').default('chibi'), tuy: TuyBien.optional(), cachKe: trong(CACH_KE, 'cách kể').default('kinhdoanh'),
  tocNoi: z.number().min(0.8).max(1.5).optional(), nhac: trong(NHAC, 'nhạc nền').optional(), amNhac: z.number().min(0).max(1).optional(), tiengDong: z.number().min(0).max(1).optional(), dongCo: trong(TEN_DONG_CO, 'động cơ giọng').optional(), vieneu: z.record(z.string(), z.string()).refine(r => Object.entries(r).every(([k, v]) => k in GIONG && v in VIENEU), 'giọng VieNeu không có trong danh sách').optional(), ngon: z.enum(['vi', 'en', 'ja', 'es', 'fr', 'ko', 'zh']).optional(), sau: z.number().min(0).max(1).optional(), dienTuDong: z.boolean().optional(), /** Dàn hình phim dài: tự cắt cỡ cảnh trong cảnh, tay chuyển mềm, có người qua lại phía sau. */ danHinh: z.boolean().optional(), nhacTheoDoan: z.boolean().optional(), nhanTuKhoa: z.boolean().optional(), moMo: z.boolean().optional(), the3d: z.boolean().optional(), ghiChu: z.string().max(4000).optional(),
  /** Từ điển cách đọc: viết thế nào thì đọc thế nào khi lồng tiếng (tên riêng, chữ viết tắt). Lấy từ tuyến nhân vật hoặc sửa tay. */
  docTen: z.record(z.string().min(1).max(40), z.string().min(1).max(80)).optional(),
  /** Graphics 2.0: chế độ dựng đồ họa (nhanh | studio | cutout | tranhAI) và cấu hình ánh sáng/hậu kỳ điện ảnh. */
  /** Phim 3D tô bóng hoạt hình: doithuong là người đời thường, dautron là người đầu tròn trắng. phuDe3: hiện phụ đề chạy theo lời. */
  baChieu: z.enum(['doithuong', 'dautron', 'khoahoc']).optional(), /** đọc nhanh chậm, to nhỏ theo cảm xúc từng câu */ docCam: z.boolean().optional(), /** bàn dựng của phim khoa học: nền và các món */ kh: z.object({ nen: trong(NEN_KH, 'nền khoa học'), vat: z.array(z.object({ id: ma, k: z.string().max(16), cho: z.string().max(80).optional(), co: z.tuple([z.number(), z.number(), z.number()]).optional(), mau: mau.optional(), ten: z.string().max(40).optional(), /** ngoại hình người được chọn, chỉ dùng cho món người */ dv: DienVien.partial().optional() })).max(60) }).optional(), /** chất hình 3D, bỏ trống là hoathinh */ chat3: trong(TEN_CHAT3, 'chất hình 3D').optional(), /** tạo hình nhân vật, bỏ trống là theo cách kể */ dang3: z.enum(['doithuong', 'dautron']).optional(), phuDe3: z.boolean().optional(), /** phim khoa học ngắn dưới một phút: cắt nhanh, phụ đề từng cụm một đến ba chữ */ nhanh3: z.boolean().optional(),
  chatLuong: z.enum(['nhanh', 'studio', 'cutout', 'tranhAI']).optional(),
  anhSang: AnhSang.optional(),
  dienVien: z.array(DienVien).min(1).max(30), canh: z.array(Canh).min(1).max(400),
}).superRefine((p, ctx) => {
  const co = new Set(p.dienVien.map(d => d.id));
  if (co.size !== p.dienVien.length) ctx.addIssue({ code: 'custom', path: ['dienVien'], message: 'hai diễn viên trùng mã' });
  p.canh.forEach((c, i) => {
    c.nv.forEach((n, j) => { if (!co.has(n.id)) ctx.addIssue({ code: 'custom', path: ['canh', i, 'nv', j, 'id'], message: `vai "${n.id}" không có trong đoàn diễn viên` }); });
    c.loi.forEach((l, j) => { if (!co.has(l[0])) ctx.addIssue({ code: 'custom', path: ['canh', i, 'loi', j, 0], message: `người nói "${l[0]}" không có trong đoàn diễn viên` }); });
  });
});
/** Ngôn ngữ phim: lời, chữ trên hình và giọng đọc. Bỏ trống là tiếng Việt. */
export const TEN_NGON: Record<string, string> = { vi: 'Tiếng Việt', en: 'Tiếng Anh', ja: 'Tiếng Nhật', es: 'Tiếng Tây Ban Nha', fr: 'Tiếng Pháp', ko: 'Tiếng Hàn', zh: 'Tiếng Trung' };
export type TPhim = z.infer<typeof Phim>;
export type TCanh = z.infer<typeof Canh>;
export type TDienVien = z.infer<typeof DienVien>;
export type TCuMay = z.infer<typeof CuMay>;
export type TVai = z.infer<typeof VaiTrongCanh>;

export type KetQuaKiem = { ok: true; phim: TPhim } | { ok: false; loi: string[] };
export function kiemPhim(duLieu: unknown): KetQuaKiem {
  const r = Phim.safeParse(duLieu);
  if (r.success) return { ok: true, phim: r.data };
  return { ok: false, loi: r.error.issues.slice(0, 12).map(i => `${i.path.join('.') || 'phim'}: ${i.message}`) };
}
export const tongGiay = (p: TPhim) => p.canh.reduce((a, c) => a + c.dai, 0);
export const batDau = (p: TPhim, i: number) => p.canh.slice(0, i).reduce((a, c) => a + c.dai, 0);
export const demTieng = (s: string) => s.replace(/\*/g, '').trim().split(/\s+/).filter(Boolean).length;

/** Gói phong cách người dùng tự lưu: gói gốc + tùy biến + cách kể + kiểu vẽ nhân vật, đặt tên để áp lại cho phim khác. */
export const GoiRieng = z.object({ ten: z.string().min(1).max(40), goi: Phim.shape.goi, tuy: TuyBien.optional(), cachKe: Phim.shape.cachKe, kieuNV: Phim.shape.kieuNV });
export type TGoiRieng = z.infer<typeof GoiRieng>;
