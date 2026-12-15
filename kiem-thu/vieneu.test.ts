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

describe('mốc từng từ cho phụ đề', () => {
  it('gióng từ Whisper nghe được vào từ của câu gốc, số viết bằng chữ vẫn khớp', async () => {
    const { canTu, tuPhuDe } = await import('../lib/may-chu/nghe-lai');
    const nghe = [{ w: 'Quán', bd: 0 }, { w: 'thuê', bd: 0.4 }, { w: 'bốn', bd: 0.8 }, { w: 'mươi', bd: 1 }, { w: 'triệu', bd: 1.3 }];
    expect(tuPhuDe('Quán thuê *40 triệu*.')).toEqual(['Quán', 'thuê', '40', 'triệu', '.']); // tách y như phụ đề vẽ
    expect(canTu('Quán thuê *40 triệu*.', nghe, 2).slice(0, 4)).toEqual([0, 0.4, 0.8, 1.3]);
  });
  it('từ không nghe ra thì nội suy giữa hai từ kề; mốc luôn tăng dần và nằm trong tệp', async () => {
    const { canTu } = await import('../lib/may-chu/nghe-lai');
    const r = canTu('một hai ba bốn năm', [{ w: 'một', bd: 0.1 }, { w: 'năm', bd: 2 }], 3);
    expect(r[0]).toBe(0.1); expect(r[4]).toBe(2); expect(r).toEqual([...r].sort((a, b) => a - b)); expect(r[2]).toBeCloseTo(1.05, 1);
    const lui = canTu('a b c', [{ w: 'c', bd: 0.2 }, { w: 'a', bd: 1 }, { w: 'b', bd: 1.5 }], 2); expect(lui).toEqual([...lui].sort((a, b) => a - b));
    expect(canTu('xin chào', [], 1)).toEqual([0, 0.46]);
  });
  it('phụ đề biết đang đọc từ thứ mấy khi câu có mốc từ', async () => {
    const { mocCau } = await import('../lib/tieng');
    const c = { dai: 4, loi: [['a', 'x', 'một hai ba']], tieng: [{ k: 'ab'.repeat(8), bd: 0.5, dai: 2, bien: '5', tu: [0, 0.6, 1.2] }] } as never;
    expect(mocCau(c, 0.5 + 0.7, true).tu).toBe(1); expect(mocCau(c, 0.5 + 1.5, true).tu).toBe(2);
  });
});
