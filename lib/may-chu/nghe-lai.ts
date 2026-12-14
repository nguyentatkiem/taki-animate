// Nghe lại tiếng đã lồng bằng nhận dạng giọng (Whisper chạy trên máy qua mlx_whisper) rồi so với lời kịch bản.
// Mục đích: bắt câu động cơ giọng đọc sai, nuốt chữ, đọc lặp, trước khi xuất phim.
import { existsSync } from 'node:fs';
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
export interface KetNghe { k: string; goc: string; nghe: string; khop: number }

// Gọi thư viện mlx_whisper trong một tiến trình Python, nhận danh sách tệp qua stdin, trả JSON.
// Không dùng lệnh mlx_whisper nhiều tệp: bản cài trên máy ghi đè mọi kết quả vào tên tệp đầu tiên.
const KICH_BAN = `import sys, json, mlx_whisper
v = json.loads(sys.stdin.read())
ra = {}
for t in v["tep"]:
    try: ra[t] = mlx_whisper.transcribe(t, path_or_hf_repo=v["model"], language=v["ngon"], condition_on_previous_text=False, verbose=None)["text"].strip()
    except Exception as e: ra[t] = ""
print(json.dumps(ra, ensure_ascii=False))`;
const pythonCua = (wh: string) => [path.join(path.dirname(wh), 'python3'), path.join(path.dirname(wh), 'python')].find(f => existsSync(f)) ?? 'python3';

/** Nghe lại một loạt câu (khóa tệp tiếng + lời gốc). Một tiến trình cho cả loạt để chỉ nạp model một lần. */
export async function ngheLai(cau: { k: string; goc: string }[], ngon = 'vi'): Promise<KetNghe[]> {
  const wh = timWhisper(); if (!wh) throw new Error('Máy chưa có mlx_whisper (cài bằng: pip install mlx-whisper)');
  if (!cau.length) return [];
  const tep = cau.map(c => path.join(THU_MUC_TIENG, c.k + '.wav'));
  const r = await chay('env', ['HF_HUB_OFFLINE=1', pythonCua(wh), '-c', KICH_BAN], Buffer.from(JSON.stringify({ tep, model: MODEL(), ngon })));
  const ra = JSON.parse(r.ra.toString().trim().split('\n').pop() ?? '{}') as Record<string, string>;
  return cau.map((c, i) => { const nghe = ra[tep[i]] ?? ''; return { k: c.k, goc: c.goc, nghe, khop: doKhop(c.goc, nghe) }; });
}
