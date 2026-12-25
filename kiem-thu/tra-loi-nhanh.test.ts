// Khung chat trả lời nhanh: mức nỗ lực thấp khi để tự động, chữ chảy dần, kết quả cuối không đổi.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { docDong, rutDo } from '../lib/dong';
import { traDong } from '../lib/may-chu/dong';

const goi: { prompt: string; options: Record<string, unknown> }[] = []; let datTay = 'tudong';
vi.mock('@anthropic-ai/claude-agent-sdk', () => ({ query: (q: { prompt: string; options: Record<string, unknown> }) => { goi.push(q); return (async function* () {
  for (const c of ['{"tra":"Xin ', 'chào"}']) yield { type: 'stream_event', event: { type: 'content_block_delta', delta: { type: 'text_delta', text: c } } };
  yield { type: 'result', subtype: 'success', result: '{"tra":"Xin chào"}', is_error: false }; })(); } }));
vi.mock('../lib/may-chu/cau-hinh', () => ({ ghiLanGoi: () => {}, modelCua: () => 'sonnet', docNoLuc: () => ({ sonnet: datTay }) }));

describe('rutDo đọc JSON viết dở', () => {
  const day = JSON.stringify({ tra: 'Đổi "nét mặt"\nxong \\ rồi', buoc: ['a', 'b'], lenh: [{ op: 'dat', duong: 'canh.1.bc', giaTri: 'cafe', n: 12, k: null, t: true }] });
  it('cắt ở mọi vị trí đều không văng lỗi, câu trả chỉ dài ra', () => {
    let truoc = ''; for (let i = 1; i <= day.length; i++) { const x = rutDo(day.slice(0, i)), t = typeof x?.tra === 'string' ? x.tra : ''; expect(t.length).toBeGreaterThanOrEqual(truoc.length); expect('Đổi "nét mặt"\nxong \\ rồi'.startsWith(t)).toBe(true); truoc = t; }
    expect(rutDo(day)).toEqual(JSON.parse(day));
  });
  it('phần đã xong vẫn đọc được khi phần sau đang dở', () => {
    expect(rutDo('{"hieu":"x","phuongAn":[{"ten":"A","diem":80},{"te')).toEqual({ hieu: 'x', phuongAn: [{ ten: 'A', diem: 80 }] });
    expect(rutDo('```json\n{"tra":"\\u00e')).toEqual({ tra: '' }); expect(rutDo('chưa có gì')).toBeNull();
  });
});
describe('dòng chảy máy chủ tới trình duyệt', () => {
  it('tin giữa chừng tới trước, bỏ tin trùng, giữ mã trạng thái cuối', async () => {
    const g: unknown[] = []; const r = await docDong(traDong(async gui => { gui({ a: 1 }); gui({ a: 1 }); gui({ a: 2 }); return { st: 502, x: { loi: ['hỏng'] } }; }), x => g.push(x));
    expect(g).toEqual([{ a: 1 }, { a: 2 }]); expect(r).toEqual({ ok: false, d: { loi: ['hỏng'] } });
  });
  it('việc văng lỗi thì báo lỗi, JSON thường vẫn đọc được', async () => {
    expect(await docDong(traDong(async () => { throw new Error('đứt'); }), () => {})).toEqual({ ok: false, d: { loi: ['đứt'] } });
    expect(await docDong(Response.json({ b: 1 }), () => {})).toEqual({ ok: true, d: { b: 1 } });
  });
});
describe('goiAI chế độ nhanh', () => {
  afterEach(() => { goi.length = 0; datTay = 'tudong'; });
  it('để tự động thì chạy mức thấp và nhận chữ dần', async () => {
    const { goiAI } = await import('../lib/ai'), chu: string[] = [];
    expect(await goiAI('h', 'l', [], undefined, { nhanh: true, dong: c => chu.push(c) })).toBe('{"tra":"Xin chào"}');
    expect(goi[0].options.effort).toBe('low'); expect(goi[0].options.includePartialMessages).toBe(true); expect(goi[0].prompt).toContain('TRẢ LỜI NGAY'); expect(chu).toEqual(['{"tra":"Xin ', '{"tra":"Xin chào"}']);
  });
  it('mức đặt tay ở Cài đặt được giữ; việc không phải chat thì như cũ', async () => {
    const { goiAI } = await import('../lib/ai'); datTay = 'high'; await goiAI('h', 'l', [], undefined, { nhanh: true }); expect(goi[0].options.effort).toBe('high');
    datTay = 'tudong'; await goiAI('h', 'l'); expect(goi[1].options.effort).toBeUndefined(); expect(goi[1].prompt).toBe('l');
  });
});
