import { describe, expect, it } from 'vitest';
import { lapDienAnh } from '../lib/dien-anh';
import { MAU_KH } from '../lib/khoa-hoc-mau';
import { danDung, docKichBan, dungPhim3D } from '../lib/phim-3d';
import { kiemPhim } from '../lib/schema';

const dung = (chu: string, ngang = false) => { const r = kiemPhim(dungPhim3D(docKichBan(danDung(chu, 'khoahoc'), 'khoahoc'), 'khoahoc')); if (!r.ok) throw new Error(r.loi.join('; ')); return { ...r.phim, kho: ngang ? ('16:9' as const) : ('9:16' as const) }; };
const HAT = `TÊN: Nín hắt hơi
NỀN: phonghop
VẬT ban | nguoi | 0,0
VẬT ho | nguoi | 2,0
VẬT phoi | phoi | 5,0
CẢNH 1
dan: Bạn bịt mũi, nín một cái hắt hơi. | hien ban; hien ho; lam ban bit
dan: Phổi vừa ép mạnh một luồng hơi ra. | hien phoi; nhin phoi; nhap phoi
dan: Bác sĩ cảnh báo có thể thủng màng nhĩ. | cam ban khoc
dan: Từng có người rách cả cổ họng. | cam ban soc
dan: Che khuỷu tay rồi cứ hắt hơi thật to. | lam ban giat; cam ban cuoi`;
describe('bản điện ảnh', () => {
  const b = lapDienAnh(dung(HAT));
  it('phim hắt hơi quay được, cú máy nối kín từ đầu tới cuối', () => { expect(b.thieu).toEqual([]); expect(b.cu[0].bd).toBe(0); expect(b.cu.at(-1)!.kt).toBe(b.giay); b.cu.forEach((c, i) => { expect(c.kt).toBeGreaterThan(c.bd); if (i) expect(c.bd).toBeCloseTo(b.cu[i - 1].kt, 2); }); });
  it('lời nhắc bộ phận nào thì vào đúng bộ phận đó', () => { const n = b.cu.map(c => c.noi); for (const x of ['phong', 'phoi', 'tai', 'hong']) expect(n).toContain(x); expect(b.cu.some(c => c.noi === 'tai' && c.viec === 'thung')).toBe(true); });
  it('hắt hơi thì che khuỷu tay, bịt mũi thì phồng má nín', () => { expect(b.cu.find(c => c.viec === 'hathoi')!.vai.ban).toEqual({ dang: 'khuyu', mat: 'hathoi' }); expect(b.cu[0].vai.ban).toEqual({ dang: 'bit', mat: 'nin' }); });
  it('món chưa có mô hình thì nói rõ, không dựng bừa', () => { for (const m of MAU_KH) expect(lapDienAnh(dung(m.kb)).thieu.length, m.ten).toBeGreaterThan(0); expect(lapDienAnh(dung(HAT, true)).thieu.join()).toMatch(/16:9/); expect(lapDienAnh({ ...dung(HAT), baChieu: 'doithuong' }).thieu.length).toBe(1); });
});
