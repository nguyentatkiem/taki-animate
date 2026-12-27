// Kiểu vẽ "Minh họa Hiện đại v2" (Chuẩn Studio 95+ — DoubleP / Kurzgesagt Editorial Vector):
// - Giải phẫu mượt bằng đường cong Bézier liền khối (không lộ chấm tròn nối vai/khuỷu)
// - Hệ tóc điêu khắc riêng khớp 100% đường đầu + vệt sáng bóng tóc (specular ribbon)
// - Đổ khối 2 tông sắc nét + ánh sáng viền ấm (rim light) bên trái + bóng đổ dưới cằm
// - Kính râm / kính cận thiết kế sắc nét có vệt phản sáng kính chéo
// - Áo khoác / sơ mi / vest cắt may có ve áo, túi ngực, nếp gấp và giày sneaker 2 tông
import { KHO } from '../kho';
import type { TDienVien } from '../schema';
import { doCo, MAU_PK, type KieuNV, type Mat } from './da';
import { NET_DEO } from './deo';
import type { Diem, KhauHinh, Khop, TiLe } from './xuong';

const f = (n: number) => Math.round(n * 10) / 10;
const TOI = '#131722', MOM = '#5E1A22', LUOI = '#EB7880';

function pha(hex: string, k: number, dich = 0): string {
  const s = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(s)) return hex;
  return '#' + [0, 2, 4]
    .map(i => Math.max(0, Math.min(255, Math.round(parseInt(s.slice(i, i + 2), 16) * (1 - k) + dich * k)))
      .toString(16).padStart(2, '0'))
    .join('');
}

/** Ống tay/chân liền khối bằng đường cong mượt đi qua khớp giữa (không lộ cục tròn nối). */
function chiMuot(a: Diem, b: Diem, c: Diem, r1: number, r2: number, r3: number, mau: string, mauBong?: string): string {
  const perp = (p: Diem, q: Diem): Diem => {
    const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
    return [-dy / l, dx / l];
  };
  const n1 = perp(a, b), n3 = perp(b, c);
  const n2x = n1[0] + n3[0], n2y = n1[1] + n3[1], n2l = Math.hypot(n2x, n2y) || 1;
  const n2: Diem = [n2x / n2l, n2y / n2l];

  const L1: Diem = [a[0] + n1[0] * r1, a[1] + n1[1] * r1];
  const R1: Diem = [a[0] - n1[0] * r1, a[1] - n1[1] * r1];
  const L2: Diem = [b[0] + n2[0] * r2, b[1] + n2[1] * r2];
  const R2: Diem = [b[0] - n2[0] * r2, b[1] - n2[1] * r2];
  const L3: Diem = [c[0] + n3[0] * r3, c[1] + n3[1] * r3];
  const R3: Diem = [c[0] - n3[0] * r3, c[1] - n3[1] * r3];

  const main = `<path class="ko" d="M${f(L1[0])} ${f(L1[1])} Q${f(L2[0])} ${f(L2[1])} ${f(L3[0])} ${f(L3[1])} L${f(R3[0])} ${f(R3[1])} Q${f(R2[0])} ${f(R2[1])} ${f(R1[0])} ${f(R1[1])}Z" fill="${mau}"/>`
    + `<circle class="ko" cx="${f(a[0])}" cy="${f(a[1])}" r="${f(r1 * 0.96)}" fill="${mau}"/>`;
  if (!mauBong) return main;
  // Nửa bóng đổ dọc phía trong/phải
  const sh = `<path class="ko" d="M${f(a[0])} ${f(a[1])} Q${f(b[0])} ${f(b[1])} ${f(c[0])} ${f(c[1])} L${f(R3[0])} ${f(R3[1])} Q${f(R2[0])} ${f(R2[1])} ${f(R1[0])} ${f(R1[1])}Z" fill="${mauBong}"/>`;
  return main + sh;
}

/** Bàn tay tinh gọn có lòng bàn tay, ngón cái và ngón chỉ mềm mại. */
function banTayStudio(kh: Diem, c: Diem, da: string, daToi: string, chiTay: boolean): string {
  const ang = Math.atan2(c[1] - kh[1], c[0] - kh[0]) * 180 / Math.PI;
  return `<g transform="translate(${f(c[0])} ${f(c[1])}) rotate(${f(ang)})">`
    + `<path class="ko" d="M-1.5 -3.1 Q3.8 -3.6 5.4 -1.4 Q6.2 0.2 5.2 2.2 Q3.5 3.6 -1.5 3.0Z" fill="${da}"/>`
    + `<path class="ko" d="M0.5 -2.8 Q3.4 -5.2 5.0 -3.6 Q5.4 -2.2 2.4 -1.4Z" fill="${da}"/>`
    + `<path class="ko" d="M-1 1.4 Q3 2.4 5 1.8 Q3.5 3.4 -1.2 2.8Z" fill="${daToi}"/>`
    + (chiTay ? `<rect class="ko" x="3.4" y="-1.8" width="6.5" height="2.1" rx="1.05" fill="${da}"/>` : '')
    + `</g>`;
}

/** Giày sneaker / giày tây 2 tông có mũi cong & đế sáng sắc nét. */
function giayStudio(c: Diem): string {
  const x = c[0], y = c[1];
  return `<g transform="translate(${f(x)} ${f(y)})">`
    + `<path class="ko" d="M-4.6 -2.6 L2.8 -2.6 Q8.6 -2.2 10.6 1.5 L-5.2 1.5Z" fill="#1C2230"/>`
    + `<path class="ko" d="M-2.2 -1.2 L2.5 -1.2 Q4.2 -0.6 4.8 0.4 L-2.6 0.4Z" fill="rgba(255,255,255,0.16)"/>`
    + `<rect class="ko" x="-5.4" y="1.2" width="16.2" height="2.1" rx="1" fill="#F1F5F9"/>`
    + `</g>`;
}

/** Hệ tóc điêu khắc riêng khớp 100% khuôn đầu Studio (không bao giờ bị hở trán hay lệch). */
function tocStudio(kieu: string | undefined, mau: string, g: number): [string, string] {
  const k = kieu ?? 'ngan';
  const sang = pha(mau, 0.2, 255), toi = pha(mau, 0.25, 0);
  const dx = f(g * 1.6);
  if (k === 'troc') return ['', ''];
  if (k === 'hoi') {
    // Tóc hai bên thái dương (người lớn tuổi / ông)
    return ['', `<path class="ko" d="M23 36 Q22 48 26 54 Q29 48 28 38Z M77 36 Q78 48 74 54 Q71 48 72 38Z" fill="${mau}"/>`];
  }
  if (k === 'dai' || k === 'xoan' || k === 'duoi' || k === 'buoc' || k === 'tet') {
    const sau = `<path class="ko" d="M22 36 Q18 68 24 94 Q50 100 76 94 Q82 68 78 36 Q74 14 50 14 Q26 14 22 36Z" fill="${toi}"/>`;
    const truoc = `<g transform="translate(${dx} 0)">`
      + `<path class="ko" d="M24 42 Q24 14 50 14 Q76 14 76 42 Q72 28 60 25 Q46 23 33 32 Q27 36 24 42Z" fill="${mau}"/>`
      + `<path class="ko" d="M34 22 Q50 17 65 23 Q50 22 34 22Z" fill="${sang}" opacity="0.55"/>`
      + `</g>`;
    return [sau, truoc];
  }
  if (k === 'bob' || k === 'ngang') {
    const sau = `<path class="ko" d="M22 38 Q20 62 27 72 Q50 76 73 72 Q80 62 78 38 Q74 14 50 14 Q26 14 22 38Z" fill="${toi}"/>`;
    const truoc = `<g transform="translate(${dx} 0)">`
      + `<path class="ko" d="M24 44 Q24 14 50 14 Q76 14 76 44 Q71 29 56 26 Q42 25 29 34Z" fill="${mau}"/>`
      + `<path class="ko" d="M34 21 Q50 17 64 22 Q50 21 34 21Z" fill="${sang}" opacity="0.5"/>`
      + `</g>`;
    return [sau, truoc];
  }
  if (k === 'vuot' || k === 'sat') {
    // Tóc nam vuốt ngược hiện đại (chuẩn DoubleP)
    const truoc = `<g transform="translate(${dx} 0)">`
      + `<path class="ko" d="M25 41 Q23 22 36 14 Q52 8 68 15 Q77 22 75 41 Q73 29 66 26 Q52 22 36 26 Q28 29 25 41Z" fill="${mau}"/>`
      + `<path class="ko" d="M34 19 Q50 13 65 19 Q51 18 34 19Z" fill="${sang}" opacity="0.55"/>`
      + `</g>`;
    return ['', truoc];
  }
  if (k === 'roi' || k === 'xoanngan') {
    const truoc = `<g transform="translate(${dx} 0)">`
      + `<path class="ko" d="M24 42 Q22 22 33 14 L39 18 Q48 10 58 15 L63 12 Q76 18 76 42 Q72 28 62 26 L54 30 L45 25 L34 31 Q28 33 24 42Z" fill="${mau}"/>`
      + `<path class="ko" d="M36 20 Q50 15 64 21 Q50 19 36 20Z" fill="${sang}" opacity="0.5"/>`
      + `</g>`;
    return ['', truoc];
  }
  // Mặc định: tóc ngắn chải lệch thanh lịch
  const truoc = `<g transform="translate(${dx} 0)">`
    + `<path class="ko" d="M24 42 Q24 16 50 14 Q76 16 76 42 Q73 29 64 26 Q49 23 36 29 Q28 33 24 42Z" fill="${mau}"/>`
    + `<path class="ko" d="M35 21 Q50 16 64 21 Q50 20 35 21Z" fill="${sang}" opacity="0.5"/>`
    + `</g>`;
  return ['', truoc];
}

/** Mắt biểu cảm gọn gàng chuẩn editorial. */
function veMatStudio(k: string, x: number, y: number, co: number, lx: number, ly: number): string {
  if (k === 'cuoi') return `<path d="M${f(x - 4.2 * co)} ${y + 1} Q${f(x)} ${y - 4.2} ${f(x + 4.2 * co)} ${y + 1}" fill="none" style="stroke:${TOI};stroke-width:2.1px;stroke-linecap:round"/>`;
  if (k === 'nham') return `<path d="M${f(x - 4.2 * co)} ${y} Q${f(x)} ${y + 2.8} ${f(x + 4.2 * co)} ${y}" fill="none" style="stroke:${TOI};stroke-width:1.9px;stroke-linecap:round"/>`;
  if (k === 'chiu') {
    const h = x < 50 ? 1 : -1;
    return `<path d="M${f(x - 3.4 * h * co)} ${y - 2.8} L${f(x + 2.8 * h * co)} ${y} L${f(x - 3.4 * h * co)} ${y + 2.8}" fill="none" style="stroke:${TOI};stroke-width:2.1px;stroke-linecap:round"/>`;
  }
  const rx = (k === 'to' ? 4.4 : 3.5) * co, ry = k === 'to' ? 5.0 : 4.0;
  const px = x + lx * (rx * 0.34), py = y + ly * (ry * 0.28);
  return `<ellipse class="ko" cx="${f(x)}" cy="${y}" rx="${f(rx)}" ry="${ry}" fill="#FFFFFF"/>`
    + `<ellipse class="ko" cx="${f(px)}" cy="${f(py)}" rx="${f(rx * 0.56)}" ry="${f(ry * 0.62)}" fill="${TOI}"/>`
    + `<circle class="ko" cx="${f(px + 0.85)}" cy="${f(py - 0.95)}" r="0.85" fill="#FFFFFF"/>`;
}

function veMiengStudio(tam: 1 | 0 | -1, mieng: string, khau: KhauHinh, x: number): string {
  const y = 65;
  if (khau !== 'nghi' && khau !== 'M') {
    const [w, h] = khau === 'A' ? [5.8, 5.8] : khau === 'E' ? [6.4, 3.8] : khau === 'O' ? [4.0, 5.0] : [2.8, 3.4];
    return `<ellipse class="ko" cx="${x}" cy="${f(y + 1)}" rx="${w}" ry="${f(h * 0.76)}" fill="${MOM}"/>`
      + (khau === 'A' || khau === 'E' ? `<rect class="ko" x="${f(x - w * 0.68)}" y="${f(y - h * 0.52)}" width="${f(w * 1.36)}" height="2.0" rx="1" fill="#FFFFFF"/>` : '')
      + (khau === 'A' || khau === 'O' ? `<ellipse class="ko" cx="${x}" cy="${f(y + h * 0.44)}" rx="${f(w * 0.48)}" ry="${f(h * 0.24)}" fill="${LUOI}"/>` : '');
  }
  if (mieng === 'cuoito') {
    return `<path class="ko" d="M${x - 6.6} ${y - 1.8} Q${x} ${y - 0.5} ${x + 6.6} ${y - 1.8} Q${x + 5.6} ${y + 6} ${x} ${y + 6} Q${x - 5.6} ${y + 6} ${x - 6.6} ${y - 1.8}Z" fill="${MOM}"/>`
      + `<path class="ko" d="M${x - 5.4} ${y - 1.2} L${x + 5.4} ${y - 1.2} L${x + 4.5} ${y + 0.9} L${x - 4.5} ${y + 0.9}Z" fill="#FFFFFF"/>`;
  }
  if (mieng === 'meu' || tam < 0) return `<path d="M${x - 4.6} ${y + 1.8} Q${x} ${y - 2.4} ${x + 4.6} ${y + 1.8}" fill="none" style="stroke:${TOI};stroke-width:1.9px;stroke-linecap:round"/>`;
  if (mieng === 'thang') return `<path d="M${x - 4.4} ${y} L${x + 4.4} ${y}" fill="none" style="stroke:${TOI};stroke-width:1.9px;stroke-linecap:round"/>`;
  return `<path d="M${x - 5.2} ${y - 0.4} Q${x} ${y + 3.8} ${x + 5.2} ${y - 0.4}" fill="none" style="stroke:${TOI};stroke-width:1.9px;stroke-linecap:round"/>`;
}

/** Kính râm / kính cận thiết kế riêng sắc nét có vệt phản sáng chéo. */
function kinhStudio(pk: string | undefined, cx: number): string {
  if (!pk) return '';
  if (pk === 'kinhram') {
    const x1 = cx - 15.5, x2 = cx + 2.5, y = 43;
    return `<rect class="ko" x="${f(x1)}" y="${y}" width="13" height="9.2" rx="2.4" fill="#12161F"/>`
      + `<rect class="ko" x="${f(x2)}" y="${y}" width="13" height="9.2" rx="2.4" fill="#12161F"/>`
      + `<rect class="ko" x="${f(x1 + 12.5)}" y="${y + 2.2}" width="5.5" height="2.2" fill="#12161F"/>`
      + `<path class="ko" d="M${f(x1 + 2.5)} ${y + 1} L${f(x1 + 5.5)} ${y + 1} L${f(x1 + 2.5)} ${y + 8} L${f(x1 + 0.8)} ${y + 8}Z" fill="rgba(255,255,255,0.28)"/>`
      + `<path class="ko" d="M${f(x2 + 2.5)} ${y + 1} L${f(x2 + 5.5)} ${y + 1} L${f(x2 + 2.5)} ${y + 8} L${f(x2 + 0.8)} ${y + 8}Z" fill="rgba(255,255,255,0.28)"/>`;
  }
  if (pk === 'kinh') {
    return `<g transform="translate(${f(cx - 50)} -0.5) scale(0.84)" style="transform-origin:50px 49px"><circle cx="38" cy="49" r="8.5" fill="rgba(255,255,255,0.16)" style="stroke:#1E293B;stroke-width:2px"/><circle cx="62" cy="49" r="8.5" fill="rgba(255,255,255,0.16)" style="stroke:#1E293B;stroke-width:2px"/><path d="M46.5 49 L53.5 49" fill="none" style="stroke:#1E293B;stroke-width:2px"/></g>`;
  }
  if (pk === 'kinhvuong') {
    const x1 = cx - 15, x2 = cx + 2, y = 43.5;
    return `<rect x="${f(x1)}" y="${y}" width="13" height="8.8" rx="1.8" fill="rgba(255,255,255,0.16)" style="stroke:#1E293B;stroke-width:1.8px"/>`
      + `<rect x="${f(x2)}" y="${y}" width="13" height="8.8" rx="1.8" fill="rgba(255,255,255,0.16)" style="stroke:#1E293B;stroke-width:1.8px"/>`
      + `<path d="M${f(x1 + 13)} ${y + 3.5} L${f(x2)} ${y + 3.5}" fill="none" style="stroke:#1E293B;stroke-width:1.8px"/>`;
  }
  return '';
}

function veDauStudio(d: TDienVien, k: Khop, m: Mat, tl: TiLe): [string, string] {
  const da = d.da ?? '#E6BA95', daToi = pha(da, 0.14, 18), daSang = pha(da, 0.18, 255);
  const mauToc = d.toc ?? '#1D202A';
  const n = NET_DEO[m.mat] ?? NET_DEO.vui;
  const s = tl.dauR / 27;
  const tf = `translate(${f(k.dau[0])} ${f(k.dau[1])}) rotate(${f(m.dau)}) scale(${s.toFixed(3)}) translate(-50 -48)`;

  const g = Math.max(-1, Math.min(1, m.nhin ?? 0.28));
  const [tocSau, tocTruoc] = tocStudio(d.kieu, mauToc, g);
  const tocSauG = tocSau ? `<g transform="${tf}"><g transform="rotate(${f(m.lac ?? 0)} 50 22)">${tocSau}</g></g>` : '';

  if (m.lung) {
    const troc = d.kieu === 'troc';
    return ['', `<g transform="${tf}"><path class="ko" d="M26 42 Q26 18 50 18 Q74 18 74 42 Q74 63 62 73 Q50 80 38 73 Q26 63 26 42Z" fill="${troc ? da : mauToc}"/></g>`];
  }

  const cx = 50 + g * 5.5, lx = m.liec?.[0] ?? n.liec?.[0] ?? g * 0.4, ly = m.liec?.[1] ?? n.liec?.[1] ?? 0;
  const xa = 1 - Math.abs(g) * 0.14, y = 48.5, x1 = cx - 9.2, x2 = cx + 9.2 - Math.abs(g) * 0.7;
  const c1 = g < 0 ? xa : 1, c2 = g > 0 ? xa : 1;
  const nham = m.nham && (n.t === 'thuong' || n.t === 'to' || n.t === 'lim');

  // Khuôn mặt điêu khắc + ánh sáng viền ấm bên trái + bóng đổ sắc nét bên phải
  const matHinh = `<path class="ko" d="M26 42 Q26 19 50 19 Q74 19 74 42 Q74 63 62 73 Q50 80 38 73 Q26 63 26 42Z" fill="${da}"/>`
    + `<path class="ko" d="M26 42 Q26 22 42 20 Q32 28 31 44 Q31 61 40 72 Q26 62 26 42Z" fill="${daSang}" opacity="0.45"/>`
    + `<path class="ko" d="M53 19 Q74 21 74 42 Q74 63 62 73 Q56 77 50 77.5 Q62 68 63 46 Q63 28 53 19Z" fill="${daToi}"/>`;

  const tai = (tx: number) => `<ellipse class="ko" cx="${tx}" cy="51" rx="4" ry="5.8" fill="${da}"/><ellipse class="ko" cx="${tx}" cy="51.5" rx="1.8" ry="3" fill="${daToi}"/>`;
  const taiVe = g > 0.25 ? tai(24.5) : g < -0.25 ? tai(75.5) : tai(24.5) + tai(75.5);

  const mui = `<path class="ko" d="M${f(cx + g * 1.8)} 47.5 L${f(cx + g * 4 + 1.4)} 56 L${f(cx + g * 1.8 - 1)} 57Z" fill="${daToi}"/>`;
  const may = (x: number, ben: 1 | -1, v: [number, number, number]) =>
    `<path d="M${f(x - 4.8 * ben)} ${f(y - 8 - v[2] * 0.55 + v[1] * 0.55)} L${f(x + 4.4 * ben)} ${f(y - 8.6 - v[2] * 0.55 + v[0] * 0.55)}" fill="none" style="stroke:${TOI};stroke-width:2.4px;stroke-linecap:round"/>`;
  const mayV = n.may ? may(x1, 1, n.may) + may(x2, -1, n.mayP ?? n.may) : '';

  const kinh = kinhStudio(d.pk, cx);
  // Phụ kiện đội đầu (mũ, nón) giữ từ kho khi không phải kính
  let mu = '';
  if (d.pk && !['khong', 'kinh', 'kinhvuong', 'kinhram', 'khautrang', 'cavat', 'tapde'].includes(d.pk) && KHO.phuKien[d.pk]) {
    let pk = KHO.phuKien[d.pk];
    const goc = MAU_PK[d.pk];
    if (goc && d.mauPk) pk = pk.replaceAll(goc, d.mauPk);
    mu = `<g transform="translate(${f(g * 2)} -3) scale(0.92)" style="transform-origin:50px 26px">${pk}</g>`;
  }

  const rau = d.rau === 2
    ? `<path class="ko" d="M${cx - 10.5} 61 Q${cx} 57.5 ${cx + 10.5} 61 Q${cx + 9.5} 78 ${cx} 84 Q${cx - 9.5} 78 ${cx - 10.5} 61Z" fill="${mauToc}"/>`
    : d.rau
      ? `<path class="ko" d="M${f(cx - 7.5)} 60 Q${f(cx)} 56.8 ${f(cx + 7.5)} 60 Q${f(cx)} 59.4 ${f(cx - 7.5)} 60Z" fill="${mauToc}"/>`
      : '';

  return [
    tocSauG,
    `<g transform="${tf}">${taiVe}${matHinh}${tocTruoc}`
      + veMatStudio(nham ? 'nham' : n.t, x1, y, c1, lx, ly)
      + veMatStudio(nham ? 'nham' : n.p, x2, y, c2, lx, ly)
      + mui + rau + veMiengStudio(n.tam, n.mieng, m.mieng, f(cx + g * 1.1))
      + mayV + kinh + mu
      + `</g>`,
  ];
}

const TI_LE_HD: TiLe = { dauR: 15.2, vaiY: 50, hongY: 96, vaiRong: 15.5, hongRong: 8.5, coDai: 6, tay: [23, 21], chan: [26, 26] };

export const VE_HIEN_DAI: KieuNV = {
  ten: 'Minh họa Hiện đại (Studio)',
  mo: 'tỉ lệ người 1:5 chuẩn DoubleP / Kurzgesagt, giải phẫu mượt, tóc điêu khắc, ánh sáng viền',
  tiLe: TI_LE_HD,
  khongVien: true,
  deo: true,
  ve: (d, k, m, tl) => {
    const da = d.da ?? '#E6BA95', daToi = pha(da, 0.16, 15);
    const ao = d.ao, aoToi = pha(ao, 0.22, 8), aoSang = pha(ao, 0.18, 255);
    const quan = d.quan ?? '#1D2433', quanToi = pha(quan, 0.25, 5);
    const [tocSau, dau] = veDauStudio(d, k, m, tl);
    const [x, y] = k.than, hx = k.hong[0], hy = k.hong[1];
    const hw = tl.hongRong + 4.2 + ((d.dang ?? 1) - 1) * 9;

    // Cổ thanh gọn + bóng cằm
    const co = `<rect class="ko" x="${f(k.co[0] - 4)}" y="${f(k.co[1] - 5)}" width="8" height="12" rx="3" fill="${da}"/>`
      + `<path class="ko" d="M${f(k.co[0] - 4)} ${f(k.co[1] - 4)} Q${f(k.co[0])} ${f(k.co[1] + 2.2)} ${f(k.co[0] + 4)} ${f(k.co[1] - 4)} L${f(k.co[0] + 4)} ${f(k.co[1] - 6)} L${f(k.co[0] - 4)} ${f(k.co[1] - 6)}Z" fill="${daToi}"/>`;

    // Chân liền mạch (không cục khớp) + giày 2 tông
    const chanT = chiMuot(k.hangT, k.goiT, k.coChanT, 6.0, 4.7, 3.5, quanToi) + giayStudio(k.coChanT);
    const chanP = chiMuot(k.hangP, k.goiP, k.coChanP, 6.2, 4.9, 3.6, quan, 'rgba(10,14,24,0.16)') + giayStudio(k.coChanP);

    // Thân áo cắt may hiện đại: vai bo tự nhiên, ánh sáng viền trái, bóng khối phải, cổ áo chữ V gọn
    const than = `<path class="ko" d="M${f(k.vaiT[0] - 2)} ${f(k.vaiT[1] - 2)} Q${f(x)} ${f(y - 7.5)} ${f(k.vaiP[0] + 2)} ${f(k.vaiP[1] - 2)} Q${f(hx + hw + 1)} ${f((y + hy) / 2)} ${f(hx + hw)} ${f(hy + 4)} Q${f(hx)} ${f(hy + 7.5)} ${f(hx - hw)} ${f(hy + 4)} Q${f(hx - hw - 1)} ${f((y + hy) / 2)} ${f(k.vaiT[0] - 2)} ${f(k.vaiT[1] - 2)}Z" fill="${ao}"/>`
      // Rim light ấm dọc vai và sườn trái
      + `<path class="ko" d="M${f(k.vaiT[0] - 2)} ${f(k.vaiT[1] - 2)} Q${f(hx - hw - 1)} ${f((y + hy) / 2)} ${f(hx - hw)} ${f(hy + 4)} L${f(hx - hw + 3.2)} ${f(hy + 4.4)} Q${f(hx - hw + 2.2)} ${f((y + hy) / 2)} ${f(k.vaiT[0] + 1.2)} ${f(k.vaiT[1] - 2)}Z" fill="${aoSang}" opacity="0.38"/>`
      // Nửa bóng đổ dọc thân phải
      + `<path class="ko" d="M${f(x + 2.5)} ${f(y - 4.5)} L${f(k.vaiP[0] + 2)} ${f(k.vaiP[1] - 2)} Q${f(hx + hw + 1)} ${f((y + hy) / 2)} ${f(hx + hw)} ${f(hy + 4)} L${f(hx + 2.5)} ${f(hy + 5.6)}Z" fill="${aoToi}"/>`
      // Ve áo & áo trong (sạch, tinh tế)
      + (m.lung ? '' : `<path class="ko" d="M${f(x - 5.2)} ${f(y - 4.5)} L${f(x)} ${f(y + 8)} L${f(x + 5.2)} ${f(y - 4.5)}Z" fill="${d.phuc === 'vest' ? '#F8FAFC' : aoSang}"/>`)
      + (d.phuc === 'vest' || d.pk === 'cavat' ? `<path class="ko" d="M${f(x - 1.5)} ${f(y - 1)} L${f(x + 1.5)} ${f(y - 1)} L${f(x + 2.2)} ${f(y + 18)} L${f(x)} ${f(y + 22)} L${f(x - 2.2)} ${f(y + 18)}Z" fill="#DC2626"/>` : '')
      + (d.phuc === 'giaolinh' ? `<path d="M${f(x - 9)} ${f(y - 3)} L${f(x + 5)} ${f(y + 18)} M${f(x + 9)} ${f(y - 3)} L${f(x - 1)} ${f(y + 10)}" fill="none" style="stroke:${TOI};stroke-width:2px"/>` : '')
      + (d.phuc === 'vay' ? `<path class="ko" d="M${f(hx - hw)} ${f(hy + 2)} L${f(hx + hw)} ${f(hy + 2)} L${f(hx + hw * 1.45)} ${f(hy + 22)} Q${f(hx)} ${f(hy + 26)} ${f(hx - hw * 1.45)} ${f(hy + 22)}Z" fill="${quan}"/>` : '')
      // Thắt lưng gọn + khóa bạc
      + (d.phuc === 'vay' ? '' : `<rect class="ko" x="${f(hx - hw + 0.5)}" y="${f(hy + 1.2)}" width="${f(hw * 2 - 1)}" height="3.0" rx="1" fill="#141821"/><rect class="ko" x="${f(hx - 2.2)}" y="${f(hy + 1.2)}" width="4.4" height="3.0" rx="0.6" fill="#CBD5E1"/>`)
      + (m.lung ? '' : doCo(d, k, tl));

    // Tay liền mạch (không cục khớp) + bàn tay cách điệu
    const tayT = chiMuot(k.vaiT, k.khuyuT, k.coTayT, 5.0, 4.1, 3.1, aoToi) + banTayStudio(k.khuyuT, k.coTayT, daToi, pha(daToi, 0.15, 0), false);
    const tayP = chiMuot(k.vaiP, k.khuyuP, k.coTayP, 5.2, 4.2, 3.2, ao, 'rgba(10,14,24,0.16)') + banTayStudio(k.khuyuP, k.coTayP, da, daToi, m.tay === 'chi' || m.tay === 'gio' || m.tay === 'chitroi');
    const ganDau = (c: Diem) => Math.hypot(c[0] - k.dau[0], c[1] - k.dau[1]) < tl.dauR + 12;

    return tocSau + chanT + chanP + (ganDau(k.coTayT) ? '' : tayT) + co + than
      + (ganDau(k.coTayP) ? '' : tayP)
      + dau
      + (ganDau(k.coTayT) ? tayT : '')
      + (ganDau(k.coTayP) ? tayP : '');
  },
};
