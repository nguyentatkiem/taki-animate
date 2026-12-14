// Phần thuần của ảnh thật: luật giấy phép và dòng ghi công dùng chung cho máy chủ, giao diện, kiểm thử.

/** Chỉ nhận CC0, phạm vi công cộng, CC BY, CC BY-SA. Loại NC (cấm thương mại), ND (cấm sửa), GFDL đơn lẻ, "fair use", không ghi giấy phép. */
export function giayPhepHopLe(gp: string): boolean {
  const s = gp.trim().toLowerCase().replace(/[_\s]+/g, ' ');
  if (!s || /\bnc\b|non.?commercial|\bnd\b|no.?deriv|fair use|all rights reserved/.test(s)) return false;
  return /^cc0|^cc zero|public domain|^pd\b|^pdm|^cc by( |-)?(sa)?( ?\d(\.\d)?)?$|^cc by-sa( ?\d(\.\d)?)?$|^cc-by(-sa)?(-\d(\.\d)?)?$/.test(s);
}
/** Dòng ghi công in dưới ảnh: tác giả và giấy phép, cắt cho vừa ô 30 ký tự của schema. */
export const ghiCong = (tacGia: string, gp: string, toiDa = 30) => { const g = gp.replace(/^Public domain$/i, 'PD'); tacGia = tacGia.replace(/^unknown( author| artist)?$/i, 'Không rõ tác giả'); const t = tacGia.length > toiDa - 4 - g.length ? tacGia.slice(0, Math.max(3, toiDa - 5 - g.length)) + '…' : tacGia; return `${t} · ${g}`.slice(0, toiDa); };
export const urlAnh = (tep: string) => `/api/anh?tep=${tep}`;
export const TEP_ANH = /^[0-9a-f]{16}\.(jpg|png)$/;
