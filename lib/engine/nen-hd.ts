// TAKI Graphics Engine 2.0 — Bối cảnh Minh họa HD v2 (Chuẩn Studio 95+ — Kurzgesagt / DoubleP)
// - Mỗi cảnh có biến thể kiến trúc riêng theo hạt tên cảnh (không lặp y chang 1 phòng)
// - Ánh sáng sâu, cửa sổ nhìn ra chân trời thành phố/cây xanh, đèn thả có nón sáng volumetric,
//   sàn gỗ/gạch có vệt phản chiếu, chiều sâu khí quyển 4 lớp parallax + lớp sương tách nền giúp nhân vật nổi bật.
import type { PhongCach } from '../phongcach';

type Ctx = CanvasRenderingContext2D;

function pha(hex: string, k: number, dich = 0): string {
  const s = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(s)) return hex;
  return '#' + [0, 2, 4]
    .map(i => Math.max(0, Math.min(255, Math.round(parseInt(s.slice(i, i + 2), 16) * (1 - k) + dich * k)))
      .toString(16).padStart(2, '0'))
    .join('');
}

type NhomNen = 'cuahang' | 'phong' | 'pho' | 'que' | 'bien' | 'nui' | 'co' | 'vutru';

function nhomCua(bc: string): NhomNen {
  if (/shop|cuahang|quay|sieu|tiem|cafe|quan/.test(bc)) return 'cuahang';
  if (/pho|duong|cho|xe|thanhpho|ngatu/.test(bc)) return 'pho';
  if (/bien|song|dao|bo/.test(bc)) return 'bien';
  if (/nui|rung|thac/.test(bc)) return 'nui';
  if (/que|lang|ruong|vuon|congvien|san/.test(bc)) return 'que';
  if (/thanhco|cungdien|chientruong|sankhau|dinh|chua/.test(bc)) return 'co';
  if (/quydao|khoangtau|vutru|maymoc|phongthi/.test(bc)) return 'vutru';
  return 'phong';
}

export function veNenHD(
  ctx: Ctx,
  bc: string,
  pc: PhongCach,
  B: (h: string) => string,
  gio: string | undefined,
  lt: number,
  LW: number,
  LH: number,
  seed = 0
) {
  const nhom = nhomCua(bc);
  const t1 = B(pc.mau.t1), t2 = B(pc.mau.t2), dat = B(pc.mau.dat), go = B(pc.mau.go);
  const n1 = B(pc.mau.n1), n2 = B(pc.mau.n2), sang = B(pc.mau.sang);
  const floorY = LH * 0.77;
  const px = Math.sin(lt * 0.35) * LW * 0.01;
  const flip = seed % 2 === 1;

  ctx.save();

  // ---- TẦNG 1: Nền trời / Tường gradient mềm nhiều điểm dừng ----
  const sky = ctx.createLinearGradient(0, 0, 0, floorY);
  if (gio === 'dem') {
    sky.addColorStop(0, pha(t2, 0.65, 8));
    sky.addColorStop(0.6, pha(t2, 0.45, 16));
    sky.addColorStop(1, pha(t1, 0.4, 24));
  } else if (gio === 'hoanghon') {
    sky.addColorStop(0, pha(n1, 0.28, 255));
    sky.addColorStop(0.55, pha(sang, 0.18, 255));
    sky.addColorStop(1, pha(t2, 0.15, 255));
  } else {
    sky.addColorStop(0, pha(t1, 0.16, 255));
    sky.addColorStop(0.65, t1);
    sky.addColorStop(1, pha(t2, 0.22, 0));
  }
  ctx.fillStyle = sky;
  ctx.fillRect(-LW * 0.1, -LH * 0.1, LW * 1.2, LH * 1.2);

  // ---- TẦNG 2: Không gian chi tiết theo từng nhóm ----
  if (nhom === 'cuahang' || nhom === 'phong') {
    // Tường có mảng ốp màu tinh tế & chỉ phào kiến trúc
    ctx.fillStyle = pha(t2, 0.14, 0);
    ctx.fillRect(-LW * 0.1, floorY - LH * 0.26, LW * 1.2, LH * 0.26);
    ctx.fillStyle = pha(t2, 0.3, 0);
    ctx.fillRect(-LW * 0.1, floorY - LH * 0.265, LW * 1.2, LH * 0.01);
    // Phào chân tường (baseboard)
    ctx.fillStyle = pha(go, 0.25, 0);
    ctx.fillRect(-LW * 0.1, floorY - LH * 0.025, LW * 1.2, LH * 0.025);

    // Cửa sổ kiến trúc nhìn ra chân trời bên ngoài (có biến thể trái/phải theo seed)
    const wx = (flip ? LW * 0.08 : LW * 0.66) + px * 0.4;
    const wy = LH * 0.09, ww = LW * 0.26, wh = LH * 0.44;
    // Bóng hốc cửa sổ
    ctx.fillStyle = 'rgba(15,23,42,0.16)';
    ctx.beginPath(); ctx.roundRect(wx - 2, wy + 5, ww + 10, wh + 8, 5); ctx.fill();
    // Khung gỗ cửa sổ
    ctx.fillStyle = pha(go, 0.3, 0);
    ctx.beginPath(); ctx.roundRect(wx - 4, wy - 4, ww + 8, wh + 8, 4); ctx.fill();
    // Cảnh thành phố/mây mờ nhìn qua kính cửa sổ
    ctx.save();
    ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
    const outG = ctx.createLinearGradient(wx, wy, wx, wy + wh);
    outG.addColorStop(0, gio === 'dem' ? '#0F172A' : pha(sang, 0.35, 255));
    outG.addColorStop(1, gio === 'dem' ? '#1E293B' : pha(t1, 0.55, 255));
    ctx.fillStyle = outG;
    ctx.fillRect(wx, wy, ww, wh);
    // Bóng nhà mờ ngoài cửa sổ
    ctx.fillStyle = gio === 'dem' ? 'rgba(30,41,59,0.9)' : 'rgba(100,116,139,0.22)';
    for (let k = 0; k < 5; k++) {
      const bh = wh * (0.28 + ((k * 3 + seed) % 4) * 0.12);
      ctx.fillRect(wx + k * (ww * 0.21), wy + wh - bh, ww * 0.18, bh);
    }
    // Ánh phản chiếu kính chéo mượt
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.moveTo(wx + ww * 0.18, wy); ctx.lineTo(wx + ww * 0.36, wy);
    ctx.lineTo(wx + ww * 0.06, wy + wh); ctx.lineTo(wx - ww * 0.05, wy + wh);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    // Nan cửa sổ mảnh thanh lịch
    ctx.fillStyle = pha(go, 0.3, 0);
    ctx.fillRect(wx + ww / 2 - 1.5, wy, 3, wh);
    ctx.fillRect(wx, wy + wh * 0.54, ww, 3);

    // Dải sáng nắng đổ chéo từ cửa sổ xuống sàn
    if (gio !== 'dem') {
      const beam = ctx.createLinearGradient(wx, wy + wh, wx + (flip ? LW * 0.15 : -LW * 0.15), LH);
      beam.addColorStop(0, 'rgba(255, 252, 235, 0.18)');
      beam.addColorStop(1, 'rgba(255, 252, 235, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(wx, wy + wh); ctx.lineTo(wx + ww, wy + wh);
      ctx.lineTo(wx + ww + (flip ? LW * 0.18 : -LW * 0.14), LH);
      ctx.lineTo(wx + (flip ? LW * 0.12 : -LW * 0.2), LH);
      ctx.closePath(); ctx.fill();
    }

    // Bên đối diện: Bảng ghim / Kệ trưng bày tinh gọn (giảm độ tương phản để không tranh chấp với nhân vật!)
    const sx = (flip ? LW * 0.66 : LW * 0.06) + px * 0.5;
    if (nhom === 'cuahang' || seed % 3 === 0) {
      // Kệ trưng bày tối giản 2 tầng với đồ hộp/sách đồng tông nhẹ
      for (let r = 0; r < 2; r++) {
        const ry = LH * (0.24 + r * 0.17), sw = LW * 0.25;
        ctx.fillStyle = 'rgba(15,23,42,0.12)';
        ctx.fillRect(sx + 3, ry + 7, sw, 5);
        ctx.fillStyle = pha(go, 0.12, 0);
        ctx.beginPath(); ctx.roundRect(sx, ry, sw, 6.5, 2); ctx.fill();
        for (let b = 0; b < 5; b++) {
          const bw = sw * 0.14, bh = LH * (0.05 + ((r + b + seed) % 3) * 0.02);
          const bx = sx + 8 + b * (sw * 0.185);
          ctx.fillStyle = b % 2 ? pha(t2, 0.15, 255) : pha(n1, 0.45, 220);
          ctx.beginPath(); ctx.roundRect(bx, ry - bh, bw, bh, 1.5); ctx.fill();
        }
      }
    } else {
      // Bộ 2 khung tranh tối giản treo tường (chuẩn phòng làm việc hiện đại)
      for (let fIdx = 0; fIdx < 2; fIdx++) {
        const fx = sx + fIdx * LW * 0.135, fy = LH * 0.16, fw = LW * 0.115, fh = LH * 0.24;
        ctx.fillStyle = 'rgba(15,23,42,0.14)';
        ctx.fillRect(fx + 3, fy + 4, fw, fh);
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(fx, fy, fw, fh);
        ctx.fillStyle = fIdx === 0 ? pha(n1, 0.35, 220) : pha(n2, 0.35, 220);
        ctx.fillRect(fx + 5, fy + 5, fw - 10, fh - 10);
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.beginPath(); ctx.arc(fx + fw * 0.5, fy + fh * 0.45, fw * 0.22, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Đèn thả trần hiện đại với nón sáng volumetric mềm
    const lx = LW * 0.5 + px * 0.2;
    ctx.fillStyle = pha(go, 0.45, 0);
    ctx.fillRect(lx - 0.8, 0, 1.6, LH * 0.09);
    ctx.fillStyle = pha(go, 0.25, 0);
    ctx.beginPath();
    ctx.moveTo(lx - 15, LH * 0.14); ctx.lineTo(lx - 5, LH * 0.085);
    ctx.lineTo(lx + 5, LH * 0.085); ctx.lineTo(lx + 15, LH * 0.14);
    ctx.closePath(); ctx.fill();
    const cone = ctx.createRadialGradient(lx, LH * 0.15, 2, lx, LH * 0.28, LW * 0.34);
    cone.addColorStop(0, gio === 'dem' ? 'rgba(255,236,179,0.28)' : 'rgba(255,248,220,0.22)');
    cone.addColorStop(1, 'rgba(255,248,220,0)');
    ctx.fillStyle = cone;
    ctx.fillRect(lx - LW * 0.35, LH * 0.12, LW * 0.7, LH * 0.6);

    // Chậu cây lá xanh dịu (luôn dùng xanh lá tự nhiên hài hòa, không bị biến thành màu đỏ chói!)
    const cx = (flip ? LW * 0.1 : LW * 0.89) + px * 0.75, cy = floorY;
    const leafDark = gio === 'dem' ? '#1E3A3A' : '#2F6F5E';
    const leafMid = gio === 'dem' ? '#285250' : '#408A73';
    for (const [dx, dy, ang, col] of [
      [-11, -38, -0.42, leafDark], [0, -48, 0, leafMid], [12, -36, 0.45, leafDark],
      [-16, -24, -0.78, leafMid], [16, -24, 0.78, leafMid],
    ] as const) {
      ctx.save(); ctx.translate(cx + dx, cy + dy); ctx.rotate(ang);
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.ellipse(0, 0, 5.2, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = pha(go, 0.15, 220);
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy - 18); ctx.lineTo(cx + 13, cy - 18);
    ctx.lineTo(cx + 9.5, cy + 1); ctx.lineTo(cx - 9.5, cy + 1);
    ctx.closePath(); ctx.fill();
  } else if (nhom === 'pho') {
    // Mây cách điệu mềm trên trời
    if (gio !== 'dem') {
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      for (let i = 0; i < 3; i++) {
        const cx = LW * (0.18 + i * 0.32) + px * 0.2, cy = LH * (0.14 + (i % 2) * 0.08);
        ctx.beginPath(); ctx.roundRect(cx, cy, LW * 0.14, LH * 0.045, 20); ctx.fill();
      }
    }
    // Tầng xa: Đường chân trời thành phố phủ sương
    ctx.fillStyle = pha(t2, 0.25, 255);
    [0.01, 0.12, 0.24, 0.37, 0.51, 0.65, 0.78, 0.89].forEach((u, i) => {
      const h = LH * (0.26 + ((i + seed) % 3) * 0.11), w = LW * 0.105;
      ctx.fillRect(u * LW + px * 0.25, floorY - h, w, h);
    });
    // Tầng trung: Tòa nhà hiện đại có bóng bên + lưới cửa sổ sáng
    [0.0, 0.19, 0.4, 0.63, 0.82].forEach((u, i) => {
      const h = LH * (0.32 + ((i + seed + 1) % 3) * 0.09), w = LW * 0.15, x = u * LW + px * 0.55;
      ctx.fillStyle = i % 2 === 0 ? pha(t2, 0.15, 0) : pha(t2, 0.28, 0);
      ctx.fillRect(x, floorY - h, w, h);
      ctx.fillStyle = 'rgba(15,23,42,0.18)';
      ctx.fillRect(x + w * 0.72, floorY - h, w * 0.28, h);
      ctx.fillStyle = gio === 'dem' ? 'rgba(253,230,138,0.82)' : 'rgba(255,250,235,0.45)';
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 3; c++) {
          ctx.fillRect(x + w * (0.12 + c * 0.21), floorY - h + LH * (0.04 + r * 0.062), w * 0.13, LH * 0.036);
        }
      }
    });
  } else if (nhom === 'que' || nhom === 'nui') {
    const sunG = ctx.createRadialGradient(LW * 0.78, LH * 0.22, 4, LW * 0.78, LH * 0.22, LH * 0.28);
    sunG.addColorStop(0, gio === 'dem' ? 'rgba(254,249,195,0.9)' : 'rgba(255,248,210,0.9)');
    sunG.addColorStop(0.35, 'rgba(255,248,210,0.22)');
    sunG.addColorStop(1, 'rgba(255,248,210,0)');
    ctx.fillStyle = sunG;
    ctx.fillRect(0, 0, LW, floorY);
    const drawRidge = (yBase: number, amp: number, freq: number, shift: number, mau: string) => {
      ctx.fillStyle = mau;
      ctx.beginPath();
      ctx.moveTo(-LW * 0.1, floorY + 20);
      for (let x = -LW * 0.1; x <= LW * 1.1; x += LW * 0.04) {
        ctx.lineTo(x + px * shift * 0.25, yBase - Math.abs(Math.sin(x * freq + shift + seed)) * amp);
      }
      ctx.lineTo(LW * 1.1, floorY + 20);
      ctx.closePath(); ctx.fill();
    };
    drawRidge(floorY - LH * 0.18, LH * 0.22, 0.008, 1.0, pha(t2, 0.3, 255));
    drawRidge(floorY - LH * 0.09, LH * 0.15, 0.011, 2.2, pha(n2, 0.3, 180));
    drawRidge(floorY, LH * 0.08, 0.014, 3.1, pha(n2, 0.22, 0));
  } else if (nhom === 'bien') {
    const sunG = ctx.createRadialGradient(LW * 0.5, floorY - LH * 0.24, 5, LW * 0.5, floorY - LH * 0.24, LH * 0.3);
    sunG.addColorStop(0, sang);
    sunG.addColorStop(0.4, 'rgba(255,240,200,0.25)');
    sunG.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = sunG;
    ctx.fillRect(0, 0, LW, floorY);
    const sea = ctx.createLinearGradient(0, floorY - LH * 0.18, 0, floorY);
    sea.addColorStop(0, pha(n2, 0.12, 0));
    sea.addColorStop(1, pha(n2, 0.42, 0));
    ctx.fillStyle = sea;
    ctx.fillRect(-LW * 0.1, floorY - LH * 0.18, LW * 1.2, LH * 0.2);
    ctx.fillStyle = 'rgba(255,255,255,0.32)';
    for (let i = 0; i < 6; i++) {
      const rw = LW * (0.14 - i * 0.018);
      ctx.beginPath(); ctx.roundRect(LW * 0.5 - rw / 2 + Math.sin(lt * 2 + i) * 4, floorY - LH * 0.16 + i * LH * 0.026, rw, 2.6, 2); ctx.fill();
    }
  } else if (nhom === 'vutru') {
    const deep = ctx.createRadialGradient(LW * 0.5, LH * 0.4, 10, LW * 0.5, LH * 0.5, LW * 0.72);
    deep.addColorStop(0, pha(t2, 0.15, 0));
    deep.addColorStop(1, '#080D1B');
    ctx.fillStyle = deep;
    ctx.fillRect(-LW * 0.1, -LH * 0.1, LW * 1.2, LH * 1.2);
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let x = 0; x < LW; x += LW / 12) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, LH); ctx.stroke(); }
    for (let y = 0; y < LH; y += LH / 7) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(LW, y); ctx.stroke(); }
  } else {
    for (const u of [0.09, 0.855]) {
      const cx = u * LW + px * 0.45;
      ctx.fillStyle = pha(n1, 0.25, 0);
      ctx.fillRect(cx, 0, LW * 0.055, floorY);
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(cx + LW * 0.036, 0, LW * 0.019, floorY);
    }
  }

  // ---- TẦNG 3: Sàn nhà / Mặt đất gradient + bóng chân tường sắc nét ----
  const fl = ctx.createLinearGradient(0, floorY, 0, LH * 1.05);
  fl.addColorStop(0, dat);
  fl.addColorStop(1, pha(dat, 0.34, 0));
  ctx.fillStyle = fl;
  ctx.fillRect(-LW * 0.1, floorY, LW * 1.2, LH * 0.35);

  const ao = ctx.createLinearGradient(0, floorY, 0, floorY + LH * 0.045);
  ao.addColorStop(0, 'rgba(15,23,42,0.30)');
  ao.addColorStop(1, 'rgba(15,23,42,0)');
  ctx.fillStyle = ao;
  ctx.fillRect(-LW * 0.1, floorY, LW * 1.2, LH * 0.045);

  // Lớp sương khí quyển cực nhẹ tách nền ra xa giúp nhân vật tiền cảnh bật khối rõ (bí quyết Kurzgesagt/DoubleP)
  ctx.fillStyle = gio === 'dem' ? 'rgba(10,16,32,0.14)' : 'rgba(255,252,245,0.10)';
  ctx.fillRect(-LW * 0.1, -LH * 0.1, LW * 1.2, LH * 1.2);

  ctx.restore();
}
