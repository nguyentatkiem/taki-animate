import { describe, expect, it } from 'vitest';
import { boDen, DEN } from '../lib/ba-chieu/den';
const GIO = ['ngay', 'sang', 'hoanghon', 'dem', 'trongnha'], sang = (m: string) => { const n = parseInt(m.slice(1), 16); return (0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255)) / 255; };
describe('bộ đèn theo giờ', () => {
  it('giờ nào cũng có đèn, thiếu giờ thì dùng ban ngày', () => { for (const g of GIO) for (const n of [true, false]) { const d = boDen(g, n); expect(d.kd).toBeGreaterThan(0); expect(d.kt).toBeGreaterThan(0.5); } expect(boDen(undefined, false)).toBe(DEN.ngay); expect(boDen('la', true)).toBe(DEN.ngay); });
  it('đêm thì nền tối hơn ngày, người vẫn được đèn chính rọi sáng hơn hẳn', () => { for (const n of [true, false]) { const d = boDen('dem', n), y = boDen('ngay', n), nen = (q: typeof d) => sang(q.troi) * q.kt + sang(q.nang) * q.k; expect(nen(d)).toBeLessThan(nen(y) * 0.6); expect(d.kd).toBeGreaterThan(y.kd * 2); expect(d.nen).toBeGreaterThan(y.nen); } });
  it('nắng sáng và chiều thấp hơn trưa; chiều ngoài trời nắng ở sau lưng', () => { for (const n of [true, false]) for (const g of ['sang', 'hoanghon']) expect(boDen(g, n).huong[1]).toBeLessThan(boDen('ngay', n).huong[1]); expect(boDen('hoanghon', true).huong[2]).toBeLessThan(0); });
  it('đèn chính luôn đặt phía trước người, không bao giờ rọi từ sau gáy', () => { for (const d of Object.values(DEN)) expect(d.cho[2]).toBeGreaterThan(Math.abs(d.cho[0])); });
});
