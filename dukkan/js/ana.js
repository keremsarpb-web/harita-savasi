// ortak bölüm: çizim, ışık, kamera, ana oyunla haberleşme. Sahneler: dukkan.js ve kisla.js
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
const $ = (i) => document.getElementById(i), TUR = new URLSearchParams(location.search).get('i') || 'doner', PEN = parent !== window;
export const D = { me: '', ad: 'Deneme', renk: '#0c4a2a', para: 0, m: 50, lvl: 1, taban: 6, kat: 1, son: 0 };// ana oyundan gelen durum
const gonder = (m) => PEN && parent.postMessage({ hsd: 1, ...m }, '*');
const dar = Math.min(innerWidth, innerHeight) < 620 || /Android|iPhone|iPad/.test(navigator.userAgent);
const R = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' }); document.body.prepend(R.domElement); const cv = R.domElement;
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = .92;
const S = new THREE.Scene(), K = new THREE.PerspectiveCamera(62, 1, .05, 400); K.rotation.order = 'YXZ'; S.add(K);
const pm = new THREE.PMREMGenerator(R); S.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
const C = new EffectComposer(R, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: dar ? 2 : 4 })); C.addPass(new RenderPass(S, K));
let ao = null; if (!dar) { ao = new GTAOPass(S, K, 4, 4); ao.output = GTAOPass.OUTPUT.Default; ao.blendIntensity = .8; ao.updateGtaoMaterial({ radius: .32, distanceExponent: 1.4, thickness: 1, scale: 1, samples: 10 }); C.addPass(ao); }
const bl = new UnrealBloomPass(new THREE.Vector2(4, 4), .16, .6, .92); C.addPass(bl); C.addPass(new OutputPass());
let kal = dar ? 1.25 : Math.min(devicePixelRatio, 1.5);
function boy() { const w = innerWidth, h = innerHeight; K.aspect = w / h; K.fov = w < h ? 78 : 64; K.updateProjectionMatrix(); R.setPixelRatio(kal); R.setSize(w, h, false); C.setPixelRatio(kal); C.setSize(w, h); } addEventListener('resize', boy);
let tm = 0; export function mesaj(s, n = 3) { $('mes').textContent = s; $('mes').hidden = false; clearTimeout(tm); tm = setTimeout(() => $('mes').hidden = true, n * 1000); }
let kaz = 0; export function kazan(p, x, y) { kaz += p; $('kaz').textContent = kaz; if (p) { const e = document.createElement('div'); e.className = 'para'; e.textContent = '+' + p; e.style.left = x + 'px'; e.style.top = y + 'px'; document.body.append(e); setTimeout(() => e.remove(), 1400); } }
export const sat = (p, y) => gonder({ sat: { p, y } }), talim = () => gonder({ talim: 1 });
// ses
let AC = null, sus = false; const gur = () => { const b = AC.createBuffer(1, AC.sampleRate * .5, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }; let GB = null;
export function ses(t) { if (sus || !AC || AC.state !== 'running') return; const z = AC.currentTime, g = AC.createGain(); g.connect(AC.destination); const nota = (f, a, s, v = .08, tip = 'sine') => { const o = AC.createOscillator(), q = AC.createGain(); o.type = tip; o.frequency.value = f; q.gain.setValueAtTime(v, z + a); q.gain.exponentialRampToValueAtTime(.0001, z + a + s); o.connect(q).connect(g); o.start(z + a); o.stop(z + a + s); };
  const hs = (a, s, f, v) => { const o = AC.createBufferSource(), q = AC.createGain(), l = AC.createBiquadFilter(); o.buffer = GB ||= gur(); l.type = 'bandpass'; l.frequency.value = f; q.gain.setValueAtTime(v, z + a); q.gain.exponentialRampToValueAtTime(.0001, z + a + s); o.connect(l).connect(q).connect(g); o.start(z + a); o.stop(z + a + s); };
  if (t === 'para') { nota(1320, 0, .25); nota(1760, .09, .5); } else if (t === 'kapi') { nota(880, 0, .7, .04); nota(660, .18, .8, .04); } else if (t === 'kes') { for (let i = 0; i < 5; i++) hs(i * .16, .13, 3200, .09); } else if (t === 'koy') hs(0, .09, 900, .16); else if (t === 'kotu') { nota(196, 0, .3, .07, 'triangle'); nota(147, .2, .4, .07, 'triangle'); } else if (t === 'emir') { nota(520, 0, .09, .07, 'square'); nota(390, .1, .14, .07, 'square'); } else if (t === 'adim') hs(0, .07, 260, .3); }
addEventListener('pointerdown', () => { if (!AC) try { AC = new AudioContext(); } catch { } AC?.resume?.(); }, true);
$('ses').onclick = () => { sus = !sus; $('ses').textContent = sus ? 'Sesi aç' : 'Sesi kapat'; $('ses').setAttribute('aria-pressed', sus); };
$('cik').onclick = () => PEN ? gonder({ kapat: 1 }) : history.back();
// bakış: sürükle; yürüyüş: W A S D ya da oklar
export const B = { y: 0, p: -.12, basla: null }; const TK = {}; let P0 = null, tas = 0; let sahne = null; const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
const nere = (e) => { v2.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(v2, K); for (const h of ray.intersectObjects(sahne?.tik3 || [], true)) { let o = h.object; while (o && !o.userData.is) o = o.parent; if (o) return o.userData.is; } return null; };
cv.addEventListener('pointerdown', (e) => { P0 = [e.clientX, e.clientY]; tas = 0; try { cv.setPointerCapture(e.pointerId); } catch { } });
cv.addEventListener('pointermove', (e) => { if (!P0) { if (e.pointerType === 'mouse') cv.classList.toggle('el', !!nere(e)); return; } const dx = e.clientX - P0[0], dy = e.clientY - P0[1]; tas += Math.hypot(dx, dy); if (tas > 6) { B.y += dx * .0036; B.p = Math.max(-1.2, Math.min(.9, B.p + dy * .0036)); } P0 = [e.clientX, e.clientY]; });
const birak = (e) => { if (P0 && tas <= 6 && e.type === 'pointerup') { const i = nere(e); if (i) sahne.tusla(i); } P0 = null; }; cv.addEventListener('pointerup', birak); cv.addEventListener('pointercancel', birak);
addEventListener('keydown', (e) => { TK[e.code] = 1; if (e.repeat) return; if (e.code === 'Escape') return $('cik').click(); const n = /^(?:Digit|Numpad)([1-9])$/.exec(e.code); if (n) document.querySelectorAll('#tus button')[n[1] - 1]?.click(); else if (e.code === 'Space' || e.code === 'Enter') { if (document.activeElement?.tagName === 'BUTTON') return; e.preventDefault(); document.querySelector('#tus .ver')?.click(); } }); addEventListener('keyup', (e) => { TK[e.code] = 0; }); addEventListener('blur', () => { for (const k in TK) TK[k] = 0; });
function yuru(dt) { if (B.basla) { const b = B.basla; b.t = Math.min(1, b.t + dt / b.s); const u = b.t * b.t * (3 - 2 * b.t); K.position.lerpVectors(b.a, b.b, u); if (b.y1 !== undefined) { b.y0 ??= B.y; B.y = b.y0 + (b.y1 - b.y0) * u; b.p0 ??= B.p; if (b.y1 === 0) B.p = b.p0 + (-.27 - b.p0) * u; } if (b.t >= 1) { B.basla = null; b.f?.(); } return; }
  const f = (TK.KeyW || TK.ArrowUp || 0) - (TK.KeyS || TK.ArrowDown || 0), s = (TK.KeyD || TK.ArrowRight || 0) - (TK.KeyA || TK.ArrowLeft || 0); if (f || s) { const q = 2.3 * dt / Math.hypot(f, s), c = Math.cos(B.y), n = Math.sin(B.y); const x = K.position.x + (-n * f + c * s) * q, z = K.position.z + (-c * f - n * s) * q; sahne.engel(K.position, x, z); } }
// yavaş bilgisayarda çözünürlük ve gölgelendirme kendiliğinden düşer
let fT = 0, fN = 0; function hizAyar(dt) { fT += dt; if (++fN < 60) return; const f = fN / fT; fT = fN = 0; if (f < 27 && !document.hidden) { if (ao?.enabled) ao.enabled = false; else if (kal > .75) { kal = Math.max(.75, kal - .25); boy(); } else if (R.shadowMap.autoUpdate) { R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true; } } }
let ilk = 0; addEventListener('message', (e) => { const m = e.data; if (!PEN || e.source !== parent || !m?.hsd || !m.durum) return; Object.assign(D, m.durum); yaz(); });
function yaz() { $('par').textContent = PEN ? D.para : 'deneme'; const y = D.m < 20 ? 0 : D.m < 40 ? 1 : D.m < 60 ? 2 : D.m < 80 ? 3 : 4; $('mut').textContent = `${['😡', '🙁', '😐', '🙂', '😄'][y]} Şehir ${D.m}/100`; }
export const cubuk = (o) => { $('cub').firstChild.style.width = Math.round(o * 100) + '%'; };
export const O = { S, K, R, dar, $, DUR: D };
const clk = new THREE.Clock(); function kare() { requestAnimationFrame(kare); const ham = clk.getDelta(), dt = Math.min(ham, .05); if (document.hidden) return; yuru(dt); K.rotation.set(B.p, B.y, 0); sahne.tik(dt); C.render(dt); hizAyar(ham); }
(async () => { gonder({ hazir: 1 }); boy(); yaz(); $('yad').textContent = TUR === 'kisla' ? 'Kışla açılıyor' : 'Dükkân açılıyor'; const m = await import(TUR === 'kisla' ? './kisla.js' : './dukkan.js'); if (PEN) for (let i = 0; i < 20 && !D.me; i++) await new Promise((r) => setTimeout(r, 50)); sahne = await m.kur(TUR); $('ad').textContent = sahne.ad; document.title = sahne.ad; boy(); C.render(0); window.HAZIR = 1; $('yuk').hidden = true; $('alt').hidden = false; window.__ = { S, K, B, D, sahne, R, C, get fps() { return fN / fT; } }; kare(); })().catch((e) => { console.error(e); $('ydur').textContent = '3D açılamadı: ' + e.message; });
