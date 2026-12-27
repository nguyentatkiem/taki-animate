// Động cơ Vẽ Tranh Minh Họa AI Studio (95+):
// Chạy cục bộ 100% miễn phí trên Apple Silicon bằng mflux-generate-z-image-turbo (model mflux-community/z-image-turbo-mflux-q8).
// Khóa nhất quán Art Style + Ngoại hình nhân vật xuyên suốt phim, hỗ trợ Image-to-Image bám khung hình video gốc.
import { createHash } from 'node:crypto';
import { existsSync, promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { TCanh, TDienVien, TPhim } from '../schema';
import { THU_MUC_DH } from './do-hoa-2';
import { chay } from './giong';

const MODEL_MAC_DINH = process.env.TAKI_ZIMAGE_MODEL || 'mflux-community/z-image-turbo-mflux-q8';

const NOI_ZIMAGE = [
  process.env.TAKI_MFLUX_ZIMAGE,
  path.join(os.homedir(), '.local', 'bin', 'mflux-generate-z-image-turbo'),
  '/opt/homebrew/bin/mflux-generate-z-image-turbo',
  '/usr/local/bin/mflux-generate-z-image-turbo',
];

export const timZImage = () => NOI_ZIMAGE.find((f): f is string => !!f && existsSync(f));

export const PHONG_CACH_AI = {
  hoatHinhVN: {
    ten: 'Hoạt hình 2D Studio (Đẹp nhất)',
    prompt: 'High-budget 2D animated film still, clean crisp dark outlines, vibrant warm cel shading, Studio Ghibli meets modern animation film aesthetic, expressive cartoon faces, cinematic warm lighting, rich detailed background, pure visual frame',
  },
  anime: {
    ten: 'Anime Điện ảnh (Ghibli / Shinkai)',
    prompt: 'High-budget 2D anime film still, Makoto Shinkai and Studio Ghibli inspired cinematic lighting, crisp dark lineart, lush detailed background, vibrant colors, expressive anime character, pure visual frame',
  },
  chibi: {
    ten: 'Chibi Hài hước (Sáng rực)',
    prompt: 'Cute 2D animated comedy film still, bold clean dark outlines, bright warm cel shading, lively exaggerated cartoon expression, cozy detailed background, pure visual frame',
  },
  webtoon: {
    ten: 'Minh họa Hiện đại (Sắc nét)',
    prompt: 'Modern 2D digital animation film still, sharp clean ink lines, dramatic cinematic cel shading, atmospheric lighting, richly detailed background, pure visual frame',
  },
  truyenTranh: {
    ten: 'Vẽ tay Màu nước (Ấm áp)',
    prompt: 'Warm hand-drawn 2D animated film still, expressive ink outlines, soft gouache and cel shading, rich storytelling composition, pure visual frame',
  },
} as const;

const NEGATIVE_MAC_DINH = 'text, words, letters, typography, subtitles, captions, speech bubble, thought bubble, dialogue box, comic panel, watermark, logo, signature, Vietnamese text, blurry, deformed hands';

export type MaPhongCachAI = keyof typeof PHONG_CACH_AI;

const MAU_TEN: [number, number, number, string][] = [
  [20, 20, 25, 'black'],
  [240, 240, 245, 'white'],
  [120, 125, 135, 'gray'],
  [215, 55, 55, 'red'],
  [235, 130, 45, 'orange'],
  [240, 205, 60, 'yellow'],
  [55, 165, 85, 'green'],
  [45, 115, 225, 'blue'],
  [35, 55, 115, 'navy blue'],
  [135, 75, 210, 'purple'],
  [230, 115, 165, 'pink'],
  [130, 85, 55, 'brown'],
  [230, 205, 170, 'beige'],
];

function tenMauHex(hex?: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex ?? '');
  if (!m) return 'dark';
  const n = parseInt(m[1], 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  let best = 'colorful', minD = Infinity;
  for (const [rr, gg, bb, ten] of MAU_TEN) {
    const d = (r - rr) ** 2 + (g - gg) ** 2 + (b - bb) ** 2;
    if (d < minD) { minD = d; best = ten; }
  }
  return best;
}

const MAT_EN: Record<string, string> = {
  vui: 'smiling warmly',
  cuoi: 'laughing happily',
  buon: 'looking sad and disappointed',
  gian: 'angry furrowed brows',
  soc: 'shocked wide eyes, surprised open mouth',
  ngai: 'shy embarrassed smile',
  nghi: 'thoughtful curious expression',
  nghiem: 'serious focused expression',
  met: 'tired exhausted expression',
  khoc: 'teary emotional eyes',
};

const GIO_EN: Record<string, string> = {
  ngay: 'bright natural daytime lighting',
  chieu: 'warm golden sunset afternoon lighting',
  toi: 'cozy dramatic evening indoor/night lighting with warm lamps',
  sang: 'fresh soft morning sunlight',
};

/** Chuyển hồ sơ diễn viên thành mô tả tiếng Anh ngắn gọn, nhất quán giữa mọi cảnh. */
export function moTaNhanVatAI(d: TDienVien): string {
  const nu = d.giong === 'nu' || d.kieu === 'dai' || d.kieu === 'buoc' || d.kieu === 'bob';
  const tuoi = Number(d.rau) > 0 ? 'adult man with light beard' : nu ? 'young Vietnamese woman' : 'young Vietnamese man';
  const toc = d.kieu === 'dai' ? 'long dark hair' : d.kieu === 'buoc' ? 'ponytail hair' : d.kieu === 'bob' ? 'bob haircut' : d.kieu === 'xoan' ? 'wavy messy hair' : 'short neat black hair';
  const ao = `${tenMauHex(d.ao)} ${d.phuc === 'vest' ? 'suit jacket' : d.phuc === 'khoac' ? 'hoodie jacket' : d.phuc === 'aoDai' ? 'traditional outfit' : 'casual shirt'}`;
  const pk = d.pk === 'kinh' ? ', wearing glasses' : d.pk === 'mu' ? ', wearing a cap' : '';
  return `${tuoi} with ${toc}, wearing ${ao}${pk}`;
}

const BOI_CANH_EN: Record<string, string> = {
  shop: 'cozy toy and collectibles retail shop with wooden display shelves',
  vanphong: 'modern bright office interior with desks and windows',
  nha: 'warm cozy living room interior',
  pho: 'vibrant city street sidewalk with shops and trees',
  truong: 'sunny school classroom with desks and chalkboard',
  quan: 'cozy coffee shop interior with warm pendant lights',
  congvien: 'sunny green city park with trees and benches',
  sankhau: 'dramatic spotlight stage',
  bien: 'bright sunny beach coastline',
  nhabep: 'warm home kitchen interior',
  phongngu: 'cozy bedroom interior with soft lamp light',
  benhvien: 'clean modern clinic corridor',
  toaan: 'formal wooden courtroom interior',
  rung: 'lush sunlit green forest',
};

/** Tạo prompt chuẩn Studio 95+ cho 1 cảnh cụ thể (thuần tiếng Anh thị giác — tuyệt đối không đưa chữ thoại vào prompt). */
export function taoPromptCanhAI(
  p: TPhim,
  c: TCanh,
  phongCach: MaPhongCachAI = 'hoatHinhVN'
): string {
  const style = PHONG_CACH_AI[phongCach]?.prompt ?? PHONG_CACH_AI.hoatHinhVN.prompt;
  const bcKey = c.bc.toLowerCase();
  const nenEn = BOI_CANH_EN[bcKey]
    ?? (bcKey.includes('cua-hang') || bcKey.includes('shop') || bcKey.includes('tiem') ? 'cozy diecast toy and collectibles shop with wooden shelves and miniature cars'
      : bcKey.includes('cuoi') ? 'festive wedding banquet hall with floral arch'
      : bcKey.includes('pho') || bcKey.includes('duong') ? 'lively Asian city street with warm storefronts'
      : bcKey.includes('phong') || bcKey.includes('nha') ? 'cozy detailed indoor room interior'
      : 'detailed animated indoor scene');
  const gio = GIO_EN[c.gio ?? 'ngay'] ?? GIO_EN.ngay;

  const nvMoTa = c.nv.slice(0, 2).map(n => {
    const dv = p.dienVien.find(v => v.id === n.id) ?? p.dienVien[0];
    const mat = MAT_EN[n.mat ?? 'vui'] ?? 'expressive face';
    const viTri = n.x < 0.4 ? 'on the left' : n.x > 0.6 ? 'on the right' : 'in the center';
    return `${moTaNhanVatAI(dv)} ${viTri}, ${mat}`;
  }).join(' and ');

  const coCanh = c.co === 'can' ? 'medium close-up cinematic shot' : c.co === 'toan' ? 'wide establishing cinematic shot' : 'cinematic medium shot';

  const parts = [
    style,
    `${coCanh} inside ${nenEn}`,
    nvMoTa ? `featuring ${nvMoTa}` : 'richly detailed animated environment with props on shelves',
    `${gio}, clean uncluttered framing, depth of field background`,
  ].filter(Boolean);

  return parts.join(', ');
}

function kichThuocSinh(kho: TPhim['kho']): { w: number; h: number; outW: number; outH: number } {
  if (kho === '9:16') return { w: 512, h: 896, outW: 720, outH: 1280 };
  if (kho === '1:1') return { w: 640, h: 640, outW: 1080, outH: 1080 };
  return { w: 896, h: 512, outW: 1280, outH: 720 };
}

export interface KetQuaVeCanhAI {
  idx: number;
  tep: string;
  prompt: string;
  giay: number;
}

/** Sinh 1 bức tranh minh họa AI HD cho cảnh idx của phim, lưu JPG 1280x720 vào du-lieu/do-hoa/. */
export async function veMotCanhAI(
  p: TPhim,
  idx: number,
  opt: {
    phongCach?: MaPhongCachAI;
    steps?: number;
    anhGoc?: string;
    doBamGoc?: number;
    maPhim?: string;
  } = {}
): Promise<KetQuaVeCanhAI> {
  const bin = timZImage();
  if (!bin) throw new Error('Không tìm thấy mflux-generate-z-image-turbo trên máy.');
  const c = p.canh[idx];
  if (!c) throw new Error(`Không có cảnh số ${idx + 1}`);

  await fs.mkdir(THU_MUC_DH, { recursive: true });
  const ma = (opt.maPhim || createHash('sha1').update(p.ten).digest('hex').slice(0, 8))
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 18);
  const tep = `ai-${ma}-c${idx}.jpg`;
  const duongRa = path.join(THU_MUC_DH, tep);
  const tamPng = path.join(os.tmpdir(), `taki-ai-${ma}-c${idx}-${Date.now()}.png`);

  const { w, h, outW, outH } = kichThuocSinh(p.kho);
  const prompt = taoPromptCanhAI(p, c, opt.phongCach ?? 'hoatHinhVN');
  const seedBase = parseInt(createHash('sha1').update(p.ten).digest('hex').slice(0, 6), 16) % 900000;
  const seed = seedBase + idx * 17 + 1;
  const steps = Math.max(4, Math.min(12, opt.steps ?? 6));

  const args = [
    '--model', MODEL_MAC_DINH,
    '--width', String(w),
    '--height', String(h),
    '--steps', String(steps),
    '--seed', String(seed),
    '--prompt', prompt,
    '--negative-prompt', NEGATIVE_MAC_DINH,
    '--output', tamPng,
  ];
  if (opt.anhGoc && existsSync(opt.anhGoc)) {
    args.push('--image-path', opt.anhGoc, '--image-strength', String(opt.doBamGoc ?? 0.72));
  }

  const t0 = Date.now();
  try {
    await chay(bin, args);
    if (!existsSync(tamPng)) throw new Error('Z-Image Turbo không xuất ra tệp ảnh');
    await chay('ffmpeg', [
      '-hide_banner', '-loglevel', 'error', '-y',
      '-i', tamPng,
      '-vf', `scale=${outW}:${outH}:flags=lanczos`,
      '-q:v', '2',
      duongRa,
    ]);
  } finally {
    await fs.rm(tamPng, { force: true }).catch(() => {});
  }

  return {
    idx,
    tep,
    prompt,
    giay: Math.round((Date.now() - t0) / 100) / 10,
  };
}

export interface TienDoVeAI {
  xong: number;
  tong: number;
  idx: number;
  tep?: string;
  giay?: number;
  thongBao: string;
}

/** Sinh tranh AI HD cho danh sách cảnh (hoặc toàn bộ phim), phát sự kiện tiến độ theo từng cảnh. */
export async function veTranhAIChoPhim(
  p: TPhim,
  opt: {
    chiSo?: number[];
    phongCach?: MaPhongCachAI;
    steps?: number;
    thuMucGoc?: string;
    bamGoc?: boolean;
    maPhim?: string;
    tienDo?: (ev: TienDoVeAI) => void;
  } = {}
): Promise<KetQuaVeCanhAI[]> {
  const ds = opt.chiSo?.length
    ? opt.chiSo.filter(i => i >= 0 && i < p.canh.length)
    : p.canh.map((_, i) => i);

  const ketQua: KetQuaVeCanhAI[] = [];
  for (let k = 0; k < ds.length; k++) {
    const idx = ds[k];
    opt.tienDo?.({
      xong: k,
      tong: ds.length,
      idx,
      thongBao: `Đang vẽ tranh AI HD cảnh ${idx + 1}/${p.canh.length} (${k + 1}/${ds.length})...`,
    });

    let anhGoc: string | undefined;
    if (opt.bamGoc && opt.thuMucGoc) {
      const f = path.join(opt.thuMucGoc, `canh-${String(idx + 1).padStart(3, '0')}.jpg`);
      if (existsSync(f)) anhGoc = f;
    }

    const r = await veMotCanhAI(p, idx, {
      phongCach: opt.phongCach,
      steps: opt.steps,
      anhGoc,
      maPhim: opt.maPhim,
    });
    ketQua.push(r);
    opt.tienDo?.({
      xong: k + 1,
      tong: ds.length,
      idx,
      tep: r.tep,
      giay: r.giay,
      thongBao: `Xong cảnh ${idx + 1} (${r.giay}s)`,
    });
  }
  return ketQua;
}
