import { afterEach, describe, expect, it, vi } from 'vitest';

const goi: { env?: Record<string, string>; effort?: string }[] = [];
vi.mock('@anthropic-ai/claude-agent-sdk', () => ({
  query: ({ options }: { options: { env?: Record<string, string>; effort?: string } }) => {
    goi.push({ env: options.env, effort: options.effort });
    return (async function* () {
      if (!options.env?.ANTHROPIC_API_KEY) throw new Error('Claude Code returned an error result: OAuth session expired, please run /login');
      yield { type: 'result', subtype: 'success', result: 'xong bằng khóa dự phòng', is_error: false };
    })();
  },
}));
vi.mock('../lib/may-chu/cau-hinh', () => ({ ghiLanGoi: () => {}, modelCua: () => 'sonnet', docNoLuc: () => ({ sonnet: 'high' }) }));

describe('khóa dự phòng và mức nỗ lực', () => {
  afterEach(() => { goi.length = 0; delete process.env.TAKI_KHOA_DU_PHONG; });
  delete process.env.ANTHROPIC_API_KEY; delete process.env.OPENAI_API_KEY;
  it('đăng nhập hết hạn thì thử lại bằng khóa dự phòng, giữ mức nỗ lực', async () => {
    process.env.TAKI_KHOA_DU_PHONG = 'khoa-thu';
    const { goiAI } = await import('../lib/ai');
    expect(await goiAI('hệ thống', 'lời nhắc')).toBe('xong bằng khóa dự phòng');
    expect(goi).toHaveLength(2); expect(goi[1].env?.ANTHROPIC_API_KEY).toBe('khoa-thu'); expect(goi[0].effort).toBe('high');
  });
  it('không có khóa dự phòng thì báo lỗi, không tự chuyển', async () => {
    const { goiAI } = await import('../lib/ai');
    await expect(goiAI('hệ thống', 'lời nhắc')).rejects.toThrow(/OAuth/); expect(goi).toHaveLength(1);
  });
});
