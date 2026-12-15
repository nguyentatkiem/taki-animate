// Phim 1 chạm theo luồng CHAT, ĐỀ XUẤT, THIẾT KẾ, DỰNG, CHỈNH, XUẤT. Phần thuần: kiểu dữ liệu, kiểm phương án, ánh xạ trạm sang bước.
import { z } from 'zod';
import type { Viec } from './day-chuyen';

export const TinChat = z.object({ ai: z.boolean(), chu: z.string().min(1).max(1200) });
export type TTinChat = z.infer<typeof TinChat>;

export const PhuongAn = z.object({
  ten: z.string().min(1).max(100), deTai: z.string().min(3).max(160), goiY: z.string().max(300).default(''),
  kenh: z.string().optional(), tuyen: z.string().optional(), nac: z.string().max(60).optional(),
  nhanVat: z.array(z.string().max(40)).max(5).default([]), cauMo: z.string().max(120).default(''),
  lyDo: z.string().max(300).default(''), diem: z.number().min(0).max(100).default(0),
});
export type TPhuongAn = z.infer<typeof PhuongAn>;
export interface KetDeXuat { hieu: string; hoi: string[]; phuongAn: TPhuongAn[] }

/** Tìm nấc của tuyến mà phương án nói tới (theo tên nấc hoặc tên tập), chỉ nấc chưa làm. */
export function timNac(buoc: { nac: string; ten: string; tap?: string }[], nac?: string): number | undefined {
  if (!nac) return undefined; const n = nac.toLowerCase();
  const i = buoc.findIndex(b => !b.tap && (n.includes(b.ten.toLowerCase()) || n.startsWith(b.nac.toLowerCase())));
  return i >= 0 ? i : undefined;
}
/** Lọc kết quả agent: bỏ kênh, tuyến không có thật; tối đa 2 câu hỏi; phương án xếp theo điểm ước. */
export function locDeXuat(d: unknown, kenh: Set<string>, tuyen: Set<string>, duocHoi: boolean): KetDeXuat {
  const r = (d ?? {}) as { hieu?: unknown; hoi?: unknown[]; phuongAn?: unknown[] };
  // AI hay trả null cho ô trống, số dưới dạng chữ, hay viết dài quá giới hạn: chuẩn hóa trước khi kiểm, không loại cả phương án.
  const cat = (v: unknown, n: number) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, n) : undefined);
  const chuan = (x: unknown) => { const o = (x ?? {}) as Record<string, unknown>;
    return { ten: cat(o.ten, 100), deTai: cat(o.deTai, 160), goiY: cat(o.goiY, 300), kenh: cat(o.kenh, 60), tuyen: cat(o.tuyen, 60), nac: cat(o.nac, 60),
      nhanVat: Array.isArray(o.nhanVat) ? o.nhanVat.map(n => cat(n, 40)).filter(Boolean).slice(0, 5) : [], cauMo: cat(o.cauMo, 120), lyDo: cat(o.lyDo, 300), diem: Math.max(0, Math.min(100, Number(o.diem) || 0)) }; };
  const pa = (r.phuongAn ?? []).flatMap(x => { const k = PhuongAn.safeParse(chuan(x)); if (!k.success) return [];
    const p = k.data; return [{ ...p, kenh: p.kenh && kenh.has(p.kenh) ? p.kenh : undefined, tuyen: p.tuyen && tuyen.has(p.tuyen) ? p.tuyen : undefined, diem: Math.round(p.diem) }]; })
    .sort((a, b) => b.diem - a.diem).slice(0, 3);
  const hoi = duocHoi ? (r.hoi ?? []).map(String).map(s => s.trim()).filter(Boolean).slice(0, 2) : [];
  return { hieu: String(r.hieu ?? '').slice(0, 300), hoi: pa.length ? [] : hoi, phuongAn: pa };
}

/** Sáu bước người dùng thấy, và các trạm dây chuyền nằm trong từng bước. CHAT và ĐỀ XUẤT chạy trước khi giao việc. */
export const LUONG = [
  { k: 'chat', ten: 'Chat', tram: [] as number[] },
  { k: 'dexuat', ten: 'Đề xuất', tram: [] as number[] },
  { k: 'thietke', ten: 'Thiết kế', tram: [0, 1, 2, 3, 4, 5] },
  { k: 'dung', ten: 'Dựng', tram: [6, 7] },
  { k: 'chinh', ten: 'Chỉnh', tram: [8] },
  { k: 'xuat', ten: 'Xuất', tram: [9] },
] as const;
export type TrangBuoc = 'xong' | 'dang' | 'cho' | 'dung' | 'loi';
/** Trạng thái 6 bước theo việc của dây chuyền. Chưa giao việc thì chỉ CHAT, ĐỀ XUẤT có trạng thái. */
export function trangLuong(v: Pick<Viec, 'tram' | 'tt' | 'tienDo'> | null, daCoPhuongAn: boolean): TrangBuoc[] {
  return LUONG.map(b => {
    if (b.k === 'chat') return 'xong';
    if (b.k === 'dexuat') return v ? 'xong' : daCoPhuongAn ? 'dang' : 'cho';
    if (!v) return 'cho';
    const ts = b.tram.map(i => v.tram[i]?.tt), xong = (t?: string) => t === 'xong' || t === 'bo';
    if (ts.every(xong)) return 'xong';
    if (ts.some(t => t === 'loi')) return 'loi';
    // Bước đang làm là bước chứa trạm đầu tiên chưa xong của cả việc.
    const dau = v.tram.findIndex(t => !xong(t.tt)); if (!(b.tram as readonly number[]).includes(dau)) return 'cho';
    return v.tt === 'dung' || v.tt === 'huy' ? 'dung' : v.tt === 'loi' ? 'loi' : 'dang';
  });
}
