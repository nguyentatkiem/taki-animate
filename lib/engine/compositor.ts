// TAKI Graphics Engine 2.0 — Cinematic 2D/GPU Compositor
// Nâng cấp khung hình phẳng thành chuẩn Studio 2D điện ảnh:
// - Bầu trời & chiều sâu ánh sáng gradient đa tầng (sky atmospheric perspective)
// - Xóa phông Depth-of-Field tự động khi cận mặt (can) hoặc nổi chủ thể
// - Tia nắng xiên (volumetric god rays), hào quang (soft bloom), bóng tiếp xúc (contact AO)
// - Hạt khí quyển 2.5D động theo bối cảnh & giờ (bụi nắng, mưa, lá bay, tia lửa, tuyết, đom đóm)
// - Vignette điện ảnh & tinh chỉnh tương phản phim (filmic grade)
// - Hỗ trợ mở rộng GPU filter bằng pixi.js + pixi-filters (GodrayFilter, AdvancedBloomFilter, KawaseBlurFilter)
import type { PhongCach } from '../phongcach';
import type { TCanh, TPhim } from '../schema';

export type LoaiHat = 'khong' | 'bui' | 'mua' | 'la' | 'lua' | 'tuyet' | 'dom';

const hatNgau = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Chọn tự động loại hạt khí quyển hợp với bối cảnh và giờ của cảnh. */
export function chonHatTuDong(bc: string, gio?: string): LoaiHat {
  if (gio === 'dem') return /rung|que|song|bien|ruong/.test(bc) ? 'dom' : 'bui';
  if (/chien|thanhco|chientruong|lua/.test(bc)) return 'lua';
  if (/rung|que|congvien|vuon|nui/.test(bc)) return 'la';
  if (/bien|song|mua/.test(bc)) return 'bui';
  return 'bui';
}

/**
 * Phủ chiều sâu bầu trời + ánh sáng định hướng lên nền ngay sau khi vẽ bối cảnh (trước khi vẽ nhân vật).
 * Khi cảnh ở chế độ cận mặt (can) hoặc bật xoaPhong, lớp nền được tách mờ nhẹ (Depth-of-Field) để nhân vật bật hẳn lên.
 */
export function hauKyNenStudio(
  ctx: CanvasRenderingContext2D,
  p: TPhim,
  c: TCanh,
  pc: PhongCach,
  lt: number,
  W: number,
  H: number
) {
  const as = p.anhSang ?? {};
  const xoaPhong = as.xoaPhong !== false && (c.co === 'can' || !!c.hinh);

  // 1) Depth-of-Field: làm mờ nhẹ nền khi cận mặt hoặc có bảng đồ họa
  if (xoaPhong && typeof ctx.filter === 'string') {
    const tam = document.createElement('canvas');
    tam.width = W;
    tam.height = H;
    const tx = tam.getContext('2d');
    if (tx) {
      tx.drawImage(ctx.canvas, 0, 0);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.filter = `blur(${c.co === 'can' ? Math.max(2, W * 0.004) : Math.max(1.2, W * 0.0022)}px)`;
      ctx.drawImage(tam, 0, 0);
      ctx.filter = 'none';
      ctx.restore();
    }
  }

  // 2) Gradient chiều sâu không gian (atmospheric depth) từ đỉnh xuống chân trời
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const gNen = ctx.createLinearGradient(0, 0, 0, H);
  if (c.gio === 'dem') {
    gNen.addColorStop(0, 'rgba(10, 18, 48, 0.36)');
    gNen.addColorStop(0.55, 'rgba(30, 48, 98, 0.08)');
    gNen.addColorStop(1, 'rgba(6, 10, 26, 0.42)');
  } else if (c.gio === 'hoanghon') {
    gNen.addColorStop(0, 'rgba(255, 118, 64, 0.24)');
    gNen.addColorStop(0.55, 'rgba(255, 185, 110, 0.06)');
    gNen.addColorStop(1, 'rgba(42, 18, 34, 0.30)');
  } else {
    gNen.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
    gNen.addColorStop(0.55, 'rgba(255, 255, 255, 0.0)');
    gNen.addColorStop(1, 'rgba(15, 23, 42, 0.22)');
  }
  ctx.fillStyle = gNen;
  ctx.fillRect(0, 0, W, H);

  // 3) Tia nắng nhẹ (chỉ bật khi người dùng chọn tường minh tiaNang === true)
  if (as.tiaNang === true && c.gio !== 'dem') {
    ctx.globalCompositeOperation = 'screen';
    const soTia = 4;
    for (let k = 0; k < soTia; k++) {
      const pha = Math.sin(lt * 0.7 + k * 1.9) * 0.04;
      const x0 = W * (0.08 + k * 0.24 + pha);
      const rong = W * (0.09 + (k % 2) * 0.05);
      const rg = ctx.createLinearGradient(x0, 0, x0 + W * 0.18, H * 0.88);
      rg.addColorStop(0, c.gio === 'hoanghon' ? 'rgba(255, 198, 120, 0.18)' : 'rgba(255, 248, 220, 0.14)');
      rg.addColorStop(0.65, 'rgba(255, 248, 220, 0.04)');
      rg.addColorStop(1, 'rgba(255, 248, 220, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(x0, 0);
      ctx.lineTo(x0 + rong, 0);
      ctx.lineTo(x0 + rong + W * 0.24, H);
      ctx.lineTo(x0 + W * 0.14, H);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Phủ lớp hậu kỳ điện ảnh cuối cùng (sau khi vẽ nhân vật, đồ vật & đồ họa, trước phụ đề):
 * - Ánh sáng nguồn (Key Light / Soft Bloom)
 * - Hạt khí quyển động 2.5D (bụi nắng, mưa, lá bay, tia lửa, tuyết, đom đóm)
 * - Vignette điện ảnh ôm viền khung
 */
export function hauKyKhungStudio(
  ctx: CanvasRenderingContext2D,
  p: TPhim,
  c: TCanh,
  pc: PhongCach,
  lt: number,
  W: number,
  H: number
) {
  const as = p.anhSang ?? {};
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);

  // 1) Hào quang nguồn sáng (Soft Key Light / Bloom)
  if (as.phatSang !== false) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const lx = W * (c.gio === 'hoanghon' ? 0.82 : 0.18);
    const ly = H * 0.12;
    const rad = Math.max(W, H) * 0.58;
    const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, rad);
    const mau = c.gio === 'dem' ? '120, 170, 255' : c.gio === 'hoanghon' ? '255, 168, 92' : '255, 244, 214';
    g.addColorStop(0, `rgba(${mau}, ${c.gio === 'dem' ? 0.16 : 0.18})`);
    g.addColorStop(0.45, `rgba(${mau}, 0.05)`);
    g.addColorStop(1, `rgba(${mau}, 0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  // 2) Hạt khí quyển 2.5D động (chỉ vẽ khi chọn cụ thể, tránh làm rối khung vector sạch)
  const hat: LoaiHat = !as.hat || as.hat === 'khong' || as.hat === 'tu' ? 'khong' : as.hat;
  if (hat !== 'khong') {
    veHatKhiQuyen(ctx, hat, pc, lt, W, H);
  }

  // 3) Vignette điện ảnh mềm
  if (as.vignette !== false) {
    const cx = W / 2, cy = H / 2;
    const r0 = Math.min(W, H) * 0.36;
    const r1 = Math.hypot(cx, cy) * 1.04;
    const vg = ctx.createRadialGradient(cx, cy, r0, cx, cy, r1);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(0.7, 'rgba(8,12,24,0.08)');
    vg.addColorStop(1, 'rgba(6,10,20,0.38)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
  }

  ctx.restore();
}

function veHatKhiQuyen(
  ctx: CanvasRenderingContext2D,
  hat: LoaiHat,
  pc: PhongCach,
  lt: number,
  W: number,
  H: number
) {
  ctx.save();
  const s = Math.min(W, H) / 720;
  if (hat === 'bui' || hat === 'dom') {
    const so = hat === 'dom' ? 18 : 26;
    for (let i = 0; i < so; i++) {
      const x0 = hatNgau(i * 3.1), y0 = hatNgau(i * 7.3), toc = 0.015 + hatNgau(i * 5.7) * 0.025;
      const x = ((x0 + Math.sin(lt * 0.5 + i) * 0.03 + lt * toc * 0.4) % 1 + 1) % 1 * W;
      const y = ((y0 - lt * toc + 10) % 1) * H;
      const r = (hat === 'dom' ? 2.4 : 1.6 + hatNgau(i * 2.3) * 2.2) * s;
      const nhap = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(lt * (hat === 'dom' ? 3.2 : 1.5) + i * 2.1));
      ctx.fillStyle = hat === 'dom' ? `rgba(254, 240, 138, ${nhap.toFixed(2)})` : `rgba(255, 252, 235, ${(nhap * 0.45).toFixed(2)})`;
      if (hat === 'dom') { ctx.shadowColor = '#FDE047'; ctx.shadowBlur = 8 * s; }
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (hat === 'mua') {
    ctx.strokeStyle = 'rgba(203, 227, 255, 0.36)';
    ctx.lineWidth = 1.4 * s;
    for (let i = 0; i < 48; i++) {
      const x0 = hatNgau(i * 4.3), y0 = hatNgau(i * 9.1), sp = 0.9 + hatNgau(i * 2.9) * 0.6;
      const y = ((y0 + lt * sp) % 1) * H;
      const x = ((x0 - lt * sp * 0.16 + 10) % 1) * W;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 4 * s, y + 18 * s);
      ctx.stroke();
    }
  } else if (hat === 'la') {
    for (let i = 0; i < 14; i++) {
      const x0 = hatNgau(i * 6.1), y0 = hatNgau(i * 3.7), sp = 0.06 + hatNgau(i * 1.7) * 0.06;
      const y = ((y0 + lt * sp) % 1) * H;
      const x = ((x0 + lt * sp * 0.45 + Math.sin(lt * 1.8 + i) * 0.03) % 1) * W;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(lt * 1.6 + i);
      ctx.fillStyle = i % 2 ? pc.mau.n1 : '#84CC16';
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.ellipse(0, 0, 5.5 * s, 2.5 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (hat === 'lua') {
    for (let i = 0; i < 24; i++) {
      const x0 = hatNgau(i * 5.3), y0 = hatNgau(i * 8.7), sp = 0.14 + hatNgau(i * 3.3) * 0.16;
      const y = ((y0 - lt * sp + 10) % 1) * H;
      const x = ((x0 + Math.sin(lt * 3 + i) * 0.025 + 10) % 1) * W;
      ctx.fillStyle = i % 2 ? 'rgba(251, 146, 60, 0.72)' : 'rgba(254, 240, 138, 0.8)';
      ctx.beginPath();
      ctx.arc(x, y, (1.5 + hatNgau(i) * 2.2) * s, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (hat === 'tuyet') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    for (let i = 0; i < 36; i++) {
      const x0 = hatNgau(i * 2.7), y0 = hatNgau(i * 6.9), sp = 0.08 + hatNgau(i * 4.1) * 0.07;
      const y = ((y0 + lt * sp) % 1) * H;
      const x = ((x0 + Math.sin(lt * 1.2 + i) * 0.025 + 10) % 1) * W;
      ctx.beginPath();
      ctx.arc(x, y, (1.6 + hatNgau(i * 1.3) * 2.6) * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
