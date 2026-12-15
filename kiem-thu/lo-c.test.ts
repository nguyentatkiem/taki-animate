import { describe, expect, it } from 'vitest';
import { bcMoi, gopBoiCanh, kiemNen, maBoiCanh } from '../lib/kho-ve';
import { KHO } from '../lib/kho';

const NEN = '<rect class="ko" x="0" y="0" width="320" height="180" style="fill:var(--t1)"/><path d="M-5 120q60-60 120-10v30H-5Z" style="fill:var(--n2)"/><rect x="-5" y="135" width="330" height="50" style="fill:var(--dat)"/>'
  + '<rect x="10" y="60" width="40" height="70" style="fill:var(--go)"/><rect x="270" y="50" width="40" height="80" style="fill:var(--go)"/><circle class="ko" cx="280" cy="30" r="12" style="fill:var(--sang)"/><path d="M0 150h320" fill="none"/>';
describe('bối cảnh AI vẽ', () => {
  it('nhận nền đúng luật, kể cả đường tương đối có số âm', () => { expect(kiemNen(NEN)).toEqual([]); });
  it('bắt nền thiếu đất, màu cứng, sơ sài, toạ độ dọc ngoài khung', () => {
    const l = kiemNen('<rect x="0" y="0" width="320" height="180" style="fill:var(--t1)"/><rect x="0" y="250" width="10" height="10" fill="#ff0000"/>');
    expect(l.join(' ')).toMatch(/var\(--dat\)/); expect(l.join(' ')).toMatch(/mã màu cứng/); expect(l.join(' ')).toMatch(/sơ sài/); expect(l.join(' ')).toMatch(/ngoài khung 180/);
    expect(kiemNen(NEN + '<text>x</text>').join(' ')).toMatch(/text/);
  });
  it('gộp vào kho chung với mã ai-, bỏ nền lỗi', () => {
    const ma = maBoiCanh('Bến sông'); expect(ma).toBe('ai-ben-song');
    gopBoiCanh({ [ma]: { ten: 'Bến sông', ve: NEN, diem: 8, tu: 'ai', tao: 1, moTa: '', loi: [] }, 'ai-hong': { ten: 'Hỏng', ve: '<rect/>', diem: 8, tu: 'ai', tao: 1, moTa: '', loi: [] } });
    expect(KHO.boiCanh[ma]?.ten).toBe('Bến sông'); expect(KHO.boiCanh['ai-hong']).toBeUndefined();
    delete (KHO.boiCanh as Record<string, unknown>)[ma];
  });
  it('tách tên bối cảnh mới biên kịch đặt', () => { expect(bcMoi('moi:Ruộng lúa')).toBe('Ruộng lúa'); expect(bcMoi('shop')).toBeNull(); });
});
