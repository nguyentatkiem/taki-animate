'use client';
// Màn Giải mã Video Sâu (80–90%): dán link YouTube hoặc tải video -> tái dựng 2D + so sánh 2 bên + đóng gói 5 gói tài sản.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { coGoc, trangThai, veKhung } from '@/lib/engine/khung';
import { khiCoStudioAnh } from '@/lib/engine/studio-nv';
import type { CheDoGiaiMa, HoSoGiaiMa, SuKienTienDo, TomTatGiaiMa } from '@/lib/giai-ma-sau';
import { TEN_DT, TEN_KIEU_NV } from '@/lib/kho';
import { phongCachCua, TEN_FONT, TEN_NET, TEN_PHU_DE } from '@/lib/phongcach';
import { batDau as moc, tongGiay, type TPhim } from '@/lib/schema';
import { TEN_GIONG, TEN_NHAC } from '@/lib/tieng';
import { DUNG, HinhNV } from './ManDienVien';
import type { Tin } from './ui';

const gio = (s: number) => Math.floor((s + 1e-6) / 60) + ':' + String(Math.floor((s + 1e-6) % 60)).padStart(2, '0');

function KhungDung({ p, t }: { p: TPhim; t: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [tick, datTick] = useState(0);
  const [w, h] = coGoc(p.kho);
  const scale = 3;
  useEffect(() => khiCoStudioAnh(() => datTick(v => v + 1)), []);
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (ctx) veKhung(ctx, p, t, w * scale, h * scale, { dong: true, phuDe: true });
  }, [p, t, w, h, tick]);
  return <canvas ref={ref} width={w * scale} height={h * scale} aria-label={p.ten} />;
}

export default function ManGiaiMaSau({
  layPhim,
  nhan,
  noi,
  baoLoi,
}: {
  layPhim: () => TPhim;
  nhan: (p: TPhim) => void;
  noi: (t: Tin) => void;
  baoLoi: (s: string) => void;
}) {
  const [ds, datDs] = useState<TomTatGiaiMa[]>([]);
  const [maChon, datMaChon] = useState('');
  const [hoSo, datHoSo] = useState<HoSoGiaiMa | null>(null);

  const [url, datUrl] = useState('');
  const [cheDo, datCheDo] = useState<CheDoGiaiMa>('nguyenBan');
  const [veTaiSan, datVeTaiSan] = useState(true);
  const [tuSua, datTuSua] = useState(true);

  const [dangChay, datDangChay] = useState(false);
  const [dangLong, datDangLong] = useState(false);
  const [dangVeAI, datDangVeAI] = useState('');
  const [tienDo, datTienDo] = useState<SuKienTienDo | null>(null);
  const [nhatKy, datNhatKy] = useState<string[]>([]);
  const tepRef = useRef<HTMLInputElement>(null);

  // Player so sánh 2 bên
  const [t, tua] = useState(0);
  const [chay, phat] = useState(false);
  const [toc, doiToc] = useState(1);

  const taiDs = useCallback(async (chonMa?: string) => {
    try {
      const r = await fetch('/api/giai-ma-sau');
      const d = (await r.json()) as { ds?: TomTatGiaiMa[] };
      const list = d.ds ?? [];
      datDs(list);
      datMaChon(cu => chonMa ?? (list.some(x => x.ma === cu) ? cu : list[0]?.ma ?? ''));
    } catch {
      baoLoi('Không đọc được danh sách giải mã sâu');
    }
  }, [baoLoi]);

  useEffect(() => { taiDs(); }, [taiDs]);

  useEffect(() => {
    if (!maChon) { datHoSo(null); return; }
    fetch(`/api/giai-ma-sau?ma=${encodeURIComponent(maChon)}`)
      .then(r => r.json())
      .then((d: { hoSo?: HoSoGiaiMa }) => {
        if (d.hoSo) {
          datHoSo(d.hoSo);
          phat(false);
          tua(0.5);
        }
      })
      .catch(() => baoLoi('Không nạp được hồ sơ giải mã'));
  }, [maChon, baoLoi]);

  const p = hoSo?.phim ?? null;
  const dai = p ? tongGiay(p) : 0;
  const dau = useMemo(() => (p ? p.canh.map((_, i) => moc(p, i)) : []), [p]);

  useEffect(() => {
    if (!chay || !dai) return;
    let truoc = performance.now();
    const timer = setInterval(() => {
      const nay = performance.now();
      const buoc = ((nay - truoc) / 1000) * toc;
      truoc = nay;
      tua(v => Math.min(dai, v + buoc));
    }, 1000 / 24);
    return () => clearInterval(timer);
  }, [chay, dai, toc]);

  useEffect(() => {
    if (dai && t >= dai) phat(false);
  }, [t, dai]);

  const docSSE = async (res: Response) => {
    if (!res.ok || !res.body) {
      const err = await res.json().catch(() => ({ loi: 'Máy chủ trả lỗi' }));
      throw new Error(err.loi || 'Không chạy được giải mã sâu');
    }
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = '';
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      const parts = buf.split('\n\n');
      buf = parts.pop() ?? '';
      for (const part of parts) {
        const line = part.split('\n').find(l => l.startsWith('data: '));
        if (!line) continue;
        const ev = JSON.parse(line.slice(6)) as SuKienTienDo;
        datTienDo(ev);
        if (ev.thongBao) datNhatKy(cu => (cu[cu.length - 1] === ev.thongBao ? cu : [...cu.slice(-14), ev.thongBao]));
        if (ev.loi) throw new Error(ev.loi);
        if (ev.hoSo) {
          datHoSo(ev.hoSo);
          datMaChon(ev.hoSo.ma);
          await taiDs(ev.hoSo.ma);
          noi({
            chu: `Đã giải mã sâu "${ev.hoSo.phim.ten}": ${ev.hoSo.phim.canh.length} cảnh, ${ev.hoSo.phim.dienVien.length} nhân vật, độ giống ${ev.hoSo.diemGiong.tong}%. Đã đóng sẵn 5 gói tài sản.`,
          });
        }
      }
    }
  };

  const chayYouTube = async () => {
    if (!url.trim() || dangChay) return;
    datDangChay(true);
    datNhatKy(['Khởi động giải mã sâu 6 tầng từ YouTube...']);
    datTienDo({ buoc: 1, tongBuoc: 6, phanTram: 3, thongBao: 'Đang gửi yêu cầu tới máy chủ...' });
    try {
      const res = await fetch('/api/giai-ma-sau?viec=giaiMa', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ url: url.trim(), cheDo, veTaiSan, tuSua }),
      });
      await docSSE(res);
      datUrl('');
    } catch (e) {
      baoLoi((e as Error).message);
    }
    datDangChay(false);
  };

  const chayTep = async (f: File | undefined) => {
    if (!f || dangChay) return;
    if (f.size > 350e6) { baoLoi('Tệp quá lớn, tối đa 350 MB'); return; }
    datDangChay(true);
    datNhatKy([`Đang tải lên "${f.name}" để giải mã sâu...`]);
    datTienDo({ buoc: 1, tongBuoc: 6, phanTram: 3, thongBao: 'Đang tải tệp video lên...' });
    try {
      const res = await fetch(
        `/api/giai-ma-sau?viec=giaiMa&ten=${encodeURIComponent(f.name)}&cheDo=${cheDo}&veTaiSan=${veTaiSan ? 1 : 0}&tuSua=${tuSua ? 1 : 0}`,
        { method: 'POST', body: f }
      );
      await docSSE(res);
    } catch (e) {
      baoLoi((e as Error).message);
    }
    datDangChay(false);
  };

  const luuKho = async (goi: 'nhanVat' | 'hoatCanh' | 'phongCach' | 'tatCa') => {
    if (!hoSo) return;
    try {
      const d = await fetch('/api/giai-ma-sau?viec=luuKho', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ma: hoSo.ma, goi }),
      }).then(r => r.json());
      if (d.loi) baoLoi(d.loi);
      else noi({ chu: `Đã lưu vào kho xưởng: ${(d.daLuu ?? []).join(' · ')}` });
    } catch (e) {
      baoLoi((e as Error).message);
    }
  };

  const apPhongCachVaoPhim = () => {
    if (!hoSo) return;
    const cu = layPhim(), pc = hoSo.goi.phongCach;
    nhan({ ...cu, goi: pc.goi, kieuNV: pc.kieuNV, cachKe: pc.cachKe, tuy: pc.tuy });
    noi({ chu: `Đã áp gói phong cách "${pc.ten}" vào phim đang mở.` });
  };

  const apNhanVatVaoPhim = () => {
    if (!hoSo) return;
    const cu = layPhim(), moi = hoSo.goi.nhanVat.dienVien;
    const ids = new Set(moi.map(d => d.id));
    nhan({ ...cu, dienVien: [...moi, ...cu.dienVien.filter(d => !ids.has(d.id))].slice(0, 30) });
    noi({ chu: `Đã nạp ${moi.length} nhân vật từ "${hoSo.phim.ten}" vào đoàn phim đang mở.` });
  };

  const apGiongVaoPhim = () => {
    if (!hoSo) return;
    const cu = layPhim(), gn = hoSo.goi.giongNoi;
    const vieneu: Record<string, string> = { ...(cu.vieneu ?? {}) };
    gn.vaiGiong.forEach(v => { vieneu[v.giong] = v.vieneu; });
    nhan({
      ...cu,
      tocNoi: gn.tocNoi,
      nhac: gn.nhac ?? cu.nhac,
      amNhac: gn.amNhac,
      tiengDong: gn.tiengDong,
      dongCo: 'vieneu',
      vieneu,
    });
    noi({ chu: `Đã áp gói giọng nói & âm thanh (tốc độ ${gn.tocNoi}×, nhạc ${gn.nhac ?? 'giữ nguyên'}) vào phim đang mở.` });
  };

  const moVaoStudio = () => {
    if (!hoSo) return;
    nhan(hoSo.phim);
    const thieu = hoSo.phim.canh.filter(c => c.loi.length && !c.tieng?.length).length;
    noi({
      chu: `Đã mở toàn bộ bản dựng "${hoSo.phim.ten}" (${hoSo.phim.canh.length} cảnh, độ giống ${hoSo.diemGiong.tong}%) vào màn Dựng phim.${thieu ? ` Còn ${thieu} cảnh chưa lồng tiếng — bấm "Lồng tiếng ngay" hoặc sang màn Tiếng & Xuất để nghe giọng đọc.` : ' Đã có sẵn giọng đọc.'}`,
    });
  };

  const longTiengNgay = async () => {
    if (!hoSo || dangLong) return;
    datDangLong(true);
    try {
      const d = await fetch('/api/giai-ma-sau?viec=longTieng', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ma: hoSo.ma }),
      }).then(r => r.json());
      if (d.loi) baoLoi(d.loi);
      else if (d.hoSo) {
        datHoSo(d.hoSo);
        nhan(d.hoSo.phim);
        noi({ chu: `Đã lồng tiếng xong ${d.soCau} câu (${d.soCanh} cảnh) bằng VieNeu và mở vào màn Dựng phim — bấm Phát để nghe ngay!` });
      }
    } catch (e) {
      baoLoi((e as Error).message);
    }
    datDangLong(false);
  };

  const veTranhAIHoSo = async (bamGoc: boolean) => {
    if (!hoSo || dangVeAI) return;
    datDangVeAI('Đang khởi động Z-Image Turbo...');
    try {
      const res = await fetch('/api/do-hoa?viec=veTranhAI', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ maHoSo: hoSo.ma, bamGoc, phongCach: 'hoatHinhVN' }),
      });
      if (!res.ok || !res.body) throw new Error((await res.json().catch(() => ({}))).loi || 'Lỗi vẽ tranh AI');
      const rd = res.body.getReader(), dec = new TextDecoder();
      let buf = '';
      while (true) {
        const { value, done } = await rd.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        for (const blk of buf.split('\n\n').slice(0, -1)) {
          const ev = /^event:\s*(\S+)/m.exec(blk)?.[1];
          const dt = /^data:\s*(.+)$/m.exec(blk)?.[1];
          if (!dt) continue;
          const j = JSON.parse(dt);
          if (ev === 'tienDo') datDangVeAI(j.thongBao || 'Đang vẽ...');
          if (ev === 'loi') baoLoi(j.loi);
          if (ev === 'xong' && j.hoSo) {
            datHoSo(j.hoSo);
            noi({ chu: `Đã vẽ xong ${j.soCanh} cảnh Tranh AI Studio 95+ cho "${j.hoSo.phim.ten}"!` });
          }
        }
        buf = buf.split('\n\n').at(-1) ?? '';
      }
    } catch (e) {
      baoLoi((e as Error).message);
    }
    datDangVeAI('');
  };

  const xoa = async (ma: string) => {
    if (!confirm('Xóa hồ sơ giải mã này?')) return;
    await fetch(`/api/giai-ma-sau?ma=${encodeURIComponent(ma)}`, { method: 'DELETE' });
    if (ma === maChon) datHoSo(null);
    taiDs();
  };

  const curIdx = p ? trangThai(p, t).i : 0;
  const canhHien = p?.canh[curIdx];
  const gocHien = hoSo?.canhGoc[curIdx];
  const pcHien = p ? phongCachCua(p) : null;
  const nhay = (j: number) => { phat(false); tua((dau[j] ?? 0) + Math.min(0.4, (p?.canh[j]?.dai ?? 1) * 0.4)); };

  const ytLink = useMemo(() => {
    if (!hoSo?.nguon.url) return null;
    try {
      const u = new URL(hoSo.nguon.url);
      u.searchParams.set('t', Math.floor((dau[curIdx] ?? 0) + 1e-6) + 's');
      return u.href;
    } catch { return hoSo.nguon.url; }
  }, [hoSo, dau, curIdx]);

  return (
    <div className="gms-wrap">
      {/* Khu vực nhập link YouTube hoặc tải video */}
      <div className="gms-box gms-input">
        <div className="gms-row">
          <input
            type="url"
            value={url}
            disabled={dangChay}
            onChange={e => datUrl(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') chayYouTube(); }}
            placeholder="Dán link video hoạt hình 2D YouTube (ví dụ https://www.youtube.com/watch?v=...)"
          />
          <button className="nut chinh" disabled={dangChay || !url.trim()} onClick={chayYouTube}>
            {dangChay ? 'Đang giải mã...' : 'Giải mã Video Sâu'}
          </button>
          <button className="nut" disabled={dangChay} onClick={() => tepRef.current?.click()}>
            Tải file MP4
          </button>
          <input ref={tepRef} type="file" accept="video/*" hidden onChange={e => { chayTep(e.target.files?.[0]); e.target.value = ''; }} />
        </div>
        <div className="gms-opts">
          <label>
            <input type="radio" name="cheDo" checked={cheDo === 'nguyenBan'} onChange={() => datCheDo('nguyenBan')} disabled={dangChay} />
            Tái dựng nguyên bản (A · giữ lời & cấu trúc để đối chiếu 80–90%)
          </label>
          <label>
            <input type="radio" name="cheDo" checked={cheDo === 'khung'} onChange={() => datCheDo('khung')} disabled={dangChay} />
            Chỉ dựng khung minh họa (B)
          </label>
          <label>
            <input type="checkbox" checked={veTaiSan} onChange={e => datVeTaiSan(e.target.checked)} disabled={dangChay} />
            Tự vẽ bối cảnh & đồ vật thiếu
          </label>
          <label>
            <input type="checkbox" checked={tuSua} onChange={e => datTuSua(e.target.checked)} disabled={dangChay} />
            Tự chụp đối chiếu & vá lên 80–90%
          </label>
        </div>

        {dangChay && tienDo && (
          <div className="gms-prog" role="status">
            <div className="gms-prog-head">
              <b>Tầng {tienDo.buoc}/{tienDo.tongBuoc} · {tienDo.thongBao}</b>
              <span>{tienDo.phanTram}%</span>
            </div>
            <div className="gms-bar"><i style={{ width: `${tienDo.phanTram}%` }} /></div>
            {nhatKy.length > 0 && (
              <div className="gms-log">{nhatKy.slice(-4).map((l, i) => <small key={i}>• {l}</small>)}</div>
            )}
          </div>
        )}
      </div>

      {/* Danh sách các video đã giải mã sâu */}
      {ds.length > 0 && (
        <div className="gms-list">
          {ds.map(x => (
            <div key={x.ma} className={'gms-item' + (x.ma === maChon ? ' chon' : '')}>
              <button onClick={() => datMaChon(x.ma)}>
                <div className="gms-item-top">
                  <b>{x.ten}</b>
                  <span className={'gms-badge ' + (x.diemTong >= 80 ? 'tot' : 'vua')}>{x.diemTong}%</span>
                </div>
                <small>{x.tacGia ? `${x.tacGia} · ` : ''}{x.soCanh} cảnh · {gio(x.dai)} · {x.soVai} vai · {x.kho}</small>
              </button>
              <button className="nut nho" title="Xóa hồ sơ" onClick={() => xoa(x.ma)}>×</button>
            </div>
          ))}
        </div>
      )}

      {/* Kết quả chi tiết của hồ sơ đang chọn */}
      {hoSo && p && pcHien ? (
        <>
          {/* Bảng điểm độ giống + nút mở vào Studio */}
          <div className="gms-box gms-score">
            <div className="gms-score-main">
              <div className={'gms-ring ' + (hoSo.diemGiong.tong >= 80 ? 'tot' : 'vua')}>
                <strong>{hoSo.diemGiong.tong}%</strong>
                <small>Độ giống</small>
              </div>
              <div className="gms-score-info">
                <h2>{p.ten}</h2>
                <small>
                  {hoSo.nguon.tacGia ? `${hoSo.nguon.tacGia} · ` : ''}
                  {p.canh.length} cảnh · {gio(dai)} · {p.dienVien.length} nhân vật · {p.kho}
                  {hoSo.diemGiong.vongSua > 0 ? ` · Đã tự vá ${hoSo.diemGiong.vongSua} vòng` : ''}
                </small>
                <p>{hoSo.diemGiong.nhanXet}</p>
              </div>
              <div className="gms-score-cta">
                <button className="nut chinh" disabled={dangLong} onClick={longTiengNgay}>
                  {dangLong ? 'Đang lồng tiếng VieNeu...' : 'Lồng tiếng & Mở vào Studio'}
                </button>
                <button className="nut chinh" disabled={!!dangVeAI} onClick={() => veTranhAIHoSo(false)}>
                  {dangVeAI || 'Vẽ tranh AI Studio 95+'}
                </button>
                <button className="nut" onClick={moVaoStudio}>Mở bản dựng (chưa tiếng)</button>
                <button className="nut" onClick={() => luuKho('tatCa')}>Lưu tất cả vào kho</button>
                <a className="nut" href={`/api/giai-ma-sau?ma=${hoSo.ma}&goi=tatCa`}>Tải trọn bộ 5 gói</a>
              </div>
            </div>
            <div className="gms-metrics">
              {[
                ['Màu & Phong cách', hoSo.diemGiong.mau],
                ['Bố cục & Cỡ cảnh', hoSo.diemGiong.boCuc],
                ['Nhân vật & Tư thế', hoSo.diemGiong.nhanVat],
                ['Hiệu ứng & Bối cảnh', hoSo.diemGiong.hieuUng],
                ['Âm thanh & Nhịp', hoSo.diemGiong.amThanh],
              ].map(([ten, diem]) => (
                <div key={String(ten)} className="gms-metric">
                  <span>{ten} <b>{diem}/20</b></span>
                  <div className="gms-bar nho"><i style={{ width: `${(Number(diem) / 20) * 100}%` }} /></div>
                </div>
              ))}
            </div>
          </div>

          {/* Trình xem So sánh 2 bên (Side-by-Side) */}
          <div className="gms-box">
            <div className="gms-sbs">
              <div className="gms-col">
                <div className="gms-col-head">
                  <b>Video gốc · Cảnh {curIdx + 1}/{p.canh.length} ({gio(dau[curIdx] ?? 0)})</b>
                  {ytLink && <a href={ytLink} target="_blank" rel="noreferrer">Mở YouTube tại mốc này ↗</a>}
                </div>
                <div className="gms-screen">
                  {gocHien && (
                    <img
                      src={`/api/giai-ma-sau?ma=${hoSo.ma}&anh=${gocHien.anh}`}
                      alt={`Khung gốc cảnh ${curIdx + 1}`}
                    />
                  )}
                </div>
                <p className="mo nhoti">
                  <b>Lời gốc (Whisper):</b> {gocHien?.loiGoc || '(không có lời thoại)'}
                  {gocHien?.f0Hz ? ` · F0 ~${gocHien.f0Hz}Hz` : ''}
                  {gocHien?.xungAm?.length ? ` · SFX @ ${gocHien.xungAm.join('s, ')}s` : ''}
                </p>
              </div>

              <div className="gms-col">
                <div className="gms-col-head">
                  <b>Bản dựng 2D TAKI · {canhHien?.ten}</b>
                  <small>{canhHien?.mau} · {canhHien?.cam} · {canhHien?.co ?? 'trung'}</small>
                </div>
                <div className="gms-screen">
                  <KhungDung p={p} t={t} />
                </div>
                <p className="mo nhoti">
                  <b>Diễn xuất:</b>{' '}
                  {canhHien?.nv.map(n => `${p.dienVien.find(d => d.id === n.id)?.ten ?? n.id} (${TEN_DT[n.dt ?? 'tho'] ?? n.dt})`).join(', ') || 'Không có nhân vật'}
                  {canhHien?.gag ? ` · Gag: ${canhHien.gag.k}` : ''}
                </p>
              </div>
            </div>

            <div className="yt-controls" style={{ marginTop: 12 }}>
              <button className="nut" onClick={() => { tua(0); phat(true); }}>Từ đầu</button>
              <button className="nut dam" onClick={() => { if (t >= dai) tua(0); phat(!chay); }}>{chay ? 'Tạm dừng' : 'Phát đối chiếu'}</button>
              <span>{gio(t)} / {gio(dai)}</span>
              <select aria-label="Tốc độ" value={toc} onChange={e => doiToc(+e.target.value)}>{[1, 2, 4].map(n => <option key={n} value={n}>{n}×</option>)}</select>
              <button className="nut" disabled={!curIdx} onClick={() => nhay(curIdx - 1)}>‹</button>
              <select aria-label="Chọn cảnh" value={curIdx} onChange={e => nhay(+e.target.value)}>
                {p.canh.map((c, j) => <option key={j} value={j}>{j + 1}. {gio(dau[j])} · {c.ten}</option>)}
              </select>
              <button className="nut" disabled={curIdx + 1 >= p.canh.length} onClick={() => nhay(curIdx + 1)}>›</button>
            </div>
            <input type="range" min={0} max={dai || 1} step=".05" value={t} onChange={e => { phat(false); tua(+e.target.value); }} style={{ width: '100%' }} />

            {hoSo.diemGiong.bangSo && (
              <details style={{ marginTop: 10 }}>
                <summary style={{ cursor: 'pointer', fontWeight: 700 }}>Xem ảnh ghép đối chiếu Visual Diff (Cột trái: Gốc · Cột phải: Bản dựng)</summary>
                <img
                  src={`/api/giai-ma-sau?ma=${hoSo.ma}&anh=${hoSo.diemGiong.bangSo}`}
                  alt="Bảng ghép đối chiếu gốc và bản dựng"
                  style={{ width: '100%', borderRadius: 10, marginTop: 8, border: '1px solid var(--vien)' }}
                />
              </details>
            )}
          </div>

          {/* 5 Gói Tài sản Đóng gói */}
          <h3 style={{ margin: '16px 0 8px' }}>5 Gói Tài sản đã đóng gói từ video</h3>
          <div className="gms-packs">
            {/* 1. Gói Nhân vật */}
            <div className="gms-pack">
              <div className="gms-pack-head">
                <b>1. Gói Nhân vật ({hoSo.goi.nhanVat.soVai} vai)</b>
                <a className="nut nho" href={`/api/giai-ma-sau?ma=${hoSo.ma}&goi=nhanVat`}>Tải JSON</a>
              </div>
              <div className="yt-cast">
                {hoSo.goi.nhanVat.dienVien.map(d => (
                  <div key={d.id} className="gms-nv">
                    <HinhNV d={d} kieu={p.kieuNV} goi={pcHien} vai={DUNG} lt={null} w={60} h={72} />
                    <b>{d.ten}</b>
                    <small>{d.vai}</small>
                  </div>
                ))}
              </div>
              <div className="gms-pack-act">
                <button className="nut nho chinh" onClick={() => luuKho('nhanVat')}>Lưu thành Tuyến</button>
                <button className="nut nho" onClick={apNhanVatVaoPhim}>Nạp vào phim đang mở</button>
              </div>
            </div>

            {/* 2. Gói Hoạt cảnh */}
            <div className="gms-pack">
              <div className="gms-pack-head">
                <b>2. Gói Hoạt cảnh ({hoSo.goi.hoatCanh.soCanh} cảnh)</b>
                <a className="nut nho" href={`/api/giai-ma-sau?ma=${hoSo.ma}&goi=hoatCanh`}>Tải JSON</a>
              </div>
              <p className="mo nhoti">
                Khổ {hoSo.goi.hoatCanh.kho} · {gio(hoSo.goi.hoatCanh.tongGiay)} · {hoSo.goi.hoatCanh.boiCanhDung.length} bối cảnh ({hoSo.goi.hoatCanh.boiCanhDung.slice(0, 6).join(', ')}).
              </p>
              {(hoSo.goi.hoatCanh.boiCanhMoi.length > 0 || hoSo.goi.hoatCanh.doVatMoi.length > 0) && (
                <p className="mo nhoti">
                  <b>Tự vẽ mới:</b> {[...hoSo.goi.hoatCanh.boiCanhMoi, ...hoSo.goi.hoatCanh.doVatMoi].join(', ')}
                </p>
              )}
              <div className="gms-pack-act">
                <button className="nut nho chinh" onClick={() => luuKho('hoatCanh')}>Lưu vào Kho Template</button>
                <button className="nut nho" onClick={moVaoStudio}>Mở cả hoạt cảnh</button>
              </div>
            </div>

            {/* 3. Gói Giọng nói & Âm thanh */}
            <div className="gms-pack">
              <div className="gms-pack-head">
                <b>3. Gói Giọng nói & Âm thanh</b>
                <a className="nut nho" href={`/api/giai-ma-sau?ma=${hoSo.ma}&goi=giongNoi`}>Tải JSON</a>
              </div>
              <p className="mo nhoti">
                Tốc độ: <b>{hoSo.goi.giongNoi.tocNoi}×</b> · Nhạc: <b>{TEN_NHAC[hoSo.goi.giongNoi.nhac ?? ''] ?? 'Không'}</b> · {hoSo.goi.giongNoi.banDoDong.length} mốc SFX
              </p>
              <div className="gms-tags">
                {hoSo.goi.giongNoi.vaiGiong.map(v => (
                  <span key={v.id} className="tem">{v.ten}: {TEN_GIONG[v.giong] ?? v.giong} ({v.vieneu}{v.f0Hz ? ` · ${v.f0Hz}Hz` : ''})</span>
                ))}
              </div>
              <div className="gms-pack-act">
                <button className="nut nho chinh" onClick={apGiongVaoPhim}>Áp vào phim đang mở</button>
              </div>
            </div>

            {/* 4. Gói Hiệu ứng */}
            <div className="gms-pack">
              <div className="gms-pack-head">
                <b>4. Gói Hiệu ứng & Đạo diễn</b>
                <a className="nut nho" href={`/api/giai-ma-sau?ma=${hoSo.ma}&goi=hieuUng`}>Tải JSON</a>
              </div>
              <p className="mo nhoti">
                Nhịp trung bình: <b>{hoSo.goi.hieuUng.nhipTrungBinh}s/cảnh</b> · Cách kể: <b>{hoSo.goi.hieuUng.cachKe}</b>
              </p>
              <div className="gms-tags">
                {hoSo.goi.hieuUng.mayQuay.slice(0, 4).map(m => <span key={m} className="tem">{m}</span>)}
                {hoSo.goi.hieuUng.chuyenCanh.slice(0, 3).map(c => <span key={c} className="tem xanh">{c}</span>)}
                {hoSo.goi.hieuUng.gag.map(g => <span key={g} className="tem cam">gag:{g}</span>)}
                {hoSo.goi.hieuUng.hinhDong.slice(0, 4).map(h => <span key={h} className="tem">hd:{h}</span>)}
              </div>
            </div>

            {/* 5. Gói Phong cách */}
            <div className="gms-pack">
              <div className="gms-pack-head">
                <b>5. Gói Phong cách (4 tầng)</b>
                <a className="nut nho" href={`/api/giai-ma-sau?ma=${hoSo.ma}&goi=phongCach`}>Tải JSON</a>
              </div>
              <div className="yt-colors">
                {[pcHien.mau.t1, pcHien.mau.t2, pcHien.mau.dat, pcHien.mau.go, pcHien.mau.n1, pcHien.mau.n2, pcHien.net].map((m, idx) => (
                  <i key={idx} title={m} style={{ background: m }} />
                ))}
              </div>
              <p className="mo nhoti">
                {TEN_KIEU_NV[p.kieuNV]} · {TEN_NET[pcHien.kieuNet] ?? pcHien.kieuNet} · {TEN_FONT[pcHien.chu.font]} · Phụ đề {TEN_PHU_DE[pcHien.chu.phuDe]}
              </p>
              <div className="gms-pack-act">
                <button className="nut nho chinh" onClick={() => luuKho('phongCach')}>Lưu vào Kho Phong cách</button>
                <button className="nut nho" onClick={apPhongCachVaoPhim}>Áp vào phim đang mở</button>
              </div>
            </div>
          </div>
        </>
      ) : (
        !dangChay && <p className="mo" style={{ marginTop: 12 }}>Dán một đường dẫn video hoạt hình 2D YouTube ở trên để bắt đầu giải mã sâu 6 tầng và đóng gói 5 bộ tài sản.</p>
      )}
    </div>
  );
}
