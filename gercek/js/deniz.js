// Deniz: 64-80 dalganın toplamı (her biri boyuna göre gerçek hızında), köpük, sığ su, ayna yansıması, uçak izi
import * as THREE from 'three';
import { HAVA } from './gorsel.js';
import { fogUniforms } from './fx.js';
const G = 9.81, L1 = 331, L2 = 41, NZ = 20;
function dalgalar(L, n, k0, k1, tohum, Hs) { let s = tohum; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, W = [], F = [], g = new Set(); let top = 0;
  while (W.length < n) { const k = k0 * (k1 / k0) ** r(), a = 0.62 + (r() + r() + r() - 1.5) * 1.5, x = Math.round(Math.cos(a) * k), y = Math.round(Math.sin(a) * k), q = x * 1000 + y; if (!x && !y || g.has(q)) continue; g.add(q); const kk = Math.hypot(x, y) * 6.283185 / L, A = kk ** -1.42 * Math.exp(-0.5 * (0.045 / kk) ** 2) * (0.6 + r() * 0.8); top += A * A / 2; W.push(new THREE.Vector4(x, y, A, r() * 6.283)); F.push(Math.sqrt(G * kk)); }
  const c = Hs / 4 / Math.sqrt(top); for (const w of W) w.z *= c; return [W, F]; }
export function denizKur(scene, dalga, kalite, G3) {
  const son = !!kalite.son, bo = kalite.golge > 2048 ? 256 : 128, N = kalite.golge > 2048 ? 40 : son ? 32 : 20, up = (b) => { const t = new THREE.WebGLMultipleRenderTargets(b, b, 2, { type: THREE.HalfFloatType, depthBuffer: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true }); for (const x of t.texture) { x.generateMipmaps = true; x.minFilter = THREE.LinearMipmapLinearFilter; x.magFilter = THREE.LinearFilter; x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 8; } return t; };
  const S = [[L1, ...dalgalar(L1, N, 1.4, 17, 911, 1.25), up(bo)], [L2, ...dalgalar(L2, N, 2, 34, 4021, 0.26), up(bo)]].map(([L, W, F, t]) => { const uW = { value: W.map((w) => w.clone()) }; return { L, W, F, t, uW, m: new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { uW }, vertexShader: 'varying vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `precision highp float; varying vec2 vUv; uniform vec4 uW[${N}]; layout(location=1) out highp vec4 oE; void main(){ vec3 d = vec3(0.); vec2 e = vec2(0.); vec3 j = vec3(0.); for (int i = 0; i < ${N}; i++) { vec4 w = uW[i]; vec2 n = w.xy; float l = length(n), k = l * ${(6.283185 / L).toFixed(8)}, f = dot(n, vUv) * 6.283185 - w.w, s = sin(f), c = cos(f); n /= l; d += vec3(n.x * c, s, n.y * c) * w.z; e += n * k * w.z * c; j += vec3(n.x * n.x, n.y * n.y, n.x * n.y) * k * w.z * s; } float q = 1.25; gl_FragColor = vec4(d, 1.); oE = vec4(e, (1. - q * j.x) * (1. - q * j.y) - q * q * j.z * j.z, dot(e, e)); }` }) }; });
  let zam = 0; const u = { uN: { value: dalga }, uZam: { value: 0 }, uKam: { value: new THREE.Vector3() }, uGunR: { value: new THREE.Color(1, 1, 1) }, uIs: { value: 1 }, uD1: { value: S[0].t.texture[0] }, uD2: { value: S[1].t.texture[0] }, uE1: { value: S[0].t.texture[1] }, uE2: { value: S[1].t.texture[1] }, uIzV: { value: Array.from({ length: NZ }, () => new THREE.Vector4(0, 0, 0, 0)) }, uIzN: { value: 0 }, ...fogUniforms };
  G3.dalga = (bas) => { zam = u.uZam.value; for (const q of S) { for (let i = 0; i < N; i++) q.uW.value[i].w = (q.F[i] * zam + q.W[i].w) % 6.283185; bas(q.m, q.t); } };
  const n = kalite.golge > 2048 ? 320 : kalite.golge ? 224 : 112, m = kalite.golge ? 210 : 110, P = new Float32Array((m * n + 1) * 3), I = []; let q = 3;
  const o = 1.4, r = (600000 / o) ** (1 / (m - 1)); for (let j = 0; j < m; j++) { const R = o * r ** j; for (let i = 0; i < n; i++) { const a = (i + (j & 1) * 0.5) / n * 6.283185; P[q++] = Math.cos(a) * R; P[q++] = R * Math.max(6.283185 / n, r - 1); P[q++] = Math.sin(a) * R; } } // y: komşu nokta aralığı
  for (let i = 0; i < n; i++) I.push(0, 1 + (i + 1) % n, 1 + i); for (let j = 0; j < m - 1; j++) for (let i = 0; i < n; i++) { const a = 1 + j * n + i, b = 1 + j * n + (i + 1) % n, c = a + n, d = b + n; if (j & 1) I.push(a, b, d, a, d, c); else I.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(I);
  const mat = new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, vertexShader: `#include <common>
#include <logdepthbuf_pars_vertex>
uniform sampler2D uD1, uD2; uniform vec3 uKam; varying vec3 vP; varying vec2 vR; varying float vU;
void main(){ vec2 x = position.xz + uKam.xz; float ar = position.y, d = length(position.xz); vec3 p = vec3(position.x, 0., position.z); float uz = 1. - smoothstep(1500., 5000., length(vec2(d, uKam.y)));
 if (uz > 0.) { p += textureLod(uD1, x / ${L1}., max(0., log2(ar / 1.3))).xyz * uz * vec3(.9, 1., .9); p += textureLod(uD2, x / ${L2}., max(0., log2(ar / .16))).xyz * uz * vec3(.9, 1., .9); }
 vR = x; vP = p - vec3(0., uKam.y, 0.); vec4 mv = viewMatrix * vec4(p + vec3(uKam.x, 0., uKam.z), 1.); vU = -mv.z; gl_Position = projectionMatrix * mv;
#include <logdepthbuf_vertex>
}`, fragmentShader: `#include <common>
#include <logdepthbuf_pars_fragment>
${HAVA} varying vec3 vP; varying vec2 vR; varying float vU; uniform sampler2D uN, uE1, uE2, uDer, uSahne, uAyna; uniform mat4 uAynaM; uniform vec4 uEk, uIzV[${NZ}]; uniform float uIs, uZam, uIzN; uniform vec3 uGunR, uKam;
float dr(vec2 uv){ float q = texture2D(uDer, uv).r; return q >= .99999 ? 1e9 : exp2(q * 20.857570) - 1.; }
void main(){
#include <logdepthbuf_fragment>
 float d = length(vP); vec3 v = vP / d; float t = uZam; vec2 uv = gl_FragCoord.xy / uEk.xy; float zS = 1e9; if (uEk.z > .5) { zS = dr(uv); if (zS < vU * .9998 - .02) discard; }
 vec4 e1 = texture2D(uE1, vR / ${L1}.), e2 = texture2D(uE2, vR / ${L2}.); vec2 p = mod(vR, 8192.); vec3 b = texture2D(uN, p / 128. - vec2(t * .012, -t * .015)).rgb, e = texture2D(uN, p / 512. + vec2(t * .004)).rgb, h = texture2D(uN, p / 2048.).rgb;
 float ya = 1. - smoothstep(150., 1300., d), yb = 1. - smoothstep(1200., 9000., d), ruz = mix(.7, 1.3, h.b); vec2 n = e1.xy * yb + e2.xy * ya * mix(.55, 1.1, e.b) + (b.xy - .5) * .16 * (1. - ya) * yb + (e.xy - .5) * .15 * (1. - smoothstep(6000., 40000., d)); n *= ruz;
 float kay = max(e1.w - dot(e1.xy, e1.xy), 0.) + max(e2.w - dot(e2.xy, e2.xy), 0.) + (1. - ya) * .006 + (1. - yb) * .008; // gözün seçemediği dalgalar parlaklığı yayar
 float iz = 0.; if (uIzN > 0. && d < 2500.) for (int i = 0; i < ${NZ - 1}; i++) { vec4 A = uIzV[i], B = uIzV[i + 1]; if (A.w <= 0. || B.w <= 0.) continue; vec2 ab = B.xy - A.xy, ap = vR - A.xy; float k = clamp(dot(ap, ab) / max(dot(ab, ab), .01), 0., 1.), g = mix(A.z, B.z, k), s = length(ap - ab * k) / g; iz = max(iz, mix(A.w, B.w, k) * (smoothstep(1.15, .75, s) * (.45 + .75 * smoothstep(.35, .95, s)))); }
 vec3 N = normalize(vec3(-n.x, 1., -n.y)); float nv = dot(N, -v); if (nv < .05) { N = normalize(N - v * (.05 - nv)); nv = .05; }
 float pr = clamp(.03 + sqrt(kay) * 1.1, .03, .32); float F = .02 + .98 * pow(1. - nv, 5.) / (1. + pr * 3.5); vec3 R = reflect(v, N); R.y = abs(R.y) + pr * .14; R = normalize(R); vec3 g = gokRenk(R); vec3 P0 = vP + uKam; float gol = bulutGolge(P0) * dagGolge(P0);
 if (uEk.w > 0. && uEk.z > .5) { vec4 q = uAynaM * vec4(P0.x, 0., P0.z, 1.); vec2 k = q.xy / q.w + vec2(n.x, n.y) * vec2(.35, .35) * mat2(1., 0., 0., 1.) * clamp(30. / d + .12, 0., .5); k = clamp(k, vec2(.002), vec2(.998)); vec3 a = texture2D(uAyna, k).rgb; g = mix(g, min(a, vec3(6.)), uEk.w); }
 vec3 H = normalize(uAtG - v); float nh = max(dot(N, H), 0.), a2 = max(pr * pr * .5, .0006), D = a2 / (3.1416 * pow(nh * nh * (a2 - 1.) + 1., 2.)), vh = max(dot(H, -v), 0.); float sp = min(D * (.02 + .98 * pow(1. - vh, 5.)) * max(uAtG.y, .05) / (4. * max(nv, .1)), 40.);
 vec3 ust = gokRenk(vec3(0., 1., 0.)), gun = uGunR * gol, isik = gun * (.25 + uAtG.y) + ust * 1.5; vec3 su = mix(vec3(.006, .042, .066), vec3(.009, .078, .088), clamp(h.b * .9 + e.b * .3 - .3, 0., 1.)); vec3 ic = su * isik; float yk = vP.y + uKam.y;
 float gec = pow(max(dot(v, uAtG) * .5 + .5, 0.), 3.) * smoothstep(-.1, 1.1, yk) * .9 + smoothstep(.1, 1., yk) * .2; ic += vec3(.012, .10, .09) * gec * gun * (1. - smoothstep(300., 2500., d)) * .5;
 float kop = smoothstep(.52, .16, e1.z * mix(1., e2.z, .5) + (h.b - .5) * .3) * smoothstep(.3, .7, b.b * .6 + texture2D(uN, p / 23.).b * .5) * yb;
 if (uEk.z > .5) { float kal = max(zS - vU, 0.) * d / max(vU, .01), dip = kal * max(-v.y, .02); // sudaki yol, su derinliği
  if (dip < 45.) { vec2 k = uv + N.xz * .05 * clamp(dip * .25, 0., 1.) * clamp(30. / d, .05, 1.); if (dr(k) < vU) k = uv; vec3 ar = texture2D(uSahne, clamp(k, vec2(.001), vec2(.999))).rgb; float yl = min(kal, dip * 3.); vec3 T = exp(-vec3(.42, .075, .06) * yl); vec3 tur = vec3(.018, .16, .155) * isik; ic = ar * T + mix(tur, ic, smoothstep(2., 26., dip)) * (1. - T);
   float kd = texture2D(uN, p / 31. + vec2(t * .02, 0.)).b, ds = sin(dip * 2.2 + t * 1.1 + kd * 5.) * .5 + .5; kop = max(kop, smoothstep(2.3, .1, dip + kd * .9 - .5) * (.35 + .65 * ds) * (.4 + kd * .8) * (1. - smoothstep(2500., 9000., d))); F *= smoothstep(0., .5, dip); sp *= smoothstep(0., .4, dip); } }
 if (iz > 0.) { float kz = texture2D(uN, p / 19. + e2.xy * .2).b * .55 + texture2D(uN, p / 5.3 - e2.xy * .15).b * .45; kop = max(kop, smoothstep(.8 - iz * .3, .96 - iz * .28, kz) * min(iz * 1.5, 1.)); } vec3 uy = mix(vec3(dot(ust, vec3(.3, .59, .11))), ust, .45), kr = vec3(.78) * (gun * max(uAtG.y, .12) * .95 + uy * 1.7);
 vec3 o = mix(ic, g, F) + uGunR * 3. * sp * gol; o = mix(o, kr, clamp(kop, 0., .88)); o = havaKat(o, uKam.y, v, d); gl_FragColor = vec4(o, 1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}` }); const me = new THREE.Mesh(g, mat); me.frustumCulled = false; me.layers.set(2); scene.add(me);
  let sn = 0, son2 = 0; const Z = u.uIzV.value; function izEkle(x, z, w, k) { const s = u.uZam.value; for (let i = 0; i < NZ; i++) if (Z[i].w > 0) { Z[i].w -= (s - son2) * 0.22; Z[i].z += (s - son2) * 2.2; } if (s - son2 > 1.5) for (const q of Z) q.w = 0; son2 = s; if (Math.hypot(x - Z[0].x, z - Z[0].y) > 22 || Z[1].w <= 0) { for (let i = NZ - 1; i > 0; i--) Z[i].copy(Z[i - 1]); Z[1].w = Math.min(1, k * 1.3); } Z[0].set(x, z, w * 0.4, k * 0.25); Z[1].z = Math.max(Z[1].z, w); u.uIzN.value = 1; }
  return [me, u, izEkle];
}
