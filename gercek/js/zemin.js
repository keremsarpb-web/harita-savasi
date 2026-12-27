// Zemin: yamaçları oyan erozyon ve gerçekçi yüzey malzemeleri (çim, kaya, toprak, kar, su)
import * as THREE from 'three';
const K8 = 8, MZ = 14; // en ince karoda 8 göz
const hs = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const per = K8 * 2 ** MZ;
// (mx,my): dünya üzerinde 0-1 konum, (gx,gz): eğim, S: en ince karonun metre boyu. Sonuç: oyulacak metre
export function erozyon(mx, my, gx, gz, S) {
  const eg = Math.hypot(gx, gz); if (eg < 0.06) return 0; const kuv = Math.min(1, (eg - 0.06) / 0.25); let f = per, dalga = S / K8, top = 0, ax = -gz / eg, az = gx / eg;
  for (let o = 0; o < 2; o++) { const px = mx * f, py = my * f, ix = Math.floor(px), iy = Math.floor(py), fx = px - ix, fy = py - iy; let v = 0, t = 0, sx = 0;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const h = hs(ix + a, iy + b + o * 7919), h2 = hs(iy + b + 331, ix + a + o * 104729), dx = fx - a - h, dy = fy - b - h2, w = Math.exp(-2.4 * (dx * dx + dy * dy)), m = (dx * ax + dy * az) * 6.2832; v += Math.cos(m) * w; sx -= Math.sin(m) * w; t += w; }
    v /= t; sx /= t; top += (0.5 - v * 0.5) * dalga * Math.min(eg, 1) * 0.16; const kx = gx + ax * sx * eg * 0.7, kz = gz + az * sx * eg * 0.7, l = Math.hypot(kx, kz) || 1; ax = -kz / l; az = kx / l; f *= 2; dalga /= 2; }
  return top * kuv;
}
// ---- dört katlı yüzey dokusu: R yükseklik, GB eğim, A renk oynaması
function dokuYap(n, vnYap) {
  const D = new Uint8Array(n * n * 16), g = [vnYap(3), vnYap(41), vnYap(77), vnYap(113)], F = new Float32Array(n * n), A = new Float32Array(n * n), sirt = (v) => 1 - Math.abs(v * 2 - 1);
  const tarif = [
    (u, v, q) => { let h = 0; for (const [p, w] of [[8, 0.2], [24, 0.2], [64, 0.3], [128, 0.3]]) h += q(u * p, v * p, p) * w; const b = sirt(q(u * 96, v * 32, 32)); return [h * 0.7 + b * 0.3, q(u * 12, v * 12, 12) * 0.6 + b * 0.4]; }, // çim
    (u, v, q) => { const w = q(u * 5, v * 5, 5) * 0.35, a = sirt(q((u + w) * 6, (v + w) * 6, 6)), b = sirt(q(u * 17, v * 17, 17)), c = q(u * 48, v * 48, 48), k = Math.max(0, 1 - Math.abs(q(u * 9, v * 9, 9) - 0.5) * 18); return [a * 0.45 + b * 0.28 + c * 0.27 - k * 0.35, 0.4 + b * 0.35 + c * 0.25 - k * 0.3]; }, // kaya
    (u, v, q) => { const a = q(u * 10, v * 10, 10), t = q(u * 40, v * 40, 40), k = t > 0.66 ? (t - 0.66) * 2.6 : 0; return [a * 0.3 + q(u * 90, v * 90, 90) * 0.25 + k, 0.35 + a * 0.35 + k * 0.5]; }, // toprak, çakıl
    (u, v, q) => { const a = q(u * 4, v * 9, 1), b = sirt(q(u * 7 + a * 0, v * 7, 7)); return [b * 0.6 + q(u * 30, v * 30, 30) * 0.2, 0.7 + q(u * 100, v * 100, 100) * 0.3]; }]; // kar
  for (let k = 0; k < 4; k++) { const q = g[k], T = tarif[k]; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const [h, a] = T(i / n, j / n, q); F[j * n + i] = h; A[j * n + i] = a; }
    const o = k * n * n * 4, s = n / 512 * 900; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const p = o + (j * n + i) * 4, dx = (F[j * n + (i + 1) % n] - F[j * n + (i + n - 1) % n]) * s, dy = (F[((j + 1) % n) * n + i] - F[((j + n - 1) % n) * n + i]) * s; D[p] = Math.max(0, Math.min(255, F[j * n + i] * 255)); D[p + 1] = Math.max(0, Math.min(255, 128 + dx)); D[p + 2] = Math.max(0, Math.min(255, 128 + dy)); D[p + 3] = Math.max(0, Math.min(255, A[j * n + i] * 255)); } }
  const t = new THREE.DataArrayTexture(D, n, n, 4); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
export function zeminKur(kalite, vnYap, zemin) {
  const uK4 = { value: dokuYap(kalite.golge ? 512 : 256, vnYap) }, uZ = { value: zemin }, uM = { value: 1900 }, E = kalite.erozyon;
  const vPar = '#include <common>\nvarying vec2 vK; varying float vU; varying vec3 vGN; uniform float uT; uniform vec2 uO;', vSon = '#include <project_vertex>\nvK = uv * uT + uO; vU = -mvPosition.z; vGN = normal;';
  const fPar = `#include <common>
varying vec2 vK; varying float vU; varying vec3 vGN; uniform sampler2D uZ; uniform float uM; precision highp sampler2DArray; uniform sampler2DArray uK4; vec3 gN; float gR;
vec2 eh(vec2 p){ p = mod(p, 4096.); vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
vec3 ero(vec2 p, vec2 y, float n){ vec2 i = floor(p), f = p - i; vec3 s = vec3(0.); float t = 0.; for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) { vec2 o = vec2(a, b), d = f - o - eh(mod(i + o, n)); float w = exp(-2.4 * dot(d, d)), m = dot(d, y) * 6.2832; s += vec3(cos(m), -sin(m) * y) * w; t += w; } return s / t; }
vec4 kat(vec2 u, float k){ return texture(uK4, vec3(u, k)); }`;
  const fMap = `#include <map_fragment>
{ vec3 c = diffuseColor.rgb; float L = dot(c, vec3(.3,.59,.11)); vec3 ham = c; c = pow(max(mix(vec3(L), c, 1.14), 0.), vec3(.86)) * 1.16 + .004;
  vec3 n0 = normalize(vGN); vec2 eg = -n0.xz / max(n0.y, .05); float egim = length(eg); vec2 egV = vec2(eg.x, -eg.y); // vK düşeyde ters
  float uz = vU + uAt.w * 7000.; float y0 = 1. - smoothstep(25., 260., uz), y1 = 1. - smoothstep(200., 1500., uz), y2 = 1. - smoothstep(1500., 9000., uz), y3 = 1. - smoothstep(9000., 40000., vU);
  float gol = smoothstep(.0, .012, ham.b - ham.r) * smoothstep(-.004, .004, ham.b - ham.g * .97) * (1. - smoothstep(.025, .07, L)) * (1. - smoothstep(.02, .07, egim));
  vec3 b = texture2D(uZ, vK * 47. + .3).rgb, e = texture2D(uZ, vK * 7. + .7).rgb; vec2 oy = vec2(0.); float oyuk = 0.;
#if ${E} > 0
  if (uz < 7000. && egim > .05) { float kv = smoothstep(.05, .32, egim), f = 32., dal = uM / 32.; vec2 yon = normalize(vec2(-egV.y, egV.x)), gg = egV;
    for (int o = 0; o < ${Math.max(1, E)}; o++) { float yk = 1. - smoothstep(dal * 28., dal * 75., uz); if (yk > 0.) { vec3 r = ero(vK * f + (b.rg - .4) * 1.6 + (e.gb - .4) * 1.2, yon, f); oy += r.yz * egim * .46 * kv * yk; oyuk += (r.x * .5 - .5) * kv * yk * (o == 0 ? .5 : .3); gg += r.yz * egim * .8; yon = normalize(vec2(-gg.y, gg.x) + 1e-5); } f *= 2.; dal *= .5; } }
#endif
  float yesil = clamp((ham.g - max(ham.r, ham.b)) * 26. + .32, 0., 1.), eR = egim + length(oy) * .55 + (b.r - .4) * .25;
  float kaya = smoothstep(.55, 1.05, eR), kar = smoothstep(.42, .66, L) * smoothstep(.9, .99, min(ham.b / max(ham.r, .01), 1.)) * (1. - smoothstep(.9, 1.5, eR)); kaya *= 1. - kar * .6;
  vec2 dU = vec2(0.); float cA = 1.; gR = .93;
  if (y1 > 0.) { float yuk = (cameraPosition.y + vHv.y) / uM; vec2 k1 = vK * 384., k2 = vK * 61.; float wC = yesil * (1. - kaya) * (1. - kar), wK = kaya, wS = kar, wT = max(0., 1. - wC - wK - wS);
    vec4 tC = kat(k1, 0.), tT = kat(k1 * .75 + .4, 2.), tS = kat(k2, 3.), tK; vec2 yan = abs(n0.x) > abs(n0.z) ? vec2(vK.y, yuk) : vec2(vK.x, yuk); vec4 kY = kat(mix(k1 * .25, yan * 96., step(.75, egim)), 1.), kB = kat(k2 * .5, 1.); tK = mix(kY, kB, .4);
    // yüksek noktalar öne çıkar: katlar sert ama doğal karışır
    vec4 w = vec4(wC, wK, wT, wS); vec4 hh = vec4(tC.r, tK.r, tT.r, tS.r) * .55 + w; float mx = max(max(hh.x, hh.y), max(hh.z, hh.w)) - .22; w = max(hh - mx, 0.) * step(.001, w); w /= dot(w, vec4(1.)) + 1e-4;
    vec4 t = tC * w.x + tK * w.y + tT * w.z + tS * w.w; vec4 g2 = kat(k2 + .2, kaya > .5 ? 1. : 2.); dU = (t.gb - .5) * vec2(1.5) * y0 + (g2.gb - .5) * 1.1 * y1 * (.4 + kaya); cA = mix(1., .52 + t.a * .95, y0 * .85) * mix(1., .72 + g2.a * .56, y1 * .8); gR = mix(.93, dot(w, vec4(.88, .78, .95, .55)) - (t.r - .5) * .16, y0);
    c = mix(c, c * mix(vec3(1.), vec3(.8, 1.1, .62), wC) , y1 * clamp(b.r * 1.5 - .3, 0., 1.)); }
  // kaya: iri parça dokusu, yatay katmanlar; su kıyısında ıslak ve koyu
  float yH = cameraPosition.y + vHv.y; if (y2 > 0. && kaya > .01) { vec2 yv = (abs(n0.x) > abs(n0.z) ? vec2(vK.y, yH / uM) : vec2(vK.x, yH / uM)); vec2 yw = yv + (b.rg - .4) * .05; vec4 r1 = mix(kat(yw * 22., 1.), kat(mat2(.8, .6, -.6, .8) * yw * 9.3, 1.), smoothstep(.3, .5, e.g)), r2 = kat(mat2(.6, -.8, .8, .6) * yw * 3.1 + .3, 1.); float kt = sin(yH * .27 + r2.r * 15. + b.g * 9. + e.r * 14.) * .5 + .5; vec3 kr = vec3(dot(c, vec3(.33))) * vec3(1.07, 1., .92); c = mix(c, mix(kr, c, .35), kaya * y2 * .85); c *= 1. + kaya * y2 * ((r1.a - .6) * .9 + (r2.a - .6) * .8 + (kt - .5) * .2 * (1. - smoothstep(500., 1900., uz))); dU += (r1.gb - .5) * vec2(1.6) * kaya * y2 + (r2.gb - .5) * .9 * kaya * y2; }
  float isl = (1. - smoothstep(1., 6., yH)) * step(.0, yH) * smoothstep(.12, .4, egim) * y2; c *= 1. - isl * .5; gR = mix(gR, .32, isl);
  c *= 1. + (e.r - .5) * .5 * y3; c *= 1. + (b.g - .5) * .85 * y2 * (1. - gol); c *= cA; c *= 1. + oyuk * .75;
  vec2 bG = (texture2D(uZ, vK * 47. + .3 + vec2(.006, 0.)).rg - b.rg) * y2 * (.8 + yesil); dU += vec2(bG.x, bG.y) * 3.;
  vec2 tE = egV + oy + dU; gN = normalize(vec3(-tE.x, 1., tE.y));
  if (gol > 0.) { float zz = uAt.z; vec2 s1 = texture2D(uZ, vK * 97. + zz * .013).rg - .39, s2 = texture2D(uZ, vK * 211. - zz * .021).gr - .39; vec3 nS = normalize(vec3((s1.x + s2.x) * .09 * y2, 1., (s1.y + s2.y) * .09 * y2)); gN = normalize(mix(gN, nS, gol)); gR = mix(gR, .09, gol); c = mix(c, c * .55, gol); }
  diffuseColor.rgb = clamp(c, 0., 1.); }`;
  return { uM, malzeme(tex, z, x = 0, y = 0) { const mm = 2 ** Math.max(0, z - MZ), uO = { value: new THREE.Vector2((x % mm) / mm, (mm - 1 - y % mm) / mm) };
    const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 1, metalness: 0, envMapIntensity: 0.32 }), u = { value: 2 ** (MZ - z) };
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, { uT: u, uO, uZ, uK4, uM }); s.vertexShader = s.vertexShader.replace('#include <common>', vPar).replace('#include <project_vertex>', vSon);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n').replace('#include <fog_pars_fragment>', '#include <fog_pars_fragment>\n' + fPar.replace('#include <common>\n', '')).replace('#include <map_fragment>', tex ? fMap : '#include <map_fragment>\n gN = normalize(vGN); gR = .9;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gR;').replace('#include <normal_fragment_maps>', 'normal = normalize((viewMatrix * vec4(gN, 0.)).xyz);'); };
    m.customProgramCacheKey = () => 'arazi' + (tex ? 1 : 0); return m; } };
}
