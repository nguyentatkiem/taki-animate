// Agent Điều phối của phim 1 chạm: đọc câu chat của bạn, biết các kênh, các tuyến nhân vật (nấc kế tiếp, hướng Người giữ tuyến đề xuất,
// tập đã làm) và các phim gần đây; thiếu thông tin thật sự thì hỏi lại tối đa 2 câu (chỉ một lượt), còn lại ra 3 phương án có điểm ước.
import { goiAI, rutJson } from '../ai';
import { KENH } from '../kenh';
import { CONG_THUC } from '../mau-canh';
import { locDeXuat, nacTrongChat, timNac, type KetDeXuat, type TPhuongAn, type TTinChat } from '../mot-cham';
import { nacKe } from '../tuyen';
import { rutDo } from '../dong';
import type { TPhim } from '../schema';
import { modelCua } from './cau-hinh';
import { dsViec, themViec } from './day-chuyen';
import { docTuyen, dsTuyen } from './tuyen';

const HE_THONG = `Bạn là Agent Điều phối của xưởng phim hoạt hình giải thích ngắn TAKI Animate. Người dùng nói một câu, bạn biến thành phim.
Việc của bạn:
1. "hieu": một câu nói lại bạn hiểu người dùng muốn phim gì.
2. Nếu THIẾU THÔNG TIN THẬT SỰ (không đoán được nên làm cho kênh nào, hoặc không rõ chủ đề), ghi tối đa 2 câu hỏi ngắn vào "hoi" và để "phuongAn" rỗng. Đoán được hợp lý thì KHÔNG hỏi.
3. Còn lại: đúng 3 phương án khác hướng nhau. Mỗi phương án:
   - "ten": tên phim ngắn, gây tò mò, dưới 70 ký tự.
   - "deTai": đề tài để tra cứu, ngắn gọn dưới 100 ký tự, là cụm từ tìm kiếm được (không phải cả đoạn văn).
   - "goiY": góc kể và bài học, 1 đến 2 câu.
   - "kenh": mã kênh phù hợp nhất trong danh sách (bắt buộc nếu có kênh hợp).
   - "tuyen": mã tuyến nhân vật nếu phim nên là tập tiếp của tuyến đó; "nac": ghi đúng dạng "<tên nấc>: <tên tập>" như trong kế hoạch, ví dụ "Va vấp: Tăng gấp đôi tiền quảng cáo"; chỉ chọn nấc chưa làm; người dùng nêu tên nấc nào thì đi đúng nấc đó, không nêu thì mặc định là nấc kế tiếp (theo nấc kế tiếp hoặc hướng Người giữ tuyến đề xuất). Không hợp tuyến nào thì bỏ trống.
   - "nhanVat": tên các nhân vật xuất hiện (lấy đúng tên trong tuyến nếu dùng tuyến).
   - "cauMo": câu mở 3 giây đầu, dưới 60 ký tự, khiến người xem dừng lại.
   - "lyDo": vì sao phương án này đáng làm, một câu.
   - "diem": điểm bạn ƯỚC phim sẽ đạt thang 100 (móc mở, cảm xúc, giá trị, dễ hiểu, kêu gọi). Ước thật, không nể; đây là dự báo, không phải điểm chấm.
Trong "hieu", "hoi", "lyDo" gọi người dùng là "bạn", xưng "tôi". Viết phương án điểm ước cao nhất trước.
Luật: không trùng phim gần đây; với tuyến, đi đúng nấc, không tự nhảy nấc trừ khi người dùng chỉ định; không hứa thu nhập, không chê đối thủ đích danh, không dùng người thật hay nhân vật có bản quyền; ví dụ đúng ngành của người dùng.
Chỉ trả JSON: {"hieu":"","hoi":[],"phuongAn":[{"ten":"","deTai":"","goiY":"","kenh":"","tuyen":"","nac":"","nhanVat":[],"cauMo":"","lyDo":"","diem":0}]}`;

async function boiCanh(): Promise<string> {
  const tuyen = await dsTuyen(), gan = dsViec().slice(0, 12);
  const kenh = Object.entries(KENH).map(([k, x]) => `- ${k}: ${x.ten}. ${x.mo}. Công thức ${CONG_THUC[x.congThuc]?.ten}, khổ ${x.kho}. Gợi ý đề tài: ${x.goiYDeTai.join('; ')}`).join('\n');
  const tu = tuyen.map(t => { const ke = nacKe(t);
    return `- ${t.ma}: "${t.ten}" (kênh ${t.kenh ?? 'chưa gắn'}). ${t.moTa}\n  Nhân vật: ${t.nhanVat.map(n => `${n.dienVien.ten} (${n.dienVien.vai}; hiện tại: ${n.trangThai || 'chưa có'})`).join('; ')}\n` +
      `  Đã làm ${t.so.length} tập${t.so.length ? `, tập gần nhất: ${t.so[t.so.length - 1].ten}: ${t.so[t.so.length - 1].tomTat}` : ''}\n` +
      `  Nấc kế tiếp: ${ke >= 0 ? `${t.buoc[ke].nac}: ${t.buoc[ke].ten}. ${t.buoc[ke].muc}` : 'đã hết kế hoạch'}\n  Các nấc chưa làm: ${t.buoc.filter(b => !b.tap).map(b => `${b.nac}: ${b.ten}`).join(' | ') || 'không còn'}${t.deXuat.length ? `\n  Người giữ tuyến đề xuất: ${t.deXuat.join(' | ')}` : ''}`; }).join('\n');
  return `CÁC KÊNH:\n${kenh}\n\nCÁC TUYẾN NHÂN VẬT:\n${tu || '(chưa có)'}\n\nPHIM GẦN ĐÂY (không làm trùng):\n${gan.map(v => `- ${v.kq.ten ?? v.deTai}`).join('\n') || '(chưa có)'}`;
}

/** Một lượt chat: trả lời hiểu gì, câu hỏi (nếu thiếu và chưa hỏi lần nào) hoặc 3 phương án. */
export async function deXuat(chat: TTinChat[], ai: typeof goiAI = goiAI, giua?: (k: KetDeXuat) => void): Promise<KetDeXuat> {
  const daHoi = chat.some(t => t.ai), tuyen = await dsTuyen();
  const loi = `${await boiCanh()}\n\nHỘI THOẠI:\n${chat.map(t => `${t.ai ? 'Agent' : 'Người dùng'}: ${t.chu}`).join('\n')}${daHoi ? '\n\nBạn đã hỏi một lượt rồi: lần này KHÔNG hỏi nữa, phải ra đủ 3 phương án.' : ''}`;
  const kenh = new Set(Object.keys(KENH)), maTuyen = new Set(tuyen.map(t => t.ma)), loc = (d: unknown, xep = true) => locDeXuat(d, kenh, maTuyen, !daHoi, xep);
  const r = loc(rutJson(await ai(HE_THONG, loi, [], modelCua('chung'), { nhanh: true, ...(giua ? { dong: (chu: string) => { const d = rutDo(chu); if (d?.hieu) giua(loc(d, false)); } } : {}) })));
  const nguoi = chat.filter(t => !t.ai).map(t => t.chu).join(' ');
  for (const pa of r.phuongAn) { const t = tuyen.find(x => x.ma === pa.tuyen); const n = t && nacTrongChat(t.buoc, nguoi); if (n) pa.nac = n; }
  if (!r.hoi.length && !r.phuongAn.length) throw new Error('Agent Điều phối chưa ra phương án hợp lệ, bạn gửi lại câu khác thử');
  return r;
}

/** Giao một phương án cho dây chuyền. Phương án theo tuyến thì đoàn diễn viên, giọng, cách đọc tên lấy theo tuyến. */
export async function giaoPhuongAn(pa: TPhuongAn, phim: TPhim, cheDo: 'a' | 'b') {
  const k = pa.kenh ? KENH[pa.kenh] : undefined, tu = pa.tuyen ? docTuyen(pa.tuyen) : null;
  return themViec({ deTai: pa.deTai, goiY: [pa.ten, pa.goiY, pa.cauMo ? `Câu mở gợi ý: ${pa.cauMo}` : ''].filter(Boolean).join('. ').slice(0, 200), ma: k?.congThuc ?? 'kinhdoanh60', kenh: pa.kenh, tuyen: pa.tuyen, buoc: tu ? timNac(tu.buoc, pa.nac) : undefined, uoc: pa.diem || undefined, cheDo, phim });
}
