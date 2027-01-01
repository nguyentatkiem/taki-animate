"""Nhân vật kiểu mới: mặt nặn liền khối, mắt cầu thật có mí, tóc từng sợi, tay đủ đốt."""
from cong_cu import *
MAT = [(-0.4, -0.68, 0.06), (0.4, -0.68, 0.06)]
# Miệng: w nửa rộng, h nửa cao khi há, c độ cong (âm là mếu, dương là cười), ham là hàm hạ xuống
MIENG = {'mim': dict(w=0.13, h=0, c=-1.0), 'ngang': dict(w=0.15, h=0, c=0.05), 'cuoi': dict(w=0.21, h=0, c=0.95), 'o': dict(w=0.17, h=0.17, c=-0.1, ham=0.16), 'ha': dict(w=0.25, h=0.25, c=-0.2, ham=0.26), 'toe': dict(w=0.34, h=0.17, c=0.85, ham=0.12), 'nghien': dict(w=0.32, h=0.1, c=-0.55, ham=0.03)}
def _mieng(P, m):
    """Trả khoảng cách tới mép miệng há (âm là bên trong lòng miệng)."""
    x, z = P[:, 0], P[:, 2]; zc = -0.575 + m['c'] * 1.2 * x * x - m.get('ham', 0) * 0.25; b = (z - zc) / m['h']; e = np.sqrt((x / m['w']) ** 2 + b * b) + 1e-6; return (e - 1) / (np.sqrt((x / m['w'] ** 2) ** 2 + (b / m['h']) ** 2) / e + 1e-6), zc
def sdfDau(P0, mieng='mim', nam=False):
    m = MIENG[mieng]; P = P0.copy(); t = np.clip((-0.6 - P[:, 2]) / 0.3, 0, 1); P[:, 2] += m.get('ham', 0) * t * t * (3 - 2 * t) * np.clip((-P0[:, 1] + 0.3) * 2, 0, 1) * np.clip((P0[:, 2] + 1.35) * 4, 0, 1)
    Q = P.copy(); Q[:, 0] = np.abs(Q[:, 0]); d = elip(P, (0, 0.12, 0.2), (0.98, 1.0, 1.02)); d = hoa(d, elip(P, (0, -0.16, -0.42), (0.74, 0.74, 0.6)), 0.4); d = hoa(d, cau(Q, (0.44, -0.5, -0.4), 0.33), 0.3); d = hoa(d, elip(P, (0, -0.68, -0.86), (0.2, 0.17, 0.14)), 0.28)
    if nam: d = hoa(d, elip(Q, (0.34, -0.36, -0.72), (0.36, 0.42, 0.3)), 0.25)
    d = khoet(d, cau(Q, (0.4, -0.98, 0.07), 0.25), 0.22); d = hoa(d, que(Q, (0.2, -0.88, 0.37), (0.6, -0.76, 0.36), 0.05 + 0.02 * nam), 0.2); k = 1 + 0.22 * nam
    d = hoa(d, que(P, (0, -0.86, 0.12), (0, -1.02, -0.18), 0.045 * k, 0.085 * k), 0.16); d = hoa(d, elip(P, (0, -1.06, -0.22), (0.115 * k, 0.11 * k, 0.1 * k)), 0.07); d = hoa(d, elip(Q, (0.1 * k, -1.0, -0.25), (0.066 * k, 0.085, 0.066 * k)), 0.05); d = khoet(d, elip(Q, (0.052 * k, -1.05, -0.315), (0.028, 0.05, 0.03)), 0.03)
    x = Q[:, 0]; ym = -0.865 + 0.7 * x * x
    if m['h'] == 0: z = -0.565 + m['c'] * 1.286 * x * x; w = m['w']; d = hoa(d, np.sqrt((P[:, 1] - ym) ** 2 + (P[:, 2] - z - 0.042) ** 2 * 1.3 + np.maximum(x - w, 0) ** 2 * 1.6) - 0.052, 0.05); d = hoa(d, np.sqrt((P[:, 1] - ym - 0.005) ** 2 + (P[:, 2] - z + 0.05) ** 2 + np.maximum(x - w + 0.03, 0) ** 2 * 1.8) - 0.058 + 0.02 * nam, 0.05); d = khoet(d, np.sqrt((P[:, 1] - ym + 0.065) ** 2 * 0.35 + (P[:, 2] - z) ** 2 + np.maximum(x - w - 0.07, 0) ** 2) - 0.012, 0.03)
    else: e, _ = _mieng(P0, m); d0 = d; d = hoa(d, np.hypot(np.maximum(np.abs(e - 0.03), 0), P[:, 1] - ym - 0.02) - 0.062, 0.05); d = khoet(d, np.maximum(e + 0.012, P[:, 1] + 0.28), 0.03)
    tai = elip(Q, (0.99, 0.12, -0.1), (0.09, 0.2, 0.27)); tai = khoet(tai, elip(Q, (1.07, 0.08, -0.08), (0.07, 0.12, 0.18)), 0.05); d = hoa(d, tai, 0.08)
    # mí dưới nặn liền vào má: lưng tròn ôm nhãn cầu, viền trên cong, không còn vỏ rời nhìn như túi mắt
    E = [float(x) for x in MAT[1]]; mi = np.maximum(cau(Q, E, 0.318), (Q[:, 2] - E[2]) + 0.16 - 0.35 * (Q[:, 0] - E[0]) ** 2); d = hoa(d, mi, 0.13); d = np.maximum(d, -cau(Q, E, 0.297)); return hoa(d, que(P0, (0, 0.2, -0.8), (0, 0.4, -1.72), 0.27 * k, 0.27 * k), 0.2)
def rangLuoi(mieng, cha, vR, vL):
    m = MIENG[mieng]
    if m['h'] == 0: return []
    kq = []; w, h, ha = m['w'], m['h'], m.get('ham', 0)
    for tren in (1, -1):
        if tren < 0 and mieng not in ('nghien', 'ha'): continue
        def f(P):
            x = P[:, 0]; zc = -0.575 + m['c'] * 1.2 * x * x - ha * 0.25; z0 = zc + tren * (h * np.sqrt(np.clip(1 - (x / (w * 1.12)) ** 2, 0.02, 1)) * (0.52 if mieng == 'nghien' else 0.86)); return np.maximum(np.maximum(np.abs(P[:, 1] + 0.79 - 0.75 * x * x) - 0.03, np.abs(P[:, 2] - z0) - (0.055 if mieng == 'nghien' else 0.06)), np.abs(x) - w * 1.02) - 0.012 + 0.014 * np.abs(np.cos(x * 42)) ** 14
        kq.append(luoi('rang', f, (-0.45, -0.95, -1.05), (0.45, -0.5, -0.2), 0.009, vR))
    if mieng != 'nghien': kq.append(luoi('luoi', lambda P: elip(P, (0, -0.52, -0.575 - ha * 0.25 - h * 0.62), (w * 0.72, 0.3, 0.085)) + 0.012 * np.exp(-(P[:, 0] / 0.03) ** 2), (-0.4, -0.95, -1.1), (0.4, -0.1, -0.4), 0.014, vL))
    for o in kq: o.parent = cha
    return kq
DA = tuyen('#F0B48E')
def mauDa(P, mieng='mim', nam=False, da=DA):
    m = MIENG[mieng]; da = np.array(da); H = lambda a, b, c: da * np.array([a, b, c]); Q = P.copy(); Q[:, 0] = np.abs(Q[:, 0]); c = np.tile(da, (len(P), 1)); g = 0.45 if nam else 1; c = tron(c, H(.93, .34, .42), dom(Q, (0.55, -0.72, -0.32), 0.27, 0.6 * g)); c = tron(c, H(.93, .32, .38), dom(P, (0, -1.1, -0.22), 0.16, 0.55)); c = tron(c, H(.86, .44, .48), dom(Q, (1.05, 0.1, -0.1), 0.25, 0.5)); x = Q[:, 0]; truoc = P[:, 1] < -0.6; moi = H(.8, .36, .4) if nam else H(.68, .18, .25)
    if m['h'] == 0: z = -0.565 + m['c'] * 1.286 * x * x; k = np.clip(1.25 - np.sqrt((x / (m['w'] + 0.12)) ** 2 + ((P[:, 2] - z) / 0.1) ** 2), 0, 0.25) * 4 * truoc; c = tron(c, moi, k * (0.5 if nam else 0.8)); c = tron(c, H(.23, .06, .08), np.exp(-((P[:, 2] - z) / 0.013) ** 2) * (x < m['w'] + 0.1) * truoc * 0.8)
    else: e, _ = _mieng(P, m); c = tron(c, moi, np.exp(-((e - 0.03) / 0.06) ** 2) * truoc * (0.55 if nam else 0.85)); c = tron(c, tuyen('#4A1014'), (e < 0.0) * (P[:, 1] < 0.0) * np.clip((P[:, 1] + 0.86) * 14, 0, 1))
    return tron(c, H(.78, .57, .56), dom(Q, (0.4, -0.85, -0.12), 0.16, 0.3))
def chatDa(): return san(chat('da', nham=0.44, thuocTinh=True, Subsurface_Weight=0.35, Subsurface_Radius=(0.22, 0.08, 0.045), Subsurface_Scale=0.55, Coat_Weight=0.08, Coat_Roughness=0.35), ('on', 34, 0.0012), ('te', 110, 0.0006))
def chatMat():
    m = chat('mat', '#ffffff', 0.12, Coat_Weight=1.0, Coat_Roughness=0.02, Subsurface_Weight=0.1, Subsurface_Scale=0.05); t = m.node_tree; b = t.nodes['Principled BSDF']; N = t.nodes.new; L = t.links.new; to = N('ShaderNodeTexCoord'); tach = N('ShaderNodeSeparateXYZ'); L(to.outputs['Object'], tach.inputs[0])
    gop = N('ShaderNodeCombineXYZ'); L(tach.outputs[0], gop.inputs[0]); L(tach.outputs[2], gop.inputs[1]); da = N('ShaderNodeVectorMath'); da.operation = 'LENGTH'; L(gop.outputs[0], da.inputs[0]); r = N('ShaderNodeValToRGB'); L(da.outputs['Value'], r.inputs[0]); e = r.color_ramp.elements
    e[0].position = 0; e[0].color = (0.002, 0.002, 0.002, 1); e[1].position = 1; e[1].color = (0.86, 0.83, 0.8, 1)
    for p, h in ((0.066, '#050303'), (0.074, '#5A2C12'), (0.12, '#9A5A26'), (0.152, '#4A2410'), (0.168, '#1C0D06'), (0.182, '#E9E2DC')): q = e.new(p); q.color = (*tuyen(h), 1)
    # vân tỏa tròn trong mống mắt
    ph = N('ShaderNodeVectorMath'); ph.operation = 'NORMALIZE'; L(gop.outputs[0], ph.inputs[0]); n = N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 9; n.inputs['Detail'].default_value = 4; L(ph.outputs[0], n.inputs['Vector']); v = N('ShaderNodeMapRange'); v.inputs[1].default_value = 0.3; v.inputs[2].default_value = 0.7; v.inputs[3].default_value = 0.55; v.inputs[4].default_value = 1.5; L(n.outputs[0], v.inputs[0]); tr = N('ShaderNodeVectorMath'); tr.operation = 'SCALE'; L(r.outputs[0], tr.inputs[0]); L(v.outputs[0], tr.inputs['Scale']); chon = N('ShaderNodeMix'); chon.data_type = 'RGBA'; ss = N('ShaderNodeMath'); ss.operation = 'LESS_THAN'; ss.inputs[1].default_value = 0.17; L(da.outputs['Value'], ss.inputs[0]); L(ss.outputs[0], chon.inputs[0]); L(r.outputs[0], chon.inputs[6]); L(tr.outputs[0], chon.inputs[7]); L(chon.outputs[2], b.inputs['Base Color']); return m
def voCau(ten, r, duoi, vl, da=DA, day=0.024):
    """Mí mắt: chỏm cầu, xoay quanh trục ngang để nhắm mở."""
    v, f = [], []; A, B = 48, 20
    for i in range(B + 1):
        for j in range(A + 1): u = math.pi * j / A; w = math.pi * 0.62 * i / B; v.append((r * math.cos(u), -r * math.sin(u) * math.cos(w), r * math.sin(u) * math.sin(w) * (-1 if duoi else 1)))
    for i in range(B):
        for j in range(A): a = i * (A + 1) + j; q = (a, a + 1, a + A + 2, a + A + 1); f.append(q if duoi else q[::-1])
    me = bpy.data.meshes.new(ten); me.from_pydata(v, [], f); me.shade_smooth(); toMau(me, lambda P: tron(np.tile(np.array(da), (len(P), 1)), np.array(da) * np.array([.68, .45, .5]), np.exp(-(P[:, 2] / 0.05) ** 2) * 0.75)); o = vatThe(ten, me, vl); s = o.modifiers.new('day', 'SOLIDIFY'); s.thickness = day; s.offset = 1; b = o.modifiers.new('bo', 'BEVEL'); b.width = 0.009; b.segments = 3; b.limit_method = 'ANGLE'; return o
def ongNhon(ds, r0, r1, k=6):
    """Sợi thuôn ghép thành một lưới: lông mi, lông mày."""
    v, f = [], []
    for duong in ds:
        n = len(duong); g = len(v)
        for i, p in enumerate(duong):
            t = Vector(duong[min(i + 1, n - 1)]) - Vector(duong[max(i - 1, 0)]); a = t.orthogonal().normalized(); b = t.normalized().cross(a); r = r0 + (r1 - r0) * i / (n - 1)
            for j in range(k): u = j * 2 * math.pi / k; v.append(tuple(Vector(p) + a * math.cos(u) * r + b * math.sin(u) * r))
        for i in range(n - 1):
            for j in range(k): f.append((g + i * k + j, g + i * k + (j + 1) % k, g + (i + 1) * k + (j + 1) % k, g + (i + 1) * k + j))
    me = bpy.data.meshes.new('soi'); me.from_pydata(v, [], f); me.shade_smooth(); return me
def tocBob(vl, cha, so=26000, hat=7, kieu='bob'):
    """Tóc ngang cằm có mái: sợi bám theo da đầu rồi buông thẳng, cụp nhẹ vào trong, gom thành lọn."""
    R = np.random.default_rng(hat); M = 22; lon = 520; ga = math.pi * (3 - math.sqrt(5)); i = np.arange(lon); ph = (i * ga) % (2 * math.pi); th0 = np.arccos(1 - 0.62 * (i + 0.5) / lon); chu = R.integers(0, lon, so); phi = ph[chu] + R.normal(0, 0.05, so); th = np.abs(th0[chu] + R.normal(0, 0.035, so)); truoc = -np.sin(phi)  # 1 là phía trước mặt
    laMai = truoc > (0.64 if kieu == 'bob' else 0.45); cuoiZ = np.where(laMai, (0.74 if kieu == 'bob' else 0.82 + 0.16 * np.cos(phi)) + 0.1 * np.abs(np.cos(phi)), (-0.86 + 0.03 * np.sin(ph[chu] * 9)) if kieu == 'bob' else np.where(truoc > -0.15, 0.16, -0.5)) + R.normal(0, 0.022, so); day = 1.045 + (0.13 if kieu == 'bob' else 0.17) * R.random(so) ** 0.7; s = np.linspace(0, 1, M)[None]; tt = th[:, None] + (1.62 - th[:, None]) * s; C = np.array([0, 0.12, 0.2]); rx, ry, rz = 1.03, 1.05, 1.06
    lechPhi = phi[:, None] + 0.0 * s; x = rx * day[:, None] * np.sin(tt) * np.cos(lechPhi); y = ry * day[:, None] * np.sin(tt) * np.sin(lechPhi); z = rz * day[:, None] * np.cos(tt); P = np.stack([x, y, z], -1) + C
    # nối tiếp đoạn buông thẳng tới độ dài cần
    d = np.concatenate([np.zeros((so, 1)), np.cumsum(np.linalg.norm(np.diff(P, axis=1), axis=-1), 1)], 1); zc = P[:, -1, 2]; buong = np.maximum(zc - cuoiZ, 0); ra = np.zeros((so, M, 3))
    for a in range(so if so < 1 else 0): pass
    # tham số chung: cắt ở độ cao cuoiZ
    tong = d[:, -1] + buong; muc = np.where(cuoiZ > zc, 0, 1); kich = np.where(muc == 1, tong, 0)
    for lo in range(0, so, 4000):
        b = slice(lo, min(so, lo + 4000)); Pb, db = P[b], d[b]; n = Pb.shape[0]
        k = np.where(muc[b] == 1, kich[b], np.array([np.interp(-c, -Pb[i, :, 2], db[i]) if Pb[i, 0, 2] > c else 0.05 for i, c in enumerate(cuoiZ[b])])); q = k[:, None] * s
        for i in range(n):
            for e in range(3): ra[lo + i, :, e] = np.interp(q[i], db[i], Pb[i, :, e])
        du = np.maximum(q - db[:, -1:], 0); ra[b, :, 2] -= du; g = np.clip(du / 1.1, 0, 1); ra[b, :, 0] *= 1 + 0.05 * np.sin(g * 3.14) - 0.16 * g ** 2; ra[b, :, 1] = (ra[b, :, 1] - 0.12) * (1 + 0.05 * np.sin(g * 3.14) - 0.16 * g ** 2) + 0.12
    # gom lọn: đuôi sợi chụm về sợi dẫn
    tam = np.zeros((lon, M, 3)); dem = np.zeros(lon)
    np.add.at(tam, chu, ra); np.add.at(dem, chu, 1); tam /= np.maximum(dem, 1)[:, None, None]; w = (0.62 * s ** 1.6)[..., None] * (1 - laMai[:, None, None] * 0.55); ra = ra * (1 - w) + tam[chu] * w; ra += (R.normal(0, 0.006, (so, 1, 3)) + np.cumsum(R.normal(0, 0.0016, (so, M, 3)), 1)) * s[..., None] * np.where(laMai, 0.35, 1)[:, None, None]
    o = soiToc('toc', ra, 0.0062 * math.sqrt(26000 / so) * (1 - 0.72 * s ** 3), vl); o.parent = cha; return o

from khop import *
# Nét mặt: miệng, mi trên, mi dưới (độ), lông mày nâng và nghiêng (dương là lo), má phồng, nước mắt
MAT_MUI = {
    'nin': dict(m='mim', tren=-40, duoi=32, nang=0.05, ngh=14, phong=1.0), 'lo': dict(m='mim', tren=-36, duoi=26, nang=0.04, ngh=18, phong=0.55), 'so': dict(m='nghien', tren=-46, duoi=36, nang=0.08, ngh=20, phong=0), 'khoc': dict(m='nghien', tren=-27, duoi=18, nang=0.02, ngh=24, phong=0.1, le=1), 'soc': dict(m='o', tren=-52, duoi=40, nang=0.12, ngh=6, phong=0), 'met': dict(m='ngang', tren=-13, duoi=27, nang=-0.02, ngh=8, phong=0), 'cuoi': dict(m='cuoi', tren=-28, duoi=27, nang=0.05, ngh=2, phong=0.18), 'vui': dict(m='toe', tren=-32, duoi=24, nang=0.08, ngh=2, phong=0.12), 'hathoi': dict(m='ha', tren=12, duoi=0, nang=-0.05, ngh=-6, phong=0), 'lay': dict(m='o', tren=2, duoi=6, nang=0.1, ngh=16, phong=0), 'nghi': dict(m='ngang', tren=-24, duoi=32, nang=0.03, ngh=-9, phong=0), 'thuong': dict(m='cuoi', tren=-30, duoi=35, nang=0, ngh=2, phong=0)}
class Nguoi:
    def __init__(s, ao='#17864F', toc='#1A0E0A', kieu='bob', da='#F0B48E', nam=False, soToc=26000, min=0.0145, kinh=False, matMui=('nin',), hat=7):
        DAm = tuyen(da); s.nam = nam; sc = bpy.context.scene.collection; s.goc = bpy.data.objects.new('nguoi', None); s.dau = bpy.data.objects.new('dau', None); sc.objects.link(s.goc); sc.objects.link(s.dau); s.dau.parent = s.goc; vD = chatDa(); vT = chat('toc', toc, 0.34, Specular_IOR_Level=0.6, Coat_Weight=0.15); vM = chatMat(); vMi = chat('mi', '#0B0605', 0.4); vR = chat('rang', '#F4EEE2', 0.22, Coat_Weight=0.5, Subsurface_Weight=0.1, Subsurface_Scale=0.05); vL = chat('luoi', '#C4525A', 0.35, Coat_Weight=0.4, Subsurface_Weight=0.2, Subsurface_Scale=0.1); s.mat = {}; s.rl = {}
        def phong(P): Q = P.copy(); Q[:, 0] = np.abs(Q[:, 0]); w = dom(Q, (0.52, -0.62, -0.5), 0.34)[:, None]; h = np.stack([np.sign(P[:, 0]) * 0.75, np.full(len(P), -0.6), np.full(len(P), -0.12)], -1); return P + h * w * 0.24
        for k in {MAT_MUI[x]['m'] for x in matMui}: o = luoi('mat_' + k, lambda P: sdfDau(P, k, nam), (-1.3, -1.35, -2.1), (1.3, 1.3, 1.4), min, vD, lambda P: mauDa(P, k, nam, DAm)); o.parent = s.dau; s.mat[k] = (o, dang(o, 'phong', phong)); s.rl[k] = rangLuoi(k, s.dau, vR, vL)
        s.ds = []; R = np.random.default_rng(3)
        for sx, c in zip((-1, 1), MAT):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=48, radius=0.29); e = bpy.context.object; e.data.shade_smooth(); e.data.materials.append(vM); e.location = c; e.parent = s.dau; tr = voCau('miTren', 0.3, False, vD, DAm); du = voCau('miDuoi', 0.3, True, vD, DAm); tr.location = du.location = c; tr.parent = du.parent = s.dau; long = []; dai = 0.45 if nam else 1
            for i in range(20 if nam else 36):
                u = math.pi * (0.1 + 0.8 * i / (19 if nam else 35)); p = Vector((0.322 * math.cos(u), -0.322 * math.sin(u), 0.0)); h = Vector((math.cos(u) * 0.75 + sx * 0.35, -math.sin(u), 0.25)).normalized(); l = (0.045 + 0.035 * math.sin(u) + (0.045 if math.cos(u) * sx > 0.35 else 0)) * dai; long.append([p + h * l * q + Vector((0, 0, 0.75 * l * q * q)) for q in (0, .33, .66, 1)])
            lm = vatThe('longmi', ongNhon(long, 0.0075, 0.001), vMi); lm.parent = tr; may = []; tm = Vector((0.42 * sx, -0.86, 0.5)); day = 1.5 if nam else 1
            for i in range(200 if nam else 150):
                q = i / (199 if nam else 149); x = 0.17 + 0.5 * q; y = -0.985 + 0.36 * (x - 0.05) ** 1.7; z = 0.5 - 0.06 * q + 0.05 * math.sin(q * 3.1) + R.normal(0, 0.017 * day * (1.2 - q * .7)); a = Vector((sx * x, y, z)) - tm; h = Vector((sx * 0.8, 0.18, 0.3 - q * 0.75)).normalized() * 0.105; may.append([a, a + h * .5 + Vector((0, -0.014, 0)), a + h])
            lo = vatThe('may', ongNhon(may, 0.0082 * (1.15 if nam else 1), 0.002, 5), vMi if not nam else vT); lo.parent = s.dau; lo.location = tm; s.ds.append({'mat': e, 'tren': tr, 'duoi': du, 'may': lo, 'tm': tm, 'sx': sx})
        bob = kieu == 'bob'; lot = luoi('lot', lambda P: np.maximum(elip(P, (0, 0.14, 0.23), (1.02, 1.03, 1.04)), np.maximum(-(P[:, 1] + 0.62 * P[:, 2] * -1 + (0.88 if bob else 1.0)), -(P[:, 2] + (0.62 if bob else np.where(P[:, 1] > 0.25, 0.42, -0.2))))), (-1.1, -1, -0.8), (1.1, 1.25, 1.35), 0.03, vT); lot.parent = s.dau; s.toc = tocBob(vT, s.dau, soToc, hat, kieu)
        if kinh:
            vK = chat('gong', '#1C1D22', 0.25, Coat_Weight=0.6)
            for sx in (-1, 1): bpy.ops.mesh.primitive_torus_add(major_radius=0.37, minor_radius=0.026, major_segments=64, location=(0.42 * sx, -1.0, 0.04), rotation=(math.radians(88), 0, math.radians(14 * sx))); g = bpy.context.object; g.data.shade_smooth(); g.data.materials.append(vK); g.parent = s.dau
            for a, b in (((-0.07, -1.09, 0.1), (0.07, -1.09, 0.1)), ((0.78, -0.9, 0.12), (1.05, 0.1, 0.05)), ((-0.78, -0.9, 0.12), (-1.05, 0.1, 0.05))): g = vatThe('cang', ongNhon([[Vector(a).lerp(Vector(b), i / 6) for i in range(7)]], 0.022, 0.02, 8), vK); g.parent = s.dau
        vG = chat('le', '#8FC9F2', 0.03, Coat_Weight=1.0, Alpha=0.5, Specular_IOR_Level=1.0); vG.surface_render_method = 'BLENDED'; s.le = []
        for sx in (-1, 1):
            for j in range(3): bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=14, radius=0.042); g = bpy.context.object; g.data.shade_smooth(); g.data.materials.append(vG); g.parent = s.dau; s.le.append((g, sx, j / 3))
        vai = san(chat('vai', ao, 0.86, Sheen_Weight=0.35, Sheen_Roughness=0.4, Sheen_Tint=(1, 1, 1, 1)), ('on', 420, 0.0016), ('te', 260, 0.0016)); mong = chat('mong', '#F6B9A8', 0.18, Coat_Weight=0.7, Subsurface_Weight=0.2, Subsurface_Scale=0.1); rong = 1.12 if nam else 1; s.tay = [Tay(b, (1.1 * rong * b, 0.36, -1.98), vD, mong, DAm, min) for b in (-1, 1)]
        def fAo(P):
            Q = P.copy(); Q[:, 0] = np.abs(Q[:, 0]); d = elip(P, (0, 0.34, -2.99), (1.15 * rong, 0.72, 1.55)); d = hoa(d, que(P, (0, 0.34, -3.3), (0, 0.34, -5.4), 1.0, 0.95), 0.4); d = hoa(d, que(Q, (0.35, 0.36, -1.68), (1.0 * rong, 0.36, -1.94), 0.26, 0.36), 0.35); ta = None
            for t in s.tay: L = (P - t.vai.astype('f')) @ t.B.astype('f'); e = que(L, (0, 0, 0), (LU, 0, 0), 0.39, 0.37); e = hoa(e, que(L, (LU, 0, 0), (2.42, 0, 0), 0.37, 0.31), 0.08); e = e + 0.022 * np.sin(L[:, 0] * 15 + L[:, 1] * 5) * np.exp(-((L[:, 0] - LU) / 0.42) ** 2) + 0.012 * np.sin(L[:, 0] * 9 + L[:, 2] * 7); e = hoa(e, np.hypot(np.hypot(L[:, 1], L[:, 2]) - 0.29, (L[:, 0] - 2.42) * 0.7) - 0.05, 0.02); ta = e if ta is None else np.minimum(ta, e)
            d = hoa(d, ta, 0.2); d = d + 0.02 * np.sin(P[:, 0] * 5 + P[:, 2] * 9 + 2 * np.sin(P[:, 0] * 3)) * np.clip((-2.1 - P[:, 2]) * 1.2, 0, 1) * np.clip((1.25 - Q[:, 0]) * 4, 0, 1); d = khoet(d, que(P, (0, 0.26, -1.14), (0, 0.34, -1.4), 0.42, 0.33), 0.03); return hoa(d, np.hypot(np.hypot(P[:, 0], P[:, 1] - 0.3) - 0.37, (P[:, 2] + 1.42 - 0.12 * (P[:, 1] - 0.3)) * 0.55) - 0.07, 0.04)
        s.ao = Ao(luoi('ao', fAo, (-3.35, -0.85, -5.0), (3.35, 1.2, -1.15), 0.024 if min < 0.016 else 0.032, vai), s.tay)
        for o in [s.ao.o] + [v for t in s.tay for v in t.vat]: o.parent = s.goc
    def dat(s, tay, mat, dau=(0, 0, 0), nhin=(0, 0), nham=0.0, phong=None, giay=0.0, doc=0.0):
        """tay: hai bộ dáng tay; mat: tên nét mặt; dau: ba góc quay đầu; nhin: hướng mắt; nham: 0 mở, 1 nhắm."""
        for t, tt in zip(s.tay, tay): t.dat(tt)
        s.ao.dat(tay); e = MAT_MUI[mat]; s.dau.rotation_euler = dau; s.dau.location = (0, 0, doc)
        for k, (o, ph) in s.mat.items():
            o.hide_render = k != e['m']; ph.value = e['phong'] if phong is None else phong
            for r in s.rl[k]: r.hide_render = o.hide_render
        for d in s.ds: a = e['tren'] * (1 - nham) + 14 * nham; b = e['duoi'] * (1 - nham) + 2 * nham; d['tren'].rotation_euler[0] = math.radians(a); d['duoi'].rotation_euler[0] = math.radians(b); d['mat'].rotation_euler = (nhin[1], 0, nhin[0]); d['may'].location = d['tm'] + Vector((0, 0, e['nang'])); d['may'].rotation_euler = (0, math.radians(e['ngh']) * d['sx'], 0)
        for g, sx, j in s.le:
            g.hide_render = not e.get('le'); q = (giay * 0.9 + j) % 1; z = -0.2 - 0.62 * q; g.location = (sx * (0.5 + 0.16 * math.sin(q * 3)), -0.965 + 0.32 * q * q + 0.04, z); g.scale = (0.8, 0.6, 1.0 + 0.5 * q)
