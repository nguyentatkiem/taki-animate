// Kiểu vẽ "Dẻo biểu cảm": đầu to tròn, thân hạt đậu, tay chân là đường cong mảnh, mắt có lòng trắng biết liếc, mặt xoay nghiêng, có dáng quay lưng.
// Mọi hình đều vẽ bằng công thức ở đây, không dùng ảnh. Các kiểu vẽ khác không đổi.
import { KHO } from '../kho';
import type { TDienVien } from '../schema';
import { doThan, MAU_PK, type KieuNV, type Mat } from './da';
import type { Diem, KhauHinh, Khop, TiLe } from './xuong';

const f = (n: number) => Math.round(n * 10) / 10;
type Mieng = 'cuoi' | 'cuoito' | 'thang' | 'meu' | 'gon' | 'nghien' | 'tron' | 'trondai' | 'nhech' | 'khoc';
type KieuMat = 'thuong' | 'to' | 'cuoi' | 'nham' | 'chiu' | 'lim' | 'cham' | 'tien' | 'sao';
/** Một nét mặt: mắt trái, mắt phải, chân mày (độ hạ đầu trong, đầu ngoài, độ nhấc), miệng lúc im, tâm trạng (1 vui, -1 xấu), hướng liếc. */
interface Net { t: KieuMat; p: KieuMat; may?: [number, number, number]; mayP?: [number, number, number]; mieng: Mieng; tam: 1 | 0 | -1; liec?: [number, number]; ma?: boolean; le?: boolean }
export const NET_DEO: Record<string, Net> = {
  vui: { t: 'thuong', p: 'thuong', may: [0, 1, 0], mieng: 'cuoi', tam: 1, ma: true }, noi: { t: 'thuong', p: 'thuong', may: [0, 1, 1], mieng: 'cuoi', tam: 1, ma: true },
  cuoi: { t: 'cuoi', p: 'cuoi', may: [0, 1, 3], mieng: 'cuoito', tam: 1, ma: true }, haha: { t: 'chiu', p: 'chiu', may: [0, 2, 3], mieng: 'cuoito', tam: 1, ma: true, le: true },
  nhay: { t: 'thuong', p: 'cham', may: [0, 1, 2], mayP: [1, 1, -1], mieng: 'nhech', tam: 1, ma: true }, sao: { t: 'sao', p: 'sao', may: [0, 1, 4], mieng: 'cuoito', tam: 1, ma: true }, tien: { t: 'tien', p: 'tien', may: [0, 1, 4], mieng: 'cuoito', tam: 1, ma: true },
  ngac: { t: 'to', p: 'to', may: [-1, 1, 6], mieng: 'tron', tam: 0 }, soc: { t: 'to', p: 'to', may: [-3, 2, 8], mieng: 'trondai', tam: -1 },
  lo: { t: 'thuong', p: 'thuong', may: [-4, 2, 2], mieng: 'gon', tam: -1, liec: [0.6, 0.1] }, so: { t: 'to', p: 'to', may: [-5, 3, 4], mieng: 'nghien', tam: -1 },
  buon: { t: 'lim', p: 'lim', may: [-5, 2, 0], mieng: 'meu', tam: -1, liec: [0, 0.8] }, khoc: { t: 'nham', p: 'nham', may: [-5, 2, 0], mieng: 'khoc', tam: -1, le: true }, met: { t: 'lim', p: 'lim', may: [-2, 1, -1], mieng: 'gon', tam: -1, liec: [0, 0.3] },
  tuc: { t: 'thuong', p: 'thuong', may: [5, -3, -3], mieng: 'nghien', tam: -1 }, chiu: { t: 'chiu', p: 'chiu', may: [4, -1, -1], mieng: 'nghien', tam: -1 },
  nghiem: { t: 'thuong', p: 'thuong', may: [2, 0, -1], mieng: 'thang', tam: 0 }, nghi: { t: 'thuong', p: 'thuong', may: [0, 1, 1], mayP: [-1, 1, 5], mieng: 'nhech', tam: 0, liec: [0.5, -0.9] },
  nghingo: { t: 'lim', p: 'thuong', may: [2, 0, -2], mayP: [-1, 1, 6], mieng: 'thang', tam: 0, liec: [0.9, 0] }, ngo: { t: 'cham', p: 'cham', may: [0, 0, 2], mieng: 'thang', tam: 0 },
};
const TOI = '#1b2433', MOM = '#6B1F24', LUOI = '#E8747C';
const net = (d: string, day: number, mau = 'var(--net)') => `<path d="${d}" fill="none" style="stroke:${mau};stroke-width:${day}px"/>`;
/** Một con mắt tại (x, y), k là độ co ngang do mặt xoay. */
function veMat(k: KieuMat, x: number, y: number, co: number, lx: number, ly: number, daM: string): string {
  if (k === 'cuoi') return net(`M${f(x - 6 * co)} ${y + 2.5} Q${f(x)} ${y - 6} ${f(x + 6 * co)} ${y + 2.5}`, 2.5);
  if (k === 'nham') return net(`M${f(x - 5.5 * co)} ${y} Q${f(x)} ${y + 4.5} ${f(x + 5.5 * co)} ${y}`, 2.5);
  if (k === 'cham') return `<ellipse class="ko" cx="${f(x)}" cy="${y}" rx="${f(2.3 * co)}" ry="3.6" fill="${TOI}"/>`;
  if (k === 'chiu') { const h = x < 50 ? 1 : -1; return net(`M${f(x - 4.5 * h * co)} ${y - 4.5} L${f(x + 4 * h * co)} ${y} L${f(x - 4.5 * h * co)} ${y + 4.5}`, 2.5); }
  if (k === 'sao') return `<path class="ko" d="M${f(x)} ${y - 8} L${f(x + 2.4)} ${y - 2.4} L${f(x + 8)} ${y - 2} L${f(x + 3.6)} ${y + 1.8} L${f(x + 5)} ${y + 7.4} L${f(x)} ${y + 4.2} L${f(x - 5)} ${y + 7.4} L${f(x - 3.6)} ${y + 1.8} L${f(x - 8)} ${y - 2} L${f(x - 2.4)} ${y - 2.4}Z" fill="#F59E0B"/>`;
  if (k === 'tien') return net(`M${f(x + 3.6)} ${y - 3.6} Q${f(x)} ${y - 7} ${f(x - 3.2)} ${y - 3.6} Q${f(x - 4)} ${y - 0.6} ${f(x)} ${y} Q${f(x + 4.4)} ${y + 0.8} ${f(x + 3.4)} ${y + 4} Q${f(x)} ${y + 7} ${f(x - 3.8)} ${y + 3.6} M${f(x)} ${y - 8} L${f(x)} ${y + 8}`, 2.1, '#15803D');
  const to = k === 'to', rx = (to ? 7.4 : 6) * co, ry = to ? 8.6 : 6.8, r = to ? 2.1 : 3.1, px = x + lx * (rx - r - 0.8), py = y + ly * (ry - r - 1.2);
  return `<ellipse cx="${f(x)}" cy="${y}" rx="${f(rx)}" ry="${ry}" fill="#ffffff" style="stroke-width:1.5px"/><circle class="ko" cx="${f(px)}" cy="${f(py)}" r="${r}" fill="${TOI}"/>${to ? '' : `<circle class="ko" cx="${f(px + 1)}" cy="${f(py - 1.1)}" r="0.9" fill="#ffffff"/>`}`
    + (k === 'lim' ? `<path class="ko" d="M${f(x - rx - 0.6)} ${y - 0.4} Q${f(x - rx)} ${y - ry - 1.4} ${f(x)} ${y - ry - 1.4} Q${f(x + rx)} ${y - ry - 1.4} ${f(x + rx + 0.6)} ${y - 0.4}Z" fill="${daM}"/>${net(`M${f(x - rx - 0.6)} ${y - 0.4} L${f(x + rx + 0.6)} ${y - 0.4}`, 1.9)}` : '');
}
/** Miệng lúc im theo nét mặt; lúc nói thì hình miệng theo nguyên âm, uốn theo tâm trạng (vui: hình bát, buồn hay giận: hình vòm). */
function veMieng(n: Net, m: KhauHinh, x: number): string {
  const y = 64;
  if (m !== 'nghi' && m !== 'M') {
    const [w, h] = m === 'A' ? [8.5, 9] : m === 'E' ? [9, 5.5] : m === 'O' ? [5.5, 7.5] : [3.6, 4.6];
    if (m === 'O' || m === 'U') return `<ellipse cx="${x}" cy="${y + 1}" rx="${w}" ry="${h * 0.8}" fill="${MOM}" style="stroke-width:1.7px"/>${m === 'O' ? `<ellipse class="ko" cx="${x}" cy="${f(y + h * 0.45)}" rx="${f(w * 0.55)}" ry="${f(h * 0.25)}" fill="${LUOI}"/>` : ''}`;
    if (n.tam > -1) return `<path d="M${x - w} ${y - 3} Q${x} ${y - 1.4} ${x + w} ${y - 3} Q${x + w * 0.9} ${f(y - 3 + h * 1.35)} ${x} ${f(y - 3 + h * 1.35)} Q${x - w * 0.9} ${f(y - 3 + h * 1.35)} ${x - w} ${y - 3}Z" fill="${MOM}" style="stroke-width:1.7px"/><path class="ko" d="M${f(x - w * 0.8)} ${y - 2} L${f(x + w * 0.8)} ${y - 2} L${f(x + w * 0.66)} ${f(y + 0.4)} L${f(x - w * 0.66)} ${f(y + 0.4)}Z" fill="#ffffff"/>${m === 'A' ? `<ellipse class="ko" cx="${x}" cy="${f(y + h * 0.72)}" rx="${f(w * 0.45)}" ry="${f(h * 0.17)}" fill="${LUOI}"/>` : ''}`;
    return `<path d="M${x - w} ${f(y + h * 0.75)} Q${f(x - w * 0.8)} ${f(y - h * 0.75)} ${x} ${f(y - h * 0.75)} Q${f(x + w * 0.8)} ${f(y - h * 0.75)} ${x + w} ${f(y + h * 0.75)} Q${x} ${f(y + h * 0.45)} ${x - w} ${f(y + h * 0.75)}Z" fill="${MOM}" style="stroke-width:1.7px"/><path class="ko" d="M${f(x - w * 0.5)} ${f(y - h * 0.42)} L${f(x + w * 0.5)} ${f(y - h * 0.42)} L${f(x + w * 0.6)} ${f(y - h * 0.12)} L${f(x - w * 0.6)} ${f(y - h * 0.12)}Z" fill="#ffffff"/>`;
  }
  const k = m === 'M' && ['cuoito', 'tron', 'trondai', 'khoc'].includes(n.mieng) ? (n.tam > 0 ? 'cuoi' : n.tam < 0 ? 'meu' : 'gon') : n.mieng;
  if (k === 'cuoi') return net(`M${x - 7} ${y - 1} Q${x} ${y + 6} ${x + 7} ${y - 1}`, 2.2);
  if (k === 'cuoito') return `<path d="M${x - 10} ${y - 4} Q${x} ${y - 1.5} ${x + 10} ${y - 4} Q${x + 8} ${y + 9} ${x} ${y + 9} Q${x - 8} ${y + 9} ${x - 10} ${y - 4}Z" fill="${MOM}" style="stroke-width:1.8px"/><path class="ko" d="M${x - 8} ${y - 2.6} Q${x} ${y - 0.6} ${x + 8} ${y - 2.6} L${x + 6.8} ${y + 0.6} L${x - 6.8} ${y + 0.6}Z" fill="#ffffff"/><ellipse class="ko" cx="${x}" cy="${y + 6.2}" rx="4.4" ry="1.9" fill="${LUOI}"/>`;
  if (k === 'thang') return net(`M${x - 5} ${y + 1} L${x + 5} ${y + 1}`, 2.2);
  if (k === 'meu') return net(`M${x - 6.5} ${y + 3.5} Q${x} ${y - 4} ${x + 6.5} ${y + 3.5}`, 2.2);
  if (k === 'gon') return net(`M${x - 7} ${y + 1.5} Q${x - 4.6} ${y - 2.4} ${x - 2.3} ${y + 0.8} Q${x} ${y + 4} ${x + 2.3} ${y + 0.8} Q${x + 4.6} ${y - 2.4} ${x + 7} ${y + 1.5}`, 2);
  if (k === 'nghien') return `<rect x="${x - 8}" y="${y - 3}" width="16" height="7.5" rx="3" fill="#ffffff" style="stroke-width:1.7px"/>${net(`M${x - 8} ${y + 0.7} L${x + 8} ${y + 0.7} M${x - 4} ${y - 3} L${x - 4} ${y + 4.5} M${x} ${y - 3} L${x} ${y + 4.5} M${x + 4} ${y - 3} L${x + 4} ${y + 4.5}`, 1.1)}`;
  if (k === 'tron') return `<ellipse cx="${x}" cy="${y + 2}" rx="4.4" ry="5.6" fill="${MOM}" style="stroke-width:1.7px"/>`;
  if (k === 'trondai') return `<ellipse cx="${x}" cy="${y + 3}" rx="6.4" ry="8.6" fill="${MOM}" style="stroke-width:1.8px"/><ellipse class="ko" cx="${x}" cy="${y + 8}" rx="3.8" ry="2.4" fill="${LUOI}"/>`;
  if (k === 'khoc') return `<path d="M${x - 8} ${y + 6} Q${x - 7} ${y - 4} ${x} ${y - 4} Q${x + 7} ${y - 4} ${x + 8} ${y + 6} Q${x} ${y + 2.5} ${x - 8} ${y + 6}Z" fill="${MOM}" style="stroke-width:1.8px"/>`;
  return net(`M${x - 5.5} ${y + 1.5} Q${x + 1} ${y + 3.5} ${x + 6} ${y - 2.5}`, 2.2); // nhếch
}
/** Phụ kiện che mắt (kính râm) thì gài lên trán, để mắt luôn diễn được. */
const TREN_TRAN = new Set(['kinhram']), TREN_MAT = new Set(['kinh', 'kinhvuong', 'khautrang', 'kinhram']);
function veDau(d: TDienVien, k: Khop, m: Mat, tl: TiLe): [string, string] {
  const mauDa = d.da ?? '#F6C9A2', mauToc = d.toc ?? '#2B1B12', n = NET_DEO[m.mat] ?? NET_DEO.vui, [sau, tr] = (KHO.toc[d.kieu ?? 'ngan'] ?? KHO.toc.ngan).map(x => x.replaceAll('{T}', mauToc).replace(' opacity=".6"', ''));
  const s = tl.dauR / 30, tf = `translate(${f(k.dau[0])} ${f(k.dau[1])}) rotate(${f(m.dau)}) scale(${s.toFixed(3)}) translate(-50 -48)`;
  let pk = (d.pk && KHO.phuKien[d.pk]) || ''; const goc = MAU_PK[d.pk ?? '']; if (goc && d.mauPk) pk = pk.replaceAll(goc, d.mauPk);
  const tocSau = sau ? `<g transform="${tf}"><g transform="rotate(${f(m.lac ?? 0)} 50 22)">${sau}</g></g>` : '';
  if (m.lung) { // quay lưng: cả gáy là tóc, chỉ hở hai tai và cổ
    const troc = d.kieu === 'troc';
    return ['', `<g transform="${tf}"><circle cx="21" cy="54" r="5" fill="${mauDa}"/><circle cx="79" cy="54" r="5" fill="${mauDa}"/><circle cx="50" cy="48" r="30" fill="${troc ? mauDa : mauToc}"/>${troc ? '' : `<path class="ko" d="M28 62 Q50 72 72 62 Q66 78 50 78 Q34 78 28 62Z" fill="${mauDa}"/>${net('M30 40 Q34 54 31 64 M50 36 Q52 52 50 66 M69 40 Q66 54 69 64', 1, 'rgba(255,255,255,.2)')}${sau}`}${TREN_MAT.has(d.pk ?? '') ? '' : pk}</g>`];
  }
  const g = Math.max(-1, Math.min(1, m.nhin ?? 0.35)), cx = 50 + g * 8, lx = m.liec?.[0] ?? n.liec?.[0] ?? g * 0.55, ly = m.liec?.[1] ?? n.liec?.[1] ?? 0, xa = 1 - Math.abs(g) * 0.16;
  const y = 49, nham = m.nham && (n.t === 'thuong' || n.t === 'to' || n.t === 'lim'), x1 = cx - 11.5, x2 = cx + 11.5 - Math.abs(g), c1 = g < 0 ? xa : 1, c2 = g > 0 ? xa : 1;
  const mt = (kk: KieuMat, x: number, co: number) => veMat(nham && kk !== 'cham' ? 'nham' : kk, x, y, co, lx, ly, mauDa);
  const may = (x: number, ben: 1 | -1, v: [number, number, number]) => net(`M${f(x - 6 * ben)} ${f(y - 11 - v[2] * 0.7 + v[1] * 0.7)} Q${f(x)} ${f(y - 13 - v[2] * 0.7 + (v[0] + v[1]) * 0.25)} ${f(x + 5.5 * ben)} ${f(y - 11 - v[2] * 0.7 + v[0] * 0.7)}`, 2.6, mauToc === '#D9D9D9' ? '#8A8A8A' : 'var(--net)');
  const mayV = n.may ? may(x1, 1, n.may) + may(x2, -1, n.mayP ?? n.may) : '';
  const le = !n.le ? '' : n.tam > 0 ? `<path class="ko" d="M${f(x1 - 8)} ${y + 1} q-6 3 -4 7 q5 1 5 -7Z M${f(x2 + 8)} ${y + 1} q6 3 4 7 q-5 1 -5 -7Z" fill="#7DD3FC"/>` : `<path class="ko" d="M${f(x1 - 4)} ${y + 3} L${f(x1 + 3)} ${y + 3} Q${f(x1 + 2)} 62 ${f(x1 - 2)} 73 Q${f(x1 - 9)} 74 ${f(x1 - 6)} 62Z M${f(x2 - 3)} ${y + 3} L${f(x2 + 4)} ${y + 3} Q${f(x2 + 6)} 62 ${f(x2 + 8)} 73 Q${f(x2 + 3)} 75 ${f(x2 - 2)} 62Z" fill="#7DD3FC"/>`;
  const ma = `<ellipse class="ko" cx="${f(cx - 18)}" cy="60" rx="5" ry="3.2" fill="#F07C74" opacity="${n.ma ? '.6' : '.3'}"/><ellipse class="ko" cx="${f(cx + 17)}" cy="60" rx="${f(5 * c2)}" ry="3.2" fill="#F07C74" opacity="${n.ma ? '.6' : '.3'}"/>`;
  const rau = d.rau === 2 ? `<path d="M${cx - 13} 61 Q${cx} 56 ${cx + 13} 61 Q${cx + 12} 84 ${cx} 93 Q${cx - 12} 84 ${cx - 13} 61Z" fill="${mauToc}"/>` : d.rau ? `<path d="M${f(cx - 9)} 59.5 Q${f(cx - 4)} 55 ${f(cx)} 57.5 Q${f(cx + 4)} 55 ${f(cx + 9)} 59.5 Q${f(cx + 4)} 58.8 ${f(cx)} 60 Q${f(cx - 4)} 58.8 ${f(cx - 9)} 59.5Z" fill="${mauToc}" style="stroke-width:1px"/>` : '';
  const mu = !pk ? '' : TREN_TRAN.has(d.pk!) ? `<g transform="translate(${f(g * 4)} -24)">${pk.replace(' M29 47 L20 45 M71 47 L80 45', '')}</g>` : TREN_MAT.has(d.pk!) ? '' : `<g transform="translate(${f(g * 3)} 0)">${pk}</g>`, kinh = pk && TREN_MAT.has(d.pk!) && !TREN_TRAN.has(d.pk!) ? `<g transform="translate(${f(cx - 50)} -1)">${pk}</g>` : '';
  const tai = (x: number) => `<circle cx="${x}" cy="53" r="4.6" fill="${mauDa}"/>`;
  return [tocSau, `<g transform="${tf}">${g > 0.25 ? tai(21) : g < -0.25 ? tai(79) : tai(20.5) + tai(79.5)}<circle cx="50" cy="48" r="30" fill="${mauDa}"/><path class="ko" d="M26 64 Q48 82 73 63 Q66 77 50 77 Q34 77 26 64Z" fill="rgba(120,50,20,.13)"/>${ma}<g transform="translate(${f(g * 2.4)} 0)">${tr}</g>`
    + (d.pk === 'khautrang' ? '' : kinh) + mt(n.t, x1, c1) + mt(n.p, x2, c2) + le + rau + veMieng(n, m.mieng, f(cx + g * 1.5)) + (d.pk === 'khautrang' ? kinh : '') + mayV + mu + '</g>'];
}
/** Chi cong mềm đi qua khuỷu hoặc gối. */
const cong = (a: Diem, b: Diem, c: Diem) => { const q: Diem = [2 * b[0] - (a[0] + c[0]) / 2, 2 * b[1] - (a[1] + c[1]) / 2], k = 0.72, m: Diem = [b[0] + (q[0] - b[0]) * k, b[1] + (q[1] - b[1]) * k]; return `M${f(a[0])} ${f(a[1])} Q${f(m[0])} ${f(m[1])} ${f(c[0])} ${f(c[1])}`; };
const doan = (a: Diem, b: Diem, t: number): Diem => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const ongTay = (a: Diem, b: Diem, day: number, mau: string) => { const d = `M${f(a[0])} ${f(a[1])} L${f(b[0])} ${f(b[1])}`; return `<path class="tayv" data-d="${day}" d="${d}"/><path class="tay" data-d="${day}" d="${d}" style="stroke:${mau}"/>`; };
export const banTay = (p: Diem, mau: string) => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="4.5" fill="${mau}" style="stroke-width:2px"/>`;
/** Ngón tay duỗi khi chỉ, đếm: kéo dài theo hướng cẳng tay. */
const ngon = (a: Diem, c: Diem, mau: string, ds: number[]) => { const g = Math.atan2(c[1] - a[1], c[0] - a[0]); return ds.map(l => { const e: Diem = [c[0] + Math.cos(g + l) * 9, c[1] + Math.sin(g + l) * 9]; return ongTay(c, e, 2.6, mau); }).join(''); };
const TI_LE: TiLe = { dauR: 28, vaiY: 85, hongY: 121, vaiRong: 12, hongRong: 6.5, coDai: 3, tay: [23, 22], chan: [14, 14] };
export const VE_DEO: KieuNV = { ten: 'Dẻo biểu cảm', mo: 'đầu to, tay chân cong mềm, mắt biết liếc, 20 nét mặt, có dáng quay lưng', tiLe: TI_LE, deo: true, ve: (d, k, m, tl) => {
  const da = d.da ?? '#F6C9A2', quan = d.quan ?? '#0F2A4A', [tocSau, dau] = veDau(d, k, m, tl), w = tl.vaiRong, [x, y] = k.than, h = k.hong[1] - y, nx = (k.than[0] - k.hong[0]) * 0.5;
  const chan = (hg: Diem, g: Diem, c: Diem) => net(cong(hg, g, c), 3.6) + ongTay(hg, doan(hg, g, 0.55), 7.5, quan) + `<path d="M${f(c[0] - 4.5)} ${f(c[1] + 1.5)} Q${f(c[0] - 4.5)} ${f(c[1] - 4)} ${f(c[0] + 0.5)} ${f(c[1] - 3.8)} Q${f(c[0] + 9)} ${f(c[1] - 2.6)} ${f(c[0] + 8.5)} ${f(c[1] + 1.5)}Z" fill="#7C4A2D" style="stroke-width:2px"/>`;
  const tay = (v: Diem, kh: Diem, c: Diem, chinh: boolean) => net(cong(v, kh, c), 3.4) + ongTay(v, doan(v, kh, 0.42), 8, d.ao) + (chinh && m.tay === 'chi' ? ngon(kh, c, da, [0]) : chinh && ['gio', 'chitroi'].includes(m.tay) ? ngon(kh, c, da, [0]) : chinh && m.tay === 'dem' ? ngon(kh, c, da, [-0.35, 0.35]) : '') + banTay(c, da);
  // Thân hạt đậu: vai hẹp, bụng tròn, gấu áo cong.
  const tren = y - 4, duoi = k.hong[1] + 6, wh = w + 6 + ((d.dang ?? 1) - 1) * 14, hx = k.hong[0];
  const than = `<path d="M${f(x - w * 0.72)} ${f(tren)} Q${f(x)} ${f(tren - 4)} ${f(x + w * 0.72)} ${f(tren)} Q${f(hx + wh + 1 + nx)} ${f(y + h * 0.45)} ${f(hx + wh)} ${f(duoi - 3)} Q${f(hx)} ${f(duoi + 7)} ${f(hx - wh)} ${f(duoi - 3)} Q${f(hx - wh - 1 + nx)} ${f(y + h * 0.45)} ${f(x - w * 0.72)} ${f(tren)}Z" fill="${d.ao}"/>`
    + net(`M${f(hx - wh + 1)} ${f(duoi - 6)} Q${f(hx)} ${f(duoi + 3)} ${f(hx + wh - 1)} ${f(duoi - 6)}`, 1.3) + (m.lung ? '' : doThan({ ...d, ao: d.ao }, k, { ...tl, vaiRong: w }, 0.85, m.lac));
  const T = tay(k.vaiT, k.khuyuT, k.coTayT, false), Pp = tay(k.vaiP, k.khuyuP, k.coTayP, true);
  // Tay gần đầu (ôm đầu, chống cằm, bịt miệng, nghe máy) vẽ trước mặt; tay trước bụng vẽ trên thân; còn lại sau thân.
  const lop = (c: Diem) => (Math.hypot(c[0] - k.dau[0], c[1] - k.dau[1]) < tl.dauR + 6 ? 2 : Math.abs(c[0] - x) < wh + 3 && c[1] > y - 4 ? 1 : 0), lT = m.lung ? 0 : lop(k.coTayT), lP = m.lung ? 0 : lop(k.coTayP);
  const xep = (n: number) => (lT === n ? T : '') + (lP === n ? Pp : '');
  return tocSau + chan(k.hangT, k.goiT, k.coChanT) + chan(k.hangP, k.goiP, k.coChanP) + xep(0) + than + xep(1) + dau + xep(2);
} };
