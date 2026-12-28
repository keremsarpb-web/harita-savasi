// 3D insanlar: Microsoft Rocketbox modelleri (MIT, bkz. insan/LISANS.txt)
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
export const SIVIL = ['genc', 'pembe', 'mavi', 'yelek', 'amca', 'ceket', 'kot'], KADIN = ['pembe', 'yelek', 'ceket', 'asci'];
const L = new GLTFLoader(), url = (n) => new URL(`../insan/${n}.glb`, import.meta.url).href, M = {}; let H = null;
const yukle = (n) => L.loadAsync(url(n));
export function hareket() { return H ||= yukle('hareket').then((g) => { const K = {}; for (const c of g.animations) { c.tracks = c.tracks.filter((t) => !/Eye|Jaw|[Ll]ip|Mouth|Masse|Canin|Cheek|brow|Nose|Tongue/.test(t.name)).filter((t) => t.name.endsWith('.quaternion') || /Pelvis\.position$/.test(t.name)); K[c.name] = c; } return K; }); }
export function model(n) { return M[n] ||= yukle(n).then((g) => { g.scene.traverse((o) => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; const m = o.material; if (m.map) m.map.anisotropy = 4; m.envMapIntensity = .55; m.metalness = 0; if (/opacity/.test(m.name)) { m.transparent = false; m.alphaTest = .4; m.side = THREE.DoubleSide; } }); return g.scene; }); }
export class Insan {
  static async yap(n) { const [s, K] = await Promise.all([model(n), hareket()]); return new Insan(n, s, K); }
  constructor(n, s, K) {
    this.ad = n; this.o = new THREE.Group(); const b = clone(s); this.o.add(b); this.mx = new THREE.AnimationMixer(b); this.A = {}; const c = KADIN.includes(n) ? 'f_' : 'm_';
    for (const k of ['yuru', 'dur', 'calis', 'al']) { const a = this.mx.clipAction(K[c + k]); if (k === 'dur' || k === 'calis') a.setLoop(THREE.LoopPingPong, Infinity); if (k === 'al') { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; } this.A[k] = a; }
    this.b = b; this.o.scale.setScalar(.96 + Math.random() * .07); this.yol = []; this.hiz = 1.05 + Math.random() * .25; this.s = ''; this.oyna('dur', 0); this.A.dur.time = Math.random() * 8;
    b.traverse((x) => { if (/Head$/.test(x.name)) this.bas = x; });
  }
  oyna(k, f = .3) { if (this.s === k) return; const e = this.A[this.s], a = this.A[k]; a.reset().setEffectiveWeight(1).play(); if (k === 'yuru') a.timeScale = this.hiz / (this.o.scale.x * 1.1); if (e) { a.crossFadeFrom(e, f, false); } this.s = k; }
  git(p, son) { this.yol = p.map((q) => new THREE.Vector3(q[0], q[2] || 0, q[1])); this.son = son; this.don = undefined; }
  // yürüt ve canlandır
  tik(dt) {
    const P = this.o.position; if (this.yol.length) {
      this.oyna('yuru'); const h = this.yol[0], dx = h.x - P.x, dz = h.z - P.z, d = Math.hypot(dx, dz), s = this.hiz * dt; this.bak(Math.atan2(dx, dz), dt, 7);
      if (d <= s || d < .03) { P.set(h.x, h.y, h.z); this.yol.shift(); if (!this.yol.length) { this.oyna('dur'); const f = this.son; this.son = null; f?.(); } } else { P.x += dx / d * s; P.z += dz / d * s; P.y += (h.y - P.y) * Math.min(1, dt * 5); }
    } else if (this.don !== undefined) this.bak(this.don, dt, 5);
    this.mx.update(dt);
  }
  bak(a, dt, k) { let d = a - this.o.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); this.o.rotation.y += d * Math.min(1, dt * k); }
  sil() { this.mx.stopAllAction(); this.o.removeFromParent(); this.b.traverse((x) => x.skeleton?.dispose?.()); }
}
