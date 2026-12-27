// TAKI Graphics Engine 2.0 — Lottie Motion FX Overlay (tích hợp airbnb/lottie-web)
// Cho phép phủ hiệu ứng Motion Graphics chuyên nghiệp (tia sáng, pháo hoa, đường tốc độ, nhấn cao trào)
// đồng bộ chính xác từng khung hình với thời gian lt của cảnh (chạy mượt cả Studio lẫn xuất MP4).
import type { AnimationItem } from 'lottie-web';

export const LOTTIE_PRESET: Record<string, string> = {
  khong: 'Không hiệu ứng Lottie',
  haoQuang: 'Hào quang bùng sáng',
  tocDo: 'Tia tốc độ Anime',
  chamSanh: 'Lấp lánh nhấn mạnh',
};

const boLottie = new Map<string, { item: AnimationItem; canvas: HTMLCanvasElement; tongKhung: number }>();

/** Sinh Lottie JSON tối giản hợp lệ cho các preset sẵn có (có thể mở rộng nạp file .json từ du-lieu/lottie/). */
function taoJsonPreset(ma: string) {
  const mau = ma === 'tocDo' ? [0.98, 0.8, 0.08, 1] : ma === 'chamSanh' ? [0.99, 0.9, 0.54, 1] : [1, 0.72, 0.3, 1];
  return {
    v: '5.7.4',
    fr: 30,
    ip: 0,
    op: 60,
    w: 512,
    h: 512,
    nm: ma,
    ddd: 0,
    assets: [],
    layers: [
      {
        ddd: 0,
        ind: 1,
        ty: 4,
        nm: 'burst',
        sr: 1,
        ks: {
          o: { a: 1, k: [{ t: 0, s: [0] }, { t: 15, s: [85] }, { t: 55, s: [0] }] },
          r: { a: 1, k: [{ t: 0, s: [0] }, { t: 60, s: [90] }] },
          p: { a: 0, k: [256, 256, 0] },
          a: { a: 0, k: [0, 0, 0] },
          s: { a: 1, k: [{ t: 0, s: [35, 35, 100] }, { t: 30, s: [115, 115, 100] }, { t: 60, s: [140, 140, 100] }] },
        },
        shapes: [
          {
            ty: 'sr',
            sy: 1,
            pt: { a: 0, k: ma === 'tocDo' ? 12 : 6 },
            p: { a: 0, k: [0, 0] },
            r: { a: 0, k: 0 },
            ir: { a: 0, k: ma === 'tocDo' ? 85 : 55 },
            is: { a: 0, k: 0 },
            or: { a: 0, k: 195 },
            os: { a: 0, k: 0 },
            nm: 'Star',
          },
          { ty: 'fl', c: { a: 0, k: mau }, o: { a: 0, k: 45 }, nm: 'Fill' },
        ],
        ip: 0,
        op: 60,
        st: 0,
      },
    ],
  };
}

let dangNapLottie: Promise<typeof import('lottie-web')> | null = null;
function napLottie() {
  if (!dangNapLottie) dangNapLottie = import('lottie-web');
  return dangNapLottie;
}

/** Vẽ lớp Lottie FX tại giây lt lên khung hình Canvas 2D. */
export function veLottieFX(ctx: CanvasRenderingContext2D, ma: string | undefined, lt: number, W: number, H: number) {
  if (!ma || ma === 'khong' || typeof document === 'undefined') return;
  const co = boLottie.get(ma);
  if (!co) {
    // Khởi tạo bất đồng bộ 1 lần, khung sau vẽ ngay
    napLottie()
      .then(mod => {
        if (boLottie.has(ma)) return;
        const lottie = mod.default;
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const item = lottie.loadAnimation<'canvas'>({
          container: document.createElement('div'),
          renderer: 'canvas',
          loop: true,
          autoplay: false,
          animationData: taoJsonPreset(ma),
          rendererSettings: { context: canvas.getContext('2d')!, clearCanvas: true },
        });
        boLottie.set(ma, { item, canvas, tongKhung: 60 });
      })
      .catch(() => {});
    return;
  }
  const frame = Math.floor((lt * 30) % co.tongKhung);
  co.item.goToAndStop(frame, true);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'screen';
  ctx.drawImage(co.canvas, 0, 0, W, H);
  ctx.restore();
}
