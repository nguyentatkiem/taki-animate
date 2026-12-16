// Nhân vật Flow: cảnh nhấn quay bằng Google Flow (nhân vật người thật "@Tôi"). Phần mềm KHÔNG tự mở Flow hay Chrome:
// nó soạn sẵn prompt cho từng cảnh, bạn tự tạo clip trên Flow, tải về rồi nhập vào cảnh. Clip được tách thành khung hình và tiếng để dựng như cảnh thường.
import { KHO } from './kho';
import type { TCanh, TPhim } from './schema';

export const FPS_CLIP = 15;
export const urlKhungClip = (ma: string, i: number) => `/api/clip?ma=${ma}&f=${i + 1}`;
/** Khung clip ứng với giây lt của cảnh (clip ngắn hơn cảnh thì đứng ở khung cuối). */
export const soKhungClip = (clip: NonNullable<TCanh['clip']>, lt: number) => Math.max(0, Math.min(clip.so - 1, Math.floor(lt * FPS_CLIP)));
/** Prompt Flow cho một cảnh: theo chuẩn video Flow của TAKI (giọng Bắc, mặt đủ sáng, bối cảnh không tối, 8 giây, khổ theo phim). */
export function promptFlow(p: TPhim, c: TCanh): string {
  const loi = c.loi.map(l => l[2].replace(/\*/g, '')).join(' '), cam = c.loi[0]?.[1] || 'tự nhiên', doc = p.kho === '9:16';
  return [
    `@Tôi đứng ${doc ? 'giữa khung dọc 9:16, nửa người' : 'lệch trái khung ngang 16:9, nửa người'}, nhìn thẳng ống kính, nói tự nhiên với cảm xúc ${cam}.`,
    `Bối cảnh sáng, gọn: ${(KHO.boiCanh[c.bc] as { ten?: string } | undefined)?.ten?.toLowerCase() ?? 'văn phòng'}, hợp với cảnh "${c.ten}". Ánh sáng ban ngày chiếu đều lên mặt, không ngược sáng, không cảnh tối.`,
    `Lời thoại tiếng Việt giọng Hà Nội (miền Bắc), nói đúng nguyên văn: "${loi}"`,
    `Thời lượng 8 giây. Máy quay đứng yên hoặc đẩy vào rất chậm. Không chữ trên hình, không logo, không nhạc nền.`,
  ].join('\n');
}
