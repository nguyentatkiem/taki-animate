// Chạy thật trạm Biên kịch và Soát sự thật trên bảng sự kiện của một việc cũ, để đo người viết có qua cổng 85 không.
// Dùng: npx tsx scripts/thu-bien-kich.mts <mã việc gốc> [mã việc mới]
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import * as m from "../lib/may-chu/day-chuyen.ts";
const dc = ((m as unknown as { default?: typeof m }).default ?? m) as typeof m;
import type { Viec } from "../lib/day-chuyen.ts";

const [goc, moi = `thu-bk-${Date.now().toString(36)}`] = process.argv.slice(2);
const tu = path.join(dc.THU_MUC_DC, goc), den = path.join(dc.THU_MUC_DC, moi);
mkdirSync(den, { recursive: true });
for (const f of ['goc.json', 'nguon.json', 'su-kien.json', 'de-tai.json']) copyFileSync(path.join(tu, f), path.join(den, f));
const v = JSON.parse(readFileSync(path.join(tu, 'viec.json'), 'utf8')) as Viec;
Object.assign(v, { id: moi, tao: Date.now(), tt: 'cho', cheDo: (process.env.CHE_DO ?? 'b') as Viec['cheDo'], choDuyet: undefined, lyDo: undefined, daDuyet: [], soLanAI: 0, tran: 30, kq: {}, nhatKy: [], tienDo: undefined });
v.tram = v.tram.map((t, i) => (i < 2 ? t : { tt: 'chua', soAI: 0 }));
await dc.viet(moi, 'viec.json', v);
dc.kichHang();
const t0 = Date.now();
for (;;) { await new Promise(r => setTimeout(r, 5000)); const x = dc.layViec(moi)!; if (x.tt !== 'cho' && x.tt !== 'chay') { console.log(JSON.stringify({ id: moi, tt: x.tt, choDuyet: x.choDuyet, lyDo: x.lyDo, diemKB: x.kq.diemKB, soLanAI: x.soLanAI, phut: Math.round((Date.now() - t0) / 6000) / 10, nhatKy: x.nhatKy.map(n => n.chu) }, null, 1)); process.exit(0); } }
