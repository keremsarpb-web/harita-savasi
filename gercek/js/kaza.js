// Kaza fiziği: araç parçalara ayrılır, her parça kendi hızı, dönüşü ve ağırlık merkeziyle düşer, seker, sürtünür, batar
import * as THREE from 'three';
import { modelAl, hazirMi, hazir } from './model.js';
const V = () => new THREE.Vector3(), clamp = THREE.MathUtils.clamp, rnd = (a, b) => a + Math.random() * (b - a);
const _r = V(), _v = V(), _t = V(), _n = V(), _a = V(), _b = V(), _w = V(), _q = new THREE.Quaternion(), _qi = new THREE.Quaternion(), _m = new THREE.Matrix4();
const IC = new THREE.MeshStandardMaterial({ color: 0x1d1a17, roughness: 1, side: THREE.BackSide }), KUL = new THREE.MeshStandardMaterial({ color: 0x17130f, roughness: 1 });
const YON = []; for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (Math.abs(x) + Math.abs(y) + Math.abs(z) & 1) YON.push([x, y, z]);// 6 yüz + 8 köşe yönü
const uclar = (P) => { const L = []; for (const [x, y, z] of YON) { let m = -1e9, k = 0; for (let i = 0; i < P.length; i += 3) { const d = P[i] * x + P[i + 1] * y + P[i + 2] * z; if (d > m) { m = d; k = i; } } if (P.length && !L.some((q) => q.x === P[k] && q.y === P[k + 1] && q.z === P[k + 2])) L.push(new THREE.Vector3(P[k], P[k + 1], P[k + 2])); } return L; };
// modeli burun, gövde, kuyruk, kanatlar ve pervaneler olarak böl (her araç için bir kez)
const depo = new Map();
function bol(id, T) {
  let L = depo.get(id); if (L) return L; if (!hazirMi(id)) { hazir(id); return []; } const o = modelAl(id), heli = T.tur === 'heli', kutu = new Map(), yar = Math.max(T.span * 0.13, T.len * 0.06); o.updateMatrixWorld(true); let z0 = 1e9, z1 = -1e9; const is = [];
  o.traverse((c) => { if (!c.isMesh || Array.isArray(c.material) || c.material.transparent || c.name === 'glow' || c.name === 'ab') return; let g = c.geometry; if (g.index) g = g.toNonIndexed(); let ad = ''; for (let p = c; p && p !== o; p = p.parent) if (p.name === 'rotor') ad = 'rotor'; const P = g.attributes.position.clone().applyMatrix4(c.matrixWorld).array, N = g.attributes.normal ? g.attributes.normal.clone().applyNormalMatrix(new THREE.Matrix3().getNormalMatrix(c.matrixWorld)).array : null; let R = null; const ca = g.attributes.color; if (ca) { R = new Uint8Array(ca.count * 3); for (let i = 0; i < ca.count; i++) for (let j = 0; j < 3; j++) R[i * 3 + j] = ca.array[i * ca.itemSize + j]; } is.push([c, P, N, ad, g.attributes.uv?.array, R]); if (!ad) for (let i = 2; i < P.length; i += 3) { if (P[i] < z0) z0 = P[i]; if (P[i] > z1) z1 = P[i]; } });
  const U = Math.max(1, z1 - z0);
  for (const [c, P, N, ad, uv, R] of is) for (let i = 0; i < P.length; i += 9) { const x = (P[i] + P[i + 3] + P[i + 6]) / 3, z = ((P[i + 2] + P[i + 5] + P[i + 8]) / 3 - z0) / U; const b = ad ? (x < 0 ? 'rotor1' : 'rotor2') : heli ? (z > 0.62 ? 'kuyruk' : 'govde') : Math.abs(x) > yar && !(z > 0.72 && Math.abs(x) < T.span * 0.3) ? (x < 0 ? 'kanat1' : 'kanat2') : z < 0.26 ? 'burun' : z > 0.7 ? 'kuyruk' : 'govde'; let k = kutu.get(b); if (!k) kutu.set(b, k = new Map()); let t = k.get(c.material); if (!t) k.set(c.material, t = { p: [], n: [], u: uv ? [] : null, r: R ? [] : null }); for (let j = i; j < i + 9; j++) { t.p.push(P[j]); t.n.push(N ? N[j] : 0); if (t.r) t.r.push(R ? R[j] : 255); } if (t.u && uv) for (let j = i / 3 * 2; j < i / 3 * 2 + 6; j++) t.u.push(uv[j]); }
  L = []; for (const [ad, k] of kutu) { const G = [], hep = [], hepN = []; for (const [m, t] of k) { const g = new THREE.BufferGeometry(), p = new THREE.Float32BufferAttribute(t.p, 3); g.setAttribute('position', p); g.setAttribute('aLv', p); g.setAttribute('normal', new THREE.Float32BufferAttribute(t.n, 3)); if (t.u) g.setAttribute('uv', new THREE.Float32BufferAttribute(t.u.length * 3 === t.p.length * 2 ? t.u : new Array(t.p.length / 3 * 2).fill(0), 2)); if (t.r) g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(t.r), 3, true)); G.push([g, m]); for (const q of t.p) hep.push(q); for (const q of t.n) hepN.push(q); } if (hep.length < 27) continue; const ig = new THREE.BufferGeometry(); ig.setAttribute('position', new THREE.Float32BufferAttribute(hep, 3)); ig.setAttribute('normal', new THREE.Float32BufferAttribute(hepN, 3)); ig.computeBoundingBox(); const s = ig.boundingBox.getSize(V()), c = ig.boundingBox.getCenter(V()); L.push({ ad, G: [...G, [ig, IC]], c, s, uc: uclar(hep), m: Math.max(0.05, s.x * s.y * s.z) * (/kanat|rotor/.test(ad) ? 0.35 : 1) }); }
  depo.set(id, L); return L;
}
export function kazaKur(scene, D, par, S, patla) {
  const L = [];
  const hizi = (b, r, o = _v) => o.crossVectors(b.w, r).add(b.v);
  // gövde: bir ya da birkaç parça, tek katı cisim
  function kur(P, e, poz, q, v, w, o = {}) {
    let M = 0; const c = V(); for (const p of P) { c.addScaledVector(p.c, p.m); M += p.m; } c.divideScalar(M); const g = new THREE.Group(), kb = new THREE.Box3(), uc = [];
    for (const p of P) { for (const [geo, m] of p.G) { const x = new THREE.Mesh(geo, m); x.position.copy(c).negate(); x.castShadow = m !== IC; x.receiveShadow = true; g.add(x); } for (const u of p.uc) { kb.expandByPoint(u); uc.push(u.x, u.y, u.z); } }
    return koy({ g, uc: uclar(uc).map((u) => u.sub(c)), h: kb.getSize(V()).multiplyScalar(0.5), P, T: e.T, w: V().copy(w), q: q.clone(), v: v.clone(), p: c.clone().applyQuaternion(q).add(poz), c, ...o });
  }
  function koy(b) { const h = b.h; h.x = Math.max(h.x, 0.25); h.y = Math.max(h.y, 0.2); h.z = Math.max(h.z, 0.25); b.I = V().set((h.y * h.y + h.z * h.z) / 3, (h.x * h.x + h.z * h.z) / 3, (h.x * h.x + h.y * h.y) / 3); b.r = h.length(); b.t = 0; b.omur ??= 28; b.fx = 0; b.dur = 0; b.son = b.p.clone(); b.zem ??= b.p.y - 60; if (!b.g.parent) scene.add(b.g); b.g.position.copy(b.p); b.g.quaternion.copy(b.q); L.push(b); while (L.length > 64) sil(0); return b; }
  function sil(i) { const b = L[i]; b.bitti = 1; if (!b.e || b.e.yok) scene.remove(b.g); L.splice(i, 1); }
  // parçalara ayır: her parça o noktadaki gerçek hızla yola çıkar
  function dagit(b, dv, n) { if (!b.P || b.P.length < 2) return; const i = L.indexOf(b); if (i >= 0) L.splice(i, 1); scene.remove(b.g); b.bitti = 1; const s = clamp(dv * 0.22, 1.2, 22); let ana = null; for (const p of b.P) { _r.copy(p.c).sub(b.c).applyQuaternion(b.q); const v = hizi(b, _r, V()).multiplyScalar(rnd(0.72, 1)); v.addScaledVector(_t.copy(_r).normalize(), s * rnd(0.3, 1)); if (n) v.addScaledVector(n, s * rnd(0.2, 0.9)); const w = V().randomDirection().multiplyScalar(clamp(dv * 0.12, 0.5, 7)).add(b.w), k = kur([p], b, _a.copy(b.p).sub(_b.copy(b.c).applyQuaternion(b.q)).clone(), b.q, v, w, { ates: /kanat|rotor|burun/.test(p.ad) ? 0.35 : 1, zem: b.zem, sahip: b.sahip }); if (p.ad === 'govde' || !ana) ana = k; } if (b.sahip) b.sahip.enkazi = ana; return ana; }
  // uçak ya da helikopter vuruldu / çarptı
  function ucak(e, vurus) {
    let P = bol(e.id, e.T); if (!P.length) return; const g = D.groundAt(e.pos.x, e.pos.z, e.pos.y), hv = e.pos.y - g.y > 25, v = e.vel.clone(), w = V(); if (e.fm) w.copy(e.fm.w).applyQuaternion(e.q); const ayri = []; let yan = 0;
    if (hv && !vurus) { const K = P.filter((p) => /^kanat|^rotor/.test(p.ad)); if (K.length) { ayri.push(K[Math.random() * K.length | 0]); if (Math.random() < 0.3) { const q = P.find((p) => p.ad === 'kuyruk'); if (q) ayri.push(q); } P = P.filter((p) => !ayri.includes(p)); yan = Math.sign(ayri[0].c.x) || 1; w.addScaledVector(_a.randomDirection(), 0.6); } }
    const b = kur(P, e, e.pos, e.q, v, w, { sahip: e, ates: 1, yan, patladi: vurus ? 1 : 0, heli: e.tur === 'heli' }); e.enkazi = b;
    for (const p of ayri) { _r.copy(p.c).applyQuaternion(e.q); kur([p], e, e.pos, e.q, v.clone().addScaledVector(_r.normalize(), rnd(4, 12)).multiplyScalar(0.94), w.clone().add(_a.randomDirection().multiplyScalar(rnd(2, 5))), { ates: 0.5 }); }
    if (vurus) { const y = Math.max(0, -v.y), dv = Math.max(y, v.length() * 0.3) + (e.yerde ? 14 : 0); if (dv > 9 || e.bina) dagit(b, dv, _n.set(0, 1, 0)); }
  }
  // kara aracı: gövde tek parça savrulur, tankın kulesi fırlayabilir
  function kara(e, siddet = 1) {
    const T = e.T, hafif = clamp(22000 / (T.mass || 30000), 0.25, 2.2), alt = T.alt || 0, ust = T.ust || 2.5, B = T.boy || [T.span / 2, 1.2, T.len / 2]; e.mesh.position.copy(e.pos); e.mesh.quaternion.copy(e.q); e.mesh.updateMatrixWorld(true); e.mesh.traverse((m) => { if (m.isMesh && !m.material.transparent) m.material = KUL; });
    if (T.s?.top && T.sinif !== 'Hava savunma') for (const k of e.kule) if (Math.random() < 0.55) { const kb = new THREE.Box3().setFromObject(k.g); if (kb.isEmpty()) continue; const g = new THREE.Group(); kb.getCenter(g.position); scene.add(g); g.updateMatrixWorld(true); g.attach(k.g); const h = kb.getSize(V()).multiplyScalar(0.5), uc = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) uc.push(V().set(x * h.x, y * h.y, z * h.z)); koy({ g, uc, h, T, p: g.position.clone(), q: new THREE.Quaternion(), v: e.vel.clone().multiplyScalar(0.6).add(_a.set(rnd(-4, 4), rnd(8, 15), rnd(-4, 4))), w: V().randomDirection().multiplyScalar(rnd(1, 4)), ates: 0.7, zem: e.pos.y }); }
    const h = V().set(Math.min(B[0], T.span * 0.55), (ust - alt) * 0.42, Math.min(B[2], T.len * 0.5)), c = V().set(0, alt + h.y, 0), uc = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) uc.push(V().set(x * h.x, y * h.y, z * h.z));
    e.enkazi = koy({ g: e.mesh, e, uc, h, T, c, q: e.q.clone(), p: c.clone().applyQuaternion(e.q).add(e.pos), v: e.vel.clone().add(_a.set(rnd(-1.5, 1.5) * hafif, rnd(1.5, 3.5) * hafif * siddet, rnd(-1.5, 1.5) * hafif)), w: _b.set(rnd(-1, 1), rnd(-0.5, 0.5), rnd(-1, 1)).multiplyScalar(hafif * 0.9 * siddet).clone(), ates: 1, zem: e.pos.y, omur: 60 });
  }
  function itme(b, r, n, zip, sur) { // temas noktasında dik itme ve sürtünme
    const J = (y) => { _t.crossVectors(r, y).applyQuaternion(_qi); _t.set(_t.x / b.I.x, _t.y / b.I.y, _t.z / b.I.z).applyQuaternion(b.q); return 1 + _w.crossVectors(_t, r).dot(y); }, uy = (y, j) => { b.v.addScaledVector(y, j); _t.crossVectors(r, y).applyQuaternion(_qi); _t.set(_t.x / b.I.x, _t.y / b.I.y, _t.z / b.I.z).applyQuaternion(b.q); b.w.addScaledVector(_t, j); };
    hizi(b, r); const vn = _v.dot(n); if (vn >= 0) return [0, 0]; const j = -(1 + (vn < -2 ? zip : 0)) * vn / J(n); uy(n, j); hizi(b, r); _a.copy(_v).addScaledVector(n, -_v.dot(n)); const vt = _a.length(); if (vt > 1e-3) { _a.divideScalar(vt); const y = _b.copy(_a); uy(y, -Math.min(sur * j, vt / J(y))); } return [-vn, vt];
  }
  function su(p, k) { for (let i = 0; i < 14 + 14 * k; i++) par.puff(p.x + rnd(-3, 3) * k, 0.8, p.z + rnd(-3, 3) * k, { vx: rnd(-6, 6) * k, vy: rnd(8, 26) * Math.sqrt(k), vz: rnd(-6, 6) * k, s0: 2 * k, s1: 12 * k, life: rnd(1.2, 2.6), col: [0.86, 0.93, 0.97], a: 0.75, drag: 0.9, rise: -15 }); }
  function adim1(b, dt, g, nx, nz) {
    b.v.y -= 9.81 * dt * (b.suda ? 0.12 : 1); const hz = b.v.length(), ks = b.suda ? 1.6 : (b.P?.length === 1 && /kanat|rotor/.test(b.P[0].ad) ? 0.009 : 0.0016) * hz; b.v.multiplyScalar(Math.exp(-ks * dt)); b.w.multiplyScalar(Math.exp(-(b.suda ? 1.5 : 0.22) * dt));
    if (b.P?.length > 1 && !b.degdi && !b.suda) { _a.set(0, 0, -1).applyQuaternion(b.q); const k = clamp(hz / 120, 0, 1); if (b.yan) b.w.addScaledVector(_a, -b.yan * (b.heli ? 0 : 1.5) * k * dt); if (b.heli) b.w.y += 2.6 * (b.yan || 1) * dt * (Math.abs(b.w.y) < 5 ? 1 : 0); else if (hz > 20) { _b.copy(b.v).divideScalar(hz); b.w.addScaledVector(_t.crossVectors(_a, _b), 0.9 * k * dt); } } // eksik kanat döndürür, burun gidiş yönüne düşer
    const wl = b.w.length(); if (wl > 9) b.w.multiplyScalar(9 / wl); b.p.addScaledVector(b.v, dt); if (wl > 1e-4) { _q.setFromAxisAngle(_a.copy(b.w).normalize(), Math.min(wl, 9) * dt); b.q.premultiply(_q).normalize(); }
    // bina: girdiği yüzden geri teper
    if (hz > 1.5 && !b.suda) { const x = b.p.x, y = b.p.y, z = b.p.z, o = b.son; if (D.hit(x, y, z) && !D.hit(o.x, o.y, o.z)) { const a = D.hit(x, o.y, o.z), c = D.hit(o.x, o.y, z), u = !a && !c; const dv = Math.hypot(a || u ? b.v.x : 0, c || u ? b.v.z : 0); if (a || u) b.v.x *= -0.22; if (c || u) b.v.z *= -0.22; if (u) b.v.y *= -0.2; b.w.addScaledVector(_a.randomDirection(), clamp(dv * 0.08, 0, 4)); b.p.copy(o); b.carp = Math.max(b.carp || 0, dv); } }
    b.son.copy(b.p);
    if (g.water && !g.roof) { if (!b.suda && b.p.y < b.h.y * 0.4) { const v = -b.v.y; b.suda = 1; b.carp = Math.max(b.carp || 0, v * 0.8, hz * 0.3); if (v > 2 || hz > 8) su(b.p, clamp(b.r / 6 * hz / 40, 0.4, 2.4)); b.v.multiplyScalar(0.42); b.w.multiplyScalar(0.5); } }
    _n.set(nx, 1, nz).normalize(); _qi.copy(b.q).invert(); let en = 0, top = 0; const tab = b.zem; if (b.p.y - tab > b.r + 4) return; const N = _n.clone();
    for (const u of b.uc) { _r.copy(u).applyQuaternion(b.q); const yer = tab - (nx * _r.x + nz * _r.z), d = yer - (b.p.y + _r.y); if (d <= 0) continue; if (d > en) en = d; const [vn, vt] = itme(b, _r.clone(), N, 0.18, 0.48); if (vn > (b.darbe || 0)) b.darbe = vn; if (vt > top) top = vt; }
    if (en > 0) { b.p.y += en > 4 ? en : en * 0.5; b.degdi = 1; b.kay = top; b.w.multiplyScalar(Math.exp(-1.6 * dt)); }
  }
  function adim(dt, kam) {
    for (let i = L.length - 1; i >= 0; i--) { const b = L[i]; if (!b || b.bitti) continue; b.t += dt; if (b.t > (b.P?.length > 1 && !b.degdi && !b.suda ? 150 : b.omur) || b.e?.yok || b.suda && b.p.y < -45) { sil(i); continue; } const uz = kam ? kam.distanceTo(b.p) : 0, yk = uz < 7000; b.g.visible = uz < 9000;
      if (!b.uyku) { const g = D.groundAt(b.p.x, b.p.z, b.p.y); let nx = 0, nz = 0; if (!g.bos) b.zem = g.water && !g.roof ? (g.dip ?? -80) : g.y; if (!g.bos && !g.water && !g.roof && b.p.y - b.zem < b.r + 30) { const a = D.groundAt(b.p.x + 3, b.p.z), c = D.groundAt(b.p.x - 3, b.p.z), d = D.groundAt(b.p.x, b.p.z + 3), f = D.groundAt(b.p.x, b.p.z - 3); if (!a.bos && !c.bos) nx = clamp((c.y - a.y) / 6, -1.5, 1.5); if (!d.bos && !f.bos) nz = clamp((f.y - d.y) / 6, -1.5, 1.5); }
        b.darbe = 0; b.kay = 0; const n = clamp(Math.ceil(dt / 0.009), 1, 6); for (let q = 0; q < n; q++) { if (q) b.zem -= (nx * b.v.x + nz * b.v.z) * dt / n; adim1(b, dt / n, g, nx, nz); }
        const vur = Math.max(b.darbe, b.carp || 0), ver = vur + b.kay * 0.08; b.carp = 0; b.enBuyuk = Math.max(b.enBuyuk || 0, vur);
        if (vur > 6 && b.P && !b.suda && !b.patladi && b.P.length > 1) { b.patladi = 1; patla(b.p.clone(), clamp(b.T.len * clamp(vur / 45, 0.35, 1), 8, 48), 40 * clamp(vur / 30, 0.3, 1.2), null); }
        if (vur > 3 && yk && !b.suda) { const k = clamp(vur / 14, 0.3, 2) * clamp(b.r / 5, 0.4, 2.4); for (let j = 0; j < 7 * k; j++) par.puff(b.p.x + rnd(-1, 1) * b.r * 0.6, b.zem + 0.6, b.p.z + rnd(-1, 1) * b.r * 0.6, { vx: b.v.x * 0.3 + rnd(-6, 6), vy: rnd(2, 10) * k, vz: b.v.z * 0.3 + rnd(-6, 6), s0: 1.5 * k, s1: 9 * k, life: rnd(1.2, 3), col: [0.42, 0.35, 0.26], a: 0.6, drag: 1.2, rise: -4 }); }
        if (ver > 11 && b.P?.length > 1) { dagit(b, ver, _n.set(0, 1, 0)); continue; }
        if (b.v.lengthSq() < 0.16 && b.w.lengthSq() < 0.09 && b.degdi && !b.suda) { b.dur += dt; if (b.dur > 0.8) b.uyku = 1; } else b.dur = 0;
        b.g.position.copy(b.p); b.g.quaternion.copy(b.q); if (b.e) { b.g.position.sub(_a.copy(b.c).applyQuaternion(b.q)); b.e.pos.copy(b.g.position); b.e.q.copy(b.q); b.e.vel.copy(b.v); }
      }
      if (!yk) continue; b.fx += dt; if (b.fx < 0.045) continue; b.fx = 0; const s = clamp(b.r * 0.35, 0.7, 5), hz = b.v.length();
      if (b.suda) { if (b.p.y > -8 && Math.random() < 0.4) par.puff(b.p.x + rnd(-2, 2), 0.4, b.p.z + rnd(-2, 2), { vy: 1.5, s0: 1, s1: 5, life: 1.6, col: [0.9, 0.96, 1], a: 0.4, rise: 0 }); continue; }
      const y = (b.ates || 0) * clamp(1.2 - b.t / b.omur, 0, 1); if (Math.random() < y) { par.puff(b.p.x, b.p.y, b.p.z, { vx: b.v.x * 0.15, vy: 2, vz: b.v.z * 0.15, s0: s, s1: s * 5, life: hz > 20 ? 4.5 : 3.2, col: [0.09, 0.08, 0.08], a: 0.62, rise: 2.4 }); if (b.t < b.omur * 0.6) par.puff(b.p.x + rnd(-0.4, 0.4) * s, b.p.y + rnd(0, 0.5) * s, b.p.z + rnd(-0.4, 0.4) * s, { vx: b.v.x * 0.5, vy: 2 + b.v.y * 0.5, vz: b.v.z * 0.5, s0: s * 1.4, s1: s * 0.4, life: 0.45, col: [1, 0.6, 0.25], a: 0.9, fire: true }); }
      if (b.kay > 5) surt(b.p.x, b.zem, b.p.z, b.v, clamp(b.r * 0.3, 0.6, 3), D.groundAt(b.p.x, b.p.z, b.p.y).roof); }
  }
  // sürtünme: kıvılcım ve toz
  function surt(x, y, z, v, s, sert) { for (let i = 0; i < 4; i++) par.puff(x + rnd(-s, s), y + 0.25, z + rnd(-s, s), { vx: v.x * rnd(0.3, 0.8) + rnd(-4, 4), vy: rnd(1, 7), vz: v.z * rnd(0.3, 0.8) + rnd(-4, 4), s0: 0.45, s1: 0.1, life: rnd(0.2, 0.6), col: [1, 0.85, 0.5], a: 1, fire: true, rise: -12, drag: 0.5 }); par.puff(x, y + 0.4, z, { vx: v.x * 0.2, vy: 1.5, vz: v.z * 0.2, s0: s, s1: s * 4, life: 2.2, col: sert ? [0.5, 0.5, 0.5] : [0.5, 0.42, 0.31], a: 0.5, rise: 0.5 }); }
  const kaydir = (f) => { for (const b of L) { f(b.p); f(b.son); f(b.g.position); } };
  const temizle = () => { while (L.length) sil(L.length - 1); };
  return { ucak, kara, adim, kaydir, temizle, surt, su, L };
}
