import { kiemPhimMoi } from '@/lib/may-chu/kiem-moi';
import { NextResponse } from 'next/server';
import { dungTuDeTai } from '@/lib/may-chu/cong-thuc';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { dsCongThucRieng, saoChepCongThuc, THU_MUC_CT, xoaCongThuc } from '@/lib/may-chu/sao-chep';

/** GET: công thức riêng đã tạo. ?anh=<mã>: bảng khung hình của video mẫu. */
export async function GET(req: Request) {
  const ma = new URL(req.url).searchParams.get('anh');
  if (ma) { if (!/^rieng-[a-z0-9-]{1,40}$/.test(ma)) return NextResponse.json({ loi: ['Mã không hợp lệ'] }, { status: 400 }); try { return new Response(new Uint8Array(await fs.readFile(path.join(THU_MUC_CT, ma + '.jpg'))), { headers: { 'content-type': 'image/jpeg' } }); } catch { return NextResponse.json({ loi: ['Chưa có ảnh'] }, { status: 404 }); } }
  return NextResponse.json({ ds: dsCongThucRieng() });
}
export async function DELETE(req: Request) {
  try { await xoaCongThuc(new URL(req.url).searchParams.get('ma') ?? ''); return NextResponse.json({ ok: true }); } catch (e) { return NextResponse.json({ loi: [(e as Error).message] }, { status: 400 }); }
}

export const maxDuration = 300;
/** POST { phim, ma, deTai }: dựng phim mới từ đề tài theo công thức. Phim gửi lên chỉ dùng để lấy đoàn diễn viên, khổ, phong cách. */
export async function POST(req: Request) {
  const q = new URL(req.url).searchParams;
  if (q.get('viec') === 'saoChep') { // thân là tệp video mẫu, tên tệp gửi ở ?ten=
    const du = Buffer.from(await req.arrayBuffer()); if (du.length < 1000) return NextResponse.json({ loi: ['Chưa có tệp video'] }, { status: 400 }); if (du.length > 300_000_000) return NextResponse.json({ loi: ['Video mẫu quá lớn, tối đa 300 MB'] }, { status: 413 });
    const tep = path.join(await fs.mkdtemp(path.join(os.tmpdir(), 'taki-mau-')), 'mau.bin');
    try { await fs.writeFile(tep, du); const r = await saoChepCongThuc(tep, q.get('ten') ?? 'video mẫu'); return NextResponse.json(r, { status: r.ma ? 200 : 422 }); }
    catch (e) { return NextResponse.json({ loi: [(e as Error).message] }, { status: 500 }); }
    finally { await fs.rm(path.dirname(tep), { recursive: true, force: true }); }
  }
  const than = await req.json().catch(() => null), k = kiemPhimMoi(than?.phim), deTai = typeof than?.deTai === 'string' ? than.deTai.trim().slice(0, 400) : '';
  if (!k.ok) return NextResponse.json({ loi: ['Tệp phim gửi lên không hợp lệ', ...k.loi] }, { status: 422 });
  if (!deTai) return NextResponse.json({ loi: ['Thiếu đề tài'] }, { status: 400 });
  try { const r = await dungTuDeTai({ ...k.phim, canh: k.phim.canh.map(({ tieng: _t, ...c }) => c) }, String(than.ma), deTai); return NextResponse.json(r, { status: r.phim ? 200 : 502 }); }
  catch (e) { return NextResponse.json({ loi: [(e as Error).message] }, { status: 500 }); }
}
