import { describe, expect, it } from 'vitest';
import { chuanHoa, docSo, doKhop } from '../lib/may-chu/nghe-lai';
import { GIONG, giongCua, giongDoc, khoaCua, tachGiong, VIENEU, VIENEU_MAC_DINH } from '../lib/tieng';
import { Phim } from '../lib/schema';
import type { TPhim } from '../lib/schema';

const phim = (them: Partial<TPhim> = {}) => ({ dienVien: [{ id: 'a', ten: 'An', giong: 'namtram' }], canh: [{ loi: [['a', '', 'Xin chào bạn']] }], ...them }) as unknown as TPhim;

describe('VieNeu', () => {
  it('mỗi vai giọng có giọng VieNeu mặc định, ưu tiên giọng Bắc', () => {
    for (const g of Object.keys(GIONG)) { const ten = VIENEU_MAC_DINH[g]; expect(VIENEU[ten], g).toBeTruthy(); expect(VIENEU[ten].vung).toBe('Bắc'); }
    expect(Object.keys(VIENEU).length).toBe(24);
    expect(VIENEU_MAC_DINH.dan).toBe('Hải Đăng'); expect(new Set(Object.values(VIENEU_MAC_DINH)).size).toBe(Object.keys(GIONG).length); // không hai vai chung giọng
  });
  it('mã giọng gửi động cơ đổi theo giọng VieNeu chọn cho vai, nên tiếng cũ tự hết hạn', () => {
    const d = phim().dienVien[0];
    expect(giongDoc(phim(), d)).toBe('namtram');
    expect(giongDoc(phim({ dongCo: 'vieneu' }), d)).toBe('namtram:Thiện Minh');
    expect(giongDoc(phim({ dongCo: 'vieneu', vieneu: { namtram: 'Quốc Tuấn' } }), d)).toBe('namtram:Quốc Tuấn');
    const p1 = phim({ dongCo: 'vieneu' }), p2 = phim({ dongCo: 'vieneu', vieneu: { namtram: 'Quốc Tuấn' } });
    expect(khoaCua(p1, p1.canh[0], 0)).not.toBe(khoaCua(p2, p2.canh[0], 0));
    expect(tachGiong('namtram:Thiện Minh')).toEqual(['namtram', 'Thiện Minh']); expect(tachGiong('ke')).toEqual(['ke', undefined]);
  });
  it('schema nhận bảng giọng VieNeu hợp lệ, từ chối tên giọng lạ', () => {
    const vai = Phim.shape.vieneu;
    expect(vai.safeParse({ namtram: 'Thiện Minh' }).success).toBe(true);
    expect(vai.safeParse({ namtram: 'Giọng Lạ' }).success).toBe(false);
    expect(vai.safeParse({ vaiLa: 'Thiện Minh' }).success).toBe(false);
  });
});

it('người dẫn chuyện mặc định dùng giọng kể chính, nữ dẫn chuyện giữ giọng nữ', () => {
  const dv = (x: object) => ({ id: 'a', ten: 'A', ...x }) as unknown as TPhim['dienVien'][number];
  expect(giongCua(dv({ vai: 'Người dẫn chuyện', giong: 'Nam trầm ấm' }))).toBe('dan');
  expect(giongCua(dv({ vai: 'Người dẫn chuyện' }))).toBe('dan');
  expect(giongCua(dv({ vai: 'Người dẫn chuyện', giong: 'Nữ điềm đạm' }))).toBe('ke');
  expect(giongCua(dv({ vai: 'Người dẫn chuyện', giong: 'namtram' }))).toBe('namtram'); // mã giọng đặt tay thì giữ nguyên
  expect(giongCua(dv({ vai: 'Chủ shop', giong: 'Nam trẻ' }))).toBe('namtre');
});

describe('Soát lời bằng nhận dạng giọng', () => {
  it('đọc số kiểu miền Bắc', () => {
    expect(docSo(100)).toBe('một trăm'); expect(docSo(25)).toBe('hai mươi lăm'); expect(docSo(21)).toBe('hai mươi mốt'); expect(docSo(105)).toBe('một trăm linh năm'); expect(docSo(15)).toBe('mười lăm'); expect(docSo(2500)).toBe('hai nghìn năm trăm');
  });
  it('chuẩn hoá: bỏ dấu câu, số thành chữ, 50k thành năm mươi nghìn', () => {
    expect(chuanHoa('Bán **100** đơn, lãi 50k!')).toEqual(['bán', 'một', 'trăm', 'đơn', 'lãi', 'năm', 'mươi', 'nghìn']);
  });
  it('khớp cao khi Whisper viết số bằng chữ số, khớp thấp khi đọc sai hẳn', () => {
    const goc = 'Bán một trăm đơn mỗi ngày, mà cuối tháng mở sổ ra vẫn không thấy lãi đâu.';
    expect(doKhop(goc, 'Bán 100 đơn mỗi ngày mà cuối tháng mở sổ ra vẫn không thấy lãi đâu')).toBe(1);
    expect(doKhop(goc, 'Bán 100 đơn mỗi ngày mà cuối tháng mở sổ ra vẫn không thấy lại đâu')).toBeGreaterThan(0.9);
    expect(doKhop(goc, 'Hôm nay trời đẹp quá')).toBeLessThan(0.3);
    expect(doKhop(goc, '')).toBe(0);
  });
});
