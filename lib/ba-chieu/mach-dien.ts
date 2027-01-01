// Mạch diễn: nối các động tác rời của từng cú máy thành một dòng liên tục cho mỗi vai, kể cả lúc máy đang quay người khác.
// Hàm thuần theo giây nên tua tới đâu cũng ra đúng hình. Không cần three.js.
import type { TCanh } from '../schema';
import type { Cu } from './dao-dien';
/** Một chặng diễn của một vai. dx: đã bước về phía người kia bao nhiêu mét (âm là lùi). huong: 0 đứng như cũ, 1 quay hẳn về người kia, -1 quay lưng. */
export interface Chang { t: number; tg: number; dt: string; tay: string; mat?: string; rieng: boolean; dx: number; huong: number; ngoai?: 'vao' | 'ra' }
const NGOI_KHONG = new Set(['di', 'chay', 'nhay', 'nga', 'quy', 'nhac', 'tapta', 'vao', 'ra', 'toi', 'lui', 'vovai', 'battay', 'quay', 'quaylung', 'nhunnhay', 'ngabat', 'day', 'cui', 'dua']);
/** Động tác này có làm được khi đang ngồi không. */
export const ngoiDuoc = (dt: string) => !NGOI_KHONG.has(dt);
const GAP = new Set(['giat', 'chidap', 'dapban', 'ngabat', 'nga']), CHAM = new Set(['ru', 'ngoi', 'quy', 'quaylung', 'nguong']);
const DAP_LAI: Record<string, string> = { battay: 'battay', dua: 'nhan' };
/** Dòng diễn của vai thứ j trong cảnh. cach: khoảng cách tới người gần nhất, 0 là đứng một mình. */
export function machDien(c: TCanh, ds: Cu[], j: number, cach: number): Chang[] {
  const v = c.nv[j], goc = v.dt3 ?? v.dt ?? 'tho', ngoi = goc === 'ngoi' || goc === 'cuoi', di = goc === 'di' || goc === 'chay', vaoRa = (dt: string) => (dt === 'vao' || dt === 'ra' ? dt : undefined), gan = Math.max(0, cach - 0.76), toiDa = Math.max(0, cach - 0.8) * 0.5;
  const nen = vaoRa(goc) ? 'tho' : goc, ra: Chang[] = [{ t: vaoRa(goc) ? 0 : -9, tg: 0.01, dt: nen, tay: v.tay, rieng: false, dx: 0, huong: 0, ngoai: vaoRa(goc) }];
  ds.forEach((cu, k) => {
    const cuoi = ra.at(-1)!, minh = cu.v === v.id; let dt = minh ? cu.dt : undefined; const tay = minh ? cu.tay : undefined, mat = minh ? cu.mat : undefined;
    if (!minh && cu.dt && DAP_LAI[cu.dt] && c.nv.length > 1 && (c.nv.length === 2 || gan_(c, cu.v!) === v.id)) dt = DAP_LAI[cu.dt];
    if (!dt && !tay && !mat) { // máy quay người khác: giữ dáng thêm một nhịp rồi mới thả tay về
      const luc = Math.max(cu.bd, cuoi.t + (cuoi.tay === 'cao' || cuoi.tay === 'gio' ? 0.8 : 1.3)); if (cuoi.rieng && !['ra', 'quaylung'].includes(cuoi.ngoai ?? cuoi.dt) && !CHAM.has(cuoi.dt) && luc < cu.kt - 0.2) ra.push({ t: luc, tg: 0.6, dt: nen, tay: v.tay, rieng: false, dx: cuoi.dx, huong: Math.max(0, cuoi.huong) * 0.4 }); return; }
    if (cuoi.ngoai === 'ra' && dt !== 'vao') return;
    let dx = cuoi.dx, huong = cuoi.huong > 0 ? cuoi.huong * 0.5 : 0; const dongDt = dt ?? nen;
    if (!ngoi && !di && !DI_.has(dongDt)) {
      if (cach > 0) { if (dt === 'toi') dx = Math.min(gan, dx + 0.3); else if (dt === 'lui') dx = Math.max(-0.45, dx - 0.32); else if (dt === 'vovai' || dt === 'battay') dx = dt === 'vovai' ? gan + 0.12 : gan / 2; /* vỗ xong nói tiếp thì lùi lại nửa bước, không để hai mặt dính nhau trong cú cận */ else if (cuoi.dt === 'vovai' && !dt) dx = Math.min(dx, gan - 0.06); else if (dt === 'dua' || dt === 'nhan') dx = Math.max(dx, gan * 0.3); else if (mat === 'tuc') dx = Math.min(toiDa, Math.max(dx, 0) + 0.1); else if (mat === 'so' || mat === 'soc') dx = Math.max(-0.25, dx - 0.12); }
      else if (dt === 'toi') dx = Math.min(0.9, dx + 0.45); else if (dt === 'lui') dx = Math.max(-0.7, dx - 0.4);
      huong = dt === 'quaylung' ? -1 : ['vovai', 'battay', 'dua', 'nhan'].includes(dt ?? '') ? 0.7 : dt === 'toi' || mat === 'tuc' ? 0.5 : huong;
    }
    ra.push({ t: dt === 'vao' ? Math.max(cuoi.t, cu.bd - 0.35) : cu.bd, /* bước vào thì người đã đi sẵn lúc hình cắt tới */ tg: GAP.has(dongDt) ? 0.26 : CHAM.has(dongDt) || mat === 'buon' || mat === 'khoc' ? 0.7 : 0.44, dt: vaoRa(dongDt) ? nen : ngoi && !ngoiDuoc(dongDt) ? nen : dongDt, tay: tay ?? (minh && !dt ? cuoi.tay : v.tay), mat, rieng: true, dx, huong, ngoai: ngoi ? undefined : vaoRa(dongDt) });
  });
  return ra;
}
const DI_ = new Set(['di', 'chay']);
function gan_(c: TCanh, id: string) { const a = c.nv.find(n => n.id === id); return a ? c.nv.filter(n => n.id !== id).sort((x, y) => Math.abs(x.x - a.x) - Math.abs(y.x - a.x))[0]?.id : undefined; }
/** Chặng đang diễn tại giây t. Vào động tác sớm hơn chỗ cắt một chút để người đã động rồi hình mới đổi. */
export const changTai = (ds: Chang[], t: number) => { let k = 0; while (k + 1 < ds.length && t + 0.06 >= ds[k + 1].t) k++; return k; };
export const muotDi = (k: number) => { const x = Math.max(0, Math.min(1, k)); return x * x * (3 - 2 * x); };
/** Thời gian đi hết quãng đổi chỗ giữa hai chặng. */
export const tgBuoc = (a: Chang, b: Chang) => Math.max(0.4, Math.min(1.2, Math.abs(b.dx - a.dx) / 0.75));
/** Ai đang nói tại giây t và người nói trước đó, k là độ chuyển ánh mắt từ người cũ sang người mới. */
export function aiNoi(c: TCanh, t: number, laDan: (cx: string) => boolean): { nay: string; truoc: string; k: number; hoi: boolean; con: number } {
  const n = c.loi.length, bd = (j: number) => (c.tieng?.length === n ? c.tieng[j].bd : (c.dai * j) / n), kt = (j: number) => (c.tieng?.length === n ? c.tieng[j].bd + c.tieng[j].dai : (c.dai * (j + 1)) / n); let j = -1; for (let i = 0; i < n; i++) if (t + 0.12 >= bd(i)) j = i;
  const ai = (i: number) => (i < 0 || i >= n || laDan(c.loi[i][1]) ? '' : c.loi[i][0]); if (j < 0) return { nay: '', truoc: '', k: 1, hoi: false, con: 9 };
  return { nay: ai(j), truoc: ai(j - 1), k: muotDi((t + 0.12 - bd(j)) / 0.34), hoi: /\?["”]?$/.test(c.loi[j][2].trim()), con: kt(j) - t };
}

/** Hướng đầu ở một thời điểm, để tính tóc trễ sau đầu. */
export interface MauDau { y: number; p: number; x: number }
const NHIP_TOC = (() => { const w = 11, d = 0.34, wd = w * Math.sqrt(1 - d * d), q = Array.from({ length: 7 }, (_, i) => 0.035 + i * 0.065), h = q.map(t => Math.exp(-d * w * t) * Math.sin(wd * t)), s = h.reduce((a, b) => a + b, 0); return q.map((t, i) => [t, h[i] / s] as const); })();
/** Tóc là con lắc treo vào đầu: đầu quay thì tóc tới sau rồi lắc quá một chút. Chỉ nhìn về quá khứ nên tua tới đâu cũng ra đúng hình. */
export function treToc(luc: (truoc: number) => MauDau, nay: MauDau): MauDau {
  const r = { y: -nay.y, p: -nay.p, x: -nay.x }; for (const [t, h] of NHIP_TOC) { const m = luc(t); r.y += m.y * h; r.p += m.p * h; r.x += m.x * h; }
  return { y: r.y * 0.9, p: r.p, x: r.x * 0.5 };
}
export const TOC_DONG = new Set(['dai', 'xoandai', 'hime', 'song', 'bimmot', 'bim', 'ngang', 'bob', 'cup', 'reungoi', 'duoi', 'duoithap', 'ngan', 'lech', 'tem']);
