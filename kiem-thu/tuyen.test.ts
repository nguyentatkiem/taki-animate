import { describe, expect, it } from 'vitest';
import { apDocTen, apTuyen, danTuyen, ghiTap, kiemTuyen, nacKe } from '../lib/tuyen';
import { TUYEN_MAU } from '../lib/tuyen-mau';
import { cauDoc } from '../lib/tieng';
import { kiemPhim, type TPhim } from '../lib/schema';
import PHIM_MAU from '../du-lieu/phim/phim-mau.json';

describe('tuyến nhân vật', () => {
  it('tuyến mẫu hợp lệ, 4 nhân vật, 6 nấc, nấc kế là nấc đầu', () => {
    const k = kiemTuyen(TUYEN_MAU); expect(k.ok).toBe(true);
    expect(TUYEN_MAU.nhanVat).toHaveLength(4); expect(TUYEN_MAU.buoc).toHaveLength(6); expect(nacKe(TUYEN_MAU)).toBe(0);
  });
  it('bắt mã hồ sơ lệch mã diễn viên và hai nhân vật trùng mã', () => {
    const n = TUYEN_MAU.nhanVat[0];
    expect(kiemTuyen({ ...TUYEN_MAU, nhanVat: [{ ...n, dienVien: { ...n.dienVien, id: 'khac' } }] }).ok).toBe(false);
    expect(kiemTuyen({ ...TUYEN_MAU, nhanVat: [n, n] }).ok).toBe(false);
  });
  it('từ điển đọc chỉ khớp nguyên từ, từ dài thay trước', () => {
    const b = { TAKI: 'Ta ki', 'TAKI Group': 'Ta ki Grúp', shop: 'sốp' };
    expect(apDocTen('Học ở TAKI nhé', b)).toBe('Học ở Ta ki nhé');
    expect(apDocTen('TAKI Group mở lớp', b)).toBe('Ta ki Grúp mở lớp');
    expect(apDocTen('TAKIVN và shopee', b)).toBe('TAKIVN và shopee');
    expect(apDocTen('Mở shop online', undefined)).toBe('Mở shop online');
  });
  it('áp tuyến vào phim: nhân vật tuyến đứng đầu đoàn, phim vẫn hợp lệ, lồng tiếng đọc theo từ điển', () => {
    const p = apTuyen(PHIM_MAU as unknown as TPhim, TUYEN_MAU);
    expect(p.dienVien.slice(0, 4).map(d => d.id)).toEqual(['mai', 'hung', 'linh', 'tam']);
    expect(new Set(p.dienVien.map(d => d.id)).size).toBe(p.dienVien.length);
    expect(kiemPhim(p).ok).toBe(true);
    expect(cauDoc(p, 'Chị Mai bán shop online')).toBe('Chị Mai bán sốp on lai');
  });
  it('lời dặn biên kịch có hồ sơ, nấc của tập và tập đã phát', () => {
    expect(danTuyen(TUYEN_MAU, 0)).toContain('Chị Mai (mã mai'); expect(danTuyen(TUYEN_MAU, 0)).toContain('NẤC "Khởi đầu"'); expect(danTuyen(TUYEN_MAU, 0)).toContain('tập đầu của tuyến');
    const t = ghiTap(TUYEN_MAU, { viec: 'v1', ten: 'Tập 1', tao: 1, buoc: 0, tomTat: 'Chị Mai đếm đơn.', suKien: [], doi: [] }, [{ nv: 'mai', trangThai: 'Bắt đầu ghi sổ' }], ['a', 'b', 'c', 'd'], []);
    expect(t.buoc[0].tap).toBe('v1'); expect(nacKe(t)).toBe(1); expect(t.nhanVat[0].trangThai).toBe('Bắt đầu ghi sổ'); expect(t.deXuat).toHaveLength(3);
    expect(danTuyen(t, 1)).toContain('Tập 1 "Tập 1": Chị Mai đếm đơn.');
    const t2 = ghiTap(t, { viec: 'v1', ten: 'Tập 1 sửa', tao: 2, buoc: 0, tomTat: 'x', suKien: [], doi: [] }, [], [], []);
    expect(t2.so).toHaveLength(1);
  });
});
