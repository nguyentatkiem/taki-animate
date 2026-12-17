// Thế giới 3D (bản gốc gọi là "Nhân vật 2.5D trong thế giới 3D"): bối cảnh dựng bằng khối 3D low-poly, máy quay bay trong không gian,
// nhân vật 2D đứng trước như tấm bìa. Chỉ chạy ở trình duyệt có WebGL (Studio, trang máy quay); nơi khác trả false để vẽ nền 2D như cũ.
import * as THREE from 'three';

type Mau = { t1: string; t2: string; dat: string; go: string; n1: string; n2: string; sang: string };
/** Kiểu thế giới theo bối cảnh: ngoài trời có trời và đồi, trong nhà là phòng ba vách. */
const KIEU: Record<string, string> = { que: 'lang', ruong: 'lang', cho: 'lang', pho: 'pho', song: 'song', bien: 'song', rung: 'rung', nui: 'nui', thanhco: 'thanh', cungdien: 'cung', sankhau: 'cung' };
export const kieuThe3D = (bc: string) => KIEU[bc] ?? 'phong';

let R: { r: unknown; canvas: HTMLCanvasElement } | null | false = null;
const canh3d = new Map<string, unknown>();
function layRenderer() {
  if (R !== null) return R;
  try { if (typeof document === 'undefined') return (R = false); const canvas = document.createElement('canvas'); const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; return (R = { r, canvas }); } catch { return (R = false); }
}
// Hạt ngẫu nhiên cố định theo bối cảnh: cùng bối cảnh luôn ra cùng thế giới, khung nào cũng khớp.
const hat = (s: number) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
function dungThe(kieu: string, m: Mau) {
  const sc = new THREE.Scene(), vl = (c: string) => new THREE.MeshLambertMaterial({ color: c, flatShading: true }), rd = hat(kieu.length * 7919 + 17);
  const khoi = (g: unknown, c: string, x: number, y: number, z: number, r = 0) => { const k = new THREE.Mesh(g, vl(c)); k.position.set(x, y, z); k.rotation.y = r; k.castShadow = true; k.receiveShadow = true; sc.add(k); return k; };
  const hop = (w: number, h: number, d: number, c: string, x: number, z: number, y = h / 2, r = 0) => khoi(new THREE.BoxGeometry(w, h, d), c, x, y, z, r);
  const non = (r: number, h: number, c: string, x: number, z: number, y = h / 2, n = 6) => khoi(new THREE.ConeGeometry(r, h, n), c, x, y, z);
  const cay = (x: number, z: number, s = 1) => { khoi(new THREE.CylinderGeometry(0.12 * s, 0.16 * s, 1 * s, 6), m.go, x, 0.5 * s, z);
    if (rd() < 0.5) { non(0.85 * s, 1.3 * s, m.n2, x, z, 1.4 * s); non(0.6 * s, 1.1 * s, m.n2, x, z, 2.1 * s); }
    else { const t = khoi(new THREE.IcosahedronGeometry(0.85 * s, 0), m.n2, x, 1.6 * s, z, rd() * 3); t.scale.set(1, 0.9, 1); khoi(new THREE.IcosahedronGeometry(0.5 * s, 0), m.n2, x + 0.45 * s, 2.1 * s, z + 0.2 * s, rd() * 3); } };
  const da = (x: number, z: number, s = 1) => { const d = khoi(new THREE.DodecahedronGeometry(0.35 * s, 0), m.go, x, 0.2 * s, z, rd() * 3); d.scale.set(1.3, 0.7, 1); };
  const bui = (x: number, z: number, s = 1) => khoi(new THREE.IcosahedronGeometry(0.45 * s, 0), m.n2, x, 0.3 * s, z, rd() * 3);
  const may = (x: number, y: number, z: number, s = 1) => { const vm = new THREE.MeshLambertMaterial({ color: '#ffffff', flatShading: true, emissive: '#ffffff', emissiveIntensity: 0.35 }); for (const [a, b, c] of [[0, 0, 1.2], [1.3, -0.2, 0.9], [-1.2, -0.25, 0.85], [0.5, 0.5, 0.8]]) { const q = new THREE.Mesh(new THREE.IcosahedronGeometry(c * s, 0), vm); q.position.set(x + a * s, y + b * s, z); q.scale.y = 0.75; sc.add(q); } };
  const nha = (x: number, z: number, r = 0) => { hop(2.2, 1.5, 1.8, m.t2, x, z, 0.75, r); const mai = khoi(new THREE.ConeGeometry(1.7, 1.1, 4), m.n1, x, 2.05, z); mai.rotation.y = Math.PI / 4 + r; hop(0.45, 0.9, 0.05, m.go, x + Math.sin(r) * 0.92, z + Math.cos(r) * 0.92, 0.45, r); };
  const ngoai = kieu !== 'phong' && kieu !== 'cung';
  sc.background = new THREE.Color(ngoai ? m.t1 : m.t2);
  if (ngoai) sc.fog = new THREE.Fog(m.t1, 22, 62);
  sc.add(new THREE.HemisphereLight('#ffffff', m.dat, ngoai ? 1.5 : 1.7)); const den = new THREE.DirectionalLight('#fff6e8', ngoai ? 1.6 : 1.1); den.position.set(6, 12, 7);
  den.castShadow = true; den.shadow.mapSize.set(1024, 1024); den.shadow.radius = 4; den.shadow.bias = -0.0006; const sh = den.shadow.camera as unknown as { left: number; right: number; top: number; bottom: number; far: number }; sh.left = -18; sh.right = 18; sh.top = 18; sh.bottom = -18; sh.far = 50; sc.add(den);
  const san = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), ngoai ? vl(m.dat) : new THREE.MeshLambertMaterial({ color: new THREE.Color(m.go).lerp(new THREE.Color('#ffffff'), 0.5) })); san.rotation.x = -Math.PI / 2; san.receiveShadow = true; sc.add(san);
  if (ngoai) { const mt = new THREE.Mesh(new THREE.SphereGeometry(1.4, 12, 8), new THREE.MeshBasicMaterial({ color: '#FFD45C', fog: false })); mt.position.set(-14, 11, -30); sc.add(mt);
    for (let i = 0; i < 9; i++) non(4 + rd() * 5, 3 + rd() * 5, i % 2 ? m.n2 : m.t2, -36 + i * 9 + rd() * 3, -26 - rd() * 6, 1.5 + rd(), 5);
    for (let i = 0; i < 5; i++) may(-20 + i * 10 + rd() * 4, 9 + rd() * 4, -24 - rd() * 8, 0.9 + rd() * 0.8);
    if (kieu !== 'pho' && kieu !== 'thanh' && kieu !== 'song') for (let i = 0; i < 10; i++) { const x = -11 + rd() * 22, z = -1 - rd() * 7; if (Math.abs(x) < 2.5) continue; (i % 2 ? da : bui)(x, z, 0.7 + rd() * 0.6); } }
  if (kieu === 'lang') { nha(-5, -4, 0.3); nha(5.5, -6, -0.4); nha(-9, -9); for (let i = 0; i < 8; i++) cay(-12 + i * 3.4 + rd(), -11 - rd() * 3, 0.8 + rd() * 0.5); for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(3, 2.2), vl(m.t2)); r.rotation.x = -Math.PI / 2; r.position.set(6 + (i % 2) * 3.3, 0.02, 1 + Math.floor(i / 2) * 2.5); sc.add(r); } }
  else if (kieu === 'song') { const nuoc = new THREE.Mesh(new THREE.PlaneGeometry(80, 14), new THREE.MeshLambertMaterial({ color: new THREE.Color(m.t1).lerp(new THREE.Color('#2F7FD0'), 0.45) })); nuoc.receiveShadow = true; nuoc.rotation.x = -Math.PI / 2; nuoc.position.set(0, 0.03, -8); sc.add(nuoc);
    for (const [x, z, r] of [[-4, -6, 0.2], [5, -9, -0.5], [10, -5, 0.1]]) { hop(2.6, 0.35, 0.9, m.go, x, z, 0.2, r); non(0.6, 1.6, m.sang, x, z, 1.2, 3); } cay(-9, -2); cay(9, -1, 1.2); hop(3, 0.2, 1, m.go, -7, -1.2, 0.15); }
  else if (kieu === 'rung') { for (let i = 0; i < 26; i++) { const x = -14 + rd() * 28, z = -3 - rd() * 16; if (Math.abs(x) < 3 && z > -6) continue; cay(x, z, 0.8 + rd() * 0.9); } }
  else if (kieu === 'nui') { non(6, 9, m.n2, -8, -16, 4.5, 5); non(7, 11, m.n2, 7, -20, 5.5, 5); non(1.4, 2, m.sang, 7, -20, 10, 5); for (let i = 0; i < 8; i++) cay(-10 + i * 3, -6 - rd() * 4, 0.7 + rd() * 0.4); }
  else if (kieu === 'pho') { for (let i = 0; i < 7; i++) { const h = 3 + rd() * 4; hop(2.6, h, 2.2, i % 2 ? m.t2 : m.n1, -10 + i * 3.2, -6, h / 2); for (let t = 1; t < h - 0.5; t += 1.2) hop(1.6, 0.5, 0.05, m.sang, -10 + i * 3.2, -4.88, t); } cay(-6, -2.5, 0.8); cay(6, -2.5, 0.8); }
  else if (kieu === 'thanh') { for (const s of [-1, 1]) { hop(9, 4, 1.4, m.t2, s * 6.5, -7); for (let i = 0; i < 6; i++) hop(0.7, 0.7, 1.4, m.t2, s * 6.5 - 3.8 + i * 1.5, -7, 4.35); } hop(4, 5, 2, m.n1, 0, -7.5); hop(1.8, 2.8, 0.2, m.go, 0, -6.4, 1.4); const mai = khoi(new THREE.ConeGeometry(3.2, 1.6, 4), m.n2, 0, 5.8, -7.5); mai.rotation.y = Math.PI / 4; cay(-12, -3); cay(12, -3); }
  else { // phòng (cũng dùng cho cung điện): vách sau, hai vách bên, kệ và bàn
    hop(24, 7, 0.3, m.t1, 0, -7, 3.5); hop(0.3, 7, 14, m.t2, -9, 0, 3.5); hop(0.3, 7, 14, m.t2, 9, 0, 3.5);
    hop(17.6, 0.35, 0.08, m.go, 0, -6.82, 0.18); const tham = new THREE.Mesh(new THREE.CircleGeometry(3.2, 24), vl(m.n1)); tham.rotation.x = -Math.PI / 2; tham.scale.set(1.4, 0.8, 1); tham.position.set(0, 0.02, -1.5); tham.receiveShadow = true; sc.add(tham);
    const dt = new THREE.PointLight('#ffd9a0', 18, 16, 1.6); dt.position.set(0, 5.6, -2); sc.add(dt); khoi(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 4), m.go, 0, 6.4, -2); const chup = new THREE.Mesh(new THREE.ConeGeometry(0.7, 0.5, 10, 1, true), new THREE.MeshBasicMaterial({ color: m.sang, side: THREE.DoubleSide })); chup.position.set(0, 5.7, -2); sc.add(chup);
    if (kieu === 'cung') { for (let i = 0; i < 6; i++) khoi(new THREE.CylinderGeometry(0.35, 0.4, 6.5, 8), m.n1, -7.5 + i * 3, 3.25, -5); hop(5, 1.4, 0.2, m.sang, 0, -6.8, 5); hop(4, 0.3, 3, m.n1, 0, 0, 0.15); }
    else { hop(4, 0.15, 0.8, m.go, -5.5, -6.4, 1.6); hop(4, 0.15, 0.8, m.go, -5.5, -6.4, 2.8); for (let i = 0; i < 5; i++) hop(0.6, 0.6, 0.5, i % 2 ? m.n1 : m.n2, -7 + i * 0.75, -6.4, 2 + (i % 2) * 1.2); hop(3, 0.15, 1.6, m.go, 5.5, -4.5, 1.1); hop(1.6, 1, 0.1, m.n2, 5.5, -5.1, 1.8); hop(3.2, 2, 0.1, m.sang, 0, -6.8, 4);
      hop(2.4, 2, 0.12, m.n2, -2.6, -6.78, 3.4); hop(2, 1.6, 0.14, m.sang, -2.6, -6.74, 3.4); hop(1.4, 1.9, 0.12, m.n1, 2.8, -6.78, 3.6); // cửa sổ và tranh trên vách sau
      hop(4.5, 1.1, 1, m.go, 0.6, -5.6, 0.55); hop(4.7, 0.12, 1.1, m.n1, 0.6, -5.6, 1.15); // quầy giữa phòng
      for (const x of [-7.8, 7.8]) { khoi(new THREE.CylinderGeometry(0.35, 0.28, 0.6, 8), m.n1, x, 0.3, -5.8); khoi(new THREE.IcosahedronGeometry(0.75, 0), m.n2, x, 1.15, -5.8); } }
  }
  return sc;
}
/** Vẽ bối cảnh 3D vào khung. iC: số cảnh (mỗi cảnh một góc máy khác nhau). lt: giây trong cảnh. Trả false nếu không có WebGL. */
export function veThe3D(ctx: CanvasRenderingContext2D, bc: string, m: Mau, iC: number, lt: number, x: number, y: number, w: number, h: number): boolean {
  const g = layRenderer(); if (!g) return false;
  const kieu = kieuThe3D(bc), khoa = kieu + Object.values(m).join(''); let sc = canh3d.get(khoa); if (!sc) { sc = dungThe(kieu, m); canh3d.set(khoa, sc); }
  const rw = Math.max(320, Math.round(w * 0.75)), rh = Math.max(180, Math.round(h * 0.75)), r = g.r as { setSize: (a: number, b: number, c: boolean) => void; setPixelRatio: (n: number) => void; render: (s: unknown, c: unknown) => void };
  if (g.canvas.width !== rw || g.canvas.height !== rh) { r.setPixelRatio(1); r.setSize(rw, rh, false); }
  // Khổ dọc: góc nhìn ngang hẹp nên lùi máy xa hơn, mở góc dọc và nhìn cao hơn để vách, kệ, mái nhà vào khung.
  const doc = w < h, cam = new THREE.PerspectiveCamera(doc ? 64 : 42, w / h, 0.1, 200), goc = ((iC * 0.61) % 1.2) - 0.6 + lt * 0.035, xa = (doc ? 14 : 11) - Math.min(lt, 8) * 0.18;
  cam.position.set(Math.sin(goc) * xa, doc ? 3 : 2.4, Math.cos(goc) * xa); cam.lookAt(0, doc ? 2.6 : 1.6, -3);
  r.render(sc, cam); ctx.drawImage(g.canvas, x, y, w, h); return true;
}
