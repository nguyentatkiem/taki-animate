import { kiemPhimMoi } from '@/lib/may-chu/kiem-moi';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { NGUONG_KHOP, ngheLai } from '@/lib/may-chu/nghe-lai';
import { docCau, dsDongCo, longTieng, THU_MUC_NHAC, THU_MUC_TIENG, tronTieng } from '@/lib/may-chu/giong';
import { TEN_NGON } from '@/lib/schema';
import { GIONG, NHAC, TEN_DONG_CO, VIENEU, VIENEU_MAC_DINH } from '@/lib/tieng';

export const maxDuration = 300;
const LOAI: Record<string, string> = { wav: 'audio/wav', m4a: 'audio/mp4', mp3: 'audio/mpeg' };
/** Không tham số: danh sách động cơ giọng và trạng thái. ?tep= : tệp tiếng đã lồng hoặc bản trộn. ?nhac= : nghe thử một bài nhạc nền. */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams, tep = q.get('tep'), nhac = q.get('nhac');
  if (tep === null && nhac === null) return NextResponse.json({ dongCo: (await dsDongCo()).map(d => ({ ...d, ten: TEN_DONG_CO[d.ma] ?? d.ma })) });
  const duong = nhac !== null ? (NHAC[nhac] ? path.join(THU_MUC_NHAC, NHAC[nhac].tep) : null) : /^(tron-)?[0-9a-f]{16}\.(wav|m4a)$/.test(tep!) ? path.join(THU_MUC_TIENG, tep!) : null;
  if (!duong) return NextResponse.json({ loi: ['Tên tệp không hợp lệ'] }, { status: 400 });
  try { const b = await fs.readFile(duong); return new Response(new Uint8Array(b), { headers: { 'content-type': LOAI[duong.split('.').pop()!] ?? 'application/octet-stream', 'content-length': String(b.length), 'cache-control': 'private, max-age=3600' } }); }
  catch { return NextResponse.json({ loi: ['Không tìm thấy tệp tiếng'] }, { status: 404 }); }
}
/** viec = long: lồng tiếng (chi = các cảnh, bỏ trống là mọi cảnh còn thiếu). thu: đọc thử một câu bằng một giọng. tron: trộn tiếng cả phim. */
export async function POST(req: Request) {
  const than = await req.json().catch(() => null), viec = than?.viec;
  try {
    if (viec === 'thu') {
      const giong = typeof than.giong === 'string' && than.giong in GIONG ? than.giong : 'ke', cau = String(than.cau ?? '').slice(0, 200).trim(), toc = Math.max(0.8, Math.min(1.5, Number(than.toc) || 1.15)), dc = typeof than.dongCo === 'string' && than.dongCo in TEN_DONG_CO ? than.dongCo : 'may';
      if (!cau) return NextResponse.json({ loi: ['Thiếu câu đọc thử'] }, { status: 400 });
      const ngon = typeof than.ngon === 'string' && than.ngon in TEN_NGON ? than.ngon : 'vi';
      const ten = typeof than.ten === 'string' && than.ten in VIENEU ? than.ten : VIENEU_MAC_DINH[giong]; // nghe thử một giọng VieNeu cụ thể
      const r = await docCau(dc, dc === 'vieneu' ? `${giong}:${ten}` : giong, toc, cau, ngon); return NextResponse.json({ tep: r.k + '.wav', dai: r.dai });
    }
    const k = kiemPhimMoi(than?.phim); if (!k.ok) return NextResponse.json({ loi: ['Tệp phim gửi lên không hợp lệ', ...k.loi] }, { status: 422 });
    if (viec === 'long') { const chi = Array.isArray(than.chi) ? than.chi.filter((i: unknown) => Number.isInteger(i) && (i as number) >= 0 && (i as number) < k.phim.canh.length) as number[] : undefined, t0 = Date.now(); const r = await longTieng(k.phim, chi); return NextResponse.json({ ...r, giay: Math.round((Date.now() - t0) / 100) / 10 }); }
    if (viec === 'tron') return NextResponse.json(await tronTieng(k.phim));
    if (viec === 'nghe') { // nghe lại các câu đã lồng bằng Whisper, so với lời kịch bản
      const ds = k.phim.canh.flatMap((c, i) => (c.tieng ?? []).map((t, j) => ({ k: t.k, goc: c.loi[j]?.[2] ?? '', dai: t.dai, canh: i, j }))), t0 = Date.now();
      if (!ds.length) return NextResponse.json({ loi: ['Phim chưa có câu nào đã lồng tiếng'] }, { status: 400 });
      const kq = await ngheLai(ds, k.phim.ngon ?? 'vi');
      return NextResponse.json({ cau: kq.map((x, i) => ({ ...x, canh: ds[i].canh, j: ds[i].j })), nguong: NGUONG_KHOP, giay: Math.round((Date.now() - t0) / 100) / 10 });
    }
    return NextResponse.json({ loi: ['Không rõ việc cần làm'] }, { status: 400 });
  } catch (e) { return NextResponse.json({ loi: [(e as Error).message] }, { status: 500 }); }
}
