// Ảnh thật cho phim: tìm trên Wikimedia Commons, máy tìm của Commons bận thì tìm qua Openverse (gồm Wikimedia và Flickr).
// Chỉ nhận giấy phép CC0, phạm vi công cộng, CC BY, CC BY-SA. Mỗi ảnh lưu kèm tác giả, giấy phép, trang gốc.
import { createHash } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { giayPhepHopLe } from '../anh-that';

export const THU_MUC_ANH = path.join(process.cwd(), 'du-lieu', 'anh');
const UA = 'TAKI-Animate/0.1 (phan mem lam phim giao duc)';
export interface UngVien { tieuDe: string; url: string; trang: string; tacGia: string; giayPhep: string; nguon: 'wikimedia' | 'openverse'; rong?: number; cao?: number }

/** Kho ảnh hay giới hạn số lần tìm (trả trang HTML hay chữ thường thay JSON): báo câu dễ hiểu thay vì lỗi đọc JSON. */
async function docJson(r: Response, ten: string) {
  const t = await r.text();
  if (r.status === 429 || /too many requests|making too many/i.test(t)) throw new Error(`${ten} đang giới hạn số lần tìm, thử lại sau vài phút`);
  try { return JSON.parse(t); } catch { throw new Error(`${ten} trả trang lỗi (mã ${r.status}), thử lại sau`); }
}
const boThe = (s: string) => s.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/\s+/g, ' ').trim();
async function timWikimedia(q: string, so: number): Promise<UngVien[]> {
  const u = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(q + ' filetype:bitmap')}&gsrnamespace=6&gsrlimit=${so * 2}&prop=imageinfo&iiprop=url|extmetadata|size|mime&iiurlwidth=1280&format=json`;
  const d = await docJson(await fetch(u, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(20000) }), 'Wikimedia');
  if (d.error) throw new Error(d.error.code === 'cirrussearch-too-busy-error' ? 'Wikimedia: máy tìm đang bận, thử lại sau' : `Wikimedia: ${d.error.info ?? d.error.code}`);
  type Trang = { title: string; index?: number; imageinfo?: { thumburl?: string; url: string; descriptionurl: string; width: number; height: number; mime: string; extmetadata?: Record<string, { value: string }> }[] };
  return (Object.values(d.query?.pages ?? {}) as Trang[]).sort((a, b) => (a.index ?? 0) - (b.index ?? 0)).flatMap(p => { const ii = p.imageinfo?.[0]; if (!ii || !/jpeg|png/.test(ii.mime)) return [];
    const m = ii.extmetadata ?? {}, gp = boThe(m.LicenseShortName?.value ?? '');
    return [{ tieuDe: p.title.replace(/^File:/, '').replace(/\.\w+$/, ''), url: ii.thumburl ?? ii.url, trang: ii.descriptionurl, tacGia: boThe(m.Artist?.value ?? 'Không rõ').replace(/^(.+?)\s+\1$/, '$1').slice(0, 80) || 'Không rõ', giayPhep: gp, nguon: 'wikimedia' as const, rong: ii.width, cao: ii.height }]; });
}
async function timOpenverse(q: string, so: number): Promise<UngVien[]> {
  const d = await docJson(await fetch(`https://api.openverse.org/v1/images/?q=${encodeURIComponent(q)}&license=cc0,pdm,by,by-sa&page_size=${so * 2}`, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(20000) }), 'Openverse');
  type Kq = { title: string; url: string; foreign_landing_url: string; creator?: string; license: string; license_version?: string; width?: number; height?: number; filetype?: string };
  return ((d.results ?? []) as Kq[]).filter(r => !r.filetype || /jpe?g|png/.test(r.filetype)).map(r => ({ tieuDe: (r.title || 'Ảnh').replace(/^File:/, '').slice(0, 120), url: r.url, trang: r.foreign_landing_url, tacGia: (r.creator || 'Không rõ').slice(0, 80),
    giayPhep: r.license === 'cc0' ? 'CC0' : r.license === 'pdm' ? 'Public domain' : `CC ${r.license.toUpperCase()} ${r.license_version ?? ''}`.trim(), nguon: 'openverse' as const, rong: r.width, cao: r.height }));
}
/** Tìm ảnh, chỉ giữ ảnh giấy phép hợp lệ. Trả kèm ghi chú nguồn nào đã dùng. */
export async function timAnh(q: string, so = 8): Promise<{ ds: UngVien[]; ghi: string[] }> {
  const ghi: string[] = []; let ds: UngVien[] = [];
  // Máy tìm của Wikimedia hay báo bận vài giây: thử lại 2 lần, chờ 4 rồi 10 giây.
  for (const cho of [0, 4000, 10000]) {
    if (cho) await new Promise(r => setTimeout(r, cho));
    try { ds = await timWikimedia(q, so); ghi.push(`Wikimedia: ${ds.length} ảnh`); break; } catch (e) { const m = (e as Error).message; if (!/bận|giới hạn/.test(m) || cho === 10000) { ghi.push(m); break; } }
  }
  if (ds.filter(x => giayPhepHopLe(x.giayPhep)).length < 3) { try { const o = await timOpenverse(q, so); ghi.push(`Openverse: ${o.length} ảnh`); ds = [...ds, ...o]; } catch (e) { ghi.push('Openverse: ' + (e as Error).message); } }
  const loai = ds.filter(x => !giayPhepHopLe(x.giayPhep)); if (loai.length) ghi.push(`Loại ${loai.length} ảnh vì giấy phép không cho dùng lại (${[...new Set(loai.map(x => x.giayPhep || 'không ghi'))].slice(0, 4).join(', ')})`);
  const thay = new Set<string>(); return { ds: ds.filter(x => giayPhepHopLe(x.giayPhep) && !thay.has(x.url) && thay.add(x.url)).slice(0, so), ghi };
}
/** Tải ảnh về du-lieu/anh, tên tệp theo mã băm của đường dẫn nên tải lại không tốn thêm chỗ. */
export async function taiAnh(v: UngVien): Promise<string> {
  if (!giayPhepHopLe(v.giayPhep)) throw new Error(`Giấy phép "${v.giayPhep}" không cho dùng lại`);
  const r = await fetch(v.url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(30000) }); if (!r.ok) throw new Error(`Tải ảnh lỗi ${r.status}`);
  const loai = r.headers.get('content-type') ?? '', duoi = loai.includes('png') ? 'png' : loai.includes('jpeg') || loai.includes('jpg') ? 'jpg' : null; if (!duoi) throw new Error('Tệp tải về không phải ảnh');
  const du = Buffer.from(await r.arrayBuffer()); if (du.length > 12_000_000) throw new Error('Ảnh quá lớn');
  const tep = createHash('sha1').update(v.url).digest('hex').slice(0, 16) + '.' + duoi; await fs.mkdir(THU_MUC_ANH, { recursive: true }); await fs.writeFile(path.join(THU_MUC_ANH, tep), du);
  await fs.writeFile(path.join(THU_MUC_ANH, tep + '.json'), JSON.stringify(v, null, 1)); return tep;
}
