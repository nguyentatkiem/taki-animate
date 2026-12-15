// Tuyến nhân vật. GET: danh sách. POST {viec}:
//  'luu' {tuyen}: lưu tuyến sửa tay. 'dung' {moTa, kenh?}: Agent Dựng tuyến dựng tuyến mới từ mô tả.
//  'duyetNV' {ma, id}: nhận nhân vật mới vào tuyến. 'boNV' {ma, id}: bỏ nhân vật chờ duyệt.
//  'chamTap' {ma, tap, sao?, luotXem?}: bạn chấm tập (sao 1 đến 5, lượt xem thật) để tuyến học theo số thật.
//  'ghiSo' {ma, tap}: ghi lại một tập đã xong vào sổ (khi lần tự ghi bị lỗi).
// DELETE ?ma: xóa tuyến.
import { NextResponse } from 'next/server';
import { doc, layViec } from '@/lib/may-chu/day-chuyen';
import { docTuyen, dsTuyen, dungTuyen, giuTuyen, luuTuyen, xoaTuyen } from '@/lib/may-chu/tuyen';
import { KENH } from '@/lib/kenh';
import type { TPhim } from '@/lib/schema';

export const maxDuration = 300;
const loi = (s: string, st = 400) => NextResponse.json({ loi: [s] }, { status: st });

export async function GET() { return NextResponse.json({ ds: await dsTuyen() }); }

export async function POST(req: Request) {
  const b = await req.json().catch(() => null); if (!b || typeof b.viec !== 'string') return loi('Yêu cầu không hợp lệ');
  try {
    if (b.viec === 'luu') return NextResponse.json({ tuyen: await luuTuyen(b.tuyen) });
    if (b.viec === 'dung') {
      const moTa = typeof b.moTa === 'string' ? b.moTa.trim().slice(0, 800) : ''; if (moTa.length < 10) return loi('Mô tả tuyến quá ngắn');
      return NextResponse.json({ tuyen: await dungTuyen(moTa, typeof b.kenh === 'string' && KENH[b.kenh] ? b.kenh : undefined) });
    }
    const t = docTuyen(String(b.ma ?? '')); if (!t) return loi('Không thấy tuyến này', 404);
    if (b.viec === 'duyetNV' || b.viec === 'boNV') {
      const n = t.choDuyet.find(x => x.hoSo.id === b.id); if (!n) return loi('Không có nhân vật chờ duyệt này', 404);
      const choDuyet = t.choDuyet.filter(x => x !== n);
      return NextResponse.json({ tuyen: await luuTuyen({ ...t, choDuyet, nhanVat: b.viec === 'duyetNV' ? [...t.nhanVat, n.hoSo] : t.nhanVat }) });
    }
    if (b.viec === 'chamTap') {
      const so = t.so.map(x => (x.viec === b.tap ? { ...x, ...(Number.isInteger(b.sao) && b.sao >= 1 && b.sao <= 5 ? { sao: b.sao } : {}), ...(Number.isInteger(b.luotXem) && b.luotXem >= 0 ? { luotXem: b.luotXem } : {}) } : x));
      return NextResponse.json({ tuyen: await luuTuyen({ ...t, so }) });
    }
    if (b.viec === 'ghiSo') {
      const v = layViec(String(b.tap ?? '')); if (!v || v.tt !== 'xong') return loi('Việc chưa xong');
      const p = await doc<TPhim>(v.id, 'phim.json'); if (!p) return loi('Việc chưa có phim');
      return NextResponse.json(await giuTuyen(t.ma, { viec: v.id, ten: v.kq.ten ?? p.ten, buoc: v.buoc, diem: v.kq.diemPhim }, p));
    }
    return loi('Việc không hợp lệ');
  } catch (e) { return loi((e as Error).message, 500); }
}

export async function DELETE(req: Request) {
  try { await xoaTuyen(new URL(req.url).searchParams.get('ma') ?? ''); return NextResponse.json({ ok: true }); }
  catch (e) { return loi((e as Error).message); }
}
