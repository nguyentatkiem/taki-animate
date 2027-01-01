// Màu nền bối cảnh. Tường kem, gỗ cam, sàn gạch đỏ cộng lại làm cả phim ngả vàng, nên nền giữ màu trầm, để màu tươi cho người và đồ vật của câu chuyện.
const tach = (m: string) => { const n = parseInt(m.slice(1, 7), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
/** Độ ngả vàng của một màu: đỏ trừ xanh dương, 0 là trung tính. */
export const ngaVang = (m: string) => { const [r, , b] = tach(m); return (r - b) / 255; };
/** Nhạt bớt gỗ, đất, kem (sắc từ 14 đến 52 độ). Màu nhấn thật tươi như bảng hiệu vàng, kệ cam thì giữ nguyên. */
export function diuNen(m: string): string {
  if (!/^#[0-9a-f]{6}$/i.test(m)) return m; const [r, g, b] = tach(m), M = Math.max(r, g, b), n = Math.min(r, g, b), d = M - n, s = M ? d / M : 0; if (r !== M || d < 12) return m;
  const h = (60 * (g - b)) / d; if (h < 14 || h > 52 || (s > 0.74 && M > 205)) return m;
  const l = 0.3 * r + 0.59 * g + 0.11 * b, k = 0.56; return '#' + [r, g, b].map(v => Math.round(l + (v - l) * k).toString(16).padStart(2, '0')).join('');
}
