// Máy soát chữ trên khung: ghi lại hộp bao của mọi dòng chữ được vẽ, rồi tìm chữ chồng lên chữ khác
// hoặc tràn ra ngoài khung. Chạy ở máy quay, trên khung cuối cảnh khi mọi mục đã hiện.
export interface HopChu { chu: string; x0: number; y0: number; x1: number; y1: number }
export interface LoiChu { loai: 'chong' | 'tran'; chu: string[] }

/** Bọc fillText của ctx để ghi hộp bao (toạ độ điểm ảnh của khung). Trả về hàm gỡ bọc và lấy danh sách hộp. */
export function batChu(ctx: CanvasRenderingContext2D): () => HopChu[] {
  const goc = ctx.fillText, ds: HopChu[] = [];
  ctx.fillText = function (t: string, x: number, y: number, rongToiDa?: number) {
    if (t.trim() && ctx.globalAlpha > 0.3) {
      const m = ctx.measureText(t), k = rongToiDa && m.width > rongToiDa ? rongToiDa / m.width : 1;
      const tr = ctx.getTransform(), trai = -m.actualBoundingBoxLeft * k, phai = m.actualBoundingBoxRight * k;
      const goc4 = [[x + trai, y - m.actualBoundingBoxAscent], [x + phai, y - m.actualBoundingBoxAscent], [x + trai, y + m.actualBoundingBoxDescent], [x + phai, y + m.actualBoundingBoxDescent]].map(([a, b]) => [tr.a * a + tr.c * b + tr.e, tr.b * a + tr.d * b + tr.f]);
      ds.push({ chu: t, x0: Math.min(...goc4.map(p => p[0])), y0: Math.min(...goc4.map(p => p[1])), x1: Math.max(...goc4.map(p => p[0])), y1: Math.max(...goc4.map(p => p[1])) });
    }
    return rongToiDa === undefined ? goc.call(ctx, t, x, y) : goc.call(ctx, t, x, y, rongToiDa);
  };
  return () => { ctx.fillText = goc; return ds; };
}

const dienTich = (h: HopChu) => Math.max(0, h.x1 - h.x0) * Math.max(0, h.y1 - h.y0);
/** Chữ chồng: hai dòng chữ khác nhau đè lên nhau quá 25% dòng nhỏ hơn. Chữ tràn: lòi ra ngoài khung quá 1,5% bề ngang. */
export function tim(ds: HopChu[], W: number, H: number): LoiChu[] {
  const loi: LoiChu[] = [], le = W * 0.015, daBao = new Set<string>();
  for (const h of ds) if ((h.x0 < -le || h.x1 > W + le || h.y0 < -le || h.y1 > H + le) && !daBao.has('t' + h.chu)) { daBao.add('t' + h.chu); loi.push({ loai: 'tran', chu: [h.chu] }); }
  for (let i = 0; i < ds.length; i++) for (let j = i + 1; j < ds.length; j++) {
    const a = ds[i], b = ds[j]; if (a.chu === b.chu) continue; // cùng một chữ vẽ hai lần (viền, bóng) không tính
    const g = dienTich({ chu: '', x0: Math.max(a.x0, b.x0), y0: Math.max(a.y0, b.y0), x1: Math.min(a.x1, b.x1), y1: Math.min(a.y1, b.y1) });
    const khoa = [a.chu, b.chu].sort().join('|');
    if (g > 0.25 * Math.min(dienTich(a), dienTich(b)) && !daBao.has(khoa)) { daBao.add(khoa); loi.push({ loai: 'chong', chu: [a.chu, b.chu] }); }
  }
  return loi.slice(0, 6);
}
