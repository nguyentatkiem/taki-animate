import { describe, expect, it } from 'vitest';
import { docTemplate } from '../lib/may-chu/template';
import { apKhungLenPhim, congThucTuTemplate, khungTuTemplate } from '../lib/template';

describe('Khung phim tham khảo từ video', () => {
  it.each([
    ['thuong-vu', '1A0y_QVKNuw&t=346s', '16:9'],
    ['ho-so', 'KsYMKEiInh8', '16:9'],
    ['tham-tu', 'cRqt4LJZL6w', '16:9'],
    ['ky-uc', 'YUxT3REKTf8', '16:9'],
    ['nghich-ly', 'shorts/rDFpjY5zDK4', '9:16'],
  ])('%s giữ nguồn, bố cục và hình động khi mở và áp khung', (ma, url, kho) => {
    const t = docTemplate('video-' + ma);
    if (!t) throw new Error(ma);
    expect(t.nguon.loai).toBe('video');
    expect(t.nguon.url).toContain(url);
    expect(t.nguon.tacGia).toBeTruthy();
    const r = khungTuTemplate(t);
    if (!r.ok) throw new Error(r.loi.join());
    expect(r.phim.kho).toBe(kho);
    const ct = congThucTuTemplate(t);
    expect(ct.nhip.reduce((n, p) => n + p.so[0], 0)).toBe(t.canh.length);
    for (const c of t.canh) expect(ct.luat).toContain(c.viec);
    const k = apKhungLenPhim(r.phim, t);
    if (!k.ok) throw new Error(k.loi.join());
    for (const phim of [r.phim, k.phim]) {
      expect(phim.canh).toHaveLength(t.canh.length);
      t.canh.forEach(({ mau, dai, cam, chuyen, hd }, i) => {
        expect(phim.canh[i]).toMatchObject({ mau, dai, cam, chuyen });
        if (hd) {
          expect(phim.canh[i].hinh?.hd).toBe(hd);
          expect(ct.luat).toContain(hd);
        }
      });
    }
  });
});
