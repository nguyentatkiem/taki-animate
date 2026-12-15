import { describe, expect, it } from 'vitest';
import { locDeXuat, LUONG, trangLuong } from '../lib/mot-cham';
import { TRAM } from '../lib/day-chuyen';

const pa = (ten: string, diem: number, kenh?: string, tuyen?: string) => ({ ten, deTai: 'Đề tài ' + ten, goiY: 'g', kenh, tuyen, diem });
describe('phim 1 chạm', () => {
  it('sáu bước phủ đủ 10 trạm, không trạm nào nằm hai bước', () => {
    const ds = LUONG.flatMap(b => [...b.tram]); expect(ds.sort((a, b) => a - b)).toEqual(TRAM.map((_, i) => i));
  });
  it('lọc đề xuất: bỏ kênh và tuyến không có thật, xếp theo điểm, tối đa 3', () => {
    const r = locDeXuat({ hieu: 'h', phuongAn: [pa('A', 70, 'taki-kinh-doanh', 'khong-co'), pa('B', 88, 'kenh-la'), pa('C', 80), pa('D', 60), { ten: '' }] }, new Set(['taki-kinh-doanh']), new Set(['chi-mai']), true);
    expect(r.phuongAn.map(p => p.ten)).toEqual(['B', 'C', 'A']); expect(r.phuongAn[0].kenh).toBeUndefined(); expect(r.phuongAn[2].kenh).toBe('taki-kinh-doanh'); expect(r.phuongAn[2].tuyen).toBeUndefined();
  });
  it('chỉ hỏi khi chưa có phương án và chưa hỏi lượt nào, tối đa 2 câu', () => {
    expect(locDeXuat({ hoi: ['a', 'b', 'c'] }, new Set(), new Set(), true).hoi).toEqual(['a', 'b']);
    expect(locDeXuat({ hoi: ['a'] }, new Set(), new Set(), false).hoi).toEqual([]);
    expect(locDeXuat({ hoi: ['a'], phuongAn: [pa('A', 50)] }, new Set(), new Set(), true).hoi).toEqual([]);
  });
  it('trạng thái luồng theo việc', () => {
    expect(trangLuong(null, false)).toEqual(['xong', 'cho', 'cho', 'cho', 'cho', 'cho']);
    expect(trangLuong(null, true)[1]).toBe('dang');
    const tram = TRAM.map((_, i) => ({ tt: (i < 3 ? 'xong' : i === 3 ? 'chay' : 'chua') as 'xong' | 'chay' | 'chua', soAI: 0 }));
    expect(trangLuong({ tram, tt: 'chay', tienDo: { tram: 3, k: 0, chu: '' } }, true)).toEqual(['xong', 'xong', 'dang', 'cho', 'cho', 'cho']);
    const t2 = TRAM.map((_, i) => ({ tt: (i < 8 ? (i === 6 ? 'bo' : 'xong') : 'chua') as 'xong' | 'bo' | 'chua', soAI: 0 }));
    expect(trangLuong({ tram: t2, tt: 'dung' }, true)).toEqual(['xong', 'xong', 'xong', 'xong', 'dung', 'cho']);
    expect(trangLuong({ tram: TRAM.map(() => ({ tt: 'xong' as const, soAI: 0 })), tt: 'xong' }, true).every(t => t === 'xong')).toBe(true);
  });
});
describe('chuẩn hóa phương án', () => {
  it('nhận null, số dạng chữ, chữ quá dài', () => {
    const r = locDeXuat({ phuongAn: [{ ten: 'A'.repeat(150), deTai: 'Đề tài', goiY: null, kenh: null, tuyen: '', nac: null, nhanVat: ['x', null], cauMo: null, lyDo: null, diem: '82' }] }, new Set(), new Set(), true);
    expect(r.phuongAn).toHaveLength(1); expect(r.phuongAn[0].ten).toHaveLength(100); expect(r.phuongAn[0].diem).toBe(82); expect(r.phuongAn[0].nhanVat).toEqual(['x']);
  });
});
import { timNac } from '../lib/mot-cham';
import { TUYEN_MAU } from '../lib/tuyen-mau';
describe('tìm nấc', () => {
  it('theo tên nấc hoặc tên tập, bỏ nấc đã làm', () => {
    expect(timNac(TUYEN_MAU.buoc, 'Va vấp: Tăng gấp đôi tiền quảng cáo')).toBe(1);
    expect(timNac(TUYEN_MAU.buoc, 'nhận ra, ba con số xem mỗi tối')).toBe(3);
    expect(timNac(TUYEN_MAU.buoc.map((b, i) => (i === 1 ? { ...b, tap: 'x' } : b)), 'Va vấp')).toBeUndefined();
    expect(timNac(TUYEN_MAU.buoc, undefined)).toBeUndefined();
  });
});
