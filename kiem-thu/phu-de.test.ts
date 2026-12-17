import { describe, expect, it } from 'vitest';
import { chiaDongPhuDe } from '../lib/engine/khung';

const rongCua = (s: string) => s.length * 10; // mỗi ký tự 10 điểm ảnh
const chia = (cau: string, rong: number) => { const tu = cau.split(' '); return chiaDongPhuDe(tu, rongCua, rong).map(d => d.map(i => tu[i]).join(' ')); };

describe('Ngắt dòng phụ đề', () => {
  it('không để dòng cuối trơ "à?" như lỗi giám khảo bắt ở tập 3', () => {
    const d = chia('Chú nhắn mãi không ai trả lời, khách mới quan trọng hơn à?', 260);
    expect(d.at(-1)!.split(' ').length).toBeGreaterThan(1);
    expect(d.every(x => rongCua(x) <= 260)).toBe(true);
  });
  it('dòng dài gần bằng nhau, không dòng nào vượt khổ', () => {
    const d = chia('Dạ chị, đơn dồn quá, em gói nhầm hàng của chú Tâm ạ.', 300);
    expect(d).toHaveLength(2); const r = d.map(rongCua); expect(Math.max(...r) - Math.min(...r)).toBeLessThan(120);
  });
  it('câu ngắn giữ một dòng, từ quá dài vẫn được đặt', () => {
    expect(chia('Gõ 1 nhé', 300)).toEqual(['Gõ 1 nhé']);
    expect(chia('abcdefghijklmnopqrstuvwxyz ok', 100).length).toBeGreaterThan(0);
  });
});
