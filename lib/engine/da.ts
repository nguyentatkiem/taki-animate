// 5 kiểu vẽ nhân vật. Mỗi kiểu là một hàm "mặc da" lên cùng bộ khớp: nhận hồ sơ diễn viên và vị trí khớp, trả mô tả hình.
// Dấu hiệu nhận dạng (kiểu tóc, màu tóc, màu áo, phụ kiện) được giữ ở mọi kiểu vẽ.
import { KHO } from '../kho';
import type { TDienVien } from '../schema';
import type { Diem, KhauHinh, Khop, TiLe } from './xuong';

export interface Mat { mat: string; mieng: KhauHinh; nham: boolean; dau: number; tay: string }
export interface KieuNV { ten: string; mo: string; tiLe: TiLe; khongVien?: boolean; heSoNet?: number; ve: (d: TDienVien, k: Khop, m: Mat, tl: TiLe) => string }
const f = (n: number) => Math.round(n * 10) / 10, P = (p: Diem) => `${f(p[0])} ${f(p[1])}`;
const MIENG: Record<string, [string, boolean]> = { A: ['M43 60 Q50 75 57 60Z', true], E: ['M42 62 Q50 69 58 62Z', true], O: ['M46 64 a4 5 0 1 0 8 0 a4 5 0 1 0 -8 0Z', true], U: ['M47.5 64 a2.5 3 0 1 0 5 0 a2.5 3 0 1 0 -5 0Z', true], M: ['M44 64 L56 64', false] };
/** Màu mặc định của các phụ kiện đổi được màu. */
export const MAU_PK: Record<string, string> = { mu: '#1E40AF', khanvan: '#2F4A7A', mucoi: '#5B7A3A', mutru: '#9CA3AF', non: '#E8D5A3' };
const mauDa = (d: TDienVien) => d.da ?? '#F6C9A2', mauToc = (d: TDienVien) => d.toc ?? '#2B1B12', mauQuan = (d: TDienVien) => d.quan ?? '#0F2A4A';
const toc = (d: TDienVien) => (KHO.toc[d.kieu ?? 'ngan'] ?? KHO.toc.ngan).map(x => x.replaceAll('{T}', mauToc(d)));
/** Một đoạn tay hoặc chân đi qua 3 khớp. vien = có nét viền bao ngoài. */
const chi = (a: Diem, b: Diem, c: Diem, day: number, mau: string, vien = true) => `${vien ? `<path class="tayv" data-d="${day}" d="M${P(a)} L${P(b)} L${P(c)}"/>` : ''}<path class="tay" data-d="${day}" d="M${P(a)} L${P(b)} L${P(c)}" style="stroke:${mau}"/>`;
const tron = (p: Diem, r: number, mau: string, lop = '') => `<circle ${lop ? `class="${lop}"` : ''} cx="${f(p[0])}" cy="${f(p[1])}" r="${r}" fill="${mau}"/>`;
const truoc = (k: Khop, tl: TiLe, ben: 'T' | 'P') => Math.abs((ben === 'T' ? k.coTayT : k.coTayP)[0] - k.than[0]) < tl.vaiRong + 2 && (ben === 'T' ? k.coTayT : k.coTayP)[1] > k.than[1];
/** Đầu: tóc, mặt, phụ kiện vẽ trong hệ toạ độ đầu chuẩn (tâm 50,48, bán kính 30) rồi co theo cỡ đầu của từng kiểu vẽ. */
function dau(d: TDienVien, k: Khop, m: Mat, tl: TiLe, o: { net?: number; mat?: 'cham' | 'to' | 'nho'; ma?: boolean; mieng?: boolean } = {}) {
  const [sau, tr] = toc(d), nm = KHO.netMat[m.mat] ?? KHO.netMat.vui, n = o.net ? ` style="stroke-width:${o.net}px"` : '', r = m.mat === 'ngac' ? 1.3 : 1;
  const mat = m.nham ? `<path d="M35 50h8 M57 50h8" fill="none"${n}/>` : m.mat === 'cuoi' ? `<path d="M35 51 Q39 46 43 51 M57 51 Q61 46 65 51" fill="none"${n}/>`
    : o.mat === 'to' ? `<ellipse class="ko" cx="39" cy="50" rx="${4.2 * r}" ry="${5.8 * r}" fill="#1b2433"/><ellipse class="ko" cx="61" cy="50" rx="${4.2 * r}" ry="${5.8 * r}" fill="#1b2433"/><circle class="ko" cx="40.5" cy="47.5" r="1.7" fill="#fff"/><circle class="ko" cx="62.5" cy="47.5" r="1.7" fill="#fff"/>`
    : `<circle class="ko" cx="39" cy="50" r="${(o.mat === 'nho' ? 2.6 : 3.4) * r}" fill="#1b2433"/><circle class="ko" cx="61" cy="50" r="${(o.mat === 'nho' ? 2.6 : 3.4) * r}" fill="#1b2433"/>`;
  const mg = m.mieng !== 'nghi' ? MIENG[m.mieng] : [nm[0], !!nm[1]] as [string, boolean];
  let pk = ((d.pk && KHO.phuKien[d.pk]) || '').replaceAll('fill="none"/>', `fill="none"${n}/>`);
  const mauGoc = MAU_PK[d.pk ?? '']; if (mauGoc && d.mauPk) pk = pk.replaceAll(mauGoc, d.mauPk); // mũ, khăn đổi được màu
  return `<g transform="translate(${f(k.dau[0])} ${f(k.dau[1])}) rotate(${f(m.dau)}) scale(${f(tl.dauR / 30 * 100) / 100}) translate(-50 -48)">${sau}<circle cx="50" cy="48" r="30" fill="${mauDa(d)}"/>${tr}${mat}`
    + (o.ma === false ? '' : `<ellipse class="ko" cx="32" cy="60" rx="5" ry="3" fill="#F28B82" opacity=".55"/><ellipse class="ko" cx="68" cy="60" rx="5" ry="3" fill="#F28B82" opacity=".55"/>`)
    + (nm[2] && !m.nham ? `<path d="${nm[2]}" fill="none"${n}/>` : '') + (d.rau === 2 ? `<path d="M37 61 Q50 56 63 61 Q62 84 50 93 Q38 84 37 61Z" fill="${mauToc(d)}"/>` : d.rau ? `<path d="M41 59 Q50 54 59 59 Q50 63 41 59Z" fill="${mauToc(d)}"/>` : '')
    + (o.mieng === false && m.mieng === 'nghi' ? '' : `<path d="${mg[0]}" fill="${mg[1] ? '#7f1d1d' : 'none'}"${mg[1] ? '' : n}/>`) + pk + '</g>';
}
export const bong = (k: Khop) => `<ellipse class="ko" cx="${f((k.coChanT[0] + k.coChanP[0]) / 2)}" cy="153" rx="${f(Math.max(14, Math.abs(k.coChanP[0] - k.coChanT[0]) / 2 + 14))}" ry="4.5" fill="rgba(0,0,0,.16)"/>`;
const doCam = (d: TDienVien, k: Khop, tay: string, co = 1) => tay === 'so' ? `<rect x="${f((k.coTayT[0] + k.coTayP[0]) / 2 - 12 * co)}" y="${f((k.coTayT[1] + k.coTayP[1]) / 2 - 11 * co)}" width="${24 * co}" height="${17 * co}" rx="2" fill="#fff"/>` : '';
/** Thân mềm: vai bo tròn xuống hông. */
const thanMem = (d: TDienVien, k: Khop, rv: number, rh: number, vong = 12) => `<path d="M${f(k.vaiT[0] - rv)} ${f(k.vaiT[1] - 2)} Q${P([k.than[0], k.than[1] - vong])} ${f(k.vaiP[0] + rv)} ${f(k.vaiP[1] - 2)} L${f(k.hangP[0] + rh)} ${f(k.hong[1] + 4)} Q${f(k.hong[0])} ${f(k.hong[1] + 11)} ${f(k.hangT[0] - rh)} ${f(k.hong[1] + 4)}Z" fill="${d.ao}"/>`;
/** Chi tiết trên thân: cà vạt, tạp dề và trang phục (vest, váy, giao lĩnh, giáp). hw = nửa bề ngang thân của kiểu vẽ. */
const doThan = (d: TDienVien, k: Khop, tl: TiLe, co = 1) => {
  const [x, y] = k.than, h = k.hong[1] - y, hw = Math.max(5, tl.vaiRong + 2), q = (a: number, b: number) => `${f(x + a * hw)} ${f(y + b * h)}`;
  const phuc: Record<string, string> = {
    vest: `<path d="M${q(-0.42, -0.04)} L${q(0.42, -0.04)} L${q(0, 0.55)}Z" fill="#fff"/><path d="M${q(-0.42, -0.04)} L${q(0, 0.55)} L${q(0.42, -0.04)}" fill="none"/>`,
    vay: `<path d="M${q(-0.9, 0.72)} L${q(0.9, 0.72)} L${f(x + hw * 1.4)} ${f(k.hong[1] + 15)} L${f(x - hw * 1.4)} ${f(k.hong[1] + 15)}Z" fill="${mauQuan(d)}"/>`,
    giaolinh: `<path d="M${q(-0.6, -0.04)} L${q(0.3, 0.56)} M${q(0.6, -0.04)} L${q(-0.08, 0.3)}" fill="none"/><rect x="${f(x - hw - 1)}" y="${f(y + h * 0.62)}" width="${f(hw * 2 + 2)}" height="${f(h * 0.17)}" rx="1" fill="#B23A2E"/>`,
    giap: `<path d="M${q(-0.82, 0.04)} L${q(0.82, 0.04)} L${q(0.72, 0.7)} L${q(0, 0.92)} L${q(-0.72, 0.7)}Z" fill="#9CA3AF"/><circle class="ko" cx="${f(x - hw * 0.36)}" cy="${f(y + h * 0.3)}" r="${f(Math.max(1, hw * 0.09))}" fill="#4B5563"/><circle class="ko" cx="${f(x + hw * 0.36)}" cy="${f(y + h * 0.3)}" r="${f(Math.max(1, hw * 0.09))}" fill="#4B5563"/>`,
  };
  return (phuc[d.phuc ?? ''] ?? '') + (d.pk === 'cavat' ? `<path d="M${f(x - 3 * co)} ${f(y - 2)} L${f(x + 3 * co)} ${f(y - 2)} L${f(x + 5 * co)} ${f(y + h * 0.55)} L${f(x)} ${f(y + h * 0.75)} L${f(x - 5 * co)} ${f(y + h * 0.55)}Z" fill="#DC2626"/>` : '') + (d.pk === 'tapde' ? `<path d="M${f(x - 14 * co)} ${f(y + h * 0.22)} L${f(x + 14 * co)} ${f(y + h * 0.22)} L${f(x + 16 * co)} ${f(y + h + 3)} L${f(x - 16 * co)} ${f(y + h + 3)}Z" fill="#fff"/>` : '');
};
function xepLop(k: Khop, tl: TiLe, chan: string, tayT: string, tayP: string, than: string, giua: string, dauVe: string) {
  const tT = truoc(k, tl, 'T'), tP = truoc(k, tl, 'P');
  return chan + (tT ? '' : tayT) + (tP ? '' : tayP) + than + giua + (tT ? tayT : '') + (tP ? tayP : '') + dauVe;
}

export const KIEU_NV: Record<string, KieuNV> = {
  chibi: { ten: 'Chibi đầy đặn', mo: 'đầu to, thân tròn, viền theo gói phong cách', tiLe: { dauR: 30, vaiY: 86, hongY: 120, vaiRong: 19, hongRong: 8, coDai: 12, tay: [17, 16], chan: [15, 15] },
    ve: (d, k, m, tl) => xepLop(k, tl, chi(k.hangT, k.goiT, k.coChanT, 11, mauQuan(d)) + chi(k.hangP, k.goiP, k.coChanP, 11, mauQuan(d)),
      chi(k.vaiT, k.khuyuT, k.coTayT, 10, d.ao) + tron(k.coTayT, 5, mauDa(d)), chi(k.vaiP, k.khuyuP, k.coTayP, 10, d.ao) + tron(k.coTayP, 5, mauDa(d)),
      thanMem(d, k, 3, 12), doThan(d, k, tl) + doCam(d, k, m.tay), dau(d, k, m, tl)) },
  anime: { ten: 'Anime viền đậm', mo: 'người cao, mắt to có đốm sáng, viền dày hơn', heSoNet: 1.25, tiLe: { dauR: 19, vaiY: 58, hongY: 102, vaiRong: 15, hongRong: 6, coDai: 6, tay: [21, 20], chan: [24, 24] },
    ve: (d, k, m, tl) => xepLop(k, tl, chi(k.hangT, k.goiT, k.coChanT, 8.5, mauQuan(d)) + chi(k.hangP, k.goiP, k.coChanP, 8.5, mauQuan(d)) + tron(k.coChanT, 4.2, '#1f2937') + tron(k.coChanP, 4.2, '#1f2937'),
      chi(k.vaiT, k.khuyuT, k.coTayT, 7.5, d.ao) + tron(k.coTayT, 3.8, mauDa(d)), chi(k.vaiP, k.khuyuP, k.coTayP, 7.5, d.ao) + tron(k.coTayP, 3.8, mauDa(d)),
      `<rect x="${f(k.co[0] - 3.5)}" y="${f(k.co[1] - 4)}" width="7" height="9" fill="${mauDa(d)}"/>` + thanMem(d, k, 2, 8, 7), doThan(d, k, tl, 0.8) + doCam(d, k, m.tay, 0.8), dau(d, k, m, tl, { mat: 'to' })) },
  que: { ten: 'Người que', mo: 'tay chân là nét, vẫn giữ tóc, màu áo và phụ kiện', tiLe: { dauR: 15, vaiY: 54, hongY: 100, vaiRong: 3, hongRong: 2, coDai: 2, tay: [20, 19], chan: [25, 25] },
    ve: (d, k, m, tl) => chi(k.hangT, k.goiT, k.coChanT, 4, 'var(--net)', false) + chi(k.hangP, k.goiP, k.coChanP, 4, 'var(--net)', false)
      + chi(k.than, k.than, k.hong, 9, d.ao) + (d.pk === 'cavat' ? chi(k.than, k.than, [k.than[0], k.than[1] + 16], 2.5, '#DC2626', false) : '') + (d.pk === 'tapde' ? chi([k.than[0], k.than[1] + 14], k.hong, k.hong, 9, '#fff', false) : '')
      + (d.phuc && d.phuc !== 'thuong' ? doThan({ ...d, pk: undefined }, k, tl, 0.6) : '') + chi(k.vaiT, k.khuyuT, k.coTayT, 4, 'var(--net)', false) + chi(k.vaiP, k.khuyuP, k.coTayP, 4, 'var(--net)', false) + doCam(d, k, m.tay, 0.7) + dau(d, k, m, tl, { mat: 'nho', ma: false, net: 2.6 }) },
  giay: { ten: 'Cắt giấy dán', mo: 'mảng phẳng không viền, mỗi mảng có bóng giấy', khongVien: true, tiLe: { dauR: 24, vaiY: 76, hongY: 114, vaiRong: 18, hongRong: 9, coDai: 8, tay: [17, 16], chan: [18, 18] },
    ve: (d, k, m, tl) => { const bg = (s: string) => `<g transform="translate(1.4 1.8)" opacity=".2">${s.replace(/fill="[^"]*"/g, 'fill="#000"').replace(/stroke:[^";]*/g, 'stroke:#000')}</g>${s}`;
      const thanVe = `<path d="M${f(k.vaiT[0] - 4)} ${f(k.vaiT[1] - 5)} L${f(k.vaiP[0] + 4)} ${f(k.vaiP[1] - 5)} L${f(k.hangP[0] + 12)} ${f(k.hong[1] + 6)} L${f(k.hangT[0] - 12)} ${f(k.hong[1] + 6)}Z" fill="${d.ao}"/>`;
      return xepLop(k, tl, bg(chi(k.hangT, k.goiT, k.coChanT, 10, mauQuan(d), false) + chi(k.hangP, k.goiP, k.coChanP, 10, mauQuan(d), false)),
        bg(chi(k.vaiT, k.khuyuT, k.coTayT, 9, d.ao, false) + tron(k.coTayT, 4.6, mauDa(d))), bg(chi(k.vaiP, k.khuyuP, k.coTayP, 9, d.ao, false) + tron(k.coTayP, 4.6, mauDa(d))),
        bg(thanVe), doThan(d, k, tl) + doCam(d, k, m.tay), `<g transform="translate(1.4 1.8)" opacity=".2">${tron(k.dau, tl.dauR, '#000')}</g>` + dau(d, k, m, tl, { net: 2.4 })); } },
  phang: { ten: 'Phẳng tối giản', mo: 'khối màu gọn, không viền, mặt chỉ còn mắt', khongVien: true, tiLe: { dauR: 20, vaiY: 63, hongY: 108, vaiRong: 14, hongRong: 7, coDai: 4, tay: [20, 19], chan: [21, 21] },
    ve: (d, k, m, tl) => xepLop(k, tl, chi(k.hangT, k.goiT, k.coChanT, 8, mauQuan(d), false) + chi(k.hangP, k.goiP, k.coChanP, 8, mauQuan(d), false),
      chi(k.vaiT, k.khuyuT, k.coTayT, 7, d.ao, false) + tron(k.coTayT, 3.2, mauDa(d)), chi(k.vaiP, k.khuyuP, k.coTayP, 7, d.ao, false) + tron(k.coTayP, 3.2, mauDa(d)),
      `<path class="tay" data-d="${f(tl.vaiRong * 2 + 7)}" d="M${P([k.than[0], k.than[1] + 4])} L${P([k.hong[0], k.hong[1] - 2])}" style="stroke:${d.ao}"/>`, doThan(d, k, tl, 0.8) + doCam(d, k, m.tay, 0.8), dau(d, k, m, tl, { mat: 'nho', ma: false, mieng: false, net: 2.2 })) },
};
