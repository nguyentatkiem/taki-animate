import { describe, expect, it } from 'vitest';
import { datCu, noiTuChu } from '../lib/ba-chieu/tu-dong';
import { docKichBan, dungPhim3D } from '../lib/phim-3d';
import { kiemPhim } from '../lib/schema';
const KB = `TÊN: Thử shop
VAI lan | Lan | nữ, 30 tuổi
VAI hoa | Hoa | nữ, 25 tuổi
CẢNH shopao ngay dong | lan; hoa
dan: Khách ùa vào. Ai cũng hỏi một câu: còn rẻ nữa không?
lan (sững): Bin sáu tuổi, cỡ tám, cổ phải rộng, vì hay ngứa lắm đấy.
hoa (vui): Chị nhớ giỏi thế, em chịu chị luôn, thật đấy chị ạ.
lan (vui): Nhớ được thì mới gọi là khách quen, em nhỉ, phải không nào.`;
describe('shop quần áo, cảnh đông khách, góc máy', () => {
  it('shop quần áo không rơi về tạp hóa', () => { expect(noiTuChu('mình mở shop quần áo')).toBe('shopao'); expect(noiTuChu('ra tiệm tạp hóa')).toBe('shop'); });
  it('chữ dong đặt cờ đông khách và phim hợp lệ', () => { const kb = docKichBan(datCu(KB, 'doithuong'), 'doithuong'); expect(kb.loi).toEqual([]); expect(kb.canh[0].bc3).toBe('shopao'); expect(kb.canh[0].dong3).toBe(true); expect(kiemPhim(dungPhim3D(kb, 'doithuong')).ok).toBe(true); });
  it('cảnh đông mở bằng khung rộng', () => { expect(datCu(KB, 'doithuong')).toMatch(/dan: \[(hai|toan) /); });
  it('câu có số giữ mặt người nói', () => { const d = datCu(KB, 'doithuong').split('\n').find(x => x.startsWith('lan (sững)'))!; for (const m of d.matchAll(/\[(?:can|trung|quavai|nghieng) ([a-z]+)[^\]]*\] ([^[]*)/g)) if (/sáu|tám/.test(m[2])) expect(m[1]).toBe('lan'); });
});
