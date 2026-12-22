import { promises as fs } from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { chamLai, chiTiet, docPhim, doiKieuNV, doiTenChuong, dsDuAn, dungLai, duyetDan, gopYCanh, guiSua, lamLaiDan, layDuAn, maHopLe, suaLoi, taoDuAn, THU_MUC_PD, tiepTuc, ungCanh, xoaDuAn, xuatPhim } from '@/lib/may-chu/phim-dai';
import { dongDoan } from '@/lib/may-chu/xuat';
import { demDuyet, KIEU_DAI, type KieuDai } from '@/lib/phim-dai';
import { DienVien } from '@/lib/schema';

export const maxDuration = 600;
const loi = (s: string, status = 400) => NextResponse.json({ loi: [s] }, { status });
const tenAnh = (s: string | null): s is string => !!s && /^[0-9a-f]{16}\.jpg$/.test(s);

/** Không tham số: danh sách. ?id: chi tiết kèm tên ảnh từng cảnh. ?id&phim: bản dựng. ?id&anh: ảnh cảnh. */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams, id = q.get('id');
  try {
    if (!id) return NextResponse.json({ ds: dsDuAn().map(d => ({ id: d.id, ten: d.ten, tt: d.tt, chu: d.chu, phut: d.phut, kieu: d.kieu, dai: d.dai, ...demDuyet(d) })) });
    if (!maHopLe(id)) return loi('Mã không hợp lệ');
    if (q.get('phim')) { layDuAn(id); const p = await docPhim(id); return p ? NextResponse.json(p) : loi('Phim chưa dựng', 404); }
    const anh = q.get('anh'); if (anh !== null) { if (!tenAnh(anh)) return loi('Tên ảnh không hợp lệ'); return new Response(new Uint8Array(await fs.readFile(path.join(THU_MUC_PD, id, 'anh', anh))), { headers: { 'content-type': 'image/jpeg' } }); }
    return NextResponse.json(await chiTiet(id));
  } catch (e) { return loi((e as Error).message, 404); }
}
export async function POST(req: Request) {
  const q = new URL(req.url).searchParams, viec = q.get('viec'), id = q.get('id') ?? '';
  try {
    if (viec === 'tao') {
      const b = await req.json(); const dv = Array.isArray(b.dienVien) ? b.dienVien.map((x: unknown) => DienVien.safeParse(x)).filter((k: { success: boolean }) => k.success).map((k: { data: unknown }) => k.data).slice(0, 6) : undefined;
      const d = await taoDuAn({ deTai: String(b.deTai ?? ''), kieu: (b.kieu in KIEU_DAI ? b.kieu : 'khampha') as KieuDai, phut: Number(b.phut), kho: ['16:9', '9:16', '1:1'].includes(b.kho) ? b.kho : '16:9', goi: String(b.goi || 'vien'), kieuNV: String(b.kieuNV || 'deo'), muc: b.muc === 'tiet' ? 'tiet' : 'can', duyetDan: b.duyetDan !== false, dienVien: dv });
      return NextResponse.json({ id: d.id });
    }
    if (!maHopLe(id)) return loi('Mã không hợp lệ'); layDuAn(id);
    if (viec === 'anh') { const ten = q.get('ten'); if (!tenAnh(ten)) return loi('Tên ảnh không hợp lệ'); const du = Buffer.from(await req.arrayBuffer()); if (du.length > 3_000_000) return loi('Ảnh quá lớn'); await fs.writeFile(path.join(THU_MUC_PD, id, 'anh', ten), du); return NextResponse.json({ ok: true }); }
    if (viec === 'doan') { const ten = q.get('ten') ?? ''; if (!/^[0-9a-f]{16}\.mp4$/.test(ten)) return loi('Tên đoạn không hợp lệ'); return NextResponse.json(await dongDoan(q.get('xuat') ?? '', path.join(THU_MUC_PD, id, 'doan', ten))); }
    const b = await req.json().catch(() => ({}));
    if (viec === 'duyetDan') await duyetDan(id, b.chuong);
    else if (viec === 'ung') await ungCanh(id, Array.isArray(b.ma) ? b.ma.map(String) : [], b.ung !== false);
    else if (viec === 'gopY') await gopYCanh(id, String(b.ma), String(b.chu ?? ''));
    else if (viec === 'guiSua') guiSua(id);
    else if (viec === 'suaLoi') await suaLoi(id, String(b.ma), Array.isArray(b.loi) ? b.loi.map(String) : []);
    else if (viec === 'lamLaiDan') lamLaiDan(id);
    else if (viec === 'chamLai') chamLai(id);
    else if (viec === 'tenChuong') doiTenChuong(id, Number(b.so), String(b.ten ?? ''));
    else if (viec === 'kieuNV') doiKieuNV(id, String(b.kieuNV ?? ''));
    else if (viec === 'xuat') xuatPhim(id);
    else if (viec === 'tiep') tiepTuc(id);
    else if (viec === 'dung') dungLai(id);
    else if (viec === 'xoa') { await xoaDuAn(id); return NextResponse.json({ ok: true }); }
    else return loi('Không rõ việc cần làm');
    return NextResponse.json(await chiTiet(id));
  } catch (e) { return loi((e as Error).message, 422); }
}
