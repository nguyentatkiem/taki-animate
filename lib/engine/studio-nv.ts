// TAKI Graphics Engine 2.0 — Studio Character Renderer:
// 1) Nhân vật Vector chuẩn Họa sĩ từ @dicebear/core + @dicebear/collection (Open Peeps, Lorelei, Notionists, Micah, Adventurer)
// 2) Nhân vật Cutout HD (ảnh PNG tách nền từ rembg) gắn lên khung xương xuong.ts
// 3) Khẩu hình miệng 6–9 hình chuẩn Preston Blair / Rhubarb Lip Sync (A, B, C, D, E, F, G, H, X)
import { createAvatar } from '@dicebear/core';
import { adventurer, lorelei, micah, notionists, openPeeps } from '@dicebear/collection';
import type { TDienVien, TCanh } from '../schema';

export type Viseme = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'X';

const BO_STYLE = {
  'open-peeps': openPeeps,
  lorelei,
  notionists,
  micah,
  adventurer,
} as const;

const boNhoAnh = new Map<string, HTMLImageElement | 'loi'>();
const ngheAnh = new Set<() => void>();
export const khiCoStudioAnh = (f: (() => void) | null) => {
  if (!f) return () => {};
  ngheAnh.add(f);
  return () => { ngheAnh.delete(f); };
};
const baoVeLai = () => ngheAnh.forEach(fn => { try { fn(); } catch { /* bỏ qua */ } });

/** Lấy ảnh SVG/PNG của đầu nhân vật DiceBear (đã cache thành HTMLImageElement để vẽ 60fps lên Canvas). */
export function layAvatarStudio(d: TDienVien): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  const st = d.avatarStyle;
  if (!st || st === 'khong') return null;

  // Chế độ Cutout PNG tách nền từ du-lieu/do-hoa/
  if (st === 'cutout' && d.cutout) {
    const k = `cutout:${d.cutout}`;
    const co = boNhoAnh.get(k);
    if (co) return co === 'loi' ? null : co.complete && co.naturalWidth ? co : null;
    const im = new Image();
    boNhoAnh.set(k, im);
    im.onload = baoVeLai;
    im.onerror = () => boNhoAnh.set(k, 'loi');
    im.src = `/api/do-hoa?tep=${encodeURIComponent(d.cutout)}`;
    return null;
  }

  const style = BO_STYLE[st as keyof typeof BO_STYLE];
  if (!style) return null;

  const key = `db:${st}:${d.id}:${d.ao}:${d.toc ?? ''}:${d.da ?? ''}:${d.kieu ?? ''}`;
  const co = boNhoAnh.get(key);
  if (co) return co === 'loi' ? null : co.complete && co.naturalWidth ? co : null;

  try {
    const cleanHex = (h?: string) => (h ? h.replace('#', '') : undefined);
    const skin = cleanHex(d.da);
    const hair = cleanHex(d.toc);
    const shirt = cleanHex(d.ao);
    // Tạo SVG chuẩn họa sĩ từ DiceBear với seed cố định theo nhân vật
    const avatar = createAvatar(style as never, {
      seed: `${d.id}-${d.ten}`,
      size: 256,
      backgroundColor: ['transparent'],
      ...(skin ? { skinColor: [skin] } : {}),
      ...(hair ? { hairColor: [hair] } : {}),
      ...(shirt ? { clothingColor: [shirt], shirtColor: [shirt] } : {}),
    } as never);
    const dataUri = avatar.toDataUri();
    const im = new Image();
    boNhoAnh.set(key, im);
    im.onload = baoVeLai;
    im.onerror = () => boNhoAnh.set(key, 'loi');
    im.src = dataUri;
  } catch {
    boNhoAnh.set(key, 'loi');
  }
  return null;
}

/** Nạp ảnh nền HD minh họa (du-lieu/do-hoa/<ten>) cho cảnh. */
export function layNenAnhHD(ten?: string): HTMLImageElement | null {
  if (!ten || typeof Image === 'undefined') return null;
  const k = `nen:${ten}`;
  const co = boNhoAnh.get(k);
  if (co) return co === 'loi' ? null : co.complete && co.naturalWidth ? co : null;
  const im = new Image();
  boNhoAnh.set(k, im);
  im.onload = baoVeLai;
  im.onerror = () => boNhoAnh.set(k, 'loi');
  im.src = `/api/do-hoa?tep=${encodeURIComponent(ten)}`;
  return null;
}

/** Chờ nạp xong toàn bộ ảnh nền/tranh AI của phim trước khi chụp khung hoặc xuất MP4. */
export async function napNenAnhHD(p: { canh: { nenAnh?: string }[] }): Promise<void> {
  if (typeof Image === 'undefined') return;
  const ds = [...new Set(p.canh.map(c => c.nenAnh).filter((x): x is string => !!x))];
  await Promise.all(ds.map(ten => new Promise<void>(xong => {
    layNenAnhHD(ten);
    const a = boNhoAnh.get(`nen:${ten}`);
    if (!a || a === 'loi' || (a.complete && a.naturalWidth)) return xong();
    a.addEventListener('load', () => xong(), { once: true });
    a.addEventListener('error', () => { boNhoAnh.set(`nen:${ten}`, 'loi'); xong(); }, { once: true });
  })));
}

/** Trả khẩu hình miệng Rhubarb (A–H, X) tại giây lt trong cảnh; nếu chưa có viseme thì suy mượt từ đường bao âm lượng. */
export function visemeTai(c: TCanh, id: string, lt: number, bienAm: number): Viseme {
  if (c.tieng?.length) {
    for (let j = 0; j < c.tieng.length; j++) {
      if (c.loi[j]?.[0] !== id) continue;
      const t = c.tieng[j];
      if (lt >= t.bd && lt <= t.bd + t.dai) {
        if (t.viseme?.length) {
          const rel = lt - t.bd;
          let cur: Viseme = 'X';
          for (const [m, v] of t.viseme) {
            if (m <= rel) cur = v;
            else break;
          }
          return cur;
        }
      }
    }
  }
  // Fallback thông minh theo cường độ âm lượng & nhịp thời gian -> 6 khẩu hình tự nhiên
  if (bienAm < 0.08) return 'X';
  if (bienAm < 0.25) return 'B';
  if (bienAm < 0.45) return Math.sin(lt * 19) > 0 ? 'C' : 'E';
  if (bienAm < 0.72) return Math.sin(lt * 15) > 0 ? 'D' : 'F';
  return 'D';
}

/** Vẽ miệng 6–9 khẩu hình Preston Blair sắc nét (có răng trắng, lưỡi hồng, viền tối) lên Canvas 2D. */
export function veKhauHinh(
  ctx: CanvasRenderingContext2D,
  v: Viseme,
  x: number,
  y: number,
  r: number,
  mauVien = '#1F2937'
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = mauVien;
  ctx.lineWidth = Math.max(1.2, r * 0.14);

  if (v === 'X' || v === 'A') {
    // Miệng khép (nghỉ / âm M, P, B)
    ctx.beginPath();
    ctx.moveTo(-r * 0.55, 0);
    ctx.quadraticCurveTo(0, r * 0.16, r * 0.55, 0);
    ctx.stroke();
  } else if (v === 'B' || v === 'G') {
    // Hơi hé lộ răng (âm S, T, K, F, V)
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(-r * 0.55, -r * 0.2, r * 1.1, r * 0.42, r * 0.18);
    ctx.fill();
    ctx.stroke();
  } else if (v === 'C' || v === 'E') {
    // Mở vừa (âm E, Ơ, A nhẹ)
    ctx.fillStyle = '#7F1D1D';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.05, r * 0.58, r * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-r * 0.38, -r * 0.26, r * 0.76, r * 0.16);
    ctx.fillStyle = '#FB7185';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.22, r * 0.34, r * 0.15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, r * 0.05, r * 0.58, r * 0.36, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (v === 'D') {
    // Mở rộng (âm A, Ă, Â)
    ctx.fillStyle = '#7F1D1D';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.12, r * 0.62, r * 0.54, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-r * 0.42, -r * 0.36, r * 0.84, r * 0.18);
    ctx.fillStyle = '#FB7185';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.38, r * 0.38, r * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, r * 0.12, r * 0.62, r * 0.54, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // F / H: tròn môi (âm O, Ô, U)
    ctx.fillStyle = '#7F1D1D';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.08, r * 0.34, r * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}
