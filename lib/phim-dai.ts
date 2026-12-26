// Phim dài: phần thuần (không gọi AI, không đụng tệp). Phim chia thành chương, chương chia thành cảnh.
// Agent viết từng chương bằng khuôn dòng gọn thay cho JSON; giám khảo chỉ nêu cảnh hỏng; chỉ cảnh đó được viết lại.
import { daoDienHinh } from './dao-dien-hinh';
import { KHO } from './kho';
import { CanhTho, dungCanh, MAU_CANH, type TCanhTho } from './mau-canh';
import { demTieng, kiemPhim, type KetQuaKiem, type TCanh, type TDienVien, type TPhim } from './schema';
import { NGUONG_KB, type SuKien } from './day-chuyen';

export const KIEU_DAI = {
  khampha: { ten: 'Người dẫn đi khám phá', mo: 'một nhân vật dẫn chuyện tò mò, đi qua nhiều nơi, gặp nhiều người, bóc một câu hỏi lớn bằng số thật', traCuu: true, nhac: 'kinhdoanh', cachKe: 'kienthuc' },
  truyen: { ten: 'Truyện nhiều cảnh', mo: 'một câu chuyện hư cấu có nhân vật, xung đột, bước ngoặt và cái kết; phần lớn lời là thoại', traCuu: false, nhac: 'nhe', cachKe: 'cothoai' },
  baihoc: { ten: 'Bài học kinh doanh dài', mo: 'một chủ doanh nghiệp gặp chuyện, đi tìm nguyên nhân từng lớp, thử cách sửa, rút ra cách làm', traCuu: true, nhac: 'kinhdoanh', cachKe: 'kinhdoanh' },
} as const;
export type KieuDai = keyof typeof KIEU_DAI;
export const TRAM_DAI = ['Tra cứu', 'Dàn ý và đoàn vai', 'Viết từng chương', 'Soát và vá', 'Dựng hình', 'Bạn duyệt cảnh', 'Lồng tiếng', 'Xuất phim'] as const;

export interface Tok { lan: number; vao: number; nho: number; ra: number }
export const tokRong = (): Tok => ({ lan: 0, vao: 0, nho: 0, ra: 0 });
export const congTok = (a: Tok, b: { vao: number; nho: number; ra: number }): Tok => ({ lan: a.lan + 1, vao: a.vao + b.vao, nho: a.nho + b.nho, ra: a.ra + b.ra });
export interface CanhDai { id: string; tho: TCanhTho; tt: 'moi' | 'ung' | 'sua'; gopY?: string; lan: number; canhBao?: string[] }
export interface Chuong { ten: string; y: string; bc: string; so: number; sk: number[]; canh: CanhDai[] }
export interface DuAnDai {
  id: string; tao: number; deTai: string; kieu: KieuDai; phut: number; kho: '16:9' | '9:16' | '1:1'; goi: string; kieuNV: string; muc: 'can' | 'tiet'; duyetDan: boolean;
  ten: string; dienVien: TDienVien[]; chuong: Chuong[]; suKien: SuKien[]; nguon: { so: number; ten: string; mien: string; url: string }[];
  tt: 'chay' | 'cho' | 'loi' | 'xong'; tram: number; chu: string; choDan?: boolean; tok: Tok[]; nhatKy: { luc: number; chu: string }[]; diem?: number; ketCau?: string; gopYCu?: string[]; mp4?: string; nhap?: boolean; dai?: number;
}

/** Nhịp phim dài: 13 cảnh kịch bản mỗi phút. Đo 22/12/2026: 89 cảnh đã lồng tiếng dài 402 giây, tức 4,5 giây một cảnh. */
export function chiaKhung(phut: number): { chuong: number; canh: number } { const canh = Math.round(phut * 13); return { canh, chuong: Math.max(3, Math.min(14, Math.round(phut * 0.9) + 1)) }; }

/** Mẫu cảnh dùng cho phim dài, đánh số để agent gọi bằng số. Bỏ mẫu ảnh thật (cần tra ảnh riêng) và thẻ chương (máy tự đặt). */
export const DS_MAU = Object.keys(MAU_CANH).filter(k => !MAU_CANH[k].an && !/^Ảnh thật|^Thẻ chương$|^Thẻ tiêu đề$/.test(k));
export const bangMau = () => DS_MAU.map((k, i) => { const m = MAU_CANH[k]; return `${i + 1} ${k}: ${m.o}. ${m.nv[0] === m.nv[1] ? m.nv[0] : `${m.nv[0]}-${m.nv[1]}`} vai${m.soMuc ? `, ${m.soMuc[0]}-${m.soMuc[1]} mục` : ''}`; }).join('\n');

// ---------- Khuôn dòng gọn ----------
const cat = (s: string, n: number) => { const t = s.trim(); if (t.length <= n) return t; const c = t.slice(0, n + 1).lastIndexOf(' '); return (c > n / 2 ? t.slice(0, c) : t.slice(0, n)).trim(); };
/** Viết một cảnh ra khuôn gọn, dùng khi gửi cảnh cũ cho agent sửa. */
export function vietGon(x: TCanhTho, nhan = ''): string {
  return [`@${nhan ? nhan + '|' : ''}${DS_MAU.indexOf(x.mau) + 1 || x.mau}|${x.bc ?? ''}|${(x.nv ?? []).join(',')}|${x.ten}`, ...x.loi.map(l => `${l[0]}/${l[1]}: ${l[2]}`),
    ...(x.td ? [`td: ${x.td}`] : []), ...(x.tdHinh ? [`th: ${x.tdHinh}`] : []), ...(x.muc ?? []).map(m => `- ${m.t}${m.v ? ` | ${m.v}` : ''}`), ...(x.vat ? [`vat: ${x.vat}`] : []), ...(x.nguon?.length ? [`sk: ${x.nguon.join(',')}`] : [])].join('\n');
}
/** Đọc khuôn gọn. coNhan: dòng @ có thêm mã cảnh ở đầu (lúc vá). Cảnh hỏng bị bỏ và ghi lý do, không làm hỏng cả chương. */
export function docGon(s: string, coNhan = false): { canh: { nhan?: string; tho: TCanhTho }[]; hong: string[] } {
  const khoi: string[][] = []; for (const d0 of s.split('\n')) { const d = d0.trim(); if (!d || d.startsWith('```')) continue; if (d.startsWith('@')) khoi.push([d]); else khoi.at(-1)?.push(d); }
  const canh: { nhan?: string; tho: TCanhTho }[] = [], hong: string[] = [];
  for (const k of khoi) {
    const o = k[0].slice(1).split('|').map(x => x.trim()), nhan = coNhan ? o.shift() : undefined, [m = '', bc = '', nv = '', ten = ''] = o;
    const x: Record<string, unknown> & { loi: [string, string, string][]; muc: { t: string; v?: string }[] } = { mau: DS_MAU[Number(m) - 1] ?? m, bc: bc || undefined, nv: nv.split(',').map(z => z.trim()).filter(Boolean).slice(0, 3), ten: cat(ten || 'Cảnh', 60), loi: [], muc: [] };
    for (const d of k.slice(1)) {
      if (/^[-•]\s*/.test(d)) { const [t, v] = d.replace(/^[-•]\s*/, '').split('|').map(z => z.trim()); if (t || v) x.muc.push(t && v ? { t: cat(t, 70), v: cat(v, 18) } : { t: cat(t || v, 70) }); continue; }
      const g = /^([a-z0-9_-]{1,32})(?:\/([^:]{0,30}))?:\s*(.+)$/i.exec(d); if (!g) continue; const [, ma, cx, cau] = g;
      if (ma === 'td') x.td = cat(cau, 40); else if (ma === 'th') x.tdHinh = cat(cau, 40); else if (ma === 'vat') x.vat = cau.trim(); else if (ma === 'sk') x.nguon = [...new Set((cau.match(/\d+/g) ?? []).map(Number).filter(n => n > 0))].slice(0, 8); else x.loi.push([ma.toLowerCase(), (cx ?? '').trim() || 'điềm đạm', cat(cau, 200)]);
    }
    x.loi = x.loi.slice(0, 3); x.muc = x.muc.slice(0, 6); if (!x.muc.length) delete (x as Record<string, unknown>).muc;
    const r = CanhTho.safeParse(x); if (r.success) canh.push({ nhan, tho: r.data }); else hong.push(`${nhan ?? ten}: ${r.error.issues[0].message}`);
  }
  return { canh, hong };
}

// ---------- Soát bằng máy, không tốn token ----------
const chuanSo = (s: string) => s.replace(/[.,](?=\d{3}\b)/g, '').replace(/,/g, '.').replace(/\.$/, '');
/** Bắt lỗi từng cảnh: người lạ, thiếu mục, câu quá dài, con số không có trong bảng sự kiện, lặp mẫu, lặp câu. */
export function soatMay(d: Pick<DuAnDai, 'chuong' | 'dienVien' | 'suKien' | 'kieu'>): Map<string, string[]> {
  const ra = new Map<string, string[]>(), them = (id: string, s: string) => ra.set(id, [...(ra.get(id) ?? []), s]), co = new Set(d.dienVien.map(x => x.id)), theoSo = new Map(d.suKien.map(s => [s.so, s.t])), cauCu = new Map<string, string>();
  const tatCa = d.chuong.flatMap(c => c.canh);
  tatCa.forEach((c, i) => {
    const x = c.tho, m = MAU_CANH[x.mau];
    for (const l of x.loi) { if (!co.has(l[0])) them(c.id, `người nói "${l[0]}" không có trong đoàn`); if (demTieng(l[2]) > 22) them(c.id, `câu dài ${demTieng(l[2])} tiếng, tối đa 22`);
      const k = l[2].replace(/\*/g, '').toLowerCase(); if (cauCu.has(k)) them(c.id, `lặp nguyên câu của cảnh ${cauCu.get(k)}`); else cauCu.set(k, c.id); }
    if (m.soMuc && (x.muc?.length ?? 0) < m.soMuc[0]) them(c.id, `mẫu "${x.mau}" cần ít nhất ${m.soMuc[0]} mục`);
    if (x.mau === 'Sơ đồ dòng chảy' && (x.muc?.length ?? 0) >= 4 && x.muc!.some(z => z.t.length > 22)) them(c.id, 'sơ đồ 4 ô trở lên thì chữ mỗi ô tối đa 22 ký tự, dài hơn bị cắt');
    if (KIEU_DAI[d.kieu].traCuu && d.suKien.length) {
      const chu = [...x.loi.map(l => l[2]), ...(x.muc ?? []).map(z => `${z.t} ${z.v ?? ''}`)].join(' '), bang = chuanSo((x.nguon ?? []).map(n => theoSo.get(n) ?? '').join(' '));
      const so = (chu.match(/\d[\d.,]*/g) ?? []).map(chuanSo).filter(s => s.replace(/\D/g, '').length >= 2 && !bang.includes(s));
      if (so.length && !/ví dụ|giả sử|thử tính|cứ cho/i.test(chu)) them(c.id, `số ${[...new Set(so)].join(', ')} không khớp dòng sự kiện đã ghi`);
    }
    if (i >= 2 && tatCa[i - 1].tho.mau === x.mau && tatCa[i - 2].tho.mau === x.mau) them(c.id, `ba cảnh liền dùng mẫu "${x.mau}"`);
  });
  return ra;
}

// ---------- Dựng thành phim ----------
/** Cảnh hai câu trở lên chỉ có người: cắt thành hai góc máy, câu sau sang cận mặt người nói. Nhịp hình nhanh gấp đôi mà không tốn token. */
export function catGoc(x: TCanhTho): TCanhTho[] {
  if (x.loi.length < 2 || !['Một người dẫn chuyện', 'Hai người đối thoại', 'Độc thoại suy nghĩ', 'Phỏng vấn nhanh', 'Hai phe tranh luận', 'So sánh kích thước', 'Đám đông'].includes(x.mau)) return [x];
  const sau = x.loi.slice(1), nv = x.nv?.length ? x.nv : [...new Set(x.loi.map(l => l[0]))];
  return [{ ...x, nv, loi: [x.loi[0]] }, ...sau.map(l => ({ mau: 'Cận mặt phản ứng', ten: x.ten, bc: x.bc, loi: [l], nv: [l[0]], nguon: x.nguon }) as TCanhTho)];
}
/** Phim đầy đủ và bảng nối từng cảnh dựng về mã cảnh kịch bản. cu: bản dựng trước, cảnh giữ nguyên lời thì giữ luôn tiếng đã lồng. */
/** Phông dữ liệu chỉ là tường trơn, để cả chương thì hình trống: chương phim dài dùng phòng họp có bảng và cửa sổ thay vào. */
export const nenChuong = (bc: string) => (KHO.boiCanh[bc] && bc !== 'studio' ? bc : 'phonghop');
export function dungPhimDai(d: DuAnDai, cu?: TPhim | null): { kq: KetQuaKiem; noi: string[] } {
  const k = KIEU_DAI[d.kieu], goc = { dienVien: d.dienVien, cachKe: k.cachKe }, canh: TCanh[] = [], noi: string[] = [];
  const tiengCu = new Map((cu?.canh ?? []).filter(c => c.tieng?.length).map(c => [JSON.stringify(c.loi), c]));
  d.chuong.forEach((ch, j) => {
    if (j && ch.canh.length) { canh.push({ ten: ch.ten.slice(0, 60), dai: 2.6, bc: nenChuong(ch.bc), mau: 'Thẻ chương', chu: [], nv: [], dv: [], anh: null, loi: [], cam: 'Đứng yên', hinh: { k: 'the', muc: [{ t: ch.ten.slice(0, 70), v: `Phần ${j + 1}` }] } } as TCanh); noi.push(`c${j + 1}.0`); }
    for (const c of ch.canh) for (const x of catGoc(c.tho)) {
      const moi = dungCanh(goc, x.bc === 'studio' ? { ...x, bc: undefined } : x, canh.length, nenChuong(ch.bc)), t = tiengCu.get(JSON.stringify(moi.loi));
      canh.push(t ? { ...moi, tieng: t.tieng, dai: t.dai } : moi); noi.push(c.id);
    }
  });
  // Dàn hình từng chương riêng rẽ, để sửa một chương không làm chương khác đổi hình.
  const dan = khoangChuong(noi).flatMap(k => daoDienHinh(canh.slice(k.tu, k.den), k.chuong));
  return { kq: kiemPhim({ phienBan: 1, ten: d.ten.slice(0, 120), kho: d.kho, goi: d.goi, kieuNV: d.kieuNV, cachKe: k.cachKe, nhac: cu?.nhac ?? k.nhac, nhacTheoDoan: true, nhanTuKhoa: true, danHinh: true, dongCo: cu?.dongCo, dienVien: d.dienVien, canh: dan }), noi };
}
/** Khoảng cảnh dựng của từng chương, để xuất từng đoạn và chỉ quay lại chương có thay đổi. */
export function khoangChuong(noi: string[]): { chuong: number; tu: number; den: number }[] {
  const ra: { chuong: number; tu: number; den: number }[] = [];
  noi.forEach((id, i) => { const c = Number(/^c(\d+)\./.exec(id)?.[1]); const l = ra.at(-1); if (l?.chuong === c) l.den = i + 1; else ra.push({ chuong: c, tu: i, den: i + 1 }); });
  return ra;
}
/** Kịch bản đạt cổng 85 thì xuất bản chính; chưa đạt chỉ ra bản nháp để xem. */
export const quaCong = (d: Pick<DuAnDai, 'diem'>) => (d.diem ?? 0) >= NGUONG_KB;
export const demDuyet = (d: Pick<DuAnDai, 'chuong'>) => { const ds = d.chuong.flatMap(c => c.canh); return { tong: ds.length, ung: ds.filter(c => c.tt === 'ung').length, sua: ds.filter(c => c.tt === 'sua').length }; };
/** Ghép cảnh vá vào phim: đúng mã mới nhận, cảnh đã ưng không bị đụng trừ khi chính bạn yêu cầu. */
export function vaCanh(d: DuAnDai, va: { nhan?: string; tho: TCanhTho }[], cho: Set<string>): string[] {
  const doi: string[] = []; for (const ch of d.chuong) for (const c of ch.canh) { const v = va.find(x => x.nhan?.trim() === c.id); if (!v || !cho.has(c.id)) continue; c.tho = v.tho; c.lan++; c.tt = 'moi'; c.gopY = undefined; doi.push(c.id); } return doi;
}
