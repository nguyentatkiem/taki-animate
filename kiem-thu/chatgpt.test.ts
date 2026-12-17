import { afterEach, describe, expect, it } from 'vitest';
import { goiChatGPT, modelChatGPT, CHATGPT_MAC_DINH } from '../lib/chatgpt';
import { loiDangNhap } from '../lib/ai';

const cu = { ...process.env };
afterEach(() => { process.env = { ...cu }; });
const traVe = (body: unknown, status = 200) => (async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;

describe('Dự phòng ChatGPT', () => {
  it('nhận ra lỗi hết hạn mức tuần của gói Claude', () => {
    expect(loiDangNhap(new Error("Claude Code returned an error result: You've hit your weekly limit · resets Dec 19 at 1pm"))).toBe(true);
    expect(loiDangNhap(new Error('AI trả JSON chưa đóng ngoặc'))).toBe(false);
  });
  it('không có khóa thì báo rõ, không gọi mạng', async () => {
    delete process.env.OPENAI_API_KEY;
    await expect(goiChatGPT('h', 'l', [], (() => { throw new Error('không được gọi'); }) as unknown as typeof fetch)).rejects.toThrow('OPENAI_API_KEY');
  });
  it('gửi đúng model, lời dặn hệ thống và ảnh; trả về chữ', async () => {
    process.env.OPENAI_API_KEY = 'khoa-thu'; process.env.TAKI_CHATGPT_MODEL = '';
    let gui: { model: string; messages: { role: string; content: unknown }[] } | null = null, tieuDe = '';
    const f = (async (_u: string, o: RequestInit) => { gui = JSON.parse(String(o.body)); tieuDe = (o.headers as Record<string, string>).authorization; return new Response(JSON.stringify({ choices: [{ message: { content: ' {"tra":"ok"} ' } }] })); }) as unknown as typeof fetch;
    const kq = await goiChatGPT('hệ thống', 'lời nhắc', [{ loai: 'image/png', duLieu: 'AAAA' }], f);
    expect(kq).toBe('{"tra":"ok"}'); expect(tieuDe).toBe('Bearer khoa-thu'); expect(gui!.model).toBe(CHATGPT_MAC_DINH);
    expect(gui!.messages[0]).toEqual({ role: 'system', content: 'hệ thống' });
    expect(JSON.stringify(gui!.messages[1].content)).toContain('data:image/png;base64,AAAA');
  });
  it('đổi model bằng .env và báo lỗi API kèm mã', async () => {
    process.env.OPENAI_API_KEY = 'k'; process.env.TAKI_CHATGPT_MODEL = 'gpt-thu';
    expect(modelChatGPT()).toBe('gpt-thu');
    await expect(goiChatGPT('h', 'l', [], traVe({ error: { message: 'Incorrect API key' } }, 401))).rejects.toThrow('401');
    await expect(goiChatGPT('h', 'l', [], traVe({ choices: [{ message: { content: '' }, finish_reason: 'length' }] }))).rejects.toThrow('length');
  });
});

describe('Môi trường gọi gói Claude', () => {
  it('bỏ biến phiên Claude cũ, giữ PATH, HOME và khóa', async () => {
    const { moiTruongSach } = await import('../lib/ai');
    const r = moiTruongSach({ PATH: '/bin', HOME: '/h', CLAUDECODE: '1', CLAUDE_CODE_OAUTH_TOKEN: 'cu', CLAUDE_CODE_ACCOUNT_UUID: 'x', CLAUDE_AGENT_SDK_VERSION: '1', ANTHROPIC_BASE_URL: 'u', ANTHROPIC_API_KEY: 'k' });
    expect(r).toEqual({ PATH: '/bin', HOME: '/h', ANTHROPIC_API_KEY: 'k' });
    expect(moiTruongSach({ PATH: '/bin' }, 'du-phong').ANTHROPIC_API_KEY).toBe('du-phong');
  });
});
