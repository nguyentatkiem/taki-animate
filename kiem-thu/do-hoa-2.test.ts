import { describe, expect, it } from 'vitest';
import { chonHatTuDong } from '../lib/engine/compositor';
import { visemeTai } from '../lib/engine/studio-nv';
import { visemeTuBien } from '../lib/may-chu/do-hoa-2';
import { kiemPhim } from '../lib/schema';

describe('TAKI Graphics Engine 2.0', () => {
  it('chọn hạt khí quyển tự động đúng bối cảnh & giờ', () => {
    expect(chonHatTuDong('rung', 'dem')).toBe('dom');
    expect(chonHatTuDong('chientruong', 'ngay')).toBe('lua');
    expect(chonHatTuDong('que', 'ngay')).toBe('la');
    expect(chonHatTuDong('shop', 'ngay')).toBe('bui');
  });

  it('tạo mốc khẩu hình Preston Blair (A-F, X) từ đường bao âm lượng', () => {
    const cues = visemeTuBien('00246895310');
    expect(cues.length).toBeGreaterThan(3);
    expect(cues[0][1]).toBe('X');
    expect(cues.some(([, v]) => v === 'D')).toBe(true);
  });

  it('kiemPhim chấp nhận đầy đủ trường Graphics 2.0 (chatLuong, anhSang, avatarStyle, nenAnh, lottie, viseme)', () => {
    const r = kiemPhim({
      phienBan: 1,
      ten: 'Phim Studio 2.0',
      kho: '16:9',
      goi: 'vien',
      kieuNV: 'chibi',
      cachKe: 'cothoai',
      chatLuong: 'studio',
      sau: 0.45,
      anhSang: { xoaPhong: true, tiaNang: true, vignette: true, phatSang: true, hat: 'bui' },
      dienVien: [
        { id: 'an', ten: 'An', vai: 'Chính', nhom: 'Mẫu', ao: '#2563EB', avatarStyle: 'open-peeps' },
      ],
      canh: [
        {
          ten: 'Mở đầu', dai: 4, bc: 'shop', mau: 'Một người dẫn chuyện',
          chu: [], nv: [{ id: 'an', x: 0.5, mat: 'vui', tay: 'buong', h: 1 }],
          dv: [], anh: null, loi: [['an', 'vui', 'Xin chào']], cam: 'Đẩy vào chậm',
          nenAnh: 'nen-123abc.jpg', lottie: 'haoQuang',
          tieng: [{ k: '0123456789abcdef', bd: 0.2, dai: 1.5, bien: '024686420', viseme: [[0, 'X'], [0.2, 'D'], [0.8, 'A']] }],
        },
      ],
    });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(visemeTai(r.phim.canh[0], 'an', 0.5, 0.5)).toBe('D');
    expect(visemeTai(r.phim.canh[0], 'an', 1.1, 0.1)).toBe('A');
  });
});
