import { describe, expect, it } from 'vitest';
import { soDang, doDaDang } from '../lib/cham-phim';
import { moDauDong } from '../lib/engine/dien';
import { VaiTrongCanh } from '../lib/schema';

const canh = (cam: string, nv: { id: string; x: number; mat: string; tay: string; dt?: string }[], loi: [string, string, string][]) => ({ cam, nv, loi, dai: 4 });
describe('động tác nhân vật và cảnh mở đầu', () => {
  it('mã tư thế tay và động tác mới hợp lệ trong tệp phim', () => {
    for (const tay of ['om', 'xoe', 'chong', 'dem', 'nguc']) expect(VaiTrongCanh.safeParse({ id: 'mai', x: 0.5, tay }).success).toBe(true);
    for (const dt of ['giat', 'nhun']) expect(VaiTrongCanh.safeParse({ id: 'mai', x: 0.5, dt }).success).toBe(true);
  });
  it('cảnh 1 câu sốc: người nói giật mình, máy quay đứng yên được đổi; động tác Đạo diễn chọn riêng thì giữ', () => {
    const p = { canh: [canh('Đứng yên', [{ id: 'mai', x: 0.5, mat: 'vui', tay: 'buong' }, { id: 'linh', x: 0.7, mat: 'vui', tay: 'buong' }], [['mai', 'sốc', 'Tiền về thiếu 6 triệu?']]), canh('Đứng yên', [], [])] };
    const r = moDauDong(p);
    expect(r.canh[0].nv[0].dt).toBe('giat'); expect(r.canh[0].nv[0].mat).toBe('ngac'); expect(r.canh[0].nv[1].dt).toBeUndefined(); expect(r.canh[0].cam).toBe('Zoom nhanh vào mặt'); expect(r.canh[1].cam).toBe('Đứng yên');
    const giu = moDauDong({ canh: [canh('Lia ngang trái', [{ id: 'mai', x: 0.5, mat: 'vui', tay: 'buong', dt: 'ngoi' }], [['mai', 'sốc', 'Sao thế!']])] });
    expect(giu.canh[0].nv[0].dt).toBe('ngoi'); expect(giu.canh[0].cam).toBe('Lia ngang trái');
  });
  it('máy đo đếm cả dáng tự diễn theo lời, không chỉ động tác ghi trong tệp', () => {
    const loi: [string, string, string][] = [['mai', '', 'Chị Mai mở quán.'], ['mai', 'lo lắng', 'Sao lại thế này.'], ['mai', '', 'Lãi *40 triệu*.'], ['mai', 'suy nghĩ', 'Vì sao vậy?']];
    const p = { canh: [canh('Đứng yên', [{ id: 'mai', x: 0.5, mat: 'vui', tay: 'buong' }], loi)] } as never;
    expect(soDang(p)).toBeGreaterThanOrEqual(3);
    expect(soDang({ ...(p as object), dienTuDong: false } as never)).toBe(0);
    expect(doDaDang(p).ghi.join(' ')).not.toContain('chỉ có 0 dáng');
  });
});
describe('máy quay cảnh mở đầu', () => {
  it('người nói đứng sát mép thì không zoom vào mặt', () => {
    const r = moDauDong({ canh: [{ cam: 'Zoom nhanh vào mặt', nv: [{ id: 'mai', x: 0.19, mat: 'vui', tay: 'chi' }], loi: [['mai', 'sốc', 'Thiếu 6 triệu?']] }] });
    expect(r.canh[0].cam).toBe('Rung nhẹ');
  });
});
describe('cảnh mở đầu bằng vật mang mâu thuẫn', () => {
  it('mẫu Tin nhắn trên điện thoại dựng ra khung tin nhắn có chữ; cảnh 1 có tin nhắn hay con số thì rung khung', async () => {
    const { dungCanh, MAU_CANH } = await import('../lib/mau-canh');
    expect(MAU_CANH['Tin nhắn trên điện thoại'].hinh).toBe('chat');
    const c = dungCanh({ dienVien: [{ id: 'mai', ten: 'Chị Mai' }] as never, cachKe: 'kinhdoanh' } as never, { mau: 'Tin nhắn trên điện thoại', ten: 'Mở', tdHinh: 'Chú Tâm', muc: [{ t: 'Thôi, chú không mua nữa' }, { t: 'Cháu xin lỗi chú', v: 'xem' }], loi: [['mai', 'sững sờ', 'Khách quen nhất lại bỏ đi.']] }, 0, 'shop');
    expect(c.hinh?.k).toBe('chat'); expect(c.hinh?.muc[0].t).toBe('Thôi, chú không mua nữa');
    const r = moDauDong({ canh: [{ ...c, cam: 'Đẩy vào chậm' }] as never });
    expect((r.canh[0] as { cam: string }).cam).toBe('Rung khung');
  });
  it('cảnh 1 có vật và người: không tách nhịp, tin nhắn chỉ giữ tin người kia gửi tới', () => {
    const c = { nv: [{ id: 'mai', x: 0.5, tay: 'buong' }], loi: [['mai', 'sốc', 'Chú Tâm bỏ đi rồi?']], cam: 'Đẩy vào chậm',
      hinh: { k: 'chat', td: 'Chú Tâm', muc: [{ t: 'Thôi, chú không mua nữa' }, { t: 'Cháu xin lỗi chú', v: 'toi' }, { t: 'Chú ơi?', v: 'xem' }] } };
    const r = moDauDong({ canh: [c] as never }).canh[0] as unknown as { tach?: number; hinh: { muc: { t: string }[] } };
    expect(r.tach).toBeUndefined(); expect((moDauDong({ canh: [{ ...c, tach: 1.3 }] as never }).canh[0] as unknown as { tach?: number }).tach).toBeUndefined(); expect(r.hinh.muc.map(m => m.t)).toEqual(['Thôi, chú không mua nữa']);
    const khongNguoi = moDauDong({ canh: [{ ...c, nv: [] }] as never }).canh[0] as unknown as { tach?: number };
    expect(khongNguoi.tach).toBeUndefined();
    const to = moDauDong({ canh: [{ ...c, nv: [{ ...c.nv[0], x: 0.19 }] }] as never }).canh[0] as unknown as { to?: number; nv: { x: number }[] };
    expect(to.to).toBe(1.35); expect(to.nv[0].x).toBe(0.5); // một người cạnh vật: to giữa khung
  });
});
