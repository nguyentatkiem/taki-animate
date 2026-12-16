import { describe, expect, it } from 'vitest';
import { promptFlow, soKhungClip } from '../lib/flow';
import { kieuThe3D, veThe3D } from '../lib/engine/the-gioi-3d';
import { readFileSync } from 'node:fs';
import { kiemPhim, type TPhim } from '../lib/schema';
const PHIM_MAU = JSON.parse(readFileSync(new URL('../du-lieu/phim/phim-mau.json', import.meta.url), 'utf8')) as TPhim;

describe('Lô K3: thế giới 3D và Nhân vật Flow', () => {
  it('bối cảnh nào cũng có kiểu thế giới 3D, lạ thì về phòng', () => {
    expect(kieuThe3D('song')).toBe('song'); expect(kieuThe3D('thanhco')).toBe('thanh'); expect(kieuThe3D('khong-co')).toBe('phong');
  });
  it('không có WebGL (máy chủ, kiểm thử) thì trả false để vẽ nền 2D như cũ', () => {
    expect(veThe3D({} as CanvasRenderingContext2D, 'que', { t1: '#fff', t2: '#eee', dat: '#ccc', go: '#963', n1: '#f60', n2: '#36c', sang: '#ffd' }, 0, 0, 0, 0, 320, 180)).toBe(false);
  });
  it('phim bật the3d và cảnh có clip vẫn hợp lệ', () => {
    const p = structuredClone(PHIM_MAU); p.the3d = true; p.canh[0].clip = { ma: '0123456789abcdef', dai: 8, so: 120, tieng: true };
    expect(kiemPhim(p).ok).toBe(true);
    p.canh[0].clip = { ma: '../../etc', dai: 8, so: 120, tieng: true } as never; expect(kiemPhim(p).ok).toBe(false);
  });
  it('khung clip bám theo giây và dừng ở khung cuối', () => {
    const c = { ma: '0123456789abcdef', dai: 2, so: 30, tieng: false };
    expect(soKhungClip(c, 0)).toBe(0); expect(soKhungClip(c, 1)).toBe(15); expect(soKhungClip(c, 9)).toBe(29);
  });
  it('prompt Flow theo chuẩn: @Tôi, giọng Hà Nội, sáng, đúng nguyên văn lời', () => {
    const p = structuredClone(PHIM_MAU), c = p.canh[0], s = promptFlow(p, c);
    expect(s).toContain('@Tôi'); expect(s).toMatch(/Hà Nội/); expect(s).toMatch(/không cảnh tối/); expect(s).toContain(c.loi[0][2].replace(/\*/g, ''));
  });
});
