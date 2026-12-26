import { z } from 'zod';
import { goiAI, rutJson } from '../ai';
import { HINH_DONG } from '../hinh-dong';
import { MAU_CANH } from '../mau-canh';
import { kiemPhim, tongGiay, type TCanh } from '../schema';
import { khungTuTemplate, type TTemplate } from '../template';

const Doan = z.object({ canh: z.array(z.object({
  so: z.number().int(), ten: z.string().trim().min(1).max(40),
  loi: z.array(z.string().trim().min(1).max(180)).min(1).max(4),
  muc: z.array(z.object({ t: z.string().trim().min(1).max(60), v: z.string().max(18).optional() })).max(6).default([]),
})) });
const quyTac = `Viết bằng tiếng Việt theo đề tài mới, cho một đoạn liên tục trong phim hoạt hình. Giữ thứ tự, số cảnh, vai nói và số ô hình của từng cảnh. Chỉ thay nội dung. Nhãn ví dụ mô tả chức năng cảnh, không sao chép đề tài mẫu. Mỗi lời đọc tự nhiên tối đa 3,5 tiếng/giây, chia thời lượng cho các vai. Chữ trên hình ngắn, khớp lời, không lặp tên cảnh. Không dùng nhân vật có bản quyền, người nổi tiếng, lời trích hoặc số liệu bịa đặt. Nếu dùng ví dụ giả định, nói rõ đây là minh họa.
Trả JSON {"canh":[{"so":1,"ten":"Tên cảnh mới","loi":["Câu thứ nhất"],"muc":[{"t":"Nhãn","v":"Số hoặc ghi chú"}]}]}. Viết đúng một câu mỗi lượt trong danh sách người nói. Mỗi ô có trường v trong mẫu phải có v trong kết quả. Không có ô thì trả muc rỗng.`;

/** Khóa bố cục trước khi viết, giới hạn mỗi yêu cầu và truyền lại mạch truyện giữa các đoạn. */
export async function vietTheoKhung(t: TTemplate, deTai: string, viet = goiAI) {
  const batDau = Date.now(), r = khungTuTemplate(t);
  if (!r.ok) return { loi: r.loi };
  const p = r.phim, canh: TCanh[] = [];
  const phan = [...new Set(t.canh.map(c => c.phan))], vai = p.dienVien.map(d => [d.ten, d.vai]);
  let lan = 0;
  for (let a = 0; a < p.canh.length; a += 15) {
    const nhom = p.canh.slice(a, a + 15);
    const mau = nhom.map((c, j) => ({
      so: a + j + 1, phan: t.canh[a + j].phan, goiY: c.ten, giay: c.dai,
      noi: c.loi.map(l => p.dienVien.find(d => d.id === l[0])?.ten),
      o: c.hinh?.hd ? HINH_DONG[c.hinh.hd].o : MAU_CANH[c.mau].o, muc: c.hinh?.muc ?? [],
    }));
    let loi = '';
    for (let thu = 0; thu < 2; thu++) {
      lan++;
      const nhac = JSON.stringify({ deTai, vai, phan, tong: p.canh.length, daViet: canh.map(c => c.ten),
        noiTiep: canh.slice(-2).flatMap(c => c.loi.map(l => l[2])), mau, loi });
      const raw = await viet(quyTac, nhac);
      try {
        const ds = Doan.parse(rutJson(raw)).canh;
        if (ds.length !== nhom.length) throw Error('Cần đúng ' + nhom.length + ' cảnh');
        const moi = nhom.map((c, j): TCanh => {
          const v = ds[j], m = mau[j];
          if (v.so !== m.so || v.loi.length !== c.loi.length || v.muc.length !== m.muc.length ||
              m.muc.some((o, i) => o.v && !v.muc[i].v?.trim())) throw Error('Kiểm tra thứ tự, lời và ô hình ở cảnh ' + m.so);
          return { ...c, ten: v.ten, loi: c.loi.map(([id, cx], i) => [id, cx, v.loi[i]]),
            chu: c.chu.map(u => ({ ...u, t: v.ten })), ...(c.hinh ? { hinh: { ...c.hinh, muc: v.muc } } : {}) };
        });
        canh.push(...moi);
        break;
      } catch (e) {
        loi = (e as Error).message.slice(0, 350);
        if (thu) return { loi: [`Không điền được cảnh ${a + 1}–${a + nhom.length}. ${loi}`] };
      }
    }
  }
  const k = kiemPhim({ ...p, ten: deTai.slice(0, 120), canh });
  if (!k.ok) return { loi: k.loi };
  return { phim: k.phim, lan, giay: Math.round((Date.now() - batDau) / 1000), dai: +tongGiay(k.phim).toFixed(1),
    lech: [], soCanh: canh.length, khopMau: canh.length, soCanhTpl: t.canh.length };
}
