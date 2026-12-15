import { kiemPhimMoi } from '@/lib/may-chu/kiem-moi';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { doc, dsViec, idHopLe, kichHang, layViec, lenhViec, themViec, THU_MUC_DC } from '@/lib/may-chu/day-chuyen';
import { CONG_THUC } from '@/lib/mau-canh';
import { KENH } from '@/lib/kenh';
import type { Nguon } from '@/lib/day-chuyen';

const TEP_JSON = new Set(['phim.json', 'goc.json', 'kich-ban.json', 'su-kien.json', 'soat-su-that.json', 'soat-hinh.json', 'cham-phim.json', 'goi.json', 'de-tai.json', 'nhat-quan.json', 'chinh.json']);
const tenAnh = (s: string | null): s is string => !!s && /^(canh-\d{2}\.png|bang\.jpg|dau\.jpg|anh-bia(-doc)?\.png)$/.test(s);
const loi = (chu: string, ma = 400) => NextResponse.json({ loi: [chu] }, { status: ma });

/** Không tham số: danh sách việc. ?id: một việc kèm sản phẩm từng trạm. ?id&tep: một tệp JSON. ?id&anh: một ảnh. */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams, id = q.get('id'); kichHang(500);
  if (!id) return NextResponse.json({ ds: dsViec().map(v => ({ ...v, nhatKy: v.nhatKy.slice(-1) })) });
  if (!idHopLe(id) || !layViec(id)) return loi('Không thấy việc này', 404);
  const tep = q.get('tep'), anh = q.get('anh');
  if (tep) { if (!TEP_JSON.has(tep)) return loi('Tên tệp không hợp lệ'); const d = await doc(id, tep); return d === null ? loi('Chưa có tệp này', 404) : NextResponse.json(d); }
  if (anh !== null) {
    if (!tenAnh(anh)) return loi('Tên ảnh không hợp lệ');
    const f = path.join('anh', anh); // mọi ảnh của việc nằm trong thư mục anh, kể cả ảnh bìa
    try { return new Response(new Uint8Array(await fs.readFile(path.join(THU_MUC_DC, id, f))), { headers: { 'content-type': anh.endsWith('.jpg') ? 'image/jpeg' : 'image/png', 'cache-control': 'no-store' } }); } catch { return loi('Chưa có ảnh này', 404); }
  }
  const [nguon, suKien, kichBan, soatSuThat, soatHinh, goi, deTai, chamPhim] = await Promise.all(['nguon.json', 'su-kien.json', 'kich-ban.json', 'soat-su-that.json', 'soat-hinh.json', 'goi.json', 'de-tai.json', 'cham-phim.json'].map(f => doc(id, f)));
  let anhCanh: string[] = []; try { anhCanh = (await fs.readdir(path.join(THU_MUC_DC, id, 'anh'))).filter(f => /^canh-\d{2}\.png$/.test(f)).sort(); } catch { /* chưa có */ }
  return NextResponse.json({ viec: layViec(id), sp: { deTai, nguon: (nguon as Nguon[] | null)?.map(n => ({ ...n, doan: n.doan.slice(0, 280) })) ?? null, suKien, kichBan, soatSuThat, soatHinh, chamPhim, goi, anhCanh } });
}
export async function POST(req: Request) {
  const q = new URL(req.url).searchParams;
  try {
    if (q.get('viec') === 'anh') { // Trang máy quay gửi ảnh từng cảnh lên
      const id = q.get('id'), ten = q.get('ten'); if (!idHopLe(id) || !layViec(id) || !tenAnh(ten)) return loi('Ảnh không hợp lệ');
      const du = Buffer.from(await req.arrayBuffer()); if (du.length > 8_000_000) return loi('Ảnh quá lớn');
      await fs.mkdir(path.join(THU_MUC_DC, id, 'anh'), { recursive: true }); await fs.writeFile(path.join(THU_MUC_DC, id, 'anh', ten), du); return NextResponse.json({ ok: true });
    }
    const b = await req.json().catch(() => null); if (!b || typeof b !== 'object') return loi('Thiếu nội dung');
    if (b.viec === 'them') {
      const k = kiemPhimMoi(b.phim); if (!k.ok) return NextResponse.json({ loi: ['Phim gốc không hợp lệ', ...k.loi] }, { status: 422 });
      if (!CONG_THUC[b.ma] && !(typeof b.kenh === 'string' && KENH[b.kenh])) return loi('Không có công thức này');
      const v = await themViec({ deTai: typeof b.deTai === 'string' ? b.deTai : '', goiY: typeof b.goiY === 'string' ? b.goiY : undefined, ma: String(b.ma ?? ''), kenh: typeof b.kenh === 'string' && KENH[b.kenh] ? b.kenh : undefined, tuyen: typeof b.tuyen === 'string' && b.tuyen ? b.tuyen : undefined, kho: ['16:9', '9:16', '1:1'].includes(b.kho) ? b.kho : undefined, cheDo: ['a', 'b', 'c'].includes(b.cheDo) ? b.cheDo : 'b', tran: Number(b.tran) || undefined, phim: k.phim });
      return NextResponse.json({ viec: v });
    }
    if (!idHopLe(b.id)) return loi('Thiếu mã việc');
    return NextResponse.json({ viec: await lenhViec(b.id, String(b.viec), { tram: Number.isInteger(b.tram) ? b.tram : undefined, tran: Number(b.tran) || undefined }) });
  } catch (e) { return loi((e as Error).message, 500); }
}
