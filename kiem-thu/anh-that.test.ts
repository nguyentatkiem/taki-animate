import { describe, expect, it } from 'vitest';
import { ghiCong, giayPhepHopLe } from '../lib/anh-that';

describe('giấy phép ảnh thật', () => {
  it('nhận CC0, phạm vi công cộng, CC BY, CC BY-SA', () => {
    for (const g of ['CC0', 'Public domain', 'PD', 'CC BY 3.0', 'CC BY-SA 4.0', 'CC BY-SA 3.0', 'cc-by-sa-4.0', 'CC BY 2.0', 'CC BY']) expect(giayPhepHopLe(g), g).toBe(true);
  });
  it('loại cấm thương mại, cấm sửa, không ghi, fair use', () => {
    for (const g of ['CC BY-NC 2.0', 'CC BY-NC-SA 4.0', 'CC BY-ND 2.0', 'CC BY-NC-ND 3.0', '', 'Fair use', 'All rights reserved', 'GFDL']) expect(giayPhepHopLe(g), g).toBe(false);
  });
  it('dòng ghi công gọn trong số ký tự cho phép, đổi tác giả không rõ sang tiếng Việt', () => {
    expect(ghiCong('Unknown author', 'CC0')).toBe('Không rõ tác giả · CC0');
    const d = ghiCong('Một tác giả có cái tên rất là dài ở Wikipedia tiếng Việt', 'CC BY-SA 3.0');
    expect(d.length).toBeLessThanOrEqual(30); expect(d.endsWith('CC BY-SA 3.0')).toBe(true);
    expect(ghiCong('Daderot', 'Public domain', 18)).toBe('Daderot · PD');
    expect(ghiCong('Lưu Ly at Vietnamese Wikipedia', 'CC BY 3.0', 18).length).toBeLessThanOrEqual(18);
  });
});

import { chiaDoan } from '../lib/may-chu/sao-chep';
describe('sao chép công thức: chia đoạn theo điểm cắt', () => {
  it('gộp đoạn quá ngắn vào đoạn trước, giữ đủ thời lượng', () => {
    const d = chiaDoan([3, 3.4, 8, 12.1, 12.5, 20], 25);
    expect(d[0]).toEqual([0, 3.4]); expect(d.every(([a, b]) => b - a >= 0.7)).toBe(true); expect(d[d.length - 1][1]).toBe(25);
  });
  it('quá nhiều điểm cắt thì gộp còn tối đa 36 đoạn', () => {
    const d = chiaDoan(Array.from({ length: 80 }, (_, i) => (i + 1) * 1.2), 100);
    expect(d.length).toBeLessThanOrEqual(36); expect(d[0][0]).toBe(0); expect(d[d.length - 1][1]).toBe(100);
    for (let i = 1; i < d.length; i++) expect(d[i][0]).toBe(d[i - 1][1]);
  });
});
