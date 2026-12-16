// Clip Flow: POST thân là tệp MP4 (tối đa 150 MB) để nhập; GET ?ma=&f= trả khung hình thứ f.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { MA_CLIP, nhapClip, THU_MUC_CLIP } from '@/lib/may-chu/flow';

const loi = (chu: string, ma = 400) => NextResponse.json({ loi: [chu] }, { status: ma });
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams, ma = q.get('ma') ?? '', f = Number(q.get('f'));
  if (!MA_CLIP.test(ma) || !Number.isInteger(f) || f < 1 || f > 9999) return loi('Tham số không hợp lệ');
  try { return new Response(new Uint8Array(await fs.readFile(path.join(THU_MUC_CLIP, ma, `f${String(f).padStart(4, '0')}.jpg`))), { headers: { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=86400' } }); } catch { return loi('Không có khung này', 404); }
}
export async function POST(req: Request) {
  const buf = Buffer.from(await req.arrayBuffer()); if (!buf.length) return loi('Chưa gửi tệp'); if (buf.length > 150 * 1024 * 1024) return loi('Tệp quá 150 MB');
  try { return NextResponse.json(await nhapClip(buf)); } catch (e) { return loi((e as Error).message, 422); }
}
