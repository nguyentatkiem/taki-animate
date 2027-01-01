import { describe, expect, it } from 'vitest';
import { BO_PHAN, MON_KH } from '../lib/ba-chieu/ten-khoa-hoc';
import { heVietKH, khoGon, themDan } from '../lib/khoa-hoc';
import { NHOM_KH } from '../lib/khoa-hoc-nhom';
describe('chỉ gửi phần kho hợp đề tài', () => {
  it('không đoán được đề tài thì gửi cả kho', () => { const k = khoGon({ deTai: 'chuyện lạ hôm qua' }); expect(k.mon.length).toBe(Object.keys(MON_KH).length); expect(k.cum.length).toBe(Object.keys(BO_PHAN).length); expect(heVietKH()).toBe(heVietKH(false, { deTai: 'chuyện lạ hôm qua' })); });
  it('món bỏ bớt vẫn còn mã để gọi, không mất món nào', () => { for (const nhom of Object.keys(NHOM_KH)) { const k = khoGon({ deTai: 'x', nhom }); for (const m of Object.keys(MON_KH)) if (!(m in BO_PHAN)) expect(k.mon.includes(m) !== k.khac.includes(m), `${nhom} ${m}`).toBe(true); for (const m of NHOM_KH[nhom].mon) expect([...k.mon, ...k.cum, ...k.cumTron], `${nhom} ${m}`).toContain(m); } });
  it('cụm trúng đề tài, món ghim, món kịch bản đang dùng đều kèm đủ', () => { const k = khoGon({ deTai: 'Vì sao đường đèo phải làm vòng vèo', ghim: ['tai'], kb: 'VẬT b | binhtran | 0,0\nVẬT n | nha | 1,0' }); expect(k.cum).toEqual(expect.arrayContaining(['matnghieng', 'tai', 'binhtran'])); expect(k.mon).toContain('nha'); });
  it('lời dặn ngắn đi ít nhất một phần tư', () => { const het = heVietKH().length; for (const d of Object.values(NHOM_KH).flatMap(n => n.deTai)) expect(heVietKH(false, { deTai: d.hoi }).length, d.hoi).toBeLessThan(het * 0.8); });
  it('dòng vá quên chữ "dan:" thì thêm lại, dòng khai báo giữ nguyên', () => { const kb = 'TÊN: Thử một tên dài\nVẬT a | cau | 0,0\ndan: Câu thứ nhất ở đây. | hien a\nQuên chữ dan ở đây. | soi a\n#the'; expect(themDan(kb)).toBe(kb.replace('\nQuên', '\ndan: Quên')); });
});
