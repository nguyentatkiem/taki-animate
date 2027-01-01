// Tra cứu nguồn cho trạm 2: tìm qua SearXNG chạy trên máy (chỉ dùng máy tìm Google, máy tìm khác hay trả kết quả lạc đề),
// rồi tải văn bản của các trang đứng đầu. Ưu tiên bách khoa, báo, trang nhà nước và trường học.
import type { Nguon } from '../day-chuyen';

const SEARX = process.env.TAKI_SEARXNG_URL || 'http://127.0.0.1:8890';
const TRANG_TOT = [/wikipedia\.org$/, /\.gov\.vn$/, /\.edu\.vn$/, /britannica\.com$/, /vnexpress\.net$/, /tuoitre\.vn$/, /thanhnien\.vn$/, /nhandan\.vn$/, /baochinhphu\.vn$/, /qdnd\.vn$/, /dantri\.com\.vn$/, /vietnamnet\.vn$/];
const BO_QUA = [/youtube\.com$/, /facebook\.com$/, /tiktok\.com$/, /pinterest\./, /instagram\.com$/, /shopee\./, /lazada\./];
interface KetQuaTim { title: string; url: string; content?: string }

export async function tim(q: string, so = 8): Promise<KetQuaTim[]> {
  const u = `${SEARX}/search?q=${encodeURIComponent(q)}&format=json&language=vi&engines=${encodeURIComponent('google cse')}`;
  const r = await fetch(u, { signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(`Máy tìm trả lỗi ${r.status}`);
  return ((await r.json()).results ?? []).slice(0, so) as KetQuaTim[];
}
/** Bỏ thẻ HTML, giữ chữ. Với Wikipedia thì chỉ lấy phần thân bài. */
export function chuTuHtml(html: string): string {
  let h = html; const than = h.indexOf('id="mw-content-text"'); if (than > 0) h = h.slice(than);
  return h.replace(/<(script|style|noscript|svg|nav|footer|header|form)[\s\S]*?<\/\1>/gi, ' ').replace(/<sup[^>]*class="reference"[\s\S]*?<\/sup>/gi, '').replace(/<br\s*\/?>|<\/p>|<\/li>|<\/h\d>/gi, '\n')
    .replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\[\d+\]/g, '').replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
}
async function taiChu(url: string, toiDa: number): Promise<string> {
  const r = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'Mozilla/5.0 (Macintosh) TAKI-Animate/0.1', 'accept-language': 'vi,en;q=0.5' } });
  if (!r.ok || !(r.headers.get('content-type') ?? '').includes('html')) return '';
  return chuTuHtml(await r.text()).slice(0, toiDa);
}
/** Gom tối đa soTrang trang nguồn cho đề tài. Trang tải không được thì dùng đoạn tóm tắt của máy tìm. */
export async function traCuu(cauTim: string[], soTrang = 5, toiDa = 6000): Promise<{ nguon: Nguon[]; ghi: string[] }> {
  const ghi: string[] = [], gom = new Map<string, KetQuaTim>();
  for (const q of cauTim) { try { for (const k of await tim(q)) if (!gom.has(k.url)) gom.set(k.url, k); ghi.push(`Tìm "${q}"`); } catch (e) { ghi.push(`Tìm "${q}" lỗi: ${(e as Error).message}`); } }
  const mien = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
  const ds = [...gom.values()].filter(k => mien(k.url) && !BO_QUA.some(r => r.test(mien(k.url))))
    .sort((a, b) => Number(TRANG_TOT.some(r => r.test(mien(b.url)))) - Number(TRANG_TOT.some(r => r.test(mien(a.url)))));
  const nguon: Nguon[] = [], daLay = new Set<string>();
  for (const k of ds) {
    if (nguon.length >= soTrang) break; const m = mien(k.url); if (daLay.has(m) && !/wikipedia/.test(m)) continue;
    let doan = ''; try { doan = await taiChu(k.url, toiDa); } catch { /* trang chặn tải thì dùng đoạn tóm tắt */ }
    if (doan.length < 300) doan = [k.title, k.content ?? ''].join('. ');
    if (doan.length < 80) continue;
    daLay.add(m); nguon.push({ so: nguon.length + 1, ten: k.title.slice(0, 140), url: k.url, mien: m, doan });
  }
  ghi.push(`Lấy được ${nguon.length} trang nguồn: ${nguon.map(n => n.mien).join(', ')}`);
  return { nguon, ghi };
}

// ---------- Nguồn bách khoa, dùng cho soát kiến thức ----------
const tuKhoa = (s: string) => [...new Set(s.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(x => x.length > 1))];
/** Chọn những đoạn văn nhắc tới nhiều từ khóa nhất, thay vì lấy đầu trang. */
export function doanHop(chu: string, khoa: string, toiDa = 900): string {
  const k = tuKhoa(khoa), ds = chu.split(/\n+/).map(x => x.trim()).filter(x => x.length > 60).map((x, i) => { const t = x.toLowerCase(); return { i, x: x.slice(0, 700), d: k.filter(w => t.includes(w)).length }; }).sort((a, b) => b.d - a.d || a.i - b.i), lay: typeof ds = []; let n = 0;
  for (const x of ds) { if (!x.d || n >= toiDa) break; lay.push(x); n += x.x.length; } return lay.sort((a, b) => a.i - b.i).map(x => x.x).join('\n').slice(0, toiDa * 1.3);
}
/** Gọi bách khoa lần lượt từng lượt; bị báo gọi dồn thì chờ rồi thử lại. */
let hangBK: Promise<unknown> = Promise.resolve();
function goiBK(u: string): Promise<Response> { const r = hangBK.then(async () => { let x!: Response; for (let i = 0; i < 4; i++) { x = await fetch(u, { signal: AbortSignal.timeout(15000), headers: { 'user-agent': 'fact-check-client/1.0' } }); if (x.status !== 429 && x.status !== 503) break; await new Promise(k => setTimeout(k, Math.min(15000, (Number(x.headers.get('retry-after')) || 2 * (i + 1)) * 1000))); } return x; }); hangBK = r.then(() => new Promise(k => setTimeout(k, 150)), () => {}); return r; }
/** Tìm trên Wikipedia tiếng Việt và tiếng Anh qua cổng dữ liệu mở của họ. Chỉ gửi đi từ khóa kiến thức. */
export async function traBachKhoa(vi: string, en: string): Promise<{ ten: string; url: string; doan: string }[]> {
  const lay = async (ng: string, q: string, so: number) => { if (!q.trim()) return []; const u = `https://${ng}.wikipedia.org/w/api.php?action=query&format=json&generator=search&gsrlimit=${so}&gsrsearch=${encodeURIComponent(q.slice(0, 120))}&prop=extracts%7Cinfo&inprop=url&explaintext=1&exlimit=1`; const r = await goiBK(u); if (!r.ok) return [];
    const p = Object.values(((await r.json()).query?.pages ?? {}) as Record<string, { title: string; fullurl: string; index: number; extract?: string }>).sort((a, b) => a.index - b.index);
    return (await Promise.all(p.map(async x => { let t = x.extract ?? ''; if (!t) { const e = await goiBK(`https://${ng}.wikipedia.org/w/api.php?action=query&format=json&prop=extracts&explaintext=1&titles=${encodeURIComponent(x.title)}`); if (e.ok) t = (Object.values((await e.json()).query?.pages ?? {}) as { extract?: string }[])[0]?.extract ?? ''; } return { ten: `${x.title}, Wikipedia ${ng === 'vi' ? 'tiếng Việt' : 'tiếng Anh'}`, url: x.fullurl, doan: doanHop(t, q) }; }))).filter(x => x.doan.length > 60); };
  const [a, b] = await Promise.all([lay('en', en, 2).catch(() => []), lay('vi', vi, 1).catch(() => [])]); return [...a, ...b];
}
