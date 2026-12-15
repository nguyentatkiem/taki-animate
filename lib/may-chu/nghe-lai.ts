// Nghe lại tiếng đã lồng bằng nhận dạng giọng (Whisper chạy trên máy qua mlx_whisper) rồi so với lời kịch bản.
// Mục đích: bắt câu động cơ giọng đọc sai, nuốt chữ, đọc lặp, trước khi xuất phim.
import { existsSync, promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chay, THU_MUC_TIENG } from './giong';

const NOI_CAI = ['/Library/Frameworks/Python.framework/Versions/3.14/bin/mlx_whisper', '/opt/homebrew/bin/mlx_whisper', path.join(os.homedir(), '.local', 'bin', 'mlx_whisper')];
export const timWhisper = (): string | undefined => [process.env.TAKI_WHISPER, ...NOI_CAI].find((f): f is string => !!f && existsSync(f));
const MODEL = () => process.env.TAKI_WHISPER_MODEL || 'mlx-community/whisper-large-v3-turbo';

const SO = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
/** Đọc số nguyên kiểu miền Bắc (đủ dùng để so lời, không cần đúng mọi luật đọc số). */
export function docSo(n: number): string {
  if (n < 10) return SO[n];
  if (n < 100) { const c = Math.floor(n / 10), d = n % 10; return `${c === 1 ? 'mười' : SO[c] + ' mươi'}${d === 0 ? '' : d === 5 ? ' lăm' : d === 1 && c > 1 ? ' mốt' : d === 4 && c > 1 ? ' tư' : ' ' + SO[d]}`; }
  if (n < 1000) { const t = Math.floor(n / 100), r = n % 100; return `${SO[t]} trăm${r === 0 ? '' : r < 10 ? ' linh ' + SO[r] : ' ' + docSo(r)}`; }
  if (n < 1_000_000) { const g = Math.floor(n / 1000), r = n % 1000; return `${docSo(g)} nghìn${r === 0 ? '' : r < 100 ? ' không trăm ' + (r < 10 ? 'linh ' + SO[r] : docSo(r)) : ' ' + docSo(r)}`; }
  const tr = Math.floor(n / 1_000_000), r = n % 1_000_000; return `${docSo(tr)} triệu${r ? ' ' + docSo(r) : ''}`;
}
/** Chuẩn hoá để so: chữ thường, bỏ dấu câu, số viết thành chữ, "k" thành "nghìn", bỏ dấu sao in đậm. */
export function chuanHoa(s: string): string[] {
  return s.toLowerCase().replace(/\*/g, '').replace(/(\d)[.,](?=\d{3}\b)/g, '$1').replace(/(\d+)\s*k\b/g, '$1 nghìn').replace(/%/g, ' phần trăm')
    .replace(/\d+/g, m => ` ${Number(m) <= 999_999_999 ? docSo(Number(m)) : m} `).replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean);
}
/** Độ khớp 0 đến 1 giữa lời gốc và lời nghe được: 1 trừ tỉ lệ sai từ (khoảng cách sửa trên chuỗi từ chia số từ gốc). */
export function doKhop(goc: string, nghe: string): number {
  const a = chuanHoa(goc), b = chuanHoa(nghe); if (!a.length) return b.length ? 0 : 1;
  let truoc = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) { const nay = [i]; for (let j = 1; j <= b.length; j++) nay[j] = Math.min(truoc[j] + 1, nay[j - 1] + 1, truoc[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); truoc = nay; }
  return Math.max(0, Math.round((1 - truoc[b.length] / a.length) * 100) / 100);
}
export const NGUONG_KHOP = 0.75;
export interface KetNghe { k: string; goc: string; nghe: string; khop: number; tu?: number[] }
export interface TuNghe { w: string; bd: number }

/** Tách câu thành từ đúng như phụ đề tách (bỏ dấu sao, cắt theo khoảng trắng). */
export const tuPhuDe = (cau: string) => cau.replace(/\*/g, ' ').split(/\s+/).filter(Boolean);
/**
 * Mốc bắt đầu (giây, tính từ đầu tệp tiếng) của từng từ trong câu gốc, theo các từ Whisper nghe được.
 * Hai chuỗi được chuẩn hóa thành từng tiếng rồi gióng bằng quy hoạch động; từ gốc không gióng được thì nội suy giữa hai từ kề.
 */
export function canTu(goc: string, nghe: TuNghe[], dai: number): number[] {
  const tu = tuPhuDe(goc); if (!tu.length) return [];
  const a: { t: string; i: number }[] = tu.flatMap((w, i) => chuanHoa(w).map(t => ({ t, i })));
  const b: { t: string; bd: number }[] = nghe.flatMap(x => chuanHoa(x.w).map(t => ({ t, bd: x.bd })));
  const moc: (number | undefined)[] = tu.map(() => undefined);
  if (a.length && b.length) {
    const L = Array.from({ length: a.length + 1 }, () => new Int32Array(b.length + 1));
    for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i][j] = a[i].t === b[j].t ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    for (let i = 0, j = 0; i < a.length && j < b.length;) {
      if (a[i].t === b[j].t) { if (moc[a[i].i] === undefined) moc[a[i].i] = b[j].bd; i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
    }
  }
  // Bỏ mốc đi lùi (gióng nhầm), rồi nội suy từ chưa có mốc giữa hai từ kề có mốc. Từ đầu không có mốc thì là giây 0.
  const het = Math.max(0.05, dai); let cuoi = -1;
  for (let i = 0; i < tu.length; i++) { const m = moc[i]; if (m === undefined) continue; if (m < cuoi || m > het) moc[i] = undefined; else cuoi = m; }
  if (moc[0] === undefined) moc[0] = 0;
  const ra: number[] = [];
  for (let i = 0; i < tu.length; i++) {
    if (moc[i] !== undefined) { ra.push(moc[i]!); continue; }
    let n = i + 1; while (n < tu.length && moc[n] === undefined) n++;
    const p = i - 1, vp = ra[p], vn = n < tu.length ? moc[n]! : het * 0.92;
    ra.push(vp + (vn - vp) / (n - p));
  }
  return ra.map(x => Math.round(x * 100) / 100);
}

// Gọi thư viện mlx_whisper trong một tiến trình Python, nhận danh sách tệp qua stdin, trả JSON (chữ và mốc từng từ).
// Không dùng lệnh mlx_whisper nhiều tệp: bản cài trên máy ghi đè mọi kết quả vào tên tệp đầu tiên.
const KICH_BAN = `import sys, json, mlx_whisper
v = json.loads(sys.stdin.read())
ra = {}
for t in v["tep"]:
    try:
        r = mlx_whisper.transcribe(t, path_or_hf_repo=v["model"], language=v["ngon"], condition_on_previous_text=False, word_timestamps=True, verbose=None)
        ra[t] = {"chu": r["text"].strip(), "tu": [{"w": w["word"].strip(), "bd": round(w["start"], 2)} for s in r["segments"] for w in s.get("words", [])]}
    except Exception as e: ra[t] = {"chu": "", "tu": []}
print(json.dumps(ra, ensure_ascii=False))`;
const pythonCua = (wh: string) => [path.join(path.dirname(wh), 'python3'), path.join(path.dirname(wh), 'python')].find(f => existsSync(f)) ?? 'python3';
const tepNghe = (k: string) => path.join(THU_MUC_TIENG, k + '.nghe.json');

/**
 * Nghe lại một loạt câu (khóa tệp tiếng + lời gốc + độ dài). Một tiến trình cho cả loạt để chỉ nạp model một lần.
 * Kết quả mỗi câu được lưu cạnh tệp tiếng, nên nghe lại lần sau không phải chạy Whisper nữa.
 */
export async function ngheLai(cau: { k: string; goc: string; dai?: number }[], ngon = 'vi'): Promise<KetNghe[]> {
  if (!cau.length) return [];
  const cu = new Map<string, { nghe: string; tu: TuNghe[] }>();
  await Promise.all(cau.map(async c => { try { cu.set(c.k, JSON.parse(await fs.readFile(tepNghe(c.k), 'utf8'))); } catch { /* chưa nghe */ } }));
  const can = [...new Set(cau.filter(c => !cu.has(c.k)).map(c => c.k))];
  if (can.length) {
    const wh = timWhisper(); if (!wh) throw new Error('Máy chưa có mlx_whisper (cài bằng: pip install mlx-whisper)');
    const tep = can.map(k => path.join(THU_MUC_TIENG, k + '.wav'));
    const r = await chay('env', ['HF_HUB_OFFLINE=1', pythonCua(wh), '-c', KICH_BAN], Buffer.from(JSON.stringify({ tep, model: MODEL(), ngon })));
    const ra = JSON.parse(r.ra.toString().trim().split('\n').pop() ?? '{}') as Record<string, { chu: string; tu: TuNghe[] }>;
    await Promise.all(can.map(async (k, i) => { const x = ra[tep[i]] ?? { chu: '', tu: [] }, v = { nghe: x.chu, tu: x.tu }; cu.set(k, v); if (x.chu) await fs.writeFile(tepNghe(k), JSON.stringify(v)).catch(() => {}); }));
  }
  return cau.map(c => { const x = cu.get(c.k) ?? { nghe: '', tu: [] }; return { k: c.k, goc: c.goc, nghe: x.nghe, khop: doKhop(c.goc, x.nghe), ...(c.dai && x.tu.length ? { tu: canTu(c.goc, x.tu, c.dai) } : {}) }; });
}
/** Nghe nguyên một tệp tiếng (ví dụ tiếng tách từ video mẫu), trả lời nghe được và mốc từng từ. */
export async function ngheTep(tep: string, ngon = 'vi'): Promise<{ chu: string; tu: TuNghe[] }> {
  const wh = timWhisper(); if (!wh) throw new Error('Máy chưa có mlx_whisper (cài bằng: pip install mlx-whisper)');
  const r = await chay('env', ['HF_HUB_OFFLINE=1', pythonCua(wh), '-c', KICH_BAN], Buffer.from(JSON.stringify({ tep: [tep], model: MODEL(), ngon })));
  const ra = JSON.parse(r.ra.toString().trim().split('\n').pop() ?? '{}') as Record<string, { chu: string; tu: TuNghe[] }>;
  return ra[tep] ?? { chu: '', tu: [] };
}
