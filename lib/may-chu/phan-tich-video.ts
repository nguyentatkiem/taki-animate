// Tầng 1–3 (phần thuật toán không tốn token AI):
// - Tải video YouTube bằng yt-dlp (kèm metadata, chapters, phụ đề)
// - Cắt cảnh thông minh (không giới hạn 5 phút / 36 cảnh), chụp 3 keyframe mỗi cảnh, phát hiện chuyển động & fade đen
// - Tách audio, chạy mlx_whisper lấy lời thoại + word timestamps + đo tốc độ nói + đo cao độ F0 & xung âm SFX bằng Python stdlib
// - Trích bảng màu pixel thực tế bằng K-Means từ các khung hình đại diện
import { spawn } from 'node:child_process';
import { existsSync, promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { CanhGoc, NguonGiaiMa } from '../giai-ma-sau';
import { chay } from './giong';
import { ngheTep, timWhisper, type TuNghe } from './nghe-lai';

const NOI_YTDLP = [
  process.env.TAKI_YTDLP,
  path.join(os.homedir(), '.local', 'bin', 'yt-dlp'),
  '/opt/homebrew/bin/yt-dlp',
  '/usr/local/bin/yt-dlp',
];
export const timYtDlp = (): string | undefined => NOI_YTDLP.find((f): f is string => !!f && existsSync(f));

const NOI_PYTHON = [
  '/Library/Frameworks/Python.framework/Versions/3.14/bin/python3',
  '/opt/homebrew/bin/python3',
  '/usr/bin/python3',
];
const timPython = () => NOI_PYTHON.find(f => existsSync(f)) ?? 'python3';

const NOI_NODE = [
  process.execPath,
  path.join(os.homedir(), '.local', 'bin', 'node'),
  '/opt/homebrew/bin/node',
];
const timNode = () => NOI_NODE.find(f => f && existsSync(f)) ?? 'node';

/** Kiểm tra và trích ID video YouTube từ URL. */
export function tachIdYouTube(url: string): string | null {
  const s = url.trim();
  const m = s.match(/(?:youtube\.com\/(?:watch\?.*?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

const chuanNgon = (lang?: string): NguonGiaiMa['ngon'] => {
  const l = (lang ?? 'vi').toLowerCase().slice(0, 2);
  return (['vi', 'en', 'ja', 'es', 'fr', 'ko', 'zh'] as const).includes(l as never) ? (l as NguonGiaiMa['ngon']) : 'vi';
};

/** Tải video YouTube (<=720p MP4) và đọc metadata (tiêu đề, kênh, thời lượng, chapters). */
export async function taiYouTube(
  url: string,
  thuMuc: string,
  tienDo: (s: string) => void = () => {}
): Promise<{ tepVideo: string; nguon: NguonGiaiMa }> {
  const id = tachIdYouTube(url);
  if (!id) throw new Error('Đường dẫn YouTube không hợp lệ (cần dạng youtube.com/watch?v=... hoặc shorts/...)');
  const ytdlp = timYtDlp();
  if (!ytdlp) throw new Error('Máy chưa cài yt-dlp (cài bằng: pip install yt-dlp hoặc brew install yt-dlp)');

  const cleanUrl = `https://www.youtube.com/watch?v=${id}`;
  const jsArg = ['--js-runtimes', `node:${timNode()}`];

  tienDo('Đang đọc thông tin video YouTube...');
  const metaRes = await chay(ytdlp, [...jsArg, '--dump-json', '--no-playlist', cleanUrl]);
  const meta = JSON.parse(metaRes.ra.toString('utf8')) as {
    title?: string; channel?: string; uploader?: string; duration?: number;
    width?: number; height?: number; fps?: number; language?: string;
    chapters?: { start_time: number; end_time: number; title: string }[] | null;
  };

  const tepVideo = path.join(thuMuc, 'nguon.mp4');
  tienDo(`Đang tải video "${(meta.title ?? id).slice(0, 50)}" (<=720p)...`);
  await chay(ytdlp, [
    ...jsArg,
    '--no-playlist',
    '-f', 'bestvideo[height<=720][ext=mp4]+bestaudio[ext=m4a]/best[height<=720][ext=mp4]/best[height<=720]/best',
    '--merge-output-format', 'mp4',
    '-o', tepVideo,
    cleanUrl,
  ]);
  if (!existsSync(tepVideo)) throw new Error('Không tải được tệp video từ YouTube');

  const tt = await docThongTinVideo(tepVideo);
  const nguon: NguonGiaiMa = {
    loai: 'youtube',
    url: cleanUrl,
    id,
    ten: (meta.title ?? id).slice(0, 140),
    tacGia: (meta.channel || meta.uploader || '').slice(0, 80) || undefined,
    dai: tt.dai || Number(meta.duration) || 0,
    rong: tt.rong || Number(meta.width) || 1280,
    cao: tt.cao || Number(meta.height) || 720,
    fps: tt.fps || Number(meta.fps) || 24,
    ngon: chuanNgon(meta.language),
    ...(meta.chapters?.length
      ? { chapters: meta.chapters.map(c => ({ bd: c.start_time, kt: c.end_time, ten: c.title.slice(0, 60) })) }
      : {}),
  };
  return { tepVideo, nguon };
}

/** Đọc kích thước, thời lượng, fps bằng ffprobe. */
export async function docThongTinVideo(tepVideo: string): Promise<{ dai: number; rong: number; cao: number; fps: number }> {
  const { ra } = await chay('ffprobe', [
    '-v', 'error',
    '-show_entries', 'format=duration:stream=width,height,r_frame_rate,codec_type',
    '-of', 'json',
    tepVideo,
  ]);
  const tt = JSON.parse(ra.toString('utf8')) as {
    format?: { duration?: string };
    streams?: { codec_type: string; width?: number; height?: number; r_frame_rate?: string }[];
  };
  const v = tt.streams?.find(s => s.codec_type === 'video');
  const dai = Number(tt.format?.duration) || 0;
  let fps = 24;
  if (v?.r_frame_rate && v.r_frame_rate.includes('/')) {
    const [a, b] = v.r_frame_rate.split('/').map(Number);
    if (a > 0 && b > 0) fps = Math.round((a / b) * 10) / 10;
  }
  return { dai, rong: v?.width ?? 1280, cao: v?.height ?? 720, fps };
}

/** Tìm mốc cắt cảnh trên toàn bộ video (không giới hạn 5 phút), trả về mốc giây. */
export function diemCatDayDu(tep: string, nguong = 0.25, toiDaGiay = 1800): Promise<number[]> {
  return new Promise((xong, hong) => {
    const p = spawn('ffmpeg', [
      '-hide_banner', '-t', String(toiDaGiay), '-i', tep,
      '-vf', `select='gt(scene,${nguong})',showinfo`,
      '-an', '-f', 'null', '-',
    ]);
    const moc: number[] = [];
    let du = '';
    p.stderr.on('data', d => {
      du += d;
      const dong = du.split('\n');
      du = dong.pop() ?? '';
      for (const l of dong) {
        const m = /pts_time:([\d.]+)/.exec(l);
        if (m) moc.push(Number(m[1]));
      }
    });
    p.on('error', e => hong(new Error('Không chạy được ffmpeg: ' + e.message)));
    p.on('close', ma => (ma === 0 ? xong(moc.filter(Number.isFinite)) : hong(new Error('ffmpeg không đọc được video này'))));
  });
}

/** Chia đoạn thông minh: hỗ trợ tới 140 cảnh, gộp đoạn quá ngắn (<0.9s), tách đoạn quá dài (>12s). */
export function chiaDoanSau(cat: number[], dai: number, toiDaCanh = 140): [number, number][] {
  const moc = [0, ...cat.filter(t => t > 0.35 && t < dai - 0.35).sort((a, b) => a - b), dai];
  const d: [number, number][] = [];
  for (let i = 0; i < moc.length - 1; i++) {
    const a = moc[i], b = moc[i + 1];
    if (d.length && b - a < 0.9) d[d.length - 1][1] = b;
    else d.push([a, b]);
  }
  // Tách các cảnh tĩnh quá dài (>12 giây) thành các nhịp ~6 giây để nhịp dựng không bị đơ
  const tach: [number, number][] = [];
  for (const [a, b] of d) {
    const len = b - a;
    if (len > 12) {
      const k = Math.ceil(len / 6.5);
      for (let j = 0; j < k; j++) tach.push([a + (len * j) / k, a + (len * (j + 1)) / k]);
    } else {
      tach.push([a, b]);
    }
  }
  // Nếu vượt trần tối đa thì gộp các đoạn ngắn nhất kề nhau
  while (tach.length > toiDaCanh) {
    let k = 0;
    for (let i = 1; i < tach.length; i++) if (tach[i][1] - tach[i][0] < tach[k][1] - tach[k][0]) k = i;
    const j = k === 0 ? 1 : k - 1;
    const lo = Math.min(j, k);
    tach.splice(lo, 2, [tach[lo][0], tach[lo + 1][1]]);
  }
  return tach.map(([a, b]) => [Math.round(a * 100) / 100, Math.round(b * 100) / 100]);
}

/** Tự động hạ ngưỡng nếu hoạt hình giữ nền ít đổi, đảm bảo bắt đủ điểm cắt cảnh (tối đa 60 cảnh/tập để dựng nhanh & mượt). */
export async function catCanhThongMinh(tepVideo: string, dai: number): Promise<[number, number][]> {
  const tran = 60;
  let doan = chiaDoanSau(await diemCatDayDu(tepVideo, 0.28), dai, tran);
  for (const n of [0.16, 0.09, 0.05]) {
    if (dai / Math.max(1, doan.length) <= 6 || doan.length >= tran) break;
    const thu = chiaDoanSau(await diemCatDayDu(tepVideo, n), dai, tran);
    if (thu.length > doan.length) doan = thu;
  }
  return doan;
}

export interface KhungCanh {
  i: number;
  bd: number;
  kt: number;
  f1: string; // 15%
  f2: string; // 50% (lưu lâu dài để đối chiếu side-by-side)
  f3: string; // 85%
  chuyenDong: CanhGoc['chuyenDong'];
  chuyenVao: CanhGoc['chuyenVao'];
}

/** Chụp 3 khung hình mỗi cảnh (15%, 50%, 85%) ở chiều rộng 480px, đồng thời lưu ảnh giữa vào thư mục hồ sơ. */
export async function chupBaKhung(
  tepVideo: string,
  doan: [number, number][],
  thuMucTam: string,
  thuMucLuu: string,
  tienDo: (s: string) => void = () => {}
): Promise<KhungCanh[]> {
  await fs.mkdir(thuMucLuu, { recursive: true });
  const kq: KhungCanh[] = [];
  for (let i = 0; i < doan.length; i++) {
    const [a, b] = doan[i], len = b - a;
    const t1 = a + len * 0.12, t2 = a + len * 0.5, t3 = a + len * 0.88;
    const so = String(i + 1).padStart(3, '0');
    const f1 = path.join(thuMucTam, `c${so}-1.jpg`);
    const f2 = path.join(thuMucLuu, `canh-${so}.jpg`);
    const f3 = path.join(thuMucTam, `c${so}-3.jpg`);
    // Chụp song song 3 mốc trong cảnh
    await Promise.all([
      chay('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-ss', t1.toFixed(2), '-i', tepVideo, '-frames:v', '1', '-vf', 'scale=480:-2', '-q:v', '4', f1]),
      chay('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-ss', t2.toFixed(2), '-i', tepVideo, '-frames:v', '1', '-vf', 'scale=640:-2', '-q:v', '3', f2]),
      chay('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-ss', t3.toFixed(2), '-i', tepVideo, '-frames:v', '1', '-vf', 'scale=480:-2', '-q:v', '4', f3]),
    ]);
    if (i % 6 === 0 || i === doan.length - 1) tienDo(`Đã chụp khung cảnh ${i + 1}/${doan.length}`);
    kq.push({ i, bd: a, kt: b, f1, f2, f3, chuyenDong: 'tinh', chuyenVao: 'cat' });
  }
  // Đo độ chênh pixel đầu–cuối & phát hiện mở đầu tối (fade) bằng một lần gọi Python nhẹ
  try {
    const phanTich = await doChuyenDongKhung(kq);
    phanTich.forEach((x, i) => {
      if (kq[i]) {
        kq[i].chuyenDong = x.chuyenDong;
        kq[i].chuyenVao = x.chuyenVao;
      }
    });
  } catch { /* không chặn quy trình chính */ }
  return kq;
}

/** Đọc raw RGB 32x18 từ 1 ảnh bằng ffmpeg để so sánh nhanh (không cần Pillow/OpenCV). */
async function docRgbNho(tep: string): Promise<Buffer> {
  const { ra } = await chay('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-i', tep, '-vf', 'scale=32:18', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']);
  return ra;
}

async function doChuyenDongKhung(ds: KhungCanh[]): Promise<{ chuyenDong: CanhGoc['chuyenDong']; chuyenVao: CanhGoc['chuyenVao'] }[]> {
  const out: { chuyenDong: CanhGoc['chuyenDong']; chuyenVao: CanhGoc['chuyenVao'] }[] = [];
  for (const k of ds) {
    try {
      const [b1, b3] = await Promise.all([docRgbNho(k.f1), docRgbNho(k.f3)]);
      const n = Math.min(b1.length, b3.length);
      let sum1 = 0, diff = 0, diffCenter = 0, diffEdge = 0;
      const W = 32, H = 18;
      for (let idx = 0; idx < n; idx += 3) {
        const px = (idx / 3) | 0, x = px % W, y = (px / W) | 0;
        const l1 = (b1[idx] + b1[idx + 1] + b1[idx + 2]) / 3;
        const d = (Math.abs(b1[idx] - b3[idx]) + Math.abs(b1[idx + 1] - b3[idx + 1]) + Math.abs(b1[idx + 2] - b3[idx + 2])) / 3;
        sum1 += l1; diff += d;
        if (x >= 8 && x < 24 && y >= 4 && y < 14) diffCenter += d;
        else diffEdge += d;
      }
      const mean1 = sum1 / Math.max(1, n / 3);
      const meanDiff = diff / Math.max(1, n / 3);
      const chuyenVao: CanhGoc['chuyenVao'] = mean1 < 22 ? 'mo_den' : 'cat';
      let chuyenDong: CanhGoc['chuyenDong'] = 'tinh';
      if (meanDiff > 28) chuyenDong = 'manh';
      else if (meanDiff > 12) chuyenDong = diffEdge > diffCenter * 1.15 ? 'zoom_vao' : 'lia';
      out.push({ chuyenDong, chuyenVao });
    } catch {
      out.push({ chuyenDong: 'tinh', chuyenVao: 'cat' });
    }
  }
  return out;
}

export interface KetAmThanh {
  loiDayDu: string;
  tu: TuNghe[];
  tocNoi: number;
  theoCanh: { loi: string; soTieng: number; f0Hz?: number; nangLuongDb?: number; xungAm: number[] }[];
}

// Script Python dùng hoàn toàn thư viện chuẩn (wave, struct, math, json) để đo F0, năng lượng dB và phát hiện xung âm SFX theo từng cảnh.
const PY_AM_HOC = `import sys, json, wave, struct, math
cfg = json.loads(sys.stdin.read())
with wave.open(cfg["wav"], "rb") as w:
    sr = w.getframerate()
    n = w.getnframes()
    raw = w.readframes(n)
samples = struct.unpack("<" + str(n) + "h", raw)

def analyze(a, b):
    i0 = max(0, int(a * sr))
    i1 = min(n, int(b * sr))
    seg = samples[i0:i1]
    if len(seg) < 400:
        return {"f0": None, "db": -60.0, "xung": []}
    # RMS dB
    rms = math.sqrt(sum(s*s for s in seg) / len(seg)) / 32768.0
    db = round(20 * math.log10(max(rms, 1e-5)), 1)
    # Ước lượng F0 bằng zero-crossing / autocorrelation trên khung 40ms có năng lượng cao
    win = int(sr * 0.04)
    hop = int(sr * 0.08)
    f0s = []
    min_lag = int(sr / 340)
    max_lag = int(sr / 75)
    for start in range(0, len(seg) - win, hop):
        fr = seg[start:start+win]
        e = sum(x*x for x in fr) / win
        if e < 250000:
            continue
        best_lag, best_val = 0, 0.0
        for lag in range(min_lag, min(max_lag, win // 2), 2):
            c = 0.0
            for j in range(0, win - lag, 4):
                c += fr[j] * fr[j + lag]
            if c > best_val:
                best_val, best_lag = c, lag
        if best_lag > 0 and best_val > e * (win / 4) * 0.25:
            f0s.append(sr / best_lag)
    f0 = round(sorted(f0s)[len(f0s)//2]) if f0s else None
    # Xung âm đột ngột (gợi ý SFX: pop, whoosh, ding, impact)
    step = int(sr * 0.1)
    en = []
    for s0 in range(0, len(seg) - step, step):
        fr = seg[s0:s0+step]
        en.append(math.sqrt(sum(x*x for x in fr) / step))
    xung = []
    if len(en) >= 3:
        avg = sum(en) / len(en) + 1.0
        for k in range(1, len(en)):
            if en[k] > avg * 2.1 and en[k] > en[k-1] * 1.8 and en[k] > 2800:
                t = round(k * 0.1, 2)
                if not xung or t - xung[-1] >= 0.6:
                    xung.append(t)
    return {"f0": f0, "db": db, "xung": xung[:4]}

out = [analyze(a, b) for a, b in cfg["doan"]]
print(json.dumps(out))
`;

/** Tách audio, chạy mlx_whisper lấy lời + word timestamps, đo tốc độ nói và đặc trưng âm học từng cảnh. */
export async function phanTichAmThanh(
  tepVideo: string,
  doan: [number, number][],
  thuMucTam: string,
  ngon = 'vi',
  tienDo: (s: string) => void = () => {}
): Promise<KetAmThanh> {
  const wav = path.join(thuMucTam, 'audio.wav');
  tienDo('Đang tách âm thanh từ video...');
  try {
    await chay('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', tepVideo, '-vn', '-ac', '1', '-ar', '24000', '-c:a', 'pcm_s16le', wav]);
  } catch {
    return { loiDayDu: '', tu: [], tocNoi: 1.15, theoCanh: doan.map(() => ({ loi: '', soTieng: 0, xungAm: [] })) };
  }

  let loiDayDu = '';
  let tu: TuNghe[] = [];
  if (timWhisper()) {
    tienDo('Đang nghe lời thoại bằng Whisper trên máy...');
    try {
      const kq = await ngheTep(wav, ngon);
      loiDayDu = kq.chu;
      tu = kq.tu;
    } catch { /* bỏ qua nếu whisper lỗi */ }
  }

  tienDo('Đang đo cao độ giọng nói (F0) và xung âm SFX...');
  let amHoc: { f0: number | null; db: number; xung: number[] }[] = doan.map(() => ({ f0: null, db: -40, xung: [] }));
  try {
    const pyRes = await chay(timPython(), ['-c', PY_AM_HOC], Buffer.from(JSON.stringify({ wav, doan })));
    const parsed = JSON.parse(pyRes.ra.toString('utf8').trim().split('\n').pop() ?? '[]');
    if (Array.isArray(parsed) && parsed.length === doan.length) amHoc = parsed;
  } catch { /* fallback mặc định */ }

  // Gán từ Whisper vào đúng từng cảnh
  const theoCanh = doan.map(([a, b], i) => {
    const dsTu = tu.filter(w => w.bd >= a - 0.15 && w.bd < b - 0.05);
    const loi = dsTu.map(w => w.w).join(' ').replace(/\s+/g, ' ').trim();
    const soTieng = loi ? loi.split(/\s+/).filter(Boolean).length : 0;
    return {
      loi,
      soTieng,
      ...(amHoc[i]?.f0 ? { f0Hz: amHoc[i].f0! } : {}),
      nangLuongDb: amHoc[i]?.db,
      xungAm: amHoc[i]?.xung ?? [],
    };
  });

  // Tính tốc độ nói thực tế (chuẩn tiếng Việt khoảng 3.4 tiếng/giây ứng với tocNoi = 1.15)
  const tongTu = theoCanh.reduce((s, c) => s + c.soTieng, 0);
  const tongGiayCoLoi = doan.reduce((s, [a, b], i) => s + (theoCanh[i].soTieng > 0 ? b - a : 0), 0);
  const tiengMoiGiay = tongGiayCoLoi > 2 ? tongTu / tongGiayCoLoi : 3.4;
  const tocNoi = Math.round(Math.max(0.85, Math.min(1.42, (tiengMoiGiay / 3.0) * 1.0)) * 100) / 100;

  return { loiDayDu, tu, tocNoi, theoCanh };
}

// ---- Tầng 3 (thuật toán): Trích bảng màu pixel thực tế bằng K-Means ----
const hex = (r: number, g: number, b: number) =>
  '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase();

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return [h, s, l];
}

export interface BangMauPixel {
  t1: string; t2: string; dat: string; go: string; n1: string; n2: string; sang: string; net: string;
  chu1: string; chu2: string; nhan: string;
  baoHoa: number; doSang: number;
  topMau: string[];
}

/** Lấy mẫu pixel từ 6 khung đại diện, chạy K-Means 10 cụm để đo chính xác bảng màu thật của video. */
export async function trichBangMauPixel(anhPaths: string[]): Promise<BangMauPixel> {
  const chon = anhPaths.length <= 6
    ? anhPaths
    : Array.from({ length: 6 }, (_, i) => anhPaths[Math.floor((i * (anhPaths.length - 1)) / 5)]);

  const pts: [number, number, number][] = [];
  let sumS = 0, sumL = 0;
  for (const f of chon) {
    try {
      const { ra } = await chay('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-i', f, '-vf', 'scale=48:27', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']);
      for (let i = 0; i + 2 < ra.length; i += 3) {
        const r = ra[i], g = ra[i + 1], b = ra[i + 2];
        pts.push([r, g, b]);
        const [, s, l] = rgbToHsl(r, g, b);
        sumS += s; sumL += l;
      }
    } catch { /* bỏ khung lỗi */ }
  }
  if (pts.length < 20) {
    return { t1: '#E8F0F8', t2: '#CBD5E1', dat: '#94A3B8', go: '#B45309', n1: '#F97316', n2: '#2563EB', sang: '#FEF3C7', net: '#1E293B', chu1: '#FFFFFF', chu2: '#0F172A', nhan: '#FACC15', baoHoa: 1, doSang: 1, topMau: [] };
  }

  // K-Means 10 cụm xác định (khởi tạo đều theo chỉ số)
  const K = 10;
  let centers: [number, number, number][] = Array.from({ length: K }, (_, k) => [...pts[Math.floor((k * pts.length) / K)]]);
  const counts = new Int32Array(K);
  for (let it = 0; it < 8; it++) {
    const sums = Array.from({ length: K }, () => [0, 0, 0]);
    counts.fill(0);
    for (const p of pts) {
      let best = 0, bestD = 1e12;
      for (let k = 0; k < K; k++) {
        const dr = p[0] - centers[k][0], dg = p[1] - centers[k][1], db = p[2] - centers[k][2];
        const d = dr * dr + dg * dg + db * db;
        if (d < bestD) { bestD = d; best = k; }
      }
      sums[best][0] += p[0]; sums[best][1] += p[1]; sums[best][2] += p[2];
      counts[best]++;
    }
    centers = centers.map((c, k) => counts[k] > 0 ? [sums[k][0] / counts[k], sums[k][1] / counts[k], sums[k][2] / counts[k]] : c);
  }

  const cum = centers.map((c, k) => {
    const [h, s, l] = rgbToHsl(c[0], c[1], c[2]);
    return { hex: hex(c[0], c[1], c[2]), count: counts[k], h, s, l };
  }).filter(x => x.count > 0).sort((a, b) => b.count - a.count);

  const byL = [...cum].sort((a, b) => a.l - b.l);
  const byS = [...cum].sort((a, b) => b.s - a.s);

  const net = byL[0]?.l < 0.35 ? byL[0].hex : '#1B2433';
  const sang = byL[byL.length - 1]?.l > 0.7 ? byL[byL.length - 1].hex : '#FFF7D6';
  const nen = cum.filter(x => x.l > 0.25 && x.l < 0.92);
  const t1 = nen[0]?.hex ?? cum[0]?.hex ?? '#E8F0F8';
  const t2 = nen[1]?.hex ?? cum[1]?.hex ?? '#CBD5E1';
  const dat = nen[2]?.hex ?? byL[Math.min(2, byL.length - 1)]?.hex ?? '#64748B';
  const n1 = byS[0]?.hex ?? '#F97316';
  const n2 = byS[1]?.hex ?? '#2563EB';
  const go = cum.find(x => x.h > 0.04 && x.h < 0.14 && x.l > 0.2 && x.l < 0.65)?.hex ?? '#A16207';
  const nhan = byS.find(x => x.l > 0.45 && x.l < 0.85)?.hex ?? '#FACC15';

  const avgS = sumS / pts.length, avgL = sumL / pts.length;
  const baoHoa = Math.round(Math.max(0.75, Math.min(1.4, 0.75 + avgS * 1.1)) * 100) / 100;
  const doSang = Math.round(Math.max(0.85, Math.min(1.2, 0.85 + avgL * 0.4)) * 100) / 100;

  return {
    t1, t2, dat, go, n1, n2, sang, net,
    chu1: avgL < 0.45 ? '#FFFFFF' : '#0F172A',
    chu2: avgL < 0.45 ? '#0F172A' : '#FFFFFF',
    nhan,
    baoHoa,
    doSang,
    topMau: cum.slice(0, 8).map(c => c.hex),
  };
}
