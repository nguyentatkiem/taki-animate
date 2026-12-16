// Tab Skill: kho luật viết nạp được cho agent. Mỗi skill là vài luật ngắn gắn với một vai (Biên kịch hay Viết gói đăng bài).
// Bật skill nào thì luật của skill đó được nối vào lời nhắc của agent ở mọi phim. Bạn sửa, thêm, tắt được.
import { z } from 'zod';

export const VAI_SKILL = { bienkich: 'Biên kịch', dangbai: 'Viết gói đăng bài' } as const;
export type VaiSkill = keyof typeof VAI_SKILL;
export const Skill = z.object({
  ma: z.string().regex(/^[a-z0-9-]{1,40}$/), ten: z.string().min(1).max(80), mo: z.string().max(300).default(''),
  vai: z.enum(['bienkich', 'dangbai']), luat: z.array(z.string().min(3).max(300)).min(1).max(12), bat: z.boolean().default(true),
});
export type TSkill = z.infer<typeof Skill>;
/** Skill có sẵn: rút từ góp ý giám khảo và guardrails nội dung TAKI. */
export const SKILL_MAU: TSkill[] = [
  { ma: 'mo-dau-3-giay', ten: 'Mở đầu 3 giây', mo: 'rút từ các lần giám khảo chấm mở đầu, 15 và 16/12/2026', vai: 'bienkich', bat: true, luat: [
    'Câu 1 do nhân vật chính nói, tối đa 13 tiếng, nêu mâu thuẫn bằng một con số hoặc một tin nhắn cụ thể.',
    'Cảnh 1 có vật mang mâu thuẫn (con số, tin nhắn, hoá đơn) cùng khung với nhân vật, không để người dẫn mở phim.',
    'Con số ở cảnh 1 đặt cạnh một thứ đối lập (ví dụ "sổ đủ đơn" cạnh "tiền thiếu") để người lướt hiểu trong 1 giây.'] },
  { ma: 'mau-hinh-dung-nghia', ten: 'Mẫu hình đúng nghĩa', mo: 'tránh lỗi dùng sai thẻ, giám khảo trừ điểm hình', vai: 'bienkich', bat: true, luat: [
    'Thẻ "Trước và sau" chỉ dùng khi so một thứ ở hai thời điểm; chia nhóm thì dùng danh sách.',
    'Mỗi cảnh giữa đổi kiểu hình so với cảnh trước, không lặp cùng kiểu hai cảnh liền.'] },
  { ma: 'guardrails-taki', ten: 'Giới hạn nội dung TAKI', mo: 'theo bộ DNA TAKI', vai: 'bienkich', bat: true, luat: [
    'Không hứa thu nhập, không cam kết làm giàu, không chê đối thủ đích danh.',
    'Không bịa số liệu: mọi con số phải có trong bảng sự kiện.',
    'Lời thoại giọng miền Bắc, gọi người xem là "bạn".'] },
  { ma: 'goi-dang-ngan', ten: 'Gói đăng bài gọn', mo: 'tiêu đề và mô tả cho Reels, TikTok', vai: 'dangbai', bat: true, luat: [
    'Tiêu đề dưới 70 ký tự, mở bằng con số hoặc câu hỏi đúng vấn đề.',
    'Mô tả 2 đến 3 câu, câu cuối là một việc người xem làm được ngay, không kêu gọi mua hàng.',
    'Không dùng emoji, không dùng gạch ngang dài.'] },
];
/** Gộp skill đã lưu với skill mẫu: skill lưu cùng mã thắng, skill mẫu bị xoá thì giữ dấu tắt. */
export function gopSkill(luu: TSkill[] | null): TSkill[] {
  const ds = new Map(SKILL_MAU.map(s => [s.ma, s])); for (const s of luu ?? []) ds.set(s.ma, s); return [...ds.values()];
}
/** Đoạn luật nối vào lời nhắc của agent theo vai. Rỗng khi không có skill nào bật. */
export function danSkill(ds: TSkill[], vai: VaiSkill): string {
  const bat = ds.filter(s => s.bat && s.vai === vai); if (!bat.length) return '';
  return `\n\nSKILL ĐANG BẬT (luật bắt buộc theo đúng):\n${bat.map(s => `[${s.ten}]\n${s.luat.map(l => `- ${l}`).join('\n')}`).join('\n')}`;
}
