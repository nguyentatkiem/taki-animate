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
/** Người dùng gọi tên nấc trong câu chat (ví dụ "nấc Thất bại") thì đi đúng nấc đó, kể cả khi agent gắn nấc kế tiếp. Chỉ xét nấc chưa làm. */
export function nacTrongChat(buoc: { nac: string; ten: string; tap?: string }[], chu: string): string | undefined {
  const c = chu.toLowerCase(), b = buoc.find(x => !x.tap && (c.includes(`nấc ${x.nac.toLowerCase()}`) || c.includes(x.ten.toLowerCase())));
  return b ? `${b.nac}: ${b.ten}` : undefined;
}
/** Lọc kết quả agent: bỏ kênh, tuyến không có thật; tối đa 2 câu hỏi; phương án xếp theo điểm ước. */
export function locDeXuat(d: unknown, kenh: Set<string>, tuyen: Set<string>, duocHoi: boolean, xep = true): KetDeXuat {
  const r = (d ?? {}) as { hieu?: unknown; hoi?: unknown[]; phuongAn?: unknown[] };
  // AI hay trả null cho ô trống, số dưới dạng chữ, hay viết dài quá giới hạn: chuẩn hóa trước khi kiểm, không loại cả phương án.
  const cat = (v: unknown, n: number) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, n) : undefined);
  const chuan = (x: unknown) => { const o = (x ?? {}) as Record<string, unknown>;
    return { ten: cat(o.ten, 100), deTai: cat(o.deTai, 160), goiY: cat(o.goiY, 300), kenh: cat(o.kenh, 60), tuyen: cat(o.tuyen, 60), nac: cat(o.nac, 60),
      nhanVat: Array.isArray(o.nhanVat) ? o.nhanVat.map(n => cat(n, 40)).filter(Boolean).slice(0, 5) : [], cauMo: cat(o.cauMo, 120), lyDo: cat(o.lyDo, 300), diem: Math.max(0, Math.min(100, Number(o.diem) || 0)) }; };
  const pa = (r.phuongAn ?? []).flatMap(x => { const k = PhuongAn.safeParse(chuan(x)); if (!k.success) return [];
    const p = k.data; return [{ ...p, kenh: p.kenh && kenh.has(p.kenh) ? p.kenh : undefined, tuyen: p.tuyen && tuyen.has(p.tuyen) ? p.tuyen : undefined, diem: Math.round(p.diem) }]; })
    .sort((a, b) => (xep ? b.diem - a.diem : 0)).slice(0, 3); // đang viết dở thì giữ thứ tự viết, kẻo thẻ nhảy chỗ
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

/** Sổ đo phim 1 chạm: mỗi phim một dòng, so điểm ước lúc đề xuất với điểm chấm thật. */
export interface DongDo { id: string; ten: string; tt: Viec['tt']; uoc?: number; kb?: number; phim?: number; lech?: number; quaCong: boolean; soAI: number; soChinh: number; phut: number }
export interface SoDo { dong: DongDo[]; soPhim: number; soXong: number; soQua: number; lechTB?: number; aiTB?: number; phutTB?: number }
export const CONG_PHIM = 90;
export function soDo(ds: Pick<Viec, 'id' | 'deTai' | 'tt' | 'uoc' | 'kq' | 'soLanAI' | 'nhatKy' | 'tao'>[]): SoDo {
  const dong: DongDo[] = ds.filter(v => v.uoc !== undefined && v.tt !== 'huy').map(v => {
    const phim = v.kq.diemPhim, cuoi = v.nhatKy[v.nhatKy.length - 1]?.luc ?? v.tao;
    return { id: v.id, ten: v.kq.ten ?? v.deTai, tt: v.tt, uoc: v.uoc, kb: v.kq.diemKB, phim, lech: phim !== undefined && v.uoc !== undefined ? v.uoc - phim : undefined,
      quaCong: (phim ?? 0) >= CONG_PHIM, soAI: v.soLanAI, soChinh: v.nhatKy.filter(n => n.chu.startsWith('Bạn chỉnh bằng lời')).length, phut: Math.round((cuoi - v.tao) / 60000) };
  });
  const coDiem = dong.filter(d => d.lech !== undefined), tb = (a: number[]) => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length * 10) / 10 : undefined);
  return { dong, soPhim: dong.length, soXong: coDiem.length, soQua: dong.filter(d => d.quaCong).length, lechTB: tb(coDiem.map(d => d.lech!)),
    aiTB: tb(coDiem.map(d => d.soAI)), phutTB: tb(coDiem.map(d => d.phut)) };
}
