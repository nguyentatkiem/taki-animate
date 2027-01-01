import { promises as fs } from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { bia3D, cham3D, chiTiet3D, docAnhNV, docPhim3D, doiChat3D, dsNV, dung3D, kiem3D, lay3D, luuNV, maHopLe3D, nvCuaPhim, suaKB3D, tao3D, THU_MUC_3D, tiep3D, tomTat3D, vietLai3D, xoa3D, xoaNV, xuat3D, xuatDA3D } from '@/lib/may-chu/phim-3d';
import { KIEU_3D, type Kieu3D } from '@/lib/phim-3d';
import { TEN_CHAT3 } from '@/lib/ba-chieu/ten';
import { dsGiongRieng } from '@/lib/may-chu/giong';
import { dongDoan } from '@/lib/may-chu/xuat';

export const maxDuration = 600;
const loi = (s: string, status = 400) => NextResponse.json({ loi: [s] }, { status });
const laAnh = (s: string | null): s is string => !!s && /^[0-9a-f]{16}\.jpg$/.test(s);

/** Không tham số: danh sách. ?id: chi tiết. ?id&phim: bản dựng. ?id&anh: ảnh cảnh. ?id&bia: ảnh bìa. */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams, id = q.get('id');
  try {
    const nv = q.get('nv'); if (nv && !id) return new Response(new Uint8Array(await docAnhNV(nv)), { headers: { 'content-type': 'image/jpeg', 'cache-control': 'no-cache' } });
    if (q.get('giong')) return NextResponse.json({ giong: await dsGiongRieng() });
    if (!id) return NextResponse.json({ ds: tomTat3D(), nv: await dsNV() });
    if (!maHopLe3D(id)) return loi('Mã không hợp lệ');
    if (q.get('doan')) return NextResponse.json({ nv: nvCuaPhim(id) });
    if (q.get('phim')) { lay3D(id); const p = await docPhim3D(id); return p ? NextResponse.json(p) : loi('Phim chưa dựng', 404); }
    if (q.get('bia')) return new Response(new Uint8Array(await bia3D(id)), { headers: { 'content-type': 'image/jpeg', 'cache-control': 'private, max-age=60' } });
    const anh = q.get('anh'); if (anh !== null) { if (!laAnh(anh)) return loi('Tên ảnh không hợp lệ'); return new Response(new Uint8Array(await fs.readFile(path.join(THU_MUC_3D, id, 'anh', anh))), { headers: { 'content-type': 'image/jpeg' } }); }
    const khung = q.get('khung'); if (khung !== null) { const bo = q.get('bo') ?? ''; if (!/^\d{5}$/.test(khung) || !/^[0-9a-f]{16}$/.test(bo)) return loi('Tên khung không hợp lệ'); return new Response(new Uint8Array(await fs.readFile(path.join(THU_MUC_3D, id, 'khung', bo, `${khung}.jpg`))), { headers: { 'content-type': 'image/jpeg', 'cache-control': 'no-store' } }); }
    return NextResponse.json(await chiTiet3D(id));
  } catch (e) { return loi((e as Error).message, 404); }
}
export async function POST(req: Request) {
  const q = new URL(req.url).searchParams, viec = q.get('viec'), id = q.get('id') ?? '';
  try {
    if (viec === 'tao') { const b = await req.json(), d = await tao3D({ kieu: b.kieu in KIEU_3D ? (b.kieu as Kieu3D) : 'doithuong', deTai: String(b.deTai ?? ''), giay: Number(b.giay), kho: b.kho === '16:9' ? '16:9' : '9:16', phuDe: !!b.phuDe, chat: b.chat in TEN_CHAT3 ? String(b.chat) : undefined, them: b.them ? String(b.them) : undefined, treo: !!b.treo, noi: maHopLe3D(b.noi) ? b.noi : undefined, kb: b.kb ? String(b.kb).slice(0, 40000) : undefined, theLoai: b.theLoai ? String(b.theLoai) : undefined, dang: b.dang === 'tron' || b.dang === 'nguoi' ? b.dang : undefined, doan: Array.isArray(b.doan) ? b.doan : undefined, nhom: b.nhom ? String(b.nhom) : undefined, ghim: Array.isArray(b.ghim) ? b.ghim.map(String) : undefined }); return NextResponse.json({ id: d.id }); }
    if (viec === 'luuNV') { const b = await req.json(); return NextResponse.json({ nv: await luuNV(b.nv, b.anh) }); }
    if (viec === 'xoaNV') return NextResponse.json({ nv: await xoaNV((await req.json()).ma) });
    if (!maHopLe3D(id)) return loi('Mã không hợp lệ'); lay3D(id);
    if (viec === 'anh') { const ten = q.get('ten'); if (!laAnh(ten)) return loi('Tên ảnh không hợp lệ'); const du = Buffer.from(await req.arrayBuffer()); if (du.length > 3_000_000) return loi('Ảnh quá lớn'); await fs.writeFile(path.join(THU_MUC_3D, id, 'anh', ten), du); return NextResponse.json({ ok: true }); }
    if (viec === 'doan') { const ten = q.get('ten') ?? ''; if (!/^[0-9a-f]{16}\.mp4$/.test(ten)) return loi('Tên đoạn không hợp lệ'); return NextResponse.json(await dongDoan(q.get('xuat') ?? '', path.join(THU_MUC_3D, id, 'doan', ten))); }
    const b = await req.json().catch(() => ({}));
    if (viec === 'suaKB') suaKB3D(id, String(b.kb ?? '').slice(0, 40000));
    else if (viec === 'cham') cham3D(id);
    else if (viec === 'kiem') kiem3D(id);
    else if (viec === 'chat') doiChat3D(id, String(b.chat ?? ''), b.dang ? String(b.dang) : undefined);
    else if (viec === 'vietLai') vietLai3D(id, String(b.gopY ?? ''));
    else if (viec === 'xuat') xuat3D(id);
    else if (viec === 'dienAnh') xuatDA3D(id);
    else if (viec === 'tiep') tiep3D(id);
    else if (viec === 'dung') dung3D(id);
    else if (viec === 'xoa') { await xoa3D(id); return NextResponse.json({ ok: true }); }
    else return loi('Không rõ việc cần làm');
    return NextResponse.json(await chiTiet3D(id));
  } catch (e) { return loi((e as Error).message, 422); }
}
