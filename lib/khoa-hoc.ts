// Phim khoa học: khuôn kịch bản, đọc kịch bản thành bàn dựng, chia cú máy, máy soát, lời nhắc.
// Cách kể học từ số đo kênh mẫu ngày 31/12/2026: một mô hình duy nhất, mỗi câu lắp một món, hỏng rồi mới thêm món sau, khoảng 2 giây một cú máy. Đề tài, lời, hình đều tự làm.
import { BO_PHAN, CUM_DOC, CUM_LAM, DONG_KH, TAC_DONG, laMon, MON_KH, NEN_KH, NHIET_PHAN, tenMon } from './ba-chieu/ten-khoa-hoc';
import { TEN_VAT_3D_MA } from './ba-chieu/ten';
import { CHUNG_KH, cumHop, doanNhom, NHOM_KH } from './khoa-hoc-nhom';
import type { TCanh, TDienVien, TPhim } from './schema';
import { chuaLoiHinh } from './loi-hinh';
export interface MonKH { id: string; k: string; cho?: string; co?: [number, number, number]; mau?: string; ten?: string; dv?: Partial<TDienVien> }
export interface DongKH { j: number; k: number; lenh: string[]; n?: string; s?: string }
export interface BanKH { nen: string; vat: MonKH[] }
const HUONG: Record<string, string> = { 'trên': 'tren', 'dưới': 'duoi', 'trong': 'trong', 'trái': 'trai', 'phải': 'phai', 'trước': 'truoc', 'sau': 'sau' }, MA = /^[a-z][a-z0-9]{0,11}$/, SO = '-?\\d+(?:\\.\\d+)?', XY = new RegExp(`^${SO}\\s*,\\s*${SO}(?:\\s*,\\s*${SO})?$`);
export const HUONG_KH = Object.values(HUONG);
/** Chỗ đặt: "x,y,z", "tren id", "tren id 0.5,0", hoặc đường "a > b > 2,1". Trả về dạng đã chuẩn hóa, null là không hiểu. */
export function docCho(s: string): string | null {
  const t = s.trim().toLowerCase().replace(/^(ở|tại|từ)\s+/, ''); if (t.includes('>')) { const ds = t.split('>').map(x => x.trim()); return ds.length > 1 && ds.every(x => XY.test(x) || MA.test(x)) ? ds.map(x => x.replace(/\s/g, '')).join('>') : null; }
  if (XY.test(t)) return t.replace(/\s/g, ''); const [h, id, ...con] = t.split(/\s+/), hh = HUONG[h] ?? (HUONG_KH.includes(h) ? h : ''), xy = con.join(''); return hh && id && MA.test(id) && (!xy || XY.test(xy)) ? `${hh} ${id}${xy ? ` ${xy}` : ''}` : null;
}
const idCho = (c?: string) => (!c ? [] : c.includes('>') ? c.split('>').filter(x => MA.test(x)) : XY.test(c) ? [] : [c.split(' ')[1]]);
export function docVat(d: string, bao: (s: string) => void, co: Set<string>): MonKH | null {
  const p = d.split('|').map(x => x.trim()).filter(Boolean), id = (p[0] ?? '').toLowerCase(), k = (p[1] ?? '').toLowerCase(); if (!MA.test(id) || co.has(id)) { bao(`mã món "${id}" không hợp lệ hoặc bị trùng`); return null; } if (!laMon(k)) { bao(`món "${k}" không có trong kho`); return null; }
  const v: MonKH = { id, k }; for (const x of p.slice(2)) { const c = x.toLowerCase().match(new RegExp(`^(?:cỡ\\s*)?(${SO})\\s*x\\s*(${SO})(?:\\s*x\\s*(${SO}))?$`)); if (/^#[0-9a-f]{6}$/i.test(x)) v.mau = x; else if (c) { const kep = (n: string) => Math.max(0.03, Math.min(24, Number(n))); v.co = [kep(c[1]), kep(c[2]), kep(c[3] ?? c[1])]; if (!c[3] && MON_KH[k]) { const m = MON_KH[k].co; v.co[2] = Math.max(0.03, Math.min(24, (m[2] / m[0]) * v.co[0])); } } else if (/^\d+(\.\d+)?$/.test(x)) { /* ống, dây chỉ cần độ dày; món khác thì số lẻ là chiều cao */ const n = Math.max(0.03, Math.min(24, Number(x))), g = MON_KH[k]?.co ?? [1, 1, 1]; v.co = k === 'ong' || k === 'day' ? [1, n, n] : [(g[0] / g[1]) * n, n, (g[2] / g[1]) * n]; } else { const q = docCho(x); if (q) v.cho = q; else if (!v.ten) v.ten = x.slice(0, 28); } }
  for (const x of idCho(v.cho)) if (!co.has(x)) { bao(`món "${id}" đặt theo "${x}" nhưng "${x}" chưa khai ở trên`); delete v.cho; break; } if ((k === 'ong' || k === 'day') && !v.cho?.includes('>')) bao(`"${id}" là ống hoặc dây, cần chỗ nối dạng a > b`); return v;
}
const CHIEU: Record<string, string> = { len: 'len', 'lên': 'len', xuong: 'xuong', 'xuống': 'xuong', trai: 'trai', 'trái': 'trai', phai: 'phai', 'phải': 'phai' };
export const NET_KH = ['vui', 'cuoi', 'lo', 'buon', 'khoc', 'ngac', 'soc', 'so', 'tuc', 'nghingo', 'met'];
export function docLenh(s: string, vat: Map<string, MonKH>, bao: (s: string) => void): string | null {
  const [v0, id0 = '', ...con] = s.trim().split(/\s+/), v = v0.toLowerCase(), id = id0.toLowerCase(), a = con.join(' '); if (!(v in DONG_KH)) { bao(`động từ "${v}" không có trong kho`); return null; }
  const bp = BO_PHAN[vat.get(id)?.k ?? ''], ph = (con[0] ?? '').toLowerCase(); if (bp && ph in bp && ['hien', 'an', 'soi', 'chi', 'nhin', 'lao'].includes(v)) return `${v === 'lao' ? 'nhin' : v} ${id} ${ph}${v === 'chi' ? ` ${con.slice(1).join(' ').slice(0, 40) || bp[ph]}` : ''}`;
  if (bp && ph in bp && ['nong', 'lanh', 'sang', 'rung', 'chum', 'mau'].includes(v)) return `${v} ${id} ${ph}${v === 'mau' && con[1] ? ` ${con[1]}` : ['nong', 'lanh'].includes(v) && /^gi[uữ]$/i.test(con[1] ?? '') ? ' giu' : ''}`;
  if (bp && ['hien', 'an', 'soi'].includes(v) && a) bao(`cụm "${id}" không có bộ phận "${con[0]}", chỉ có ${Object.keys(bp).join(', ')}`);
  if (v === 'sac') return 'sac'; if (v === 'nen') { if (id in NEN_KH) return `nen ${id}`; bao(`nền "${id}" không có`); return null; } if (!vat.has(id)) { bao(`lệnh "${s.trim().slice(0, 30)}" gọi món "${id}" chưa khai ở dòng VẬT`); return null; }
  if (v === 'di') { const c = docCho(a); if (!c || c.includes('>') || idCho(c).some(x => !vat.has(x))) { bao(`"${s.trim().slice(0, 30)}": chỗ tới không hiểu`); return null; } return `di ${id} ${c}`; }
  if (v === 'luc') { const h = CHIEU[(con[0] ?? '').toLowerCase()], n = Number(con[1]); if (!h) { bao(`"luc ${id}" thiếu chiều len, xuong, trai hay phai`); return null; } return `luc ${id} ${h}${n > 0 ? ` ${Math.min(3, n)}` : ''}`; }
  if (v === 'lam' && con.length > 1 && (con[0].toLowerCase() in TAC_DONG)) { const m = con[1].toLowerCase(), n = Number(con[2]); if (vat.get(id)!.k !== 'nguoi') { bao(`"lam ${id} ${con[0]}" chỉ dùng cho người`); return null; } if (!vat.has(m) || m === id || ['ong', 'day', 'nguoi'].includes(vat.get(m)!.k)) { bao(`"${s.trim().slice(0, 30)}": không có món "${m}" để ${TAC_DONG[con[0].toLowerCase()]}`); return `lam ${id} chi`; } return `lam ${id} ${con[0].toLowerCase()} ${m}${n > 0 ? ` ${Math.min(6, n)}` : ''}`; }
  if (v === 'quanh') { const g = (con[0] ?? '').toLowerCase(), n = Number(con[1]); if (!vat.has(g) || g === id) { bao(`"quanh ${id}" thiếu món làm tâm`); return null; } return `quanh ${id} ${g} ${Number.isFinite(n) && n ? Math.max(-1, Math.min(1, n)) : 0.15}`; }
  if (v === 'dem') { const n = Math.round(Number(con[0])); if (!(n > 1)) { bao(`"dem ${id}" thiếu số lượng`); return null; } return `dem ${id} ${Math.min(60, n)}`; }
  if (v === 'cam' && !NET_KH.includes((con[0] ?? '').toLowerCase())) { bao(`"cam ${id}" cần một nét mặt: ${NET_KH.join(', ')}`); return null; }
  if (['xoay', 'to', 'day'].includes(v) && !Number.isFinite(Number(con[0]))) { bao(`"${v} ${id}" thiếu con số`); return null; } if (v === 'chi' && !a) return vat.get(id)!.ten ? `chi ${id} ${vat.get(id)!.ten}` : null; return `${v} ${id}${a ? ` ${a.slice(0, 40)}` : ''}`;
}
export interface KichBanKH { ten: string; caption: string; kiem: string[]; ban: BanKH; canh: TCanh[]; loi: string[] }
export const demTiengKH = (s: string) => s.split(/\s+/).filter(x => /[\p{L}\p{N}]/u.test(x)).length;
/** Biên kịch hay khai thêm một món rời trùng với bộ phận có sẵn trong cụm (cốc hứng của bình tràn), làm trên hình có hai cái, một cái đứng lạc. */
const TRUNG: Record<string, string[]> = { binhtran: ['coc'], dieuhoa: ['van', 'maynen'] };
function gopTrung(vat: Map<string, MonKH>): Map<string, string> { const ra = new Map<string, string>(); for (const c of vat.values()) for (const p of TRUNG[c.k] ?? []) { const x = vat.get(p); if (!x) ra.set(p, c.id); else if (x.k === p && ![...vat.values()].some(v => idCho(v.cho).includes(p))) { vat.delete(p); ra.set(p, c.id); } } return ra; }
export function docKichBanKH(chu: string, tiengGiay: number): KichBanKH {
  const loi: string[] = [], vat = new Map<string, MonKH>(), dong: { l: string; lenh: string[]; n?: string; s?: string }[] = []; let trung: Map<string, string> | null = null, ten = '', caption = '', nen = 'ban', kiem: string[] = [];
  chu.replace(/```[a-z]*/g, '').split('\n').forEach((d0, i) => {
    let d = d0.trim(); /* biên kịch hay quên chữ "dan:" ở dòng vá: đã vào phần lời mà dòng trông như câu nói thì vẫn nhận */ if (dong.length && /\p{Ll}/u.test(d) && !/^(\p{L}+)\s*(\([^)]*\))?\s*:/u.test(d) && !/^VẬT\s/iu.test(d) && demTiengKH(d.split('|')[0]) >= 3) d = `dan: ${d}`; const b = (s: string) => { loi.push(`dòng ${i + 1}: ${s}`); }; let m: RegExpMatchArray | null; if (!d) return;
    if ((m = d.match(/^TÊN\s*:\s*(.+)/iu))) ten = m[1].trim().slice(0, 100); else if ((m = d.match(/^CAPTION\s*:\s*(.+)/iu))) caption = m[1].trim().slice(0, 600); else if (caption && /^#\p{L}/u.test(d)) caption = `${caption} ${d}`.slice(0, 600); else if ((m = d.match(/^KIỂM\s*:\s*(.+)/iu))) kiem = m[1].split(';').map(x => x.trim()).filter(Boolean).slice(0, 6);
    else if ((m = d.match(/^NỀN\s*:?\s*([a-z]+)/iu))) { if (m[1].toLowerCase() in NEN_KH) nen = m[1].toLowerCase(); else b(`nền "${m[1]}" không có`); }
    else if ((m = d.match(/^VẬT\s+(.+)/iu))) { const v = docVat(m[1], b, new Set(vat.keys())); if (v) vat.set(v.id, v); }
    else if ((m = d.match(/^dan\s*(?:\([^)]*\))?\s*:\s*(.+)/iu))) { trung ??= gopTrung(vat);
      const [l, ...con] = m[1].split('|').map(x => x.trim()), r: (typeof dong)[number] = { l: l.replace(/\s*[—–]\s*/g, ', ').replace(/\s+/g, ' ').slice(0, 200), lenh: [] };
      for (const x of con) { let n: RegExpMatchArray | null; if ((n = x.match(/^N\s*:\s*(.+)/u))) r.n = n[1].slice(0, 34); else if ((n = x.match(/^S\s*:\s*(.+)/u))) r.s = n[1].slice(0, 34); else for (const y of x.split(';').map(z => z.trim()).filter(Boolean).slice(0, 8)) { const tu = y.split(/\s+/), cum = trung.get((tu[1] ?? '').toLowerCase()), q = docLenh(cum && !vat.has(tu[1].toLowerCase()) ? (/^(hien|an|soi|chi|nhin|lao|nong|lanh|sang|rung|chum|mau)$/i.test(tu[0]) ? `${tu[0]} ${cum} ${tu.slice(1).join(' ')}` : `nhin ${cum} ${tu[1]}`) : y, vat, b); if (q) r.lenh.push(q); } }
      if (r.l) dong.push(r);
    } else b(`không hiểu dòng "${d.slice(0, 40)}"`);
  });
  // Hành khách thì ngồi trong máy bay, không đứng trên lưng nó.
  for (const v of vat.values()) if (v.k === 'nguoi' && v.cho?.startsWith('tren ') && vat.get(v.cho.split(' ')[1])?.k === 'maybay') v.cho = `trong ${v.cho.split(' ')[1]} -0.4,0`;
  // Kịch bản nhắc tới món trước khi cho nó hiện ra thì cho hiện ngay từ lúc nhắc, khỏi quay vào chỗ trống.
  for (const id of vat.keys()) { const co = (r: { lenh: string[] }, v?: RegExp) => r.lenh.some(l => l.split(' ')[1] === id && (!v || v.test(l))), h = dong.findIndex(r => co(r, /^(hien|roi|moc) /)), n = dong.findIndex(r => co(r, /^(nhin|soi|lao|chum|cam|lam|chay|dem|nhap) /)); if (h > n && n >= 0) { /* đã ẩn hoặc đã đổi nền ở giữa thì lệnh hiện phía sau là cho hiện lại, phải giữ */ if (!dong.slice(n, h + 1).some((r, i) => co(r, /^an /) || (i > 0 && r.lenh.some(l => l.startsWith('nen '))))) dong[h].lenh = dong[h].lenh.filter(l => l !== `hien ${id}`); dong[n].lenh.unshift(`hien ${id}`); } }
  /* lời nói chìm, nổi, nghiêng mà quên lệnh thì máy thêm */ chuaLoiHinh({ nen, vat: [...vat.values()] }, dong);
  const canh: TCanh[] = []; for (let i = 0; i < dong.length; i += 3) { const nh = dong.slice(i, i + 3); canh.push({ ten: `Đoạn ${canh.length + 1}`, dai: Math.max(1.5, Math.round((nh.reduce((a, x) => a + demTiengKH(x.l), 0) / tiengGiay + 0.3) * 10) / 10), bc: 'pho', mau: 'Một người dẫn chuyện', chu: [], nv: [], dv: [], anh: null, loi: nh.map(x => ['dan', 'dẫn', x.l] as [string, string, string]), cam: 'Đứng yên', chuyen: 'Cắt thẳng', kh: nh.map((x, j) => ({ j, k: Math.round((j / nh.length) * 1000) / 1000, lenh: x.lenh, ...(x.n ? { n: x.n } : {}), ...(x.s ? { s: x.s } : {}) })) } as unknown as TCanh); }
  return { ten: ten || 'Phim khoa học', caption, kiem, ban: { nen, vat: [...vat.values()] }, canh, loi };
}

// ---------- Dòng thời gian ----------
export interface ViecKH { t: number; v: string; id: string; a: string; /** nóng, lạnh: hết câu này thì về màu gốc */ het?: number }
export interface DoanKH { bd: number; kt: number; i: number; e: DongKH; ids: string[]; nhin?: string; goc?: string; /** máy ghé vào đúng bộ phận này của cụm hình */ phan?: string; /** các bộ phận câu này gọi tới bằng lệnh, máy ghé cận từng cái */ goi: string[]; loi: string }
const PHAN_CUM = new Set(Object.values(BO_PHAN).flatMap(b => Object.keys(b))), /** bộ phận trải khắp cụm, quay cận cũng như quay cả cụm */ PHAN_RONG = new Set(['tuong', 'ongdan', 'gio', 'gioduoi', 'day', 'tia']);
const GOC_KH = new Set(['gan', 'xa', 'tren', 'duoi', 'trai', 'phai', 'mat', 'vua']);
const nho = new WeakMap<object, { viec: ViecKH[]; doan: DoanKH[]; dau: number[] }>();
/** Cả phim thành danh sách việc theo giây tuyệt đối. Trạng thái ở giây bất kỳ là cộng dồn các việc trước đó. */
export function dongGio(p: Pick<TPhim, 'canh'>): { viec: ViecKH[]; doan: DoanKH[]; dau: number[] } {
  const cu = nho.get(p.canh); if (cu) return cu; const viec: ViecKH[] = [], doan: DoanKH[] = [], dau: number[] = []; let t = 0;
  p.canh.forEach((c, i) => { dau.push(t); const ds = (c.kh ?? []) as DongKH[]; ds.forEach((e, j) => { const bd = t + (j ? e.k * c.dai : 0), kt = t + (ds[j + 1] ? ds[j + 1].k * c.dai : c.dai), ids: string[] = []; let nhin: string | undefined, goc: string | undefined, phan: string | undefined, n = 0; const goi: string[] = [];
    for (const l of e.lenh) { const [v, id = '', ...a] = l.split(' '); if (v === 'nhin') { nhin = id; if (a[0] && !GOC_KH.has(a[0])) { phan = a[0]; goc = 'gan'; } else goc = a[0]; ids.push(id); /* ghi lại để món chỉ được nhìn tới cũng tính là có mặt trong chặng */ viec.push({ t: i === 0 && j === 0 ? -2 : bd + 0.05, v: 'nhin', id, a: '' }); continue; } if (['soi', 'chi', 'nong', 'lanh', 'sang', 'rung', 'chum', 'hien'].includes(v) && PHAN_CUM.has(a[0]) && !PHAN_RONG.has(a[0]) && !goi.includes(`${id} ${a[0]}`)) goi.push(`${id} ${a[0]}`); if (v !== 'nen' && v !== 'sac' && v !== 'an' && v !== 'tat' && !ids.includes(id)) ids.push(id); if (v === 'quanh' && !ids.includes(a[0])) ids.push(a[0]); if (v === 'lam' && a[1] && a[0] in TAC_DONG && !ids.includes(a[1])) ids.push(a[1]); /* việc đầu phim có sẵn từ khung đầu, để ảnh bìa không trống */ viec.push({ t: i === 0 && j === 0 ? (n ? bd + n * 0.3 - 0.3 : -2) : /* câu cận mặt: người có mặt sẵn trước khi cắt */ v === 'hien' && e.lenh.some(x => x.startsWith(`cam ${id} `)) ? bd - 0.2 : bd + 0.05 + n * 0.28 + (['hien', 'roi', 'moc'].includes(v) && e.lenh.some(x => x.startsWith('an ')) && !e.lenh.some(x => x.startsWith('nen ')) ? 0.16 : 0), v, id, a: a.join(' '), ...((v === 'nong' || v === 'lanh') && a.at(-1) !== 'giu' ? { het: kt } : {}) }); /* cất món cũ hay đổi nền thì món mới lên ngay, khỏi hở một nhịp trống */ if (v !== 'an' && v !== 'nen') n++; }
    doan.push({ bd, kt, i, e, ids, nhin, goc, phan, goi, loi: c.loi?.[e.j]?.[2] ?? '' }); }); t += c.dai; });
  const ra = { viec, doan, dau }; nho.set(p.canh, ra); return ra;
}
export interface CuKH { bd: number; kt: number; so: number; ids: string[]; co: string; /** cú này ghé cận đúng bộ phận này của cụm */ phan?: string; d: DoanKH }
/** Kịch bản bảo nhìn xa, nhìn vừa liền mấy câu thì trên hình vẫn là một khung, nên cú thứ ba máy được đổi hướng. Góc đặc biệt (tren, trai, mat...) thì giữ đúng ý người viết. */
const RONG_KH = new Set(['xa', 'vua']);
/** Chống đơn điệu: nói về cụm hình thì xen cú cận đúng bộ phận đang nói tới (theo lệnh, không có thì theo tên trong lời); hết bộ phận mà vẫn cùng một món, cùng một cỡ tới cú thứ ba thì đổi hướng nhìn. */
function doiCu(ra: CuKH[], vat: MonKH[]) {
  const dem = new Map<DoanKH, number>(); let can = false, lap = 0, doc = 0;
  for (const [i, c] of ra.entries()) { const j = dem.get(c.d) ?? 0; dem.set(c.d, j + 1); const d = c.d, tr = ra[i - 1];
    if (d.phan) c.phan = c.co === 'xa' ? undefined : d.phan;
    else if (!d.goc && c.co !== 'mat') { const loi = d.loi.toLowerCase(), noi = c.ids.flatMap(id => { const k = vat.find(v => v.id === id)?.k ?? ''; return Object.entries(BO_PHAN[k] ?? {}).filter(([p, t]) => !PHAN_RONG.has(p) && loi.includes(t)).sort((a, b) => loi.indexOf(a[1]) - loi.indexOf(b[1])).map(([p]) => `${id} ${p}`); }), ds = [...new Set([...noi, ...d.goi])], so = ra.filter(x => x.d === d).length;
      /* câu nhiều cú: cú đầu thấy cả cụm, các cú sau ghé cận; câu một cú: cứ một câu cận lại một câu rộng */ if (ds.length && (so > 1 ? j > 0 || (ds.length >= so && can === false && i > 0) : !can)) { const [id, ph] = ds[Math.min(ds.length - 1, so > 1 && ds.length < so ? j - 1 : j)].split(' '); c.ids = [id]; c.phan = ph; c.co = 'gan'; } }
    const k0 = vat.find(v => v.id === c.ids[0])?.k ?? ''; can = !!c.phan; lap = tr && !c.phan && !tr.phan && (!d.goc || RONG_KH.has(d.goc)) && c.ids.join() === tr.ids.join() && (c.co === tr.co || BO_PHAN[k0]) ? lap + 1 : 0; /* cụm có chiều sâu thì cứ hai cú rộng lại có một cú nhìn dọc theo nó, món to lên gấp rưỡi trong khung đứng */ if (lap >= (d.goc ? 2 : CUM_DOC.has(k0) ? 1 : 2) && c.co !== 'mat') { c.co = CUM_DOC.has(k0) ? (['doctrai', 'tren', 'docphai', 'phai'] as const)[doc++ % 4] : i % 2 ? 'trai' : 'phai'; lap = 0; } }
}
/** Mỗi câu một cú máy, câu dài chẻ đôi: nhìn món đang nói tới, rồi lùi ra hoặc ghé vào. */
const nhoCu = new WeakMap<object, CuKH[]>();
export function chiaKH(p: Pick<TPhim, 'canh'> & { nhanh3?: boolean; kh?: unknown }): CuKH[] {
  const cu = nhoCu.get(p.canh); if (cu) return cu; const ra: CuKH[] = []; let truoc: string[] = [];
  for (const d of dongGio(p).doan) { const ids = d.nhin ? [d.nhin] : d.ids.length ? d.ids : truoc, dai = d.kt - d.bd, moc = p.nhanh3 ? 0.62 : 1, n = dai > 5.2 * moc ? 3 : dai > 2.9 * moc ? 2 : 1, nguoi = d.e.lenh.find(l => /^(cam|lam) /.test(l))?.split(' ')[1], cam = d.e.lenh.some(l => l.startsWith('cam ')), g = d.goc, dau = g ?? (cam && n === 1 && ra.length % 2 === 1 ? 'mat' : !d.ids.length ? 'xa' : ra.length % 4 === 3 ? 'xa' : 'vua'); for (let j = 0; j < n; j++) ra.push({ bd: d.bd + (dai * j) / n, kt: d.bd + (dai * (j + 1)) / n, so: ra.length, ids: cam && nguoi && j === 1 ? [nguoi] : ids, co: j === 0 ? dau : j === 1 && cam ? 'mat' : j === 1 ? (dau === 'xa' || dau === 'vua' ? 'gan' : 'vua') : 'xa', d }); if (d.ids.length) truoc = ids; }
  doiCu(ra, (p.kh as BanKH | undefined)?.vat ?? []); nhoCu.set(p.canh, ra); return ra;
}
const DONG_AM: Record<string, string> = { hien: 'pop', roi: 'impact', moc: 'swoosh_up', an: 'whoosh_soft', no: 'boom', chay: 'nuoc_ban', nong: 'xi_hoi', quay: 'whoosh', sang: 'ding', di: 'whoosh_soft', sac: 'hit_deep', day: 'truot_len', nen: 'whoosh_soft', luc: 'swoosh_up', quanh: 'whoosh', lao: 'whoosh', soi: 'ding', dem: 'pop', chum: 'swoosh_up' };
export function datAmKH(ds: TCanh[]): TCanh[] {
  const lan = new Map<string, number>(); let t = 0, gan = -9; return ds.map((c, i) => { const dong: { k: string; t: number }[] = [], them = (k: string | undefined, x: number, cach: number) => { const g = t + x; if (!k || dong.length >= 6 || x > c.dai - 0.25 || g - (lan.get(k) ?? -99) < cach || g - gan < 0.8) return; lan.set(k, g); gan = g; dong.push({ k, t: Math.round(x * 100) / 100 }); };
    for (const e of (c.kh ?? []) as DongKH[]) { const x = Math.max(0.03, e.k * c.dai + 0.06); if (e.s) them('hit_deep', x, 9); for (const l of e.lenh) them(DONG_AM[l.split(' ')[0]], x + 0.05, l.startsWith('hien') ? 2.5 : 6); if (e.n) them('pop_soft', x, 4); }
    t += c.dai; const { nhac: _n, ...r } = c; void _n; return { ...r, dong, ...(i === 0 ? { nhac: 'bian' } : i === Math.min(3, ds.length - 1) ? { nhac: 'kinhdoanh' } : {}) }; });
}

// ---------- Máy soát và lời nhắc ----------
/** Màu ngược kiến thức: dàn nóng mà làm lạnh, dàn lạnh mà nóng lâu, cả cụm cùng một màu nóng hay lạnh. */
export function soatMauKH(kb: Pick<KichBanKH, 'ban' | 'canh'>): string[] {
  const ra: string[] = [], kh = kb.canh.flatMap(c => ((c.kh ?? []) as DongKH[]).map(e => ({ e, l: c.loi[e.j]?.[2] ?? '' }))), cau = (l: string) => `câu "${l.slice(0, 40)}"`;
  for (const v of kb.ban.vat) { const nh = NHIET_PHAN[v.k]; if (!nh) continue; const lien = new Map<string, number>();
    for (const { e, l } of kh) { const nguoc = new Set<string>(); for (const x of e.lenh) { const [lenh, id, ph, giu] = x.split(' '); if (id !== v.id || (lenh !== 'nong' && lenh !== 'lanh')) continue; if (!(ph in nh)) { if (!ph || ph === 'giu') ra.push(`${cau(l)}: "${lenh} ${id}" làm cả cụm cùng một màu, phải gọi đúng bộ phận`); continue; } const ten = BO_PHAN[v.k][ph];
        if (nh[ph] === 1 && lenh === 'lanh') ra.push(`${cau(l)}: ${ten} luôn nóng, đừng dùng lanh, đổi thành soi hoặc nong ${id} ${ph}`); else if (nh[ph] === -1 && lenh === 'nong') { nguoc.add(ph); if (giu) ra.push(`${cau(l)}: ${ten} vốn lạnh, không giữ nóng, bỏ chữ giu`); } }
      for (const ph of Object.keys(nh)) { const n = nguoc.has(ph) ? (lien.get(ph) ?? 0) + 1 : 0; lien.set(ph, n); if (n === 3) ra.push(`${cau(l)}: ${BO_PHAN[v.k][ph]} vốn lạnh mà nóng ba câu liền`); } } }
  return ra.slice(0, 6);
}
/** Dòng vá của biên kịch hay quên chữ "dan:". Máy vẫn đọc được nhưng giám khảo tưởng là câu không có tiếng nên trừ điểm, tốn thêm một vòng sửa. */
export function themDan(kb: string): string { let vao = false; return kb.split('\n').map(d0 => { const d = d0.trim(); if (/^dan\b/i.test(d)) { vao = true; return d0; } return vao && /\p{Ll}/u.test(d) && !/^VẬT\s/iu.test(d) && !/^(\p{L}+)\s*(\([^)]*\))?\s*:/u.test(d) && demTiengKH(d.split('|')[0]) >= 3 ? `dan: ${d}` : d0; }).join('\n'); }
/** Dưới 50 giây thì viết theo khuôn chuyện lạ: vào thẳng việc đang xảy ra, câu cuối nối ngược về câu đầu. */
export const laNgan = (giay: number) => giay < 50;
export function soatKH(kb: KichBanKH, giay: number, tiengGiay: number): string[] {
  const ra = [...kb.loi.slice(0, 10), ...soatMauKH(kb)], cau = kb.canh.flatMap(c => c.loi.map(l => l[2])), kh = kb.canh.flatMap(c => (c.kh ?? []) as DongKH[]), tieng = cau.reduce((a, l) => a + demTiengKH(l), 0), dich = giay * tiengGiay; if (!cau.length) return ['kịch bản trống'];
  if (tieng < dich * 0.8 || tieng > dich * 1.25) ra.push(`lời dài ${tieng} tiếng, cần khoảng ${Math.round(dich)} tiếng cho ${giay} giây`); const dai = cau.filter(l => demTiengKH(l) > 18); if (dai.length) ra.push(`${dai.length} câu dài quá 18 tiếng, ví dụ "${dai[0].slice(0, 50)}"`);
  const khong = kh.filter(e => !e.lenh.length).length; if (khong > kh.length * 0.25) ra.push(`${khong} trên ${kh.length} câu không có lệnh hình nào`); const dung = new Set(kh.flatMap(e => e.lenh.map(l => l.split(' ')[1]))), thua = kb.ban.vat.filter(v => !dung.has(v.id) && !kb.ban.vat.some(x => idCho(x.cho).includes(v.id))); if (thua.length > 2) ra.push(`${thua.length} món khai mà không câu nào dùng: ${thua.slice(0, 4).map(v => v.id).join(', ')}`);
  if (laNgan(giay)) { if (kb.ban.vat.length < 3) ra.push(`mới có ${kb.ban.vat.length} món, cần ít nhất 3`); if (!kb.ban.vat.some(v => v.k === 'nguoi')) ra.push('phim ngắn cần một người đang làm hoặc đang chịu chuyện lạ'); if (!kh.some(e => e.lenh.some(l => l.startsWith('cam ')))) ra.push('chưa có nét mặt phản ứng nào (cam)'); if (!kh.some(e => e.lenh.some(l => /^(lao|soi|chum|dem|cat) /.test(l)))) ra.push('chưa có cú nào cho thấy bên trong (lao, soi, chum, dem, cat)'); if (demTiengKH(cau[0]) > 13) ra.push('câu đầu dài quá 13 tiếng'); if (/bình luận|theo dõi|bấm|đăng ký/i.test(cau.slice(-2).join(' '))) ra.push('câu cuối không kêu gọi, chỉ nối về câu đầu'); if (!kb.kiem.length) ra.push('thiếu dòng KIỂM: những con số, khẳng định cần người kiểm lại'); if (/[—–]/.test(cau.join(' '))) ra.push('lời có gạch ngang dài'); return ra; }
  if (kb.ban.vat.length < 5) ra.push(`mới có ${kb.ban.vat.length} món, cần ít nhất 5`); const s = kh.filter(e => e.s).length; if (s < Math.max(2, Math.round(giay / 30))) ra.push(`mới có ${s} sự cố (S:), cần ít nhất ${Math.max(2, Math.round(giay / 30))}`);
  if (!/vì sao|tại sao|làm sao|bằng cách nào|thế nào|điều gì|\?/i.test(cau.slice(0, 3).join(' '))) ra.push('ba câu mở đầu chưa có câu hỏi'); if (!/\?/.test(cau.slice(-2).join(' '))) ra.push('kết phải hỏi người xem một câu'); if (!kb.kiem.length) ra.push('thiếu dòng KIỂM: những con số, khẳng định cần người kiểm lại'); if (/[—–]/.test(cau.join(' '))) ra.push('lời có gạch ngang dài'); return ra;
}
const lietKe = (o: Record<string, string>) => Object.entries(o).map(([k, v]) => `${k}=${v}`).join(', ');
/** Rút từ 23 lượt chấm tám kịch bản vật lý ngày 01/01/2027: những chỗ giám khảo trừ đi trừ lại. */
const LUAT_LAP = `- Bước sau sinh ra từ cái hỏng của bước trước. Thử xóa một bước: nếu phim vẫn hiểu được thì bước đó là ví dụ thêm, bỏ đi hoặc nói rõ nó chữa cái gì vừa hỏng. Một ví dụ đời thường là đủ.
- So sánh thì chỉ đổi đúng MỘT yếu tố, các thứ khác giữ nguyên. Con số phải khớp nhau suốt phim và khớp với hình: nói gấp bốn thì mức day cũng gấp bốn.
- Chỉ nhắc thứ đang có trên hình. Nói hai người, ba người thì khai đủ từng người. Món chưa tới lượt thì an ngay ở câu đầu, sau lệnh hien.
- Nói cả chiếc xe, ngôi nhà thì khai đúng món đó (oto, xe, nha), đừng lấy một bánh xe thay cho xe. Chi tiết trên bề mặt món khác (rãnh lốp, vết nứt) thì soi hoặc chi vào chính món đó, đừng khai vòng, hộp đặt cạnh để giả làm nó.
- Ví von phải cùng bản chất, không chỉ giống bề ngoài. Nói quá thì sửa thành đúng mức: "gần như", "khoảng", "khó" thay cho "không thể".
- Câu áp chót trả lời câu hỏi đầu phim và nhắc lại đúng hình của câu 1. Câu cuối hỏi chuyện cùng cơ chế đó, không mở đề tài mới, không xui làm việc nguy hiểm.
`;
const KE_NGAN = `Bạn viết phim 3D rất ngắn kể MỘT chuyện khoa học lạ mà thật, cho người Việt không có chuyên môn. Người dẫn vô hình kể, một người trong hình làm và chịu chuyện đó, gọi là "bạn" hoặc "người này".
CÁCH KỂ:
1. Câu 1: chuyện lạ đang xảy ra ngay, có chủ thể và hành động. Không chào, không hỏi, không "bạn có biết". Hình câu 1 đã là người đang làm việc đó.
2. Câu 2 đến 4: chuyện diễn ra từng bước nhìn thấy được, mỗi câu một việc, có nét mặt phản ứng (cam).
3. Giữa phim: lao vào bên trong (lao) để thấy vì sao. Phần đang nói thì soi, lực dồn vào thì chum, số lượng lớn thì dem, thời gian trôi thì N: NGÀY 30.
4. Sau đó quay ra ngoài: hậu quả với người đó, bất ngờ hơn chỗ vừa kể.
5. Câu cuối bỏ lửng để đọc liền vào câu 1 thành vòng lặp, ví dụ câu cuối "Vậy nên lần tới khi" và câu 1 "Bạn bịt mũi nhịn hắt hơi". Không hỏi, không kêu gọi.
`;
const KE_LAP = `Bạn viết phim ngắn giải thích khoa học, kỹ thuật bằng MỘT mô hình 3D lắp dần, cho người Việt không có chuyên môn. Người dẫn vô hình. Có một người (nguoi) chứng kiến: hiện ở câu mở đầu, một chỗ bất ngờ giữa phim và câu cuối, mỗi lần một nét mặt (cam).
CÁCH KỂ:
1. Câu 1 và 2: một điều trái khoáy ai cũng từng thấy, thành câu hỏi. Mô hình đơn giản nhất có mặt ngay câu 1.
2. Mỗi bước: thử cách ngây thơ nhất, nó hỏng (S:), hỏng vì sao, thêm đúng MỘT món để chữa (N: tên món). Món này lại sinh ra cái hỏng tiếp theo. Cứ thế 4 đến 7 vòng.
3. Mỗi ý khó ví với một thứ trong nhà (miếng bọt biển, cái bơm xe).
4. Gần cuối nhìn lại cả cỗ máy đã đủ món, chạy trọn một vòng. Trả lời đúng câu hỏi đầu phim trong một câu.
5. Câu cuối hỏi người xem một chuyện họ từng gặp.
`;
export interface KhoCan { deTai: string; nhom?: string; ghim?: string[]; /** kịch bản đang sửa: món nào đã dùng thì giữ */ kb?: string }
/** Chỉ gửi phần kho hợp đề tài: món của nhóm, khối ghép chung, cụm trúng đề tài kèm bộ phận. Không đoán được nhóm thì gửi cả kho. */
export function khoGon(k?: KhoCan): { mon: string[]; khac: string[]; cum: string[]; cumTron: string[] } {
  const het = Object.keys(MON_KH), cumHet = Object.keys(BO_PHAN), nhom = k ? (k.nhom && Object.hasOwn(NHOM_KH, k.nhom) ? k.nhom : doanNhom(k.deTai)) : ''; if (!k || !nhom) return { mon: het, khac: [], cum: cumHet, cumTron: [] };
  const daDung = [...(k.kb ?? '').matchAll(/^\s*VẬT\s+[a-z]\w*\s*\|\s*(\w+)/gimu)].map(m => m[1]), chu = TU.filter(([r]) => r.test(k.deTai)).map(x => x[1]), can = new Set([...cumHop(k.deTai), ...(k.ghim ?? []), ...daDung, ...chu]), trongNhom = NHOM_KH[nhom].mon;
  const dung = new Set([...CHUNG_KH.mon, ...trongNhom, ...can]), coCum = cumHet.filter(x => can.has(x)), cum = coCum.length ? coCum : cumHet.filter(x => trongNhom.includes(x));
  return { mon: het.filter(x => dung.has(x) && !(x in BO_PHAN)), khac: het.filter(x => !dung.has(x) && !(x in BO_PHAN)), cum, cumTron: cumHet.filter(x => trongNhom.includes(x) && !cum.includes(x)) };
}
export function heVietKH(ngan = false, can?: KhoCan): string {
  const kho = khoGon(can);
  return `${ngan ? KE_NGAN : KE_LAP}LUẬT:
- Tiếng Việt miền Bắc, mỗi dòng dan ${ngan ? '5 đến 11' : '5 đến 14'} tiếng, một ý một hình. Lời viết số bằng chữ.
- Khoa học phải đúng và phổ thông. Không chắc con số thì đừng nêu. Dòng KIỂM liệt kê điều cần người kiểm lại. Đề tài nguy hiểm thì không dạy cách làm, thêm một câu nhắc an toàn.
${ngan ? '' : LUAT_LAP}- Lỗi hay bị trừ điểm, tránh ngay từ bản đầu: hai câu liền nhau cùng một ý; lệnh ngược với lời (nói chìm mà cho đi lên, nói nặng mà phóng to, dùng tat khi món vẫn còn đó); nói tới bộ phận chưa khai VẬT; kể kết quả trước nguyên nhân.
- Không hứa thu nhập, không thương hiệu, không người nổi tiếng, không khẳng định chữa bệnh, không gạch ngang dài, không emoji trong lời.
KHUÔN (mỗi dòng một lệnh, không markdown):
TÊN: dưới 70 ký tự
CAPTION: 1 đến 3 câu và 3 đến 5 hashtag
KIỂM: điều 1; điều 2
NỀN: ${lietKe(NEN_KH)}
VẬT ma | món | chỗ | rộngxcaoxsâu | #màu | tên hiện trên hình
dan: lời | lệnh; lệnh | N: NHÃN NGẮN
dan: lời | lệnh | S: SỰ CỐ
Chỗ: "x,y" (x ngang, y là đáy món, 0 là mặt đất hoặc mặt bàn, âm là dưới đất), hoặc theo món đã khai: "trên bom", "trong noi", "phải bom", "trái bom", "dưới nha", thêm lệch được: "trên bom 0.5,0". Ống và dây: "bom > dan". Cỡ, màu, tên bỏ được. Cả mô hình gọn trong x từ -3 đến 3, cao 4. Màu nên khác nhau rõ. Món đặt "trong" món khác thì vỏ ngoài tự trong suốt lúc câu nói tới món bên trong.
Khai hết VẬT trước dòng dan đầu tiên. Món nào chưa có lệnh hien, roi, moc thì đứng sẵn từ đầu.
món: ${kho.mon.map(k => `${k}=${tenMon(k)}`).join(', ')}${kho.khac.length ? `\nmón khác, mã là tên viết không dấu: ${kho.khac.join(', ')}` : ''}
cụm hình dựng sẵn, một dòng VẬT thay cho cả mô hình ghép; hợp đề tài thì dùng cụm, đừng tự ghép hộp với ống. Thêm mã bộ phận sau mã món để hiện dần, chỉ, soi, nhìn gần, ẩn, làm nóng, lạnh, sáng, rung hay chum riêng nó (hien t nhi; chi t nhi; soi t nhi; nhin t nhi; nong t nhi). Bộ phận của cụm không khai lại thành VẬT riêng. Màu phải đúng kiến thức: dàn nóng luôn nóng, dàn lạnh luôn lạnh. Câu nói về cụm thì máy tự lên sân trống, câu khác tự về nền cũ:
${kho.cum.map(k => `${k} (${tenMon(k)}): ${lietKe(BO_PHAN[k])}. ${CUM_LAM[k]}`).join('\n')}${kho.cumTron.length ? `\ncụm khác, chỉ gọi cả cụm, không gọi bộ phận: ${kho.cumTron.map(k => `${k}=${tenMon(k)}`).join(', ')}` : ''}
món nhỏ: ${Object.entries(TEN_VAT_3D_MA).filter(([k]) => !(k in MON_KH)).map(([k, v]) => `${k}=${v}`).join(', ')}
lệnh (viết: lệnh ma tham số): ${lietKe(DONG_KH)}
Ví dụ: dan: Bịt đầu lại, khí không có lối ra. | hien nut; nhap bom; cat bom | S: KHÍ BỊ NÉN
Máy tự lo góc quay, nhạc, tiếng động. Viết luôn kịch bản, bắt đầu bằng dòng TÊN, không nháp, không giải thích.`;
}
/** Giám khảo chỉ đọc chữ, không thấy hình. Phim dùng cụm nào thì cho biết cụm đó trông ra sao và tự chạy thế nào, khỏi trừ oan thứ đã có trên hình. */
export function suThatHinh(kb: string): string {
  const ds = [...kb.matchAll(/^\s*VẬT\s+([a-z]\w*)\s*\|\s*(\w+)/gimu)].filter(m => m[2] in BO_PHAN).map(m => `- ${m[1]} là ${MON_KH[m[2]].ten}, gồm ${Object.values(BO_PHAN[m[2]]).join(', ')}. ${CUM_LAM[m[2]]}.`);
  return ds.length ? `HÌNH THẬT CỦA CÁC CỤM (đã dựng sẵn, tự chuyển động đúng công thức, các bộ phận này luôn có trên hình trừ khi bị an):\n${ds.join('\n')}\n` : '';
}
export const LENH_CHAM = 'an cất đi, roi rơi xuống, moc mọc lên, day chỉnh mức từ 0 tới 1, luc mũi tên lực, chi nhãn chỉ vào, rung rung lắc, quay xoay, to phóng thu, xoay nghiêng, tat ngừng chạy, nen đổi nơi chốn, nhin máy quay nhìn tới. Lệnh nào có trong kịch bản thì máy đã kiểm là có thật và chạy được, đừng bắt lỗi lệnh';
export const CHAM_NGAN = `mo: câu 1 vào thẳng chuyện lạ đang xảy ra, không chào không hỏi; chuyen: từng bước nhân quả, có chỗ lật bất ngờ ở nửa sau; hinh: câu nào cũng có việc nhìn thấy được, có nét mặt, có lúc vào bên trong; loi: câu ngắn, nghe một lần là hiểu; that: khoa học đúng, không dọa quá mức, không dạy việc nguy hiểm; ket: câu cuối đọc liền được vào câu 1 thành vòng lặp (bỏ lửng là chủ ý, đừng trừ điểm vì không có câu hỏi)`;
export const CHAM_KH = `mo: ba câu đầu có nghịch lý ai cũng từng thấy và câu hỏi rõ; chuyen: mỗi món mới sinh ra từ cái hỏng của bước trước, không liệt kê; hinh: câu nào cũng có hình đang xảy ra đúng lời, món dùng đúng nghĩa; loi: người không chuyên nghe một lần là hiểu, có ví von đời thường; that: khoa học đúng, không đơn giản hóa tới mức sai, không dạy việc nguy hiểm; ket: trả lời đúng câu hỏi đầu phim và hỏi người xem`;

// ---------- Bài viết thường, không tốn token ----------
const TU: [RegExp, string][] = [[/màng nhĩ|vòi nhĩ|trong tai|ù tai/i, 'tai'], [/dạ dày|tiêu hóa/i, 'tieuhoa'], [/võng mạc|thủy tinh thể/i, 'matcat'], [/điều hòa|máy lạnh|cục nóng/i, 'dieuhoa'], [/công tắc|mạch điện/i, 'machdien'], [/cánh máy bay/i, 'canhgio'], [/cờ lê|vặn ốc/i, 'cole'], [/tay nắm cửa|bản lề|cánh cửa/i, 'canhcua'], [/đòn bẩy|xà beng|bập bênh/i, 'donbay'], [/ròng rọc/i, 'rongroc'], [/mặt dốc|đường đèo|mặt phẳng nghiêng/i, 'matnghieng'], [/con lắc|xích đu|quả lắc/i, 'conlac'], [/lực kế/i, 'lucke'], [/thủy lực|cái kích/i, 'thuyluc'], [/lăng kính|cầu vồng/i, 'quanghoc'], [/sóng âm|tiếng còi|còi xe/i, 'songam'], [/bánh răng/i, 'banhrang'], [/bánh xe|bánh/i, 'banhxe'], [/lò xo/i, 'loxo'], [/pít tông|xi lanh|cái bơm|bơm/i, 'piston'], [/tua ?bin/i, 'tuabin'], [/động cơ|mô ?tơ/i, 'dongco'], [/nam châm/i, 'namcham'], [/cuộn dây/i, 'cuonday'], [/bảng mạch|vi mạch|con chip/i, 'mach'], [/cục pin|viên pin|\bpin\b|ắc quy/i, 'pin'], [/bóng đèn|đèn/i, 'den'], [/\bvan\b/i, 'van'], [/quạt/i, 'quat'], [/nồi/i, 'noi'], [/nhiệt kế|nhiệt độ/i, 'nhietke'], [/áp suất|đồng hồ đo/i, 'dongho'], [/núi lửa|magma|dung nham/i, 'nuilua'], [/ngọn núi|\bnúi\b/i, 'nui'], [/ngọn lửa|\blửa\b/i, 'lua'], [/băng|nước đá/i, 'bang'], [/đám mây|\bmây\b/i, 'may'], [/mặt trời|ánh nắng/i, 'mattroi'], [/trái đất/i, 'traidat'], [/mặt trăng/i, 'mattrang'], [/máy bay/i, 'maybay'], [/tên lửa/i, 'tenlua'], [/vệ tinh/i, 'vetinh'], [/tàu/i, 'tau'], [/tòa nhà|nhà cao tầng/i, 'toanha'], [/ngôi nhà|căn nhà/i, 'nha'], [/cần cẩu/i, 'cancau'], [/cọc/i, 'cot'], [/quả tim|trái tim|\btim\b/i, 'tim'], [/phổi/i, 'phoi'], [/bộ não|\bnão\b/i, 'nao'], [/\bruột\b/i, 'ruot'], [/con mắt|\bmắt\b/i, 'mat'], [/tế bào/i, 'tebao'], [/hồng cầu|\bmáu\b/i, 'hongcau'], [/vi khuẩn|vi trùng/i, 'vikhuan'], [/răng/i, 'rang'], [/bê tông|đống đá|tảng đá/i, 'da'], [/\bcát\b/i, 'hat'], [/nước/i, 'binh'], [/cái cây|\bcây\b/i, 'cay'], [/người/i, 'nguoi']];
const VIEC: [RegExp, string][] = [[/nóng|sôi|đun|cháy/i, 'nong'], [/lạnh|nguội|đông lại/i, 'lanh'], [/quay|xoay/i, 'quay'], [/nổ|phun trào|vỡ/i, 'no'], [/bốc hơi|bay hơi|phun|chảy/i, 'chay'], [/rung|lắc/i, 'rung'], [/đập|co lại|nén|bóp/i, 'nhap'], [/sáng lên|phát sáng|sáng/i, 'sang']];
/** Đoạn giải thích viết thường: máy nhặt danh từ thành món, động từ thành chuyển động. Hình đơn giản hơn bản AI bày. */
export function tuVanKH(chu: string, ten = ''): string {
  if (/^\s*(VẬT\s|dan\s*:)/imu.test(chu)) return chu; const cau = chu.replace(/\r/g, '').split(/(?<=[.!?…])\s+|\n+/).map(x => x.trim()).filter(x => demTiengKH(x) > 1).flatMap(x => { if (demTiengKH(x) <= 16) return [x]; const ra: string[] = []; let t = ''; for (const m of x.split(/(?<=[,;:])\s+/)) { if (t && demTiengKH(`${t} ${m}`) > 15) { ra.push(t); t = m; } else t = t ? `${t} ${m}` : m; } return t ? [...ra, t] : ra; });
  const mon = new Map<string, string>(), dong = cau.map(c => { const co = TU.filter(([r]) => r.test(c)).map(x => x[1]).slice(0, 2), lenh: string[] = []; for (const k of co) if (!mon.has(k)) { if (mon.size >= 10) continue; mon.set(k, k); lenh.push(`hien ${k}`); } const nay = co.find(k => mon.has(k)); if (nay) { const v = VIEC.find(([r]) => r.test(c)); if (v && !(nay === 'nguoi' && v[1] !== 'rung')) lenh.push(`${v[1]} ${nay}${v[1] === 'quay' ? ' 0.5' : ''}`); if (!lenh.length) lenh.push(`nhin ${nay}`); } return `dan: ${c.replace(/\|/g, ',')}${lenh.length ? ` | ${lenh.join('; ')}` : ''}`; });
  const t = chu.toLowerCase(), nen = /tế bào|máu|tim|phổi|vi khuẩn/.test(t) ? 'cothe' : /vệ tinh|vũ trụ|mặt trăng|hành tinh/.test(t) ? 'vutru' : /biển|đáy/.test(t) ? 'bien' : /máy bay|đám mây/.test(t) ? 'troi' : /núi|đất|nhà cao tầng|móng/.test(t) ? 'dat' : 'ban', ds = [...mon.keys()]; if (!ds.length) { ds.push('traidat'); if (dong[0]) dong[0] += ' | nhin traidat'; }
  return [`TÊN: ${ten || cau[0]?.slice(0, 70) || 'Phim khoa học'}`, `NỀN: ${nen}`, ...ds.map((k, i) => `VẬT ${k} | ${k} | ${i === 0 ? '0,0' : `${(i % 2 ? 1 : -1) * Math.ceil(i / 2) * 2.4},0`} | ${tenMon(k)}`), ...dong].join('\n');
}
