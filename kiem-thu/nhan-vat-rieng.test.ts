import { describe, expect, it } from 'vitest';
import { docNV, dongVai } from '../lib/nhan-vat-3d';
import { docKichBan, dungPhim3D, nvTuPhim } from '../lib/phim-3d';
import { kiemPhim, type TPhim } from '../lib/schema';
import { giongDoc } from '../lib/tieng';
const HINH = 'áo=#2FA86A, quần=#3A4A63, trang phục=polo, phụ kiện=mubaohiem, tóc=fade, khuôn=dai, mắt=motmi, dáng=thuong, kính=day, nét=xa:115/to:90/ha:12/mui:2/dh:1';
const kb = (hinh: string, canh = 'lopai') => `VAI anh | Anh Bình | nam, 45 tuổi, giáo viên | ${hinh}\nCẢNH ${canh} | anh vui chi\nanh: Chào cả lớp.`;
describe('nhân vật có nét mặt cố định', () => {
  it('đọc quần, kính, nét mặt; kính đeo cùng lúc với mũ', () => {
    const v = docKichBan(kb(HINH), 'doithuong').dienVien[0]; expect(v).toMatchObject({ quan: '#3A4A63', kinh3: 'day', pk: 'mubaohiem', kieu: 'fade', khuon: 'dai', mat3: 'motmi', phuc3: 'polo', net3: { xa: 115, to: 90, ha: 12, mui: 2, dh: 1 } });
    expect(kiemPhim(dungPhim3D(docKichBan(kb(HINH), 'doithuong'), 'doithuong', {})).ok).toBe(true);
  });
  it('ghi "kính=day" thì không tự đeo thêm cặp kính tròn; mã lạ bị bỏ, không hỏng phim', () => {
    expect(docKichBan(kb('áo=#1B2B44, kính=day'), 'doithuong').dienVien[0].pk).toBeUndefined(); expect(docKichBan(kb('áo=#1B2B44, đeo kính'), 'doithuong').dienVien[0].pk).toBe('kinh');
    const v = docKichBan(kb('áo=#1B2B44, kính=la, nét=abc:5/to:900/may:x'), 'doithuong').dienVien[0]; expect(v.kinh3).toBeUndefined(); expect(v.net3).toEqual({ to: 200 });
  });
  it('lưu từ phim ra thư viện rồi dùng lại vẫn đúng người', () => {
    const v = nvTuPhim(kb(HINH), 'doithuong')[0], l = docNV(v)!, lai = docKichBan(`${dongVai(l)}\nCẢNH lopai | ${l.ma} vui\n${l.ma}: Chào.`, 'doithuong').dienVien[0], goc = docKichBan(kb(HINH), 'doithuong').dienVien[0];
    for (const k of ['quan', 'kinh3', 'net3', 'kieu', 'khuon', 'mat3', 'phuc3', 'pk', 'ao'] as const) expect(lai[k]).toEqual(goc[k]);
  });
  it('giọng riêng ghi ở dòng VAI: đọc đúng tên có dấu cách, thắng giọng chung, theo vào thư viện', () => {
    const h = `${HINH}, giọng=Giọng Của Bình, râu`, v = docKichBan(kb(h), 'doithuong').dienVien[0], p = dungPhim3D(docKichBan(kb(h), 'doithuong'), 'doithuong', {}) as TPhim; expect(v.tenGiong).toBe('Giọng Của Bình'); expect(v.mo ?? '').not.toContain('Giọng Của');
    expect(kiemPhim(p).ok).toBe(true); expect(giongDoc({ ...p, dongCo: 'vieneu' }, p.dienVien[0])).toBe('namtre:Giọng Của Bình'); expect(giongDoc({ ...p, dongCo: 'may' }, p.dienVien[0])).toBe('namtre');
    expect(docNV(nvTuPhim(kb(h), 'doithuong')[0])!.hinh).toContain('giọng=Giọng Của Bình'); expect(docKichBan(kb(HINH), 'doithuong').dienVien[0].tenGiong).toBeUndefined();
    expect(docKichBan(kb('áo=#1B2B44, giọng=../../x'), 'doithuong').dienVien[0].tenGiong).toBeUndefined();
  });
});
