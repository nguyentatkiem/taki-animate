import { describe, expect, it } from 'vitest';
import { bamXuong, lamMem, ong, phuLuoi } from '../lib/ba-chieu/luoi';
import { treToc, type MauDau } from '../lib/ba-chieu/mach-dien';
import { laNu } from '../lib/ba-chieu/nguoi';
import { gioiChu } from '../lib/ba-chieu/ten';

describe('tạo hình nhân vật', () => {
  it('nam hay nữ theo chính người đó, không theo người được nhắc kèm', () => {
    expect(gioiChu('Tú', 'nam, 12 tuổi, con trai chị Lan')).toBe('nam'); expect(gioiChu('Tú', 'con trai chị Lan')).toBe('nam'); expect(gioiChu('Na', 'con gái anh Hùng')).toBe('nu');
    expect(gioiChu('Anh Tuấn', 'công nhân')).toBe('nam'); expect(gioiChu('Chị Lan', '38, chủ tiệm')).toBe('nu'); expect(gioiChu('Bà Sáu', 'người miền Nam')).toBe('nu'); expect(gioiChu('Tú', 'công nhân')).toBeUndefined();
    const d = { id: 'tu', ten: 'Tú', vai: 'bạn học', nhom: '', ao: '#ffffff' }; expect(laNu({ ...d, kieu: 'bob' })).toBe(true); expect(laNu({ ...d, kieu: 'ngan' })).toBe(false); expect(laNu({ ...d, giong: 'namtre', kieu: 'bob' })).toBe(false);
  });
  it('đầu đứng yên thì tóc yên; đầu quay thì tóc tới sau, lắc quá rồi dừng', () => {
    const yen: MauDau = { y: 0.4, p: 0.1, x: 1 }, a = treToc(() => yen, yen); for (const v of Object.values(a)) expect(Math.abs(v)).toBeLessThan(1e-9);
    const quay = (t: number): MauDau => ({ y: Math.min(1, Math.max(0, t / 0.2)), p: 0, x: 0 }), lech = (t: number) => treToc(q => quay(t - q), quay(t)).y, ds = Array.from({ length: 60 }, (_, i) => lech(i / 30));
    expect(Math.min(...ds)).toBeLessThan(-0.3); expect(Math.max(...ds)).toBeGreaterThan(0.02); expect(Math.abs(ds[59])).toBeLessThan(1e-9);
  });
  it('san trọng số: tổng vẫn bằng 1, chỗ nối hai xương chuyển êm hơn', () => {
    const l = phuLuoi(ong([-0.3, 0, 0], [0.3, 0, 0], 0.06, 0.06), [-0.4, -0.1, -0.1], [0.4, 0.1, 0.1], 0.02), q = bamXuong(l.vt, [[0, [-0.3, 0, 0], [0, 0, 0], 0.05], [1, [0, 0, 0], [0.3, 0, 0], 0.05]]), m = lamMem(l, q, 8);
    const doc = (w: typeof q) => { let lon = 0; const v = (i: number) => [0, 1, 2, 3].reduce((s, k) => s + (w.chi[i * 4 + k] === 1 ? w.tl[i * 4 + k] : 0), 0); for (let t = 0; t < l.mat.length; t += 3) lon = Math.max(lon, Math.abs(v(l.mat[t]) - v(l.mat[t + 1]))); return lon; };
    for (let i = 0; i < l.vt.length / 3; i++) expect(m.tl[i * 4] + m.tl[i * 4 + 1] + m.tl[i * 4 + 2] + m.tl[i * 4 + 3]).toBeCloseTo(1, 4); expect(doc(m)).toBeLessThan(doc(q));
  });
});
