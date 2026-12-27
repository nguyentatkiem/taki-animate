// 21 kiểu vẽ nhân vật (5 kiểu gốc viết tay, 15 kiểu ghép từ bộ khung dáng ở cuối tệp). Mỗi kiểu là một hàm "mặc da" lên cùng bộ khớp: nhận hồ sơ diễn viên và vị trí khớp, trả mô tả hình.
// Dấu hiệu nhận dạng (kiểu tóc, màu tóc, màu áo, phụ kiện) được giữ ở mọi kiểu vẽ.
import { KHO, MAU_CO } from '../kho';
import type { TDienVien } from '../schema';
import { VE_DEO } from './deo';
import { VE_HIEN_DAI } from './hien-dai';
import type { Diem, KhauHinh, Khop, TiLe } from './xuong';

/** lac: góc đung đưa (độ) của tóc dài và vạt váy, do động tác tạo ra. */
export interface Mat { mat: string; mieng: KhauHinh; nham: boolean; dau: number; tay: string; lac?: number; /** Chỉ kiểu Dẻo dùng: nhin là mặt xoay (-1 đến 1), liec là hướng con ngươi, lung là quay lưng. */ nhin?: number; liec?: [number, number]; lung?: boolean }
/** Nét mặt chi tiết chỉ kiểu Dẻo vẽ được; các kiểu khác dùng nét gần nhất. */
export const MAT_NEN: Record<string, string> = { soc: 'ngac', haha: 'cuoi', khoc: 'buon', nghingo: 'nghi', chiu: 'tuc', tien: 'cuoi', sao: 'cuoi', nhay: 'vui', met: 'buon', ngo: 'nghiem' };
export interface KieuNV { ten: string; mo: string; tiLe: TiLe; khongVien?: boolean; deo?: boolean; heSoNet?: number; ve: (d: TDienVien, k: Khop, m: Mat, tl: TiLe) => string }
const f = (n: number) => Math.round(n * 10) / 10, P = (p: Diem) => `${f(p[0])} ${f(p[1])}`;
const MIENG_TRON: Record<string, [string, boolean]> = { A: ['M44.5 66 a5.5 6.5 0 1 0 11 0 a5.5 6.5 0 1 0 -11 0Z', true], E: ['M45 65 a5 3.5 0 1 0 10 0 a5 3.5 0 1 0 -10 0Z', true] };
const MIENG: Record<string, [string, boolean]> = { A: ['M43 60 Q50 75 57 60Z', true], E: ['M42 62 Q50 69 58 62Z', true], O: ['M46 64 a4 5 0 1 0 8 0 a4 5 0 1 0 -8 0Z', true], U: ['M47.5 64 a2.5 3 0 1 0 5 0 a2.5 3 0 1 0 -5 0Z', true], M: ['M44 64 L56 64', false] };
/** Màu mặc định của các phụ kiện đổi được màu. */
export const MAU_PK: Record<string, string> = { mu: '#1E40AF', khanvan: '#2F4A7A', mucoi: '#5B7A3A', mutru: '#9CA3AF', non: '#E8D5A3', muvanh: '#B91C1C', munoi: '#1F2937', khantrum: '#F3EFE6', muvai: '#EDE4D3', muchop: '#1F2937', bangdo: '#DB2777', mulen: '#B45309', mubaohiem: '#F59E0B' };
const mauDa = (d: TDienVien) => d.da ?? '#F6C9A2', mauToc = (d: TDienVien) => d.toc ?? '#2B1B12', mauQuan = (d: TDienVien) => d.quan ?? '#0F2A4A';
const toc = (d: TDienVien) => (KHO.toc[d.kieu ?? 'ngan'] ?? KHO.toc.ngan).map(x => x.replaceAll('{T}', mauToc(d)));
/** Một đoạn tay hoặc chân đi qua 3 khớp. vien = có nét viền bao ngoài. */
const chi = (a: Diem, b: Diem, c: Diem, day: number, mau: string, vien = true) => `${vien ? `<path class="tayv" data-d="${day}" d="M${P(a)} L${P(b)} L${P(c)}"/>` : ''}<path class="tay" data-d="${day}" d="M${P(a)} L${P(b)} L${P(c)}" style="stroke:${mau}"/>`;
const tron = (p: Diem, r: number, mau: string, lop = '') => `<circle ${lop ? `class="${lop}"` : ''} cx="${f(p[0])}" cy="${f(p[1])}" r="${r}" fill="${mau}"/>`;
const truoc = (k: Khop, tl: TiLe, ben: 'T' | 'P') => Math.abs((ben === 'T' ? k.coTayT : k.coTayP)[0] - k.than[0]) < tl.vaiRong + 2 && (ben === 'T' ? k.coTayT : k.coTayP)[1] > k.than[1];
const TACH = '\u0001';
interface TuyDau { net?: number; mat?: 'cham' | 'to' | 'nho'; ma?: boolean; mieng?: boolean; sx?: number; khongMat?: boolean }
/** Đầu: tóc, mặt, phụ kiện vẽ trong hệ toạ độ đầu chuẩn (tâm 50,48, bán kính 30) rồi co theo cỡ đầu của từng kiểu vẽ. */
function dau(d: TDienVien, k: Khop, m0: Mat, tl: TiLe, o: TuyDau = {}) {
  const m = MAT_NEN[m0.mat] ? { ...m0, mat: MAT_NEN[m0.mat] } : m0;
  const [sau, tr] = toc(d), nm = KHO.netMat[m.mat] ?? KHO.netMat.vui, n = o.net ? ` style="stroke-width:${o.net}px"` : '', r = m.mat === 'ngac' ? 1.3 : 1;
  const mat = m.nham ? `<path d="M35 50h8 M57 50h8" fill="none"${n}/>` : m.mat === 'cuoi' ? `<path d="M35 51 Q39 46 43 51 M57 51 Q61 46 65 51" fill="none"${n}/>`
    : o.mat === 'to' ? `<ellipse class="ko" cx="39" cy="50" rx="${4.2 * r}" ry="${5.8 * r}" fill="#1b2433"/><ellipse class="ko" cx="61" cy="50" rx="${4.2 * r}" ry="${5.8 * r}" fill="#1b2433"/><circle class="ko" cx="40.5" cy="47.5" r="1.7" fill="#fff"/><circle class="ko" cx="62.5" cy="47.5" r="1.7" fill="#fff"/>`
    : `<circle class="ko" cx="39" cy="50" r="${(o.mat === 'nho' ? 2.6 : 3.4) * r}" fill="#1b2433"/><circle class="ko" cx="61" cy="50" r="${(o.mat === 'nho' ? 2.6 : 3.4) * r}" fill="#1b2433"/>`;
  // Mặt sốc, lo, buồn, tức mà đang nói: miệng A, E hình nửa vầng trăng trông như cười, nên đổi sang miệng tròn.
  const xau = ['ngac', 'lo', 'buon', 'tuc', 'so', 'nghiem'].includes(m.mat), mg = m.mieng !== 'nghi' ? (xau && (m.mieng === 'A' || m.mieng === 'E') ? MIENG_TRON[m.mieng] : MIENG[m.mieng]) : [nm[0], !!nm[1]] as [string, boolean];
  let pk = ((d.pk && KHO.phuKien[d.pk]) || '').replaceAll('fill="none"/>', `fill="none"${n}/>`);
  const mauGoc = MAU_PK[d.pk ?? '']; if (mauGoc && d.mauPk) pk = pk.replaceAll(mauGoc, d.mauPk); // mũ, khăn đổi được màu
  const tf = `translate(${f(k.dau[0])} ${f(k.dau[1])}) rotate(${f(m.dau)}) scale(${f(tl.dauR / 30 * 100 * (o.sx ?? 1)) / 100} ${f(tl.dauR / 30 * 100) / 100}) translate(-50 -48)`;
  // Tóc phía sau tách thành lớp riêng, đứng trước dấu TACH: xepLop đặt nó sau lưng thân, để tóc dài không che áo và đồ đeo cổ.
  // Tóc sau đung đưa quanh đỉnh đầu theo góc lac (tóc dài lắc rõ, tóc ngắn gần như không thấy).
  return (sau ? `<g transform="${tf}"><g transform="rotate(${f(m.lac ?? 0)} 50 22)">${sau}</g></g>` : '') + TACH + `<g transform="${tf}"><circle cx="50" cy="48" r="30" fill="${mauDa(d)}"/>${tr}${o.khongMat ? '' : mat}`
    + (o.ma === false || o.khongMat ? '' : `<ellipse class="ko" cx="32" cy="60" rx="5" ry="3" fill="#F28B82" opacity=".55"/><ellipse class="ko" cx="68" cy="60" rx="5" ry="3" fill="#F28B82" opacity=".55"/>`)
    + (nm[2] && !m.nham && !o.khongMat ? `<path d="${nm[2]}" fill="none"${n}/>` : '') + (d.rau === 2 ? `<path d="M37 61 Q50 56 63 61 Q62 84 50 93 Q38 84 37 61Z" fill="${mauToc(d)}"/>` : d.rau ? `<path d="M38 58.5 Q44 52.5 50 56 Q56 52.5 62 58.5 Q56 56.5 50 59 Q44 56.5 38 58.5Z" fill="${mauToc(d)}"/>` : '')
    + ((o.mieng === false && m.mieng === 'nghi') || o.khongMat ? '' : `<path d="${mg[0]}" fill="${mg[1] ? '#7f1d1d' : 'none'}"${mg[1] ? '' : n}/>`) + pk + '</g>';
}
export const bong = (k: Khop) => `<ellipse class="ko" cx="${f((k.coChanT[0] + k.coChanP[0]) / 2)}" cy="153" rx="${f(Math.max(14, Math.abs(k.coChanP[0] - k.coChanT[0]) / 2 + 14))}" ry="4.5" fill="rgba(0,0,0,.16)"/>`;
const doCam = (d: TDienVien, k: Khop, tay: string, co = 1) => tay === 'so' ? `<rect x="${f((k.coTayT[0] + k.coTayP[0]) / 2 - 12 * co)}" y="${f((k.coTayT[1] + k.coTayP[1]) / 2 - 11 * co)}" width="${24 * co}" height="${17 * co}" rx="2" fill="#fff"/>` : '';
/** Thân mềm: vai bo tròn xuống hông. */
const thanMem = (d: TDienVien, k: Khop, rv: number, rh: number, vong = 12) => `<path d="M${f(k.vaiT[0] - rv)} ${f(k.vaiT[1] - 2)} Q${P([k.than[0], k.than[1] - vong])} ${f(k.vaiP[0] + rv)} ${f(k.vaiP[1] - 2)} L${f(k.hangP[0] + rh)} ${f(k.hong[1] + 4)} Q${f(k.hong[0])} ${f(k.hong[1] + 11)} ${f(k.hangT[0] - rh)} ${f(k.hong[1] + 4)}Z" fill="${d.ao}"/>`;
/** Chi tiết trên thân: cà vạt, tạp dề và trang phục (vest, váy, giao lĩnh, giáp). hw = nửa bề ngang thân của kiểu vẽ. */
export const doThan = (d: TDienVien, k: Khop, tl: TiLe, co = 1, lac = 0) => {
  const [x, y] = k.than, h = k.hong[1] - y, hw = Math.max(5, tl.vaiRong + 2), q = (a: number, b: number) => `${f(x + a * hw)} ${f(y + b * h)}`;
  const phuc: Record<string, string> = {
    vest: `<path d="M${q(-0.42, -0.04)} L${q(0.42, -0.04)} L${q(0, 0.55)}Z" fill="#fff"/><path d="M${q(-0.42, -0.04)} L${q(0, 0.55)} L${q(0.42, -0.04)}" fill="none"/>`,
    // Váy đung đưa: lệch vạt dưới theo góc lac quanh đường eo.
    vay: `<g transform="translate(${f(x)} ${f(y + 0.72 * h)}) skewX(${f(lac * 0.8)}) translate(${f(-x)} ${f(-(y + 0.72 * h))})"><path d="M${q(-0.9, 0.72)} L${q(0.9, 0.72)} L${f(x + hw * 1.4)} ${f(k.hong[1] + 15)} L${f(x - hw * 1.4)} ${f(k.hong[1] + 15)}Z" fill="${mauQuan(d)}"/></g>`,
    giaolinh: `<path d="M${q(-0.6, -0.04)} L${q(0.3, 0.56)} M${q(0.6, -0.04)} L${q(-0.08, 0.3)}" fill="none"/><rect x="${f(x - hw - 1)}" y="${f(y + h * 0.62)}" width="${f(hw * 2 + 2)}" height="${f(h * 0.17)}" rx="1" fill="#B23A2E"/>`,
    giap: `<path d="M${q(-0.82, 0.04)} L${q(0.82, 0.04)} L${q(0.72, 0.7)} L${q(0, 0.92)} L${q(-0.72, 0.7)}Z" fill="#9CA3AF"/><circle class="ko" cx="${f(x - hw * 0.36)}" cy="${f(y + h * 0.3)}" r="${f(Math.max(1, hw * 0.09))}" fill="#4B5563"/><circle class="ko" cx="${f(x + hw * 0.36)}" cy="${f(y + h * 0.3)}" r="${f(Math.max(1, hw * 0.09))}" fill="#4B5563"/>`,
  };
  return (phuc[d.phuc ?? ''] ?? '') + doCo(d, k, tl) + (d.pk === 'cavat' ? `<path d="M${f(x - 3 * co)} ${f(y - 2)} L${f(x + 3 * co)} ${f(y - 2)} L${f(x + 5 * co)} ${f(y + h * 0.55)} L${f(x)} ${f(y + h * 0.75)} L${f(x - 5 * co)} ${f(y + h * 0.55)}Z" fill="#DC2626"/>` : '') + (d.pk === 'tapde' ? `<path d="M${f(x - 14 * co)} ${f(y + h * 0.22)} L${f(x + 14 * co)} ${f(y + h * 0.22)} L${f(x + 16 * co)} ${f(y + h + 3)} L${f(x - 16 * co)} ${f(y + h + 3)}Z" fill="#fff"/>` : '');
};
/** Đồ đeo cổ: nằm ngay dưới cằm, trên ngực; vẽ sau thân, trước đầu. */
export function doCo(d: TDienVien, k: Khop, tl: TiLe) {
  if (!d.co || d.co === 'khong') return '';
  const [x, y] = k.than, hw = Math.max(5, tl.vaiRong), m = d.mauCo ?? MAU_CO[d.co] ?? '#fff', r = Math.max(1.3, hw * 0.13);
  if (d.co === 'hat') return Array.from({ length: 9 }, (_, i) => { const u = i / 8 * 2 - 1; return `<circle class="ko" cx="${f(x + u * hw * 0.62)}" cy="${f(y + 1 + 6 * (1 - u * u) * (hw / 16))}" r="${f(r * 1.15)}" fill="${m}"/>`; }).join('');
  if (d.co === 'coren') { const c = Math.max(4, hw * 0.42); // cổ áo trắng cao: một dải quấn kín cổ, ve bẻ hai bên và vạt trắng rủ trước ngực
    return `<path d="M${f(x - hw * 0.8)} ${f(y - c)} Q${f(x)} ${f(y - c * 0.4)} ${f(x + hw * 0.8)} ${f(y - c)} L${f(x + hw * 0.85)} ${f(y + c * 0.55)} Q${f(x)} ${f(y + c * 1.3)} ${f(x - hw * 0.85)} ${f(y + c * 0.55)}Z" fill="${m}"/><path d="M${f(x - hw * 0.35)} ${f(y + c * 0.6)} Q${f(x)} ${f(y + c * 2.8)} ${f(x + hw * 0.35)} ${f(y + c * 0.6)}Z" fill="${m}"/><path d="M${f(x - hw * 0.55)} ${f(y + c * 0.1)} Q${f(x)} ${f(y + c * 0.7)} ${f(x + hw * 0.55)} ${f(y + c * 0.1)}" fill="none"/>`; }
  if (d.co === 'khanco') return `<path d="M${f(x - hw * 0.75)} ${f(y - 3)} Q${f(x)} ${f(y + hw * 0.45)} ${f(x + hw * 0.75)} ${f(y - 3)} L${f(x + hw * 0.7)} ${f(y + 4)} Q${f(x)} ${f(y + hw * 0.7)} ${f(x - hw * 0.7)} ${f(y + 4)}Z" fill="${m}"/><path d="M${f(x + hw * 0.25)} ${f(y + 3)} L${f(x + hw * 0.55)} ${f(y + hw * 1.3)} L${f(x + hw * 0.1)} ${f(y + hw * 1.25)}Z" fill="${m}"/>`;
  return `<path d="M${f(x)} ${f(y + 2)} L${f(x - hw * 0.55)} ${f(y - 3)} L${f(x - hw * 0.55)} ${f(y + 7)}Z M${f(x)} ${f(y + 2)} L${f(x + hw * 0.55)} ${f(y - 3)} L${f(x + hw * 0.55)} ${f(y + 7)}Z" fill="${m}"/><circle cx="${f(x)}" cy="${f(y + 2)}" r="${f(r * 1.3)}" fill="${m}"/>`;
}
const tachDau = (s: string): [string, string] => { const i = s.indexOf(TACH); return i < 0 ? ['', s] : [s.slice(0, i), s.slice(i + 1)]; };
function xepLop(k: Khop, tl: TiLe, chan: string, tayT: string, tayP: string, than: string, giua: string, dauVe: string) {
  const tT = truoc(k, tl, 'T'), tP = truoc(k, tl, 'P'), [tocSau, dauTruoc] = tachDau(dauVe);
  return tocSau + chan + (tT ? '' : tayT) + (tP ? '' : tayP) + than + giua + (tT ? tayT : '') + (tP ? tayP : '') + dauTruoc;
}

export const KIEU_NV: Record<string, KieuNV> = {
  chibi: { ten: 'Chibi đầy đặn', mo: 'đầu to, thân tròn, viền theo gói phong cách', tiLe: { dauR: 30, vaiY: 86, hongY: 120, vaiRong: 19, hongRong: 8, coDai: 12, tay: [17, 16], chan: [15, 15] },
    ve: (d, k, m, tl) => xepLop(k, tl, chi(k.hangT, k.goiT, k.coChanT, 11, mauQuan(d)) + chi(k.hangP, k.goiP, k.coChanP, 11, mauQuan(d)),
      chi(k.vaiT, k.khuyuT, k.coTayT, 10, d.ao) + tron(k.coTayT, 5, mauDa(d)), chi(k.vaiP, k.khuyuP, k.coTayP, 10, d.ao) + tron(k.coTayP, 5, mauDa(d)),
      thanMem(d, k, 3, 12), doThan(d, k, tl, 1, m.lac) + doCam(d, k, m.tay), dau(d, k, m, tl)) },
  anime: { ten: 'Anime viền đậm', mo: 'người cao, mắt to có đốm sáng, viền dày hơn', heSoNet: 1.25, tiLe: { dauR: 19, vaiY: 58, hongY: 102, vaiRong: 15, hongRong: 6, coDai: 6, tay: [21, 20], chan: [24, 24] },
    ve: (d, k, m, tl) => xepLop(k, tl, chi(k.hangT, k.goiT, k.coChanT, 8.5, mauQuan(d)) + chi(k.hangP, k.goiP, k.coChanP, 8.5, mauQuan(d)) + tron(k.coChanT, 4.2, '#1f2937') + tron(k.coChanP, 4.2, '#1f2937'),
      chi(k.vaiT, k.khuyuT, k.coTayT, 7.5, d.ao) + tron(k.coTayT, 3.8, mauDa(d)), chi(k.vaiP, k.khuyuP, k.coTayP, 7.5, d.ao) + tron(k.coTayP, 3.8, mauDa(d)),
      `<rect x="${f(k.co[0] - 3.5)}" y="${f(k.co[1] - 4)}" width="7" height="9" fill="${mauDa(d)}"/>` + thanMem(d, k, 2, 8, 7), doThan(d, k, tl, 0.8, m.lac) + doCam(d, k, m.tay, 0.8), dau(d, k, m, tl, { mat: 'to' })) },
  que: { ten: 'Người que', mo: 'tay chân là nét, vẫn giữ tóc, màu áo và phụ kiện', tiLe: { dauR: 15, vaiY: 54, hongY: 100, vaiRong: 3, hongRong: 2, coDai: 2, tay: [20, 19], chan: [25, 25] },
    ve: (d, k, m, tl) => { const [tocSau, dauTruoc] = tachDau(dau(d, k, m, tl, { mat: 'nho', ma: false, net: 2.6 })); return tocSau + chi(k.hangT, k.goiT, k.coChanT, 4, 'var(--net)', false) + chi(k.hangP, k.goiP, k.coChanP, 4, 'var(--net)', false)
      + chi(k.than, k.than, k.hong, 9, d.ao) + (d.pk === 'cavat' ? chi(k.than, k.than, [k.than[0], k.than[1] + 16], 2.5, '#DC2626', false) : '') + (d.pk === 'tapde' ? chi([k.than[0], k.than[1] + 14], k.hong, k.hong, 9, '#fff', false) : '')
      + (d.phuc && d.phuc !== 'thuong' ? doThan({ ...d, pk: undefined }, k, tl, 0.6, m.lac) : doCo(d, k, tl)) + chi(k.vaiT, k.khuyuT, k.coTayT, 4, 'var(--net)', false) + chi(k.vaiP, k.khuyuP, k.coTayP, 4, 'var(--net)', false) + doCam(d, k, m.tay, 0.7) + dauTruoc; } },
  giay: { ten: 'Cắt giấy dán', mo: 'mảng phẳng không viền, mỗi mảng có bóng giấy', khongVien: true, tiLe: { dauR: 24, vaiY: 76, hongY: 114, vaiRong: 18, hongRong: 9, coDai: 8, tay: [17, 16], chan: [18, 18] },
    ve: (d, k, m, tl) => { const bg = (s: string) => `<g transform="translate(1.4 1.8)" opacity=".2">${s.replace(/fill="[^"]*"/g, 'fill="#000"').replace(/stroke:[^";]*/g, 'stroke:#000')}</g>${s}`;
      const thanVe = `<path d="M${f(k.vaiT[0] - 4)} ${f(k.vaiT[1] - 5)} L${f(k.vaiP[0] + 4)} ${f(k.vaiP[1] - 5)} L${f(k.hangP[0] + 12)} ${f(k.hong[1] + 6)} L${f(k.hangT[0] - 12)} ${f(k.hong[1] + 6)}Z" fill="${d.ao}"/>`;
      return xepLop(k, tl, bg(chi(k.hangT, k.goiT, k.coChanT, 10, mauQuan(d), false) + chi(k.hangP, k.goiP, k.coChanP, 10, mauQuan(d), false)),
        bg(chi(k.vaiT, k.khuyuT, k.coTayT, 9, d.ao, false) + tron(k.coTayT, 4.6, mauDa(d))), bg(chi(k.vaiP, k.khuyuP, k.coTayP, 9, d.ao, false) + tron(k.coTayP, 4.6, mauDa(d))),
        bg(thanVe), doThan(d, k, tl, 1, m.lac) + doCam(d, k, m.tay), `<g transform="translate(1.4 1.8)" opacity=".2">${tron(k.dau, tl.dauR, '#000')}</g>` + dau(d, k, m, tl, { net: 2.4 })); } },
  phang: { ten: 'Phẳng tối giản', mo: 'khối màu gọn, không viền, mặt chỉ còn mắt', khongVien: true, tiLe: { dauR: 20, vaiY: 63, hongY: 108, vaiRong: 14, hongRong: 7, coDai: 4, tay: [20, 19], chan: [21, 21] },
    ve: (d, k, m, tl) => xepLop(k, tl, chi(k.hangT, k.goiT, k.coChanT, 8, mauQuan(d), false) + chi(k.hangP, k.goiP, k.coChanP, 8, mauQuan(d), false),
      chi(k.vaiT, k.khuyuT, k.coTayT, 7, d.ao, false) + tron(k.coTayT, 3.2, mauDa(d)), chi(k.vaiP, k.khuyuP, k.coTayP, 7, d.ao, false) + tron(k.coTayP, 3.2, mauDa(d)),
      `<path class="tay" data-d="${f(tl.vaiRong * 2 + 7)}" d="M${P([k.than[0], k.than[1] + 4])} L${P([k.hong[0], k.hong[1] - 2])}" style="stroke:${d.ao}"/>`, doThan(d, k, tl, 0.8, m.lac) + doCam(d, k, m.tay, 0.8), dau(d, k, m, tl, { mat: 'nho', ma: false, mieng: false, net: 2.2 })) },
};

// ---- 15 kiểu vẽ ghép: mỗi kiểu chọn dáng thân, độ dày tay chân, kiểu đầu và một bộ lọc màu. Vẫn giữ tóc, màu áo, phụ kiện, đồ đeo cổ. ----
type DangThan = 'mem' | 'thang' | 'tamgiac' | 'tron' | 'ong';
interface CauHinh { ten: string; mo: string; tiLe: TiLe; chi: number; chan?: number; tayR: number; than: DangThan; dau?: TuyDau; vien?: boolean; heSoNet?: number; giay?: number; gang?: string; co?: number; loc?: (s: string, d: TDienVien, k: Khop, tl: TiLe) => string }
const THAN: Record<DangThan, (d: TDienVien, k: Khop, tl: TiLe, vien: boolean) => string> = {
  mem: (d, k) => thanMem(d, k, 3, 10),
  thang: (d, k) => `<path d="M${f(k.vaiT[0] - 3)} ${f(k.vaiT[1] - 3)} L${f(k.vaiP[0] + 3)} ${f(k.vaiP[1] - 3)} L${f(k.hangP[0] + 4)} ${f(k.hong[1] + 5)} L${f(k.hangT[0] - 4)} ${f(k.hong[1] + 5)}Z" fill="${d.ao}"/>`,
  tamgiac: (d, k, tl) => `<path d="M${f(k.than[0] - tl.vaiRong * 0.55)} ${f(k.than[1] - 4)} Q${f(k.than[0])} ${f(k.than[1] - 8)} ${f(k.than[0] + tl.vaiRong * 0.55)} ${f(k.than[1] - 4)} L${f(k.hangP[0] + tl.hongRong * 1.8 + 4)} ${f(k.hong[1] + 8)} L${f(k.hangT[0] - tl.hongRong * 1.8 - 4)} ${f(k.hong[1] + 8)}Z" fill="${d.ao}"/>`,
  tron: (d, k, tl) => `<ellipse cx="${f((k.than[0] + k.hong[0]) / 2)}" cy="${f((k.than[1] + k.hong[1]) / 2 + 1)}" rx="${f(tl.vaiRong + 4)}" ry="${f((k.hong[1] - k.than[1]) / 2 + 7)}" fill="${d.ao}"/>`,
  ong: (d, k, tl, vien) => { const day = f(tl.vaiRong * 2 + 4), dd = `M${P([k.than[0], k.than[1] + 2])} L${P([k.hong[0], k.hong[1]])}`; return (vien ? `<path class="tayv" data-d="${day}" d="${dd}"/>` : '') + `<path class="tay" data-d="${day}" d="${dd}" style="stroke:${d.ao}"/>`; },
};
function taoKieu(c: CauHinh): KieuNV {
  const v = c.vien !== false;
  return { ten: c.ten, mo: c.mo, tiLe: c.tiLe, khongVien: !v, heSoNet: c.heSoNet, ve: (d, k, m, tl) => {
    const ch = c.chan ?? c.chi, giay = c.giay ? tron(k.coChanT, c.giay, '#1f2937') + tron(k.coChanP, c.giay, '#1f2937') : '';
    const s = xepLop(k, tl, chi(k.hangT, k.goiT, k.coChanT, ch, mauQuan(d), v) + chi(k.hangP, k.goiP, k.coChanP, ch, mauQuan(d), v) + giay,
      chi(k.vaiT, k.khuyuT, k.coTayT, c.chi, d.ao, v) + tron(k.coTayT, c.tayR, c.gang ?? mauDa(d)), chi(k.vaiP, k.khuyuP, k.coTayP, c.chi, d.ao, v) + tron(k.coTayP, c.tayR, c.gang ?? mauDa(d)),
      THAN[c.than](d, k, tl, v), doThan(d, k, tl, c.co ?? 1, m.lac) + doCam(d, k, m.tay, c.co ?? 1), dau(d, k, m, tl, c.dau));
    return c.loc ? c.loc(s, d, k, tl) : s;
  } };
}
const pha = (h: string, k: number, voi = 255) => { const s = h.replace('#', ''); if (!/^[0-9a-fA-F]{6}$/.test(s)) return h; return '#' + [0, 2, 4].map(i => Math.round(parseInt(s.slice(i, i + 2), 16) * (1 - k) + voi * k).toString(16).padStart(2, '0')).join(''); };
const GIU = new Set(['#1b2433', '#7f1d1d']);
/** Đổi mọi màu tô trừ mắt, miệng và các màu giữ lại. */
const doiMau = (s: string, ham: (h: string) => string, giu: string[] = []) => s.replace(/(fill="|stroke:)(#[0-9a-fA-F]{6})/g, (_, a, h) => a + (GIU.has(h) || giu.includes(h) ? h : ham(h)));
const diemSang = (k: Khop, tl: TiLe) => `<ellipse class="ko" cx="${f(k.dau[0] - tl.dauR * 0.38)}" cy="${f(k.dau[1] - tl.dauR * 0.42)}" rx="${f(tl.dauR * 0.24)}" ry="${f(tl.dauR * 0.14)}" fill="#fff" opacity=".5"/>`;
const T = (dauR: number, vaiY: number, hongY: number, vaiRong: number, hongRong: number, coDai: number, tay: [number, number], chan: [number, number]): TiLe => ({ dauR, vaiY, hongY, vaiRong, hongRong, coDai, tay, chan });

Object.assign(KIEU_NV, {
  tron: taoKieu({ ten: 'Tròn mũm mĩm', mo: 'thân bầu dục tròn, tay chân ngắn mập', tiLe: T(26, 84, 122, 20, 9, 8, [14, 13], [12, 12]), chi: 11, tayR: 5.5, than: 'tron' }),
  cao: taoKieu({ ten: 'Dáng cao thanh', mo: 'đầu nhỏ, người dài, tay chân thon', tiLe: T(13, 46, 96, 12, 5, 5, [24, 23], [27, 27]), chi: 6, tayR: 3, than: 'thang', co: 0.7, giay: 3.4 }),
  tamgiac: taoKieu({ ten: 'Thân tam giác', mo: 'kiểu người đồ hoạ thông tin, thân loe xuống', tiLe: T(17, 60, 106, 12, 6, 5, [20, 19], [22, 22]), chi: 6.5, tayR: 3.2, than: 'tamgiac', vien: false, dau: { mat: 'nho', ma: false, mieng: false }, co: 0.8 }),
  khoi: taoKieu({ ten: 'Khối vuông', mo: 'thân hộp chữ nhật, tay chân thẳng như khối', tiLe: T(22, 72, 112, 17, 9, 6, [18, 17], [19, 19]), chi: 9, tayR: 4.2, than: 'thang', heSoNet: 1.1, giay: 5 }),
  bot: taoKieu({ ten: 'Đất nặn', mo: 'mảng tròn dày, không viền, có điểm sáng bóng như đất nặn', tiLe: T(27, 84, 120, 19, 9, 10, [16, 15], [14, 14]), chi: 12, tayR: 6, than: 'mem', vien: false, dau: { mat: 'cham', net: 2.4 }, loc: (s, d, k, tl) => s + diemSang(k, tl) }),
  icon: taoKieu({ ten: 'Biểu tượng', mo: 'người biểu tượng như biển chỉ dẫn, đầu tách rời, không vẽ mặt', tiLe: T(16, 62, 106, 13, 6, 10, [20, 19], [22, 22]), chi: 8, tayR: 4, than: 'ong', vien: false, dau: { khongMat: true } }),
  tre: taoKieu({ ten: 'Đầu to trẻ thơ', mo: 'đầu rất to, người bé, hợp phim thiếu nhi', tiLe: T(36, 96, 124, 15, 7, 12, [13, 12], [12, 12]), chi: 9, tayR: 4.6, than: 'mem', dau: { mat: 'to' }, co: 0.8 }),
  ongcaosu: taoKieu({ ten: 'Tay ống mềm', mo: 'tay chân mảnh như ống mềm, găng trắng, giày to, kiểu hoạt hình xưa', tiLe: T(22, 70, 108, 14, 6, 6, [21, 20], [21, 21]), chi: 3.6, chan: 4, tayR: 5.5, gang: '#ffffff', than: 'tron', giay: 6, dau: { mat: 'to' } }),
  vienrong: taoKieu({ ten: 'Nét viền nhạt màu', mo: 'nét viền rõ, mảng màu nhạt như tranh tô dở', tiLe: T(26, 84, 120, 18, 8, 10, [17, 16], [15, 15]), chi: 9, tayR: 4.6, than: 'mem', heSoNet: 1.1, loc: s => doiMau(s, h => pha(h, 0.55)) }),
  bongtoi: taoKieu({ ten: 'Bóng đen', mo: 'hình bóng tối, chỉ giữ màu áo và mũ, hợp phim tài liệu', tiLe: T(20, 64, 108, 15, 7, 5, [20, 19], [22, 22]), chi: 7.5, tayR: 3.6, than: 'mem', vien: false, dau: { khongMat: true }, loc: (s, d) => doiMau(s, () => '#1E1B2E', [d.ao, d.mauPk ?? MAU_PK[d.pk ?? ''] ?? '#000000', d.mauCo ?? MAU_CO[d.co ?? ''] ?? '#000000'].filter(Boolean)) }),
  kawaii: taoKieu({ ten: 'Dễ thương', mo: 'mắt to có đốm sáng, má hồng, tay chân bé xíu', tiLe: T(31, 92, 122, 16, 7, 10, [12, 11], [11, 11]), chi: 9, tayR: 4.2, than: 'tron', dau: { mat: 'to' }, co: 0.8 }),
  dauduoi: taoKieu({ ten: 'Đầu dẹt ngang', mo: 'đầu bầu ngang to bè, thân gọn, vẽ vui', tiLe: T(22, 76, 114, 16, 8, 6, [17, 16], [18, 18]), chi: 8, tayR: 4, than: 'mem', dau: { sx: 1.35 } }),
  bupbego: taoKieu({ ten: 'Búp bê gỗ', mo: 'thân trụ tròn như búp bê gỗ, tay mảnh, mặt chấm', tiLe: T(21, 72, 118, 13, 7, 4, [18, 17], [16, 16]), chi: 5.5, tayR: 3.4, than: 'ong', co: 0.8, loc: (s, d, k, tl) => s + diemSang(k, tl) }),
  khacgo: taoKieu({ ten: 'Tranh khắc gỗ', mo: 'nét đen rất dày, mảng màu phẳng, hợp gói tranh dân gian', heSoNet: 1.8, tiLe: T(24, 80, 118, 18, 9, 8, [17, 16], [16, 16]), chi: 10, tayR: 4.8, than: 'thang', dau: { mat: 'nho', ma: false } }),
  manocanh: taoKieu({ ten: 'Ma-nơ-canh', mo: 'người mẫu khớp tròn, thấy rõ khớp vai, khuỷu, gối, hợp phim hướng dẫn động tác', tiLe: T(18, 62, 106, 14, 7, 7, [20, 19], [22, 22]), chi: 7, tayR: 3.6, than: 'ong', dau: { mat: 'nho', ma: false, mieng: false },
    loc: (s, d, k) => { const i = s.lastIndexOf('<g transform="translate('), khop = [k.vaiT, k.vaiP, k.khuyuT, k.khuyuP, k.goiT, k.goiP, k.hangT, k.hangP].map(p => tron(p, 3.4, pha(d.ao, 0.45, 0))).join(''); return s.slice(0, i) + khop + s.slice(i); } }),
});

Object.defineProperty(KIEU_NV, 'deo', { enumerable: true, get: () => VE_DEO }); // da.ts và deo.ts gọi nhau: lấy muộn để thứ tự nạp không làm mất kiểu này
Object.defineProperty(KIEU_NV, 'hiendai', { enumerable: true, get: () => VE_HIEN_DAI });
