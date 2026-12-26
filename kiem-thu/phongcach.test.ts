import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { KHO } from '../lib/kho';
import { bienMau, datTuongPhan, doSang, taoBien, tuongPhan } from '../lib/mau';
import { CACH_KE, GIO, HO_FONT, NGUONG_CHU, phongCachCua, TEN_BONG, TEN_GIAY, TEN_GIO } from '../lib/phongcach';
import { kiemPhim, type TPhim } from '../lib/schema';
import { apLenh } from '../lib/ops';
import { apCachKe, kiemTuongPhan, lenhTuy, soat } from '../lib/soat';
import { lopChuyen, chuyenCua } from '../lib/engine/khung';

const mau = kiemPhim(JSON.parse(fs.readFileSync('du-lieu/phim/phim-mau.json', 'utf8')));
if (!mau.ok) throw new Error('phim mẫu hỏng');
/** Phim 20 cảnh: lặp các cảnh của phim mẫu, mỗi cảnh một giờ khác nhau, tiêu đề dài ngắn xen kẽ. */
const phim20 = (): TPhim => { const p = structuredClone(mau.phim), gio = Object.keys(TEN_GIO), goc = p.canh;
  p.canh = Array.from({ length: 20 }, (_, i) => ({ ...structuredClone(goc[i % goc.length]), gio: gio[i % gio.length] })); return p; };
const pc = (p: TPhim) => soat(p).filter(d => d.loai === 'pc');
const sua = (p: TPhim) => { let q = p; for (let v = 0; v < 6; v++) { const d = pc(q); if (!d.length) break; for (const x of d) { const k = apLenh(q, x.sua); if (k.ok) q = k.phim; } } return q; };

describe('màu', () => {
  it('tương phản đúng chuẩn', () => { expect(tuongPhan('#000000', '#FFFFFF')).toBeCloseTo(21, 1); expect(tuongPhan('#777777', '#FFFFFF')).toBeCloseTo(4.48, 1); expect(doSang('#FFF')).toBeCloseTo(1, 3); });
  it('đẩy màu cho đạt ngưỡng mà vẫn giữ sắc', () => { const m = datTuongPhan('#F97316', '#FFFFFF'); expect(tuongPhan(m, '#FFFFFF')).toBeGreaterThanOrEqual(4.5); expect(tuongPhan(m, '#FFFFFF')).toBeLessThan(5); expect(datTuongPhan('#000000', '#FFFFFF')).toBe('#000000'); });
  it('nền xám giữa vẫn tìm được màu đạt', () => { for (const n of ['#777777', '#808080', '#5A5A5A']) expect(tuongPhan(datTuongPhan('#888888', n), n)).toBeGreaterThanOrEqual(4.5); });
  it('lọc màu', () => { const x = bienMau('#F97316', { xam: 1 }); expect(x.slice(1, 3)).toBe(x.slice(3, 5)); expect(bienMau('#336699', {})).toBe('#336699'); expect(taoBien({})('rgba(0,0,0,.1)')).toBe('rgba(0,0,0,.1)'); expect(doSang(bienMau('#FFFFFF', {}, GIO.dem.phu))).toBeLessThan(0.5); });
});
describe('gói phong cách', () => {
  it('20 gói đều giải được, đủ 4 tầng, chữ tiêu đề đạt ngưỡng', () => {
    expect(KHO.goi.length).toBe(20);
    for (const g of KHO.goi) { const x = phongCachCua({ goi: g.k }); expect(TEN_GIAY[x.giay], g.k).toBeTruthy(); expect(TEN_BONG[x.bong], g.k).toBeTruthy(); expect(HO_FONT[x.chu.font], g.k).toBeTruthy(); expect(tuongPhan(x.chu.c1, x.chu.c2), g.k).toBeGreaterThanOrEqual(NGUONG_CHU); }
  });
  it('có ít nhất 5 bộ nét khác nhau', () => { expect(new Set(KHO.goi.map(g => { const x = phongCachCua({ goi: g.k }); return [x.rung > 0.3, x.to, x.giay, x.bong, x.chiNet].join(); })).size).toBeGreaterThanOrEqual(5); });
  it('tùy biến đè lên gói, bỏ tùy biến thì về gói', () => { const a = phongCachCua({ goi: 'taki' }), b = phongCachCua({ goi: 'taki', tuy: { rung: 0.9, t1: '#112233', font: 'lora', xam: 0.5 } }); expect(b.rung).toBe(0.9); expect(b.mau.t1).toBe('#112233'); expect(b.chu.font).toBe('lora'); expect(b.loc.xam).toBe(0.5); expect(b.day).toBe(a.day); });
  it('schema nhận tuy, cachKe, gio, chuyen và chặn giá trị lạ', () => {
    const p = structuredClone(mau.phim) as Record<string, unknown> & TPhim; p.tuy = { rung: 0.5, chu1: '#FFFFFF' }; p.cachKe = 'giaima'; p.canh[0].gio = 'dem'; p.canh[1].chuyen = 'Quét tròn';
    expect(kiemPhim(p).ok).toBe(true);
    for (const hong of [{ tuy: { rung: 3 } }, { tuy: { chu1: 'đỏ' } }, { tuy: { la: 1 } }, { cachKe: 'khac' }]) expect(kiemPhim({ ...p, ...hong }).ok).toBe(false);
    const q = structuredClone(p); q.canh[0].gio = 'trua'; expect(kiemPhim(q).ok).toBe(false);
  });
  it('lệnh tùy biến tự tạo tuy khi chưa có', () => { let p = structuredClone(mau.phim); delete p.tuy; let k = apLenh(p, [lenhTuy(p, 'rung', 0.7)]); expect(k.ok).toBe(true); if (k.ok) { p = k.phim; k = apLenh(p, [lenhTuy(p, 'giay', 'van')]); expect(k.ok && k.phim.tuy).toEqual({ rung: 0.7, giay: 'van' }); } });
});
describe('luật kiểm', () => {
  it('bắt chữ tiêu đề thiếu tương phản và sửa được', () => { let p = structuredClone(mau.phim); p.tuy = { chu1: '#FDE68A', chu2: '#FFFFFF' }; const d = pc(p).find(x => /tiêu đề/.test(x.moTa)); expect(d).toBeTruthy(); const k = apLenh(p, d!.sua); expect(k.ok).toBe(true); if (k.ok) { p = k.phim; expect(pc(p).some(x => /tiêu đề/.test(x.moTa))).toBe(false); } });
  it('bắt vai chìm nền khi kiểu vẽ không viền, sửa bằng đổi màu áo', () => { let p = structuredClone(mau.phim); p.kieuNV = 'phang'; p.goi = 'phang'; const t1 = phongCachCua(p).mau.t1; p.dienVien[0].ao = t1; const i = p.canh.findIndex(c => c.nv.some(n => n.id === p.dienVien[0].id)); expect(kiemTuongPhan(p, i).some(d => !d.dat)).toBe(true); p = sua(p); expect(kiemTuongPhan(p, i).every(d => d.dat)).toBe(true); });
  it('ban đêm vẫn tính đúng màu sau lớp phủ', () => { const p = structuredClone(mau.phim); p.canh[0].gio = 'dem'; const a = kiemTuongPhan(mau.phim, 0), b = kiemTuongPhan(p, 0); expect(b.find(d => d.vai)?.b).not.toBe(a.find(d => d.vai)?.b); });
  it('áp cách kể: mọi cảnh vào nhịp, máy quay hợp lệ, áp lần hai không còn gì', () => {
    for (const ma of Object.keys(CACH_KE)) { const p = phim20(), k = apLenh(p, apCachKe(p, ma)); expect(k.ok, ma).toBe(true); if (!k.ok) continue; const ke = CACH_KE[ma];
      expect(k.phim.cachKe).toBe(ma); for (const c of k.phim.canh) { expect(ke.cam, ma).toContain(c.cam); expect(c.dai, ma).toBeGreaterThanOrEqual(ke.nhip[0]); }
      expect(apCachKe(k.phim)).toEqual([]); expect(chuyenCua(k.phim, 3)).toBe(ke.chuyen); }
  });
  it('chuyển cảnh: đầu là cảnh cũ, cuối là cảnh mới', () => { for (const k of KHO.chuyenCanh) { const [, b0] = lopChuyen(k, 0), [, b1] = lopChuyen(k, 1); if (k === 'Cắt thẳng') continue; expect((b0.alpha ?? 1) === 0 || b0.x === 1 || b0.y === 1 || b0.tron === 0 || b0.cheo === 0 || b0.lo?.[1] === 0, k).toBe(true); expect((b1.alpha ?? 1) === 1 && (b1.x ?? 0) === 0 && (b1.y ?? 0) === 0 && (b1.tron ?? 2) >= 1 && (b1.cheo ?? 1) === 1 && (b1.lo?.[1] ?? 1) === 1, k).toBe(true); } });
});
describe('tiêu chí xong Lô 3', () => {
  it('phim 20 cảnh đổi qua 20 gói x 5 kiểu vẽ: sau khi bấm sửa, không còn điểm nào về tương phản', () => {
    let con = 0, phaiSua = 0;
    for (const g of KHO.goi) for (const kieu of ['chibi', 'anime', 'que', 'giay', 'phang']) {
      let p = phim20(); p.goi = g.k; p.kieuNV = kieu; delete p.tuy; expect(kiemPhim(p).ok, g.k).toBe(true);
      const truoc = pc(p).filter(d => /chìm|khó đọc/.test(d.moTa)).length; phaiSua += truoc; p = sua(p); expect(kiemPhim(p).ok, g.k).toBe(true);
      con += pc(p).filter(d => /chìm|khó đọc/.test(d.moTa)).length;
      for (let i = 0; i < 20; i++) con += kiemTuongPhan(p, i).filter(d => !d.dat).length;
    }
    expect(con).toBe(0); console.log('số điểm tương phản phải bấm sửa trên 100 tổ hợp:', phaiSua);
  });
});
