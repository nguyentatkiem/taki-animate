// Từ điển cách đọc khi lồng tiếng. Tách riêng, không import gì, để lib/tieng dùng được mà không vòng import với schema.
/** Đổi chữ theo từ điển cách đọc, chỉ khớp nguyên từ (không đổi "TAKI" trong "TAKIVN"). Từ dài thay trước. */
export function apDocTen(cau: string, bang?: Record<string, string>): string {
  if (!bang) return cau; const ks = Object.keys(bang).filter(Boolean).sort((a, b) => b.length - a.length); if (!ks.length) return cau;
  const thoat = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(?<![\\p{L}\\p{N}])(${ks.map(thoat).join('|')})(?![\\p{L}\\p{N}])`, 'gu');
  return cau.replace(re, m => bang[m] ?? m);
}

