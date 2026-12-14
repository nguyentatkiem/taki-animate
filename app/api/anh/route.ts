// Ảnh thật: ?q= tìm ảnh giấy phép mở, ?tep= trả ảnh đã tải; POST một ứng viên để tải về máy.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { ghiCong, giayPhepHopLe, TEP_ANH } from '@/lib/anh-that';
import { taiAnh, THU_MUC_ANH, timAnh } from '@/lib/may-chu/anh-that';

const loi = (chu: string, ma = 400) => NextResponse.json({ loi: [chu] }, { status: ma });
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams, tep = q.get('tep'), tim = q.get('q');
  if (tep) {
    if (!TEP_ANH.test(tep)) return loi('Tên ảnh không hợp lệ');
    try { return new Response(new Uint8Array(await fs.readFile(path.join(THU_MUC_ANH, tep))), { headers: { 'content-type': tep.endsWith('.png') ? 'image/png' : 'image/jpeg', 'cache-control': 'public, max-age=86400' } }); } catch { return loi('Chưa có ảnh này', 404); }
  }
  if (q.get('ds') !== null) { // ảnh đã tải về máy, kèm ghi công
    const ds = []; try { for (const f of (await fs.readdir(THU_MUC_ANH)).filter(f => TEP_ANH.test(f))) { try { const m = JSON.parse(await fs.readFile(path.join(THU_MUC_ANH, f + '.json'), 'utf8')); ds.push({ tep: f, tieuDe: m.tieuDe, trang: m.trang, gp: ghiCong(m.tacGia, m.giayPhep) }); } catch { ds.push({ tep: f, tieuDe: f, trang: '', gp: '' }); } } } catch { /* chưa có thư mục */ }
    return NextResponse.json({ ds });
  }
  if (!tim?.trim()) return loi('Thiếu cụm tìm');
  return NextResponse.json(await timAnh(tim.trim().slice(0, 80), 12));
}
const UngVien = z.object({ tieuDe: z.string().max(300), url: z.string().url().max(1000), trang: z.string().url().max(1000), tacGia: z.string().max(200), giayPhep: z.string().max(60), nguon: z.enum(['wikimedia', 'openverse']) });
export async function POST(req: Request) {
  const v = UngVien.safeParse(await req.json().catch(() => null)); if (!v.success) return loi('Ảnh gửi lên không hợp lệ');
  if (!/^https:\/\/(upload\.wikimedia\.org|live\.staticflickr\.com|[a-z0-9.-]*staticflickr\.com|[a-z0-9.-]*wikimedia\.org)\//.test(v.data.url)) return loi('Chỉ tải ảnh từ Wikimedia hoặc Flickr');
  if (!giayPhepHopLe(v.data.giayPhep)) return loi(`Giấy phép "${v.data.giayPhep}" không cho dùng lại`);
  try { const tep = await taiAnh(v.data); return NextResponse.json({ tep, gp: ghiCong(v.data.tacGia, v.data.giayPhep), gpNgan: ghiCong(v.data.tacGia, v.data.giayPhep, 18), trang: v.data.trang }); } catch (e) { return loi((e as Error).message, 502); }
}
