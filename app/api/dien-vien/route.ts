import { NextResponse } from 'next/server';
import { z } from 'zod';
import { goiAI, HE_THONG_CHAM, HE_THONG_TAO_VAI, nguonAI, rutJson, tachAnh } from '@/lib/ai';
import { DienVien, type TDienVien } from '@/lib/schema';
import { modelCua } from '@/lib/may-chu/cau-hinh';

export const maxDuration = 300;
const diem = (toiDa: number) => z.coerce.number().transform(v => Math.round(Math.max(0, Math.min(toiDa, v)) * 2) / 2);
const Bang = z.object({ giong: diem(4), dauHieu: diem(2), hinh: diem(2), ro: diem(2), nhanXet: z.string().default('').transform(v => v.slice(0, 300)) });
const gon = (d: TDienVien) => { const { bang: _b, diem: _d, ...r } = d; return r; };
const maMoi = (goc: string, da: Set<string>) => { let m = goc.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) || 'vai'; for (let i = 2; da.has(m); i++) m = `${m.replace(/-\d+$/, '')}-${i}`; return m; };

/** che = "tao": điền hồ sơ diễn viên từ ảnh hoặc mô tả. che = "cham": chấm hình đã vẽ theo thang 10. */
export async function POST(req: Request) {
  const than = await req.json().catch(() => null), t0 = Date.now(), chung = () => ({ nguon: nguonAI(), giay: Math.round((Date.now() - t0) / 100) / 10 });
  try {
    if (than?.che === 'cham') {
      const hinh = tachAnh(than.anh), goc = tachAnh(than.anhGoc), hs = DienVien.safeParse(than.hoSo);
      if (!hinh || !hs.success) return NextResponse.json({ loi: ['Thiếu ảnh nhân vật hoặc hồ sơ không hợp lệ'] }, { status: 400 });
      const nhac = `HỒ SƠ: ${JSON.stringify(gon(hs.data))}\nDẤU HIỆU NHẬN DẠNG: ${(Array.isArray(than.dauHieu) ? than.dauHieu : []).join(', ') || 'không ghi'}\n${goc ? 'Ảnh đầu là ảnh gốc, ảnh sau là nhân vật đã vẽ.' : `Không có ảnh gốc. MÔ TẢ GỐC: ${hs.data.mo || hs.data.vai || 'không có'}`}\nHãy chấm.`;
      const tho = await goiAI(HE_THONG_CHAM, nhac, goc ? [goc, hinh] : [hinh], modelCua('nhin')), b = Bang.safeParse(rutJson(tho));
      if (!b.success) console.warn('[dien-vien] bảng điểm sai dạng:', tho.slice(0, 400));
      if (!b.success) return NextResponse.json({ ...chung(), loi: ['AI trả bảng điểm sai dạng'] }, { status: 502 });
      return NextResponse.json({ ...chung(), bang: { ...b.data, nguon: goc ? 'so với ảnh gốc' : 'so với mô tả' }, diem: b.data.giong + b.data.dauHieu + b.data.hinh + b.data.ro });
    }
    if (than?.che === 'tao') {
      const anh = than.anh ? tachAnh(than.anh) : null, moTa = typeof than.moTa === 'string' ? than.moTa.trim().slice(0, 600) : '';
      if (than.anh && !anh) return NextResponse.json({ loi: ['Ảnh phải là PNG, JPEG hoặc WEBP và nhỏ hơn 3 MB'] }, { status: 400 });
      if (!anh && !moTa) return NextResponse.json({ loi: ['Cần một ảnh hoặc một câu mô tả'] }, { status: 400 });
      const doan = z.array(DienVien).max(30).safeParse(than.doan ?? []), co = doan.success ? doan.data : [], cu = DienVien.safeParse(than.hoSoCu);
      let loiTruoc = '';
      for (let lan = 1; lan <= 2; lan++) {
        const nhac = `ĐOÀN ĐANG CÓ (phải khác rõ): ${co.filter(d => d.id !== (cu.success ? cu.data.id : '')).map(d => `${d.ten}: áo ${d.ao}, tóc ${d.kieu ?? 'ngan'}, ${d.pk ?? 'khong'}`).join(' | ') || 'chưa có ai'}
${moTa ? `MÔ TẢ: ${moTa}\n` : ''}${anh ? 'Ảnh gửi kèm là ảnh gốc của nhân vật.\n' : ''}${cu.success && than.nhanXet ? `HỒ SƠ LẦN TRƯỚC: ${JSON.stringify(gon(cu.data))}\nNHẬN XÉT LẦN CHẤM TRƯỚC: ${String(than.nhanXet).slice(0, 300)}\n` : ''}${loiTruoc ? `LẦN TRẢ LỜI TRƯỚC BỊ TỪ CHỐI VÌ: ${loiTruoc}\n` : ''}Hãy điền bảng tham số.`;
        const tho = rutJson(await goiAI(HE_THONG_TAO_VAI, nhac, anh ? [anh] : [], anh ? modelCua('nhin') : undefined)) as { dienVien?: Record<string, unknown>; canhBao?: unknown; ghiChu?: unknown };
        const da = new Set(co.map(d => d.id)), id = cu.success ? cu.data.id : maMoi(String(tho.dienVien?.id ?? tho.dienVien?.ten ?? 'vai'), da);
        const k = DienVien.safeParse({ ...tho.dienVien, id, mo: tho.dienVien?.mo ?? moTa.slice(0, 200) });
        if (k.success) return NextResponse.json({ ...chung(), lan, dienVien: k.data, canhBao: typeof tho.canhBao === 'string' ? tho.canhBao.slice(0, 300) : '', ghiChu: typeof tho.ghiChu === 'string' ? tho.ghiChu.slice(0, 300) : '' });
        loiTruoc = k.error.issues.slice(0, 6).map(i => `${i.path.join('.')}: ${i.message}`).join('; ');
        console.warn('[dien-vien] hồ sơ AI trả bị từ chối lần', lan, loiTruoc);
      }
      return NextResponse.json({ ...chung(), loi: ['AI điền hồ sơ sai hai lần: ' + loiTruoc] }, { status: 502 });
    }
    return NextResponse.json({ loi: ['Thiếu chế độ'] }, { status: 400 });
  } catch (e) { return NextResponse.json({ loi: [(e as Error).message] }, { status: 500 }); }
}
