// Đạo diễn cho bản điện ảnh dựng bằng Blender: đọc kịch bản khoa học có sẵn, chia cú máy, chọn nơi quay. Không tốn token, không cần three.js.
import { tenMon } from './ba-chieu/ten-khoa-hoc';
import { dongGio } from './khoa-hoc';
import type { TPhim } from './schema';
export const FPS_DA = 24;
export type NoiDA = 'phong' | 'phoi' | 'tai' | 'hong';
export interface VaiDA { dang: string; mat: string }
export interface CuDA { noi: NoiDA; bd: number; kt: number; may: string; ai: string; viec: string; vai: Record<string, VaiDA> }
export interface NguoiDA { id: string; ao: string }
export interface BanDA { fps: number; giay: number; nguoi: NguoiDA[]; cu: CuDA[]; /** lý do chưa quay được, trống là quay được */ thieu: string[] }
const DANG: Record<string, string> = { bit: 'bit', khoanh: 'khoanh', om: 'om', nghe: 'om', xoe: 'xoe', giat: 'giat', chi: 'chi', cam: 'cam', nghi: 'cam', bung: 'co', so: 'giat' };
const MAT: Record<string, string> = { chiu: 'nin', lo: 'lo', so: 'so', khoc: 'khoc', soc: 'soc', ngac: 'soc', met: 'met', cuoi: 'cuoi', vui: 'vui', nghingo: 'nghi', gian: 'nghi', buon: 'lo' };
const CO_MON = new Set(['nguoi', 'phoi']), NEN = new Set(['phonghop', 'cothe']);
const tron3 = (n: number) => Math.round(n * 1000) / 1000;
/** Mỗi câu một hoặc hai cú, không cú nào quá 2,2 giây, trừ câu quá ngắn để chẻ. */
export function lapDienAnh(p: TPhim): BanDA {
  const thieu = new Set<string>(), giay = p.canh.reduce((a, c) => a + c.dai, 0), ra: BanDA = { fps: FPS_DA, giay: tron3(giay), nguoi: [], cu: [], thieu: [] };
  if (p.baChieu !== 'khoahoc' || !p.kh) { ra.thieu = ['Bản điện ảnh mới làm được phim kiểu Khoa học']; return ra; }
  if (p.kho !== '9:16') thieu.add('khổ ngang 16:9'); if (giay > 45) thieu.add('phim dài hơn 45 giây');
  const vat = p.kh.vat, kieu = new Map(vat.map(v => [v.id, v.k])); ra.nguoi = vat.filter(v => v.k === 'nguoi').map(v => ({ id: v.id, ao: v.mau ?? '#17864F' }));
  if (!ra.nguoi.length) thieu.add('phim không có người'); if (ra.nguoi.length > 3) thieu.add('hơn 3 người'); if (!NEN.has(p.kh.nen)) thieu.add('nơi chốn ngoài phòng họp');
  if (!ra.nguoi.length) { ra.thieu = [...thieu, ...new Set(vat.filter(v => v.k !== 'khi' && !CO_MON.has(v.k)).map(v => `món "${tenMon(v.k)}"`))]; return ra; }
  const chinh = ra.nguoi[0].id, vai: Record<string, VaiDA> = Object.fromEntries(ra.nguoi.map(n => [n.id, { dang: 'yen', mat: 'thuong' }])); let trong = false, truoc = 'phong' as NoiDA;
  for (const d of dongGio(p).doan) {
    const loi = (p.canh[d.i].loi[d.e.j]?.[2] ?? '').toLowerCase(); let ai = chinh, coPhoi = false, chum = false, rung = false, xa = false, mat = false, co = false;
    for (const l of d.e.lenh) {
      const [v, id = '', a = ''] = l.split(' '), k = kieu.get(id);
      if (v === 'nen') { if (!NEN.has(id)) thieu.add('nơi chốn ngoài phòng họp'); trong = id === 'cothe'; continue; }
      if (k === 'khi') continue; if (k && !CO_MON.has(k)) { thieu.add(`món "${tenMon(k)}"`); continue; }
      if (k === 'phoi') { coPhoi = true; if (v === 'chum') chum = true; if (v === 'rung') rung = true; continue; }
      if (k !== 'nguoi') continue; ai = id; co = true; if (v === 'lam') vai[id] = { ...vai[id], dang: DANG[a] ?? 'yen' }; if (v === 'cam') vai[id] = { ...vai[id], mat: MAT[a] ?? 'thuong' }; if (v === 'nhin') { xa ||= a === 'xa'; mat ||= a === 'mat'; }
    }
    if (d.e.lenh.some(l => /^lam \S+ bit$/.test(l)) && vai[ai].mat === 'thuong') vai[ai].mat = 'nin'; if (co) trong = false;
    const hatHoi = co && ai === chinh && /hắt hơi/.test(loi) && d.e.lenh.some(l => / giat$/.test(l)); if (hatHoi) vai[ai] = { dang: 'khuyu', mat: 'hathoi' };
    const tai = /màng nhĩ|tận tai|trong tai|vòi nhĩ/.test(loi), hong = /rách.*họng|họng.*rách/.test(loi); if (hong) vai[ai] = { ...vai[ai], dang: 'co' };
    const chup = () => Object.fromEntries(Object.entries(vai).map(([k, x]) => [k, { ...x }])), them = (noi: NoiDA, bd: number, kt: number, may: string, viec: string) => { ra.cu.push({ noi, bd: tron3(bd), kt: tron3(kt), may, ai, viec, vai: chup() }); truoc = noi; };
    const dai = d.kt - d.bd, giua = (k: number) => d.bd + dai * k;
    if (coPhoi || trong) { const viec = chum ? 'doi' : rung ? 'cang' : 'ep'; if (truoc === 'phong') { them('phong', d.bd, d.bd + Math.min(0.42, dai * 0.25), 'lao', vai[ai].mat === 'nin' ? 'nin' : ''); them('phoi', ra.cu.at(-1)!.kt, d.kt, viec, viec); } else them('phoi', d.bd, d.kt, viec, viec); }
    else if (tai) { const dau = truoc !== 'tai' && dai > 1.5; if (dau) them('phong', d.bd, giua(0.38), 'mat', 'rung'); them('tai', dau ? giua(0.38) : d.bd, d.e.lenh.some(l => l.startsWith('cam ')) && !dau && dai > 1.5 ? giua(0.66) : d.kt, /thủng|màng nhĩ/.test(loi) ? 'nhi' : 'len', /thủng/.test(loi) ? 'thung' : 'len'); if (ra.cu.at(-1)!.kt < d.kt) them('phong', giua(0.66), d.kt, 'mat', 'rung'); }
    else if (hong) { them('phong', d.bd, giua(0.45), 'gan', 'rung'); them('hong', giua(0.45), d.kt, 'rach', 'rach'); }
    else if (hatHoi) them('phong', d.bd, d.kt, 'gan', 'hathoi');
    else if (ai !== chinh) { const giat = vai[ai].dang === 'giat'; if (giat) for (const n of ra.nguoi) if (n.id !== chinh) vai[n.id] = { ...vai[ai] }; them('phong', d.bd, dai > 1.9 ? giua(0.55) : d.kt, giat ? 'ho' : 'rong', giat ? 'giat' : 'liec'); if (dai > 1.9) them('phong', giua(0.55), d.kt, giat ? 'rong' : 'ho', giat ? '' : 'liec'); }
    else { const viec = vai[ai].dang === 'bit' ? 'nin' : '', may = mat ? 'mat' : xa ? 'rong' : 'gan'; if (dai > 2.2) { them('phong', d.bd, giua(0.5), may, viec); them('phong', giua(0.5), d.kt, may !== 'gan' ? 'gan' : ['chi', 'xoe'].includes(vai[ai].dang) ? 'rong' : 'mat', viec); } else them('phong', d.bd, d.kt, may, viec); }
  }
  if (ra.cu.length) { ra.cu[0].bd = 0; ra.cu.at(-1)!.kt = ra.giay; } ra.thieu = [...thieu]; return ra;
}
