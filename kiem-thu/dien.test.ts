import { describe, expect, it } from 'vitest';
import { dienTheoCau, kieuCau, matTheoCamXuc } from '../lib/engine/dien';

const vai: { x: number; mat: string; tay: string; dt?: string; h?: number } = { x: 0.3, mat: 'vui', tay: 'buong' };
describe('diễn theo lời', () => {
  it('nhận kiểu câu và cảm xúc', () => {
    expect(kieuCau('Vì sao két đầy mà vẫn lỗ?')).toBe('hoi'); expect(kieuCau('Không phải do giá.')).toBe('phu'); expect(kieuCau('Đúng rồi, chị ạ.')).toBe('dong');
    expect(kieuCau('Lãi *40 triệu* một tháng.')).toBe('so'); expect(kieuCau('Mất trắng!')).toBe('cam'); expect(kieuCau('Xin chào các bạn.')).toBe('chao'); expect(kieuCau('Chị Mai mở quán.')).toBe('thuong');
    expect(matTheoCamXuc('ngạc nhiên')).toBe('ngac'); expect(matTheoCamXuc('lo lắng')).toBe('lo'); expect(matTheoCamXuc('điềm đạm')).toBeNull();
  });
  it('người nói: lắc đầu khi phủ định, chỉ tay khi có số, giơ tay khi cảm thán; cuối câu về động tác nói', () => {
    const o = { camXuc: 'nghiêm túc', j: 0, tien: 0.2, laNguoiNoi: true };
    expect(dienTheoCau(vai, { ...o, cau: 'Không phải do giá.' }).dt).toBe('lac');
    expect(dienTheoCau(vai, { ...o, cau: 'Lãi *40 triệu*.' }).tay).toBe('chi');
    expect(dienTheoCau(vai, { ...o, cau: 'Mất trắng!' }).tay).toBe('gio');
    expect(dienTheoCau(vai, { ...o, cau: 'Không phải do giá.', tien: 0.9 }).dt).toBe('noi');
    expect(dienTheoCau(vai, { ...o, cau: 'Mất trắng!' }).mat).toBe('nghiem');
  });
  it('người nghe quay về phía người nói, ngạc nhiên khi câu cảm thán; động tác riêng của vai giữ nguyên', () => {
    const r = dienTheoCau({ ...vai, x: 0.7 }, { cau: 'Mất trắng!', camXuc: '', j: 1, tien: 0.6, laNguoiNoi: false, xNguoiNoi: 0.3 });
    expect(r.h).toBe(-1); expect(r.mat).toBe('ngac');
    expect(dienTheoCau({ ...vai, dt: 'cuoi' }, { cau: 'Không!', camXuc: 'tức', j: 0, tien: 0.1, laNguoiNoi: true })).toEqual({ ...vai, dt: 'cuoi' });
  });
});
