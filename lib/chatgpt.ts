// Dự phòng bằng ChatGPT (OpenAI API): chỉ dùng khi gói Claude trên máy hết đăng nhập hoặc hết hạn mức và .env có OPENAI_API_KEY.
// Gọi thẳng bằng fetch, không thêm thư viện. Lượt chạy bằng ChatGPT tính tiền theo API của OpenAI, trên tài khoản của người dùng.
import type { AnhGui } from './ai';

/** Model mặc định khi .env không ghi TAKI_CHATGPT_MODEL. Đổi được mà không sửa mã. */
export const CHATGPT_MAC_DINH = 'gpt-5';
export const coChatGPT = () => !!process.env.OPENAI_API_KEY?.trim();
export const modelChatGPT = () => process.env.TAKI_CHATGPT_MODEL?.trim() || CHATGPT_MAC_DINH;

interface TraLoi { choices?: { message?: { content?: string | null }; finish_reason?: string }[]; error?: { message?: string } }

export async function goiChatGPT(heThong: string, loiNhac: string, anh: AnhGui[] = [], f: typeof fetch = fetch): Promise<string> {
  const khoa = process.env.OPENAI_API_KEY?.trim(); if (!khoa) throw new Error('Chưa có OPENAI_API_KEY trong .env');
  const noiDung = anh.length ? [...anh.map(a => ({ type: 'image_url', image_url: { url: `data:${a.loai};base64,${a.duLieu}` } })), { type: 'text', text: loiNhac }] : loiNhac;
  const dk = new AbortController(), hen = setTimeout(() => dk.abort(), 5 * 60_000);
  try {
    const r = await f('https://api.openai.com/v1/chat/completions', {
      method: 'POST', signal: dk.signal,
      headers: { 'content-type': 'application/json', authorization: `Bearer ${khoa}` },
      body: JSON.stringify({ model: modelChatGPT(), messages: [{ role: 'system', content: heThong }, { role: 'user', content: noiDung }] }),
    });
    const d = (await r.json().catch(() => ({}))) as TraLoi;
    if (!r.ok) throw new Error(`ChatGPT báo lỗi ${r.status}: ${d.error?.message ?? 'không rõ'}`.slice(0, 300));
    const ra = d.choices?.[0]?.message?.content?.trim();
    if (!ra) throw new Error(`ChatGPT trả về rỗng (${d.choices?.[0]?.finish_reason ?? 'không rõ lý do'})`);
    return ra;
  } catch (e) { if ((e as Error).name === 'AbortError') throw new Error('ChatGPT quá 5 phút không trả lời'); throw e; }
  finally { clearTimeout(hen); }
}
