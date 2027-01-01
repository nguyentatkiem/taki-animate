// Lời một đằng, hình một nẻo: máy đọc lời từng câu rồi so với lệnh hình. Chắc chắn thì tự chữa, không chắc thì chỉ nhắc. Không gọi AI.
import { BO_PHAN, tenMon } from './ba-chieu/ten-khoa-hoc';
import { dongGio, type BanKH, type DongKH, type KichBanKH } from './khoa-hoc';

type Cau = { l: string; lenh: string[] };
interface TT { y: number; rz: number; hien: boolean }
const DEM = new Set(['viên', 'quả', 'cái', 'con', 'chiếc', 'cục', 'hòn', 'chú']), DAY = -3.2, NGAP = -1.2;
/** Câu giả định, câu hỏi, câu phủ định thì hình không cần làm theo. */
const GIA = /(?<!\p{L})(nếu|phải|sẽ|có thể|đoán|sao|không|chẳng|chưa|khỏi|suýt|sắp|muốn|để|đừng|tưởng)(?!\p{L})/u;
const co = (s: string, x: string) => { const m = [...s.matchAll(new RegExp(`(?<!\\p{L})${x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\p{L})`, 'gu'))]; return m.length ? m.at(-1)!.index : -1; };
/** Tên gọi trong lời của từng món: tên đầy đủ và tiếng đầu có nghĩa (viên bi sắt thành bi). Tên trùng nhau thì bỏ, khỏi đoán nhầm. */
function tenGoi(ban: BanKH): Map<string, string> {
  const ra = new Map<string, string>(), trung = new Set<string>();
  for (const v of ban.vat) { if (v.k === 'nguoi' || v.k in BO_PHAN) continue; const t = (v.ten ?? tenMon(v.k)).toLowerCase().trim(), tu = t.split(/\s+/); if (tu.length > 1 && DEM.has(tu[0])) tu.shift(); for (const x of new Set([t, tu.join(' '), tu[0]])) { if (x.length < 2) continue; if (ra.has(x) && ra.get(x) !== v.id) trung.add(x); ra.set(x, v.id); } }
  for (const x of trung) ra.delete(x); return ra;
}
/** Món làm chủ của động từ: gần nhất phía trước trong cùng vế; vế không có thì lấy món nhắc cuối ở các vế trước nếu cho phép. */
function chuCua(ten: Map<string, string>, ve: string[], i: number, truoc: string, lui: boolean): string | undefined {
  const tim = (s: string) => { let at = -1, id: string | undefined; for (const [x, m] of ten) { const k = co(s, x); if (k > at || (k === at && k >= 0 && ten.get(x) !== id)) { at = k; id = m; } } return id; };
  const c = tim(truoc); if (c || !lui) return c; for (let j = i - 1; j >= 0; j--) { const q = tim(ve[j]); if (q) return q; } return undefined;
}
/** Từng động từ có thật trong câu, kèm món làm chủ. */
function dongTu(l: string, ten: Map<string, string>, mau: RegExp, lui: boolean): { id: string; v: string }[] {
  const ra: { id: string; v: string }[] = []; for (const cau of l.toLowerCase().split(/(?<=[.!?])\s+/)) { if (/\?\s*$/.test(cau)) continue; const ve = cau.split(/[,:;.!]/); ve.forEach((s, i) => { const m = s.match(mau); if (!m || GIA.test(s)) return; const id = chuCua(ten, ve, i, s.slice(0, m.index), lui && !/(?<!\p{L})thì\s*$/u.test(s.slice(0, m.index))); if (id) ra.push({ id, v: m[0].trim() }); }); } return ra;
}
/** chìm thêm một chút, chìm một phần chỉ là lún */
const VUA = '(?= (?:sâu )?(?:thêm|hơn|dần|một (?:chút|phần|nửa|ít)|nửa|bớt))', CHIM = new RegExp(`(?<!\\p{L})chìm(?!\\p{L})(?!${VUA.slice(3, -1)})`, 'u'), LUN = new RegExp(`(?<!\\p{L})(?:lún(?!\\p{L})|chìm${VUA})`, 'u'), NOI = /(?<!\p{L})nổi(?!\p{L}| tiếng| bật| trội| giận| da)/u, NGHIENG = /(?<!\p{L})nghiêng(?!\p{L})/u, THANG = /(?<!\p{L})(đứng|tự|dựng) thẳng(?!\p{L})/u;
const so = (n: number) => String(Math.round(n * 100) / 100);
/** Tự thêm lệnh cho món chìm, lún, nổi lại trong cảnh biển, món nghiêng và món đứng thẳng lại. Trả về số chỗ đã chữa. */
export function chuaLoiHinh(ban: BanKH, dong: Cau[]): number {
  const ten = tenGoi(ban), tt = new Map<string, TT>(), goc = new Map(ban.vat.map(v => [v.id, /^-?[\d.]+,/.test(v.cho ?? '') ? Number(v.cho!.split(',')[1]) || 0 : 0])); let nen = ban.nen, n = 0;
  const hien = new Set<string>(); for (const r of dong) for (const l of r.lenh) { const [v, id, bp] = l.split(' '); if (['hien', 'roi', 'moc'].includes(v) && !(v === 'hien' && bp)) hien.add(id); } for (const v of ban.vat) tt.set(v.id, { y: 0, rz: 0, hien: !hien.has(v.id) });
  const lam = (l: string) => { const [v, id, a] = l.split(' '), s = tt.get(id); if (v === 'nen') nen = id; if (!s) return; if (v === 'di') { if (/^-?[\d.]/.test(a ?? '')) s.y += Number(a.split(',')[1]) || 0; else s.y = -(goc.get(id) ?? 0); } else if (v === 'xoay') s.rz = Number(a) === 0 ? 0 : s.rz + Number(a); else if (['hien', 'roi', 'moc'].includes(v)) s.hien = true; else if (v === 'an' && !a) s.hien = false; };
  for (const r of dong) { for (const l of r.lenh) lam(l); const them = (l: string) => { r.lenh.push(l); lam(l); n++; }, cho = (id: string) => goc.get(id)! + tt.get(id)!.y;
    if (nen === 'bien') {
      for (const { id } of dongTu(r.l, ten, LUN, true)) if (tt.get(id)!.hien && cho(id) > NGAP && !r.lenh.some(l => l.startsWith(`di ${id} `))) them(`di ${id} 0,-0.5`);
      for (const { id } of dongTu(r.l, ten, CHIM, true)) if (tt.get(id)!.hien && cho(id) > NGAP && !r.lenh.some(l => new RegExp(`^di ${id} \\S+,-`).test(l))) them(`di ${id} 0,${so(DAY - cho(id))}`);
      for (const { id } of dongTu(r.l, ten, NOI, false)) if (tt.get(id)!.hien && cho(id) <= NGAP && goc.get(id)! > NGAP) them(`di ${id} 0,${so(goc.get(id)! - cho(id))}`);
    }
    const thang = dongTu(r.l, ten, THANG, true); for (const { id } of thang) if (tt.get(id)!.rz) them(`xoay ${id} 0`);
    for (const { id } of dongTu(r.l, ten, NGHIENG, false)) if (tt.get(id)!.hien && !tt.get(id)!.rz && !thang.some(x => x.id === id)) them(`xoay ${id} -20`); }
  return n;
}
const CAN: [RegExp, RegExp, string][] = [
  [/(?<!\p{L})rơi (xuống|thẳng|tự do)/u, /^(roi|di) /, 'thêm roi hoặc di'], [/(?<!\p{L})(bay|vọt|bốc) lên/u, /^(di|moc|chay|quanh|luc \S+ len)/, 'thêm di lên trên'],
  [/(?<!\p{L})(nổ tung|phát nổ)/u, /^no /, 'thêm no'], [/(?<!\p{L})(nóng đỏ|đỏ rực)/u, /^(nong|sang|mau) /, 'thêm nong'], [/(?<!\p{L})đóng băng/u, /^(lanh|mau|hien) /, 'thêm lanh'],
];
/** Lời nhắc cho người làm phim: chỗ máy không dám tự chữa, phim thiếu người, cảnh đứng yên quá lâu. Không chặn, không trừ điểm. */
export function nhacHinhKH(kb: Pick<KichBanKH, 'ban' | 'canh'>): string[] {
  const ra: string[] = [], ten = tenGoi(kb.ban), { doan } = dongGio(kb), ds = doan.map(d => ({ l: d.loi, e: d.e as DongKH })), dai = doan.at(-1)?.kt ?? 0;
  for (const { l, e } of ds) for (const [mau, lenh, cach] of CAN) for (const { id, v } of dongTu(l, ten, mau, false)) if (!e.lenh.some(x => lenh.test(x) && x.split(' ')[1] === id)) ra.push(`Lời nói "${v}" nhưng hình không làm vậy, ${cach}: "${l.slice(0, 50)}"`);
  if (dai >= 50) { const nguoi = new Set(kb.ban.vat.filter(v => v.k === 'nguoi').map(v => v.id)), coNguoi = ds.filter(x => x.e.lenh.some(l => nguoi.has(l.split(' ')[1]))).length, net = ds.filter(x => x.e.lenh.some(l => l.startsWith('cam '))).length;
    if (!coNguoi) ra.push('Phim không có người nào. Thêm một người ở câu mở đầu, một chỗ bất ngờ và câu cuối thì đỡ khô'); else if (net < 2) ra.push(`Người trong phim mới có ${net} nét mặt, nên có ít nhất 2 (cam)`);
    const cum = new Set(kb.ban.vat.filter(v => v.k in BO_PHAN).map(v => v.id)); let nen = kb.ban.nen, khoa = '', tu = 0, lau = 0, lauTu = 0;
    for (const d of doan) { for (const l of d.e.lenh) if (l.startsWith('nen ')) nen = l.split(' ')[1]; const k = `${nen}${d.ids.some(x => cum.has(x)) ? '+cum' : d.ids.some(x => nguoi.has(x)) ? '+nguoi' : ''}`; if (k !== khoa) { khoa = k; tu = d.bd; } if (d.kt - tu > lau) { lau = d.kt - tu; lauTu = tu; } }
    if (lau > 35) ra.push(`Từ giây ${Math.round(lauTu)}, một khung cảnh kéo dài ${Math.round(lau)} giây. Đổi nền (nen) hoặc cho người vào một câu để đỡ đều`); }
  return ra.slice(0, 8);
}
