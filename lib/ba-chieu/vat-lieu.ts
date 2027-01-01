// Chất liệu và bước kẻ viền, phủ ánh sáng của phim 3D. Mọi vật dùng chung một loại chất liệu, đổi chất hình (đất sét, nhựa, truyện tranh...) chỉ là đổi vài con số chung,
// nên bối cảnh, đồ vật, nhân vật nào cũng dùng được với mọi chất hình. Vẽ ba bước: hình gốc kèm hướng mặt và độ sâu; kẻ viền, bóng khe, sàn bóng; xóa phông, tỏa sáng, phủ giấy.
import * as T from 'three';

/* eslint-disable @typescript-eslint/no-explicit-any */
let bac: any = null;
function layBac() { if (bac) return bac; const d = new Uint8Array([0, 0, 0, 255, 0, 0, 0, 255, 255, 255, 255, 255, 255, 255, 255, 255]); bac = new T.DataTexture(d, 4, 1, T.RGBAFormat); bac.minFilter = bac.magFilter = T.LinearFilter; bac.needsUpdate = true; return bac; }
let ma = 1;
export interface TuyVL { map?: any; phat?: number; hai?: boolean; khongVien?: boolean; ma?: number; trong?: number; /** khuôn mặt: bớt bóng, bớt vết nặn, thêm chút sáng để luôn đọc được nét mặt */ mat?: boolean; /** chất riêng của người: 1 da, 2 tóc, 3 vải */ loai?: 0 | 1 | 2 | 3 }
/** Số chung của mọi chất liệu. mem: bóng mềm thay cho hai nấc; phang: tô phẳng; nan: vết nặn; bong: đốm sáng; guong: phản chiếu phòng chụp; ven: màu viền sáng hai bên; dam: độ đậm màu. */
export interface ChatLieu { mem: number; phang: number; nan: number; bong: number; guong: number; ven1: V; ven2: V; ven: number; dam: number; /** sáng thêm riêng cho mặt */ sangMat: number; /** mảng màu loang như tô tay trên bối cảnh, 0 là phẳng */ son: number }
type V = [number, number, number];
const CL0: ChatLieu = { mem: 0, phang: 0, nan: 0, bong: 0, guong: 0, ven1: [1, 1, 1], ven2: [1, 1, 1], ven: 0, dam: 1, sangMat: 0, son: 0 };
const U: Record<string, { value: any }> = { uMem: { value: 0 }, uPhang: { value: 0 }, uNan: { value: 0 }, uBong: { value: 0 }, uGuong: { value: 0 }, uVen1: { value: new T.Vector3(1, 1, 1) }, uVen2: { value: new T.Vector3(1, 1, 1) }, uVen: { value: 0 }, uDam: { value: 1 }, uSangMat: { value: 0 }, uSon: { value: 0 } };
export function datChatLieu(o: Partial<ChatLieu>) { const c = { ...CL0, ...o }; U.uMem.value = c.mem; U.uPhang.value = c.phang; U.uNan.value = c.nan; U.uBong.value = c.bong; U.uGuong.value = c.guong; U.uVen1.value.set(...c.ven1); U.uVen2.value.set(...c.ven2); U.uVen.value = c.ven; U.uDam.value = c.dam; U.uSangMat.value = c.sangMat; U.uSon.value = c.son; }

const KHAI = `layout(location = 1) out highp vec4 raTin;
uniform float uMaVat, uMem, uPhang, uNan, uBong, uGuong, uVen, uDam, uSangMat, uLaMat, uLoai, uSon; uniform vec3 uVen1, uVen2; varying vec3 vGoc;
float nn3(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
float mm3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(nn3(i), nn3(i+vec3(1,0,0)), f.x), mix(nn3(i+vec3(0,1,0)), nn3(i+vec3(1,1,0)), f.x), f.y), mix(mix(nn3(i+vec3(0,0,1)), nn3(i+vec3(1,0,1)), f.x), mix(nn3(i+vec3(0,1,1)), nn3(i+vec3(1,1,1)), f.x), f.y), f.z); }
`;
const BAC = `uniform sampler2D gradientMap;
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) { float d = dot( normal, lightDirection ); float hai = texture2D( gradientMap, vec2( d * 0.5 + 0.5, 0.0 ) ).r; float mem = smoothstep( -0.35, 1.0, d ); return vec3( mix( mix( hai, uLoai > 0.5 ? mix( mem, smoothstep( -0.12, 0.42, d ), 1.0 - uMem ) : mem, max( uMem, uLoai > 2.5 ? 0.6 : uLoai > 0.5 && uLoai < 1.5 ? 0.8 : 0.0 ) ), 0.8, uPhang ) ); }`;
// Vết ngón tay trên đất nặn: gợn to do nặn cộng vân mảnh, mờ dần khi ở xa cho khỏi rối.
const NAN = `#include <normal_fragment_maps>
// Vải: nếp dài chảy dọc người, chỉ nổi khi máy ở gần.
if (uLoai > 2.5 && uPhang < 0.5) { float gan = smoothstep(6.5, 1.8, vViewPosition.z); vec3 q = vGoc; float w = mm3(q * vec3(5.0, 3.0, 5.0)); float cao = (mm3(vec3(q.x * 15.0 + w * 3.0, q.y * 4.5 + q.x * 5.0, q.z * 15.0)) * 0.019 + mm3(q * vec3(34.0, 11.0, 34.0) + w * 4.0) * 0.004) * gan;
  vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float dt = dot(sx, r1); normal = normalize(abs(dt) * normal - sign(dt) * (dFdx(cao) * r1 + dFdy(cao) * r2) + 1e-9 * normal); }
if (uNan > 0.0) { float gan = smoothstep(7.0, 1.6, vViewPosition.z); vec3 q = vGoc; float w = mm3(q * 9.0); float cao = (w * 0.011 + mm3(q * 24.0) * 0.0042) + gan * 0.00022 * sin((q.y + q.x * 0.6 + w * 0.16) * 420.0) * smoothstep(0.45, 0.75, mm3(q * 14.0 + 7.0)); cao *= uNan * (1.0 - 0.6 * uLaMat);
  vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float dt = dot(sx, r1); normal = normalize(abs(dt) * normal - sign(dt) * (dFdx(cao) * r1 + dFdy(cao) * r2) + 1e-9 * normal); }`;
const RA = `vec3 vNhin = normalize(vViewPosition); float mep = 1.0 - clamp(dot(normal, vNhin), 0.0, 1.0);
float sangD = dot(reflectedLight.directDiffuse, vec3(0.333)) / max(0.02, dot(diffuseColor.rgb, vec3(0.333)));
outgoingLight += diffuseColor.rgb * uSangMat * uLaMat;
if (uSon > 0.0 && uLoai < 0.5) { float a = mm3(vGoc * 2.3 + 3.0), b = mm3(vGoc * vec3(9.0, 6.0, 9.0)); float v = (a - 0.5) * 0.20 + (b - 0.5) * 0.09; outgoingLight *= 1.0 + uSon * v; outgoingLight *= mix(vec3(1.0), mix(vec3(0.94, 0.97, 1.06), vec3(1.05, 1.01, 0.93), a), uSon); }
if (uLoai > 2.5 && uPhang < 0.5) { vec3 q = vGoc; float w = mm3(q * vec3(5.0, 3.0, 5.0)), f1 = mm3(vec3(q.x * 15.0 + w * 3.0, q.y * 4.5 + q.x * 5.0, q.z * 15.0)); outgoingLight *= 1.0 - 0.17 * smoothstep(0.42, 0.18, f1) + 0.07 * smoothstep(0.6, 0.85, f1); } // đáy nếp vải sẫm, sống nếp sáng
if (uLoai > 0.5 && uPhang < 0.5) {
  float sd = clamp(sangD, 0.0, 1.0);
  if (uLoai < 1.5) outgoingLight += diffuseColor.rgb * vec3(0.30, 0.055, 0.02) * sd * (1.0 - sd) * 2.4; // máu dưới da: ranh sáng tối ửng ấm
  else if (uLoai < 2.5) { // tóc: sợi sáng tối xen nhau và một vòng bóng chạy quanh đầu
    float go = atan(vGoc.x, vGoc.z + 0.04); vec2 vg = vec2(sin(go), cos(go)); float s1 = mm3(vec3(vg * 11.0, vGoc.y * 2.0)), s2 = mm3(vec3(vg * 34.0, vGoc.y * 3.0 + 9.0));
    outgoingLight *= 0.72 + 0.62 * s1; outgoingLight += (diffuseColor.rgb * 0.5 + vec3(0.020, 0.013, 0.010)) * smoothstep(0.45, 0.8, s2) * (0.35 + 0.65 * sd);
    vec3 len = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz), ngang = normalize(cross(len, normal) + vec3(1e-4)), doc = cross(normal, ngang); vec3 hT = normalize(normalize(vec3(0.25, 0.75, 0.6)) + vNhin); float th = dot(doc, hT) + (s1 - 0.5) * 0.16 + (s2 - 0.5) * 0.10 - 0.10;
    outgoingLight += (diffuseColor.rgb * 1.3 + vec3(0.085, 0.062, 0.052)) * smoothstep(0.16, 0.05, abs(th)) * smoothstep(0.15, 0.55, dot(normal, hT)) * (0.45 + 0.55 * sd); }
  float vs = smoothstep(0.58, 0.84, mep) * smoothstep(-0.05, 0.5, -normal.x) * smoothstep(-0.6, 0.2, normal.y); outgoingLight += (diffuseColor.rgb * 0.75 + 0.03) * vs * (1.0 - 0.5 * uLaMat); // viền sáng từ phía sau
}
if (uMem > 0.0) outgoingLight += diffuseColor.rgb * uMem * 0.10 * smoothstep(0.35, 1.0, mep);
if (uBong > 0.0) { vec3 hL = vec3(0.35, 0.8, 0.5);
  #if NUM_DIR_LIGHTS > 0
    hL = directionalLights[0].direction;
  #endif
  float s = max(0.0, dot(normal, normalize(hL + vNhin))); outgoingLight += uBong * (1.0 - 0.75 * uLaMat) * smoothstep(0.0, 0.5, sangD) * (0.55 * smoothstep(0.965, 0.985, s) + 0.22 * pow(s, 24.0)); }
if (uGuong > 0.0) { vec3 r = reflect(-vNhin, normal); float cua = smoothstep(0.30, 0.36, r.y) * smoothstep(0.92, 0.86, r.y) * smoothstep(-0.62, -0.56, r.x) * smoothstep(-0.10, -0.16, r.x) * step(0.0, r.z + 0.35); float troi = smoothstep(-0.2, 0.9, r.y);
  outgoingLight += uGuong * ((0.05 + 0.5 * pow(mep, 3.0)) * mix(vec3(0.35, 0.28, 0.30), vec3(0.95, 0.98, 1.0), troi) + 0.30 * cua) * (1.0 - 0.85 * uLaMat); }
if (uVen > 0.0) { float e = smoothstep(0.52, 0.86, mep); outgoingLight += uVen * e * (uVen1 * smoothstep(0.05, 0.6, -normal.x) + uVen2 * smoothstep(0.05, 0.6, normal.x)); }
outgoingLight = max(vec3(0.0), mix(vec3(dot(outgoingLight, vec3(0.3, 0.59, 0.11))), outgoingLight, uDam));
#include <opaque_fragment>`;

/** Mỗi lần gọi là một mã vật riêng (viền kẻ ở ranh giới hai mã). */
export function vl(mau: string, o: TuyVL = {}): any {
  const m = new T.MeshToonMaterial({ color: mau, gradientMap: layBac(), map: o.map ?? null, side: o.hai ? T.DoubleSide : T.FrontSide, transparent: o.trong !== undefined, opacity: o.trong ?? 1 });
  if (o.phat) { m.emissive = new T.Color(mau); m.emissiveIntensity = o.phat; if (o.map) m.emissiveMap = o.map; }
  const id = o.khongVien ? 0 : (((o.ma ?? ma++) * 37) % 251 + 4) / 255;
  m.userData.id = { value: id }; m.userData.lac = { value: new T.Vector3() };
  m.onBeforeCompile = (s: any) => {
    Object.assign(s.uniforms, U); s.uniforms.uMaVat = m.userData.id; s.uniforms.uLaMat = { value: o.mat ? 1 : 0 }; s.uniforms.uLoai = { value: o.loai ?? 0 }; s.uniforms.uLac = m.userData.lac;
    s.vertexShader = 'varying vec3 vGoc; uniform vec3 uLac;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vGoc = position * vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));\n if (uLac != vec3(0.0)) { float n = clamp((0.05 - position.y) / 0.34, 0.0, 1.3), w = n * n * (1.6 - 0.4 * n) + 0.10 * smoothstep(0.12, 0.05, position.y) * smoothstep(0.08, 0.14, position.z); transformed += w * vec3(uLac.x + uLac.z * position.z, 0.0, uLac.y - uLac.z * position.x); }');
    s.fragmentShader = KHAI + s.fragmentShader.replace('#include <gradientmap_pars_fragment>', BAC).replace('#include <normal_fragment_maps>', NAN).replace('#include <opaque_fragment>', RA).replace('#include <dithering_fragment>', '#include <dithering_fragment>\n raTin = vec4(normalize(vNormal) * 0.5 + 0.5, uMaVat);');
  };
  m.customProgramCacheKey = () => 'toon5';
  return m;
}

const VS = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const CHUNG = `precision highp float; varying vec2 u; uniform vec2 px;
float ng(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float mem(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(ng(i), ng(i+vec2(1,0)), f.x), mix(ng(i+vec2(0,1)), ng(i+vec2(1,1)), f.x), f.y); }
`;
// Bước hai: viền, bóng khe, bóng đổ của lớp giấy, sàn phản chiếu. Kênh thứ tư giữ độ sâu cho bước sau.
const FS1 = CHUNG + `uniform sampler2D tMau, tTin, tSau; uniform float gan, xa, day, lech, khe, lop, san, tg, asp, mayY, netSang; uniform vec3 net, net2, len;
float sau(vec2 p){ float z = texture2D(tSau, p).x; return gan * xa / (xa - z * (xa - gan)); }
vec3 cho(vec2 p, float z){ return vec3((p * 2.0 - 1.0) * vec2(tg * asp, tg) * z, -z); }
float vien(vec2 c, float d){
  vec2 e = px * d; float z0 = sau(c); vec4 n0 = texture2D(tTin, c);
  float r = 0.0;
  for (int i = 0; i < 4; i++) { float g = float(i) * 0.7854; vec2 o = vec2(cos(g), sin(g)) * e; vec4 a = texture2D(tTin, c + o), b = texture2D(tTin, c - o); float za = sau(c + o), zb = sau(c - o);
    float gs = abs(za + zb - 2.0 * z0) / min(z0, min(za, zb)); r = max(r, smoothstep(0.018, 0.05, gs));
    float k = step(0.002, abs(a.a - b.a)) * step(0.01, min(a.a, b.a)); r = max(r, k * (0.55 + 0.45 * smoothstep(0.004, 0.02, abs(za - zb) / z0)));
    r = max(r, 0.6 * smoothstep(0.55, 1.1, length(a.xyz - b.xyz) * 2.0) * step(0.01, min(a.a, b.a))); }
  return r; }
void main(){
  vec3 m = texture2D(tMau, u).rgb; float z = sau(u); vec4 t = texture2D(tTin, u); vec3 n = normalize(t.xyz * 2.0 - 1.0), P = cho(u, z);
  if (san > 0.0 && t.a > 0.001 && dot(n, len) > 0.97 && mayY + dot(P, len) < 0.05) {
    vec3 d = reflect(normalize(P), len), c = vec3(0.0); float b = 0.03, co = 0.0, q0 = ng(u / px) * 0.6; vec3 X = P + d * 0.03;
    for (int i = 0; i < 56; i++) { X += d * b * (i == 0 ? 0.4 + q0 : 1.0); b *= 1.05; vec2 p = X.xy / (-X.z * vec2(tg * asp, tg)) * 0.5 + 0.5; if (X.z > -0.05 || p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0) break; float s = sau(p), q = -X.z - s;
      if (q > 0.0 && q < 0.05 + b * 1.1) { float xaX = distance(X, P); c = textureLod(tMau, p, clamp(1.0 + xaX * 2.0, 1.0, 4.5)).rgb; co = smoothstep(2.6, 0.2, xaX) * smoothstep(0.0, 0.08, min(min(p.x, 1.0 - p.x), 1.0 - p.y)); break; } }
    float fr = 0.35 + 0.65 * pow(1.0 - max(0.0, dot(-normalize(P), len)), 2.0); m = mix(m, c, co * san * fr); }
  if (khe > 0.0 && z < xa * 0.6) { float s = 0.0, R = 0.26, q0 = ng(u / px) * 6.283; float rp = R / (z * tg * 2.0);
    for (int i = 0; i < 18; i++) { float a = q0 + float(i) * 2.39996, r = rp * sqrt((float(i) + 0.5) / 18.0); vec2 p = u + vec2(cos(a) / asp, sin(a)) * r; vec3 v = cho(p, sau(p)) - P; float l = length(v); s += max(0.0, dot(n, v / max(l, 1e-4)) - 0.12) * smoothstep(R * 1.6, R * 0.3, l); }
    m *= mix(vec3(1.0), vec3(0.42, 0.30, 0.36), clamp(khe * s / 18.0 * 2.6, 0.0, 0.85)); }
  if (lop > 0.0) { float s = 0.0; for (int i = 1; i <= 10; i++) { vec2 o = vec2(-0.62, 0.78) * px * lop * float(i); float zs = sau(u + o); s += step(0.035 * z, z - zs) * (1.0 - float(i) / 11.0); } m *= 1.0 - 0.52 * clamp(s / 3.6, 0.0, 1.0); }
  if (day > 0.0) { vec2 lac = (vec2(mem(u * 90.0 + lech), mem(u * 90.0 + 40.0 + lech)) - 0.5) * px * 1.1; float v = clamp(vien(u + lac, day * (0.75 + 0.5 * mem(u * 26.0))), 0.0, 1.0);
    if (netSang > 0.0) { vec3 s = mix(net, net2, smoothstep(0.25, 0.75, u.x + 0.18 * sin(u.y * 5.0))); m = mix(m, s * netSang * (lop > 0.0 ? 1.0 : smoothstep(16.0, 2.0, z)), smoothstep(0.35, 0.8, v) * 0.92); } else m = mix(m, net * (0.55 + 0.45 * m), v * 0.96); }
  gl_FragColor = vec4(m, z); }`;
// Bước ba: xóa phông theo độ sâu, tỏa sáng, tia nắng, rồi phủ thớ giấy, chấm mực, tối góc.
const FS2 = CHUNG + `uniform sampler2D tA; uniform float toiGoc, soi, hat, tieu, mo, toa, nguong, tia, giay, nac, tuong, asp, lao, phim, suong, sTu, sDen; uniform vec3 phu, mauTia, mauS, sac; uniform vec2 cua, tamMat;
float coc(float z){ return clamp((abs(z - tieu) / z - 0.10) * 1.7, 0.0, 1.0); }
vec3 nhoe(vec2 p, float l){ vec3 s = vec3(0.0); float r = exp2(l); for (int i = 0; i < 8; i++) { float a = float(i) * 0.7854 + l; s += textureLod(tA, p + vec2(cos(a), sin(a)) * px * r * (i % 2 == 0 ? 1.0 : 0.5), l).rgb; } return s / 8.0; }
void main(){
  vec4 g0 = texture2D(tA, u); vec3 m = g0.rgb; float z = g0.a; vec2 q = u / px;
  if (mo > 0.0) { float R = coc(z) * mo; if (R > 0.6) { vec3 s = m * 0.5; float w = 0.5, l = max(0.0, log2(R * 0.28)); float a0 = ng(q) * 1.2; for (int i = 0; i < 28; i++) { float a = a0 + float(i) * 2.39996, r = R * sqrt((float(i) + 0.5) / 28.0); vec2 p = u + vec2(cos(a), sin(a)) * r * px; vec4 x = textureLod(tA, p, l); float c = coc(texture2D(tA, p).a) * mo; float k = (x.a > z - 0.15 ? 1.0 : smoothstep(0.35 * r, r, c)) * (0.25 + smoothstep(0.0, 2.5, c)); vec3 y = x.rgb * (1.0 + 0.6 * smoothstep(0.8, 1.4, max(x.r, max(x.g, x.b)))); s += y * k; w += k; } m = mix(m, s / w, smoothstep(0.6, 2.4, R)); } }
  if (suong > 0.0) m = mix(m, mauS, suong * smoothstep(sTu, sDen, z));
  if (lao > 0.0) { vec2 v = u - 0.5; float d = length(v); vec3 s = vec3(0.0); float j = ng(q) * 0.5; for (int i = 0; i < 14; i++) { float k = (float(i) + j) / 14.0; s += textureLod(tA, u - v * lao * k * smoothstep(0.02, 0.45, d), 1.0).rgb; } m = mix(m, s / 14.0, smoothstep(0.0, 0.12, d)); }
  if (toa > 0.0) { vec3 b = max(nhoe(u, 3.0) - nguong, 0.0) * 0.9 + max(nhoe(u, 4.5) - nguong, 0.0) + max(nhoe(u, 6.0) - nguong * 0.8, 0.0) * 1.1; m += b * toa; }
  if (tia > 0.0) { vec2 v = (u - cua) * vec2(asp, 1.0); float a = atan(v.x, -v.y), s = mem(vec2(a * 9.0, 3.0)) * 0.6 + mem(vec2(a * 23.0, 9.0)) * 0.4; float k = smoothstep(0.42, 0.78, s) * smoothstep(1.9, 0.15, length(v)); m += mauTia * tia * k * (0.1 + 0.9 * smoothstep(tieu * 0.95, tieu * 1.5, z)); }
  // Sắc thái: hạ sáng và ngả màu phần nền sau lưng người, mặt người giữ gần nguyên.
  if (sac.z > 0.0) { float sau = smoothstep(tieu * 1.06 + 0.15, tieu * 1.2 + 1.2, z), ria = smoothstep(0.24, 0.85, length((u - tamMat) * vec2(asp, 1.0) / max(asp, 1.0) * vec2(1.0, 0.72)));
    float nen = clamp(0.72 * sau + 0.5 * ria, 0.0, 1.0); m *= 1.0 - min(0.86, sac.x * 1.1) * nen; float l = dot(m, vec3(0.3, 0.59, 0.11)); m = mix(vec3(l), m, 1.0 + (sac.z - 1.0) * (0.4 + 0.6 * nen));
    m *= mix(vec3(1.0), sac.y > 0.0 ? vec3(1.1, 1.0, 0.8) : vec3(0.74, 0.92, 1.2), abs(sac.y) * (0.22 + 0.78 * nen)); }
  if (phim > 0.0) { vec3 a = m * 1.06; a = clamp((a * (2.51 * a + 0.03)) / (a * (2.43 * a + 0.59) + 0.14), 0.0, 1.0); m = mix(m, a, phim); }
  m = pow(clamp(m, 0.0, 1.0), vec3(1.0 / 2.2));
  m = (m - 0.5) * tuong + 0.5;
  if (nac > 0.0) { float l = max(0.001, dot(m, vec3(0.3, 0.59, 0.11))), l2 = (floor(l * nac) + smoothstep(0.35, 0.65, fract(l * nac))) / nac; m *= mix(1.0, l2 / l, 0.75); }
  float s1 = mem(vec2(q.x * 0.03, q.y * 0.42)), s2 = mem(vec2(q.x * 0.4, q.y * 0.035)), h = ng(floor(q * 0.5));
  m *= 1.0 + soi * ((s1 - 0.5) * 0.075 + (s2 - 0.5) * 0.045 + (h - 0.5) * 0.03);
  if (giay > 0.0) { vec2 w = u * vec2(asp, 1.0) * 1000.0; float f = mem(w * 0.35) * 0.5 + mem(w * vec2(0.9, 0.12)) * 0.25 + mem(w.yx * vec2(0.8, 0.1) + 30.0) * 0.25, f2 = mem(w * 0.35 + 0.35); m *= 1.0 + giay * ((f - 0.5) * 0.16 + (f - f2) * 0.3); m = mix(m, m * vec3(1.0, 0.985, 0.95) + 0.018, giay); }
  if (hat > 0.0) { float c0 = 1.0 / (px.y * 170.0); vec2 g = mat2(0.707, -0.707, 0.707, 0.707) * q / c0; float l = dot(m, vec3(0.3, 0.59, 0.11)), ch = length(fract(g) - 0.5), r = 0.56 * smoothstep(0.52, 0.10, l); float aa = 1.4 / c0; m = mix(m, m * vec3(0.42, 0.40, 0.55), hat * smoothstep(r + aa, r - aa, ch) * step(0.02, r)); }
  m *= 1.0 - toiGoc * smoothstep(0.38, 0.78, length(u - 0.5)); m *= phu;
  gl_FragColor = vec4(m, 1.0); }`;
/** day: độ dày viền (0 là không viền); khe: bóng ở khe kẽ; lop: bóng đổ của lớp giấy; san: sàn phản chiếu; mo: xóa phông; tieu: chỗ nét; toa: tỏa sáng; tia: tia nắng; nac: số nấc màu; hat: chấm mực; giay: thớ giấy bìa. */
export interface HauKy { net: string; net2?: string; netSang?: number; day: number; toiGoc: number; soi: number; hat: number; phu: V; khe?: number; lop?: number; san?: number; mo?: number; tieu?: number; toa?: number; nguong?: number; tia?: number; mauTia?: V; cua?: [number, number]; nac?: number; giay?: number; tuong?: number; /** sương xa: vật càng xa càng ngả màu chân trời */ suong?: number; suongTu?: number; suongDen?: number; mauSuong?: string; /** nhòe tỏa tròn khi máy lao tới */ lao?: number; /** ánh sáng theo cảm xúc, xem sac-thai.ts */ sac?: { nen: number; am: number; dam: number }; tamMat?: [number, number]; /** đường cong màu kiểu phim: vùng sáng êm, vùng tối sâu */ phim?: number }

let R: any = null, hong = false, rt: any = null, rt2: any = null, tam: any = null, cam2: any = null, man: any = null, man2: any = null, tamLuoi: any = null;
export function mayVe(): any {
  if (R || hong) return R;
  if (typeof document === 'undefined') { hong = true; return null; }
  try { R = new T.WebGLRenderer({ canvas: document.createElement('canvas'), antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.NoToneMapping; R.outputColorSpace = T.LinearSRGBColorSpace; } catch { hong = true; }
  return R;
}
const manMoi = (fs: string, ten: string[]) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, depthTest: false, depthWrite: false, uniforms: Object.fromEntries(ten.map(x => [x, { value: null }])) });
/** Vẽ một cảnh 3D ra canvas cỡ w x h: vẽ lớn gấp k lần rồi kẻ viền, phủ thớ giấy, thu lại cho mịn. */
export function veRa(sc: any, cam: any, w: number, h: number, hk: HauKy, lech = 0, k = 1.6): HTMLCanvasElement | null {
  const r = mayVe(); if (!r) return null; const W = Math.round(w * k), H = Math.round(h * k), c = Math.min(W, H) / 1000;
  if (!rt || rt.width !== W || rt.height !== H) {
    rt?.dispose(); rt2?.dispose(); rt = new T.WebGLRenderTarget(W, H, { count: 2, type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, samples: 0 }); rt.textures[0].generateMipmaps = true; rt.textures[0].minFilter = T.LinearMipmapLinearFilter; rt.textures[1].minFilter = rt.textures[1].magFilter = T.NearestFilter; rt.depthTexture = new T.DepthTexture(W, H, T.UnsignedIntType);
    rt2 = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, generateMipmaps: true, depthBuffer: false, samples: 0 });
  }
  if (!man) { man = manMoi(FS1, ['tMau', 'tTin', 'tSau', 'px', 'gan', 'xa', 'day', 'lech', 'khe', 'lop', 'san', 'tg', 'asp', 'mayY', 'net', 'net2', 'netSang', 'len']); man2 = manMoi(FS2, ['tA', 'px', 'toiGoc', 'soi', 'hat', 'tieu', 'mo', 'toa', 'nguong', 'tia', 'mauTia', 'cua', 'giay', 'nac', 'tuong', 'asp', 'phu', 'lao', 'phim', 'suong', 'sTu', 'sDen', 'mauS', 'sac', 'tamMat']); tam = new T.Scene(); tamLuoi = new T.Mesh(new T.PlaneGeometry(2, 2), man); tam.add(tamLuoi); cam2 = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); }
  r.setPixelRatio(1); if (r.domElement.width !== W || r.domElement.height !== H) r.setSize(W, H, false);
  r.setRenderTarget(rt); r.clear(); r.render(sc, cam);
  const u = man.uniforms, px = new T.Vector2(1 / W, 1 / H), dat = (x: any, o: Record<string, unknown>) => { for (const [a, b] of Object.entries(o)) x[a].value = b; };
  dat(u, { tMau: rt.textures[0], tTin: rt.textures[1], tSau: rt.depthTexture, px, gan: cam.near, xa: cam.far, day: hk.day * c, lech, khe: hk.khe ?? 0, lop: (hk.lop ?? 0) * c, san: hk.san ?? 0, tg: Math.tan((cam.fov * Math.PI) / 360), asp: W / H, mayY: cam.position.y, net: new T.Color(hk.net), net2: new T.Color(hk.net2 ?? hk.net), netSang: hk.netSang ?? 0, len: new T.Vector3(0, 1, 0).transformDirection(cam.matrixWorldInverse) });
  tamLuoi.material = man; r.setRenderTarget(rt2); r.render(tam, cam2); r.setRenderTarget(null);
  dat(man2.uniforms, { tA: rt2.texture, px, toiGoc: hk.toiGoc, soi: hk.soi, hat: hk.hat, tieu: hk.tieu ?? 3, mo: (hk.mo ?? 0) * c, toa: hk.toa ?? 0, nguong: hk.nguong ?? 0.8, tia: hk.tia ?? 0, mauTia: new T.Vector3(...(hk.mauTia ?? [1, 0.85, 0.6])), cua: new T.Vector2(...(hk.cua ?? [0.9, 1.15])), giay: hk.giay ?? 0, nac: hk.nac ?? 0, tuong: hk.tuong ?? 1, lao: hk.lao ?? 0, sac: new T.Vector3(hk.sac?.nen ?? 0, hk.sac?.am ?? 0, hk.sac?.dam ?? 0), tamMat: new T.Vector2(...(hk.tamMat ?? [0.5, 0.55])), suong: hk.suong ?? 0, sTu: hk.suongTu ?? 10, sDen: hk.suongDen ?? 40, mauS: new T.Color(hk.mauSuong ?? '#DDEBF5'), phim: hk.phim ?? 0, asp: W / H, phu: new T.Vector3(...hk.phu) });
  tamLuoi.material = man2; r.render(tam, cam2); return r.domElement;
}
