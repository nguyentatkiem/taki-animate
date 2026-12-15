// Chạy tiếp một việc đang dừng vì lỗi, từ trạm lỗi đầu tiên (giữ kết quả các trạm trước).
// Dùng: npx tsx scripts/chay-tiep.mts <mã việc>
import * as m from "../lib/may-chu/day-chuyen.ts";
const dc = ((m as unknown as { default?: typeof m }).default ?? m) as typeof m;
const [id] = process.argv.slice(2);
const v = dc.layViec(id); if (!v) { console.error('Không thấy việc ' + id); process.exit(1); }
const i = v.tram.findIndex(t => t.tt !== 'xong' && t.tt !== 'bo');
Object.assign(v, { tt: 'cho', lyDo: undefined, choDuyet: undefined });
v.tram = v.tram.map((t, j) => (j < i ? t : { tt: 'chua', soAI: 0 }));
await dc.viet(id, 'viec.json', v); dc.kichHang();
const t0 = Date.now();
for (;;) { await new Promise(r => setTimeout(r, 5000)); const x = dc.layViec(id)!; if (x.tt !== 'cho' && x.tt !== 'chay') { console.log(JSON.stringify({ id, tuTram: i + 1, tt: x.tt, lyDo: x.lyDo, kq: x.kq, soLanAI: x.soLanAI, phut: Math.round((Date.now() - t0) / 6000) / 10, nhatKy: x.nhatKy.slice(-12).map(n => n.chu) }, null, 1)); process.exit(0); } }
