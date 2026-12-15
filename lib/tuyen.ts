// Tuyến nhân vật: dàn nhân vật cố định của một kênh, có hồ sơ và trí nhớ qua từng tập.
// Một tuyến gồm hồ sơ nhân vật, kế hoạch các nấc (mỗi tập đi một nấc), sổ tập (điều đã xảy ra), đề xuất tập sau,
// nhân vật mới chờ duyệt và từ điển cách đọc tên. Phần thuần ở đây chạy được cả trình duyệt lẫn máy chủ.
import { z } from 'zod';
import { DienVien, type TPhim } from './schema';
export { apDocTen } from './doc-ten';

export const QuanHe = z.object({ voi: z.string().min(1).max(40), kieu: z.string().min(1).max(80) });
export const HoSo = z.object({
  id: z.string().regex(/^[a-z0-9-]{1,30}$/, 'mã nhân vật chỉ gồm chữ thường không dấu, số, gạch nối'),
  tinhCach: z.array(z.string().min(1).max(40)).min(1).max(3),
  mongMuon: z.string().max(160).default(''), noiSo: z.string().max(160).default(''), khuyetDiem: z.string().max(160).default(''),
  cauCuaMieng: z.string().max(80).default(''), cachNoi: z.string().max(160).default(''),
  quanHe: z.array(QuanHe).max(8).default([]),
  /** Trạng thái hiện tại, Người giữ tuyến cập nhật sau mỗi tập. */
  trangThai: z.string().max(300).default(''),
  /** Hình dạng và giọng: đúng một diễn viên của kho, mang theo vào mọi tập. */
  dienVien: DienVien,
});
export const NAC = ['Khởi đầu', 'Va vấp', 'Thất bại', 'Nhận ra', 'Thay đổi', 'Kết quả'] as const;
export const Buoc = z.object({ nac: z.string().min(1).max(30), ten: z.string().min(1).max(100), muc: z.string().max(300).default(''), tap: z.string().optional() });
export const Tap = z.object({
  viec: z.string(), ten: z.string().max(120), tao: z.number(), buoc: z.number().int().min(0).optional(),
  tomTat: z.string().max(600), suKien: z.array(z.string().max(200)).max(8).default([]),
  doi: z.array(z.object({ nv: z.string(), truoc: z.string().max(200), sau: z.string().max(200) })).max(8).default([]),
  diem: z.number().optional(), sao: z.number().int().min(1).max(5).optional(), luotXem: z.number().int().min(0).optional(),
});
export const NvMoi = z.object({ hoSo: HoSo, lyDo: z.string().max(300) });
export const Tuyen = z.object({
  ma: z.string().regex(/^[a-z0-9-]{1,40}$/), ten: z.string().min(1).max(100), kenh: z.string().optional(),
  moTa: z.string().max(500).default(''), thongDiep: z.string().max(200).default(''),
  nhanVat: z.array(HoSo).min(1).max(12),
  buoc: z.array(Buoc).max(12).default([]),
  so: z.array(Tap).max(200).default([]),
  deXuat: z.array(z.string().max(300)).max(3).default([]),
  choDuyet: z.array(NvMoi).max(4).default([]),
  /** Viết thế nào thì đọc thế nào: "TAKI" đọc "Ta ki". Áp vào mọi tập của tuyến khi lồng tiếng. */
  docTen: z.record(z.string().min(1).max(40), z.string().min(1).max(80)).default({}),
  tao: z.number().default(0), sua: z.number().default(0),
});
export type THoSo = z.infer<typeof HoSo>;
export type TTuyen = z.infer<typeof Tuyen>;
export type TTap = z.infer<typeof Tap>;

export function kiemTuyen(d: unknown): { ok: true; tuyen: TTuyen } | { ok: false; loi: string[] } {
  const r = Tuyen.safeParse(d);
  if (!r.success) return { ok: false, loi: r.error.issues.slice(0, 8).map(i => `${i.path.join('.')}: ${i.message}`) };
  const t = r.data, loi: string[] = [], ids = t.nhanVat.map(n => n.id);
  if (new Set(ids).size !== ids.length) loi.push('Hai nhân vật trùng mã');
  t.nhanVat.forEach(n => { if (n.dienVien.id !== n.id) loi.push(`Nhân vật ${n.id}: mã diễn viên phải trùng mã hồ sơ`); });
  return loi.length ? { ok: false, loi } : { ok: true, tuyen: t };
}

/** Nấc kế tiếp của tuyến: nấc đầu tiên chưa gắn tập. -1 khi đã đi hết kế hoạch. */
export const nacKe = (t: TTuyen) => t.buoc.findIndex(b => !b.tap);

/** Đưa dàn nhân vật và từ điển đọc của tuyến vào phim gốc: nhân vật của tuyến đứng đầu đoàn, giữ diễn viên khác của phim. */
export function apTuyen(p: TPhim, t: TTuyen): TPhim {
  const dv = t.nhanVat.map(n => n.dienVien), ids = new Set(dv.map(d => d.id));
  return { ...p, dienVien: [...dv, ...p.dienVien.filter(d => !ids.has(d.id))].slice(0, 30), docTen: { ...(p.docTen ?? {}), ...t.docTen } };
}

const hoSoChu = (n: THoSo) => `- ${n.dienVien.ten} (mã ${n.id}, ${n.dienVien.vai || 'vai chưa ghi'}): tính cách ${n.tinhCach.join(', ')}` +
  `${n.mongMuon ? `; muốn ${n.mongMuon}` : ''}${n.noiSo ? `; sợ ${n.noiSo}` : ''}${n.khuyetDiem ? `; khuyết điểm: ${n.khuyetDiem}` : ''}` +
  `${n.cauCuaMieng ? `; câu cửa miệng "${n.cauCuaMieng}"` : ''}${n.cachNoi ? `; cách nói: ${n.cachNoi}` : ''}` +
  `${n.quanHe.length ? `; quan hệ: ${n.quanHe.map(q => `${q.voi} (${q.kieu})`).join(', ')}` : ''}${n.trangThai ? `\n  Hiện tại: ${n.trangThai}` : ''}`;

/** Lời dặn biên kịch khi tập thuộc một tuyến: hồ sơ, chuyện đã xảy ra, nấc của tập này. */
export function danTuyen(t: TTuyen, buoc?: number): string {
  const b = buoc !== undefined ? t.buoc[buoc] : undefined, gan = t.so.slice(-4);
  return [`TUYẾN NHÂN VẬT "${t.ten}"${t.moTa ? `: ${t.moTa}` : ''}${t.thongDiep ? `\nThông điệp cả tuyến: ${t.thongDiep}` : ''}`,
    'HỒ SƠ NHÂN VẬT (BẮT BUỘC giữ đúng tính cách, cách nói, quan hệ; dùng đúng mã nhân vật):', ...t.nhanVat.map(hoSoChu),
    gan.length ? `CÁC TẬP ĐÃ PHÁT (không kể lại, không mâu thuẫn, được nhắc lại một chi tiết để người xem cũ nhận ra):\n${gan.map((x, i) => `- Tập ${t.so.length - gan.length + i + 1} "${x.ten}": ${x.tomTat}`).join('\n')}` : 'Đây là tập đầu của tuyến: giới thiệu nhân vật chính qua hành động, không giới thiệu bằng lời kể dài.',
    b ? `TẬP NÀY Ở NẤC "${b.nac}": ${b.ten}${b.muc ? `. Mục tiêu: ${b.muc}` : ''}` : '',
  ].filter(Boolean).join('\n');
}

/** Nhắc ngắn cho giám khảo nhất quán và Người giữ tuyến. */
export const tomTuyen = (t: TTuyen) => `${t.ten}. Nhân vật: ${t.nhanVat.map(n => `${n.dienVien.ten} (${n.id})`).join(', ')}. Đã có ${t.so.length} tập.`;

/** Gộp kết quả của Người giữ tuyến vào tuyến: ghi tập vào sổ, gắn tập vào nấc, cập nhật trạng thái nhân vật, đề xuất, nhân vật mới chờ duyệt. */
export function ghiTap(t: TTuyen, tap: TTap, capNhat: { nv: string; trangThai: string }[], deXuat: string[], nvMoi: z.infer<typeof NvMoi>[]): TTuyen {
  const so = [...t.so.filter(x => x.viec !== tap.viec), tap].slice(-200);
  const buoc = t.buoc.map((b, i) => (i === tap.buoc && !b.tap ? { ...b, tap: tap.viec } : b));
  const nhanVat = t.nhanVat.map(n => { const c = capNhat.find(x => x.nv === n.id); return c?.trangThai ? { ...n, trangThai: c.trangThai.slice(0, 300) } : n; });
  const daCo = new Set([...t.nhanVat.map(n => n.id), ...t.choDuyet.map(n => n.hoSo.id)]);
  const choDuyet = [...t.choDuyet, ...nvMoi.filter(n => !daCo.has(n.hoSo.id))].slice(0, 4);
  return { ...t, so, buoc, nhanVat, deXuat: deXuat.slice(0, 3), choDuyet, sua: Date.now() };
}
