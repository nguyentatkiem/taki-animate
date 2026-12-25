// Trả lời theo dòng chảy: AI viết tới đâu, khung chat hiện tới đó. Phần dùng chung cho máy chủ và trình duyệt.
// Mỗi dòng là một JSON: {"g":{...}} là tin giữa chừng, {"x":{...},"st":200} là kết quả cuối.

/** Đọc JSON đang viết dở: đóng nốt chuỗi và ngoặc còn mở; chỗ dở không đọc được thì cắt về dấu phẩy gần nhất. */
export function rutDo(s: string): Record<string, unknown> | null {
  const a = s.indexOf('{'); if (a < 0) return null;
  const ngoac: string[] = [], cat: { vt: number; duoi: string }[] = []; let chuoi = false, thoat = false, vtThoat = 0;
  for (let i = a; i < s.length; i++) {
    const c = s[i];
    if (chuoi) { if (thoat) thoat = false; else if (c === '\\') { thoat = true; vtThoat = i; } else if (c === '"') chuoi = false; continue; }
    if (c === '"') chuoi = true;
    else if (c === '{') ngoac.push('}'); else if (c === '[') ngoac.push(']');
    else if (c === '}' || c === ']') { ngoac.pop(); if (!ngoac.length) { try { return JSON.parse(s.slice(a, i + 1)); } catch { return null; } } }
    else if (c === ',') cat.push({ vt: i, duoi: [...ngoac].reverse().join('') });
  }
  const thu = (t: string) => { try { const o = JSON.parse(t); return o && typeof o === 'object' ? o as Record<string, unknown> : null; } catch { return null; } };
  const than = (thoat ? s.slice(a, vtThoat) : s.slice(a)).replace(/\\u[0-9a-fA-F]{0,3}$/, ''), duoi = [...ngoac].reverse().join('');
  const kq = thu(than + (chuoi ? '"' : '') + duoi); if (kq) return kq;
  for (let k = cat.length - 1, n = 0; k >= 0 && n < 4; k--, n++) { const r = thu(s.slice(a, cat[k].vt) + cat[k].duoi); if (r) return r; }
  return null;
}

/** Trình duyệt đọc dòng chảy: gọi giua cho từng tin giữa chừng, trả về kết quả cuối. Máy chủ trả JSON thường thì đọc như cũ. */
export async function docDong<G, X>(r: Response, giua: (g: G) => void): Promise<{ ok: boolean; d: X }> {
  if (!r.headers.get('content-type')?.includes('ndjson') || !r.body) return { ok: r.ok, d: await r.json() as X };
  const doc = r.body.getReader(), ma = new TextDecoder(); let du = '', cuoi: { ok: boolean; d: X } | null = null;
  const dong = (l: string) => { if (!l.trim()) return; const o = JSON.parse(l) as { g?: G; x?: X; st?: number }; if (o.g) giua(o.g); else if (o.x) cuoi = { ok: (o.st ?? 200) < 400, d: o.x }; };
  for (;;) { const { done, value } = await doc.read(); du += ma.decode(value, { stream: !done }); const ds = du.split('\n'); du = ds.pop() ?? ''; ds.forEach(dong); if (done) break; }
  dong(du);
  if (!cuoi) throw new Error('Máy chủ ngắt giữa chừng');
  return cuoi;
}
