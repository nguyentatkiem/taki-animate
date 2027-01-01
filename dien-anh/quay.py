"""Bộ quay điện ảnh: đọc danh sách cú máy (JSON do lib/dien-anh.ts viết), dựng từng khung ra JPG.
Tham số sau --: tệp JSON, thư mục khung, nơi (phong|trong), chiều rộng, [danh sách khung thử]. Khung đã có thì bỏ qua, nên dừng rồi chạy tiếp được."""
import sys, os, json, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.dont_write_bytecode = True
from nhan_vat import *; from co_the import *
tep, ra, noi, W = sys.argv[sys.argv.index('--') + 1:][:4]; thu = sys.argv[sys.argv.index('--') + 5:]; W = int(W); ban = json.load(open(tep)); FPS = ban['fps']; TONG = round(ban['giay'] * FPS); os.makedirs(ra, exist_ok=True); s = bpy.context.scene; V = lambda *a: Vector(a)
em = lambda x: (lambda t: t * t * (3 - 2 * t))(max(0.0, min(1.0, x)))
def bat(x): return 1 - math.exp(-6 * x) * math.cos(9 * x) if x > 0 else 0.0  # vào dáng có nảy nhẹ
def runT(t, a, i=0): return a * (math.sin(t * 47 + i * 2.1) * 0.6 + math.sin(t * 71 + i * 1.3) * 0.4)
def huong(o, p, d, net, goc, khau): o.location = p; o.rotation_euler = (Vector(d) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); o.data.dof.focus_distance = net; o.data.angle = math.radians(goc); o.data.dof.aperture_fstop = khau
def lerp3(a, b, t): return tuple(x + (y - x) * t for x, y in zip(a, b))
def an(goc, tat):
    for o in goc: o.hide_render = tat
may = mayQuay((0, -10, 0), (0, 0, 0))
# ================= PHÒNG HỌP =================
class Phong:
    CHO = {0: ((0, 0, 0), 0), 1: ((3.05, 2.3, -0.05), -0.4), 2: ((-3.1, 2.6, -0.1), 0.42)}
    def __init__(q, nen):
        nen.inputs[0].default_value = (*tuyen('#C6D3E4'), 1); nen.inputs[1].default_value = 0.42; dung = [c for c in ban['cu'] if c['noi'] == 'phong']; q.ng = {}
        mau = [dict(), dict(toc='#1C1512', kieu='ngan', da='#E0A37C', nam=True, soToc=9000, min=0.018, kinh=True, hat=12), dict(toc='#4A2A18', kieu='bob', da='#F3C09C', soToc=11000, min=0.018, hat=21)]; ids = [n['id'] for n in ban['nguoi']]; ds = [(n['id'], n['ao']) for n in ban['nguoi']]
        if len(ds) < 3: ds.append(('_phu', '#6B7FB8'))  # luôn có thêm một đồng nghiệp cho phòng đỡ trống
        for i, (k, ao) in enumerate(ds):
            m = {c['vai'][k]['mat'] for c in dung if k in c['vai']} | {'thuong', 'nghi', 'soc', 'cuoi'} if i else {c['vai'][k]['mat'] for c in dung}; m |= {'lay', 'hathoi', 'cuoi'} if i == 0 and any(c['viec'] == 'hathoi' for c in dung) else set(); q.ng[k] = Nguoi(ao=ao, matMui=sorted(m), **mau[i]); p, g = q.CHO[i]; q.ng[k].goc.location = p; q.ng[k].goc.rotation_euler = (0, 0, g)
        q.thuTu = [k for k, _ in ds]; tuong = san(chat('tuong', '#D9CDBB', 0.9), ('on', 60, 0.004)); go = san(chat('go', '#9A6238', 0.36, Coat_Weight=0.4, Coat_Roughness=0.18), ('on', 3, 0.004)); toi = chat('toi', '#23262E', 0.5); kinh = chat('kinh', '#EAF4FF', 0.4, Emission_Color=(*tuyen('#DDEEFF'), 1), Emission_Strength=2.4); H = lambda *a: hop(*a)
        H('tuong', (0, 13, 2), (44, 0.3, 18), tuong); H('san', (0, 3, -7.6), (44, 34, 0.3), chat('san', '#6D7480', 0.55)); H('lamri', (0, 12.8, -5.2), (44, 0.2, 4.6), go, 0.04)
        for i in range(4): H('kinh', (-8.4 + i * 2.6, 12.8, 2.9), (2.3, 0.1, 6.0), kinh); H('khung', (-9.7 + i * 2.6, 12.7, 2.9), (0.16, 0.25, 6.4), toi)
        H('khung', (-1.9, 12.7, 2.9), (0.16, 0.25, 6.4), toi); H('man', (4.4, 12.75, 3.1), (5.6, 0.18, 3.8), toi, 0.08); H('hinh', (4.4, 12.62, 3.1), (5.2, 0.04, 3.4), chat('hinh', '#F4F8FF', 0.4, Emission_Color=(*tuyen('#F1F6FF'), 1), Emission_Strength=0.9))
        for i, (c, m) in enumerate(((0.8, '#F26B1F'), (1.35, '#1E40AF'), (1.9, '#2A9D68'), (2.45, '#F26B1F'))): H('cot', (2.8 + i * 1.05, 12.55, 1.7 + c / 2), (0.6, 0.05, c), chat('c%d' % i, m, 0.5, Emission_Color=(*tuyen(m), 1), Emission_Strength=0.5))
        # bàn họp cong ôm phía trước, đồ trên bàn
        H('ban', (0, -3.9, -3.5), (17, 4.4, 0.24), go, 0.08); trang = chat('sutrang', '#F7F4EE', 0.2, Coat_Weight=0.7); giay = chat('giay', '#FBFAF6', 0.8)
        for x, y, m in ((1.75, -2.75, '#F26B1F'), (4.6, -2.3, '#1E40AF'), (-4.7, -2.4, '#2A9D68')):
            c = luoi('coc', lambda P: np.minimum(khoet(np.maximum(np.hypot(P[:, 0], P[:, 1]) - 0.26 - 0.02 * P[:, 2], np.abs(P[:, 2]) - 0.32), np.maximum(np.hypot(P[:, 0], P[:, 1]) - 0.215, -P[:, 2] - 0.25), 0.02), np.hypot(np.hypot(P[:, 0] - 0.3, P[:, 2]) - 0.15, P[:, 1]) - 0.035), (-0.4, -0.4, -0.4), (0.6, 0.4, 0.4), 0.014, trang); c.location = (x, y, -3.05); H('ca', (x, y, -2.86), (0.36, 0.36, 0.02), chat('caphe', '#3A1E10', 0.1), 0.16)
        for x, y, r in ((-1.9, -3.1, 0.2), (3.1, -3.0, -0.25), (-3.4, -3.3, 0.1)):
            for j in range(3): g = H('giay', (x + j * .03, y, -3.37 + j * 0.012), (1.05, 1.45, 0.01), giay, 0.004); g.rotation_euler = (0, 0, r + j * 0.06)
        denDien('chinh', (-3.6, -5.4, 3.6), (0, 0, -0.3), 900, 2.2, '#FFE0BC'); denDien('phu', (5.0, -5, 0.6), (0, 0, -0.5), 330, 4, '#C8DCFF'); denDien('ven', (2.2, 4.2, 4.2), (0, 0, 0), 900, 1.3, '#E4EEFF'); denDien('phong', (0, 5, 7.5), (0, 3, -2), 1500, 8, '#FFF1DD'); q.hat = hatHoi(chat('hathoi', '#EAF7FF', 0.1, Alpha=0.75), 70, 4, (0.005, 0.017)); q.sang = 0.1; R = np.random.default_rng(5); q.chop = {k: np.cumsum(R.uniform(1.4, 3.4, 40)) - R.uniform(0, 1.4) for k in q.ng}
    def dat(q, t, c, i):
        d = t - c['bd']; dai = c['kt'] - c['bd']; u = d / dai; viec = c['viec']; tr = next((x for x in reversed(ban['cu'][:i]) if x['noi'] == 'phong'), None); rungMay = 0.0; q.phunRa = None
        for n, k in enumerate(q.thuTu):
            ng = q.ng[k]; v = c['vai'].get(k) or {'dang': c['vai'].get('ho', {}).get('dang', 'yen') if c['may'] in ('ho', 'rong') and viec in ('giat', 'liec') else 'yen', 'mat': 'soc' if viec == 'giat' else 'nghi' if viec == 'liec' else 'thuong'}; vt = (tr['vai'].get(k) if tr else None) or {'dang': 'yen', 'mat': 'thuong'}; chinh = n == 0
            if not chinh and viec != 'giat' and v['dang'] == 'giat' and c['ai'] == q.thuTu[0]: v = {'dang': 'yen', 'mat': 'cuoi' if c['vai'][q.thuTu[0]]['mat'] in ('vui', 'cuoi') else 'thuong'}
            nhanh = 0.16 if v['dang'] == 'giat' else 0.34; doi = vt['dang'] != v['dang']; e = bat(d / nhanh * 0.55) if doi else 1.0; a, b = dangTay(vt['dang']), dangTay(v['dang']); tay = [phaDang(x, y, e) for x, y in zip(a, b)] if doi else b
            tho = math.sin(t * 2.1 + n * 1.7); dau = [0.03 + 0.012 * tho, 0.02 * math.sin(t * 1.3 + n), 0.05 * math.sin(t * 0.9 + n * 2)]; doc = 0.018 * tho; nhin = [0.0, 0.0]; mat = v['mat']; phong = None; nham = max([0.0] + [1 - abs(t - x) / 0.085 for x in q.chop[k]]); nghieng = 0.0
            if n: huongVao = -1 if n == 1 else 1; dau[2] += 0.1 * huongVao
            if n and viec in ('liec', '', 'nin', 'rung') : w = em((d - 0.15) / 0.3) if viec == 'liec' and (tr is None or tr['viec'] != 'liec') else 1.0; nhin = [0.42 * huongVao * w, 0.03]; dau[2] += 0.14 * huongVao * w
            if n and v['mat'] in ('cuoi', 'vui'): nhin[0] *= 0.6
            if chinh and mat in ('nin', 'lo') and v['dang'] == 'bit':
                x = em(u) if viec == 'nin' and i == 0 else 0.75 + 0.25 * em(u); r = 0.3 + 0.7 * x; phong = 0.25 + 0.85 * x + runT(t, 0.05 * r); dau[0] += 0.05 - 0.09 * x + runT(t, 0.012 * r); dau[2] += runT(t, 0.01 * r, 1); doc += 0.04 * x; nhin[0] = 0.3 * (1 if 0.8 < t % 3.2 < 1.25 else -1 if 1.25 <= t % 3.2 < 1.7 else 0); tay[0] = dict(tay[0]); tay[0]['co_tay'] = tay[0]['co_tay'] + np.array([dau[2] * 1.2, dau[0] * 0.3, doc * 0.9 - dau[0] * 1.1 + 0.03])
            if chinh and viec == 'rung': dau[0] += runT(t, 0.022); dau[1] += runT(t, 0.03, 2); doc += runT(t, 0.012, 3); nhin[0] += 0.12 * math.sin(t * 9)
            if chinh and viec == 'hathoi':
                m = 0.42 * dai
                if d < m: mat = 'lay'; x = em(d / m); dau[0] -= 0.07 * x; doc += 0.01 * x; nham = max(nham, 0.55 * x + 0.12 * math.sin(d * 40) * x); g = [phaDang(y, z, em((d - m * 0.45) / (m * 0.5))) for y, z in zip(dangTay(vt['dang']), dangTay('khuyu'))]; tay = g
                else: x = d - m; mat = 'hathoi' if x < 0.5 else 'cuoi'; no = math.exp(-x * 4.2); dau[0] += (0.44 * no * math.cos(x * 11) + 0.24 * em(1 - (x - 0.5) / 0.3)); doc += -0.2 * no; nham = 1.0 if x < 0.42 else max(nham, 1 - (x - 0.42) / 0.15); nghieng = 0.1 * no; rungMay = 0.09 * no; q.phunRa = x; tay = dangTay('khuyu')
            if viec == 'giat' and v['dang'] == 'giat': x = max(0, d - 0.03 * n); no = math.exp(-x * 5); doc += 0.26 * no * abs(math.cos(x * 9)); dau[0] -= 0.12 * no; nham = 0; rungMay = max(rungMay, 0.03 * no); nhin = [0.3 * huongVao, 0]
            if v['dang'] == 'chi' and chinh: tay = [dict(tay[0]), tay[1]]; tay[0]['co_tay'] = tay[0]['co_tay'] + np.array([0, 0.05 * math.sin(t * 9), 0.06 * math.sin(t * 9)]); dau[1] += 0.05 * math.sin(t * 4.5)
            if v['dang'] == 'xoe' and chinh: dau[1] += 0.09 * em(d / 0.4); doc += 0.03 * math.sin(min(d, 1) * 6)
            assert MAT_MUI[mat]['m'] in ng.mat, f'nhân vật {k} chưa nặn nét mặt {mat}'; ng.goc.rotation_euler = (nghieng, 0, q.CHO[n][1]); ng.dat(tay, mat, tuple(dau), tuple(nhin), min(1, nham), phong, t, doc)
        for o, a, b, r in q.hat:
            x = (q.phunRa or 0) * (0.7 + a * 0.8); o.hide_render = q.phunRa is None or x > 0.75 or x <= 0; hx = np.array([0.35 + b[0] * 0.55, -1.25 - abs(b[1]) * 0.5, -0.5 + b[2] * 0.35]); hx = hx / np.linalg.norm(hx); o.location = np.array([0.1, -1.15, -0.7]) + hx * (2.6 * (1 - math.exp(-3.5 * x))) + np.array([0, 0, -1.4 * x * x])
        lac = (runT(t, rungMay), 0, runT(t, rungMay, 5)); m = c['may']; vao = em(u)
        if m == 'gan': p0, p1, d0, d1, f, g, k = (0.5, -14.4, 0.35), (0.38, -12.6, 0.25), (0.0, 0, -0.72), (0.0, 0, -0.62), None, 25, 1.6
        elif m == 'mat': p0, p1, d0, d1, f, g, k = (0.55, -9.6, -0.15), (0.35, -8.4, -0.2), (0.05, 0, -0.28), (0.02, 0, -0.26), None, 24.5, 1.8
        elif m == 'rong': p0, p1, d0, d1, f, g, k = (0.9, -23.5, 1.9), (0.5, -21.8, 1.7), (0.05, 0, -1.15), (0.05, 0, -1.1), None, 24, 2.4
        elif m == 'ho': p0, p1, d0, d1, f, g, k = (-0.6, -12.0, 0.7), (-0.2, -11.0, 0.6), (2.6, 2.2, -0.75), (2.75, 2.2, -0.65), 13.6, 26, 1.6
        else: p0, p1, d0, d1, f, g, k = (0.35, -11.5, -0.2), (0.0, -3.2, -2.35), (0, 0, -0.6), (0, 0, -2.4), None, 25, 1.8; vao = u * u
        P, Q = Vector(lerp3(p0, p1, vao)) + Vector(lac), lerp3(d0, d1, vao); huong(may, P, Q, f if f else (P - Vector(Q)).length - (1.0 if m != 'lao' else 0.6), g, k); xa = m in ('mat', 'gan', 'lao')
# ================= BÊN TRONG CƠ THỂ =================
class Phoi:
    def __init__(q, nen):
        q.nen = ('#6B2A2E', 0.5); q.sang = 0.15; tr = set(bpy.data.objects); k = q.k = longNguc(); [p.flip() for p in k['vo'].data.polygons]; k['vo'].data.materials[0].use_backface_culling = True
        denDien('chinh', (-2.2, -4.2, 2.8), (0, 0, 0), 420, 1.5, '#FFE6D2'); denDien('phu', (2.5, -3.6, -0.6), (0.5, 0, -0.3), 130, 2, '#FFA898'); denDien('ven', (1.8, 1.1, 2.4), (0.6, 0, 0.2), 300, 0.8, '#FFD8BC'); denDien('ven2', (-2.0, 1.1, 1.2), (-0.8, 0, 0), 260, 0.8, '#FFC4AC'); q.hat = hatHoi(chatHoi(), 90, 11); la = [d for d in cayPheQuan() if d[2] < 0.05]; R = np.random.default_rng(3); q.la = [la[R.integers(len(la))] for _ in q.hat]
        vM = chat('vang', '#FFB400', 0.45, Specular_IOR_Level=0.2, Emission_Color=(*tuyen('#FF9A00'), 1), Emission_Strength=0.35); q.mt = [muiTen(vM) for _ in range(6)]; q.vat = set(bpy.data.objects) - tr
    def dat(q, t, c, i):
        d = t - c['bd']; u = d / (c['kt'] - c['bd']); v = c['viec']; k = q.k; ph = {'ep': 0.55 - 0.45 * em(d / 0.7), 'doi': 0.1 + 0.75 * em((d - 0.35) / 0.7), 'cang': 0.85 + 0.2 * em(u)}[v]; r = {'ep': 0.0, 'doi': 0.03, 'cang': 0.09}[v]; ru = runT(t, r)
        for x in k['phoi']: x.value = max(0, min(1, ph + ru))
        k['khi'].value = max(0, min(1, ph * 0.9 + ru * 1.5)); n = (t * 1.5) % 1; k['tim'].value = math.exp(-((n - 0.2) / 0.09) ** 2) + 0.55 * math.exp(-((n - 0.42) / 0.08) ** 2); s1 = 1 + 0.16 * ph; k['cay'].scale = (s1, s1, 1 + 0.1 * ph)
        for (o, a, b, rr), l in zip(q.hat, q.la):
            ben = 1 if l[1][0] > 0 else -1; cd = [np.array(l[1]) + (0, -0.1, 0), np.array([0.5 * ben, -0.24, 0.55]) + b * 0.05, np.array([0, -0.26, 1.1]) + b * (0.07, 0.03, 0.07), np.array([0, -0.26, 2.0]) + b * (0.075, 0.03, 0.2), np.array([0, -0.26, 3.4]) + b * (0.075, 0.03, 0.2)]
            if v == 'ep': x = (d * 0.95 + a * 0.75 - 0.25); x = x % 1.15; o.hide_render = x <= 0 or x > 1
            elif v == 'doi': x = 0.72 + 0.1 * math.sin(a * 9) - (0.62 * em((d - 0.25 - a * 0.25) / 0.75)) + 0.02 * math.sin(t * 20 + a * 30); o.hide_render = False
            else: x = 0.45 + 0.32 * abs(math.sin(t * 5 + a * 6.3)) * a + 0.02 * math.sin(t * 31 + a * 40); o.hide_render = False
            o.location = tren(cd, x)
        for j, o in enumerate(q.mt):
            e = em((d - 0.2 - 0.06 * j) / 0.25); nh = 0.12 * math.sin(d * 9 - j * 0.6)
            if v == 'doi': sx = -1 if j % 2 else 1; z = 2.0 - (j // 2) * 0.85; o.location = (sx * 0.66, -0.7, z - 0.25 * (1 - e) + nh); o.rotation_euler = (0, 0, 0); o.scale = (e * 0.8,) * 3
            elif v == 'cang': g = j / 6 * 2 * math.pi + 0.5; o.location = (1.3 * math.cos(g) * (1 + nh * .4), -1.3, 0.1 + 1.9 * math.sin(g) * (1 + nh * .4)); o.rotation_euler = (0, -g - math.pi / 2, 0); o.scale = (e * 0.8,) * 3
            o.hide_render = v == 'ep' or e <= 0.01
        A = {'ep': ((0.6, -10.2, 0.6), (0.3, -8.9, 1.1), (0, 0, 0.05), (0, 0, 0.5)), 'doi': ((-0.9, -9.6, 1.4), (-0.4, -9.9, 0.7), (0, 0, 0.7), (0, 0, 0.1)), 'cang': ((1.6, -10.4, -0.6), (0.7, -9.3, -0.1), (0, 0, 0.1), (0, 0, 0.12))}[v]; la = (runT(t, 0.03) if v == 'cang' else 0, 0, runT(t, 0.03, 3) if v == 'cang' else 0); P = Vector(lerp3(A[0], A[1], em(u))) + Vector(la); Q = Vector(lerp3(A[2], A[3], em(u))); huong(may, P, Q, (P - Q).length - 0.5, 33, 1.8)
class TaiQ:
    def __init__(q, nen):
        q.nen = ('#8A4A48', 0.5); q.sang = 0.0; tr = set(bpy.data.objects); q.k = taiTrong(); denDien('a', (-2.4, -5, 3.6), (0, 0, .3), 520, 1.6, '#FFE9D6'); denDien('b', (3, -4, -1), (0, 0, .3), 170, 2, '#FFB9A8'); denDien('c', (.2, -1.6, 2.6), (0, 0, .6), 60, .6, '#FFFFFF'); q.hat = hatHoi(chatHoi(), 110, 7, (0.016, 0.036)); q.vat = set(bpy.data.objects) - tr
    def dat(q, t, c, i):
        d = t - c['bd']; dai = c['kt'] - c['bd']; u = d / dai; nhi = c['viec'] == 'thung'; k = q.k; ph = (0.35 + 0.65 * em(u * 1.6)) if nhi else 0.45 * em((u - 0.55) / 0.4); k['phong'].value = max(0, min(1, ph + runT(t, 0.09 * ph))); k['rach'].value = em((u - 0.62) / 0.1) if nhi else 0; k['xuong'].location = (0.05 * ph + runT(t, 0.012 * ph), 0, runT(t, 0.012 * ph, 2))
        for o, a, b, r in q.hat:
            if nhi: x = 0.86 + 0.14 * a + 0.05 * math.sin(t * 13 + a * 50); pt = tren(DUONG_TAI, x) + b * np.array([.16, .05, .2]) + (0.12, -.12, 0.08); ra2 = em((u - 0.64) / 0.3) * (a < 0.4); pt = pt + ra2 * np.array([1.6 + a, -.1, .1 + b[2] * .2]) if ra2 > 0 else pt; pt[0] = pt[0] if ra2 > 0 else min(pt[0], 0.46); o.hide_render = False
            else: x = u * 1.5 - a * 0.55; o.hide_render = x <= 0; pt = tren(DUONG_TAI, min(x, 0.93 + 0.07 * a)) + b * np.array([.045, .03, .045]) * (1 + 2.2 * em((x - 0.8) / 0.2)) + (0, -.08, 0); pt[0] = min(pt[0], 0.48)
            o.location = pt
        if nhi: P, Q = lerp3((1.7, -5.6, 1.1), (1.35, -4.5, 0.95), em(u)), lerp3((0.4, 0, .62), (0.5, 0, .62), em(u)); g = 27
        else: P, Q = lerp3((-1.0, -8.0, -1.9), (0.5, -8.6, 0.7), em(u * 1.15)), lerp3((-1.1, 0, -1.3), (-0.05, 0, 0.5), em(u * 1.15)); g = 31
        P, Q = Vector(P) + Vector((runT(t, 0.02 * ph), 0, runT(t, 0.02 * ph, 4))), Vector(Q); huong(may, P, Q, (P - Q).length, g, 1.8)
class HongQ:
    def __init__(q, nen):
        q.nen = ('#4A1418', 0.3); q.sang = 0.1; tr = set(bpy.data.objects); q.k = longHong(); denDien('a', (-.3, -1.0, .6), (.3, 3, 0), 60, .5, '#FFE2D0'); denDien('b', (-.4, 2.2, .3), (1.2, 3, .2), 40, .4, '#FFD9C4'); q.hat = hatHoi(chatHoi(), 60, 9, (0.012, 0.03)); q.vat = set(bpy.data.objects) - tr
    def dat(q, t, c, i):
        d = t - c['bd']; u = d / (c['kt'] - c['bd']); k = q.k; e = em((u - 0.2) / 0.22); k['phong'].value = max(0, min(1, 0.7 * em(u / 0.25) + runT(t, 0.12))); k['rach'].value = e; k['muc'].default_value = e
        for o, a, b, r in q.hat: x = (a + d * 0.9) % 1; o.location = (0.25 + b[0] * 0.28 + em((x - 0.5) * 3) * 0.3, 7.5 - 8.5 * x, b[2] * 0.3); o.hide_render = False
        P = Vector(lerp3((-.55, -2.0, -.1), (-.3, -1.1, 0.0), em(u))) + Vector((runT(t, 0.025), 0, runT(t, 0.025, 2))); Q = Vector(lerp3((.45, 3, .15), (.95, 3, .35), em(u))); huong(may, P, Q, 4.3, 52, 2.2)
LOP = {'phong': Phong, 'phoi': Phoi, 'tai': TaiQ, 'hong': HongQ}; can = [k for k in LOP if (k == 'phong') == (noi == 'phong') and any(c['noi'] == k for c in ban['cu'])]
def cuLuc(t): return next((i for i, c in enumerate(ban['cu']) if c['bd'] <= t < c['kt']), len(ban['cu']) - 1)
fs = [int(x) for x in thu[0].split(',')] if thu else range(TONG); viec = {}
for f in fs:
    i = cuLuc((f + 0.5) / FPS); n = ban['cu'][i]['noi']
    if n in can and not (os.path.exists(f'{ra}/{f:05d}.jpg') and not thu): viec.setdefault(n, []).append((f, i))
xong = 0; tong = sum(map(len, viec.values())); print('TIEN', 0, tong, flush=True)
for n in can:
    if n not in viec: continue
    for o in list(bpy.data.objects):
        if o != may: bpy.data.objects.remove(o, do_unlink=True)
    w = bpy.data.worlds.get('w') or bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; nen = w.node_tree.nodes['Background']; q = LOP[n](nen)
    if hasattr(q, 'nen'): nen.inputs[0].default_value = (*tuyen(q.nen[0]), 1); nen.inputs[1].default_value = q.nen[1]
    xuat('', W, W * 16 // 9, 16 if W < 700 else ban.get('mau', 24), sang=q.sang)
    for f, i in viec[n]:
        q.dat(f / FPS if f / FPS >= ban['cu'][i]['bd'] else ban['cu'][i]['bd'], ban['cu'][i], i); tam = f'{ra}/_{f:05d}.jpg'; s.render.filepath = tam; t0 = time.time(); bpy.ops.render.render(write_still=True); os.replace(tam, f'{ra}/{f:05d}.jpg'); xong += 1; print('TIEN', xong, tong, n, f, round(time.time() - t0, 2), flush=True)
