// Chạy giải mã sâu hàng loạt cho danh sách 30 kênh R&D (du-lieu/rd-30-kenh.json),
// tự động lưu toàn bộ 5 gói tài sản (Template, Phong cách, Tuyến nhân vật, Giọng nói, Hiệu ứng) vào kho xưởng trên cổng 4200.
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.env.TAKI_URL || 'http://127.0.0.1:4200';
const CONCURRENCY = Number(process.env.CONCURRENCY || 3);
const FILE = path.join(process.cwd(), 'du-lieu', 'rd-30-kenh.json');

const data = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const luuTrangThai = () => fs.writeFileSync(FILE, JSON.stringify(data, null, 2), 'utf8');

async function luuKhoTatCa(ma) {
  const r = await fetch(`${BASE}/api/giai-ma-sau?viec=luuKho`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ma, goi: 'tatCa' }),
  });
  return r.json();
}

async function giaiMaMot(item, idx) {
  if (item.daGiaiMa && item.maHoSo) {
    if (!item.daLuuKho) {
      await luuKhoTatCa(item.maHoSo).catch(() => {});
      item.daLuuKho = true;
      luuTrangThai();
    }
    console.log(`[${idx + 1}/${data.ds.length}] SKIP (đã có): ${item.kenh} -> ${item.maHoSo}`);
    return;
  }

  const t0 = Date.now();
  console.log(`[${idx + 1}/${data.ds.length}] BẮT ĐẦU: ${item.kenh} (${item.dai}s) · ${item.url}`);
  try {
    const res = await fetch(`${BASE}/api/giai-ma-sau?viec=giaiMa`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        url: item.url,
        cheDo: 'nguyenBan',
        veTaiSan: false,
        tuSua: false,
      }),
      signal: AbortSignal.timeout(420_000),
    });
    if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);

    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = '';
    let hoSo = null;
    let loi = null;

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      const parts = buf.split('\n\n');
      buf = parts.pop() ?? '';
      for (const part of parts) {
        const line = part.split('\n').find(l => l.startsWith('data: '));
        if (!line) continue;
        const ev = JSON.parse(line.slice(6));
        if (ev.loi) loi = ev.loi;
        if (ev.hoSo) hoSo = ev.hoSo;
      }
    }

    if (loi || !hoSo) throw new Error(loi || 'Không nhận được hồ sơ');

    const kqLuu = await luuKhoTatCa(hoSo.ma);
    item.daGiaiMa = true;
    item.daLuuKho = true;
    item.maHoSo = hoSo.ma;
    item.soCanh = hoSo.phim.canh.length;
    item.soVai = hoSo.phim.dienVien.length;
    item.diemGiong = hoSo.diemGiong.tong;
    item.phongCach = `${hoSo.phim.goi}/${hoSo.phim.kieuNV}`;
    item.loi = undefined;
    luuTrangThai();

    const giay = Math.round((Date.now() - t0) / 1000);
    console.log(
      `[${idx + 1}/${data.ds.length}] XONG (${giay}s): ${item.kenh} -> ${hoSo.ma} | ${item.soCanh} cảnh, ${item.soVai} vai, ${item.diemGiong}% | lưu kho: ${(kqLuu.daLuu ?? []).length} gói`
    );
  } catch (e) {
    item.loi = String(e.message || e).slice(0, 200);
    luuTrangThai();
    console.error(`[${idx + 1}/${data.ds.length}] LỖI: ${item.kenh} -> ${item.loi}`);
  }
}

let nextIdx = 0;
async function worker() {
  while (true) {
    const i = nextIdx++;
    if (i >= data.ds.length) break;
    await giaiMaMot(data.ds[i], i);
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
const xong = data.ds.filter(x => x.daGiaiMa).length;
const hong = data.ds.filter(x => !x.daGiaiMa).length;
console.log(`\n=== HOÀN TẤT HÀNG LOẠT: ${xong}/${data.ds.length} kênh thành công, ${hong} lỗi ===`);
