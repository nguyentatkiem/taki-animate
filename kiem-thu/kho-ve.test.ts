import { describe, expect, it } from 'vitest';
import { KHO } from '../lib/kho';
import { kiemHinh, maDoVat, mauHoc, soTayThanhChu, vatMoi } from '../lib/kho-ve';

describe('kho đồ vật AI vẽ', () => {
  it('nhận mã hình đúng kiểu kho, chặn thẻ lạ, liên kết, toạ độ tràn khung', () => {
    expect(kiemHinh(KHO.doVat.hop.ve)).toEqual([]);
    expect(kiemHinh('<rect x="5" y="5" width="50" height="40" fill="#fff"/><circle cx="30" cy="30" r="8" fill="#000"/>')).toEqual([]);
    expect(kiemHinh('<text x="1" y="1">A</text><rect x="1" y="1" width="2" height="2"/>').join()).toMatch(/text/);
    expect(kiemHinh('<image href="http://x"/><rect x="1" y="1" width="2" height="2"/>').length).toBeGreaterThan(0);
    expect(kiemHinh('<rect x="1" y="1" width="200" height="2"/><circle cx="3" cy="3" r="1"/>').join()).toMatch(/ngoài khung/);
    expect(kiemHinh('<path d="M0 0 L120 5Z"/><circle cx="3" cy="3" r="1"/>').join()).toMatch(/ngoài khung/);
    expect(kiemHinh('<circle cx="3" cy="3" r="1"/>').join()).toMatch(/ít mảnh/);
  });
  it('mã đồ vật không dấu, có tiền tố ai-, không trùng mã đã có', () => {
    expect(maDoVat('Ly trà sữa trân châu', () => false)).toBe('ai-ly-tra-sua-tran-chau');
    expect(maDoVat('Cọc gỗ', k => k === 'ai-coc-go')).toBe('ai-coc-go-2');
  });
  it('biên kịch ghi moi:<tên> khi kho chưa có vật', () => {
    expect(vatMoi('moi: cọc gỗ đầu bịt sắt')).toBe('cọc gỗ đầu bịt sắt'); expect(vatMoi('hop')).toBeNull(); expect(vatMoi(undefined)).toBeNull();
  });
  it('mẫu học ưu tiên cùng nhóm, chỉ lấy hình từ 8 điểm; sổ tay ghi luật theo nhóm', () => {
    const m = mauHoc('Thiết bị', KHO.doVat, 3);
    expect(m.length).toBe(3); expect(m.every(([, v]) => v.diem >= 8)).toBe(true); expect(m[0][1].nhom).toBe('Thiết bị');
    const chu = soTayThanhChu({ luat: { 'Thiết bị': ['Màn hình luôn có viền tối'] }, loiCho: {} }, KHO.doVat);
    expect(chu).toMatch(/## Thiết bị/); expect(chu).toMatch(/- Màn hình luôn có viền tối/);
  });
});

import { coVat } from '../lib/engine/svg';
describe('đồ vật chi tiết khung 120', () => {
  it('khung 120 nhận toạ độ tới 130, khung 60 thì không', () => {
    const ve = '<rect x="10" y="20" width="100" height="80" fill="#888"/><circle cx="60" cy="60" r="20" fill="#333"/>';
    expect(kiemHinh(ve, 120)).toEqual([]); expect(kiemHinh(ve).length).toBeGreaterThan(0);
    expect(coVat({ khung: 120 })).toBe(1.5); expect(coVat({})).toBe(1);
  });
});
