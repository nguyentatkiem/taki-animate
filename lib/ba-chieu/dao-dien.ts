// Đạo diễn máy quay: chia cảnh thành nhiều cú máy ngắn theo lời. Không cần three.js nên máy chủ và kiểm thử dùng được.
// Nhịp lấy từ số đo hai kênh mẫu ngày 31/12/2026: trung vị một cú máy 1,2 đến 1,7 giây ở phim dọc, 1,5 đến 2 giây ở phim ngang.
import type { TCanh, TPhim } from '../schema';
import { LANG, matCu } from './sac-thai';
export interface Cu { bd: number; kt: number; co: string; v?: string; mat?: string; tay?: string; dt?: string; vat?: string; hu?: string; so: number; /** vào cú này bằng máy trôi liền từ cú trước thay vì cắt: luot là tiến lùi quanh cùng một người, lia là quét sang người kia */ noi?: 'luot' | 'lia'; tg?: number }
export const NHIP: Record<string, number> = { doithuong: 1.45, dautron: 1.75 };
/** Câu dẫn (lời kể) thì nhân vật không mấp máy môi. */
export const laDan = (camXuc: string) => /^d(ẫ|a)n/i.test(camXuc.trim());
const MOT = ['trung', 'can', 'toan', 'nghieng', 'thap', 'can', 'tay', 'trung', 'cao', 'can', 'lung', 'sieu'], HAI = ['hai', 'can', 'quavai', 'trung', 'can', 'nghieng', 'hai', 'sieu', 'quavai', 'thap'];
/** Mốc lời trong cảnh (giây) để cú máy đổi đúng lúc một từ bắt đầu, không cắt giữa từ. */
function mocTu(c: TCanh): number[] { return (c.tieng ?? []).flatMap(t => [t.bd, ...(t.tu ?? []).map(x => t.bd + x)]).filter(x => x > 0.3).sort((a, b) => a - b); }
const nhoCu = new WeakMap<TCanh, { k: string; ds: Cu[]; may: Cu[] }>();
/** Nhịp diễn: nét mặt, tay, động tác, đồ vật đổi lúc nào. Một cú máy có thể ôm vài nhịp diễn. */
export const chiaCu = (p: Pick<TPhim, 'canh' | 'baChieu'>, c: TCanh, i: number): Cu[] => chia(p, c, i).ds;
/** Cú máy: máy thật sự đổi góc lúc nào. */
export const chiaMay = (p: Pick<TPhim, 'canh' | 'baChieu'>, c: TCanh, i: number): Cu[] => chia(p, c, i).may;
function chia(p: Pick<TPhim, 'canh' | 'baChieu'>, c: TCanh, i: number): { ds: Cu[]; may: Cu[] } {
  const khoa = `${i}:${p.baChieu}`, cu = nhoCu.get(c); if (cu?.k === khoa) return cu;
  const nhip = NHIP[p.baChieu ?? 'doithuong'], tu = mocTu(c), bat = (t: number) => { const g = tu.filter(x => Math.abs(x - t) < 0.4).sort((a, b) => Math.abs(a - t) - Math.abs(b - t))[0]; return g ?? t; };
  const nguoi = c.nv.map(n => n.id), noiLuc = (t: number) => { let k = 0; (c.tieng?.length === c.loi.length ? c.tieng! : c.loi.map((_, j) => ({ bd: (c.dai * j) / Math.max(1, c.loi.length) }))).forEach((x, j) => { if (t + 0.05 >= x.bd) k = j; }); const l = c.loi[k]; return l && !laDan(l[1]) && nguoi.includes(l[0]) ? l[0] : undefined; };
  const dsCo = nguoi.length > 1 ? HAI : MOT, truoc = p.canh[i - 1], noiMoi = !truoc || (truoc.bc3 ?? truoc.bc) !== (c.bc3 ?? c.bc), lech = (i * 5) % dsCo.length;
  const ds: Omit<Cu, 'kt' | 'so'>[] = [], cho = (t: number, j: number): Omit<Cu, 'kt' | 'so'> => { const noi = noiLuc(t); let co = !nguoi.length ? 'toan' : j === 0 && noiMoi ? (nguoi.length > 1 ? 'hai' : 'toan') : dsCo[(j + lech) % dsCo.length]; if (noi && !['can', 'trung', 'quavai', 'hai', 'nghieng', 'thap'].includes(co)) co = 'can'; return { bd: t, co, v: noi ?? nguoi[j % Math.max(1, nguoi.length)] }; };
  if (c.quay?.length) {
    const q = [...c.quay].sort((a, b) => a.k - b.k); q.forEach((x, j) => { const bd = j ? bat(x.k * c.dai) : 0, kt = j + 1 < q.length ? q[j + 1].k * c.dai : c.dai, noi = noiLuc((bd + kt) / 2); const v = x.v ?? noi ?? nguoi[0]; ds.push({ ...x, bd, v });
      // Cú máy AI đặt quá dài thì chẻ thêm góc cùng người, giữ nguyên diễn xuất.
      // Lúc buồn, lúc khóc thì giữ máy lâu gấp rưỡi cho người xem kịp thấm.
      const them = Math.floor((kt - bd) / (nhip * (LANG.has(matCu(c, { bd, kt, mat: x.mat, v }) ?? '') ? 3.9 : 2.4))); for (let m = 1; m <= them; m++) { const t = bat(bd + ((kt - bd) * m) / (them + 1)), co = x.co === 'can' ? (m % 2 ? 'trung' : 'nghieng') : x.co === 'vat' || x.co === 'manhinh' ? (nguoi.length ? 'can' : x.co) : (m % 2 ? 'can' : 'thap'); if (nguoi.length || co === x.co) ds.push({ bd: t, co, v, mat: x.mat, tay: x.tay, dt: x.dt }); } });
  } else { const n = Math.max(1, Math.round(c.dai / nhip)); for (let j = 0; j < n; j++) ds.push(cho(j ? bat((c.dai * j) / n) : 0, j)); }
  moCanh(ds, c, i, noiMoi); ds.sort((a, b) => a.bd - b.bd); const sach = ds.filter((x, j) => j === 0 || x.bd - ds[j - 1].bd > 0.35);
  // Hai cú liền nhau không được trùng cả cỡ lẫn người: trùng thì nhìn như giật hình.
  for (let j = 1; j < sach.length; j++) if (sach[j].co === sach[j - 1].co && sach[j].v === sach[j - 1].v && !['vat', 'manhinh'].includes(sach[j].co)) sach[j] = { ...sach[j], co: sach[j].co === 'can' ? 'trung' : 'can' };
  // Đổi người nói: lúc thì hình sang trước tiếng, lúc thì tiếng sang trước hình, để đối thoại không giật từng khúc theo nhịp cắt.
  if (c.tieng?.length === c.loi.length) c.tieng!.forEach((t, j) => { if (!j || laDan(c.loi[j][1]) || c.loi[j - 1][0] === c.loi[j][0]) return; const k = sach.findIndex(x => Math.abs(x.bd - t.bd) < 0.03); if (k < 1) return; const lech = (i + j) % 3 === 1 ? 0.2 : -0.14, moi = t.bd + lech; if (moi > sach[k - 1].bd + 0.4 && moi < (sach[k + 1]?.bd ?? c.dai) - 0.4) sach[k] = { ...sach[k], bd: Math.round(moi * 1000) / 1000 }; });
  const nho = { k: khoa, ...giuMay(sach.map((x, j) => ({ ...x, kt: sach[j + 1]?.bd ?? c.dai, so: i * 7 + j })), c, i) }; nhoCu.set(c, nho); return nho;
}
/** Giữ khung chừng này giây rồi mới cho cắt, và không giữ quá mức trần. Lúc buồn giữ lâu hơn. */
const GIU = 2.2, TRAN = 3.8, GIU_LANG = 3, TRAN_LANG = 5.7;
/** Ba giây đầu phim là câu móc nên vẫn cắt nhanh. */
const MOC = 3;
const CHI_TIET = new Set(['vat', 'manhinh', 'sieu', 'tay', 'chan']), GIAT = new Set(['xchop', 'xset', 'xthan', 'xrung']), CHAM_NHAU = new Set(['vovai', 'battay', 'dua']);
/** Cú cận lúc lòng nặng là chỗ đắt nhất của phim: không gộp vào khung hai người. */
const NANG = new Set(['buon', 'khoc', 'so', 'soc']), canNang = (x: Cu, m?: string) => ['can', 'nghieng', 'trung', 'thap'].includes(x.co) && (NANG.has(m ?? '') || ['run', 'ru'].includes(x.dt ?? ''));
/**
 * Giãn nhịp máy. Kịch bản đổi nét mặt hay đổi tay là ghi một cú mới, trước đây máy cắt theo từng cái nên phim 70 giây có hơn 50 nhát cắt.
 * Giờ người vẫn diễn đúng lời, còn máy đứng yên qua vài nhịp diễn. Vẫn cắt ngay khi có đồ vật cận, màn hình, tin sốc, hoặc người cần xem nằm ngoài khung.
 */
function giuMay(ds: Cu[], c: TCanh, i: number): { ds: Cu[]; may: Cu[] } {
  const may: Cu[] = [], cua: number[] = [], haiNguoi = c.nv.length > 1;
  for (const x of ds) {
    const a = may.at(-1), mat = matCu(c, x), lang = LANG.has(mat ?? ''), dai = a ? a.kt - a.bd : 0; let giu = false;
    if (a && !(i === 0 && x.bd < MOC) && a.co !== 'noi' && !CHI_TIET.has(a.co) && !CHI_TIET.has(x.co) && !GIAT.has(x.hu ?? '') && x.mat !== 'soc' && !(CHAM_NHAU.has(x.dt ?? '') && c.nv.length > 2) && dai < (lang ? GIU_LANG : GIU) && x.kt - a.bd <= (lang ? TRAN_LANG : TRAN)) {
      if (a.v === x.v) giu = !(DI_LAI.has(x.dt ?? '') && ['can', 'nghieng'].includes(a.co));
      else if (canNang(x, mat) || canNang(a, a.mat)) giu = false;
      else if (a.co === 'hai' || (a.co === 'toan' && haiNguoi)) giu = true;
      // Hai người đáp nhau câu ngắn: lấy chung một khung hai người thay vì cắt qua cắt lại. Không làm hai lần liền.
      else if (haiNguoi && may.at(-2)?.co !== 'hai' && !may.at(-2)?.co.startsWith('toan')) { a.co = 'hai'; giu = true; }
    }
    if (giu) a!.kt = x.kt; else may.push({ ...x }); cua.push(may.length - 1);
  }
  // Gộp xong có thể sinh hai khung liền nhau trùng cả cỡ lẫn người.
  for (let j = 1; j < may.length; j++) if (may[j].co === may[j - 1].co && (may[j].v === may[j - 1].v || may[j].co === 'hai') && !['vat', 'manhinh'].includes(may[j].co)) may[j].co = may[j].co === 'can' ? 'trung' : 'can';
  return { ds: ds.map((x, j) => ({ ...x, co: may[cua[j]].co })), may: noiMay(may, c) };
}
/** Sang nơi mới mà kịch bản nhảy thẳng vào cận thì người xem không biết đang ở đâu: chèn chưa tới một giây thấy trọn nơi chốn. Cảnh đầu phim giữ nguyên câu móc của kịch bản. */
function moCanh(ds: Omit<Cu, 'kt' | 'so'>[], c: TCanh, i: number, noiMoi: boolean): void {
  const a = ds[0]; if (!i || !noiMoi || !a || !c.nv.length || ['vat', 'manhinh', 'sieu'].includes(a.co) || a.hu) return;
  const het = ds.slice(1).reduce((m, x) => Math.min(m, x.bd), c.dai); if (['toan', 'hai', 'noi'].includes(a.co)) { if (a.co !== 'noi' && het >= 1.1 && !a.dt) a.co = 'noi'; return; }
  if (het >= 1.55) { ds.push({ ...a, bd: 0.85 }); ds[0] = { bd: 0, co: 'noi', v: a.v }; }
}
const LUOT = new Set(['noi', 'toan', 'hai', 'trung', 'can', 'nghieng', 'thap', 'cao', 'sieu']), DI_LAI = new Set(['di', 'chay', 'vao', 'ra', 'nga', 'quaylung']);
/** Chỗ nào nối máy thay vì cắt. Cùng một người thì máy trôi tới cỡ mới; hai người đối đáp thì thỉnh thoảng lia sang. Không nối quá hai lần liền kẻo phim lờ đờ. */
function noiMay(ds: Cu[], c: TCanh): Cu[] {
  let lien = 0; const di = new Set(c.nv.filter(n => DI_LAI.has(n.dt3 ?? n.dt ?? '')).map(n => n.id));
  return ds.map((x, j) => {
    const a = ds[j - 1], dai = x.kt - x.bd; if (!a || !x.v || !a.v || lien >= 2 || dai < 0.75 || a.kt - a.bd < 0.5 || ['xchop', 'xset', 'xthan', 'xrung'].includes(x.hu ?? '') || !LUOT.has(a.co) || !LUOT.has(x.co) || DI_LAI.has(x.dt ?? '') || DI_LAI.has(a.dt ?? '') || di.has(x.v) || di.has(a.v)) { lien = 0; return x; }
    if (a.v === x.v || a.co === 'hai') { lien++; return { ...x, noi: 'luot' as const, tg: Math.round(Math.min(0.85, Math.max(0.45, dai * 0.5)) * 100) / 100 }; }
    if (['can', 'trung'].includes(a.co) && ['can', 'trung'].includes(x.co) && x.so % 2 === 0) { lien++; return { ...x, noi: 'lia' as const, tg: 0.34 }; }
    lien = 0; return x;
  });
}
export const soCu = (p: TPhim) => p.canh.reduce((a, c, i) => a + chiaMay(p, c, i).length, 0);
