// Kịch bản kể chuyện tự viết sẵn, khớp với câu gợi ý của thể loại: bấm là dựng, không tốn token.
import { danDoanMau } from './nhan-vat-3d';
const M: Record<string, { giay: number; vai: string[]; kb: string }> = {
  'Cái giếng làng trả lại mọi thứ người ta ném xuống': { giay: 120, vai: ['lanh', 'tieu', 'tien'], kb: `TÊN: Cái giếng không giữ gì cho riêng ai
CAPTION: Giếng làng vá mọi thứ, trừ thứ ta muốn giấu. Bạn từng gọi vọng xuống giếng chưa? #cotichmoi #giengcu #hoathinh3d #truyenviet

CẢNH gieng sang | lanh; tieu; tien | NHÃN Làng Đá Rêu
dan: Chiếc rìu mẻ rơi xuống giếng hôm qua, sáng nay tự nổi lên, sáng loáng.
tieu (ngạc nhiên): Rìu của tôi! Hôm qua nó còn mẻ một góc mà!
tien (hiền): Giếng này thế đấy. Đồ hỏng ném xuống, sáng sau nó trả đồ lành.
tien (nghiêm): Chỉ cấm một điều. Đừng ném xuống thứ con muốn giấu.
lanh (nghi ngờ): Lỡ ném thì sao hả ông?
tien (nghiêm): Nó nói toang ra trước cả làng. Muốn nó vá nữa, phải trả bằng thứ quý nhất.

CẢNH gieng ngay | lanh
dan: Quang gánh bà cụ xóm dưới gãy đôi, Lành mang ra giếng giúp. Gãy đi, lành về, một đêm là xong.
dan (vui): Hôm sau quang gánh lành lặn, bà dúi nắm xôi nóng, cô cười tươi như hoa.

CẢNH nhatranh dem | lanh | NHÃN Mùa đông năm ấy
dan (buồn): Mẹ mất, để lại cho Lành một cái chum gạo và một mái nhà dột.
dan: Chum nứt, lần này cô thả xuống giếng cho mình. Nước khép lại, đêm dài chưa qua.
dan (vui): Chum lành như cũ, cô cười suốt lối về.

CẢNH choxua ngay | lanh; tieu | NHÃN Phiên chợ Tết
dan: Hôm phiên chợ, chàng Tiều gửi Lành giữ cái bát cổ của mẹ.
tieu (dặn dò): Mẹ tôi chỉ còn để lại mỗi cái bát này.
dan (hốt hoảng): Chàng vừa đi khuất, Lành trượt tay. Cái bát vỡ làm đôi.
dan (lo): Cô giấu hai mảnh vào vạt áo. Chàng quay lại hỏi, cô cúi mặt.
lanh (sợ): Em để quên ở nhà rồi anh ạ.

CẢNH gieng dem suong | lanh
dan (lo): Đêm đó, Lành gói hai mảnh bát, thả xuống giếng. Lòng nặng như đá, tay run như lá.
lanh (thì thầm): Giếng ơi, bát là tôi làm vỡ. Giếng giữ kín giùm tôi.
dan: Nước im như tờ, giếng nín như mơ.

CẢNH gieng sang | lanh; tieu | NHÃN Sáng hôm sau
dan: Cả làng đứng quanh giếng chờ gánh nước.
dan (ngạc nhiên): Gàu kéo lên, hai mảnh bát vỡ còn nguyên, nằm im như đá.
dan (sốc): Rồi đáy giếng vọng lên giọng Lành, nghe rõ mồn một, cả làng nghe cùng.
lanh (thì thầm): Bát là tôi làm vỡ. Giếng giữ kín giùm tôi.
tieu (buồn): Bát vỡ, tôi tiếc một ngày. Em nói dối, tôi buồn lâu hơn.

CẢNH nhatranh hoanghon | lanh
dan: Lành ngồi nhìn cái chum, kỷ vật duy nhất của mẹ.
dan (buồn): Cô lau nó thật sạch, rồi vác ra giếng.

CẢNH gieng ngay | lanh; tieu
lanh (nghẹn): Bát là em làm vỡ. Em sợ nên nói dối anh.
dan (buồn): Trước cả làng, cô thả hai mảnh bát theo cái chum của mẹ.
dan (buồn): Chum đi không về, bát về liền lại, còn vệt nứt mờ.
tieu (dịu): Em nói thật rồi, tôi hết buồn.
dan (nhẹ nhõm): Từ đó, mỗi mùa gặt, chàng gánh gạo sang, rót vào cái bát vá, đặt đúng chỗ chum xưa.

CẢNH gieng hoanghon | tien; lanh | NHÃN Đến tận bây giờ
dan: Chiếc rìu từng mẻ, nay treo trên thành giếng.
dan: Ngay cạnh nó, đá cũng nứt một vệt, y như vệt trên cái bát.
dan (nhẹ): Ai gánh nước ngang, sờ vào vệt ấy, lại thấy muốn nói thật.` },
  'Chàng tiều phu nhặt được chiếc rìu biết nói thật': { giay: 120, vai: ['tieu', 'tien', 'lanh'], kb: `TÊN: Chiếc rìu biết nói thật
CAPTION: Rìu trả lời đúng mọi câu, chỉ có một câu không được hỏi. Bạn có dám hỏi câu ấy không? #cotichmoi #truyenrung #hoathinh3d #truyenviet

CẢNH rung sang | tieu | NHÃN Bìa rừng, sớm mùa thu
dan: Dưới dốc Đá Mài, chàng Tiều vừa bổ một nhát thì chiếc rìu lên tiếng.
dan (thì thầm): Chưa ai hỏi, rìu đã bảo cây này ruột rỗng, chém nữa là đổ trúng chàng.
dan (hốt hoảng): Chàng nhảy lùi lại. Cái cây đổ rầm đúng chỗ vừa đứng.
tieu (sốc): Rìu nhặt bên suối mà biết nói à?

CẢNH rung ngay | tieu; tien
dan: Rìu ngân lên, sương tan dần. Ông cụ ngồi trên gốc cây, cười.
tien (hiền): Rìu của ta đánh rơi đấy. Hỏi gì nó cũng nói thật.
tien (nghiêm): Chỉ cấm một điều. Hỏi nó về chính con, cả làng nghe thấy, rồi nó câm mãi.
tieu (cười): Tưởng gì, chuyện ấy con chẳng hỏi.

CẢNH gieng ngay | tieu; lanh
dan: Trên đường về, Lành đang tựa trụ ròng rọc, kéo gàu nước.
dan: Chàng gõ rìu vào trụ, hỏi có chắc không.
dan (thì thầm): Rìu đáp, chân trụ mục rồi.
tieu (hoảng): Lành, buông ra!
dan (sợ): Chàng kéo tay Lành lùi lại. Trụ gãy đôi, gàu và dây rơi tõm xuống giếng.
lanh (nhẹ nhõm): Không có anh thì em rơi theo gàu rồi.

CẢNH rung hoanghon | tieu | NHÃN Ba tháng sau
dan: Lần này, chàng hỏi cho riêng mình. Cây nào gỗ quý nhất?
dan: Rìu chỉ mấy cây lim già chắn gió sau làng. Chàng đốn dần, mỗi đêm mưa giông một cây, đến cây cuối cùng.
dan (tham): Chàng lấp gốc bằng lá, không để ai thấy.
dan (lo): Rồi nhà gỗ của chàng mọc lên. Làng hỏi, chàng bảo cây đổ do gió.

CẢNH choxua ngay | tieu; lanh
dan: Phiên chợ, người ta xì xào. Chàng giơ chiếc rìu lên cao cho mọi người im.
tieu (tự hào): Rìu của tôi, chắc nó nói đỡ cho tôi. Rìu ơi, tôi có phải kẻ gian không?
dan (sững sờ): Giọng rìu vang khắp làng, ai trong nhà cũng nghe.
dan (nghiêm): Anh là kẻ chặt trộm cây che gió của làng.
lanh (buồn): Anh Tiều, sao anh bảo là do gió?

CẢNH lang dem giong | tieu; lanh | NHÃN Đêm gió lớn
dan (buồn): Từ hôm ấy, chàng gõ cửa nhà ai, nhà ấy cài then.
dan (hốt hoảng): Rồi bão thật kéo về. Không còn cây chắn, mái tranh bay từng tấm.
lanh (khóc): Nhà em sập rồi!
tieu (hối hận): Rìu ơi, tôi phải làm sao?
dan (buồn): Rìu lặng thinh. Câu cấm đã hỏi, nó câm mãi rồi.

CẢNH lang sang | tieu; lanh
dan: Sáng ra, chàng đứng trước ngôi nhà gỗ của mình rất lâu.
dan: Rồi chàng tự tay vung rìu, dỡ từng cây cột.
tieu (nghẹn): Gỗ này của làng, tôi trả lại làng.
dan (nhẹ nhõm): Cột nhà chàng thành cột cho ba mái tranh mới.

CẢNH nhatranh hoanghon | tieu; lanh
dan: Chàng dọn vào túp lều cũ, treo chiếc rìu lên vách.
lanh (dịu dàng): Giờ anh muốn biết mình thế nào thì hỏi ai?
tieu (cười): Thì hỏi em. Em nói thật, đau anh cũng nghe.

CẢNH lang sang | tieu | NHÃN Đến tận bây giờ
dan: Mùa xuân, chàng trồng lại hàng cây, cắm cán rìu xuống làm cọc.
dan (ngạc nhiên): Cái cán gỗ ấy bén rễ, lớn thành cây đa rỗng ruột.
dan (nhẹ): Ai nói dối dưới gốc đa, nghe gió rít trong thân cây già.` },
};
export interface TruyenMau { giay: number; kb: string }
export const truyenMau = (goi: string): TruyenMau | null => { const m = Object.hasOwn(M, goi) ? M[goi] : null; return m ? { giay: m.giay, kb: danDoanMau(m.kb, m.vai) } : null; };
export const TRUYEN_MAU = Object.keys(M);
