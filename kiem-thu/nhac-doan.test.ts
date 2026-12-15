import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cauDoc, chuKyTron, doanNhac } from '../lib/tieng';
import { kiemPhim } from '../lib/schema';

const k = kiemPhim(JSON.parse(readFileSync(new URL('../du-lieu/phim/phim-mau.json', import.meta.url), 'utf8'))); if (!k.ok) throw new Error();
const mau = { ...k.phim, nhac: 'kinhdoanh' };
describe('nhạc theo đoạn và nhấn từ khóa', () => {
  it('mặc định một bài suốt phim; bật theo đoạn thì vào, cao trào, kết', () => {
    expect(doanNhac(mau)).toHaveLength(1);
    const d = doanNhac({ ...mau, nhacTheoDoan: true });
    expect(d.map(x => x.k)).toEqual(['kinhdoanh', 'hungtrang', 'camhung']); expect(d[0].bd).toBe(0); expect(d[1].bd).toBe(d[0].kt); expect(d[2].kt).toBeCloseTo(mau.canh.reduce((a, c) => a + c.dai, 0), 1);
    expect(chuKyTron({ ...mau, nhacTheoDoan: true })).not.toBe(chuKyTron(mau));
  });
  it('cảnh tự đặt nhạc thì theo cảnh; chuỗi rỗng là tắt nhạc từ cảnh đó', () => {
    const p = { ...mau, nhacTheoDoan: true, canh: mau.canh.map((c, i) => i === 2 ? { ...c, nhac: 'nhe' } : i === 4 ? { ...c, nhac: '' } : c) };
    expect(doanNhac(p).map(x => x.k)).toEqual(['kinhdoanh', 'nhe']);
  });
  it('nhấn từ khóa: chèn nhịp ngắt trước từ đánh dấu sao giữa câu, không đụng câu khi tắt', () => {
    expect(cauDoc({ ...mau, nhanTuKhoa: true }, 'Lãi chỉ còn *8 triệu* mỗi tháng.')).toBe('Lãi chỉ còn, *8 triệu* mỗi tháng.');
    expect(cauDoc({ ...mau, nhanTuKhoa: true }, '*Két đầy* mà vẫn lỗ.')).toBe('*Két đầy* mà vẫn lỗ.');
    expect(cauDoc(mau, 'Lãi chỉ còn *8 triệu*.')).toBe('Lãi chỉ còn *8 triệu*.');
  });
});
