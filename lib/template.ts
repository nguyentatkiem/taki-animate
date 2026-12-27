// Template phim: bộ khung của một tập phim đã bỏ hết nội dung (lời, chữ, tên người), chỉ giữ cấu trúc và chất liệu:
// thứ tự cảnh, mẫu cảnh, độ dài, bối cảnh, máy quay, chuyển cảnh, số người, ai nói, kiểu hình, cùng khổ, phong cách, kiểu vẽ, nhạc.
// Nguồn template: giải mã tập phim của xưởng (tệp phim), giải mã video (máy chủ, có AI nhìn), hoặc chuyển từ repo mã nguồn mở.
import { HINH_DONG } from './hinh-dong';
import { z } from 'zod';
import { KHO, TEN_KIEU_NV } from './kho';
import { canhHinhDong, CONG_THUC, dungCanh, MAU_CANH, type CongThuc, type TCanhTho } from './mau-canh';
import { CACH_KE } from './phongcach';
import { Canh, DienVien, VaiTrongCanh, demTieng, kiemPhim, TEN_HINH, tongGiay, type KetQuaKiem, type TDienVien, type TCanh, type TPhim } from './schema';
import { NHAC } from './tieng';

const mau6 = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const DienXuat = VaiTrongCanh.omit({ id: true }).extend({ vai: z.number().int().min(0).max(11) });
const DanCanh = Canh.pick({ co: true, goc: true, nen: true, gag: true, ban: true, to: true, tach: true, dv: true }).extend({
  nv: z.array(DienXuat).max(3),
  vat: VaiTrongCanh.shape.cam,
  nhan: z.string().min(1).max(40),
  muc: z.array(z.object({ t: z.string().min(1).max(60), v: z.string().max(18).optional() })).max(6).optional(),
});
export const CanhKhuon = z.object({
  dan: DanCanh.optional(),
  phan: z.string().min(1).max(40), viec: z.string().max(200).default(''),
  mau: z.string().refine(v => v in MAU_CANH, { error: i => `mẫu cảnh "${i.input}" không có` }),
  dai: z.number().min(1.5).max(40), bc: z.string().optional(), cam: z.string().optional(), chuyen: z.string().optional(), gio: z.string().optional(),
  soNguoi: z.number().int().min(0).max(3).default(1), nguoiNoi: z.array(z.number().int().min(0).max(11)).max(4).default([]),
  hinh: z.string().refine(v => v in TEN_HINH).optional(), hd: z.string().refine(v => v in HINH_DONG, { error: 'không có hình động này' }).optional(), soMuc: z.number().int().min(0).max(6).optional(),
  chu: z.array(z.enum(['td', 'nh', 'cg'])).max(3).default([]), coAnh: z.boolean().optional(), soTieng: z.number().int().min(0).max(400).optional(),
});
export const VaiKhuon = DienVien.pick({
  quan: true, da: true, pk: true, rau: true, dang: true, cao: true, mauPk: true, co: true, mauCo: true, mo: true, dauHieu: true,
}).extend({ ten: DienVien.shape.ten.optional(), vaiTro: z.string().min(1).max(80), nhom: z.string().max(40).optional(), ao: mau6.optional(), toc: mau6.optional(), kieu: z.string().optional(), phuc: z.string().optional() });
export const NguonTemplate = z.object({
  loai: z.enum(['phim', 'video', 'repo', 'hinh']), ten: z.string().max(160), repo: z.string().max(120).optional(), duong: z.string().max(240).optional(),
  url: z.string().max(400).optional(), giayPhep: z.string().max(40).optional(), tacGia: z.string().max(120).optional(), tao: z.number(),
});
export const TemplatePhim = z.object({
  banDayDu: z.object({ ngan: z.string().regex(/^[a-z0-9-]{3,48}$/), bia: z.number().int().nonnegative(), dung: z.array(z.string().max(150)).min(1).max(6) }).optional(),
  phienBan: z.literal(1).default(1), ten: z.string().min(1).max(80), mo: z.string().max(400).default(''), the: z.array(z.string().max(24)).max(8).default([]),
  kho: z.enum(['16:9', '9:16', '1:1']), goi: z.string(), kieuNV: z.string(), cachKe: z.string(), nhac: z.string().optional(), tocNoi: z.number().min(0.8).max(1.5).optional(), tuy: z.record(z.string(), z.unknown()).optional(),
  vai: z.array(VaiKhuon).min(1).max(12), canh: z.array(CanhKhuon).min(1).max(120), nguon: NguonTemplate, ghiChu: z.string().max(800).optional(),
});
export type TTemplate = z.infer<typeof TemplatePhim>;
export type TCanhKhuon = z.infer<typeof CanhKhuon>;
export type TNguon = z.infer<typeof NguonTemplate>;

/** Sửa template về giá trị hợp lệ với kho hiện có (template từ máy khác hay repo có thể mang tên lạ), rồi kiểm. */
export function chuanHoa(x: unknown): { ok: true; tpl: TTemplate } | { ok: false; loi: string[] } {
  const r = TemplatePhim.safeParse(x);
  if (!r.success) return { ok: false, loi: r.error.issues.slice(0, 8).map(i => `${i.path.join('.') || 'template'}: ${i.message}`) };
  const t = r.data, soVai = t.vai.length;
  if (t.banDayDu && !/^https:\/\/www\.youtube\.com\/(watch\?|shorts\/)/.test(t.nguon.url ?? ''))
    return { ok: false, loi: ['Thiếu liên kết video tham khảo'] };
  if (t.banDayDu && (t.banDayDu.bia >= t.canh.length || t.canh.some(c => !c.dan || c.dan.nv.length !== c.soNguoi || c.dan.nv.some(n => n.vai >= soVai) || !c.nguoiNoi.length || c.nguoiNoi.some(v => v >= soVai))))
    return { ok: false, loi: ['Thiếu dàn cảnh hoặc sai chỉ số vai trong bản đầy đủ'] };
  return { ok: true, tpl: {
    ...t, goi: KHO.goi.some(g => g.k === t.goi) ? t.goi : 'vien', kieuNV: t.kieuNV in TEN_KIEU_NV ? t.kieuNV : 'chibi', cachKe: t.cachKe in CACH_KE ? t.cachKe : 'kienthuc', nhac: t.nhac && t.nhac in NHAC ? t.nhac : undefined,
    canh: t.canh.map(c => ({ ...c, bc: c.bc && KHO.boiCanh[c.bc] ? c.bc : undefined, cam: c.cam && KHO.mayQuay.includes(c.cam) ? c.cam : undefined, chuyen: c.chuyen && KHO.chuyenCanh.includes(c.chuyen) ? c.chuyen : undefined, nguoiNoi: c.nguoiNoi.filter(n => n < soVai) })),
  } };
}

/** Phần (nhịp) của từng cảnh: theo Thẻ chương nếu phim có chương, không thì Mở đầu, Thân bài, Kết theo vị trí và mẫu cảnh. */
export function chiaPhan(mau: string[]): string[] {
  if (mau.some(m => m === 'Thẻ chương')) { let so = 0; return mau.map(m => (m === 'Thẻ chương' ? `Phần ${++so}` : so ? `Phần ${so}` : 'Mở đầu')); }
  const n = mau.length, moDau = Math.max(1, Math.min(2, Math.round(n * 0.15))), ket = MAU_CANH[mau[n - 1]]?.nhom === 'Mở và đóng' || n > 3 ? 1 : 0;
  return mau.map((_, i) => (i < moDau && n > 2 ? 'Mở đầu' : i >= n - ket ? 'Kết' : 'Thân bài'));
}

/** Giải mã một tập phim của xưởng thành template: giữ khung, bỏ lời, chữ, tên người và đồ vật cụ thể. Không gọi AI. */
export function giaiMaPhim(p: TPhim, nguon: Omit<TNguon, 'tao'> & { tao?: number }): TTemplate {
  const viTri = new Map(p.dienVien.map((d, i) => [d.id, i])), dung = new Set<number>();
  const mau = p.canh.map(c => (MAU_CANH[c.mau] ? c.mau : c.hinh ? (Object.entries(MAU_CANH).find(([, m]) => m.hinh === c.hinh!.k)?.[0] ?? 'Một người dẫn chuyện') : c.nv.length >= 2 ? 'Hai người đối thoại' : 'Một người dẫn chuyện'));
  const phan = chiaPhan(mau);
  const canh: TCanhKhuon[] = p.canh.map((c, i) => {
    const noi = [...new Set(c.loi.map(l => viTri.get(l[0])).filter((v): v is number => v !== undefined))]; noi.forEach(v => dung.add(v)); c.nv.forEach(n => { const v = viTri.get(n.id); if (v !== undefined) dung.add(v); });
    return { phan: phan[i], viec: MAU_CANH[mau[i]].mo, mau: mau[i], dai: Math.round(c.dai * 10) / 10, bc: c.bc, cam: c.cam, chuyen: c.chuyen, gio: c.gio, soNguoi: Math.min(3, c.nv.length), nguoiNoi: noi.slice(0, 4),
      hinh: c.hinh?.k, hd: c.hinh?.hd, soMuc: c.hinh?.muc.length, chu: c.chu.map(u => u.k), coAnh: !!(c.anh || c.hinh?.k === 'anhto') || undefined, soTieng: c.loi.reduce((a, l) => a + demTieng(l[2]), 0) };
  });
  // Giữ tối đa 12 vai, ưu tiên vai có mặt hoặc có lời; đánh lại chỉ số cho người nói.
  const giu = [...dung].sort((a, b) => a - b).slice(0, 12), moi = new Map(giu.map((v, i) => [v, i]));
  const ds = giu.length ? giu : [0];
  const vai = ds.map(i => { const d = p.dienVien[i]; return { vaiTro: (d.vai || d.nhom || 'nhân vật').slice(0, 80), nhom: d.nhom, ao: /^#[0-9a-f]{6}$/i.test(d.ao) ? d.ao : undefined, toc: d.toc && /^#[0-9a-f]{6}$/i.test(d.toc) ? d.toc : undefined, kieu: d.kieu, phuc: d.phuc }; });
  canh.forEach(c => { c.nguoiNoi = c.nguoiNoi.map(v => moi.get(v)).filter((v): v is number => v !== undefined); });
  const tong = tongGiay(p);
  return { phienBan: 1, ten: p.ten.slice(0, 70), mo: `${p.canh.length} cảnh, ${Math.round(tong)} giây, khổ ${p.kho}, ${[...new Set(phan)].length} phần`, the: ['từ tập phim'],
    kho: p.kho, goi: p.goi, kieuNV: p.kieuNV, cachKe: p.cachKe, nhac: p.nhac, tocNoi: p.tocNoi, tuy: p.tuy, vai, canh, nguon: { ...nguon, tao: nguon.tao ?? Date.now() } };
}

const muc = (m: string, so?: number) => { const g = MAU_CANH[m]; const vd = g.vd ?? (g.soMuc ? [{ t: 'Mục cần điền' }] : undefined); if (!vd) return undefined; const n = Math.max(g.soMuc?.[0] ?? 1, Math.min(g.soMuc?.[1] ?? 6, so ?? vd.length)); return Array.from({ length: n }, (_, i) => vd[i] ?? { t: `Mục ${i + 1}`, v: vd[0]?.v }); };
/** Đoàn diễn viên từ vai của template (mã vai1, vai2...), dùng khi mở khung trống. */
export function doanTuTemplate(t: TTemplate): TDienVien[] {
  const MAU = ['#2563EB', '#DC2626', '#059669', '#D97706', '#7C3AED', '#0891B2'];
  return t.vai.map(({ vaiTro, ten, nhom, ao, kieu, phuc, ...net }, i) => ({
    ...net, id: `vai${i + 1}`, ten: ten ?? `Vai ${i + 1}`, vai: vaiTro, nhom: nhom || 'Cửa hàng', ao: ao ?? MAU[i % MAU.length],
    ...(kieu && KHO.toc[kieu] ? { kieu } : {}), ...(phuc && DienVien.shape.phuc.safeParse(phuc).success ? { phuc } : {}),
  }));
}

/** Vai xuất hiện và vai đọc lời độc lập. Không kéo người thuyết minh lên trước bảng số. */
function danLai(c: TCanh, k: TCanhKhuon, doan: TDienVien[]): TCanh {
  if (!k.dan) return c;
  const { nv, vat, muc, nhan, ...may } = k.dan;
  const id = (i: number) => doan[i % doan.length].id;
  return { ...c, ...may, ten: nhan, bc: k.bc ?? c.bc, gio: (k.gio ?? c.gio) as TCanh['gio'],
    nv: nv.map(({ vai, ...dien }) => ({ ...dien, id: id(vai) })),
    chu: c.chu.map(u => ({ ...u, t: nhan })),
    ...(c.hinh ? { hinh: { ...c.hinh, ...(vat ? { vat } : {}), ...(muc ? { muc } : {}) } } : {}),
  };
}

/** Mở template thành phim khung không cần AI: đúng số cảnh, mẫu, độ dài, chỗ đứng; lời và chữ là ô chờ điền trong ngoặc vuông. */
export function khungTuTemplate(t: TTemplate, doan?: TDienVien[]): KetQuaKiem {
  const macDinh = doanTuTemplate(t);
  const dv = doan?.length ? [...doan] : macDinh;
  // Bổ sung vai còn thiếu cho bản dài để hai người đối thoại không trùng mã.
  if (t.banDayDu && dv.length < macDinh.length) for (const d of macDinh.slice(dv.length)) {
    let id = d.id;
    while (dv.some(v => v.id === id)) id += 'x';
    dv.push({ ...d, id });
  }
  const id = (i: number) => dv[Math.min(i, dv.length - 1)].id;
  const goc = { dienVien: dv, cachKe: t.cachKe };
  const canh = t.canh.map((c, i) => {
    if (c.hd) { const h = HINH_DONG[c.hd], ai = id(c.nguoiNoi[0] ?? 0), moi = canhHinhDong(goc, c.hd, { ten: `${c.phan}: ${h.ten}`, bc: c.bc, loi: [[ai, 'điềm đạm', `[${(c.viec || h.mo).slice(0, 180)}]`]], nguoi: c.soNguoi > 0 }); moi.dai = c.dai; if (c.cam) moi.cam = c.cam; if (c.chuyen) moi.chuyen = c.chuyen; return danLai(moi, c, dv); }
    const g = MAU_CANH[c.mau], noi = c.nguoiNoi.length ? c.nguoiNoi : [g.nv[1] > 0 ? Math.min(i % Math.max(1, dv.length), dv.length - 1) : 0];
    const nv = Array.from({ length: Math.max(g.nv[0], Math.min(g.nv[1], c.soNguoi)) }, (_, j) => id(noi[j] ?? j));
    const tho: TCanhTho = { mau: c.mau, ten: `${c.phan}: cảnh ${i + 1}`.slice(0, 60), bc: c.bc, loi: noi.slice(0, 3).map(n => [id(n), 'điềm đạm', `[${(c.viec || g.mo).slice(0, 180)}]`] as [string, string, string]), nv,
      td: g.td ? 'Nhãn cần điền' : undefined, muc: muc(c.mau, c.soMuc) };
    const moi = dungCanh(goc, tho, i, c.bc ?? 'studio'); moi.dai = c.dai; if (c.cam) moi.cam = c.cam; if (c.chuyen) moi.chuyen = c.chuyen; if (c.gio) moi.gio = c.gio as never; return danLai(moi, c, dv);
  });
  return kiemPhim({ ten: `${t.ten} (khung)`.slice(0, 120), kho: t.kho, goi: t.goi, kieuNV: t.kieuNV, cachKe: t.cachKe, ...(t.kieuNV === 'hiendai' ? { chatLuong: 'studio' as const, sau: 0.45 } : {}), ...(t.nhac ? { nhac: t.nhac } : {}), ...(t.tocNoi ? { tocNoi: t.tocNoi } : {}), ...(t.tuy ? { tuy: t.tuy } : {}), dienVien: dv, canh });
}

/** Đổi template thành công thức để agent Biên kịch viết phim mới theo đúng khung: các phần là nhịp, danh sách cảnh là luật. */
export function congThucTuTemplate(t: TTemplate): CongThuc {
  const nhip: CongThuc['nhip'] = [];
  for (const c of t.canh) { const n = nhip[nhip.length - 1]; if (n && n.ten === c.phan) { n.so = [n.so[0] + 1, n.so[1] + 1]; if (!n.mau.includes(c.mau)) n.mau.push(c.mau); } else nhip.push({ ten: c.phan, viec: c.viec || MAU_CANH[c.mau].mo, mau: [c.mau], so: [1, 1] }); }
  const tong = t.canh.reduce((a, c) => a + c.dai, 0), dem: Record<string, number> = {}; t.canh.forEach(c => { if (c.bc) dem[c.bc] = (dem[c.bc] ?? 0) + 1; });
  const bc = Object.entries(dem).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'studio', goc = CONG_THUC[t.cachKe === 'taihien' ? 'trandanh' : t.cachKe === 'giaima' ? 'giaima' : 'kinhdoanh60'];
  const moTaCanh = (c: TCanhKhuon, i: number) => `${i + 1}. [${c.phan}] mẫu "${c.mau}", khoảng ${c.dai} giây${c.soNguoi ? `, ${c.soNguoi} người trong khung` : ''}${c.nguoiNoi.length ? `, người nói: ${c.nguoiNoi.map(n => t.vai[n]?.vaiTro).filter(Boolean).join(' và ')}` : ''}${c.soTieng ? `, lời khoảng ${c.soTieng} tiếng` : ''}${c.hd && HINH_DONG[c.hd].ve ? `, ghi hd: "${c.hd}" (${HINH_DONG[c.hd].mo}); muc: ${HINH_DONG[c.hd].o}; ${HINH_DONG[c.hd].so.join(' đến ')} mục, chữ mỗi mục tối đa 5 từ, đúng dạng ví dụ ${JSON.stringify(HINH_DONG[c.hd].vd)}` : ''}`;
  const ds = t.canh.map(moTaCanh).join('\n');
  // Giữ chỉ dẫn riêng cho từng cảnh nếu đủ chỗ cho cả danh sách trong lời nhắc.
  const chiTiet = t.nguon.loai === 'video' ? t.canh.map((c, i) => moTaCanh(c, i) + (c.viec ? ' — ' + c.viec : '')).join('\n') : ds;
  const dau = `Viết ĐÚNG ${t.canh.length} cảnh theo đúng thứ tự và mẫu của template dưới đây; mỗi cảnh ghi nhip = tên phần trong ngoặc vuông. Nội dung hoàn toàn mới theo đề tài.\n`;
  return { ten: `Template: ${t.ten}`.slice(0, 60), mo: t.mo || 'theo template', cachKe: t.cachKe, giay: [Math.max(10, Math.round(tong * 0.85)), Math.max(15, Math.round(tong * 1.15))], bc, nhac: t.nhac ?? goc?.nhac ?? 'kinhdoanh', goi: t.goi,
    doan: t.vai.map(v => v.vaiTro).join(', '), nhip, goc: goc ? (t.cachKe === 'taihien' ? 'trandanh' : t.cachKe === 'giaima' ? 'giaima' : 'kinhdoanh60') : undefined,
    luat: (dau + (dau.length + chiTiet.length <= 6000 ? chiTiet : ds)).slice(0, 6000) };
}

/** Chép khung hình (độ dài, máy quay, chuyển cảnh, giờ) của template sang phim AI vừa viết, cảnh nào cùng mẫu thì chép. */
export function apKhungLenPhim(p: TPhim, t: TTemplate): KetQuaKiem {
  return kiemPhim({ ...p, kho: t.kho, goi: t.goi, kieuNV: t.kieuNV, ...(t.tuy ? { tuy: t.tuy } : {}), ...(t.nhac ? { nhac: t.nhac } : {}),
    canh: p.canh.map((c, i) => { const k = t.canh[i]; if (!k || k.mau !== c.mau) return c; const d = k.hd ? HINH_DONG[k.hd] : undefined, goc = d ? canhHinhDong(p, k.hd!, { loi: c.loi, muc: c.hinh?.muc }) : null; return { ...c, ...(goc ? { nv: goc.nv.map((n, j) => ({ ...n, mat: c.nv[j]?.mat ?? n.mat })), ...(goc.hinh ? { hinh: { ...goc.hinh, muc: goc.hinh.muc.slice(0, Math.max(d!.so[1], 1)) } } : {}), ...(goc.ban ? { ban: true } : {}) } : {}), ...(c.tieng ? {} : { dai: Math.max(c.dai, k.dai) }), ...(k.cam ? { cam: k.cam } : {}), ...(k.chuyen ? { chuyen: k.chuyen } : {}), ...(k.gio ? { gio: k.gio as never } : {}) }; }) });
}

/** Template dựng sẵn từ một hình động: câu hỏi mở, hình động, câu chốt. Không lưu tệp, mã là "hd-" cộng mã hình. */
export function templateHinhDong(id: string, kho: '16:9' | '9:16' | '1:1' = '9:16'): TTemplate | null {
  const h = HINH_DONG[id]; if (!h) return null; const mau = h.dien?.mau ?? 'Hình động';
  return { phienBan: 1, ten: h.ten, mo: h.mo, the: [h.nhom], kho, goi: 'vien', kieuNV: 'chibi', cachKe: 'kienthuc', vai: [{ vaiTro: 'người dẫn chuyện' }], nguon: { loai: 'hinh', ten: `Kho hình động: ${h.ten}`, tao: 0 },
    canh: [{ phan: 'Mở', viec: 'nêu câu hỏi mà hình sắp trả lời', mau: 'Câu hỏi mở đầu', dai: 3.5, soNguoi: 1, nguoiNoi: [0], chu: ['td'] },
      { phan: 'Hình động', viec: h.mo, mau, hd: id, hinh: h.ve ? 'hd' : undefined, soMuc: h.vd.length, dai: h.dai, soNguoi: h.lamNen || h.dien ? 1 : 0, nguoiNoi: [0], chu: [] },
      { phan: 'Kết', viec: 'một câu chốt và lời mời theo dõi', mau: 'Cảnh kết', dai: 4, soNguoi: 1, nguoiNoi: [0], chu: [] }] };
}

export const tongGiayTpl = (t: TTemplate) => Math.round(t.canh.reduce((a, c) => a + c.dai, 0) * 10) / 10;
export const maTemplate = (ten: string, duoi: string) => `${ten.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32) || 'tpl'}-${duoi}`.slice(0, 48);
