import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CUM } from '../lib/ba-chieu/cum-hinh';
import { DANG_KH } from '../lib/ba-chieu/mo-hinh';
import { TEN_BC3_MA, TEN_DT3 } from '../lib/ba-chieu/ten';
import { BO_PHAN, CUM_LAM, MON_KH } from '../lib/ba-chieu/ten-khoa-hoc';
import { MAU_KH } from '../lib/khoa-hoc-mau';
import { NHOM_KH } from '../lib/khoa-hoc-nhom';
import { ghepDoanVan } from '../lib/nhan-vat-3d';
import { danDung, docKichBan, soat3D } from '../lib/phim-3d';
import { THE_LOAI, xuaHoa } from '../lib/the-loai-3d';
import { TRUYEN_MAU, truyenMau } from '../lib/truyen-mau';

describe('kho hình mới', () => {
  it('cụm nào cũng có tên, bộ phận, lời dặn và ảnh', () => { expect(Object.keys(CUM).sort()).toEqual(Object.keys(BO_PHAN).sort()); for (const k of Object.keys(CUM)) { expect(MON_KH[k], k).toBeTruthy(); expect(CUM_LAM[k], k).toBeTruthy(); expect(existsSync(`public/phim-3d/mon/${k}.jpg`), k).toBe(true); } });
  it('bộ phận gọi được trong kịch bản, gọi sai thì báo', () => { for (const [k, p] of Object.entries(BO_PHAN)) { const kb = (x: string) => docKichBan(`TÊN: x\nVẬT a | ${k} | 0,0\ndan: Xem nào. | soi a ${x}; nhin a ${x}; chi a ${x}`, 'khoahoc').loi; for (const x of Object.keys(p)) expect(kb(x), `${k} ${x}`).toEqual([]); } });
  it('món đã ẩn, hoặc nền đã đổi, thì lệnh hiện lại được giữ', () => { const lenh = (g: string) => docKichBan(`TÊN: x\nNỀN: ban\nVẬT a | hop | 0,0\nVẬT b | cau | 2,0\ndan: Câu một. | nhin a\ndan: Câu hai. | ${g}\ndan: Câu ba. | nen ban; hien a; nhin a`, 'khoahoc').canh.flatMap(c => (c.kh ?? []) as { lenh: string[] }[]).at(-1)!.lenh; expect(lenh('an a; nhin b')).toContain('hien a'); expect(lenh('nen bien; nhin b')).toContain('hien a'); });
});
describe('kịch bản mẫu không tốn token', () => {
  it('mẫu khoa học qua hết luật máy ở đúng độ dài', () => { for (const m of MAU_KH.slice(2)) { const k = docKichBan(m.kb, 'khoahoc'); expect(k.loi, m.ten).toEqual([]); expect(soat3D(k, 'khoahoc', m.giay!, undefined, 'khoahoc'), m.ten).toEqual([]); } });
  it('câu gợi ý trỏ đúng mẫu có thật', () => { const ten = new Set(MAU_KH.map(m => m.ten)); let n = 0; for (const g of Object.values(NHOM_KH)) for (const d of g.deTai) if (d.mau) { n++; expect(ten.has(d.mau), d.mau).toBe(true); } expect(n).toBeGreaterThanOrEqual(8); });
  it('truyện mẫu khớp gợi ý và đoàn vai, qua hết luật máy', () => { const t = THE_LOAI.cotich; for (const g of TRUYEN_MAU) { expect(t.goi).toContain(g); const m = truyenMau(g)!, k = docKichBan(danDung(m.kb, t.kieu), t.kieu), vai = t.goiVai![t.goi.indexOf(g)]; expect((m.kb.match(/^VAI /gm) ?? []).length, g).toBe(vai.length); expect(k.loi, g).toEqual([]); expect(soat3D(k, t.kieu, m.giay, undefined, 'cotich'), g).toEqual([]); expect(ghepDoanVan(m.kb, []), g).toBe(m.kb); } expect(truyenMau('constructor')).toBeNull(); });
  it('cổ tích đổi nơi chốn đời nay sang nơi xưa, thể loại khác giữ nguyên', () => { expect(xuaHoa('CẢNH cauc ngay | a', 'cotich')).toBe('CẢNH gieng ngay | a'); expect(xuaHoa('CẢNH cauc ngay | a', 'doithuong')).toBe('CẢNH cauc ngay | a'); for (const x of ['nhatranh', 'gieng', 'choxua']) { expect(TEN_BC3_MA[x], x).toBeTruthy(); expect(existsSync(`public/phim-3d/canh/${x}.jpg`), x).toBe(true); } });
  it('đủ năm động tác mới', () => { for (const x of ['nuot', 'lac', 'duitai', 'thotay', 'xoabung']) expect(DANG_KH.has(x), x).toBe(true); for (const x of ['nuot', 'duitai', 'thotay', 'xoabung']) expect(TEN_DT3[x], x).toBeTruthy(); });
});
