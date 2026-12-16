import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { ghepPhim } from '../lib/movie';
import { danSkill, gopSkill, SKILL_MAU } from '../lib/skill';
import { themYTuong, loiNhacDeXuat } from '../lib/y-tuong';
import { kiemPhim, type TPhim } from '../lib/schema';

const mau = (kiemPhim(JSON.parse(readFileSync('du-lieu/phim/phim-mau.json', 'utf8'))) as { phim: TPhim }).phim;
describe('Movie: ghép phim', () => {
  it('mỗi phim một chương, diễn viên cùng mã khác người thì đổi mã', () => {
    const b: TPhim = { ...structuredClone(mau), ten: 'Phim B', dienVien: mau.dienVien.map(d => ({ ...d, ten: d.ten + ' khác' })) };
    const k = ghepPhim([mau, b], 'Phim dài'); expect(k.ok).toBe(true); if (!k.ok) return;
    expect(k.phim.canh.length).toBe(mau.canh.length * 2 + 2);
    expect(k.phim.canh.filter(c => c.mau === 'Thẻ chương').length).toBe(2);
    expect(k.phim.dienVien.length).toBe(mau.dienVien.length * 2);
    const ids = new Set(k.phim.dienVien.map(d => d.id)); for (const c of k.phim.canh) for (const l of c.loi) expect(ids.has(l[0])).toBe(true);
  });
  it('cùng người thì dùng chung; dưới 2 phim thì báo lỗi', () => {
    const k = ghepPhim([mau, mau], ''); expect(k.ok && k.phim.dienVien.length).toBe(mau.dienVien.length);
    expect(ghepPhim([mau], '').ok).toBe(false);
  });
});
describe('Skill', () => {
  it('chỉ nối skill đang bật đúng vai, skill lưu thắng skill mẫu cùng mã', () => {
    const ds = gopSkill([{ ...SKILL_MAU[0], bat: false }]);
    expect(danSkill(ds, 'bienkich')).not.toContain(SKILL_MAU[0].luat[0]);
    expect(danSkill(ds, 'bienkich')).toContain('Giới hạn nội dung TAKI');
    expect(danSkill(ds, 'dangbai')).toContain('Gói đăng bài gọn');
    expect(danSkill(ds.map(s => ({ ...s, bat: false })), 'bienkich')).toBe('');
  });
});
describe('Ý tưởng các xưởng', () => {
  it('bỏ đề trùng trong cùng kênh, không phân biệt dấu', () => {
    let n = 0; const id = () => `id${(n++).toString().padStart(6, '0')}`;
    const a = themYTuong([], 'k1', ['Vì sao quán đông mà lỗ', 'vi sao quan dong ma lo', 'Ba con số mỗi tối'], 'tay', id);
    expect(a.them).toBe(2);
    expect(themYTuong(a.so, 'k2', ['Vì sao quán đông mà lỗ'], 'agent', id).them).toBe(1);
    expect(loiNhacDeXuat('K', 'mo', ['a'], ['Ba con số mỗi tối'])).toContain('Ba con số mỗi tối');
  });
});
