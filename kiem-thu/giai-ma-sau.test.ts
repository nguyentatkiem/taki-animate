import { describe, expect, it } from 'vitest';
import { dongGoiTaiSan, thanhGoiRieng } from '../lib/giai-ma-sau';
import { chiaDoanSau, tachIdYouTube } from '../lib/may-chu/phan-tich-video';
import { GoiRieng, kiemPhim } from '../lib/schema';
import { giaiMaPhim } from '../lib/template';
import { VIENEU_MAC_DINH } from '../lib/tieng';

describe('Giải mã video sâu & Đóng gói 5 gói tài sản', () => {
  it('tách đúng ID YouTube từ nhiều định dạng URL', () => {
    expect(tachIdYouTube('https://www.youtube.com/watch?v=2cbHGY8-nQs')).toBe('2cbHGY8-nQs');
    expect(tachIdYouTube('https://youtu.be/2cbHGY8-nQs?t=12')).toBe('2cbHGY8-nQs');
    expect(tachIdYouTube('https://www.youtube.com/shorts/rDFpjY5zDK4')).toBe('rDFpjY5zDK4');
    expect(tachIdYouTube('https://example.com/not-youtube')).toBeNull();
  });

  it('chia đoạn sâu hỗ trợ trên 36 cảnh và tách đoạn quá dài', () => {
    const cat = Array.from({ length: 50 }, (_, i) => (i + 1) * 3.5);
    const doan = chiaDoanSau(cat, 200);
    expect(doan.length).toBeGreaterThan(45);
    expect(doan.every(([a, b]) => b - a <= 12.1)).toBe(true);
  });

  it('đóng gói đủ 5 gói tài sản hợp lệ từ phim đã giải mã', () => {
    const k = kiemPhim({
      phienBan: 1,
      ten: 'Xe mô hình mẫu',
      kho: '16:9',
      goi: 'vien',
      kieuNV: 'chibi',
      cachKe: 'cothoai',
      tuy: { t1: '#E0F2FE', n1: '#F97316', net: '#1E293B', day: 2.2 },
      tocNoi: 1.18,
      nhac: 'vui',
      dienVien: [
        { id: 'an', ten: 'An', vai: 'Người sưu tầm', nhom: 'Mẫu', ao: '#2563EB', giong: 'dan' },
        { id: 'binh', ten: 'Bình', vai: 'Người bán', nhom: 'Mẫu', ao: '#DC2626', giong: 'namtre' },
      ],
      canh: [
        {
          ten: 'Mở đầu', dai: 4.5, bc: 'shop', mau: 'Hai người đối thoại',
          chu: [{ k: 'td', t: 'XE MÔ HÌNH' }],
          nv: [{ id: 'an', x: 0.3, mat: 'vui', tay: 'chi', h: 1, dt: 'noi' }, { id: 'binh', x: 0.7, mat: 'ngac', tay: 'buong', h: -1, dt: 'tho' }],
          dv: [], anh: null, loi: [['an', 'hào hứng', 'Chiếc xe này *hiếm* lắm!']],
          cam: 'Đẩy vào chậm', chuyen: 'Cắt thẳng', co: 'trung', goc: 'chinh', gag: { k: 'than' },
          dong: [{ k: 'pop', t: 0.3 }],
        },
      ],
    });
    expect(k.ok).toBe(true);
    if (!k.ok) return;
    const tpl = giaiMaPhim(k.phim, { loai: 'video', ten: 'test' });
    const goi = dongGoiTaiSan(
      k.phim,
      tpl,
      [{ i: 0, bd: 0, kt: 4.5, anh: 'canh-001.jpg', loiGoc: 'Chiếc xe này hiếm lắm', soTieng: 5, f0Hz: 145 }],
      { boiCanh: ['ai-tiem-xe'], doVat: ['ai-xe-mo-hinh'] },
      VIENEU_MAC_DINH,
      { t1: '#E0F2FE', n1: '#F97316' }
    );

    expect(goi.nhanVat.soVai).toBe(2);
    expect(goi.hoatCanh.soCanh).toBe(1);
    expect(goi.hoatCanh.boiCanhMoi).toEqual(['ai-tiem-xe']);
    expect(goi.giongNoi.tocNoi).toBe(1.18);
    expect(goi.giongNoi.vaiGiong[0].f0Hz).toBe(145);
    expect(goi.giongNoi.banDoDong).toHaveLength(1);
    expect(goi.hieuUng.gag).toEqual(['than']);
    expect(GoiRieng.safeParse(thanhGoiRieng(goi.phongCach)).success).toBe(true);
  });
});
