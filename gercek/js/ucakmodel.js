// Blender'da hazırlanan uçak modelleri: dosya ilk gerektiğinde iner, açılır ve sahne parçalarına dönüşür (kaynak: gercek/blender)
import * as THREE from 'three';
import { OLCU, SURUM } from '../ucak/liste.js'; import { insignia, skinMat, NATION } from './warplanes.js';
const RENK = [[1, 1, 1], [0.035, 0.038, 0.043], 0, 0, [0.013, 0.013, 0.014], [0.17, 0.16, 0.15], [0.62, 0.62, 0.59]];
const parcaMat = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, metalness: 0.45, roughness: 0.48, side: THREE.DoubleSide });
const cam = (renk, saydam) => new THREE.MeshPhysicalMaterial({ color: renk, metalness: 0.75, roughness: 0.05, transparent: true, opacity: saydam, side: THREE.FrontSide, envMapIntensity: 1.4 });
const CAM = { duz: cam(0x243444, 0.52), altin: cam(0x7a5f26, 0.6), koyu: cam(0x10161d, 0.88) };
// panel çizgileri: yakında görünür, uzaklaştıkça silinir
const cizgiMat = (boy) => { const cz = new THREE.MeshBasicMaterial({ color: 0x0b0d10, transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide });
cz.onBeforeCompile = (s) => { s.uniforms.uSol = { value: Math.max(1, boy / 15) }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vUz;').replace('#include <project_vertex>', '#include <project_vertex>\nvUz = -mvPosition.z / projectionMatrix[1][1];'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vUz; uniform float uSol;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat sol = 1.0 - smoothstep(12.0, 75.0, vUz / uSol); if (sol < 0.01) discard; diffuseColor.a *= sol;'); }; cz.customProgramCacheKey = () => 'panel-cizgi'; return cz; };
const beyaz = new THREE.MeshStandardMaterial({ color: 0xe4e4de, roughness: 0.5, metalness: 0.2 }), yesil = new THREE.MeshStandardMaterial({ color: 0x5a6148, roughness: 0.6, metalness: 0.2 }), sancak = new THREE.MeshBasicMaterial({ color: 0x22ff44 }), iskele = new THREE.MeshBasicMaterial({ color: 0xff2222 });
const ates = () => new THREE.MeshBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
export const varMi = (id) => !!OLCU[id];
// çarpışma kutusu, iniş takımı boyu ve kokpit yeri dosya inmeden de bilinir
export function olcuYaz(T) { const o = OLCU[T.id], [gh, x0, y0, z0, x1, y1, z1, cp] = o; T.gearH = gh; T.cockpit = cp || [0, Math.min(1, y1 * 0.6), -T.len * 0.34]; T.mspan = x1 - x0; T.mheight = y1 - y0 + gh * 0.5; T.boy = [Math.min(T.len * 1.05, x1 - x0) / 2, Math.min((y1 + gh) / 2, T.len * 0.16), (z1 - z0) / 2]; T.alt = -gh; T.ust = y1; if (T.shape?.prop) T.tail = 16; }
// aynı anda en çok 6 dosya iner
let acik = 0; const kuyruk = []; export async function indir(id) { if (acik >= 6) await new Promise((r) => kuyruk.push(r)); acik++; try { return await al(id); } finally { acik--; kuyruk.shift()?.(); } }
async function al(id) {
  const c = await fetch(new URL(`../ucak/${id}.bin?v=${SURUM}`, import.meta.url), { signal: AbortSignal.timeout?.(40000) }); if (!c.ok) throw Error(id + ' modeli inmedi: ' + c.status); let b = await c.arrayBuffer(); const u = new Uint8Array(b, 0, 2);
  if (u[0] === 0x1f && u[1] === 0x8b) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  if (new DataView(b).getUint32(0, true) !== 0x4b414355) throw Error(id + ' modeli bozuk'); return b;
}
export function kur(b, T) {
  const D = new DataView(b), jl = D.getUint32(4, true), nv = D.getUint32(8, true), M = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 16, jl))), o = 16 + jl, I16 = new Int16Array(b, o, nv * 6), I8 = new Int8Array(b, o, nv * 12), U8 = new Uint8Array(b, o, nv * 12), IX = new Uint16Array(b, o + nv * 12);
  const root = new THREE.Group(), gr = new Map([['s', root]]); root.name = 'ucak';
  const grup = (g) => { let q = gr.get(g); if (!q) { q = new THREE.Group(); if (g === 'gear') q.name = 'gear'; else { const p = M.props[+g.slice(1)]; q.name = 'prop'; q.position.set(p[0], p[1], p[2]); q.userData.yon = p[4]; } gr.set(g, q); root.add(q); } return q; };
  const T2 = new Map(); for (const p of M.p) { const m = p[1], k = p[0] + (m === 0 ? 'd' : m === 2 ? 'c' : m === 3 ? 'z' : 'p'); let t = T2.get(k); if (!t) T2.set(k, t = { g: p[0], m, L: [] }); t.L.push(p); }
  const boya = skinMat(); boya.side = THREE.DoubleSide; boya.vertexColors = true;
  for (const t of T2.values()) {
    let n = 0, ni = 0; for (const p of t.L) { n += p[3]; ni += p[5]; } const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Uint8Array(n * 4), X = n < 65536 ? new Uint16Array(ni) : new Uint32Array(ni), G = grup(t.g), k = M.k, q = G.position; let a = 0, x = 0;
    for (const [, m, v0, vn, i0, inn] of t.L) { const r = RENK[m] || RENK[0], bas = a; for (let i = v0; i < v0 + vn; i++, a++) { P[a * 3] = I16[i * 6] * k - q.x; P[a * 3 + 1] = I16[i * 6 + 1] * k - q.y; P[a * 3 + 2] = I16[i * 6 + 2] * k - q.z; N[a * 3] = I8[i * 12 + 6] / 127; N[a * 3 + 1] = I8[i * 12 + 7] / 127; N[a * 3 + 2] = I8[i * 12 + 8] / 127; const s = U8[i * 12 + 9]; C[a * 4] = s * r[0]; C[a * 4 + 1] = s * r[1]; C[a * 4 + 2] = s * r[2]; C[a * 4 + 3] = 255; } for (let i = 0; i < inn; i++) X[x++] = IX[i0 + i] + bas; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(new THREE.BufferAttribute(X, 1)); const cz = t.m === 3; if (!cz) { g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); if (t.m !== 2) g.setAttribute('color', new THREE.BufferAttribute(C, 4, true)); }
    const ms = new THREE.Mesh(g, cz ? cizgiMat(T.len) : t.m === 2 ? CAM[M.cam] || CAM.duz : t.m === 0 ? boya : parcaMat); if (t.m === 0) { ms.userData.skin = true; ms.userData.golge = true; } ms.castShadow = !cz && t.m !== 2; ms.receiveShadow = !cz; if (cz) ms.renderOrder = 1; G.add(ms);
  }
  for (const [x, y, z, r] of M.glow) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 18), ates()); m.position.set(x, y, z); m.name = 'glow'; root.add(m); }
  for (const [x, y, z, r] of T.ab ? M.ab : []) { const m = new THREE.Mesh(new THREE.ConeGeometry(r * 0.9, r * 9, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xff8a3a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z + r * 4.5); m.name = 'ab'; root.add(m); }
  const nat = T.nat || NATION[T.id]; if (nat) { const im = insignia(nat); for (const [tur, x, y, z, b2, ac] of M.ins) for (const sd of [1, -1]) { const g = new THREE.PlaneGeometry(b2, b2); if (tur === 'k') { g.rotateX(-Math.PI / 2); g.rotateZ(sd * ac * Math.PI / 180); } else g.rotateY(sd * Math.PI / 2); const m = new THREE.Mesh(g, im); m.position.set(sd * x, y + (tur === 'k' ? 0.02 : 0), z); m.renderOrder = 2; root.add(m); } }
  for (const [x, y, z] of M.isik) for (const sd of [1, -1]) { const m = new THREE.Mesh(new THREE.SphereGeometry(Math.max(0.05, T.len * 0.0035), 8, 6), sd > 0 ? sancak : iskele); m.position.set(sd * x, y, z); root.add(m); }
  // askılar: çift numara füze, tek numara bomba; ikisi de iki kanada birden dağılır
  const S = []; for (let i = 0; i + 1 < M.pyl.length; i += 4) { const [a, a2, c, c2] = M.pyl.slice(i, i + 4); S.push(a, c || a2, ...(c ? [a2, c2] : [])); }
  S.slice(0, T.pyl || 0).forEach(([x, y, z], i) => { const f = i % 2 === 0, g = new THREE.Group(), kat = f ? 1 : 1.35; g.name = (f ? 'pyl_m_' : 'pyl_b_') + i; const mt = f ? beyaz : yesil, u = Math.min(f ? 2.9 : 2.3, T.len * 0.21), r = f ? 0.075 : 0.17, sekil = f ? [[0, 0], [0.05, 0.5], [0.1, 1], [0.97, 1], [1, 0.75], [1, 0]] : [[0, 0], [0.04, 0.4], [0.15, 0.85], [0.32, 1], [0.6, 1], [0.92, 0.4], [1, 0.36], [1, 0]]; const gv = new THREE.LatheGeometry(sekil.map(([a, b]) => new THREE.Vector2(b * r, a * u - u / 2)), 10); gv.rotateX(Math.PI / 2); g.add(new THREE.Mesh(gv, mt)); for (const [yer, h, l] of f ? [[-0.3, 0.13, 0.16], [0.42, 0.17, 0.26]] : [[0.43, 0.2, 0.3]]) for (let j = 0; j < 4; j++) { const k = new THREE.Mesh(new THREE.BoxGeometry(h, 0.014, l), mt), w = Math.PI / 4 + j * Math.PI / 2; k.position.set(Math.cos(w) * (r + h / 2 - 0.02), Math.sin(w) * (r + h / 2 - 0.02), yer * u); k.rotation.z = w; g.add(k); } g.position.set(x, y - (f ? 0 : 0.09) * kat, z); root.add(g); });
  root.userData.procedural = true; return { root, kutu: M };
}
