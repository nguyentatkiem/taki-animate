// Chạy lại từ trạm Biên kịch cho các tập còn kẹt dưới cổng 90, trần 130 lượt AI (Sếp duyệt 16/12/2026). Cần next dev ở cổng 4200.
import { appendFileSync } from 'node:fs';
const G = 'http://localhost:4200', LOG = new URL('../du-lieu/chay-lai-bien-kich.log', import.meta.url).pathname;
const ghi = s => { const d = `[${new Date().toLocaleTimeString('vi-VN')}] ${s}`; console.log(d); appendFileSync(LOG, d + '\n'); };
const DS = [['20261215-dy8uy2', 130], ['20261215-1zj8il', 130]];
for (const [id, tran] of DS) {
  const r = await fetch(G + '/api/day-chuyen', { method: 'POST', body: JSON.stringify({ viec: 'chayLai', id, tram: 2, tran }) }); const d = await r.json();
  const v = d.viec ?? d; ghi(`${id}: chạy lại từ Biên kịch, AI ${v.soLanAI}/${v.tran} ${d.loi ?? ''}`);
  const bd = Date.now(), ai0 = v.soLanAI;
  for (;;) { await new Promise(r => setTimeout(r, 20000)); const x = await (await fetch(`${G}/api/day-chuyen?id=${id}`)).json(); const w = x.viec ?? x;
    if (['xong', 'dung', 'loi', 'huy'].includes(w.tt)) { ghi(`${id}: ${w.tt}. ${w.lyDo ?? ''} kq=${JSON.stringify(w.kq)} AI thêm ${w.soLanAI - ai0} (${w.soLanAI}/${w.tran}), ${Math.round((Date.now() - bd) / 60000)} phút`); break; } }
}
ghi('XONG LÔ J');
