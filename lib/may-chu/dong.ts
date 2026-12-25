// Máy chủ gửi trả lời theo dòng chảy (xem lib/dong.ts). Tin trùng tin trước thì không gửi lại.
export type Gui = (g: Record<string, unknown>) => void;
export function traDong(chay: (gui: Gui) => Promise<{ st?: number; x: unknown }>): Response {
  const ma = new TextEncoder(); let mo = true, truoc = '';
  const than = new ReadableStream<Uint8Array>({
    async start(c) {
      // Người dùng đóng trang giữa chừng thì việc vẫn chạy nốt, chỉ thôi gửi.
      const day = (o: unknown) => { if (!mo) return; try { c.enqueue(ma.encode(JSON.stringify(o) + '\n')); } catch { mo = false; } };
      const gui: Gui = g => { const s = JSON.stringify(g); if (s !== truoc) { truoc = s; day({ g }); } };
      try { const { st = 200, x } = await chay(gui); day({ st, x }); } catch (e) { day({ st: 500, x: { loi: [(e as Error).message] } }); }
      if (mo) { mo = false; try { c.close(); } catch { /* đã đóng */ } }
    },
    cancel() { mo = false; },
  });
  return new Response(than, { headers: { 'content-type': 'application/x-ndjson; charset=utf-8', 'cache-control': 'no-store, no-transform' } });
}
