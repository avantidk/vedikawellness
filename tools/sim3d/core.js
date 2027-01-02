/* 3D engine shared by the class simulations and the home page hero.
   One WebGL renderer draws every scene and copies it into small 2D canvases, so slides can redraw freely. */
import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { BONES, POS, IDX, SI, SW } from './human.js';
export { T };

export const V = (x, y, z) => new T.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const ease = (cur, to, dt, k = 5) => (calm ? to : cur + (to - cur) * (1 - Math.exp(-dt * k)));

/* ---------- materials ---------- */
export const wet = (color, o = {}) => new T.MeshPhysicalMaterial({ color, roughness: .38, clearcoat: .7, clearcoatRoughness: .25, sheen: .4, sheenColor: new T.Color('#ffb4a8'), sheenRoughness: .6, ...o });
export const glowMat = (color, k = 1, o = {}) => new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: k, roughness: .3, ...o });
const dotTex = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); };
let _dot; export const dot = () => _dot || (_dot = dotTex());
export const halo = (color, size, op = .8) => { const s = new T.Sprite(new T.SpriteMaterial({ map: dot(), color, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false })); s.scale.setScalar(size); return s; };
export const add = (p, geo, mat, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); p.add(m); return m; };

/* ---------- smooth organic shapes: signed distance field -> surface nets ---------- */
export const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
export const smax = (a, b, k) => -smin(-a, -b, k);
export const caps = (x, y, z, a, b, ra, rb = ra) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)); return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - mix(ra, rb, t); };
export const ell = (x, y, z, c, r) => { const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2], k = Math.hypot(a, b, d); return (k - 1) * Math.min(r[0], r[1], r[2]) * (k > .2 ? 1 : 1); };
export function sdfMesh(f, lo, hi, step, color) {
    const n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / step) + 1), [nx, ny, nz] = n, g = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k);
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) g[id(i, j, k)] = f(lo[0] + i * step, lo[1] + j * step, lo[2] + k * step);
    const vi = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [];
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
        let sx = 0, sy = 0, sz = 0, c = 0; const at = (a, b, d) => g[id(i + a, j + b, k + d)];
        const E = [[0, 0, 0, 1, 0, 0], [0, 1, 0, 1, 1, 0], [0, 0, 1, 1, 0, 1], [0, 1, 1, 1, 1, 1], [0, 0, 0, 0, 1, 0], [1, 0, 0, 1, 1, 0], [0, 0, 1, 0, 1, 1], [1, 0, 1, 1, 1, 1], [0, 0, 0, 0, 0, 1], [1, 0, 0, 1, 0, 1], [0, 1, 0, 0, 1, 1], [1, 1, 0, 1, 1, 1]];
        for (const e of E) { const a = at(e[0], e[1], e[2]), b = at(e[3], e[4], e[5]); if (a < 0 !== b < 0) { const t = a / (a - b); sx += e[0] + (e[3] - e[0]) * t; sy += e[1] + (e[4] - e[1]) * t; sz += e[2] + (e[5] - e[2]) * t; c++; } }
        if (c) { vi[id(i, j, k)] = P.length / 3; P.push(lo[0] + (i + sx / c) * step, lo[1] + (j + sy / c) * step, lo[2] + (k + sz / c) * step); }
    }
    const quad = (a, b, c, d, fl) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; fl ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
        const s = g[id(i, j, k)] < 0;
        if (s !== g[id(i + 1, j, k)] < 0) quad(vi[id(i, j - 1, k - 1)], vi[id(i, j, k - 1)], vi[id(i, j, k)], vi[id(i, j - 1, k)], s);
        if (s !== g[id(i, j + 1, k)] < 0) quad(vi[id(i - 1, j, k - 1)], vi[id(i - 1, j, k)], vi[id(i, j, k)], vi[id(i, j, k - 1)], s);
        if (s !== g[id(i, j, k + 1)] < 0) quad(vi[id(i - 1, j - 1, k)], vi[id(i, j - 1, k)], vi[id(i, j, k)], vi[id(i - 1, j, k)], s);
    }
    const N = new Float32Array(P.length), e = step * .5;
    for (let i = 0; i < P.length; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2], a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = Math.hypot(a, b, c) || 1; N[i] = a / l; N[i + 1] = b / l; N[i + 2] = c / l; }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new T.BufferAttribute(N, 3)); geo.setIndex(I);
    if (color) { const C = new Float32Array(P.length), q = new T.Color(); for (let i = 0; i < P.length; i += 3) { q.set(color(P[i], P[i + 1], P[i + 2], N[i], N[i + 1], N[i + 2])); C[i] = q.r; C[i + 1] = q.g; C[i + 2] = q.b; } geo.setAttribute('color', new T.BufferAttribute(C, 3)); }
    return geo;
}
export const tube = (pts, r, seg = 40, rad = 8, closed) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => (p.isVector3 ? p : V(...p))), !!closed), seg, r, rad, !!closed);

/* ---------- the human ---------- */
const dec = (s, A) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new A(u.buffer); };
/* muscles of the +x side in centimetres (mirrored): [from, to, radius] */
const MUS = [
    [[4, 137, 7], [15, 140, 5], 5.2], [[4, 130, 9], [16, 136, 6], 6],                              // 0,1 chest
    [[17, 146, 1], [26, 136, 3], 4.6], [[21, 147, -3], [29, 135, -3], 4.8], [[17, 146, -7], [26, 137, -8], 4.4], // 2-4 shoulder
    [[25, 139, 2], [40, 125, 3.5], 4.3], [[24, 138, -7], [38, 125, -6.5], 4.4], [[28, 134, -3], [40, 122, -4], 3.2], // 5 biceps, 6,7 triceps
    [[40, 126, 1], [55, 109, 9], 3.6], [[43, 120, 0], [56, 106, 6], 3.4], [[41, 123, -4], [56, 108, 3], 3.3],       // 8-10 forearm
    [[3.3, 122.5, 8.8], [3.5, 119.5, 8.5], 3.3], [[3.3, 115.5, 8], [3.4, 112.5, 7.8], 3.2], [[3.3, 108.5, 7.4], [3.3, 105.5, 7.3], 3.1], [[3, 100.5, 7.2], [2.4, 92, 7.4], 3.2], // 11-14 abs
    [[10.5, 122, 6.6], [9, 113, 5.6], 3.6], [[11, 112, 3], [7.5, 97, 5.6], 4.3], [[13.4, 126, 3], [11.6, 115, 1.5], 4], // 15-17 side
    [[16, 137, -7], [9, 110, -8], 7], [[2, 156, -4], [15, 147, -6], 4], [[3, 146, -11], [5, 126, -12], 5], [[3, 118, -10], [3.5, 98, -10], 3.6], // 18-21 back
    [[9, 96, -9], [10, 86, -9], 8],                                                              // 22 glute
    [[8.5, 92, 7], [11, 57, 8], 4.2], [[16, 88, 3], [14.5, 58, 5], 4.6], [[5, 78, 6], [7.5, 55, 6], 4], [[3.5, 84, 1], [6, 62, 0], 4.2], // 23-26 thigh front
    [[7, 84, -7], [8, 56, -5], 4.4], [[14, 84, -6], [14.5, 56, -4], 4.4],                         // 27,28 hamstring
    [[8.6, 46, -4], [10, 30, -5], 3.9], [[14.5, 46, -4], [13.8, 31, -4.5], 3.7], [[13, 46, 4.5], [12.4, 18, 2], 3], [[9.5, 44, 3], [10.5, 18, 0], 2.9], // 29-32 calf, shin
    [[5, 157, -1], [2, 147, 4], 2.4]                                                             // 33 neck
];
const NM = MUS.length, mA = MUS.map(m => new T.Vector4(...m[0], m[2])), mB = MUS.map(m => V(...m[1]));
const seg = (p, a, b) => { const d = b.map((v, i) => v - a[i]), t = clamp(d.reduce((s, v, i) => s + v * (p[i] - a[i]), 0) / d.reduce((s, v) => s + v * v, 0)); return [a.map((v, i) => v + d[i] * t), t]; };
let BODY;
function body() {
    if (BODY) return BODY;
    const q = dec(POS, Int16Array), n = q.length / 3, P = new Float32Array(n * 3); for (let i = 0; i < q.length; i++) P[i] = q[i] / 150;
    const bp = Object.fromEntries(BONES.map(b => [b[0], b.slice(2)])), sw = dec(SW, Uint8Array), si = dec(SI, Uint8Array), path = new Float32Array(n);
    /* the model wears shorts: pull the loose cloth onto the thigh */
    for (let i = 0; i < n; i++) { const y = P[i * 3 + 1]; if (y > 47 && y < 88 && Math.abs(P[i * 3]) < 27) { const s = Math.sign(P[i * 3]) || 1, a = [bp.L_Thigh[0] * s, 89.5, -.5], b = [bp.L_Calf[0] * s, 49.7, .8], [c] = seg([P[i * 3], y, P[i * 3 + 2]], a, b), dx = P[i * 3] - c[0], dz = P[i * 3 + 2] - c[2], r = Math.hypot(dx, dz), want = mix(6.1, 9.4, ss(48, 84, y)), k = Math.min(1, want / r), w = ss(88, 80, y); if (r > 1) { P[i * 3] = c[0] + dx * mix(1, k, w); P[i * 3 + 2] = c[2] + dz * mix(1, k, w); } } }
    /* and the loose vest onto a real waist */
    const WAIST = [[80, 15.6, 10.8, -10.4], [90, 15.5, 10.4, -11.2], [98, 14.3, 10.2, -9.9], [108, 13.2, 10.2, -8.9], [118, 14.5, 11.4, -9.3], [128, 16.8, 13, -10.8], [138, 18, 13.6, -11.8]];
    for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], w = ss(135, 126, y) * ss(81, 88, y); if (w <= 0 || Math.abs(x) > 20) continue; const j = Math.max(0, WAIST.findIndex(a => a[0] > y) - 1), A = WAIST[j], B = WAIST[j + 1], k = (y - A[0]) / (B[0] - A[0]), wx = mix(A[1], B[1], k), zf = mix(A[2], B[2], k), zb = mix(A[3], B[3], k), zc = (zf + zb) / 2, hz = (zf - zb) / 2, e = Math.pow(Math.pow(Math.abs(x) / wx, 2.3) + Math.pow(Math.abs(z - zc) / hz, 2.3), -1 / 2.3); if (e < 3) { P[i * 3] = x * mix(1, e, w); P[i * 3 + 2] = zc + (z - zc) * mix(1, e, w); } }
    const D = { weak: new Float32Array(n * 3), strong: new Float32Array(n * 3), belly: new Float32Array(n * 3), fem: new Float32Array(n * 3) };
    const tmp = new T.BufferGeometry(); tmp.setAttribute('position', new T.BufferAttribute(P.slice(), 3)); tmp.setIndex(new T.BufferAttribute(dec(IDX, Uint16Array), 1)); tmp.computeVertexNormals(); const N = tmp.attributes.normal.array;
    for (let i = 0; i < n; i++) {
        const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], s = Math.sign(x) || 1, ax = Math.abs(x), p = [ax, y, z], set = (d, a, b, c) => { d[i * 3] += a; d[i * 3 + 1] += b; d[i * 3 + 2] += c; };
        const arm = ss(17, 24, ax) * ss(88, 92, y) * (y > 88 ? 1 : 0), leg = y < 92 ? ss(92, 80, y) * (ax < 27 ? 1 : 0) : 0;
        if (arm > 0) { const [c, t] = ax < 42 ? seg(p, [21, 142.8, -2.5], [41.6, 123, -1.9]) : seg(p, [41.6, 123, -1.9], [58.8, 104.6, 8.1]); const k = arm * (ax > 57 ? .08 : ax < 42 ? .36 : .3) * (ax < 42 ? 1 : mix(1, .5, t)); set(D.weak, -(ax - c[0]) * k * s, -(y - c[1]) * k, -(z - c[2]) * k); }
        if (leg > 0 && y > 9) { const [c] = y > 49.7 ? seg(p, [8.8, 89.5, 0], [10.9, 49.7, 1.6]) : seg(p, [10.9, 49.7, 1.6], [11.7, 10, -1.5]); const k = leg * .27 * ss(9, 18, y); set(D.weak, -(ax - c[0]) * k * s, 0, -(z - c[2]) * k); }
        const tor = ax < 24 ? ss(88, 96, y) * ss(150, 138, y) : 0;
        if (tor > 0) { const ch = ss(118, 132, y) * (1 - arm); set(D.weak, -x * .13 * ch, 0, -z * .16 * ch); }
        const be = ax < 21 ? Math.exp(-(((y - 105) / 13) ** 2)) * ss(86, 94, y) : 0;
        if (be > .01) { const fr = ss(-7, 9, z); set(D.belly, x * be * (.3 + .22 * fr), 0, be * fr * (13 + 3 * (1 - (ax / 16) ** 2))); }
        /* female: narrower shoulders and waist, wider hips, fuller chest */
        if (y > 86 && y < 150) { const sh = ss(122, 142, y), wa = Math.exp(-(((y - 114) / 9) ** 2)), hp = Math.exp(-(((y - 92) / 9) ** 2)); set(D.fem, x * (-.13 * sh - .15 * wa + .1 * hp) * (ax < 24 ? 1 : 24 / ax), 0, 0); const bx = Math.hypot(ax - 8, (y - 131) * .9); if (z > 3) set(D.fem, 0, 0, 5.5 * Math.exp(-((bx / 6.2) ** 2))); }
        let b1 = 1e9; for (const m of MUS) { const [c] = seg(p, m[0], m[1]); b1 = Math.min(b1, Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) - m[2]); }
        const grow = y > 150 || ax > 54 || y < 20 ? 0 : clamp(1 - b1 / 4) * (arm > .5 ? 1.5 : leg > .3 ? 1.35 : ax < 12 && z > 0 && y < 126 ? .25 : 1.5); set(D.strong, N[i * 3] * grow, N[i * 3 + 1] * grow * .6, N[i * 3 + 2] * grow);
        if (ax < 24 && y > 92 && y < 150) set(D.strong, x * (.085 * Math.exp(-(((y - 134) / 9) ** 2)) - .05 * Math.exp(-(((y - 106) / 9) ** 2))), 0, 0);
        /* how far food energy has to travel from the stomach */
        path[i] = ax > 20 && y > 88 ? 42 + (ax - 20) * 1.35 : y < 90 ? 22 + (90 - y) * .95 : Math.hypot(x * .8, y - 112, z * .4);
    }
    return BODY = { P, D, path, si, sw, idx: dec(IDX, Uint16Array), n };
}
const VS = `#include <common>
#include <skinning_pars_vertex>
attribute float aPath; varying vec3 vB, vN, vV, vX, vY, vZ; varying float vP; varying vec3 vW; attribute vec3 aBind;
void main(){ vB=aBind; vP=aPath;
 #include <skinbase_vertex>
 mat4 sm=mat4(0.0); sm+=skinWeight.x*boneMatX; sm+=skinWeight.y*boneMatY; sm+=skinWeight.z*boneMatZ; sm+=skinWeight.w*boneMatW; sm=bindMatrixInverse*sm*bindMatrix;
 vec4 w=sm*vec4(position,1.0); mat3 nm=normalMatrix*mat3(sm); vN=normalize(nm*normal); vX=nm[0]; vY=nm[1]; vZ=nm[2]; vW=(modelMatrix*w).xyz; vec4 mv=modelViewMatrix*w; vV=-mv.xyz; gl_Position=projectionMatrix*mv; }`;
const FS = `precision highp float; varying vec3 vB, vN, vV, vX, vY, vZ, vW; varying float vP;
uniform vec4 mA[${NM}]; uniform vec3 mB[${NM}]; uniform vec3 uBase,uDark,uRim,uPulse,uHiC,uHi2C,uHotC; uniform float uAlpha,uMus,uT,uPK,uFlow,uGhost,uScan,uHi,uHi2,uHiK,uHi2K,uHot,uReal,uCut; uniform vec3 uHotP; uniform float uHotR;
float hs(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);} 
void main(){ if(vB.y<uCut) discard; vec3 q=vec3(abs(vB.x),vB.yz), n=normalize(vN), v=normalize(vV); float f1=1e5,f2=1e5; int id=-1; vec3 best=vec3(0.,0.,1.); float bt=0.; vec3 ax=vec3(0.,1.,0.);
 if(uMus>0.01) for(int i=0;i<${NM};i++){ vec3 a=mA[i].xyz,d=mB[i]-a; float t=clamp(dot(q-a,d)/dot(d,d),0.,1.); vec3 r=q-a-d*t; float l=length(r), e=l-mA[i].w*(0.55+0.45*sin(3.1416*clamp(t,.08,.92))); if(e<f1){f2=f1;f1=e;id=i;best=r/max(l,.01);bt=t;ax=d;} else if(e<f2) f2=e; }
 float on=uMus*(1.-smoothstep(148.,153.,vB.y))*smoothstep(13.,19.,vB.y)*(1.-smoothstep(54.,58.,q.x))*(1.-smoothstep(3.,6.,f1));
 float edge=smoothstep(.15,1.9,f2-f1), fib=0., ten=0.;
 if(on>0.){ best.x*=sign(vB.x); vec3 cn=normalize(vX*best.x+vY*best.y+vZ*best.z); if(dot(cn,n)>0.) n=normalize(mix(n,cn,.5*on)); vec3 u=normalize(cross(ax,vec3(.3,.2,1.))), w=cross(normalize(ax),u); vec3 b2=best; b2.x*=sign(vB.x); float an=atan(dot(b2,w),dot(b2,u)); fib=sin(an*26.+sin(bt*9.)*.7+hs(floor(vec2(an*8.,1.)))*2.)*.5+.5; ten=smoothstep(.13,.0,bt)+smoothstep(.87,1.,bt); }
 float ndv=clamp(dot(n,v),0.,1.), rim=pow(1.-ndv,uGhost>.5?1.9:2.6);
 vec3 L=normalize(vec3(-.45,.75,.65)), L2=normalize(vec3(.8,.15,.25)); float df=max(dot(n,L),0.), d2=max(dot(n,L2),0.); vec3 h=normalize(L+v); float sp=pow(max(dot(n,h),0.),42.);
 vec3 base=uBase; float hi=0.,hj=0.; if(id>=0){ float fi=float(id); hi=on*uHiK*(1.-step(.5,abs(fi-uHi))); hj=on*uHi2K*(1.-step(1.1,abs(fi-uHi2))); }
 base=mix(base,uHiC,hi); base=mix(base,uHi2C,hj);
 vec3 skin=mix(uDark,base,.3+.7*df); vec3 col=base*(.22+.85*df+.28*d2);
 col=mix(col,mix(uDark,col,edge),on*mix(.92,.35,uScan)); col*=1.-on*.26*fib*(1.-ten); col=mix(col,vec3(.93,.88,.8)*(.3+.8*df),on*clamp(ten,0.,1.)*(q.x<18.&&q.y>90.?.16:.42)*uReal*edge);
 col+=sp*(uReal>.5?.5:.35)*vec3(1.,.95,.9)*mix(1.,edge,on);
 col+=uRim*rim*(uGhost>.5?1.15:.75);
 float wv=fract(vP*.0125-uT*.34*uFlow)-.5, pulse=uPK*exp(-pow(wv/.085,2.))*1.05; float net=.35+.65*mix(1.,fib,on); col+=uPulse*pulse*net*(.35+.65*edge); col+=uRim*uScan*on*(1.-edge)*(.55+pulse);
 float hot=uHot*exp(-pow(distance(vB,uHotP)/uHotR,2.)*1.6); col+=uHotC*hot;
 float line=uScan*(.5+.5*sin(vW.y*210.-uT*3.)); col*=1.-line*.16; col+=uRim*uScan*.5*smoothstep(.02,.0,abs(fract(vW.y*.45-uT*.13)-.5)*2.2-.0);
 float al=mix(uAlpha,1.,uGhost>.5?clamp(rim*1.1+hot*.6+pulse*.5,0.,1.):clamp(rim*.8+on*(1.-edge)*.25+hot+pulse,0.,1.));
 gl_FragColor=vec4(col,al);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export class Human {
    constructor(o = {}) {
        const b = body(), g = this.geo = new T.BufferGeometry();
        g.setAttribute('position', new T.BufferAttribute(b.P.slice(), 3)); g.setAttribute('aBind', new T.BufferAttribute(b.P, 3)); g.setAttribute('aPath', new T.BufferAttribute(b.path, 1));
        g.setAttribute('skinIndex', new T.Uint8BufferAttribute(b.si, 4)); g.setAttribute('skinWeight', new T.Uint8BufferAttribute(b.sw, 4, true)); g.setIndex(new T.BufferAttribute(b.idx, 1));
        const c = x => new T.Color(x), u = this.u = { mA: { value: mA }, mB: { value: mB }, uBase: { value: c(o.base || '#0ea5e9') }, uDark: { value: c(o.dark || '#03121f') }, uRim: { value: c(o.rim || '#67e8f9') }, uPulse: { value: c(o.pulse || '#a7f3d0') }, uHiC: { value: c('#ff2d2d') }, uHi2C: { value: c('#3b82f6') }, uHotC: { value: c('#ff7a18') }, uHotP: { value: V(0, 106, 8) }, uHotR: { value: 14 } };
        for (const [k, v] of Object.entries({ uAlpha: 1, uMus: 1, uT: 0, uPK: 0, uFlow: 1, uGhost: 0, uScan: 0, uHi: -9, uHi2: -9, uHiK: 0, uHi2K: 0, uHot: 0, uReal: 0, uCut: -5, ...o.u })) u[k] = { value: v };
        const mk = x => new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS, transparent: true, ...x });
        this.bones = {}; const list = BONES.map(r => { const e = new T.Bone(); this.bones[r[0]] = e; e.userData.p = V(r[2], r[3], r[4]); const pa = r[1] < 0 ? null : BONES[r[1]]; e.position.set(r[2] - (pa ? pa[2] : 0), r[3] - (pa ? pa[3] : 0), r[4] - (pa ? pa[4] : 0)); return e; });
        BONES.forEach((r, i) => { if (r[1] >= 0) list[r[1]].add(list[i]); });
        this.root = new T.Group(); this.root.scale.setScalar(.01); this.root.add(list[0]); this.root.updateMatrixWorld(true);
        const sk = new T.Skeleton(list, list.map(e => new T.Matrix4().makeTranslation(-e.userData.p.x, -e.userData.p.y, -e.userData.p.z)));
        const pre = new T.SkinnedMesh(g, mk({ colorWrite: false })), m = new T.SkinnedMesh(g, mk({ depthWrite: false, depthFunc: T.LessEqualDepth }));
        pre.renderOrder = 5; m.renderOrder = 6; [pre, m].forEach(x => { x.frustumCulled = false; this.root.add(x); x.bind(sk, new T.Matrix4()); }); this.mesh = m;
        this.shape({ strong: 1, ...o.shape });
    }
    shape(s) {
        const k = JSON.stringify(s); if (k === this._s) return; this._s = k;
        const b = body(), p = this.geo.attributes.position.array; p.set(b.P);
        for (const [n, w] of Object.entries(s)) if (w) { const d = b.D[n]; for (let i = 0; i < p.length; i++) p[i] += d[i] * w; }
        this.geo.attributes.position.needsUpdate = true; this.geo.computeVertexNormals();
    }
    rot(n, x = 0, y = 0, z = 0) { this.bones[n].rotation.set(x, y, z); }
    /* two-bone reach, in body centimetres */
    reach(a, b, c, target, hint, parents) {
        const A = this.bones[a], pa = A.userData.p, pb = this.bones[b].userData.p, pc = this.bones[c].userData.p, l1 = pa.distanceTo(pb), l2 = pb.distanceTo(pc);
        const q = new T.Quaternion(); (parents || []).forEach(n => q.multiply(this.bones[n].quaternion)); const inv = q.clone().invert();
        this.bones.Pelvis.updateWorldMatrix(true, true);
        const s = this.root.worldToLocal(A.getWorldPosition(V())), d = target.clone().sub(s), L = Math.min(d.length(), (l1 + l2) * .998), dir = d.normalize(), h = hint.clone().addScaledVector(dir, -hint.dot(dir)).normalize();
        const ca = clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1), el = s.clone().addScaledVector(dir, l1 * ca).addScaledVector(h, l1 * Math.sqrt(1 - ca * ca)), t = s.clone().addScaledVector(dir, L);
        const u = new T.Quaternion().setFromUnitVectors(pb.clone().sub(pa).normalize(), el.clone().sub(s).normalize().applyQuaternion(inv));
        const f = new T.Quaternion().setFromUnitVectors(pc.clone().sub(pb).normalize(), t.clone().sub(el).normalize().applyQuaternion(inv));
        A.quaternion.copy(u); this.bones[b].quaternion.copy(u.clone().invert().multiply(f));
    }
    arm(s, target, hint) { const p = s > 0 ? 'L_' : 'R_'; this.reach(p + 'UpperArm', p + 'Forearm', p + 'Hand', target, hint, ['Pelvis', 'Spine', 'Spine1', 'Spine2', 'Neck', p + 'Clavicle']); }
    leg(s, target, hint) { const p = s > 0 ? 'L_' : 'R_'; this.reach(p + 'Thigh', p + 'Calf', p + 'Foot', target, hint, ['Pelvis', 'Spine']); const q = new T.Quaternion().copy(this.bones.Pelvis.quaternion).multiply(this.bones.Spine.quaternion).multiply(this.bones[p + 'Thigh'].quaternion).multiply(this.bones[p + 'Calf'].quaternion); this.bones[p + 'Foot'].quaternion.copy(q.invert()); }
    at(n, off) { const v = off ? off.clone() : V(); this.bones[n].updateWorldMatrix(true, false); return this.bones[n].localToWorld(v); }
}

/* ---------- stage: scenes, holders, loop ---------- */
export const SCENES = {};
let R, ENV, live = new Map(), cache = new Map(), raf = 0, last = 0, slow = 0, q = 1;
export function gl() {
    if (R !== undefined) return R;
    try { R = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' }); R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1; R.setPixelRatio(1); R.setSize(64, 64, false); R.autoClear = true; const pm = new T.PMREMGenerator(R); ENV = pm.fromScene(new RoomEnvironment(), .04).texture; } catch (e) { R = null; }
    return R;
}
const inst = (name, k) => {
    const id = name + '|' + k; if (cache.has(id)) return cache.get(id);
    const sc = new T.Scene(); sc.environment = ENV; sc.environmentIntensity = .42;
    const key = new T.DirectionalLight('#fff4e6', 2.2); key.position.set(-3, 5, 6); sc.add(key); const fill = new T.DirectionalLight('#9ecbff', .7); fill.position.set(5, -1, 3); sc.add(fill);
    const s = SCENES[name](sc); s.scene = sc; s.cam = new T.PerspectiveCamera(s.fov || 30, 1, .1, 200); s.cur = {}; s.t = 0; s.key = key; cache.set(id, s); if (cache.size > 9) { const o = [...cache.keys()].find(x => ![...live.values()].some(h => h.id === x)); if (o) { cache.get(o).scene.traverse(x => { if (x.geometry) x.geometry.dispose(); if (x.material) [].concat(x.material).forEach(m => m.dispose()); }); cache.delete(o); } }
    return s;
};
const lang = () => (typeof currentLang !== 'undefined' ? currentLang : document.documentElement.dataset.lang) === 'hi' ? 'hi' : 'en';
function draw(h, dt) {
    const s = h.s, el = h.el, w = el.clientWidth, hh = el.clientHeight; if (w < 8 || hh < 8) return;
    const z = el.getBoundingClientRect().width / w || 1, pr = Math.min(window.devicePixelRatio || 1, 2) * z * q, W = Math.round(Math.min(w * pr, 1900)), H = Math.round(W * hh / w);
    if (h.c.width !== W || h.c.height !== H) { h.c.width = W; h.c.height = H; }
    const size = R.getSize(new T.Vector2()); if (size.x < W || size.y < H) R.setSize(Math.max(size.x, W), Math.max(size.y, H), false);
    s.t += dt; s.tick(h.p, dt, s.t, s, W / H);
    const [bw, bh, cx, cy, yaw = 0, pitch = 0] = s.view(h.p, W / H), a = W / H, tn = Math.tan(s.cam.fov * Math.PI / 360), d = Math.max(bh / 2 / tn, bw / 2 / (tn * a)); s.cam.aspect = a; s.cam.position.set(cx + Math.sin(yaw) * Math.cos(pitch) * d, cy + Math.sin(pitch) * d, Math.cos(yaw) * Math.cos(pitch) * d); s.cam.lookAt(cx, cy, 0); s.cam.updateProjectionMatrix(); s.cam.updateMatrixWorld();
    R.setViewport(0, 0, W, H); R.setScissor(0, 0, W, H); R.setScissorTest(true); R.render(s.scene, s.cam);
    const x = h.c.getContext('2d'); x.clearRect(0, 0, W, H); x.drawImage(R.domElement, 0, R.domElement.height - H, W, H, 0, 0, W, H);
    if (s.labels) { const l = lang(), list = s.labels(h.p, W / H); list.forEach((b, i) => { let e = h.l.children[i]; if (!e) { e = document.createElement('span'); h.l.appendChild(e); } const v = b.p.clone().project(s.cam), tx = b[l]; if (e.textContent !== tx) e.textContent = tx; const hw = e.offsetWidth / 2, X = clamp((v.x * .5 + .5) * w, hw + 4, w - hw - 4), Y = clamp((.5 - v.y * .5) * hh, 14, hh - 14); e.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) translate(-50%,-50%)`; e.style.setProperty('--c', b.c || '#fff'); e.style.opacity = b.o ?? 1; }); while (h.l.children.length > list.length) h.l.lastChild.remove(); }
}
function loop(t) {
    raf = 0; const dt = Math.max(0, Math.min(.1, (t - last) / 1000 || .016)), gap = t - last; last = t; let n = 0;
    for (const [el, h] of live) { if (!el.isConnected) { live.delete(el); continue; } if (el.dataset.p !== h.raw) { h.raw = el.dataset.p; try { h.p = JSON.parse(h.raw || '{}'); } catch (e) { /* keep the last settings */ } } const r = el.getBoundingClientRect(); if (r.bottom < -40 || r.top > innerHeight + 40 || document.hidden) continue; n++; draw(h, calm ? 0 : dt); }
    if (n && gap < 400) { slow = slow * .92 + gap * .08; if (slow > 38 && q > .55 && !window.VWSimHQ) { q -= .1; slow = 20; } }
    if (live.size) calm ? setTimeout(() => { if (!raf) raf = requestAnimationFrame(loop); }, 300) : raf = requestAnimationFrame(loop);
}
export function mount(el) {
    if (live.has(el) || !gl()) return; const name = el.dataset.sim; if (!SCENES[name]) return; let p = {}; try { p = JSON.parse(el.dataset.p || '{}'); } catch (e) { /* keep defaults */ }
    const s = inst(name, p.k ?? ''), c = document.createElement('canvas'), l = document.createElement('div'); c.className = 'sim-c'; c.setAttribute('aria-hidden', 'true'); l.className = 'sim-l'; l.setAttribute('aria-hidden', 'true'); el.append(c, l); el.classList.add('sim-on'); document.dispatchEvent(new Event('vwsim'));
    const h = { el, p, raw: el.dataset.p, s, c, l, id: name + '|' + (p.k ?? '') }; live.set(el, h); draw(h, 0); if (window.VWFit) { clearTimeout(window.VWSimFit); window.VWSimFit = setTimeout(window.VWFit, 0); } if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
}
export function scan(root) { (root || document).querySelectorAll('[data-sim]').forEach(el => { if (!live.has(el)) mount(el); }); }
