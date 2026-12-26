// Modelleri çizime hazırlar: duran parçaları tek parçaya indirir, boyar, kopyalar
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ARAC, FUZE } from './araclar.js'; import { applyLivery } from './livery.js'; import { fuzeModel } from './fuze.js';
const OYNAR = /^(rotor|krotor|prop|gear|kule|namlu|radar|glow|ab|pyl_.*)$/;
export function sade(root) {
  root.updateMatrixWorld(true); const ri = root.matrixWorld.clone().invert(), kap = [root]; root.traverse((o) => { if (o !== root && OYNAR.test(o.name) && !o.isMesh) kap.push(o); });
  const ana = (o) => { let p = o.parent; while (p && p !== root && !(OYNAR.test(p.name) && !p.isMesh)) p = p.parent; return p || root; };
  const is = []; root.traverse((o) => { if (o.isMesh) is.push([o, ana(o)]); }); const gr = kap.slice(1).map((o) => [o, ana(o)]); const at = [];
  const top = new Map(); for (const [o, k] of is) { if (OYNAR.test(o.name) || Array.isArray(o.material) || o.material.map || o.material.transparent) { at.push([o, k]); continue; } const a = k.uuid + o.material.uuid + (o.userData.skin ? 1 : 0); let t = top.get(a); if (!t) top.set(a, t = { k, m: o.material, s: o.userData.skin, L: [] }); t.L.push(o); }
  const yeni = []; for (const t of top.values()) { const ki = t.k.matrixWorld.clone().invert(), G = t.L.map((o) => { let g = o.geometry; if (g.index) g = g.toNonIndexed(); if (!g.attributes.normal) g.computeVertexNormals(); const q = new THREE.BufferGeometry(); q.setAttribute('position', g.attributes.position.clone()); q.setAttribute('normal', g.attributes.normal.clone()); const l = new THREE.BufferGeometry(); l.setAttribute('position', g.attributes.position.clone()); l.applyMatrix4(ri.clone().multiply(o.matrixWorld)); q.applyMatrix4(ki.clone().multiply(o.matrixWorld)); q.setAttribute('aLv', l.attributes.position); return q; }); const m = new THREE.Mesh(G.length > 1 ? mergeGeometries(G) : G[0], t.m); m.castShadow = m.receiveShadow = true; if (t.s) m.userData.skin = true; yeni.push([t.k, m]); }
  for (const [o, k] of [...at, ...gr]) k.attach(o); const kal = new Set([...at, ...gr].map((q) => q[0])); for (const k of kap) for (const c of [...k.children]) if (!kal.has(c)) k.remove(c); for (const [k, m] of yeni) k.add(m); return root;
}
const depo = new Map();
export function modelAl(id) { let o = depo.get(id); if (!o) { const T = ARAC[id]; if (T) { o = T.yap(); o.userData.procedural = true; sade(o); applyLivery(o, T.lv, T); const b = new THREE.Box3().setFromObject(o), s = b.getSize(new THREE.Vector3()); T.boy = [Math.min(T.len * 1.05, s.x) / 2, s.y / 2, s.z / 2]; if (T.tur === 'ucak') T.boy[1] = Math.min(T.boy[1], T.len * 0.16); T.alt = b.min.y; T.ust = b.max.y; } else { o = sade(fuzeModel(id)); } depo.set(id, o); } const c = o.clone(); c.userData = { procedural: true }; return c; }
export function ayir(o) { o.traverse((c) => { if (c.isMesh && (c.name === 'glow' || c.name === 'ab')) c.material = c.material.clone(); }); return o; }
export function oynat(P, th, gear, dt) { for (const c of P) { if (c.name === 'prop') c.rotation.z += dt * (12 + th * 60); else if (c.name === 'rotor') c.rotation.y += dt * 28 * (c.userData.yon || 1); else if (c.name === 'krotor') c.rotation.y += dt * 45; else if (c.name === 'radar') c.rotation.y += dt * 1.6; else if (c.name === 'glow') c.material.opacity = 0.12 + th * 0.55 + (th > 0.96 ? 0.35 : 0); else if (c.name === 'ab') { c.material.opacity = th > 0.96 ? 0.7 + Math.random() * 0.3 : th > 0.75 ? 0.08 : 0; c.scale.z = 0.7 + Math.random() * 0.5; } else if (c.name === 'gear') c.visible = !!gear; } }
export const parcalar = (o) => { const L = []; o.traverse((c) => { if (OYNAR.test(c.name)) L.push(c); }); return L; };
export { ARAC, FUZE };
