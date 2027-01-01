import { describe, expect, it } from 'vitest';
import { chiaCu, chiaMay } from '../lib/ba-chieu/dao-dien';
import { changTai, machDien } from '../lib/ba-chieu/mach-dien';
import { SO, tuThe, tronMem, type YeuCau } from '../lib/ba-chieu/nguoi';
import { choNhan, datChuyen, khuonMieng, miengTai, nghiGiua, tocCau, xepThoai } from '../lib/ba-chieu/thoai';
import { danDung, datQuay, docKichBan, dungPhim3D } from '../lib/phim-3d';
import { kiemPhim, type TCanh } from '../lib/schema';
import { khoaCua } from '../lib/tieng';

const KB = `TÊN: Cái ví\nCAPTION: x #a\nVAI lan | Chị Lan | nữ, 38, chủ tiệm tóc\nVAI hung | Anh Hùng | nam, 42, bán phở
CẢNH tiemtoc ngay | lan; hung
lan (vui): Anh ngồi đây em gội đầu cho.
hung (ngượng, lùi lại): Hôm nay anh quên mang ví rồi.
lan (tức, tiến lại): Lại quên à?
hung (vội, đưa cho): Đây, anh để lại điện thoại nhé.
CẢNH viahe ngay | lan ngac buong ngoi; hung
hung (buồn): Chị ơi, quán này sắp đóng cửa...
lan (sốc): Sao lại đóng?
CẢNH viahe dem | lan; hung
hung (vui, bắt tay): Cảm ơn chị nhé.`;
const kb = docKichBan(danDung(KB, 'doithuong'), 'doithuong');
const coTieng = (c: TCanh): TCanh => ({ ...c, tieng: c.loi.map((l, j) => ({ k: '0123456789abcdef', bd: j * 2, dai: 1.5, bien: '259525953295259529532952595295', tu: l[2].split(' ').map((_, i) => i * 0.2) })) });

describe('mạch diễn', () => {
  it('kịch bản có việc đang làm trong ngoặc đọc sạch, dựng ra phim hợp lệ', () => {
    expect(kb.loi).toEqual([]); const p = kiemPhim(dungPhim3D(kb, 'doithuong')); expect(p.ok).toBe(true);
    const dt = kb.cue.flat().map(x => x.cu.dt); for (const k of ['lui', 'toi', 'dua', 'battay']) expect(dt).toContain(k);
  });
  it('giữ chỗ đứng sau khi bước, không nhảy về chỗ cũ', () => {
    const c = datQuay(coTieng(kb.canh[0]), kb.cue[0], true), ds = chiaCu({ canh: [c], baChieu: 'doithuong' }, c, 0), m = machDien(c, ds, 1, 1.2), lui = m.findIndex(x => x.dt === 'lui');
    expect(lui).toBeGreaterThan(0); expect(m[lui].dx).toBeLessThan(0); for (let k = 1; k < m.length; k++) expect(m[k].t).toBeGreaterThanOrEqual(m[k - 1].t); expect(changTai(m, m[lui].t + 0.1)).toBeGreaterThanOrEqual(lui);
  });
  it('bắt tay thì cả hai cùng đưa tay', () => {
    const c = datQuay(coTieng(kb.canh[2]), kb.cue[2], true), ds = chiaCu({ canh: [c], baChieu: 'doithuong' }, c, 0);
    for (const j of [0, 1]) expect(machDien(c, ds, j, 1.2).some(x => x.dt === 'battay')).toBe(true);
  });
  it('đang ngồi diễn tay thì hông vẫn trên ghế', () => {
    const y = (dt: string): YeuCau => ({ dt, tay: 'xoe', t: 0.6, hat: 1, noi: true, mo: 0.5, cao: 1, ngoi: true }), a = tuThe(y('ngoi'), SO.doithuong); for (const dt of ['noi', 'giat', 'run', 'gat', 'cuoirung']) { const b = tuThe(y(dt), SO.doithuong); expect(Math.abs(b.hong[1] - a.hong[1])).toBeLessThan(0.03); expect(b.chan).toEqual(a.chan); }
  });
  it('trộn mềm đi từ dáng cũ tới dáng mới, đầu đi trước tay', () => {
    const y = (dt: string, tay: string): YeuCau => ({ dt, tay, t: 1, hat: 1, noi: false, mo: 0, cao: 1 }), a = tuThe(y('tho', 'buong'), SO.doithuong), b = tuThe(y('camdt', 'buong'), SO.doithuong), f = (x: number) => x;
    expect(tronMem(a, b, 0, f).tay[1].diem[1]).toBeCloseTo(a.tay[1].diem[1], 5); expect(tronMem(a, b, 1, f).tay[1].diem[1]).toBeCloseTo(b.tay[1].diem[1], 2);
    const g = tronMem(a, b, 0.4, f), phan = (x: number, p: number, q: number) => (x - p) / (q - p); expect(phan(g.dau[0], a.dau[0], b.dau[0])).toBeGreaterThan(phan(g.tay[1].diem[1], a.tay[1].diem[1], b.tay[1].diem[1]));
  });
});
describe('máy quay nối', () => {
  it('có cú nối liền, không quá hai lần liên tiếp, không nối vào cận đồ vật', () => {
    let noi = 0; kb.canh.forEach((c0, i) => { const c = datQuay(coTieng(c0), kb.cue[i], true); let lien = 0; for (const x of chiaMay({ canh: kb.canh, baChieu: 'doithuong' }, c, i)) { lien = x.noi ? lien + 1 : 0; if (x.noi) { noi++; expect(x.tg!).toBeLessThan(x.kt - x.bd); expect(['vat', 'manhinh', 'quavai']).not.toContain(x.co); } expect(lien).toBeLessThanOrEqual(2); } }); expect(noi).toBeGreaterThan(0);
  });
  it('chọn chuyển cảnh theo truyện', () => { const d = datChuyen(kb.canh); expect(d[1].chuyen).toBe('Lia nhanh'); expect(d[2].chuyen).toBe('Tối dần'); });
});
describe('nhịp thoại', () => {
  it('đáp nhanh khi gắt, ngập ngừng khi buồn, lặng sau câu bỏ lửng', () => {
    const a: [string, string, string] = ['a', 'nói', 'Anh quên rồi.'], g = nghiGiua(a, ['b', 'tức', 'Lại quên?']), t = nghiGiua(a, ['b', 'nói', 'Để mai tính.']), b = nghiGiua(a, ['b', 'buồn', 'Để mai tính.']); expect(g).toBeLessThan(t); expect(t).toBeLessThan(b); expect(nghiGiua(['a', 'nói', 'Anh...'], ['b', 'nói', 'Để mai tính.'])).toBeGreaterThan(t);
  });
  it('xếp giờ: câu sau không đè câu trước, cảnh đủ dài, khoảng nghỉ không đều nhau', () => {
    const ds = xepThoai(datChuyen(kb.canh).map(coTieng)), nghi = new Set<number>(); for (const c of ds) { c.tieng!.forEach((t, j) => { if (j) { const n = t.bd - c.tieng![j - 1].bd - 1.5; expect(n).toBeGreaterThan(0); nghi.add(Math.round(n * 100)); } }); expect(c.dai).toBeGreaterThan(c.tieng!.at(-1)!.bd + 1.5); } expect(nghi.size).toBeGreaterThan(2);
  });
  it('tốc độ theo cảm xúc đổi khóa tiếng chỉ khi phim bật', () => {
    expect(tocCau(['a', 'vội', 'x'])).toBeGreaterThan(tocCau(['a', 'buồn', 'x'])); const r = kiemPhim(dungPhim3D(kb, 'doithuong')); if (!r.ok) throw new Error(); const p = r.phim, cu = { ...p, docCam: undefined }, c = p.canh[0]; expect(khoaCua(p, c, 2)).not.toBe(khoaCua(cu, c, 2));
  });
  it('khuôn miệng tiếng Việt', () => {
    expect(khuonMieng('tôi').rong).toBeLessThan(0.7); expect(khuonMieng('đi').rong).toBeGreaterThan(1); expect(khuonMieng('mẹ').dau).toBe(true); expect(khuonMieng('phở').dau).toBe(false); expect(khuonMieng('cơm').cuoi).toBe(true); expect(khuonMieng('hoa').rong).toBe(1); expect(khuonMieng('quên').rong).toBeGreaterThan(1);
    const t = { dai: 1, bien: '99999999999999999999', tu: [0, 0.5] }; expect(miengTai(t, 'mẹ đi', 0.02).kin).toBe(true); expect(miengTai(t, 'mẹ đi', 0.3).mo).toBeGreaterThan(0.5); expect(choNhan({ dai: 1, bien: '11111111119999911111', tu: [0, 0.5] }, 'còn hai')).toEqual([0.5]);
  });
});
