// Gökyüzü NYC – boya ve kamuflaj (her modelde çalışan desen shader'ı)
import * as THREE from 'three';

export const PATTERNS = [['orig', 'Orijinal boya'], ['duz', 'Düz renk'], ['iki', 'Üst / alt iki renk'], ['kamo', 'Kamuflaj'], ['dijital', 'Dijital kamuflaj'], ['serit', 'Akrobasi şeritleri'], ['dama', 'Damalı']];
const PAT_ID = { orig: -1, duz: 0, iki: 1, kamo: 2, dijital: 3, serit: 4, dama: 5 };
export const PRESETS = [
  ['Varsayılan', null],
  ['Hava üstünlüğü grisi', ['iki', '#8d969e', '#b5bcc2', '#6f767c']],
  ['Hayalet koyu gri', ['duz', '#5b6168', '#5b6168', '#5b6168']],
  ['Orman kamuflajı', ['kamo', '#4b5a3a', '#6b6a45', '#2f3326']],
  ['Çöl kamuflajı', ['kamo', '#c9b089', '#a8875c', '#7a6a4c']],
  ['Kış kamuflajı', ['kamo', '#e8ecef', '#b8c0c6', '#7c868f']],
  ['Deniz dijital', ['dijital', '#5e7d9e', '#8fa8c0', '#3d556e']],
  ['Flanker mavisi', ['kamo', '#a9c4d8', '#7fa1bd', '#5a7f9f']],
  ['Gece siyahı', ['duz', '#1c1e22', '#1c1e22', '#1c1e22']],
  ['Akrobasi kırmızı-beyaz', ['serit', '#d62828', '#f5f5f5', '#1d3557']],
  ['Ay yıldız', ['serit', '#e30a17', '#ffffff', '#e30a17']],
  ['Altın', ['duz', '#c9a227', '#c9a227', '#c9a227']],
  ['Damalı yarış', ['dama', '#f2f2f2', '#151515', '#151515']],
  ['Okyanus', ['iki', '#2b4a6f', '#9fb6c8', '#1b2f47']],
  ['Pembe şeker', ['iki', '#ff8fb1', '#ffe3ec', '#c2557a']],
];
export const SMOKE = [['#ffffff', 'Beyaz'], ['#e30a17', 'Kırmızı'], ['#1e6fff', 'Mavi'], ['#2bd96b', 'Yeşil'], ['#ffd23f', 'Sarı'], ['#ff7b1c', 'Turuncu'], ['#c04dff', 'Mor']];

const GLSL = `
uniform vec3 lvC1, lvC2, lvC3; uniform float lvPat, lvScale; varying vec3 lvP;
float lvH(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float lvN(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(lvH(i), lvH(i + vec3(1,0,0)), f.x), mix(lvH(i + vec3(0,1,0)), lvH(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(lvH(i + vec3(0,0,1)), lvH(i + vec3(1,0,1)), f.x), mix(lvH(i + vec3(0,1,1)), lvH(i + vec3(1,1,1)), f.x), f.y), f.z); }
vec3 lvColor() {
  vec3 p = lvP * lvScale;
  if (lvPat < 0.5) return lvC1;
  if (lvPat < 1.5) return mix(lvC2, lvC1, smoothstep(-0.15, 0.15, p.y));
  if (lvPat < 2.5) { float n = lvN(p * 0.55) * 0.65 + lvN(p * 1.3 + 7.0) * 0.35; return n < 0.44 ? lvC1 : (n < 0.6 ? lvC2 : lvC3); }
  if (lvPat < 3.5) { vec3 q = floor(p * 2.2) / 2.2; float n = lvN(q * 0.7) * 0.7 + lvH(floor(p * 4.4)) * 0.3; return n < 0.42 ? lvC1 : (n < 0.6 ? lvC2 : lvC3); }
  if (lvPat < 4.5) { float s = fract(p.z * 0.22 - abs(p.x) * 0.16); return s < 0.55 ? lvC1 : (s < 0.8 ? lvC2 : lvC3); }
  float c = mod(floor(p.x * 1.2) + floor(p.z * 1.2) + floor(p.y * 1.2), 2.0); return c < 0.5 ? lvC1 : lvC2;
}`;

function hook(m, u, yeni) {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aLv; varying vec3 lvP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nlvP = aLv;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL).replace('#include <color_fragment>', `#include <color_fragment>
diffuseColor.rgb *= lvColor();
{ vec3 q = lvP * lvScale; vec2 g = vec2(q.z * 0.9, abs(q.x) * 1.3 + q.y * 0.4);
  vec2 f = abs(fract(g) - 0.5); vec2 w = fwidth(g) * 1.2 + 0.006;
  float line = 1.0 - min(smoothstep(0.5 - w.x, 0.5, f.x) + smoothstep(0.5 - w.y, 0.5, f.y), 1.0);
  float fade = clamp(1.0 - max(fwidth(g.x), fwidth(g.y)) * 4.0, 0.0, 1.0);
  diffuseColor.rgb *= 1.0 - (1.0 - line) * 0.22 * fade; }`);
  };
  if (yeni) { m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, u); // Blender modelleri: panel çizgisi ve gölge modelin içinde, burada desen ve hafif kir
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 lvP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nlvP = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float lvLen; float lvPas = 0., lvMet = 0., lvOyuk = 0.;\n' + GLSL).replace('#include <color_fragment>', `diffuseColor.rgb *= lvColor(); diffuseColor.rgb *= vColor.rgb;
{ float kir = lvN(lvP * vec3(2.6, 2.6, 0.55)) * 0.6 + lvN(lvP * vec3(7.0, 7.0, 1.6) + 3.0) * 0.4; diffuseColor.rgb *= 0.9 + 0.17 * kir;
  // perçin sıraları, kapak çizgileri, kenarlarda aşınmış metal, motor çıkışında is
  vec2 g = abs(vNormal.y) > -2. ? vec2(lvP.z / 1.15, (abs(lvP.x) + lvP.y * .8) / .92) : vec2(0.); vec2 fw = fwidth(g), f = abs(fract(g) - .5); float yk = clamp(1. - max(fw.x, fw.y) * 9., 0., 1.); vec2 ci = smoothstep(vec2(.5) - fw * 1.1 - .006, vec2(.5) - .003, f);
  vec2 pr = vec2(fract(lvP.z / .115) - .5, 0.); float sr = abs(f.y - .455) * .92; float pe = (1. - smoothstep(.012, .02, length(vec2(pr.x * .115, sr)))) * yk; vec2 pr2 = vec2(abs(f.x - .46) * 1.15, (fract((abs(lvP.x) + lvP.y * .8) / .115) - .5) * .115); pe = max(pe, (1. - smoothstep(.012, .02, length(pr2))) * yk);
  lvOyuk = max(max(ci.x, ci.y) * .8 * yk, pe * .5); diffuseColor.rgb *= 1. - max(ci.x, ci.y) * .24 * yk; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.25, pe * .6);
  float eg = length(fwidth(vNormal)) / max(length(fwidth(lvP)), 1e-4), as = smoothstep(9., 26., eg) * smoothstep(.42, .66, lvN(lvP * 5.) * .6 + lvN(lvP * 17.) * .4) * clamp(1.4 - length(fwidth(lvP)) * 9., 0., 1.); lvMet = as; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .63, .64), as * .8);
  float is = smoothstep(.2, .47, lvP.z / lvLen) * exp(-pow(abs(lvP.x) / (lvLen * .075), 4.)) * (.35 + .65 * lvN(vec3(lvP.x * 5., lvP.y * 5., lvP.z * .7))); diffuseColor.rgb *= 1. - is * .62; lvPas = (kir - .5) * .3 + is * .3; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(mix(roughness + lvPas, .24, lvMet), .08, 1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = mix(metalness, .92, lvMet);')
      .replace('#include <normal_fragment_maps>', '{ vec3 sX = dFdx(-vViewPosition), sY = dFdy(-vViewPosition), r1 = cross(sY, normal), r2 = cross(normal, sX); float dt = dot(sX, r1); vec3 gr = sign(dt) * (dFdx(-lvOyuk) * r1 + dFdy(-lvOyuk) * r2) * .006; normal = normalize(abs(dt) * normal - gr); }'); }; m.customProgramCacheKey = () => 'livery-yeni'; return; }
  m.customProgramCacheKey = () => 'livery2';
}

// lv: [desen, c1, c2, c3]; root: uçak nesnesi; T: tip
export function applyLivery(root, lv, T) {
  if (!root) return;
  const restore = () => root.traverse((o) => { if (o.isMesh && o.userData.lvOrig) { o.material = o.userData.lvOrig; } });
  if (!lv || lv[0] === 'orig') {
    if (root.userData.procedural) lv = ['iki', '#8d969e', '#b5bcc2', '#6f767c']; else { restore(); root.userData.lvU = null; return; }
  }
  const u = root.userData.lvU || (root.userData.lvU = { lvC1: { value: new THREE.Color() }, lvC2: { value: new THREE.Color() }, lvC3: { value: new THREE.Color() }, lvPat: { value: 0 }, lvScale: { value: 1 }, lvLen: { value: 15 }, lvInv: { value: new THREE.Matrix4() } });
  u.lvC1.value.set(lv[1]); u.lvC2.value.set(lv[2] || lv[1]); u.lvC3.value.set(lv[3] || lv[2] || lv[1]);
  u.lvLen.value = T.len || 15; u.lvPat.value = PAT_ID[lv[0]] ?? 0; u.lvScale.value = 14 / Math.max(6, T.len);
  root.traverse((o) => {
    if (!o.isMesh) return;
    const orig = o.userData.lvOrig || o.material;
    if (Array.isArray(orig)) return;
    if (root.userData.procedural ? !o.userData.skin : (orig.transparent || orig.opacity < 0.95 || o.parent?.name === 'rotor' || o.parent?.name === 'prop')) return;
    o.userData.lvOrig = orig;
    if (!o.userData.lvMat) {
      const m = orig.clone();
      if (!root.userData.procedural) { // dokuyu koru ama rengi aç: desen rengi baskın olsun
        m.color = new THREE.Color(1, 1, 1); if (m.map) m.map = m.map; m.metalness = Math.min(m.metalness ?? 0.3, 0.5);
      }
      hook(m, u, o.userData.golge); o.userData.lvMat = m;
    }
    o.material = o.userData.lvMat;
  });
  root.userData.lvActive = true;
}
