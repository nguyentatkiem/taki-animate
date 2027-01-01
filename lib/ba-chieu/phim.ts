// Dựng một khung phim 3D: chọn cú máy, đặt nhân vật, máy quay, ánh sáng, kẻ viền, rồi phủ chữ. Hàm thuần theo giây nên xem trước giống hệt bản xuất.
import * as T from 'three';
import type { TCanh, TDienVien, TPhim } from '../schema';
import { dongGio } from '../khoa-hoc';
import { coTieng, mocCau, tocCua } from '../tieng';
import { bc3Cua, layCanh, vomTroi } from './boi-canh';
import { chiaCu, laDan, type Cu } from './dao-dien';
import { bien, Bo, CON_VAT, coVat3, DUOI_SAN, HAI_TAY, taoVat } from './do-vat';
import { chepKhung, veHU, veTroi3, type DauM } from './hieu-ung';
import { muot, type V3 } from './luoi';
import { datMat, datThe, taoNguoi, tronThe, tuThe, type KieuBa, type Nguoi } from './nguoi';
import { datChatLieu, mayVe, veRa, type HauKy } from './vat-lieu';
import { boChat } from './chat-hinh';
import { veBienDong, veKhoaHoc } from './khoa-hoc';
/* eslint-disable @typescript-eslint/no-explicit-any */
type Ctx = CanvasRenderingContext2D;
export interface KhungCau { cau: number; tiLe: number; noi: boolean; mo?: number; tu?: number }
const kep = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), bam = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const khoNguoi = new Map<string, Nguoi>();
function layNguoi(d: TDienVien, kieu: KieuBa, them = ''): Nguoi {
  const { ten: _t, diem: _d, giong: _g, bang: _b, ...x } = d; void _t; void _d; void _g; void _b; const k = `${kieu}:${them}:${d.ten}:${JSON.stringify(x)}`; let n = khoNguoi.get(k);
  if (n) { khoNguoi.delete(k); khoNguoi.set(k, n); return n; }
  n = taoNguoi(d, kieu); khoNguoi.set(k, n); if (khoNguoi.size > 28) { const [k0, n0] = khoNguoi.entries().next().value as [string, Nguoi]; khoNguoi.delete(k0); n0.g.parent?.remove(n0.g); n0.tex.dispose(); }
  return n;
}
interface SanKhau { sc: any; nguoi: any; canh: any; nang: any; troi: any; sau: any; phu: any; vom: any; ma: string; chen: any }
let S: SanKhau | null = null; let mayQuay: any = null;
function san(): SanKhau {
  if (S) return S; const sc = new T.Scene(), nguoi = new T.Group(), troi = new T.HemisphereLight('#fff', '#999', 1.9), nang = new T.DirectionalLight('#fff', 2), phu = new T.Group(), sau = new T.DirectionalLight('#fff', 0); nang.castShadow = true; nang.shadow.mapSize.set(2048, 2048); nang.shadow.normalBias = 0.018; nang.shadow.bias = -0.0004; nang.shadow.radius = 3;
  sc.add(nguoi, troi, nang, nang.target, sau, sau.target, phu); mayQuay = new T.PerspectiveCamera(30, 1, 0.08, 130); S = { sc, nguoi, canh: null, nang, troi, sau, phu, vom: null, ma: '', chen: null }; return S;
}
const ANH: Record<string, { nang: string; k: number; troi: string; dat: string; kt: number; phu: V3; bt?: [string, string] }> = {
  ngay: { nang: '#fff1d8', k: 2.15, troi: '#fff4e2', dat: '#b794a6', kt: 1.85, phu: [1, 1, 1] }, sang: { nang: '#ffe9bd', k: 2.3, troi: '#fff1dc', dat: '#b79aa6', kt: 1.8, phu: [1.02, 1, 0.97] }, hoanghon: { nang: '#ffc27a', k: 2.4, troi: '#ffdcb8', dat: '#a07a9c', kt: 1.55, phu: [1.05, 0.96, 0.88], bt: ['#F58A5B', '#FFE0A3'] }, dem: { nang: '#d3deff', k: 1.5, troi: '#aebbea', dat: '#6c66a6', kt: 1.95, phu: [0.94, 0.97, 1.1], bt: ['#1B2A5C', '#4A5FA5'] }, demnha: { nang: '#ffd9a0', k: 2.0, troi: '#e6dcf0', dat: '#8a78a8', kt: 1.5, phu: [1.02, 0.97, 0.95] }, trongnha: { nang: '#ffedcf', k: 2.0, troi: '#fff2de', dat: '#b592a2', kt: 1.9, phu: [1, 1, 1] },
};
const HK: Record<KieuBa, HauKy> = { doithuong: { net: '#2a1512', day: 1.55, toiGoc: 0.06, soi: 0.62, hat: 0, phu: [1.02, 1.0, 0.97] }, dautron: { net: '#1c1420', day: 1.75, toiGoc: 0.36, soi: 0.3, hat: 0.05, phu: [1.0, 0.99, 1.02] } };
/** Độ xóa phông theo cỡ cảnh: càng gần càng xóa, toàn cảnh thì nét hết. */
const MO_CU: Record<string, number> = { sieu: 13, can: 9, tay: 11, chan: 9, quavai: 9, nghieng: 9, trung: 5, lung: 6, thap: 4, cao: 4, hai: 2.5 };
const SAN_BONG: Record<string, number> = { sankhau: 0.45, tieccuoi: 0.4, benhvien: 0.4, nganhang: 0.4, sieuthi: 0.35, livestream: 0.35, phongkham: 0.3, shop: 0.25, phonghop: 0.2, vanphong: 0.2, phongtap: 0.25, tiemtoc: 0.3 };
/** Màu đèn viền riêng của vài nơi. */
const SAU: Record<string, string> = { livestream: '#ff6fc0', sankhau: '#b07bff', tieccuoi: '#ffb35c', phongtap: '#ff8a5c', giacmo: '#c79bff', vutru: '#7fd0ff', tiemtoc: '#ff9ac4' };
interface Cho { n: Nguoi; id: string; x: number; z: number; ry: number; H: number; dau: any; nguc: any; tay: any; chan: any }
const DI = new Set(['di', 'chay']), HAITAY = new Set(['be', 'cam2']);
/** Nét mặt theo cảm xúc của câu đang nói, dùng khi cú máy không ghi nét mặt. */
export function matTheoLoi(cx: string): string | undefined { const s = cx.toLowerCase(); return /giận|tức|quát|gắt/.test(s) ? 'tuc' : /hốt|hoảng|sốc|choáng/.test(s) ? 'soc' : /ngạc|bất ngờ|sững/.test(s) ? 'ngac' : /buồn|nghẹn|thất vọng/.test(s) ? 'buon' : /khóc/.test(s) ? 'khoc' : /lo|ngại|áy náy|ngượng|xấu hổ/.test(s) ? 'lo' : /sợ|run/.test(s) ? 'so' : /cười to|phá lên|khoái/.test(s) ? 'haha' : /vui|hào hứng|mừng|tươi/.test(s) ? 'cuoi' : /nghi|dò|mỉa/.test(s) ? 'nghingo' : /mệt/.test(s) ? 'met' : /gồng|gắng/.test(s) ? 'chiu' : /nghiêm|dứt khoát|lạnh/.test(s) ? 'nghiem' : undefined; }

/** Người nghe không đứng trơ: nét mặt đáp lại cảm xúc của người đang nói. */
export const DAP: Record<string, string> = { tuc: 'lo', soc: 'ngac', ngac: 'ngac', so: 'lo', buon: 'lo', khoc: 'buon', haha: 'cuoi', cuoi: 'cuoi', lo: 'lo', nghingo: 'ngac', nghiem: 'nghiem' };
/** Vào động tác có lấy đà rồi quá tay một chút trước khi đứng yên. */
export const daDien = (q: number) => (q <= 0 ? 0 : q >= 1 ? 1 : q < 0.18 ? -0.07 * Math.sin((q / 0.18) * Math.PI) : 1 + 2.1 * Math.pow((q - 0.18) / 0.82 - 1, 3) + 1.1 * Math.pow((q - 0.18) / 0.82 - 1, 2));
let buiGan: any = null;
/** Bụi lá sát ống kính ở góc khung, bị xóa mờ, cho cảnh rộng có lớp gần, giữa, xa. */
function tienCanh(st: SanKhau, may: any, cu: Cu, mau: string[]) {
  if (!buiGan) { const b = new Bo(); for (let i = 0; i < 11; i++) { const a = i * 0.57, r = 0.05 + (i % 4) * 0.035; b.c(1, mau[i % mau.length], Math.cos(a) * r * 1.5, 0.05 + (i % 5) * 0.045, Math.sin(a) * r, [0.034, 0.095, 0.016]).rotation.z = Math.cos(a) * -0.9; } buiGan = b.g; buiGan.traverse((m: any) => { m.castShadow = false; }); }
  const ben = cu.so % 2 ? 1 : -1, d = 1.15, th = Math.tan((may.fov * Math.PI) / 360) * d, v = new T.Vector3(ben * th * may.aspect * 0.98, -th * 1.02, -d).applyMatrix4(may.matrixWorld); buiGan.position.copy(v); buiGan.quaternion.copy(may.quaternion); buiGan.scale.setScalar(th * 2.1); st.phu.add(buiGan);
}
function vatTay(n: Nguoi, ds: { id: string; cach: string }[]) {
  const k = JSON.stringify(ds); if ((n as any).vatK === k) return; (n as any).vatK = k; for (const o of n.cam) o.parent?.remove(o); n.cam = [];
  for (const { id, cach } of ds) { const o = taoVat(id); (o as any).cach = cach; (o as any).ma = id; o.traverse((m: any) => { m.castShadow = true; }); n.g.add(o); n.cam.push(o); }
}
function datVatTay(n: Nguoi) {
  const b = n.x.b, t = b[7], p = b[10], co = n.kieu === 'dautron' ? 0.95 : 1;
  for (const o of n.cam) { const c = (o as any).cach as string, h = coVat3((o as any).ma ?? ''); void h; o.scale.setScalar(co);
    if (c === 'giua' || c === 'don') { o.position.copy(t.position).add(p.position).multiplyScalar(0.5); if (c === 'don') { o.position.y -= 0.2 + 0.055; o.position.z += 0.04; o.rotation.set(0, 0, 0); } else { if (t.position.distanceTo(p.position) > 0.44) o.position.copy(p.position); o.position.y -= (o as any).ma === 'tien' ? 0.03 : 0.09; o.position.z += 0.045; } }
    else if (c === 'dt') { o.quaternion.copy(p.quaternion); o.position.copy(p.position).add(new T.Vector3(0, 0.0, 0.034).applyQuaternion(p.quaternion)); o.scale.setScalar(co * 1.12); }
    else { const x = c === 'trai' ? t : p, e = c === 'trai' ? -1 : 1, up = new T.Vector3(e, 0, 0).applyQuaternion(x.quaternion), ng = new T.Vector3(0, 1, 0).applyQuaternion(x.quaternion), z = new T.Vector3().crossVectors(up, ng).normalize(); o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(z.clone().negate(), up, ng)); if (c === 'ngang' || c === 'trai') o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(up, z, ng)); o.position.copy(x.position).addScaledVector(ng, 0.055).add(new T.Vector3(0, 0, 0.03).applyQuaternion(x.quaternion)); if (c === 'ngang' || c === 'trai') o.position.add(new T.Vector3(0, -0.05, 0).applyQuaternion(o.quaternion)); else o.position.addScaledVector(up, -0.07); }
  }
}
/** Đặt các vai của cảnh tại giây lt. */
function datVai(p: TPhim, c: TCanh, lt: number, cu: Cu, m: KhungCau, kieu: KieuBa, st: SanKhau): Cho[] {
  const nv = c.nv.length ? c.nv : [], N = nv.length, ra: Cho[] = [], l = c.loi[Math.min(m.cau, Math.max(0, c.loi.length - 1))], nguoiNoi = l && !laDan(l[1]) && m.noi ? l[0] : '';
  const xs = nv.map(v => (v.x - 0.5) * 2.6).map((x, i) => ({ x, i })).sort((a, b) => a.x - b.x), gian = kieu === 'dautron' ? 0.92 : 0.98; if (N === 2 && xs[1].x - xs[0].x < gian) { const g = (xs[0].x + xs[1].x) / 2; xs[0].x = g - gian / 2; xs[1].x = g + gian / 2; } if (N === 2 && xs[1].x - xs[0].x > 1.7) { const g = (xs[0].x + xs[1].x) / 2; xs[0].x = g - 0.8; xs[1].x = g + 0.8; } if (N === 3) xs.forEach((q, j) => { q.x = (j - 1) * 0.92; });
  nv.forEach((v, i) => {
    const d0 = p.dienVien.find(x => x.id === v.id); if (!d0) return; const n = layNguoi(v.ao ? { ...d0, ao: v.ao } : d0, kieu), j = xs.findIndex(q => q.i === i), hat = bam(v.id) % 17;
    const chinh = cu.v === v.id, dtGoc = v.dt3 ?? v.dt ?? 'tho', rieng = chinh && !!(cu.dt || cu.tay), dt = (chinh && cu.dt) || dtGoc, tay = (chinh && cu.tay) || v.tay, noi = nguoiNoi === v.id;
    let x = xs[j].x, z = N === 3 && j === 1 ? -0.3 : 0, ry = N === 1 ? -x * 0.18 : N === 2 ? (j ? -0.78 : 0.78) : (1 - j) * 0.6; if (N === 1 && v.h === -1) ry = -0.5;
    if (DI.has(dt)) { const huong = v.h === -1 || x > 0.3 ? -1 : 1, tr = dt === 'chay' ? 2.2 : 1.12, q = Math.min(tr * c.dai, 5.2); ry = huong * 1.32; x = N === 1 ? huong * (lt / c.dai - 0.5) * q : x + huong * (lt / c.dai - 0.5) * q; z = N > 1 ? j * -0.35 : 0; }
    const haiTay = !!v.cam3 && HAI_TAY.has(v.cam3), tayV = (t0: string) => (haiTay && !DI.has(dt) && (t0 === 'buong' || (v.cam3 === 'loa' && (t0 === 'gio' || t0 === 'cao'))) ? 'be' : t0);
    const yc = (dd: string, tt: string, t: number) => tuThe({ dt: dd === 'tho' && noi ? 'noi' : dd, tay: tt, t, hat, noi, mo: m.mo ?? 0.5, cao: 1, coVat: v.cam3 ?? cu.vat }, n.so);
    // Cú máy có diễn xuất riêng thì vào tư thế trong 0,28 giây, cú nào cũng thấy người chuyển động.
    const the = rieng ? tronThe(yc('tho', tayV(v.tay), lt), yc(dt, tayV(tay), lt - cu.bd), daDien((lt - cu.bd + 0.05) / 0.42)) : yc(dt, tayV(tay), lt);
    const jn = nguoiNoi && nguoiNoi !== v.id ? xs.findIndex(q => nv[q.i].id === nguoiNoi) : -1, nghe = jn >= 0; if (nghe && !rieng) { /* đang nghe: quay đầu về người nói, gật nhẹ theo nhịp, hơi rướn người */ the.dau[1] += jn > j ? 0.16 : -0.16; the.dau[0] += 0.07 * Math.max(0, Math.sin(lt * 3.1 + hat)) * (m.tiLe > 0.2 ? 1 : 0); the.lung[0] += 0.05; }
    datThe(n, the); n.g.position.set(x, 0, z); n.g.rotation.y = ry; n.g.visible = true; if (n.g.parent !== st.nguoi) st.nguoi.add(n.g);
    const mat = (chinh && cu.mat) || (noi && l ? matTheoLoi(l[1]) : undefined) || (nghe && l && m.tiLe > 0.22 ? DAP[matTheoLoi(l[1]) ?? ''] : undefined) || v.mat, chu = (lt + hat * 0.37) % 3.3, nham = chu < 0.13 ? 1 - Math.abs(chu - 0.065) / 0.065 : 0, liec = Math.sin(Math.floor((lt + hat) / 1.7) * 2.3 + hat);
    datMat(n, { net: mat, mo: noi ? Math.min(1, (m.mo ?? 0.3 + 0.3 * Math.abs(Math.sin(lt * 17))) * 1.25) : 0, noi, nham: (chinh && cu.mat && lt - cu.bd < 0.07) || (nghe && m.tiLe > 0.2 && m.tiLe < 0.24) || nham > 0.4 ? 1 : nham > 0.05 ? 0.5 : 0, liecX: nghe ? (jn > j ? 0.5 : -0.5) : N > 1 ? (j === 0 ? 0.45 : j === N - 1 ? -0.45 : 0) : dt === 'camdt' ? 0 : liec * 0.5, liecY: dt === 'camdt' || dt === 'go' ? -0.7 : 0 });
    // Tay đang làm việc khác thì thùng đặt xuống sàn, đồ nhỏ cất đi, không để đồ che mặt.
    const lon = DUOI_SAN.has(v.cam3 ?? ''), ban = !!v.cam3 && (lon ? true : v.cam3 === 'hop' ? !['be', 'buong', 'gio'].includes(tay) : haiTay && ['om', 'bit', 'vuot', 'chitroi', 'giat', 'chong', 'khoanh', 'hong', 'nghe'].includes(tay)), vat = ban ? undefined : v.cam3, go = dt === 'go', dang = go ? [] : dt === 'nhac' ? [{ id: 'tadon', cach: 'don' }] : dt === 'tapta' ? [{ id: 'ta', cach: 'ngang' }, { id: 'ta', cach: 'trai' }] : dt === 'camdt' || dt === 'goidt' ? [{ id: 'dt', cach: 'dt' }] : dt === 'demtien' ? [{ id: 'tien', cach: 'giua' }] : vat ? [{ id: vat, cach: vat === 'dt' ? 'dt' : HAITAY.has(tay) || dt === 'be' || HAI_TAY.has(vat) ? 'giua' : vat === 'ta' ? 'ngang' : 'tay' }] : [];
    vatTay(n, dang); datVatTay(n); n.g.updateMatrixWorld(true);
    const L = (k: number) => new T.Vector3().setFromMatrixPosition(n.x.b[k].matrixWorld), dau = L(4); dau.y += (n.so.tamDau - 0.01) * n.cao; ra.push({ n, id: v.id, x, z, ry, H: (n.so.dau + n.so.tamDau + n.so.R) * n.cao, dau, nguc: L(2), tay: dang.some(x => x.cach === 'giua') || go ? L(7).add(L(10)).multiplyScalar(0.5) : L(10), chan: L(13).add(L(16)).multiplyScalar(0.5) });
    // Gõ máy thì kê bàn dưới tay, máy tính quay mặt về người.
    if (go) { const h1 = L(7), h2 = L(10), gx = Math.sin(ry), gz = Math.cos(ry), y2 = Math.min(h1.y, h2.y) - 0.035, bn = taoVatNho('ban'), lp = taoVatNho('laptop'), tx = (h1.x + h2.x) / 2, tz = (h1.z + h2.z) / 2; bn.scale.set(0.95, y2 / 0.745, 0.95); bn.rotation.y = ry; bn.position.set(tx + gx * 0.2, 0, tz + gz * 0.2); lp.rotation.y = ry + Math.PI; lp.position.set(tx + gx * 0.1, y2, tz + gz * 0.1); st.phu.add(bn, lp); }
    if (lon) datSan(st, v.cam3!, x + (x > 0.2 ? 0.62 : -0.62), z, lt);
    if (ban && v.cam3 === 'hop') { const o = taoVatNho('hop'); o.position.set(x + Math.cos(ry) * 0.42 + Math.sin(ry) * 0.12, 0, z - Math.sin(ry) * 0.42 + Math.cos(ry) * 0.12); o.rotation.y = ry + 0.35; st.phu.add(o); }
    if (dt === 'ngoi' || dt === 'cuoi') { const g = taoVatNho('ghe'); g.position.set(x - Math.sin(ry) * 0.06, 0, z - Math.cos(ry) * 0.06); g.scale.setScalar((n.kieu === 'dautron' ? 0.6 : 0.96) * n.cao); st.phu.add(g); }
  });
  return ra;
}
/** Đặt món to hoặc con vật xuống sàn cạnh người. Con vật thở, ngó nghiêng chứ không đứng trơ. */
function datSan(st: SanKhau, id: string, x: number, z: number, t: number) {
  const o = taoVatNho(id), to = ['oto', 'trau', 'xe', 'xedap'].includes(id), song = CON_VAT.has(id), h = bam(id) % 7; o.position.set(to ? x * 1.5 : x, song ? Math.abs(Math.sin(t * 3 + h)) * (id === 'trau' ? 0.004 : 0.018) : 0, id === 'oto' ? z - 2.1 : id === 'trau' ? z - 1.5 : to ? z - 0.9 : song ? z + 0.12 : z - 0.35);
  o.rotation.y = id === 'oto' ? 1.25 : to ? (x > 0 ? -0.9 : 0.9) : song ? (x > 0 ? -0.35 : 0.35) + Math.sin(t * 0.9 + h) * 0.22 : 0.25; if (song && id !== 'trau') o.rotation.z = Math.sin(t * 2.3 + h) * 0.03; st.phu.add(o);
}
const khoVat = new Map<string, any[]>(); let dungVat: Record<string, number> = {};
function taoVatNho(id: string) { const k = dungVat[id] ?? 0; dungVat[id] = k + 1; const a = khoVat.get(id) ?? []; khoVat.set(id, a); if (!a[k]) { a[k] = taoVat(id); } a[k].visible = true; a[k].rotation.set(0, 0, 0); a[k].scale.setScalar(1); return a[k]; }

/** Máy quay của cú: chỗ đứng, điểm nhìn, đã tính thu phóng chậm và rung tay nhẹ. */
function datMay(cu: Cu, ds: Cho[], lt: number, W: number, H: number, st: SanKhau): void {
  const asp = W / H, f = asp < 0.8 ? 34 : 30, tg = Math.tan((f * Math.PI) / 360), k = kep((lt - cu.bd) / Math.max(0.4, cu.kt - cu.bd), 0, 1), dem = cu.so, trai = dem % 2 ? 1 : -1, c0 = ds.find(x => x.id === cu.v) ?? ds[0];
  let nhin = new T.Vector3(0, 1.1, 0), cao = 3.2, huong = 0.14 * trai, doc = 0.06, rong = 0;
  if (c0) {
    const co = cu.co, h = c0.H, D = c0.dau, R = c0.n.so.R * c0.n.cao, gt = c0.ry * 0.62; nhin = D.clone(); huong = gt + 0.2 * trai;
    if (co === 'toan') { nhin.set(c0.x, h * 0.54, c0.z); cao = h * 1.5; huong = gt * 0.5 + 0.22 * trai; rong = h * 0.75; }
    else if (co === 'hai') { const xs = ds.map(x => x.x), a = Math.min(...xs), b = Math.max(...xs); nhin.set((a + b) / 2, h * 0.66, 0); cao = h * 0.98; rong = b - a + R * 3.6; huong = 0.16 * trai; }
    else if (co === 'trung') { nhin.y = D.y - R * 1.35; cao = R * 6.1; }
    else if (co === 'can') { nhin.y = D.y - R * 0.32; cao = R * 3.7; rong = R * 2.35; }
    else if (co === 'sieu') { nhin.y = D.y + R * 0.02; cao = R * 1.75; rong = R * 1.5; huong = c0.ry + 0.12 * trai; }
    else if (co === 'nghieng') { nhin.y = D.y - R * 0.4; cao = R * 4.2; huong = c0.ry + 1.05 * (c0.ry > 0 ? -1 : c0.ry < 0 ? 1 : trai); }
    else if (co === 'thap') { nhin.y = D.y - R * 0.9; cao = R * 6.4; doc = -0.42; }
    else if (co === 'cao') { nhin.y = D.y - R * 1.4; cao = R * 7.4; doc = 0.62; }
    else if (co === 'lung') { nhin.y = D.y - R * 0.9; cao = R * 6.6; huong = c0.ry + Math.PI - 0.5 * trai; doc = 0.16; }
    else if (co === 'tay') { nhin.copy(c0.tay); cao = R * 2.7; doc = 0.24; huong = c0.ry + 0.35 * trai; }
    else if (co === 'chan') { nhin.copy(c0.chan); nhin.y += 0.1; cao = R * 3.1; doc = 0.12; huong = c0.ry + 0.6 * trai; }
    else if (co === 'quavai') { const o = ds.filter(x => x !== c0).sort((a, b) => Math.abs(a.x - c0.x) - Math.abs(b.x - c0.x))[0]; if (o) { const v = new T.Vector3(o.dau.x - D.x, 0, o.dau.z - D.z).normalize(), ng = new T.Vector3(v.z, 0, -v.x).multiplyScalar(c0.x < o.x ? -1 : 1); mayQuay.fov = asp < 0.8 ? 40 : f; mayQuay.aspect = asp; const r2 = o.n.so.R * o.n.cao; mayQuay.position.copy(o.dau).addScaledVector(v, r2 * (5.4 - 0.4 * k)).addScaledVector(ng, r2 * (asp < 0.8 ? 3.3 : 3.7)); mayQuay.position.y += r2 * 0.45; const nx = asp < 0.8 ? 0.3 : 0.5; mayQuay.lookAt(D.x + (o.dau.x - D.x) * nx * 0.5 - ng.x * R * 0.1, D.y - R * 0.7, D.z + (o.dau.z - D.z) * nx * 0.5); mayQuay.updateProjectionMatrix(); mayQuay.updateMatrixWorld(true); anChan(st, mayQuay.position, [D]); anNguoi(st, mayQuay.position, D, [c0, o], true); return; } nhin.y = D.y - R * 0.9; cao = R * 6; huong = c0.ry + Math.PI - 0.55; }
  } else { nhin.set(0.4 * trai, 1.5, -1.5); cao = 3.6; }
  cao = Math.max(cao, rong / asp); const dai = Math.min(1, Math.max(0, (cu.kt - cu.bd - 0.7) / 1.3)), em = k * k * (3 - 2 * k), loi = cu.co === 'hai' && ds.length > 1 ? 3 : dem % 5, rieng = !['sieu', 'tay', 'chan', 'lung'].includes(cu.co);
  // Cú dài thì máy đi thật: vòng quanh người, trượt ngang, hạ cần, lia từ người này sang người kia. Cú ngắn chỉ nhích nhẹ kẻo rối.
  let d = (cao / (2 * tg)) * (1.03 - 0.06 * em * (dem % 3 === 2 ? -1 : 1));
  if (rieng && dai > 0) { if (loi === 1) huong += 0.34 * trai * (em - 0.5) * dai; else if (loi === 2) { doc += 0.2 * (1 - em) * dai; d *= 1 + 0.1 * (1 - em) * dai; } else if (loi === 3) { const l = (em - 0.5) * cao * asp * (cu.co === 'hai' ? 0.2 : 0.12) * dai * (cu.co === 'hai' && c0 ? (c0.x > nhin.x ? 1 : -1) : trai); nhin.x += Math.cos(huong) * l; nhin.z -= Math.sin(huong) * l; } else if (loi === 4) d *= 1.09 - 0.18 * em * dai; }
  huong += 0.035 * trai * (k - 0.5) + Math.sin(lt * 1.3 + dem) * 0.004; doc += Math.sin(lt * 1.7 + dem) * 0.003; if (asp < 0.8 && !['sieu', 'tay', 'chan', 'toan'].includes(cu.co)) nhin.y -= cao * 0.045;
  const vt = new T.Vector3(Math.sin(huong) * Math.cos(doc), Math.sin(doc), Math.cos(huong) * Math.cos(doc)).multiplyScalar(d).add(nhin); vt.y = Math.max(0.14, vt.y);
  mayQuay.fov = f; mayQuay.aspect = asp; mayQuay.position.copy(vt); mayQuay.lookAt(nhin); mayQuay.updateProjectionMatrix(); mayQuay.updateMatrixWorld(true); anChan(st, vt, ds.length ? ds.map(x => x.dau).concat([nhin]) : [nhin]); if (c0) anNguoi(st, vt, cu.co === 'hai' || cu.co === 'toan' ? nhin : c0.dau, [c0], !['hai', 'toan'].includes(cu.co));
}
/** Người đứng sát ống kính, hoặc chen giữa máy và người đang quay, thì tạm giấu: cảnh ba vai hay bị một cái đầu lấp cả khung. */
function anNguoi(st: SanKhau, may: any, dich: any, giu: Cho[], chen: boolean) {
  const vx = dich.x - may.x, vz = dich.z - may.z, d = Math.hypot(vx, vz) || 1;
  for (const g of st.nguoi.children) { if (!g.visible || giu.some(x => x.n.g === g)) continue; const x = g.position.x - may.x, z = g.position.z - may.z, doc = (x * vx + z * vz) / d, ngang = Math.abs(x * vz - z * vx) / d; if (Math.hypot(x, z) < 0.95 || (chen && doc > 0 && doc < d - 0.15 && ngang < 0.34)) g.visible = false; }
}
/** Đồ đạc chắn giữa máy và người, hoặc đang quay lưng về phía máy, thì tạm giấu. */
function anChan(st: SanKhau, may: any, dich: any[]) {
  const c = layCanh(st.ma), tia = new T.Ray(), cham = new T.Vector3();
  for (const m of c.mon) { const l = m.o.userData.lung as [number, number] | undefined; let an = l ? l[0] * (may.x - m.o.position.x) + l[1] * (may.z - m.o.position.z) < 0 : m.hop.containsPoint(may);
    if (!an) for (const d of dich) { for (const [lx, ly] of [[0, 0], [0, -0.35], [0.28, 0], [-0.28, 0], [0, -0.9]]) { const q = d.clone(); q.y = Math.max(0.1, q.y + ly); const r = q.clone().sub(may), n = r.length(); const v = new T.Vector3(r.z, 0, -r.x).normalize().multiplyScalar(lx); q.add(v); tia.origin.copy(may); tia.direction.copy(q).sub(may).normalize(); if (tia.intersectBox(m.hop, cham) && cham.distanceTo(may) < n - 0.25) { an = true; break; } } if (an) break; }
    m.o.visible = !an; }
}
const NEN_QUA: Partial<TDienVien>[] = [{ ao: '#F2B705', kieu: 'ngan', khuon: 'vuong', than3: 'map' }, { ao: '#8FB8DE', kieu: 'bob', khuon: 'tron', mat3: 'cham' }, { ao: '#8AC926', kieu: 'sat', khuon: 'dai', than3: 'cao', mat3: 'motmi', rau: 1 }, { ao: '#F59BB0', kieu: 'duoi', khuon: 'nhon', than3: 'gay' }];
/** Truyện xưa thì người qua đường cũng mặc đồ xưa. */
const QUA_XUA: Partial<TDienVien>[] = [{ ao: '#7A5638', kieu: 'butoc', khuon: 'vuong', phuc3: 'baba' }, { ao: '#9C7B57', kieu: 'bui', khuon: 'tron', mat3: 'cham', phuc3: 'baba' }, { ao: '#5E4A3A', kieu: 'butoc', khuon: 'dai', than3: 'cao', mat3: 'motmi', rau: 1, phuc3: 'baba' }, { ao: '#A8845C', kieu: 'dai', khuon: 'nhon', than3: 'gay', phuc3: 'baba' }];
const PHUC_XUA = new Set(['baba', 'aodai', 'yem']), laXua = (p: TPhim, c: TCanh) => { const f = c.nv.map(v => p.dienVien.find(x => x.id === v.id)?.phuc3 ?? ''); return f.some(x => x === 'baba' || x === 'yem') && f.every(x => PHUC_XUA.has(x)); };
function nguoiQua(kieu: KieuBa, loai: string, t: number, st: SanKhau, xua = false) {
  if (!loai) return; (xua && loai !== 'tap' ? QUA_XUA : NEN_QUA).slice(0, loai === 'tap' ? 2 : 4).forEach((d, i) => {
    const n = layNguoi({ id: 'qua' + i, ten: i % 2 ? 'Chị' : 'Anh', vai: '', nhom: '', ...d } as TDienVien, kieu, 'qua');
    if (loai === 'tap') { datThe(n, tuThe({ dt: i ? 'tapta' : 'nhac', tay: 'buong', t: t + i, hat: i, noi: false, mo: 0, cao: 1 }, n.so)); n.g.position.set(i ? 2.75 : -2.7, 0, i ? 0.6 : -1.3); n.g.rotation.y = i ? -0.9 : 0.5; vatTay(n, i ? [{ id: 'ta', cach: 'ngang' }, { id: 'ta', cach: 'trai' }] : [{ id: 'tadon', cach: 'don' }]); datVatTay(n); }
    else { const h = i % 2 ? -1 : 1, v = 0.95 + i * 0.12, x = ((((t * v * h + i * 5.3) % 18) + 27) % 18) - 9; datThe(n, tuThe({ dt: 'di', tay: 'buong', t: t + i, hat: i, noi: false, mo: 0, cao: 1 }, n.so)); n.g.position.set(x, 0, [-1.75, -2.1, 3.4, 5.9][i]); n.g.rotation.y = h * Math.PI / 2; vatTay(n, []); /* bỏ tạ còn cầm từ cảnh phòng tập */ }
    datMat(n, { net: 'vui', mo: 0, noi: false, nham: 0, liecX: 0, liecY: 0 }); n.g.visible = true; if (n.g.parent !== st.nguoi) st.nguoi.add(n.g);
  });
}
// ---------- Cú chèn đồ vật ----------
let chen: { sc: any; g: any; nen: any; ban: any } | null = null;
function veChen(cu: Cu, lt: number, W: number, H: number, kieu: KieuBa, mauNen: string[], k: number, chat?: string) {
  const bo = boChat(chat); datChatLieu(bo.lieu);
  if (!chen) { const sc = new T.Scene(), g = new T.Group(), b = new Bo(), nen = b.h(8, 5, 0.1, '#F2B84B', 0, -1, -1.6), ban = b.h(8, 0.1, 3.4, '#C98F4E', 0, -0.1, 0); const n = new T.DirectionalLight('#fff1d8', 2.2); n.position.set(1.4, 2.6, 1.8); n.castShadow = true; n.shadow.mapSize.set(1024, 1024); Object.assign(n.shadow.camera, { left: -1.5, right: 1.5, top: 1.5, bottom: -1.5, near: 0.1, far: 8 }); n.shadow.normalBias = 0.01; sc.add(b.g, g, n, new T.HemisphereLight('#fff4e2', '#b794a6', 1.8)); chen = { sc, g, nen, ban, den: [n, sc.children.at(-1)] } as any; }
  const [nangC, troiC] = (chen as any).den; nangC.intensity = 2.2 * bo.nang; troiC.intensity = 1.8 * bo.troi; nangC.color.set(bo.mauNang ?? '#fff1d8'); troiC.color.set(bo.mauTroi ?? '#fff4e2'); troiC.groundColor.set(bo.mauDat ?? '#b794a6');
  chen!.nen.material.color.set(mauNen[0]); chen!.ban.material.color.set(mauNen[1]); chen!.g.clear(); const id = cu.vat ?? 'dt', o = taoVatNho(id), q = lt - cu.bd, co = coVat3(id), z = 0.3 / co; o.scale.setScalar(z); const roi = Math.exp(-q * 7) * Math.abs(Math.cos(q * 13)); o.position.set(0, roi * 0.16, 0); o.rotation.y = -0.35 + q * 0.16; if (id === 'dt') { o.rotation.set(-0.35, 0.25 + q * 0.12, 0); o.position.y += 0.02; } chen!.g.add(o);
  const asp = W / H, h = new T.Box3().setFromObject(o), cy = Math.max(0.05, (h.max.y - roi * 0.16) / 2); mayQuay.fov = 30; mayQuay.aspect = asp; const d = Math.max(0.62, 0.5 / asp) / (2 * Math.tan(Math.PI / 12)) * (1 - 0.05 * kep(q, 0, 2)); mayQuay.position.set(0.12 * (cu.so % 2 ? 1 : -1), cy + d * 0.34, d * 0.94); mayQuay.lookAt(0, cy + 0.012, 0); mayQuay.updateProjectionMatrix(); mayQuay.updateMatrixWorld(true); chen!.sc.updateMatrixWorld(true);
  return veRa(chen!.sc, mayQuay, W, H, { ...HK[kieu], ...bo.hk, mo: 8 * bo.mo, tieu: mayQuay.position.length() }, cu.so, k);
}
// ---------- Màn hình điện thoại ----------
function veManHinh(c: Ctx, W: number, H: number, canh: TCanh, lt: number, bd: number) {
  const h = canh.hinh, muc = h?.muc ?? [], co = Math.min(W, H * 0.62), x = (W - co * 0.86) / 2, w = co * 0.86, y = H * (W < H ? 0.08 : 0.05), hh = W < H ? H * 0.8 : H * 0.9, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#F7C873'); g.addColorStop(1, '#EE8E5B'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const bo = (a: number, b: number, d: number, e: number, r: number, m: string, net = 0) => { c.beginPath(); c.roundRect(a, b, d, e, r); c.fillStyle = m; c.fill(); if (net) { c.strokeStyle = '#2a1512'; c.lineWidth = net; c.stroke(); } }; const n = w * 0.012; bo(x, y, w, hh, w * 0.1, '#22252f', n); bo(x + w * 0.035, y + w * 0.035, w * 0.93, hh - w * 0.07, w * 0.075, '#FFFDF6', n * 0.6);
  const lx = x + w * 0.09, lw = w * 0.82; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = '#2a1512'; const chu = (t: string, a: number, b: number, d: number, fs: number, dam = 800, mau = '#2a1512', canhPhai = false) => { let s = fs; for (; s > fs * 0.5; s *= 0.94) { c.font = `${dam} ${s}px "Baloo 2", Montserrat, Arial, sans-serif`; if (c.measureText(t).width <= d) break; } c.fillStyle = mau; c.textAlign = canhPhai ? 'right' : 'left'; c.fillText(t, canhPhai ? a + d : a, b, d); };
  c.beginPath(); c.roundRect(x + w * 0.35, y + w * 0.055, w * 0.3, w * 0.05, w * 0.025); c.fillStyle = '#22252f'; c.fill(); let yy = y + w * 0.25; chu(h?.td ?? canh.chu[0]?.t ?? 'Thông báo', lx, yy, lw, w * 0.095); yy += w * 0.05; const M = ['#E8502F', '#C77700', '#2FA86A', '#3E7BE0', '#B05CD6', '#8C93A3'], cao = Math.min(w * 0.24, (y + hh - w * 0.1 - yy) / Math.max(3, muc.length)), so = muc.map(m => Number((m.v ?? '').replace(/[^\d]/g, ''))), lon = Math.max(1, ...so.filter(Number.isFinite));
  muc.forEach((m, i) => { const t = muot((lt - bd + 0.14 - i * 0.13) / 0.22); if (t <= 0) return; c.save(); c.globalAlpha *= t; const a = yy + i * cao + (1 - t) * 20; bo(lx, a, lw, cao * 0.84, w * 0.035, i === muc.length - 1 && muc.length > 1 ? '#FFE9B0' : '#F1EDE2', n * 0.45); bo(lx + w * 0.03, a + cao * 0.2, cao * 0.44, cao * 0.44, cao * 0.12, M[i % 6]); let rv = 0; if (m.v) { c.font = `800 ${cao * 0.29}px "Baloo 2", Montserrat, Arial, sans-serif`; rv = Math.min(lw * 0.44, c.measureText(m.v).width) + w * 0.03; } const xt = lx + w * 0.05 + cao * 0.44; chu(m.t, xt, a + cao * (m.v && Number.isFinite(so[i]) && so[i] ? 0.45 : 0.53), lx + lw - w * 0.035 - rv - xt, cao * 0.27, 700); if (m.v) { chu(m.v, lx + lw * 0.52, a + cao * 0.46, lw * 0.48 - w * 0.035, cao * 0.29, 800, M[i % 6], true); if (so[i]) { const bw = lw - w * 0.1 - cao * 0.44; bo(lx + w * 0.06 + cao * 0.44, a + cao * 0.58, bw, cao * 0.1, cao * 0.05, '#DDD6C6'); bo(lx + w * 0.06 + cao * 0.44, a + cao * 0.58, Math.max(cao * 0.1, bw * (so[i] / lon) * t), cao * 0.1, cao * 0.05, M[i % 6]); } } c.restore(); });
}
/** Ngắt dòng cho đều: mỗi lượt hai dòng dài gần bằng nhau, không để rớt một chữ lẻ sang lượt sau. */
export function chiaDong(dai: number[], rong: number, cach: number): number[][] {
  const xep = (r0: number) => { const ra: number[][] = [[]]; let r = 0; dai.forEach((w, i) => { if (r + w > r0 && ra.at(-1)!.length) { ra.push([]); r = 0; } ra.at(-1)!.push(i); r += w + cach; }); return ra; };
  let tot = xep(rong); if (tot.length < 2) return tot; const dich = Math.ceil(tot.length / 2) * 2; for (let r = rong * 0.97; r > rong * 0.3; r -= rong * 0.03) { const x = xep(r); if (x.length > dich) break; tot = x; } return tot;
}
/** Phụ đề chạy theo lời: tối đa hai dòng, từ đã đọc nâu đậm, từ đang đọc đỏ, từ chưa đọc mờ. */
export function vePhuDe3(c: Ctx, cau: string, m: KhungCau, W: number, H: number, cao: number) {
  const tu = cau.replace(/\*/g, '').split(/\s+/).filter(Boolean); if (!tu.length) return; const nay = m.noi ? Math.min(tu.length - 1, m.tu ?? Math.floor(m.tiLe * 1.05 * tu.length)) : m.tiLe >= 1 ? tu.length : -1, doc = W < H, fs = doc ? W * 0.072 : H * 0.066; c.font = `800 ${fs}px "Baloo 2", Montserrat, Arial, sans-serif`; const cach = fs * 0.24, rong = W * (doc ? 0.82 : 0.6);
  const dong = chiaDong(tu.map(t => c.measureText(t).width), rong, cach);
  // Câu dài hơn hai dòng thì hiện từng cụm hai dòng theo lời.
  const cum = Math.floor(Math.max(0, dong.findIndex(d => d.includes(kep(nay, 0, tu.length - 1)))) / 2) * 2, hien = dong.slice(cum, cum + 2), lh = fs * 1.16, y0 = H * cao - ((hien.length - 1) * lh) / 2; c.lineJoin = 'round'; c.textAlign = 'left'; c.textBaseline = 'middle';
  for (const lop of [0, 1]) hien.forEach((d, j) => { const w = d.reduce((a, i) => a + c.measureText(tu[i]).width, 0) + cach * (d.length - 1); let x = (W - w) / 2; for (const i of d) { if (lop === 0) { c.strokeStyle = '#FFF3DC'; c.lineWidth = fs * 0.3; c.strokeText(tu[i], x, y0 + j * lh); } else { c.fillStyle = i === nay ? '#D0213A' : i < nay ? '#33160F' : 'rgba(51,22,15,.46)'; c.fillText(tu[i], x, y0 + j * lh); } x += c.measureText(tu[i]).width + cach; } });
}
/** Phụ đề phim ngắn: một đến ba chữ mỗi nhịp, trắng viền đen, nảy nhẹ khi đổi cụm. Cụm ngắt ở dấu câu. */
export function cumChu(cau: string): string[][] { const ra: string[][] = []; let c: string[] = []; for (const t of cau.replace(/\*/g, '').split(/\s+/).filter(Boolean)) { if (c.length && (c.length >= 3 || (c.join('').length + t.length > 11))) { ra.push(c); c = []; } c.push(t); if (/[,.;:!?…]$/.test(t)) { ra.push(c); c = []; } } if (c.length) ra.push(c); return ra; }
function vePhuDeNgan(c: Ctx, cau: string, m: KhungCau, W: number, H: number, cao: number) {
  const cum = cumChu(cau), n = cum.reduce((a, x) => a + x.length, 0); if (!n) return; const thuc = m.noi ? (m.tu ?? m.tiLe * n) : m.tiLe >= 1 ? n - 1 : 0, nay = kep(Math.floor(thuc), 0, n - 1); let d = 0, k = 0; while (k < cum.length - 1 && d + cum[k].length <= nay) d += cum[k++].length;
  const s = cum[k].join(' ').replace(/[,.;:]$/, ''), doc = W < H; let fs = doc ? W * 0.098 : H * 0.085; c.save(); c.font = `900 ${fs}px "Be Vietnam Pro", Montserrat, Arial, sans-serif`; while (c.measureText(s).width > W * 0.86 && fs > 12) { fs *= 0.94; c.font = `900 ${fs}px "Be Vietnam Pro", Montserrat, Arial, sans-serif`; } c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.translate(W / 2, H * cao); c.lineWidth = fs * 0.24; c.strokeStyle = '#120D16'; c.strokeText(s, 0, fs * 0.03); c.fillStyle = '#FFFFFF'; c.fillText(s, 0, 0); c.restore();
}
/** Nhãn góc trái kiểu phim kể chuyện: chữ hoa trắng viền đậm. */
function veNhan3(c: Ctx, t: string, W: number, H: number, lt: number, kieu: KieuBa) {
  const doc = W < H, fs = (doc ? W * 0.075 : H * 0.075) * (kieu === 'dautron' ? 1 : 0.92), a = muot(lt / 0.2); c.save(); c.globalAlpha *= a; c.font = `800 ${fs}px "Be Vietnam Pro", Montserrat, Arial, sans-serif`; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; const s = t.toUpperCase(), w = Math.min(W * 0.86, c.measureText(s).width), x = kieu === 'dautron' ? W * 0.045 : (W - w) / 2, y = doc ? H * 0.12 : H * 0.12; c.lineJoin = 'round'; c.lineWidth = fs * 0.24; c.strokeStyle = '#221a2c'; c.strokeText(s, x, y, W * 0.86); c.fillStyle = kieu === 'dautron' ? '#FFFFFF' : '#FFD84D'; c.fillText(s, x, y, W * 0.86); c.restore();
}
function veMua(c: Ctx, W: number, H: number, t: number) { c.save(); c.strokeStyle = 'rgba(255,255,255,.62)'; c.lineCap = 'round'; for (let i = 0; i < 90; i++) { const s = Math.sin(i * 77.7) * 9999, r = s - Math.floor(s), r2 = (r * 91) % 1, v = 1.5 + r2, y = ((t * v + r * 3) % 1.2) - 0.1, x = r2 * 1.2 - 0.1 - y * 0.1; c.lineWidth = H * 0.0022 * (0.6 + r); c.beginPath(); c.moveTo(x * W, y * H); c.lineTo((x - 0.012) * W, (y + 0.08) * H); c.stroke(); } c.restore(); }

export const co3D = () => !!mayVe();
/** Chữ phủ lên khung Blender của bản điện ảnh: biển nhãn và phụ đề, đúng giờ, đúng kiểu như bản xem trước. */
export function vePhuDienAnh(ctx: Ctx, p: TPhim, t: number, W: number, H: number) {
  const { doan, dau } = dongGio(p); let i = 0; while (i < p.canh.length - 1 && t >= dau[i + 1]) i++; const c = p.canh[i], d = doan.find(x => t >= x.bd && t < x.kt); if (d) veBienDong(ctx, d, t, W, H);
  if (p.phuDe3 !== false && c.loi.length) { const m = mocCau(c, t - dau[i], coTieng(p, i)); (p.nhanh3 ? vePhuDeNgan : vePhuDe3)(ctx, c.loi[Math.min(m.cau, c.loi.length - 1)][2], m, W, H, W < H ? 0.76 : 0.87); }
}
/** Vẽ cảnh c tại giây lt vào khung W x H. Trả false nếu máy không vẽ được 3D (thiếu WebGL). */
export function veCanh3(ctx: Ctx, p: TPhim, c: TCanh, i: number, lt: number, m: KhungCau, W: number, H: number, o: { phuDe?: boolean; hop?: { k: string; x: number; y: number; w: number; h: number }[] } = {}): boolean {
  if (p.baChieu === 'khoahoc') { const ok = veKhoaHoc(ctx, p, c, i, lt, W, H); if (ok && o.phuDe !== false && p.phuDe3 !== false && c.loi.length) (p.nhanh3 ? vePhuDeNgan : vePhuDe3)(ctx, c.loi[Math.min(m.cau, c.loi.length - 1)][2], m, W, H, W < H ? 0.76 : 0.87); return ok; }
  if (!mayVe()) return false; void tocCua; const kieu = (p.dang3 ?? p.baChieu!) as KieuBa, st = san(), ds = chiaCu(p, c, i), bo = boChat(p.chat3), cu = ds.find(x => lt >= x.bd && lt < x.kt) ?? ds.at(-1)!, ma = bc3Cua(c), sieuMau = Math.max(W, H) > 1500 ? 1.3 : 1.7; dungVat = {}; for (const a of khoVat.values()) for (const v of a) v.parent?.remove(v);
  const tr = layCanh(ma), a = ANH[c.gio === 'dem' && !tr.trong ? 'demnha' : c.gio ?? (tr.trong ? 'ngay' : 'trongnha')] ?? ANH.ngay; let anh: HTMLCanvasElement | null = null, dsV: Cho[] = []; const toiTroi = c.gio === 'dem', sangXien = c.gio === 'sang' || c.gio === 'hoanghon';
  if (cu.co === 'manhinh') veManHinh(ctx, W, H, c, lt, cu.bd);
  else if (cu.co === 'vat') anh = veChen(cu, lt, W, H, kieu, [['#F2B84B', '#2E8C82'], ['#6EC1B6', '#F6E3B8'], ['#EF8A62', '#35598F'], ['#8FB8DE', '#C9483A']][i % 4], sieuMau, p.chat3);
  else {
    if (st.ma !== ma || !st.canh) { if (st.canh) st.sc.remove(st.canh); st.canh = tr.g; st.sc.add(tr.g); st.ma = ma; } const vk = (a.bt && tr.trong && !tr.giuTroi ? a.bt : tr.troi).join(); if ((st.vom as any)?.vk !== vk) { if (st.vom) st.sc.remove(st.vom); st.vom = vomTroi(vk.split(',') as [string, string]); st.vom.vk = vk; st.sc.add(st.vom); }
    for (const k of tr.kinh) k.color.set(c.gio === 'dem' ? '#3b4a86' : c.gio === 'hoanghon' ? '#ffb98a' : '#ffffff');
    for (const g of st.nguoi.children) g.visible = false; st.phu.clear(); st.troi.color.set(kieu === 'dautron' && (c.gio !== 'dem' || !tr.trong) ? '#f1ecff' : a.troi); st.troi.groundColor.set(kieu === 'dautron' ? '#a99be0' : a.dat); st.troi.intensity = a.kt; if (bo.mauTroi) { st.troi.color.set(bo.mauTroi); st.troi.groundColor.set(bo.mauDat!); } st.nang.color.set(bo.mauNang ?? (kieu === 'dautron' && a.bt && c.gio === 'hoanghon' ? '#ffe6cc' : a.nang)); st.troi.intensity = a.kt * bo.troi; st.nang.intensity = a.k * bo.nang;
    // Đèn viền phía sau: ngày thì hắt vàng nhẹ, tối thì xanh lạnh hoặc màu bảng hiệu, tách người khỏi nền.
    st.sau.color.set(SAU[ma] ?? (toiTroi ? '#7fa2ff' : '#ffd9a8')); st.sau.intensity = (toiTroi ? 1.5 : SAU[ma] ? 1.1 : 0.45) * (p.chat3 === 'neon' || p.chat3 === 'giaycat' ? 0.3 : 1); st.sau.position.set(-4, 3.2, -5);
    const ltv = bo.nhip ? Math.max(cu.bd, Math.floor(lt * bo.nhip) / bo.nhip) : lt; dsV = datVai(p, c, ltv, cu, m, kieu, st); nguoiQua(kieu, dsV.length > 1 && tr.qua === 'tap' ? 'tap' : tr.qua, ltv + i * 3.7, st, laXua(p, c));
    if (c.dv?.length) { const g = c.dv.slice(0, 3); g.forEach((v, j) => { const o3 = taoVatNho(v.id); o3.position.set((v.x - 0.5) * 3.4, 0, -0.9 - j * 0.1); o3.scale.setScalar(v.s * 1.6); st.phu.add(o3); }); }
    // Đồ của cảnh: món to và con vật đứng dưới sàn, món nhỏ đặt trên bàn cạnh đó.
    (c.dv3 ?? []).filter(v => !c.nv.some(q => q.cam3 === v)).forEach((v, j) => { const xs = dsV.map(q => q.x), ben = j % 2 ? -1 : 1, x = ben > 0 ? Math.max(0, ...xs) + 0.8 + (j > 1 ? 0.8 : 0) : Math.min(0, ...xs) - 0.8 - (j > 1 ? 0.8 : 0); if (DUOI_SAN.has(v)) datSan(st, v, x, 0, lt); else { const b = taoVatNho('ban'), o3 = taoVatNho(v), s = kieu === 'dautron' ? 0.62 : 0.85; b.position.set(x, 0, -0.55); b.scale.set(0.7, s, 0.8); o3.position.set(x, 0.745 * s, -0.5); o3.rotation.y = -0.3; st.phu.add(b, o3); } });
    const tam = dsV.length ? dsV.reduce((q, x) => q + x.x, 0) / dsV.length : 0, rg = tr.trong ? 7 : 5; st.nang.position.set(tam + 3.2, 7, 4.6); st.nang.target.position.set(tam, 0.6, 0); Object.assign(st.nang.shadow.camera, { left: -rg, right: rg, top: rg, bottom: -rg, near: 0.5, far: 24 }); st.nang.shadow.camera.updateProjectionMatrix();
    datMay(cu, dsV, lt, W, H, st); const gan = tr.trong && !tr.giuTroi && ['toan', 'hai'].includes(cu.co) && dsV.length > 0 && cu.so % 2 === 0; if (gan) tienCanh(st, mayQuay, cu, ['#3F9B4B', '#5BB864', '#2F7D45']); st.vom.position.copy(mayQuay.position); st.sc.updateMatrixWorld(true); datChatLieu(bo.lieu); const hk = { ...HK[kieu], ...bo.hk }, dn = dsV.find(x => x.id === cu.v) ?? dsV[0], tieu = dn ? mayQuay.position.distanceTo(cu.co === 'tay' ? dn.tay : cu.co === 'chan' ? dn.chan : dn.dau) : 5;
    // Tia nắng vào từ phía mặt trời: chỗ nắng chiếu trên khung, đi theo máy khi máy xoay.
    const nx = new T.Vector3(3.2, 0, 4.6).normalize().dot(new T.Vector3(1, 0, 0).applyQuaternion(mayQuay.quaternion)) > 0 ? 1.02 : -0.02;
    anh = veRa(st.sc, mayQuay, W, H, { ...hk, tieu, mo: Math.max(gan ? 3.2 : 0, (MO_CU[cu.co] ?? 0) * bo.mo * (dsV.length ? 1 : 0)), suong: tr.trong && !tr.giuTroi && !['neon', 'truyentranh', 'giaycat'].includes(p.chat3 ?? '') ? (toiTroi ? 0.3 : 0.42) : 0, suongTu: tieu + 5, suongDen: tieu + 34, mauSuong: (st.vom as any).vk.split(',')[1], san: tr.trong ? Math.max(bo.hk.san ?? 0, p.chat3 === 'giaycat' || p.chat3 === 'truyentranh' || p.chat3 === 'datset' ? 0 : SAN_BONG[ma] ?? 0) : (bo.hk.san ?? 0) * (p.chat3 === 'neon' ? 1 : 0.35), tia: (sangXien ? 0.3 : 0) * bo.tia, mauTia: c.gio === 'hoanghon' ? [1, 0.55, 0.25] : [1, 0.86, 0.58], cua: [nx, 1.12], phu: hk.phu.map((v, j) => v * (kieu === 'dautron' ? 1 + (a.phu[j] - 1) * 0.35 : a.phu[j])) as V3 }, Math.floor(lt * 8) * 0.37, sieuMau);
  }
  if (anh) { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; chepKhung(ctx, anh, W, H, cu.hu, lt - cu.bd, cu.kt - cu.bd); }
  let dauM: DauM | null = null;
  // Khung chọn cho màn Dựng phim: bám theo mặt và thân từng vai.
  let mat = 0.4; if (anh && dsV.length) for (const v of dsV) { const g = v.dau.clone().project(mayQuay), r = v.n.so.R * v.n.cao, q = v.dau.clone(); q.y += r; q.project(mayQuay); const x = (g.x * 0.5 + 0.5) * W, y = (0.5 - g.y * 0.5) * H, b = Math.abs(q.y - g.y) * 0.5 * H; if (v.id === cu.v || dsV.length === 1) { mat = y / H; if (g.z < 1) dauM = { x, y, r: b }; } if (g.z < 1) o.hop?.push({ k: v.id, x: x - b * 1.6, y: y - b * 1.3, w: b * 3.2, h: b * 6 }); }
  if (anh && cu.co !== 'vat') { if (c.troi3 && (tr.trong || ['hoaroi', 'nang', 'domdom'].includes(c.troi3))) veTroi3(ctx, c.troi3, lt + i * 2.3, W, H); if (c.mua && tr.trong) veMua(ctx, W, H, lt + i); }
  if (cu.hu && cu.co !== 'manhinh') veHU(ctx, cu.hu, lt - cu.bd, cu.kt - cu.bd, W, H, dauM, cu.so);
  const nh = c.chu.find(x => x.k !== 'cg'); if (nh && lt < 2.6 && cu.co !== 'manhinh') veNhan3(ctx, nh.t, W, H, lt, kieu);
  if (o.phuDe !== false && (p.phuDe3 ?? kieu === 'doithuong') && c.loi.length) { const cau = c.loi[Math.min(m.cau, c.loi.length - 1)][2]; vePhuDe3(ctx, cau, m, W, H, W < H ? (cu.co === 'manhinh' ? 0.8 : cu.co === 'sieu' ? 0.83 : mat > 0.52 ? 0.2 : 0.68) : 0.86); }
  return true;
}
void bien;
