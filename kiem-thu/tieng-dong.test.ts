import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { AM_NEN, amNenCua, chuKyTron, doanAmNen, dongTuDat, dsTiengDong, TIENG_DONG } from '../lib/tieng';
import { kiemPhim, type TPhim } from '../lib/schema';

const k = kiemPhim(JSON.parse(readFileSync(new URL('../du-lieu/phim/phim-mau.json', import.meta.url), 'utf8'))); if (!k.ok) throw new Error(k.loi.join('; '));
const mau: TPhim = k.phim;

describe('tiếng động và âm nền', () => {
  it('kho có đủ tệp cho mọi tiếng trong bảng', () => {
    for (const ten of [...Object.keys(TIENG_DONG), ...Object.keys(AM_NEN)]) expect(existsSync(new URL(`../du-lieu/tieng-dong/${ten}.flac`, import.meta.url)), ten).toBe(true);
  });
  it('tự đặt theo hình: số liệu lớn có tiếng đập, dòng thời gian có tiếng tích theo từng mốc, đổi cảnh có tiếng vút', () => {
    const c = (x: object) => ({ ...mau.canh[1], chuyen: 'Mờ dần', ...x }) as TPhim['canh'][number];
    expect(dongTuDat(c({ hinh: { k: 'so', muc: [] } }), 1).map(d => d.k)).toEqual(['whoosh_soft', 'tick', 'hit_deep']);
    expect(dongTuDat(c({ hinh: { k: 'moc', muc: [{ t: 'a' }, { t: 'b' }, { t: 'c' }] } }), 0).map(d => d.k)).toEqual(['tick', 'tick', 'tick']);
    expect(dongTuDat(c({ chuyen: 'Cắt thẳng', hinh: undefined }), 2)).toEqual([]);
    expect(dongTuDat(c({ hinh: { k: 'liet', muc: Array.from({ length: 6 }, (_, i) => ({ t: String(i) })) } }), 1)).toHaveLength(4); // tối đa 4 tiếng mỗi cảnh
  });
  it('cảnh có danh sách tiếng động riêng thì dùng đúng danh sách đó; độ to 0 là tắt hết', () => {
    const p = { ...mau, canh: mau.canh.map((c, i) => (i === 0 ? { ...c, dong: [{ k: 'coin', t: 1 }] } : c)) };
    expect(dsTiengDong(p).filter(d => d.t < mau.canh[0].dai)).toEqual([{ k: 'coin', t: 1, am: TIENG_DONG.coin.am }]);
    expect(dsTiengDong({ ...p, tiengDong: 0 })).toEqual([]); expect(doanAmNen({ ...p, tiengDong: 0 })).toEqual([]);
  });
  it('âm nền theo bối cảnh, ban đêm ngoài trời là tiếng đêm, người dùng tắt được; cảnh kề cùng âm nền gộp một đoạn', () => {
    expect(amNenCua({ bc: 'shop' })).toBe('bed_cafe'); expect(amNenCua({ bc: 'que', gio: 'dem' })).toBe('bed_night'); expect(amNenCua({ bc: 'shop', amNen: '' })).toBeNull();
    const p = { ...mau, canh: mau.canh.slice(0, 3).map(c => ({ ...c, bc: 'shop', amNen: undefined })) };
    expect(doanAmNen(p)).toHaveLength(1);
  });
  it('schema chặn tiếng không có trong kho; đổi độ to tiếng động thì bản trộn phải làm lại', () => {
    expect(kiemPhim({ ...mau, canh: [{ ...mau.canh[0], amNen: 'khong_co' }] }).ok).toBe(false);
    expect(kiemPhim({ ...mau, canh: [{ ...mau.canh[0], dong: [{ k: 'khong_co', t: 0 }] }] }).ok).toBe(false);
    expect(chuKyTron(mau)).not.toBe(chuKyTron({ ...mau, tiengDong: 0.9 }));
  });
});

describe('7 công thức phim', async () => {
  const { CONG_THUC, MAU_CANH, soCanhCua } = await import('../lib/mau-canh');
  const { CACH_KE } = await import('../lib/phongcach'); const { NHAC } = await import('../lib/tieng'); const { KHO } = await import('../lib/kho');
  it('đủ 7 công thức gốc, mỗi nhịp chỉ dùng mẫu cảnh có thật, cách kể, nhạc, gói, bối cảnh đều có trong kho', () => {
    const goc = Object.keys(CONG_THUC).filter(k => !k.startsWith('rieng-'));
    expect(goc).toEqual(expect.arrayContaining(['kinhdoanh60', 'trandanh', 'giaima', 'visao', 'convat', 'vuan', 'truyenngan']));
    for (const k of goc) { const ct = CONG_THUC[k];
      expect(CACH_KE[ct.cachKe], k).toBeTruthy(); expect(NHAC[ct.nhac], k).toBeTruthy(); expect(KHO.boiCanh[ct.bc], k).toBeTruthy(); if (ct.goi) expect(KHO.goi.some(g => g.k === ct.goi), k).toBe(true);
      for (const n of ct.nhip) for (const m of n.mau) expect(MAU_CANH[m], `${k} / ${n.ten} / ${m}`).toBeTruthy();
      const [a, b] = soCanhCua(ct); expect(a).toBeGreaterThanOrEqual(5); expect(b).toBeLessThanOrEqual(30); }
  });
});
