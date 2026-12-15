import { describe, expect, it } from 'vitest';
import { gopYVongSau, type LanViet } from '../lib/may-chu/day-chuyen';

const lan = (tong: number, sua: string[], lech: string[] = []): LanViet => ({ lan: 1, tong, sua, lech });

describe('Góp ý vòng sửa của Biên kịch', () => {
  it('bản vừa sửa là bản tốt nhất thì dùng góp ý của chính nó', () => {
    const l = lan(84, ['Cảnh 2 dài']);
    const g = gopYVongSau(l, null, 84);
    expect(g).toContain('Cảnh 2 dài');
    expect(g.at(-1)).toContain('84/100');
  });
  it('bản vừa sửa tụt điểm thì lấy góp ý của bản tốt nhất, không lấy góp ý của bản đã bỏ', () => {
    const tot = lan(84, ['Cảnh 5 thiếu xung đột'], ['Lệch nhịp']), l = lan(72, ['Mở đầu chậm', 'Kết hụt']);
    const g = gopYVongSau(l, tot, 84);
    expect(g).toContain('Cảnh 5 thiếu xung đột');
    expect(g).toContain('Lệch nhịp');
    expect(g).not.toContain('Mở đầu chậm');
    expect(g.some(x => x.includes('72/100') && x.includes('đã bỏ') && x.includes('Mở đầu chậm'))).toBe(true);
    expect(g.at(-1)).toContain('84/100');
  });
});
