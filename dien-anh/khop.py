"""Khớp tay: vai, khuỷu, cổ tay, ba đốt mỗi ngón. Nặn tay duỗi thẳng một lần rồi uốn từng điểm theo khớp, nên khuỷu gập sâu vẫn không bẹp."""
from cong_cu import *
LU, LL = 1.5, 1.85; CT = LU + LL; NGHIENG = math.radians(32)
# mỗi ngón: gốc, hướng (trong hệ bàn tay: x theo ngón, y về phía ngón cái, z là mu bàn tay), độ dài ba đốt, bán kính
_n = lambda a: (math.cos(math.radians(a)), math.sin(math.radians(a)), 0)
NGON = [((0.1, 0.15, -0.04), (0.62, 0.74, -0.26), (0.24, 0.22, 0.17), 0.103), ((0.47, 0.215, 0), _n(8), (0.26, 0.2, 0.15), 0.088), ((0.49, 0.07, 0.01), _n(2), (0.29, 0.21, 0.16), 0.09), ((0.47, -0.075, 0), _n(-4), (0.27, 0.2, 0.15), 0.086), ((0.42, -0.205, -0.01), _n(-12), (0.2, 0.15, 0.13), 0.075)]
def diemNgon(i):
    g, h, l, r = NGON[i]; h = np.array(h) / np.linalg.norm(h); p = [np.array(g, float)]
    for a in l: p.append(p[-1] + h * a)
    return p, h, r
def xoay(P, J, v, w):
    """Quay từng điểm quanh khớp J theo véc tơ quay v nhân trọng số w."""
    g = float(np.linalg.norm(v))
    if g < 1e-6: return P
    k = np.asarray(v, 'f') / g; a = (w * g)[:, None]; Q = P - J; c, s = np.cos(a), np.sin(a); return J + Q * c + np.cross(k, Q) * s + k * (Q @ k)[:, None] * (1 - c)
def ms(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def vec(R):
    """Ma trận quay ra véc tơ quay."""
    q = Matrix(R.tolist()).to_quaternion(); q.normalize()
    if q.w < 0: q.negate()
    a, g = q.to_axis_angle(); return np.array(a) * g
def tach(R):
    """Tách phần xoắn quanh trục x và phần vung còn lại: R = vung @ xoan."""
    u = R[:, 0]; x = np.array([1.0, 0, 0]); v = np.cross(x, u); c = float(u[0])
    if np.linalg.norm(v) < 1e-6: V = np.eye(3) if c > 0 else np.diag([-1.0, 1, -1])
    else: a = v / np.linalg.norm(v); V = np.array(Matrix.Rotation(math.acos(max(-1, min(1, c))), 3, Vector(a)))
    X = V.T @ R; return V, math.atan2(X[2, 1], X[1, 1])
def chuan(v): v = np.array(v, float); return v / np.linalg.norm(v)
class Tay:
    """ben: -1 là tay phải của nhân vật (bên trái người xem)."""
    def __init__(s, ben, vai, da, mong, mauDa, min=0.0135):
        s.ben = ben; s.vai = np.array(vai, float); c, n = math.cos(NGHIENG), math.sin(NGHIENG); s.B = np.array([[ben * c, 0, ben * n], [0, -1, 0], [-n, 0, c]])  # cột: x dọc tay, y phía ngón cái, z mu tay
        s.B = np.stack([np.array([ben * c, 0, -n]), np.array([0, -1.0, 0]), np.array([ben * n, 0, c])], 1); s.dau = [diemNgon(i) for i in range(5)]; O = np.array([CT, 0, 0])
        def f(P):
            Q = P - O.astype('f'); d = que(P, (1.75, 0, 0), (2.35, 0, 0.0), 0.27, 0.275); d = hoa(d, que(P, (2.35, 0, 0), (CT, 0, 0), 0.275, 0.165), 0.1); lp = None
            for i in range(1, 5): p = s.dau[i][0][0]; e = que(Q, (0.05, p[1] * 0.45, 0), p - np.array([0.03, 0, 0.0]), 0.145, 0.105); lp = e if lp is None else hoa(lp, e, 0.1)
            lp = hoa(lp, que(Q, (0.04, 0.05, -0.02), s.dau[0][0][1], 0.13, 0.115), 0.12); d = hoa(d, lp, 0.14)
            for i in range(5):
                p, h, r = s.dau[i]; e = que(Q, p[0], p[1], r * 1.06, r); e = hoa(e, que(Q, p[1], p[2], r, r * 0.95), 0.02); e = hoa(e, que(Q, p[2], p[3] - h * r * 0.8, r * 0.95, r * 0.86), 0.02); d = hoa(d, e, 0.05 if i == 0 else 0.028)
            return d
        def m(P):
            Q = P - O.astype('f'); c = np.tile(np.array(mauDa), (len(P), 1)); hong = np.array(mauDa) * np.array([0.92, 0.5, 0.45])
            for p, h, r in s.dau: c = tron(c, hong, dom(Q, p[0], .1, .3)); c = tron(c, hong, dom(Q, p[1], .07, .3)); c = tron(c, hong, dom(Q, p[3], .1, .5))
            return c
        s.o = luoi('tay', f, (1.45, -0.42, -0.42), (4.75, 0.75, 0.42), min, da, m)
        if ben > 0: s.o.data.flip_normals()
        n = len(s.o.data.vertices); P = np.empty(n * 3, 'f'); s.o.data.vertices.foreach_get('co', P); s.P = P.reshape(-1, 3); s.chuoi = s._ngon(s.P); s.mong = []
        for i in range(5):
            p, h, r = s.dau[i]; z = np.array([0, 0, 1.0]) if i else chuan(np.cross(np.cross(h, (-0.45, 0.5, 0.72)), h)); z = chuan(z - h * (z @ h)); q = p[3] - h * r * 0.62 + z * r * 0.6 + O; bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12); g = bpy.context.object; g.data.shade_smooth(); g.data.materials.append(mong); v = np.empty(len(g.data.vertices) * 3, 'f'); g.data.vertices.foreach_get('co', v); v = v.reshape(-1, 3) * np.array([r * 0.92, r * 0.66, r * 0.36]); Y = np.cross(z, h); s.mong.append((g, (q + v[:, :1] * h + v[:, 1:2] * Y + v[:, 2:] * z).astype('f'), i))
            if ben > 0: g.data.flip_normals()
        s.vat = [s.o] + [m[0] for m in s.mong]
    def _ngon(s, P):
        """Điểm thuộc ngón nào, và đã qua từng khớp bao nhiêu."""
        Q = P - np.array([CT, 0, 0], 'f'); D = np.stack([que(Q, p[0], p[3], r) for p, h, r in s.dau], 1); g = D.argmin(1); return [(np.where((g == i) & ((Q - p[0].astype('f')) @ h.astype('f') > -0.12))[0], p, h) for i, (p, h, r) in enumerate(s.dau)]
    def bien(s, P, tt, chuoi=None, vaiW=None, ngonNao=None):
        """tt: co_tay, khuyu (hướng khuỷu), ngon (hướng ngón), mu (hướng mu bàn tay), gap [cái, trỏ, giữa, nhẫn, út], doi (ngón cái khép), nhun."""
        P = P.copy(); X0 = P[:, 0].copy(); L = s.B.T; O = np.array([CT, 0, 0], 'f'); gap = tt['gap']
        for i in range(5):
            if ngonNao is not None and i != ngonNao: continue
            idx, p, h = chuoi[i] if ngonNao is None else (np.arange(len(P)), *s.dau[i][:2])
            if len(idx) == 0: continue
            q = P[idx]; k = gap[i]; doc = (q - O - p[0].astype('f')) @ h.astype('f'); l = NGON[i][2]; truc = np.array([0, 1.0, 0]) if i else chuan(np.cross(h, (0.35, -0.75, -0.55))); goc = (1.35 * k, 1.75 * k, 1.1 * k) if i else (0.35 * k, 0.75 * k, 0.9 * k)
            q = xoay(q, p[2] + O, truc * goc[2], ms(l[0] + l[1] - 0.05, l[0] + l[1] + 0.05, doc)); q = xoay(q, p[1] + O, truc * goc[1], ms(l[0] - 0.06, l[0] + 0.06, doc))
            if i == 0: d = tt.get('doi', 0); q = xoay(q, p[0] + O, np.array([-0.9 * d, 0.55 * d, -0.35 * d]), ms(-0.05, 0.2, doc))
            else: q = xoay(q, p[0] + O, np.array([0, 0, 0.12 * tt.get('xoe', 0) * (2.2 - i)]), ms(-0.06, 0.1, doc))
            P[idx] = xoay(q, p[0] + O, truc * goc[0], ms(-0.08, 0.08, doc))
        vai = s.vai + np.array([0, 0, tt.get('nhun', 0)]); W = L @ (np.array(tt['co_tay'], float) - vai); d = float(np.linalg.norm(W)); D = min(d, (LU + LL) * 0.995); D = max(D, 0.75); u0 = W / d; W = u0 * D; a = (LU ** 2 + D ** 2 - LL ** 2) / (2 * D); hh = math.sqrt(max(LU ** 2 - a * a, 1e-6)); po = L @ np.array(tt['khuyu'], float); po = chuan(po - u0 * (po @ u0)); E = u0 * a + po * hh; u = chuan(E); f = chuan(W - E); n = chuan(np.cross(u, f)); RU = np.stack([u, n, np.cross(u, n)], 1); th = math.acos(max(-1, min(1, float(u @ f)))); RE = np.array(Matrix.Rotation(th, 3, 'Y')); F = chuan(L @ np.array(tt['ngon'], float)); Z = L @ np.array(tt['mu'], float); Z = chuan(Z - F * (Z @ F)); H = np.stack([F, np.cross(Z, F), Z], 1); V, x = tach((RU @ RE).T @ H); ex = np.array([1.0, 0, 0])
        P = xoay(P, O, ex * x, ms(1.75, CT - 0.05, X0)); P = xoay(P, O, vec(V), ms(CT - 0.16, CT + 0.14, X0)); P = xoay(P, np.array([LU, 0, 0], 'f'), np.array([0, th, 0]), ms(LU - 0.32, LU + 0.32, X0)); V, x = tach(RU); w = np.ones(len(P), 'f') if vaiW is None else vaiW; P = xoay(P, np.zeros(3, 'f'), ex * x, ms(-0.1, LU, X0) * w); P = xoay(P, np.zeros(3, 'f'), vec(V), w); return P
    def dat(s, tt):
        v = (s.vai + np.array([0, 0, tt.get('nhun', 0)])).astype('f'); Bt = s.B.T.astype('f'); ghi(s.o, s.bien(s.P, tt, s.chuoi) @ Bt + v)
        for g, P, i in s.mong: ghi(g, s.bien(P, tt, ngonNao=i) @ Bt + v)
def ghi(o, P): o.data.vertices.foreach_set('co', P.astype('f').ravel()); o.data.update()
class Ao:
    """Áo liền tay: thân đứng yên, phần tay áo uốn theo khớp của tay."""
    def __init__(s, o, tay):
        s.o = o; s.tay = tay; n = len(o.data.vertices); P = np.empty(n * 3, 'f'); o.data.vertices.foreach_get('co', P); s.P = P.reshape(-1, 3); s.phan = []
        for t in tay:
            Q = (s.P - t.vai.astype('f')) @ t.B.astype('f'); r = np.hypot(Q[:, 1], Q[:, 2]); w = ms(-0.42, 0.5, Q[:, 0]) * (1 - ms(0.47, 0.8, r)) * (s.P[:, 0] * t.ben > 0.35); idx = np.where(w > 0.001)[0]; s.phan.append((t, idx, Q[idx], w[idx].astype('f')))
    def dat(s, ds):
        P = s.P.copy()
        for (t, idx, Q, w), tt in zip(s.phan, ds): R = t.bien(Q, tt, vaiW=w, chuoi=[(np.arange(0),) * 3] * 5); P[idx] = R @ t.B.T.astype('f') + t.vai.astype('f') + np.array([0, 0, 1], 'f') * (tt.get('nhun', 0) * w)[:, None]
        ghi(s.o, P)
def lat(tt):
    """Đổi dáng một tay sang tay bên kia."""
    r = dict(tt)
    for k in ('co_tay', 'khuyu', 'ngon', 'mu'): r[k] = (-tt[k][0], tt[k][1], tt[k][2])
    return r
def phaDang(a, b, t):
    r = {}
    for k in set(a) | set(b):
        x, y = np.array(a.get(k, 0), float), np.array(b.get(k, 0), float); r[k] = x * (1 - t) + y * t
        if k in ('ngon', 'mu') and np.linalg.norm(r[k]) < 0.2: r[k] = r[k] + np.array([0.0, -0.5, 0.2])
    return r
D = lambda co, kh, ng, mu, gap, **k: {'co_tay': co, 'khuyu': kh, 'ngon': ng, 'mu': mu, 'gap': gap, 'doi': 0, 'xoe': 0, 'nhun': 0, **k}
# Các dáng tay tả cho tay PHẢI (x âm). Đầu ở gốc tọa độ, mũi (0,-1.1,-0.2), tai (±1.05,0.1,-0.1), vai (±1.1,0.36,-1.95).
BAN = D((-1.0, -1.75, -3.1), (-0.8, 0.5, -0.4), (0.8, -0.55, -0.1), (0.1, -0.1, 1), (.15, .18, .2, .24, .28))
DANG = {
    'bit': (D((-0.527, -1.443, -0.895), (-0.75, 0.15, -0.7), (1.428, -0.325, 0.983), (-0.199, -2.675, 1.131), (.27, .287, .8, .88, .92)), BAN),  # góc bàn tay do máy dò để hai đầu ngón kẹp đúng cánh mũi
    'yen': (BAN, BAN),
    'khoanh': (D((0.2, -1.05, -2.75), (-0.8, 0.0, -0.5), (0.9, 0.2, 0.2), (0, -1, 0.15), (.2, .2, .22, .25, .3)), D((-0.35, -1.35, -2.95), (-0.8, 0.0, -0.5), (0.9, 0.25, 0.1), (0, -1, 0.2), (.2, .3, .32, .35, .4))),
    'om': (D((-1.52, -0.72, -0.72), (-0.95, -0.2, -0.5), (0.3, 0.3, 0.9), (-0.95, -0.25, 0.25), (.2, .12, .12, .14, .18), xoe=.5), None),
    'co': (D((-0.82, -1.0, -1.72), (-0.8, 0.1, -0.7), (0.85, 0.2, 0.42), (-0.1, -0.95, -0.1), (.25, .22, .24, .28, .32), doi=.1, xoe=.2), D((-0.75, -1.2, -2.1), (-0.8, 0.1, -0.6), (0.8, 0.2, 0.5), (-0.1, -0.95, 0.1), (.3, .3, .32, .35, .4))),
    'xoe': (D((-2.25, -1.05, -2.35), (-0.4, 0.5, -0.9), (-0.55, -0.75, 0.25), (0.1, -0.35, -0.95), (.05, .1, .14, .2, .26), xoe=.7, nhun=.16), None),
    'khuyu': (D((0.95, -1.2, -0.45), (-0.5, -1, 0.15), (0.75, 0.6, 0.25), (0.1, -0.7, 0.7), (.4, .7, .75, .8, .85)), BAN),
    'giat': (D((-1.75, -1.35, -1.35), (-0.75, 0.2, -0.75), (-0.2, 0.1, 1), (0.1, 1, 0.1), (.0, .1, .1, .12, .15), xoe=1.0, nhun=.12), None),
    'chi': (D((-1.22, -1.35, -1.2), (-0.6, 0.2, -0.85), (0.05, -0.1, 1), (0.0, 1, 0.1), (.6, .02, .95, 1, 1), doi=.8), BAN),
    'cam': (D((-0.62, -1.35, -1.75), (-0.75, 0.0, -0.8), (0.35, 0.35, 0.85), (-0.3, -0.9, 0.3), (.2, .15, .75, .85, .9), doi=.3), D((-0.3, -1.45, -2.75), (-0.8, 0.2, -0.4), (0.9, 0.0, 0.1), (0, -0.9, 0.4), (.2, .3, .35, .4, .45))),
}
def dangTay(ten): p, t = DANG.get(ten, DANG['yen']); return [p, lat(p if t is None else t)]
