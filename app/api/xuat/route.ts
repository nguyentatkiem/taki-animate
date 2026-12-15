import { kiemPhimMoi } from '@/lib/may-chu/kiem-moi';
import { createReadStream, promises as fs } from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { NextResponse } from 'next/server';
import { dongXuat, huyXuat, moXuat, themKhung, THU_MUC_XUAT } from '@/lib/may-chu/xuat';
import { chepRa, datNoiLuu, docNoiLuu, moThuMuc, thongTinNoiLuu } from '@/lib/may-chu/noi-luu';

export const maxDuration = 600;
const tenHopLe = (s: string | null): s is string => !!s && /^[a-z0-9-]{1,90}\.mp4$/.test(s);
/** ?tep= : trả tệp MP4 đã xuất (có hỗ trợ tua). Không tham số: danh sách các bản đã xuất, mới nhất trước. */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams, tep = q.get('tep');
  if (q.get('noiLuu')) return NextResponse.json(await thongTinNoiLuu());
  if (tep === null) { await fs.mkdir(THU_MUC_XUAT, { recursive: true }); const ds = []; for (const f of (await fs.readdir(THU_MUC_XUAT)).filter(f => f.endsWith('.mp4'))) { const s = await fs.stat(path.join(THU_MUC_XUAT, f)); ds.push({ tep: f, mb: Math.round(s.size / 104857.6) / 10, luc: s.mtimeMs }); } return NextResponse.json({ ds: ds.sort((a, b) => b.luc - a.luc).slice(0, 20) }); }
  if (!tenHopLe(tep)) return NextResponse.json({ loi: ['Tên tệp không hợp lệ'] }, { status: 400 });
  const duong = path.join(THU_MUC_XUAT, tep); let co; try { co = (await fs.stat(duong)).size; } catch { return NextResponse.json({ loi: ['Không tìm thấy tệp'] }, { status: 404 }); }
  const dau: Record<string, string> = { 'content-type': 'video/mp4', 'accept-ranges': 'bytes', ...(q.get('tai') ? { 'content-disposition': `attachment; filename="${tep}"` } : {}) };
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') ?? '');
  if (m && (m[1] || m[2])) { const tu = m[1] ? Number(m[1]) : Math.max(0, co - Number(m[2])), den = m[1] && m[2] ? Math.min(co - 1, Number(m[2])) : co - 1; if (tu > den || tu >= co) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${co}` } });
    return new Response(Readable.toWeb(createReadStream(duong, { start: tu, end: den })) as ReadableStream, { status: 206, headers: { ...dau, 'content-range': `bytes ${tu}-${den}/${co}`, 'content-length': String(den - tu + 1) } }); }
  return new Response(Readable.toWeb(createReadStream(duong)) as ReadableStream, { headers: { ...dau, 'content-length': String(co) } });
}
/** viec = mo: mở một việc xuất, trả về id. khung: gửi một lô ảnh JPEG nối liền nhau. dong: hết khung, ghép tiếng, trả kết quả. huy: bỏ. */
export async function POST(req: Request) {
  const q = new URL(req.url).searchParams, viec = q.get('viec'), id = q.get('id') ?? '';
  try {
    if (viec === 'mo') { const rong = Number(q.get('rong')), cao = Number(q.get('cao')), fps = Number(q.get('fps')); if (![rong, cao].every(n => Number.isInteger(n) && n >= 240 && n <= 2160 && n % 2 === 0) || ![24, 25, 30, 60].includes(fps)) return NextResponse.json({ loi: ['Cỡ hình hoặc số khung mỗi giây không hợp lệ'] }, { status: 400 }); return NextResponse.json({ id: moXuat(rong, cao, fps) }); }
    if (viec === 'khung') { const so = Number(q.get('so')); return NextResponse.json({ soKhung: await themKhung(id, Buffer.from(await req.arrayBuffer()), Number.isInteger(so) && so > 0 ? so : 0) }); }
    if (viec === 'moThuMuc') { const b = await req.json().catch(() => ({})); await moThuMuc(b?.goc ? THU_MUC_XUAT : await docNoiLuu()); return NextResponse.json({ ok: true }); }
    if (viec === 'datNoiLuu') { const b = await req.json().catch(() => ({})); await datNoiLuu(b?.duong); return NextResponse.json(await thongTinNoiLuu()); }
    if (viec === 'chep') { const b = await req.json().catch(() => ({})); return NextResponse.json({ duong: await chepRa(String(b?.tep ?? '')) }); }
    if (viec === 'huy') { await huyXuat(id); return NextResponse.json({ ok: true }); }
    if (viec === 'dong') { const k = kiemPhimMoi((await req.json().catch(() => null))?.phim); if (!k.ok) { await huyXuat(id); return NextResponse.json({ loi: ['Tệp phim gửi lên không hợp lệ', ...k.loi] }, { status: 422 }); } return NextResponse.json(await dongXuat(id, k.phim)); }
    return NextResponse.json({ loi: ['Không rõ việc cần làm'] }, { status: 400 });
  } catch (e) { return NextResponse.json({ loi: [(e as Error).message] }, { status: 500 }); }
}
