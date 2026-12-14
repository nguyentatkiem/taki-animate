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
