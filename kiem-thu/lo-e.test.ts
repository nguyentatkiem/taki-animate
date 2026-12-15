import { describe, expect, it } from 'vitest';
import { tim, type HopChu } from '../lib/engine/soat-chu';
import { soDo } from '../lib/mot-cham';

const h = (chu: string, x0: number, y0: number, x1: number, y1: number): HopChu => ({ chu, x0, y0, x1, y1 });
describe('máy soát chữ đè và tràn', () => {
  it('bắt hai chữ khác nhau đè lên nhau', () => {
    expect(tim([h('10 đơn → 13 đơn', 30, 60, 490, 110), h('chỉ thêm 3 đơn', 50, 85, 290, 120)], 720, 1280)).toEqual([{ loai: 'chong', chu: ['10 đơn → 13 đơn', 'chỉ thêm 3 đơn'] }]);
  });
  it('không báo chữ vẽ hai lần (viền, bóng), không báo hai dòng sát nhau', () => {
    expect(tim([h('Bước 1', 10, 10, 100, 40), h('Bước 1', 11, 11, 101, 41), h('Bước 2', 10, 42, 100, 72)], 720, 1280)).toEqual([]);
  });
  it('bắt chữ tràn khỏi khung, bỏ qua lệch rất nhỏ', () => {
    expect(tim([h('Doanh thu tháng này', 600, 10, 760, 40), h('Ổn', 0, 1200, 725, 1230)], 720, 1280)).toEqual([{ loai: 'tran', chu: ['Doanh thu tháng này'] }]);
  });
});
describe('sổ đo phim 1 chạm', () => {
  const v = (id: string, uoc: number | undefined, diemPhim: number | undefined, soLanAI: number, chinh = 0) => ({ id, deTai: id, tt: 'xong' as const, uoc, kq: { diemPhim, diemKB: 86 }, soLanAI, tao: 0,
    nhatKy: [...Array.from({ length: chinh }, () => ({ luc: 1, tram: 7, chu: 'Bạn chỉnh bằng lời: "x"' })), { luc: 30 * 60000, tram: 9, chu: 'xong' }] });
  it('tính lệch, qua cổng, trung bình, bỏ việc không có điểm ước', () => {
    const s = soDo([v('a', 88, 82, 30, 1), v('b', 85, 91, 26), v('c', undefined, 80, 20), v('d', 90, undefined, 5), { ...v('e', 80, 70, 3), tt: 'huy' as const }]);
    expect(s.soPhim).toBe(3); expect(s.soXong).toBe(2); expect(s.soQua).toBe(1);
    expect(s.dong[0]).toMatchObject({ lech: 6, soChinh: 1, phut: 30 }); expect(s.lechTB).toBe(0); expect(s.aiTB).toBe(28);
  });
});
import { nacTrongChat } from '../lib/mot-cham';
describe('chat gọi tên nấc', () => {
  const buoc = [{ nac: 'Khởi đầu', ten: 'Đơn nhiều mà cuối tháng vẫn hụt tiền', tap: 'x' }, { nac: 'Va vấp', ten: 'Tăng gấp đôi tiền quảng cáo' }, { nac: 'Thất bại', ten: 'Mất khách quen vì chạy theo khách mới' }];
  it('đi đúng nấc người dùng nêu, kể cả theo tên tập', () => {
    expect(nacTrongChat(buoc, 'Làm tập tiếp của chị Mai ở nấc Thất bại: chị mất khách quen')).toBe('Thất bại: Mất khách quen vì chạy theo khách mới');
    expect(nacTrongChat(buoc, 'làm tập "tăng gấp đôi tiền quảng cáo"')).toBe('Va vấp: Tăng gấp đôi tiền quảng cáo');
  });
  it('không nêu nấc, hoặc nêu nấc đã làm, thì để agent tự chọn', () => {
    expect(nacTrongChat(buoc, 'Làm tập tiếp của chị Mai')).toBeUndefined();
    expect(nacTrongChat(buoc, 'làm lại nấc Khởi đầu')).toBeUndefined();
  });
});
