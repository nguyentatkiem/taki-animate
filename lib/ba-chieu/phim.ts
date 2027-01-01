// Dựng một khung phim 3D: chọn cú máy, đặt nhân vật, máy quay, ánh sáng, kẻ viền, rồi phủ chữ. Hàm thuần theo giây nên xem trước giống hệt bản xuất.
import * as T from 'three';
import type { TCanh, TDienVien, TPhim } from '../schema';
import { dongGio } from '../khoa-hoc';
import { coTieng, mocCau, tocCua } from '../tieng';
import { boDen } from './den';
import { bc3Cua, layCanh, matGo, vomTroi } from './boi-canh';
import { chiaCu, chiaMay, laDan, type Cu } from './dao-dien';
import { bien, Bo, CON_VAT, coVat3, DUOI_SAN, HAI_TAY, taoVat } from './do-vat';
import { chepKhung, veHU, veTroi3, type DauM } from './hieu-ung';
import { muot, type V3 } from './luoi';
import { datMat, datThe, taoNguoi, chonDang, DANG, tronMem, tuThe, type KieuBa, type Nguoi, type The } from './nguoi';
import { aiNoi, changTai, machDien, muotDi, tgBuoc, TOC_DONG, treToc, type Chang, type MauDau } from './mach-dien';
import { choNhan, miengTai } from './thoai';
import { datChatLieu, mayVe, veRa, vl, type HauKy } from './vat-lieu';
import { boChat } from './chat-hinh';
import { nhatBot, matTheoLoi, sacTai } from './sac-thai';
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
interface SanKhau { sc: any; nguoi: any; canh: any; nang: any; troi: any; sau: any; phu: any; den: any; vom: any; ma: string; chen: any; cua?: any }
let S: SanKhau | null = null; let mayQuay: any = null;
function san(): SanKhau {
  if (S) return S; const sc = new T.Scene(), nguoi = new T.Group(), troi = new T.HemisphereLight('#fff', '#999', 1.9), nang = new T.DirectionalLight('#fff', 2), phu = new T.Group(), sau = new T.DirectionalLight('#fff', 0); nang.castShadow = true; nang.shadow.mapSize.set(2048, 2048); nang.shadow.normalBias = 0.018; nang.shadow.bias = -0.0004; nang.shadow.radius = 3;
  const den = new T.SpotLight('#fff', 0, 0, 0.5, 1, 0); den.castShadow = true; den.shadow.mapSize.set(1024, 1024); den.shadow.normalBias = 0.02; den.shadow.bias = -0.0006; den.shadow.radius = 5; den.shadow.camera.near = 0.6; den.shadow.camera.far = 16;
  sc.add(den, den.target, nguoi, troi, nang, nang.target, sau, sau.target, phu); mayQuay = new T.PerspectiveCamera(30, 1, 0.08, 130); S = { sc, nguoi, canh: null, nang, troi, sau, phu, den, vom: null, ma: '', chen: null }; return S;
}
/** Bóng khung cửa và cành lá hắt lên tường sau lưng nhân vật. Tấm chắn vô hình, chỉ đổ bóng, đặt sau người nên không bao giờ cắt ngang mặt. */
const KHONG_CUA = new Set(['vutru', 'giacmo', 'sankhau', 'tieccuoi', 'livestream']);
function bongCua(st: SanKhau, tam: number, lt: number, hien: boolean, h: V3 = [3.2, 6.4, 4.6]): void {
  if (!st.cua) { const v = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: T.DoubleSide }), g = new T.Group(), q = new T.Shape(); q.moveTo(-9, -1.9); q.lineTo(9, -1.9); q.lineTo(9, 3.2); q.lineTo(-9, 3.2);
    for (const c of [-3.9, 0, 3.9]) for (const x of [-0.72, 0.72]) for (const [y0, y1] of [[-1.25, 0.1], [0.24, 1.05]]) { const o = new T.Path(); o.moveTo(c + x - 0.62, y0); o.lineTo(c + x - 0.62, y1); o.lineTo(c + x + 0.62, y1); o.lineTo(c + x + 0.62, y0); q.holes.push(o); }
    const tam2 = new T.Mesh(new T.ShapeGeometry(q), v); tam2.castShadow = true; const la = new T.Group(), hl = new T.CircleGeometry(0.13, 9); hl.scale(1, 0.42, 1); for (let i = 0; i < 27; i++) { const m = new T.Mesh(hl, v), n = i % 9, c = Math.floor(i / 9) * 3.9 - 3.9; m.position.set(c + 1.25 - n * 0.13, 0.95 - ((n * 7) % 5) * 0.13 - n * 0.03, 0.02); m.rotation.z = n * 1.1; m.castShadow = true; la.add(m); }
    g.add(tam2, la); g.userData.la = la; st.cua = g; st.sc.add(g); }
  st.cua.visible = hien; if (!hien) return; { const q = 2.3 / Math.max(1, h[2]); st.cua.position.set(tam - 0.65 + h[0] * q, 1.05 + h[1] * q, -1.2); } st.cua.userData.la.children.forEach((m: any, i: number) => { const n = i % 9; m.rotation.z = n * 1.1 + 0.16 * Math.sin(lt * 1.5 + n * 0.8); m.position.y = 0.95 - ((n * 7) % 5) * 0.13 - n * 0.03 + 0.03 * Math.sin(lt * 1.1 + n); });
}
/** Hạt bụi trôi trong nắng: rất mờ, chỉ để không khí có chiều sâu. */
function veBuiNang(c: Ctx, W: number, H: number, t: number) { const r0 = Math.min(W, H); c.save(); for (let i = 0; i < 20; i++) { const a = (i * 0.618) % 1, b = (i * 0.371) % 1, x = ((a + t * (0.008 + 0.012 * b)) % 1) * W, y = (((b - t * (0.01 + 0.012 * a)) % 1) + 1) % 1 * H, r = r0 * (0.003 + 0.008 * ((i * 0.23) % 1)), o = 0.16 + 0.14 * Math.sin(t * 0.9 + i * 2.1), g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,244,214,${o})`); g.addColorStop(1, 'rgba(255,244,214,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); } c.restore(); }
const ANH: Record<string, { nang: string; k: number; troi: string; dat: string; kt: number; phu: V3; bt?: [string, string] }> = {
  ngay: { nang: '#fff1d8', k: 2.15, troi: '#fff4e2', dat: '#b794a6', kt: 1.85, phu: [1, 1, 1] }, sang: { nang: '#ffe9bd', k: 2.3, troi: '#fff1dc', dat: '#b79aa6', kt: 1.8, phu: [1.02, 1, 0.97] }, hoanghon: { nang: '#ffc27a', k: 2.4, troi: '#ffdcb8', dat: '#a07a9c', kt: 1.55, phu: [1.05, 0.96, 0.88], bt: ['#F58A5B', '#FFE0A3'] }, dem: { nang: '#d3deff', k: 1.5, troi: '#aebbea', dat: '#6c66a6', kt: 1.95, phu: [0.94, 0.97, 1.1], bt: ['#1B2A5C', '#4A5FA5'] }, demnha: { nang: '#ffd9a0', k: 2.0, troi: '#e6dcf0', dat: '#8a78a8', kt: 1.5, phu: [1.02, 0.97, 0.95] }, trongnha: { nang: '#ffedcf', k: 2.0, troi: '#fff2de', dat: '#b592a2', kt: 1.9, phu: [1, 1, 1] },
};
const HK: Record<KieuBa, HauKy> = { doithuong: { net: '#2a1512', day: 1.45, toiGoc: 0.14, soi: 0.34, hat: 0, toa: 0.1, nguong: 0.9, tuong: 1.05, phu: [1.0, 1.0, 1.0] }, dautron: { net: '#1c1420', day: 1.75, toiGoc: 0.36, soi: 0.3, hat: 0.05, phu: [1.0, 0.99, 1.02] } };
/** Độ xóa phông theo cỡ cảnh: càng gần càng xóa, toàn cảnh thì nét hết. */
const MO_CU: Record<string, number> = { sieu: 13, can: 9, tay: 11, chan: 9, quavai: 9, nghieng: 9, trung: 5, lung: 6, thap: 4, cao: 4, hai: 2.5 };
const SAN_BONG: Record<string, number> = { sankhau: 0.45, tieccuoi: 0.4, benhvien: 0.4, nganhang: 0.4, sieuthi: 0.35, shopao: 0.2, livestream: 0.35, phongkham: 0.3, shop: 0.25, phonghop: 0.2, lopai: 0.25, vanphong: 0.2, phongtap: 0.25, tiemtoc: 0.3 };
/** Màu đèn viền riêng của vài nơi. */
const SAU: Record<string, string> = { livestream: '#ff6fc0', sankhau: '#b07bff', tieccuoi: '#ffb35c', phongtap: '#ff8a5c', giacmo: '#c79bff', vutru: '#7fd0ff', tiemtoc: '#ff9ac4' };
interface Cho { n: Nguoi; id: string; x: number; z: number; ry: number; /** hướng đứng gốc: máy quay canh theo đây để người xoay mà khung không chao */ ryG: number; /** còn ở trong khung hay đã đi ra */ trong: boolean; /** hướng mặt để đặt máy cận */ ryM: number; H: number; dau: any; nguc: any; tay: any; chan: any }
/** Chất hình đã có bảng màu riêng thì không pha thêm sắc thái. */
const KHONG_SAC = new Set(['truyentranh', 'giaycat', 'neon']);
/** Chỗ cái mặt đang quay nằm trên khung, gốc ở góc dưới trái. */
const matTren = (x: Cho | undefined): [number, number] => { if (!x) return [0.5, 0.55]; const g = x.dau.clone().project(mayQuay); return g.z < 1 ? [kep(g.x * 0.5 + 0.5, 0, 1), kep(g.y * 0.5 + 0.5, 0, 1)] : [0.5, 0.55]; };
const DI = new Set(['di', 'chay']), HAITAY = new Set(['be', 'cam2']);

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
    if (c === 'giua' || c === 'don') { o.position.copy(t.position).add(p.position).multiplyScalar(0.5); if (c === 'don') { o.position.y -= 0.2 + 0.055; o.position.z += 0.04; o.rotation.set(0, 0, 0); } else { if (t.position.distanceTo(p.position) > 0.44) o.position.copy(t.position.y < p.position.y ? t.position : p.position); /* giơ một tay thì đồ nằm ở tay thấp, không bay lên che mặt */ o.position.y -= (o as any).ma === 'tien' ? 0.03 : 0.09; o.position.z += 0.045; } }
    else if (c === 'dt') { o.quaternion.copy(p.quaternion); o.position.copy(p.position).add(new T.Vector3(0, 0.0, 0.034).applyQuaternion(p.quaternion)); o.scale.setScalar(co * 1.12); }
    else { const x = c === 'trai' ? t : p, e = c === 'trai' ? -1 : 1, up = new T.Vector3(e, 0, 0).applyQuaternion(x.quaternion), ng = new T.Vector3(0, 1, 0).applyQuaternion(x.quaternion), z = new T.Vector3().crossVectors(up, ng).normalize(); o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(z.clone().negate(), up, ng)); if (c === 'ngang' || c === 'trai') o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(up, z, ng)); o.position.copy(x.position).addScaledVector(ng, 0.055).add(new T.Vector3(0, 0, 0.03).applyQuaternion(x.quaternion)); if (c === 'ngang' || c === 'trai') o.position.add(new T.Vector3(0, -0.05, 0).applyQuaternion(o.quaternion)); else o.position.addScaledVector(up, -0.07); }
  }
}
const khoMach = new WeakMap<TCanh, Map<string, { ds: Cu[]; m: Chang[] }>>(), khoNhan = new WeakMap<TCanh, number[][]>();
function layMach(c: TCanh, ds: Cu[], j: number, cach: number): Chang[] { let k = khoMach.get(c); if (!k) khoMach.set(c, (k = new Map())); const co = k.get(`${j}:${cach.toFixed(2)}`); if (co?.ds === ds) return co.m; const m = machDien(c, ds, j, cach); k.set(`${j}:${cach.toFixed(2)}`, { ds, m }); return m; }
function nhanCua(c: TCanh, j: number): number[] { let k = khoNhan.get(c); if (!k) khoNhan.set(c, (k = c.loi.map((l, q) => (c.tieng?.[q] ? choNhan(c.tieng[q], l[2]) : [])))); return k[j] ?? []; }
const THAN_MAT: Record<string, [number, number]> = { buon: [0.13, 0.1], khoc: [0.15, 0.12], met: [0.12, 0.07], tuc: [0.07, 0.03], so: [-0.07, -0.02], soc: [-0.08, -0.03], vui: [-0.03, -0.03], cuoi: [-0.03, -0.03], tutin: [-0.05, -0.05] };
/** Đặt các vai của cảnh tại giây lt. */
function datVai(p: TPhim, c: TCanh, lt: number, cu: Cu, m: KhungCau, kieu: KieuBa, st: SanKhau): Cho[] {
  const nv = c.nv.length ? c.nv : [], N = nv.length, dsCu = chiaCu(p, c, Math.max(0, p.canh.indexOf(c))), ra: Cho[] = [], l = c.loi[Math.min(m.cau, Math.max(0, c.loi.length - 1))], nguoiNoi = l && !laDan(l[1]) && m.noi ? l[0] : '';
  const xs = nv.map(v => (v.x - 0.5) * 2.6).map((x, i) => ({ x, i })).sort((a, b) => a.x - b.x), gian = kieu === 'dautron' ? 0.92 : 0.98; if (N === 2 && xs[1].x - xs[0].x < gian) { const g = (xs[0].x + xs[1].x) / 2; xs[0].x = g - gian / 2; xs[1].x = g + gian / 2; } if (N === 2 && xs[1].x - xs[0].x > 1.7) { const g = (xs[0].x + xs[1].x) / 2; xs[0].x = g - 0.8; xs[1].x = g + 0.8; } if (N === 3) xs.forEach((q, j) => { q.x = (j - 1) * 0.92; });
  const dat1 = (v: (typeof nv)[number], i: number, lt: number, thu: boolean): MauDau | undefined => {
    const d0 = p.dienVien.find(x => x.id === v.id); if (!d0) return undefined; const n = layNguoi(v.ao ? { ...d0, ao: v.ao } : d0, kieu), j = xs.findIndex(q => q.i === i), hat = bam(v.id) % 17;
    const chinh = cu.v === v.id, noi = nguoiNoi === v.id, ke = N > 1 ? xs.map((q, k) => ({ q, k })).filter(o => o.k !== j).sort((a, b) => Math.abs(a.q.x - xs[j].x) - Math.abs(b.q.x - xs[j].x))[0] : undefined, cach = ke ? Math.abs(ke.q.x - xs[j].x) : 0, benKe = ke ? Math.sign(ke.q.x - xs[j].x) || 1 : 0;
    // Mạch diễn: chặng đang diễn và hai chặng trước nó, trộn dần nên người không nhảy tư thế ở chỗ đổi cú máy.
    const mach = layMach(c, dsCu, i, cach), kC = changTai(mach, lt), ch = mach[kC], dtGoc = v.dt3 ?? v.dt ?? 'tho', ngoi = dtGoc === 'ngoi' || dtGoc === 'cuoi', dt = ch.dt, tay = ch.tay, rieng = ch.rieng, tg0 = (k: number) => lt - mach[k].t + 0.06;
    let x = xs[j].x, z = N === 3 && j === 1 ? -0.3 : 0, ry = N === 1 ? -x * 0.18 : N === 2 ? (j ? -0.78 : 0.78) : (1 - j) * 0.6; if (N === 1 && v.h === -1) ry = -0.5;
    if (DI.has(dt)) { const huong = v.h === -1 || x > 0.3 ? -1 : 1, tr = dt === 'chay' ? 2.2 : 1.12, q = Math.min(tr * c.dai, 5.2); ry = huong * 1.32; x = N === 1 ? huong * (lt / c.dai - 0.5) * q : x + huong * (lt / c.dai - 0.5) * q; z = N > 1 ? j * -0.35 : 0; }
    const ryG = ry, xG = x; let buoc = 0, trong = true;
    if (!DI.has(dt)) {
      const truoc = mach[kC - 1] ?? ch, kx = muotDi(tg0(kC) / tgBuoc(truoc, ch)), dx = truoc.dx + (ch.dx - truoc.dx) * kx, kh = muotDi(tg0(kC) / (Math.abs(ch.huong - truoc.huong) > 1 ? 0.8 : 0.5)), hg = truoc.huong + (ch.huong - truoc.huong) * kh; if (Math.abs(ch.dx - truoc.dx) > 0.07) buoc = Math.sin(Math.PI * kx) * Math.min(1, Math.abs(ch.dx - truoc.dx) / 0.25);
      if (N > 1) { x += benKe * dx; ry += hg >= 0 ? (benKe * 1.3 - ry) * hg : benKe * hg * 2.1; } else { z += dx; ry += hg < 0 ? hg * 2.6 : -ry * hg; }
      if (ch.ngoai) { const ra2 = ch.ngoai === 'ra', ben = N === 1 ? (v.h === -1 ? 1 : -1) : xs[j].x < 0 ? -1 : 1, q = tg0(kC), k = ra2 ? muotDi((q - 0.2) / 1.5) : 1 - muotDi(q / 1.25), di = Math.sin(Math.PI * Math.min(1, Math.max(0, k))); x += ben * 1.9 * k; buoc = Math.max(buoc, Math.min(1, di * 2.2)); const xoay = ra2 ? muotDi(q / 0.35) : 1 - muotDi((q - 0.85) / 0.45); ry += (ben * (ra2 ? 1.4 : -1.4) - ry) * xoay; trong = k < 0.6 || chinh; }
      else { const sau = mach.find((m, q) => q > kC && m.ngoai === 'vao'); if (sau && !mach.some((m, q) => q <= kC && m.rieng)) { x += (N === 1 ? (v.h === -1 ? 1 : -1) : xs[j].x < 0 ? -1 : 1) * 3; trong = false; } }
    }
    const haiTay = !!v.cam3 && HAI_TAY.has(v.cam3), tayV = (t0: string) => (haiTay && !DI.has(dt) && (t0 === 'buong' || (v.cam3 === 'loa' && (t0 === 'gio' || t0 === 'cao'))) ? 'be' : t0);
    const moLt = l && noi && c.tieng?.length === c.loi.length ? miengTai(c.tieng[Math.min(m.cau, c.loi.length - 1)], l[2], lt - c.tieng[Math.min(m.cau, c.loi.length - 1)].bd) : undefined, moN = moLt?.mo ?? m.mo ?? 0.5;
    const dangDung = chonDang(n, hat);
    const yc = (k: number) => { const h = mach[k], d = h.dt === 'tho' ? (ngoi ? 'ngoi' : noi ? 'noi' : 'tho') : h.dt; return tuThe({ dt: d, tay: tayV(h.tay), t: h.rieng ? tg0(k) : lt, hat, noi, mo: moN, cao: 1, coVat: v.cam3 ?? (chinh ? cu.vat : undefined), ngoi, dang: dangDung }, n.so); };
    let the = yc(Math.max(0, kC - 2)); for (let k = Math.max(0, kC - 2) + 1; k <= kC; k++) { const q = tg0(k) / mach[k].tg; the = q >= 1 ? yc(k) : tronMem(the, yc(k), q, mach[k].rieng ? daDien : muotDi); }
    const dung = !ngoi && !DI.has(dt) && !['nga', 'quy', 'nhay', 'nhac'].includes(dt);
    if (buoc > 0.02) { const d = tuThe({ dt: 'di', tay: 'buong', t: lt, hat, noi: false, mo: 0, cao: 1 }, n.so), e = buoc; the.chan = the.chan.map((q, k) => q.map((w, a) => w + (d.chan[k][a] - w) * e) as V3) as [V3, V3]; the.gon = [d.gon[0] * e, d.gon[1] * e]; the.hong[1] += (d.hong[1]) * e; if (ch.ngoai) the.tay = the.tay.map((q, k) => (q.ban === 'buong' ? { ...q, diem: q.diem.map((w, a) => w + (d.tay[k].diem[a] - w) * e) as V3 } : q)) as The['tay']; }
    // Đứng lâu thì dồn trọng tâm từ chân này sang chân kia, vai và hông nghiêng ngược nhau.
    if (dung) { const ng = DANG[dangDung].nghieng * (1 - Math.min(1, buoc * 3)), s = Math.sin(lt * 0.62 + hat * 1.3), d = Math.max(-1, Math.min(1, s * 2.2)) * 0.6 - 0.4; the.hong[0] += d * 0.03 * ng; the.hong[1] -= Math.abs(d) * 0.006 * ng; the.xoay[2] += d * 0.036 * ng; the.lung[2] -= d * 0.06 * ng; the.dau[2] += d * 0.02 * ng; }
    // Tâm trạng hiện ra ở cả thân: buồn thì sụp xuống, tức thì chồm tới, sợ thì ngả ra, vui thì ưỡn ngực.
    { const [l0, d0] = THAN_MAT[mach[Math.max(0, kC - 1)].mat || v.mat || ''] ?? [0, 0], [l1, d1] = THAN_MAT[ch.mat || v.mat || ''] ?? [0, 0], e = muotDi(tg0(kC) / 0.5); the.lung[0] += l0 + (l1 - l0) * e; the.dau[0] += d0 + (d1 - d0) * e; }
    const an = aiNoi(c, lt, laDan), huongToi = (ai: string): number => { if (!ai || N === 1) return 0; if (ai === v.id) return benKe * 0.1; const q = xs.findIndex(o => nv[o.i].id === ai); if (q < 0) return 0; const d = Math.sign(xs[q].x - xs[j].x); return N === 3 && j === 1 ? d * 0.6 : d * (N === 3 ? 0.3 : 0.16); };
    const nhin = huongToi(an.truoc) + (huongToi(an.nay) - huongToi(an.truoc)) * an.k, nghe = !!an.nay && an.nay !== v.id; if (!['quaylung', 'lac', 'ru', 'camdt'].includes(dt)) the.dau[1] += nhin;
    if (nghe) { the.lung[0] += 0.05 * an.k; the.dau[2] += an.hoi && an.con < 0.5 ? 0.1 * muotDi((0.5 - an.con) / 0.4) : 0; /* gật một cái khi người kia vừa dứt ý */ if (!rieng || lt - ch.t > 1) the.dau[0] += 0.13 * Math.max(0, Math.sin(Math.PI * kep((0.28 - an.con) / 0.5, 0, 1))); }
    if (noi && l && c.tieng?.length === c.loi.length) { const t = c.tieng[Math.min(m.cau, c.loi.length - 1)], q = lt - t.bd; for (const x0 of nhanCua(c, Math.min(m.cau, c.loi.length - 1))) { const e = (q - x0 + 0.14) / 0.46; if (e > 0 && e < 1) { const w = e < 0.3 ? -0.45 * Math.sin((e / 0.3) * Math.PI) : Math.sin(((e - 0.3) / 0.7) * Math.PI); the.dau[0] += 0.1 * w; the.lung[0] += 0.03 * w; if (tay !== 'khoanh' && tay !== 'hong') the.tay[1].diem[1] -= 0.09 * w; } } }
    // Lấy hơi ngay trước khi mở lời.
    { const jn = c.tieng?.length === c.loi.length ? c.loi.findIndex((q, k) => q[0] === v.id && !laDan(q[1]) && c.tieng![k].bd > lt && c.tieng![k].bd - lt < 0.3) : -1; if (jn >= 0) { const e = Math.sin(Math.PI * kep(1 - (c.tieng![jn].bd - lt) / 0.3, 0, 1)); the.lung[0] -= 0.05 * e; the.dau[0] -= 0.05 * e; } }
    if (thu) return { y: ry + the.xoay[1] + the.lung[1] + the.dau[1], p: the.dau[0] + the.lung[0], x };
    const nay: MauDau = { y: ry + the.xoay[1] + the.lung[1] + the.dau[1], p: the.dau[0] + the.lung[0], x }, lac = TOC_DONG.has(d0.kieu ?? '') ? treToc(q => dat1(v, i, Math.max(0, lt - q), true) ?? nay, nay) : undefined;
    n.g.position.set(x, 0, z); n.g.rotation.y = ry; datThe(n, the, lac); n.g.visible = true; if (n.g.parent !== st.nguoi) st.nguoi.add(n.g);
    const mat = ch.mat || (noi && l ? matTheoLoi(l[1]) : undefined) || (nghe && l && m.tiLe > 0.22 ? DAP[matTheoLoi(l[1]) ?? ''] : undefined) || v.mat, chu = (lt + hat * 0.37) % 3.3, nham = chu < 0.13 ? 1 - Math.abs(chu - 0.065) / 0.065 : 0, liec = Math.sin(Math.floor((lt + hat) / 1.7) * 2.3 + hat), doiMat = ch.mat && Math.abs(lt - ch.t) < 0.07;
    datMat(n, { net: mat, mo: noi ? Math.min(1, moLt ? moLt.mo : (m.mo ?? 0.3 + 0.3 * Math.abs(Math.sin(lt * 17))) * 1.25) : 0, rong: moLt?.rong ?? 1, kin: noi && !!moLt?.kin, noi, nham: doiMat || (nghe && m.tiLe > 0.2 && m.tiLe < 0.24) || nham > 0.4 ? 1 : nham > 0.05 ? 0.5 : 0, liecX: kep(N > 1 ? (an.nay || an.truoc ? nhin * 3.1 : benKe * 0.45) : dt === 'camdt' ? 0 : liec * 0.5, -0.6, 0.6), liecY: dt === 'camdt' || dt === 'go' || dt === 'nhan' ? -0.7 : 0 });
    // Tay đang làm việc khác thì thùng đặt xuống sàn, đồ nhỏ cất đi, không để đồ che mặt.
    const lon = DUOI_SAN.has(v.cam3 ?? ''), ban = !!v.cam3 && (lon ? true : v.cam3 === 'hop' ? !['be', 'buong', 'gio'].includes(tay) : haiTay && ['om', 'bit', 'vuot', 'chitroi', 'giat', 'chong', 'khoanh', 'hong', 'nghe'].includes(tay)), vat = ban ? undefined : v.cam3, go = dt === 'go', dang = go ? [] : dt === 'nhac' ? [{ id: 'tadon', cach: 'don' }] : dt === 'tapta' ? [{ id: 'ta', cach: 'ngang' }, { id: 'ta', cach: 'trai' }] : dt === 'camdt' || dt === 'goidt' ? [{ id: 'dt', cach: 'dt' }] : dt === 'demtien' ? [{ id: 'tien', cach: 'giua' }] : vat ? [{ id: vat, cach: vat === 'dt' ? 'dt' : HAITAY.has(tay) || dt === 'be' || HAI_TAY.has(vat) ? 'giua' : vat === 'ta' ? 'ngang' : 'tay' }] : [];
    vatTay(n, dang); datVatTay(n); for (const o of n.cam) o.visible = true; n.g.updateMatrixWorld(true);
    const L = (k: number) => new T.Vector3().setFromMatrixPosition(n.x.b[k].matrixWorld), dau = L(4); dau.y += (n.so.tamDau - 0.01) * n.cao; ra.push({ n, id: v.id, x: trong && !ch.ngoai ? x : xG, z, ry, ryG, ryM: ch.ngoai || ch.huong < 0 || DI.has(dt) ? ryG : ryG + (ry - ryG) * 0.9, trong, H: (n.so.dau + n.so.tamDau + n.so.R) * n.cao, dau, nguc: L(2), tay: dang.some(x => x.cach === 'giua') || go ? L(7).add(L(10)).multiplyScalar(0.5) : L(10), chan: L(13).add(L(16)).multiplyScalar(0.5) });
    // Gõ máy thì kê bàn dưới tay, máy tính quay mặt về người.
    if (go) { const h1 = L(7), h2 = L(10), gx = Math.sin(ry), gz = Math.cos(ry), y2 = Math.min(h1.y, h2.y) - 0.035, bn = taoVatNho('ban'), lp = taoVatNho('laptop'), tx = (h1.x + h2.x) / 2, tz = (h1.z + h2.z) / 2; bn.scale.set(0.95, y2 / 0.745, 0.95); bn.rotation.y = ry; bn.position.set(tx + gx * 0.2, 0, tz + gz * 0.2); lp.rotation.y = ry + Math.PI; lp.position.set(tx + gx * 0.1, y2, tz + gz * 0.1); st.phu.add(bn, lp); }
    if (lon) datSan(st, v.cam3!, x + (x > 0.2 ? 0.62 : -0.62), z, lt);
    if (ban && v.cam3 === 'hop') { const o = taoVatNho('hop'); o.position.set(x + Math.cos(ry) * 0.42 + Math.sin(ry) * 0.12, 0, z - Math.sin(ry) * 0.42 + Math.cos(ry) * 0.12); o.rotation.y = ry + 0.35; st.phu.add(o); }
    if (ngoi || dt === 'ngoi' || dt === 'cuoi') { const g = taoVatNho('ghe'); g.position.set(x - Math.sin(ry) * 0.06, 0, z - Math.cos(ry) * 0.06); g.scale.setScalar((n.kieu === 'dautron' ? 0.6 : 0.96) * n.cao); st.phu.add(g); }
    return undefined;
  };
  nv.forEach((v, i) => { dat1(v, i, lt, false); });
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
interface Goc { vt: any; nhin: any; f: number; giu: Cho[]; chen: boolean; chan: any[]; anDich: any }
function gocMay(cu: Cu, ds0: Cho[], lt: number, W: number, H: number): Goc {
  const ds = ds0.filter(x => x.trong || x.id === cu.v);
  const asp = W / H, f = asp < 0.8 ? 34 : 30, tg = Math.tan((f * Math.PI) / 360), k = kep((lt - cu.bd) / Math.max(0.4, cu.kt - cu.bd), 0, 1), dem = cu.so, trai = dem % 2 ? 1 : -1, c0 = ds.find(x => x.id === cu.v) ?? ds[0];
  let nhin = new T.Vector3(0, 1.1, 0), cao = 3.2, huong = 0.14 * trai, doc = 0.06, rong = 0;
  if (c0) {
    const co = cu.co, h = c0.H, D = c0.dau, R = c0.n.so.R * c0.n.cao, gt = c0.ryM * 0.66; nhin = D.clone(); huong = gt + 0.2 * trai;
    if (co === 'toan') { nhin.set(c0.x, h * 0.54, c0.z); cao = h * 1.5; huong = gt * 0.5 + 0.22 * trai; rong = h * 0.75; }
    else if (co === 'noi') { const xs = ds.map(x => x.x), a = Math.min(...xs), b = Math.max(...xs); nhin.set((a + b) / 2, h * (0.92 - 0.2 * k), c0.z - 0.4); cao = h * 2.15; rong = b - a + h * 0.9; huong = 0.3 * trai * (1 - 0.5 * k); doc = 0.2 - 0.12 * k; }
    else if (co === 'hai') { const cham = ['vovai', 'battay', 'dua'].includes(cu.dt ?? ''), xs = (cham && ds.length > 2 ? [...ds].sort((p, q) => Math.abs(p.x - c0.x) - Math.abs(q.x - c0.x)).slice(0, 2) : ds).map(x => x.x), a = Math.min(...xs), b = Math.max(...xs); nhin.set((a + b) / 2, h * 0.66, 0); cao = h * 0.98; rong = b - a + R * 4.3; huong = 0.16 * trai; }
    else if (co === 'trung') { nhin.y = D.y - R * 1.35; cao = R * 6.1; }
    else if (co === 'can') { nhin.y = D.y - R * 0.32; cao = R * 3.7; rong = R * 2.35; }
    else if (co === 'sieu') { nhin.y = D.y + R * 0.02; cao = R * 1.75; rong = R * 1.5; huong = c0.ryM + 0.12 * trai; }
    else if (co === 'nghieng') { nhin.y = D.y - R * 0.4; cao = R * 4.2; huong = c0.ryM + (ds.length > 1 ? 0.8 : 1.05) * (c0.ryG > 0 ? -1 : c0.ryG < 0 ? 1 : trai); }
    else if (co === 'thap') { nhin.y = D.y - R * 0.9; cao = R * 6.4; doc = -0.42; }
    else if (co === 'cao') { nhin.y = D.y - R * 1.4; cao = R * 7.4; doc = 0.62; }
    else if (co === 'lung') { nhin.y = D.y - R * 0.9; cao = R * 6.6; huong = c0.ryG + Math.PI - 0.5 * trai; doc = 0.16; }
    else if (co === 'tay') { nhin.copy(c0.tay); cao = R * 2.7; doc = 0.24; huong = c0.ryG + 0.35 * trai; }
    else if (co === 'chan') { nhin.copy(c0.chan); nhin.y += 0.1; cao = R * 3.1; doc = 0.12; huong = c0.ryG + 0.6 * trai; }
    else if (co === 'quavai') { const o = ds.filter(x => x !== c0).sort((a, b) => Math.abs(a.x - c0.x) - Math.abs(b.x - c0.x))[0]; if (o) { const v = new T.Vector3(o.dau.x - D.x, 0, o.dau.z - D.z).normalize(), ng = new T.Vector3(v.z, 0, -v.x).multiplyScalar(c0.x < o.x ? -1 : 1); const r2 = o.n.so.R * o.n.cao, vt = o.dau.clone().addScaledVector(v, r2 * (5.4 - 0.4 * k)).addScaledVector(ng, r2 * (asp < 0.8 ? 3.3 : 3.7)); vt.y += r2 * 0.45; const nx = asp < 0.8 ? 0.3 : 0.5; return { vt, nhin: new T.Vector3(D.x + (o.dau.x - D.x) * nx * 0.5 - ng.x * R * 0.1, D.y - R * 0.7, D.z + (o.dau.z - D.z) * nx * 0.5), f: asp < 0.8 ? 40 : f, giu: [c0, o], chen: true, chan: [D], anDich: D }; } nhin.y = D.y - R * 0.9; cao = R * 6; huong = c0.ryG + Math.PI - 0.55; }
  } else { nhin.set(0.4 * trai, 1.5, -1.5); cao = 3.6; }
  cao = Math.max(cao, rong / asp); const dai = Math.min(1, Math.max(0, (cu.kt - cu.bd - 0.7) / 1.3)), em = k * k * (3 - 2 * k), loi = cu.co === 'hai' && ds.length > 1 ? 3 : dem % 5, rieng = !['sieu', 'tay', 'chan', 'lung', 'noi'].includes(cu.co);
  // Cú dài thì máy đi thật: vòng quanh người, trượt ngang, hạ cần, lia từ người này sang người kia. Cú ngắn chỉ nhích nhẹ kẻo rối.
  let d = (cao / (2 * tg)) * (1.03 - 0.06 * em * (dem % 3 === 2 ? -1 : 1));
  if (rieng && dai > 0) { if (loi === 1) huong += 0.34 * trai * (em - 0.5) * dai; else if (loi === 2) { doc += 0.2 * (1 - em) * dai; d *= 1 + 0.1 * (1 - em) * dai; } else if (loi === 3) { const l = (em - 0.5) * cao * asp * (cu.co === 'hai' ? 0.09 : 0.12) * dai * (cu.co === 'hai' && c0 ? (c0.x > nhin.x ? 1 : -1) : trai); nhin.x += Math.cos(huong) * l; nhin.z -= Math.sin(huong) * l; } else if (loi === 4) d *= 1.09 - 0.18 * em * dai; }
  huong += 0.035 * trai * (k - 0.5) + Math.sin(lt * 1.3 + dem) * 0.004; doc += Math.sin(lt * 1.7 + dem) * 0.003; if (asp < 0.8 && !['sieu', 'tay', 'chan', 'toan', 'noi'].includes(cu.co)) nhin.y -= cao * 0.045;
  const vt = new T.Vector3(Math.sin(huong) * Math.cos(doc), Math.sin(doc), Math.cos(huong) * Math.cos(doc)).multiplyScalar(d).add(nhin); vt.y = Math.max(0.14, vt.y);
  const rong2 = cu.co === 'hai' || cu.co === 'toan' || cu.co === 'noi'; return { vt, nhin, f, giu: c0 ? [c0] : [], chen: !rong2, chan: ds.length ? ds.map(x => x.dau).concat([nhin]) : [nhin], anDich: c0 && !rong2 ? c0.dau : nhin };
}
/** Đặt máy. Cú nối thì máy trôi vòng từ góc cũ sang góc mới quanh người, không cắt ngang qua mặt. */
function datMay(cu: Cu, truoc: Cu | undefined, ds: Cho[], lt: number, W: number, H: number, st: SanKhau): number {
  const g = gocMay(cu, ds, lt, W, H); let { vt, nhin, f } = g, dang = 1;
  if (cu.noi && truoc && lt - cu.bd < cu.tg!) {
    const q = kep((lt - cu.bd) / cu.tg!, 0, 1); dang = cu.noi === 'lia' ? (q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2) : muotDi(q); const a = gocMay(truoc, ds, lt, W, H), cau = (g0: Goc) => { const v = g0.vt.clone().sub(g0.nhin), d = v.length(); return { d, h: Math.atan2(v.x, v.z), u: Math.asin(v.y / d) }; }, A = cau(a), B = cau(g); let dh = B.h - A.h; while (dh > Math.PI) dh -= 2 * Math.PI; while (dh < -Math.PI) dh += 2 * Math.PI;
    const h = A.h + dh * dang, u = A.u + (B.u - A.u) * dang, d = Math.exp(Math.log(A.d) + (Math.log(B.d) - Math.log(A.d)) * dang) * (cu.noi === 'lia' ? 1 + 0.1 * Math.sin(Math.PI * dang) : 1); nhin = a.nhin.clone().lerp(g.nhin, dang); vt = new T.Vector3(Math.sin(h) * Math.cos(u), Math.sin(u), Math.cos(h) * Math.cos(u)).multiplyScalar(d).add(nhin); vt.y = Math.max(0.14, vt.y); f = a.f + (g.f - a.f) * dang;
  }
  mayQuay.fov = f; mayQuay.aspect = W / H; mayQuay.position.copy(vt); mayQuay.lookAt(nhin); mayQuay.updateProjectionMatrix(); mayQuay.updateMatrixWorld(true); anChan(st, vt, g.chan); if (cu.co === 'quavai' && g.giu[1]) for (const o of g.giu[1].n.cam) o.visible = false; /* đồ trên tay người đứng trước máy không được che mặt người đang quay */ if (['can', 'sieu', 'nghieng'].includes(cu.co)) for (const x of ds) if (x.id === cu.v) for (const o of x.n.cam) if (HAI_TAY.has((o as any).ma)) o.visible = false; /* cận mặt: món to cầm hai tay dễ đưa lên che mặt người nói */ if (g.giu.length) anNguoi(st, vt, g.anDich, cu.noi ? ds.filter(x => g.giu.includes(x) || x.id === truoc?.v) : g.giu, g.chen);
  return dang;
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
    else if (loai === 'khach') { // khách đứng xem hàng phía sau: nhích qua lại, lúc ngó kệ lúc ngó sang người nói
      const x = [-1.2, -0.42, 0.5, 1.3][i] + Math.sin(t * 0.5 + i * 2) * 0.1, nho = Math.sin(t * 0.7 + i * 1.7) > 0; datThe(n, tuThe({ dt: i % 2 ? 'gat' : '', tay: ['nguc', 'chi', 'xoe', 'hong'][i], t: t + i * 0.9, hat: i, noi: false, mo: 0, cao: 1 }, n.so)); n.g.position.set(x, 0, [-1.15, -1.75, -1.7, -1.1][i]); n.g.rotation.y = [0.9, 0.5, -2.4, -0.8][i] + (nho ? 0.12 : -0.12); vatTay(n, i === 0 || i === 3 ? [{ id: 'aothun', cach: 'giua' }] : []); datVatTay(n); }
    else { const h = i % 2 ? -1 : 1, v = 0.95 + i * 0.12, x = ((((t * v * h + i * 5.3) % 18) + 27) % 18) - 9; datThe(n, tuThe({ dt: 'di', tay: 'buong', t: t + i, hat: i, noi: false, mo: 0, cao: 1 }, n.so)); n.g.position.set(x, 0, [-1.75, -2.1, 3.4, 5.9][i]); n.g.rotation.y = h * Math.PI / 2; vatTay(n, []); /* bỏ tạ còn cầm từ cảnh phòng tập */ }
    datMat(n, { net: 'vui', mo: 0, noi: false, nham: 0, liecX: 0, liecY: 0 }); n.g.visible = true; if (n.g.parent !== st.nguoi) st.nguoi.add(n.g);
  });
}
// ---------- Cú chèn đồ vật ----------
/** Mặt bàn vân gỗ dưới món đồ. Mỗi nơi một màu gỗ, quay lại nơi cũ vẫn đúng cái bàn cũ. */
const MAU_BAN = ['#B9783F', '#8C5A3A', '#D9B07A', '#A9714B'], khoBan = new Map<string, any>();
const banChen = (mau: string) => { let b = khoBan.get(mau); if (!b) { b = new T.Mesh(new T.BoxGeometry(1, 1, 1), vl('#ffffff', { map: matGo(mau) })); khoBan.set(mau, b); } return b; };
/** Cận một món ngay tại nơi đang diễn ra chuyện: món nhỏ đặt trên bàn trước mặt người, món to đứng dưới sàn, người và nơi chốn mờ phía sau. Trả chỗ máy phải nét. */
function datChen(st: SanKhau, cu: Cu, tam: number, lt: number, W: number, H: number, mauBan: string): any {
  const id = cu.vat ?? 'dt', q = Math.max(0, lt - cu.bd), san = DUOI_SAN.has(id), o = taoVatNho(id), co = coVat3(id), s = san ? 1 : Math.min(2.1, 0.3 / co), lon = co * s, asp = W / H, ben = cu.so % 2 ? 1 : -1, z = san ? 1.1 + lon / 2 : 1.25, y0 = san ? 0 : 0.74;
  const roi = san ? 0 : Math.exp(-q * 7) * Math.abs(Math.cos(q * 13)) * 0.16; o.scale.setScalar(s); o.position.set(tam, y0 + roi, z); o.rotation.set(0, (san ? -0.7 * ben : -0.35) + q * (san ? 0.05 : 0.16), 0); if (id === 'dt') { o.rotation.set(-0.35, 0.25 + q * 0.12, 0); o.position.y += 0.02; } st.phu.add(o);
  if (!san) { const b = banChen(mauBan); b.scale.set(1.9, 0.06, 1.0); b.position.set(tam, y0 - 0.03, z + 0.02); b.receiveShadow = b.castShadow = true; st.phu.add(b); }
  const h = new T.Box3().setFromObject(o), cy = Math.max(0.05, (h.max.y - roi - y0) / 2), d = (Math.max(asp < 0.8 ? 0.62 : 0.48, 0.5 / asp) * Math.max(1, lon / 0.34)) / (2 * Math.tan(Math.PI / 12)) * (1.03 - 0.07 * kep(q, 0, 2.5) / 2.5), g = san ? 0.16 : 0.4, x = 0.16 * ben + 0.05 * ben * kep(q, 0, 2.5);
  mayQuay.fov = 30; mayQuay.aspect = asp; mayQuay.position.set(tam + d * x, y0 + cy + d * g, z + d * 0.95); mayQuay.lookAt(tam, y0 + cy + lon * (asp < 0.8 ? -0.08 : 0.1), z); mayQuay.updateProjectionMatrix(); mayQuay.updateMatrixWorld(true); const dich = new T.Vector3(tam, y0 + cy, z); anChan(st, mayQuay.position, [dich]); return dich;
}
// ---------- Màn hình điện thoại ----------
function veManHinh(c: Ctx, W: number, H: number, canh: TCanh, lt: number, bd: number) {
  const h = canh.hinh, muc = h?.muc ?? [], co = Math.min(W, H * 0.62), x = (W - co * 0.86) / 2, w = co * 0.86, y = H * (W < H ? 0.08 : 0.05), hh = W < H ? H * 0.8 : H * 0.9; c.fillStyle = 'rgba(24,16,26,.3)'; c.fillRect(0, 0, W, H);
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
  if (!mayVe()) return false; void tocCua; const kieu = (p.dang3 ?? p.baChieu!) as KieuBa, st = san(), ds = chiaCu(p, c, i), bo = boChat(p.chat3), dien = ds.find(x => lt >= x.bd && lt < x.kt) ?? ds.at(-1)!, dsM = chiaMay(p, c, i), cu = dsM.find(x => lt >= x.bd && lt < x.kt) ?? dsM.at(-1)!, ma = bc3Cua(c), sieuMau = Math.max(W, H) > 1500 ? 1.3 : 1.7; dungVat = {}; for (const a of khoVat.values()) for (const v of a) v.parent?.remove(v);
  const tr = layCanh(ma), a = ANH[c.gio === 'dem' && !tr.trong ? 'demnha' : c.gio ?? (tr.trong ? 'ngay' : 'trongnha')] ?? ANH.ngay; let anh: HTMLCanvasElement | null = null, dsV: Cho[] = [], coCua = false; const toiTroi = c.gio === 'dem', sangXien = c.gio === 'sang' || c.gio === 'hoanghon';
  {
    if (st.ma !== ma || !st.canh) { if (st.canh) st.sc.remove(st.canh); st.canh = tr.g; st.sc.add(tr.g); st.ma = ma; } const vk = (a.bt && tr.trong && !tr.giuTroi ? a.bt : tr.troi).join(); if ((st.vom as any)?.vk !== vk) { if (st.vom) st.sc.remove(st.vom); st.vom = vomTroi(vk.split(',') as [string, string]); st.vom.vk = vk; st.sc.add(st.vom); }
    for (const k of tr.kinh) { k.emissive?.set('#ffffff'); k.emissiveIntensity = 0.25; k.color.set(c.gio === 'dem' ? '#3b4a86' : c.gio === 'hoanghon' ? '#ffb98a' : '#ffffff'); }
    for (const g of st.nguoi.children) g.visible = false; st.phu.clear(); st.troi.color.set(kieu === 'dautron' && (c.gio !== 'dem' || !tr.trong) ? '#f1ecff' : a.troi); st.troi.groundColor.set(kieu === 'dautron' ? '#a99be0' : a.dat); st.troi.intensity = a.kt; if (bo.mauTroi) { st.troi.color.set(bo.mauTroi); st.troi.groundColor.set(bo.mauDat!); } st.nang.color.set(bo.mauNang ?? (kieu === 'dautron' && a.bt && c.gio === 'hoanghon' ? '#ffe6cc' : a.nang)); st.troi.intensity = a.kt * bo.troi; st.nang.intensity = a.k * bo.nang;
    // Chất hình thường dùng bộ đèn theo giờ; chất có bảng màu riêng giữ cách cũ.
    const bd = KHONG_SAC.has(p.chat3 ?? '') || tr.giuTroi ? undefined : boDen(c.gio ?? (tr.trong ? 'ngay' : 'trongnha'), tr.trong), huong: V3 = bd?.huong ?? [3.2, 6.4, 4.6];
    if (bd) { const t2 = kieu === 'dautron' ? 1.08 : 1; if (!bo.mauTroi) { st.troi.color.set(bd.troi); st.troi.groundColor.set(bd.dat); } if (!bo.mauNang) st.nang.color.set(bd.nang); st.troi.intensity = bd.kt * bo.troi * t2; st.nang.intensity = bd.k * bo.nang; for (const k of tr.kinh) { k.color.set(bd.kinh[0]); k.emissive?.set(bd.kinh[0]); k.emissiveIntensity = bd.kinh[1]; } }
    // Đèn viền phía sau: ngày thì hắt vàng nhẹ, tối thì xanh lạnh hoặc màu bảng hiệu, tách người khỏi nền.
    st.sau.color.set(SAU[ma] ?? (toiTroi ? '#7fa2ff' : '#ffd9a8')); st.sau.intensity = (toiTroi ? 1.5 : SAU[ma] ? 1.1 : 0.45) * (p.chat3 === 'neon' || p.chat3 === 'giaycat' ? 0.3 : 1); st.sau.position.set(-4, 3.2, -5); if (bd) { if (!SAU[ma]) st.sau.color.set(bd.vien); st.sau.intensity = Math.max(SAU[ma] ? 1.1 : 0, bd.kv); } st.den.color.set(bd?.den ?? '#fff'); st.den.intensity = bd ? bd.kd * (bo.mauTroi ? 0.6 : 1) * (kieu === 'dautron' && toiTroi ? 1.2 : 1) : 0;
    // Cảnh buồn, căng: bớt ánh sáng trời, tăng đèn viền, để mặt có mảng tối mảng sáng thật chứ không chỉ tối đều.
    const sac = KHONG_SAC.has(p.chat3 ?? '') ? undefined : nhatBot(sacTai(c, ds, lt), tr.trong && !toiTroi ? 0.65 : 1); if (sac) { const k = Math.max(0, sac.nen - 0.2); st.troi.intensity *= 1 - 0.62 * k; st.nang.intensity *= 1 - 0.22 * k; st.den.intensity *= 1 - 0.25 * k; st.sau.intensity += 1.5 * k; if (sac.am < 0) { st.nang.color.lerp(new T.Color('#dfe6ff'), -sac.am * 0.75); st.troi.color.lerp(new T.Color('#b9c8ff'), -sac.am * 0.5); st.den.color.lerp(new T.Color('#e4e9ff'), -sac.am * (toiTroi ? 0.35 : 0.6)); st.sau.color.lerp(new T.Color('#9db8ff'), -sac.am * 0.7); } else st.sau.color.lerp(new T.Color('#ffc27a'), sac.am * 0.5); }
    const ltv = bo.nhip ? Math.max(cu.bd, Math.floor(lt * bo.nhip) / bo.nhip) : lt; dsV = datVai(p, c, ltv, dien, m, kieu, st); nguoiQua(kieu, tr.qua === 'tap' ? (dsV.length > 1 ? 'tap' : '') || tr.qua : c.dong3 ? 'khach' : tr.qua, ltv + i * 3.7, st, laXua(p, c));
    if (c.dv?.length) { const g = c.dv.slice(0, 3); g.forEach((v, j) => { const o3 = taoVatNho(v.id); o3.position.set((v.x - 0.5) * 3.4, 0, -0.9 - j * 0.1); o3.scale.setScalar(v.s * 1.6); st.phu.add(o3); }); }
    // Đồ của cảnh: món to và con vật đứng dưới sàn, món nhỏ đặt trên bàn cạnh đó.
    (c.dv3 ?? []).filter(v => !c.nv.some(q => q.cam3 === v)).forEach((v, j) => { const xs = dsV.map(q => q.x), ben = j % 2 ? -1 : 1, x = ben > 0 ? Math.max(0, ...xs) + 0.8 + (j > 1 ? 0.8 : 0) : Math.min(0, ...xs) - 0.8 - (j > 1 ? 0.8 : 0); if (DUOI_SAN.has(v)) datSan(st, v, x, 0, lt); else { const b = taoVatNho('ban'), o3 = taoVatNho(v), s = kieu === 'dautron' ? 0.62 : 0.85; b.position.set(x, 0, -0.55); b.scale.set(0.7, s, 0.8); o3.position.set(x, 0.745 * s, -0.5); o3.rotation.y = -0.3; st.phu.add(b, o3); } });
    const tam = dsV.length ? dsV.reduce((q, x) => q + x.x, 0) / dsV.length : 0, rg = tr.trong ? 7 : 5; st.nang.position.set(tam + huong[0] * 1.15, 0.6 + huong[1] * 1.15, huong[2] * 1.15); st.nang.target.position.set(tam, 0.6, 0); if (bd) { const nua = Math.max(0, ...dsV.map(x => Math.abs(x.x - tam))) + 1.35, [dx, dy, dz] = bd.cho, xa = 1 + Math.max(0, nua - 1.6) * 0.35; st.den.position.set(tam + dx * xa, dy * xa, dz * xa); st.den.target.position.set(tam, 0.95, 0); st.den.angle = Math.min(1.1, Math.atan(nua / st.den.position.distanceTo(st.den.target.position)) * 1.45); } st.den.shadow.autoUpdate = !!bd; Object.assign(st.nang.shadow.camera, { left: -rg, right: rg, top: rg, bottom: -rg, near: 0.5, far: 24 }); st.nang.shadow.camera.updateProjectionMatrix(); coCua = !tr.trong && c.gio !== 'dem' && !KHONG_CUA.has(ma); bongCua(st, tam, lt, coCua, huong);
    const cuT = dsM[dsM.indexOf(cu) - 1], chen = cu.co === 'vat' ? datChen(st, cu, tam, lt, W, H, MAU_BAN[bam(ma) % MAU_BAN.length]) : null, dang = chen ? 1 : datMay(cu.co === 'manhinh' ? { ...cu, co: 'trung' } : cu, cuT, dsV, lt, W, H, st), moCu = ((MO_CU[cu.co] ?? 0) * dang + (cu.noi && cuT ? MO_CU[cuT.co] ?? 0 : 0) * (1 - dang)); const gan = tr.trong && !tr.giuTroi && !cu.noi && ['toan', 'hai'].includes(cu.co) && dsV.length > 0 && cu.so % 2 === 0; if (gan) tienCanh(st, mayQuay, cu, ['#3F9B4B', '#5BB864', '#2F7D45']); st.vom.position.copy(mayQuay.position); st.sc.updateMatrixWorld(true); datChatLieu({ ...bo.lieu, son: bo.lieu.phang ? 0 : 1 }); const hk = { ...HK[kieu], ...bo.hk, ...(!p.chat3 || p.chat3 === 'hoathinh' ? { khe: 0.6 } : {}) }, dn = dsV.find(x => x.id === cu.v) ?? dsV[0], tieu = chen ? mayQuay.position.distanceTo(chen) : cu.co === 'manhinh' ? 0.5 : dn ? mayQuay.position.distanceTo(cu.co === 'tay' ? dn.tay : cu.co === 'chan' ? dn.chan : dn.dau) : 5;
    // Tia nắng vào từ phía mặt trời: chỗ nắng chiếu trên khung, đi theo máy khi máy xoay.
    const nx = new T.Vector3(huong[0], 0, huong[2]).normalize().dot(new T.Vector3(1, 0, 0).applyQuaternion(mayQuay.quaternion)) > 0 ? 1.02 : -0.02;
    anh = veRa(st.sc, mayQuay, W, H, { ...hk, tieu, mo: chen ? 36 * Math.max(0.5, bo.mo) : cu.co === 'manhinh' ? 30 : Math.max(gan ? 3.2 : 0, moCu * bo.mo * (dsV.length ? 1 : 0)), suong: tr.trong && !tr.giuTroi && !['neon', 'truyentranh', 'giaycat'].includes(p.chat3 ?? '') ? (toiTroi ? 0.3 : 0.42) : 0, suongTu: tieu + 5, suongDen: tieu + 34, mauSuong: (st.vom as any).vk.split(',')[1], san: tr.trong ? Math.max(bo.hk.san ?? 0, p.chat3 === 'giaycat' || p.chat3 === 'truyentranh' || p.chat3 === 'datset' ? 0 : SAN_BONG[ma] ?? 0) : (bo.hk.san ?? 0) * (p.chat3 === 'neon' ? 1 : 0.35), tia: (sangXien ? 0.3 : 0) * bo.tia * (sac ? kep(1.15 - 1.5 * sac.nen, 0, 1) : 1), mauTia: c.gio === 'hoanghon' ? [1, 0.55, 0.25] : [1, 0.86, 0.58], cua: [nx, 1.12], ...(!sac ? {} : { sac: bd ? { ...sac, nen: sac.nen + bd.nen } : sac, tamMat: matTren(chen || cu.co === 'manhinh' ? undefined : dn) }), phu: hk.phu.map((v, j) => v * (bd ? bd.phu[j] : kieu === 'dautron' ? 1 + (a.phu[j] - 1) * 0.35 : a.phu[j])) as V3 }, Math.floor(lt * 8) * 0.37, sieuMau);
  }
  if (anh) { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; chepKhung(ctx, anh, W, H, dien.hu, lt - dien.bd, dien.kt - dien.bd); }
  if (cu.co === 'manhinh') veManHinh(ctx, W, H, c, lt, cu.bd);
  let dauM: DauM | null = null;
  // Khung chọn cho màn Dựng phim: bám theo mặt và thân từng vai.
  let mat = 0.4; if (anh && dsV.length) for (const v of dsV) { const g = v.dau.clone().project(mayQuay), r = v.n.so.R * v.n.cao, q = v.dau.clone(); q.y += r; q.project(mayQuay); const x = (g.x * 0.5 + 0.5) * W, y = (0.5 - g.y * 0.5) * H, b = Math.abs(q.y - g.y) * 0.5 * H; if (v.id === dien.v || dsV.length === 1) { mat = y / H; if (g.z < 1) dauM = { x, y, r: b }; } if (g.z < 1) o.hop?.push({ k: v.id, x: x - b * 1.6, y: y - b * 1.3, w: b * 3.2, h: b * 6 }); }
  if (anh && coCua) veBuiNang(ctx, W, H, lt + i * 5);
  if (anh && cu.co !== 'vat') { if (c.troi3 && (tr.trong || ['hoaroi', 'nang', 'domdom'].includes(c.troi3))) veTroi3(ctx, c.troi3, lt + i * 2.3, W, H); if (c.mua && tr.trong) veMua(ctx, W, H, lt + i); }
  if (dien.hu && cu.co !== 'manhinh') veHU(ctx, dien.hu, lt - dien.bd, dien.kt - dien.bd, W, H, dauM, dien.so);
  const nh = c.chu.find(x => x.k !== 'cg'); if (nh && lt < 2.6 && cu.co !== 'manhinh') veNhan3(ctx, nh.t, W, H, lt, kieu);
  if (o.phuDe !== false && (p.phuDe3 ?? kieu === 'doithuong') && c.loi.length) { const cau = c.loi[Math.min(m.cau, c.loi.length - 1)][2]; vePhuDe3(ctx, cau, m, W, H, W < H ? (cu.co === 'manhinh' ? 0.8 : cu.co === 'sieu' || cu.co === 'vat' ? 0.83 : mat > 0.52 ? 0.2 : 0.68) : 0.86); }
  return true;
}
void bien;
