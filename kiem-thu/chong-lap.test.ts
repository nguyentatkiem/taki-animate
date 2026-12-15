import { describe, expect, it } from 'vitest';
import { chonNhacKhac, danChongLap, moTrung, tomLap, type VanTay } from '../lib/chong-lap';

const v = (i: number, cauMo: string, kieuMo: string, mau: string[], nhac = 'kinhdoanh'): VanTay => ({ id: 'v' + i, ten: 'Phim ' + i, tao: 1000 - i, cauMo, kieuMo, nhac, goi: 'taki', mau, hinh: [] });
const gan = [v(1, 'Két đầy mà vẫn lỗ', 'nghichly', ['Một người dẫn chuyện', 'Con số lớn']), v(2, 'Quán đông nghịt mà cuối tháng âm', 'nghichly', ['Một người dẫn chuyện', 'Hai người đối thoại']), v(3, 'Giảm giá 30% có lãi hơn không?', 'noidau', ['Một người dẫn chuyện', 'Con số lớn'])];
describe('chống lặp theo kênh', () => {
  it('tóm câu mở, kiểu mở gần đây, mẫu cảnh phim nào cũng dùng', () => {
    const t = tomLap(gan);
    expect(t.cauMo[0]).toBe('Két đầy mà vẫn lỗ'); expect(t.kieuMoGan).toEqual(['nghichly', 'noidau']); expect(t.mauNhieu).toContain('Một người dẫn chuyện'); expect(t.mauNhieu).toContain('Con số lớn');
    expect(danChongLap(t)).toMatch(/KHÔNG mở lại.*Két đầy mà vẫn lỗ/s); expect(danChongLap(tomLap([]))).toBe('');
  });
  it('bắt câu mở na ná câu cũ, cho qua câu mới hẳn', () => {
    const t = tomLap(gan);
    expect(moTrung('Két *đầy* mà vẫn *lỗ*.', t)).toBe('Két đầy mà vẫn lỗ'); expect(moTrung('Ba con số chủ shop phải xem mỗi tối.', t)).toBeNull();
  });
  it('nhạc: đổi sang bài hợp chưa dùng gần đây, hết bài thì giữ', () => {
    const t = tomLap(gan);
    expect(chonNhacKhac('kinhdoanh', ['kinhdoanh', 'camhung'], t)).toBe('camhung'); expect(chonNhacKhac('kinhdoanh', ['kinhdoanh'], t)).toBe('kinhdoanh');
  });
});
