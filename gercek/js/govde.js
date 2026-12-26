// Ortak geometri araçları: bütün araçların gövdesi bunlarla üretilir. Burun -Z, sağ +X, yukarı +Y, ölçüler metre.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Aynı malzemeli parçaları tek çizime indirir
export function birlestir(list) {
  const duz = list.some((g) => !g.index), L = list.map((g) => { let h = duz && g.index ? g.toNonIndexed() : g; const o = new THREE.BufferGeometry(); o.setAttribute('position', h.attributes.position); if (!h.attributes.normal) h.computeVertexNormals(); o.setAttribute('normal', h.attributes.normal); if (h.index) o.setIndex(h.index); return o; });
  return L.length === 1 ? L[0] : mergeGeometries(L, false);
}
export const M = {
  koyu: new THREE.MeshStandardMaterial({ color: 0x2b2e31, metalness: 0.55, roughness: 0.5, side: THREE.DoubleSide }),
  siyah: new THREE.MeshStandardMaterial({ color: 0x141516, roughness: 0.92 }),
  cam: new THREE.MeshStandardMaterial({ color: 0x1b2833, metalness: 0.85, roughness: 0.08, side: THREE.DoubleSide }),
  beyaz: new THREE.MeshStandardMaterial({ color: 0xe6e6e0, metalness: 0.15, roughness: 0.5 }),
  guverte: new THREE.MeshStandardMaterial({ color: 0x3c4146, metalness: 0.1, roughness: 0.92 }),
  kirmizi: new THREE.MeshStandardMaterial({ color: 0x6d1f1c, metalness: 0.1, roughness: 0.8 }),
};
export const boya = () => new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.18, roughness: 0.66, side: THREE.DoubleSide });

// Parça toplayıcı: k.kutu('boya', ...) biçiminde ekle, sonunda k.bitir()
export class Kurucu {
  constructor() { this.p = {}; }
  ekle(m, g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz); g.translate(x, y, z); (this.p[m] ||= []).push(g); return g; }
  kutu(m, w, h, d, x, y, z, rx, ry, rz) { return this.ekle(m, new THREE.BoxGeometry(w, h, d), x, y, z, rx, ry, rz); }
  // eksen: 'x','y','z'
  sil(m, r0, r1, l, e, x, y, z, n = 16) { const g = new THREE.CylinderGeometry(r0, r1, l, n); if (e === 'z') g.rotateX(-Math.PI / 2); else if (e === 'x') g.rotateZ(Math.PI / 2); return this.ekle(m, g, x, y, z); }
  kure(m, r, x, y, z, n = 14) { return this.ekle(m, new THREE.SphereGeometry(r, n, Math.max(6, n * 0.7 | 0)), x, y, z); }
  // Köşeleri eğimli prizma: alt [genişlik, boy], üst [genişlik, boy], üst kayması
  prizma(m, aw, ad, uw, ud, h, x, y, z, kay = 0) {
    const A = [[-aw / 2, 0, -ad / 2], [aw / 2, 0, -ad / 2], [aw / 2, 0, ad / 2], [-aw / 2, 0, ad / 2]], U = [[-uw / 2, h, -ud / 2 + kay], [uw / 2, h, -ud / 2 + kay], [uw / 2, h, ud / 2 + kay], [-uw / 2, h, ud / 2 + kay]], v = [];
    const q = (a, b, c, d) => v.push(...a, ...b, ...c, ...a, ...c, ...d);
    q(U[3], U[2], U[1], U[0]); q(A[0], A[1], A[2], A[3]); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; q(A[j], A[i], U[i], U[j]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return this.ekle(m, g, x, y, z);
  }
  // Yandan görünüşü [z,y] noktaları olan, w genişliğinde levha gövde
  profil(m, pts, w, x = 0, y = 0, z = 0) {
    const s = new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b))), g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }); g.translate(0, 0, -w / 2); g.rotateY(-Math.PI / 2);
    return this.ekle(m, g, x, y, z);
  }
  // Üstten görünüşü [x,z] noktaları olan, h yüksekliğinde levha
  plan(m, pts, h, x = 0, y = 0, z = 0) { const s = new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, -b))), g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return this.ekle(m, g, x, y, z); }
  grup(ad) { const g = new THREE.Group(); if (ad) g.name = ad; for (const m in this.p) { const mat = m === 'boya' ? boya() : M[m], me = new THREE.Mesh(birlestir(this.p[m]), mat); me.castShadow = me.receiveShadow = true; if (m === 'boya') me.userData.skin = true; g.add(me); } return g; }
}
// Kesit halkalarından gövde
export function halka(w, ht, hb, yc, z, n, N = 24, x0 = 0) { const r = []; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); r.push(Math.sign(c) * Math.abs(c) ** (2 / n) * w / 2 + x0, Math.sign(s) * Math.abs(s) ** (2 / n) * (s >= 0 ? ht : hb) + yc, z); } return r; }
export function orgu(rings, N = 24, k0 = true, k1 = true) {
  const pos = rings.flat(), idx = [], K = rings.length;
  for (let k = 0; k < K - 1; k++) for (let i = 0; i < N; i++) { const a = k * N + i, b = k * N + (i + 1) % N; idx.push(a, b, a + N, b, b + N, a + N); }
  const kap = (o, ters) => { const c = pos.length / 3; let x = 0, y = 0, z = 0; for (let i = 0; i < N; i++) { x += pos[(o + i) * 3]; y += pos[(o + i) * 3 + 1]; z += pos[(o + i) * 3 + 2]; } pos.push(x / N, y / N, z / N); for (let i = 0; i < N; i++) ters ? idx.push(c, o + (i + 1) % N, o + i) : idx.push(c, o + i, o + (i + 1) % N); };
  if (k0) kap(0, 1); if (k1) kap((K - 1) * N, 0);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
