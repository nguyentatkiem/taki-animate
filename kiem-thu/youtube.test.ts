import { vietTheoKhung } from '../lib/may-chu/viet-theo-khung';
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { chuanHoa, khungTuTemplate } from '../lib/template';
import { HINH_DONG } from '../lib/hinh-dong';
import { MAU_CANH } from '../lib/mau-canh';
import { tongGiay } from '../lib/schema';
import { docTemplate } from '../lib/may-chu/template';

describe('Bản YouTube đủ thời lượng', () => {
  it.each([
    ['thuong-vu', 47, 504], ['ho-so', 39, 447.1], ['tham-tu', 55, 733.1], ['ky-uc', 78, 612.3], ['nghich-ly', 31, 162.5],
  ] as const)('%s giữ toàn bộ cảnh, vai và nhịp hình', (ten, n, giay) => {
    const k = chuanHoa(JSON.parse(readFileSync('du-lieu/template/youtube-' + ten + '.json', 'utf8')));
    if (!k.ok) throw Error(k.loi.join());
    const t = k.tpl;
    expect(docTemplate(t.banDayDu!.ngan)?.nguon.url).toBe(t.nguon.url);
    const r = khungTuTemplate(t);
    if (!r.ok) throw Error(r.loi.join());
    expect(r.phim.canh.length).toBe(n);
    expect(tongGiay(r.phim)).toBeCloseTo(giay);
    expect(r.phim.dienVien.map(d => d.pk)).toEqual(t.vai.map(v => v.pk));
    const loi: string[] = [];
    r.phim.canh.forEach((c, i) => {
      const m = t.canh[i];
      expect(c.nv.map(x => x.id)).toEqual(m.dan!.nv.map(x => r.phim.dienVien[x.vai].id));
      expect(c.loi.map(x => x[0])).toEqual(m.nguoiNoi.map(x => r.phim.dienVien[x].id));
      expect(c.cam).toBe(m.cam);
      expect(c.chuyen).toBe(m.chuyen);
      const so = m.hd ? HINH_DONG[m.hd].so : MAU_CANH[m.mau].soMuc;
      const count = c.hinh?.muc.length ?? 0;
      if (so && (count < so[0] || count > so[1])) loi.push([i+1, m.mau, m.hd, count, so].join(':'));
      if (m.dan?.muc && !c.hinh) loi.push('Thiếu hình ' + (i+1));
    });
    expect(loi).toEqual([]);
    const giu = khungTuTemplate(t, [r.phim.dienVien[0]]);
    expect(giu.ok).toBe(true);
  });
});

it('viết qua nhiều đoạn, thử lại đoạn lỗi và giữ đúng vai, động tác, nhãn đến cảnh cuối', async () => {
  const t = docTemplate('youtube-ky-uc')!;
  let lan = 0;
  const k = await vietTheoKhung(t, 'Trò chơi mới', async (_, prompt) => {
    const { mau } = JSON.parse(prompt) as { mau: { so: number; noi: string[]; muc: { t: string; v?: string }[] }[] };
    if (++lan === 2) return '{"canh":[]}';
    return JSON.stringify({ canh: mau.map(m => ({ so: m.so, ten: 'Cảnh ' + m.so, loi: m.noi.map(v => 'Chào ' + v), muc: m.muc })) });
  });
  if (!k.phim) throw Error(k.loi?.join());
  expect(lan).toBe(7);
  expect(k.phim.canh.at(-1)?.ten).toBe('Cảnh 78');
  expect(k.phim.canh.at(-1)?.loi.map(l => l[0])).toEqual(['vai1', 'vai2']);
  expect(k.phim.canh[0].nv[0].cam).toBe('hop');
  expect(k.phim.canh[3].hinh?.hd).toBe('vutruot');
});
