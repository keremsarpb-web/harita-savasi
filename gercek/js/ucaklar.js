// Uçaklar: 39'u Gökyüzü NYC'den, kalanı aynı kurucuyla üretilen yeni tipler. Ölçüler gerçeğe yakındır.
import { buildWarplane } from './warplanes.js';
// ---------------- Savaş uçağı sınıfları ----------------
const MIL = {
  f: { kind: 'jet', rates: [1.25, 0.45, 4.8], kA: 3.0, kB: 2.4, resp: 7, qRef: 9000, maxG: 9, mcrit: 0.92, wave: 0.04, vne: 420, hp: 100, maxSink: 5, CD0: 0.021 },
  h: { kind: 'jet', rates: [1.1, 0.4, 4.0], kA: 2.8, kB: 2.2, resp: 6, qRef: 9500, maxG: 8, mcrit: 0.92, wave: 0.04, vne: 420, hp: 140, maxSink: 5, CD0: 0.022 },
  o: { kind: 'jet', rates: [1.0, 0.35, 3.4], kA: 2.6, kB: 2.2, resp: 5.5, qRef: 8000, maxG: 7.5, mcrit: 0.9, wave: 0.05, vne: 380, hp: 100, maxSink: 5, CD0: 0.023 },
  a: { kind: 'jet', rates: [0.9, 0.35, 2.6], kA: 2.5, kB: 2.0, resp: 5, qRef: 6000, maxG: 7, mcrit: 0.75, wave: 0.2, vne: 230, hp: 210, maxSink: 5, CD0: 0.032 },
  b: { kind: 'jet', rates: [0.35, 0.12, 0.6], kA: 1.5, kB: 1.2, resp: 2, qRef: 7500, maxG: 2.5, mcrit: 0.82, wave: 0.3, vne: 280, hp: 320, maxSink: 3.5, CD0: 0.019 },
  bs: { kind: 'jet', rates: [0.45, 0.15, 0.9], kA: 1.7, kB: 1.4, resp: 2.4, qRef: 8000, maxG: 3, mcrit: 0.9, wave: 0.05, vne: 360, hp: 300, maxSink: 3.5, CD0: 0.02 },
  w: { kind: 'prop', rates: [1.0, 0.5, 2.6], kA: 2.4, kB: 2.5, resp: 4.5, qRef: 3200, maxG: 7, mcrit: 0.72, wave: 0.15, vne: 230, hp: 70, maxSink: 4, CD0: 0.024 },
  r: { kind: 'jet', rates: [0.45, 0.18, 1.2], kA: 2.0, kB: 1.6, resp: 3, qRef: 9000, maxG: 3, mcrit: 0.92, wave: 0.012, vne: 330, hp: 120, maxSink: 4, CD0: 0.02 },
};
const WING = { delta: { CLa: 3.2, stall: 30, K: 0.13 }, swept: { CLa: 4.0, stall: 24, K: 0.11 }, straight: { CLa: 5.0, stall: 16, K: 0.06 }, fwd: { CLa: 4.3, stall: 28, K: 0.1 } };
// lv: varsayılan boya [desen, renk1, renk2, renk3]
const W = (id, name, tag, cls, wt, len, span, mass, S, thr, ab, shape, extra = {}) => ({ id, name, tag, cls, wt, len, span, mass, S, thr, ab, shape, ...extra });
const GREY = ['iki', '#8d969e', '#b5bcc2', '#6f767c'], DGREY = ['duz', '#5d646b', '#5d646b', '#5d646b'], BLACK = ['duz', '#1d1f23', '#1d1f23', '#1d1f23'];
const MILITARY = [
  W('f16', 'F-16 Fighting Falcon', 'Çok rollü savaş jeti · top, füze, bomba', 'f', 'swept', 15.0, 9.96, 12000, 27.9, 76, 127, { fus: 'round', spine: 1, ventral: 1, tipMsl: 1, cockpitT: 0.27, canopyL: 0.2, lexL: 0.2, R: 0.95, wx: 1.15, nose: 0.3, wing: [40, 5.2, 1.1, 0.08, -0.05], lex: 1, ht: [6.0, 2.2, 0.9, 40, 0.44], vt: [1, 3.4, 3.0, 1.2, 45, 0, 0], eng: [1, 0.55], intake: 'chin' }, { pyl: 8, lv: GREY }),
  W('f15c', 'F-15C Eagle', 'Hava üstünlüğü avcısı · 104-0 zafer', 'h', 'swept', 19.43, 13.05, 20000, 56.5, 130, 211, { fus: 'twin', hy: 0.85, cockpitT: 0.25, dih: -1, R: 1.25, wx: 1.4, nose: 0.26, wing: [45, 6.8, 1.8, 0.12, 0.1], ht: [8.6, 3.0, 1.2, 45, 0.42], vt: [2, 3.4, 3.0, 1.3, 40, 0, 1.4], eng: [2, 0.6, 0.75], intake: 'side' }, { pyl: 8, lv: GREY }),
  W('f15e', 'F-15E Strike Eagle', 'Ağır taarruz uçağı · çok bomba', 'h', 'swept', 19.43, 13.05, 26000, 56.5, 158, 258, { fus: 'twin', hy: 0.85, cockpitT: 0.25, canopyL: 0.24, dih: -1, blend: 0.15, R: 1.25, wx: 1.45, nose: 0.26, wing: [45, 6.8, 1.8, 0.12, 0.1], ht: [8.6, 3.0, 1.2, 45, 0.42], vt: [2, 3.4, 3.0, 1.3, 40, 0, 1.4], eng: [2, 0.6, 0.75], intake: 'side' }, { pyl: 10, lv: DGREY }),
  W('fa18e', 'F/A-18E Super Hornet', 'Uçak gemisi avcısı', 'f', 'swept', 18.31, 13.62, 21000, 46.5, 124, 196, { fus: 'twin', hy: 0.9, cockpitT: 0.26, lexL: 0.24, lexW: 0.95, R: 1.05, wx: 1.3, nose: 0.3, wing: [28, 5.0, 1.6, 0.1, 0], lex: 1, ht: [8.6, 2.6, 1.1, 40, 0.42], vt: [2, 3.2, 3.0, 1.2, 38, 20, 1.2], eng: [2, 0.55, 0.6], intake: 'side' }, { pyl: 10, lv: GREY }),
  W('f14', 'F-14 Tomcat', 'Değişken kanatlı efsane', 'h', 'swept', 19.1, 19.55, 27000, 52.5, 148, 249, { fus: 'twin', hy: 0.8, nac: [1.55, -0.3, 1.5, 1.55, 0.05, 0.5], cockpitT: 0.22, canopyL: 0.22, ventral: 1, R: 1.3, wx: 1.7, nose: 0.25, wing: [35, 4.6, 1.5, 0.05, 0.2], ht: [10, 3.0, 1.2, 45, 0.42], vt: [2, 3.3, 3.0, 1.3, 40, 5, 1.5], eng: [2, 0.6, 1.4], intake: 'side' }, { pyl: 8, lv: ['iki', '#a8b0b6', '#cfd4d8', '#8c949a'] }),
  W('f22', 'F-22 Raptor', 'Hayalet hava üstünlüğü · süper seyir', 'f', 'swept', 18.92, 13.56, 29000, 78, 232, 312, { sqNoz: 1, fus: 'stealth', cockpitT: 0.25, crank: [0.55, 42], R: 1.2, wx: 1.6, flat: 1, nose: 0.25, wing: [42, 7.5, 1.4, 0.1, 0], ht: [8.8, 3.0, 1.0, 42, 0.44], vt: [2, 3.2, 3.0, 1.4, 42, 28, 1.5], eng: [2, 0.55, 0.7], intake: 'side' }, { pyl: 8, lv: ['iki', '#6b737b', '#585f66', '#7b838a'] }),
  W('f35a', 'F-35A Lightning II', 'Hayalet çok rollü jet', 'f', 'swept', 15.7, 10.7, 22000, 42.7, 125, 191, { fus: 'stealth', hy: 1.05, cockpitT: 0.27, R: 1.15, wx: 1.5, flat: 1, nose: 0.28, wing: [34, 5.6, 1.4, 0.1, 0], ht: [6.6, 2.4, 1.0, 34, 0.42], vt: [2, 2.6, 2.6, 1.2, 35, 22, 1.1], eng: [1, 0.65], intake: 'side' }, { pyl: 6, lv: DGREY }),
  W('f117', 'F-117 Nighthawk', 'İlk hayalet uçak · köşeli gövde', 'o', 'delta', 20.09, 13.2, 18000, 84.8, 96, 0, { fus: 'stealth', facet: 1, hy: 0.7, cockpitT: 0.3, R: 1.3, wx: 1.6, flat: 1, nose: 0.45, wing: [67, 12, 1.0, 0.15, 0], vt: [2, 3.2, 3.0, 1.6, 45, 50, 0.9], eng: [2, 0.4, 0.8], intake: 'none' }, { pyl: 0, bay: 2, guns: false, maxG: 6, lv: BLACK }),
  W('f4', 'F-4 Phantom II', 'Soğuk Savaş efsanesi', 'o', 'swept', 19.2, 11.7, 18800, 49.2, 106, 159, { fus: 'round', spine: 1, dih: 0, dih2: 12, crank: [0.62, 45], hdih: -23, cockpitT: 0.24, canopyL: 0.24, R: 1.1, wx: 1.4, nose: 0.3, wing: [45, 6.0, 1.8, 0.08, -0.1], ht: [5.4, 2.4, 1.0, 43, 0.44], vt: [1, 3.6, 3.6, 1.2, 50, 0, 0], eng: [2, 0.55, 0.6], intake: 'side' }, { pyl: 8, lv: ['kamo', '#4f5b3c', '#7a6b4b', '#2f3a2a'] }),
  W('f5', 'F-5E Tiger II', 'Küçük ve çevik avcı', 'o', 'swept', 14.45, 8.13, 7000, 17.3, 31, 44, { fus: 'round', cockpitT: 0.27, nose: 0.32, R: 0.8, wx: 1.25, nose: 0.3, wing: [32, 3.4, 1.1, 0.1, -0.1], lex: 1, ht: [4.3, 1.6, 0.7, 35, 0.42], vt: [1, 2.6, 2.6, 1.0, 45, 0, 0], eng: [2, 0.38, 0.4], intake: 'side' }, { pyl: 4, lv: ['kamo', '#c9b089', '#a8875c', '#7a6a4c'] }),
  W('f86', 'F-86 Sabre', 'Kore Savaşı jeti', 'o', 'swept', 11.4, 11.3, 6800, 26.8, 26, 0, { fus: 'round', cockpitT: 0.3, dih: 3, R: 0.8, nose: 0.15, intake: 'nose', wing: [35, 3.2, 1.5, 0.0, -0.15], ht: [4.4, 1.5, 0.8, 35, 0.44], vt: [1, 2.4, 2.4, 1.0, 40, 0, 0], eng: [1, 0.5] }, { pyl: 2, mcrit: 0.85, wave: 0.12, vne: 300, lv: ['duz', '#c9ced3', '#c9ced3', '#c9ced3'], metal: 1 }),
  W('a10', 'A-10 Thunderbolt II', 'Tank avcısı · dev 30 mm top · zırhlı', 'a', 'straight', 16.26, 17.53, 16000, 47, 81, 0, { fus: 'round', gun: 1, straight: 1, cockpitT: 0.2, nose: 0.16, dih: 0, crank: [0.3, 5], dih2: 7, R: 0.95, nose: 0.2, wing: [5, 3.6, 2.0, 0.0, -0.4], ht: [5.4, 1.9, 1.6, 0, 0.43], vt: [2, 2.6, 2.1, 1.6, 10, 0, 2.7, 0.33], pods: [[1.5, 1.4, 0.65, 4, 1, 0.12]], intake: 'none' }, { pyl: 10, gunDmg: 22, rof: 65, lv: ['duz', '#5f6b63', '#5f6b63', '#5f6b63'] }),
  W('sr71', 'SR-71 Blackbird', 'Mach 3.2 keşif uçağı · silahsız', 'r', 'delta', 32.74, 16.94, 50000, 170, 220, 302, { fus: 'sr71', cockpitT: 0.2, R: 1.0, wx: 1.3, nose: 0.35, wing: [55, 14, 1.5, 0.18, 0], vt: [2, 3.4, 4.0, 1.8, 40, -15, 4.6, 0.3], pods: [[4.6, 0, 1.25, 17, 1]], spike: 1, intake: 'none', finY: 0.6 }, { pyl: 0, guns: false, noLapse: 1, lv: BLACK }),
  W('kaan', 'TF KAAN', 'Türk milli muharip uçağı · hayalet', 'f', 'swept', 21, 14, 27000, 80, 160, 258, { fus: 'stealth', cockpitT: 0.25, crank: [0.6, 40], R: 1.3, wx: 1.6, flat: 1, nose: 0.25, wing: [40, 7.8, 1.5, 0.1, 0], ht: [9, 3.2, 1.2, 40, 0.44], vt: [2, 3.3, 3.2, 1.4, 40, 25, 1.6], eng: [2, 0.6, 0.8], intake: 'side' }, { pyl: 8, lv: ['iki', '#7e878f', '#9aa3aa', '#656d74'] }),
  W('hurjet', 'Hürjet', 'Türk jet eğitim ve hafif taarruz uçağı', 'f', 'swept', 13, 9.8, 5500, 24, 49, 79, { fus: 'round', cockpitT: 0.27, canopyL: 0.26, R: 0.85, wx: 1.2, nose: 0.3, wing: [30, 3.6, 1.3, 0.08, -0.1], ht: [4.6, 1.8, 0.9, 35, 0.42], vt: [1, 2.6, 2.6, 1.1, 40, 0, 0], eng: [1, 0.5], intake: 'side' }, { pyl: 6, maxG: 8, lv: ['serit', '#f4f4f4', '#d62828', '#1d3557'] }),
  W('mig15', 'MiG-15', 'Kore Savaşı Sovyet avcısı', 'o', 'swept', 10.1, 10.08, 5000, 20.6, 26.5, 0, { fus: 'round', wx: 1.0, hy: 1.1, cockpitT: 0.3, dih: -2, R: 0.75, nose: 0.12, intake: 'nose', wing: [35, 3.0, 1.6, 0.02, -0.05], ht: [3.4, 1.2, 0.7, 40, 0.42, 2.2], vt: [1, 2.4, 2.4, 1.2, 50, 0, 0], eng: [1, 0.5] }, { pyl: 2, mcrit: 0.85, wave: 0.12, vne: 300, lv: ['duz', '#c6ccd0', '#c6ccd0', '#c6ccd0'], metal: 1 }),
  W('mig21', 'MiG-21 Fishbed', 'En çok üretilen süpersonik jet', 'o', 'delta', 14.5, 7.15, 8000, 23, 40, 70, { fus: 'round', spine: 1, cockpitT: 0.25, R: 0.75, nose: 0.15, intake: 'nose', cone: 1, wing: [57, 5.2, 0.5, 0.12, -0.05], ht: [3.8, 1.6, 0.6, 55, 0.42], vt: [1, 2.6, 3.0, 1.0, 60, 0, 0], eng: [1, 0.5] }, { pyl: 4, lv: ['duz', '#aab3b8', '#aab3b8', '#aab3b8'], metal: 1 }),
  W('mig29', 'MiG-29 Fulcrum', 'Çevik Sovyet avcısı', 'f', 'swept', 17.37, 11.4, 15000, 38, 100, 163, { fus: 'twin', hy: 0.72, blend: 0.25, nac: [1.15, -0.5, 1.2, 1.25, 0.08, 0.5], cockpitT: 0.22, lexL: 0.22, R: 1.0, wx: 1.5, nose: 0.3, wing: [42, 5.4, 1.4, 0.1, 0], lex: 1, ht: [7.8, 2.6, 1.0, 45, 0.44], vt: [2, 3.2, 2.8, 1.2, 45, 6, 1.4], eng: [2, 0.55, 0.95], intake: 'side' }, { pyl: 6, lv: ['kamo', '#9aa59c', '#6f7d76', '#c2c9c2'] }),
  W('mig31', 'MiG-31 Foxhound', 'Mach 2.8 önleyici', 'h', 'swept', 22.69, 13.46, 41000, 61.6, 186, 304, { fus: 'twin', hy: 0.95, cockpitT: 0.24, canopyL: 0.22, R: 1.3, wx: 1.6, nose: 0.25, wing: [40, 6.4, 2.0, 0.12, 0.1], ht: [8.8, 3.0, 1.2, 45, 0.43], vt: [2, 3.6, 3.8, 1.4, 50, 8, 1.4], eng: [2, 0.7, 0.8], intake: 'side' }, { pyl: 6, maxG: 5, lv: GREY }),
  W('su25', 'Su-25 Frogfoot', 'Zırhlı yakın hava desteği', 'a', 'swept', 15.53, 14.36, 14600, 33.7, 88, 0, { fus: 'round', straight: 1, cockpitT: 0.18, nose: 0.2, dih: -2.5, R: 0.95, wx: 1.3, nose: 0.25, wing: [20, 3.8, 1.6, 0.05, -0.1], ht: [6, 2.0, 1.0, 25, 0.44], vt: [1, 3.0, 3.0, 1.2, 40, 0, 0], pods: [[1.4, -0.2, 0.7, 5, 1, 0.05]], intake: 'none' }, { pyl: 10, gunDmg: 14, lv: ['kamo', '#c9b089', '#8a7a52', '#5e6a46'] }),
  W('su27', 'Su-27 Flanker', 'Uzun menzilli Rus avcısı', 'h', 'swept', 21.9, 14.7, 23000, 62, 150, 246, { fus: 'twin', hy: 0.72, blend: 0.3, nac: [1.25, -0.55, 1.3, 1.3, 0.05, 0.5], boom: 1, ventral: 1, cockpitT: 0.2, lexL: 0.24, R: 1.15, wx: 1.6, nose: 0.28, wing: [42, 6.2, 1.6, 0.1, 0], lex: 1, ht: [9.9, 3.0, 1.2, 45, 0.44], vt: [2, 3.6, 3.2, 1.3, 45, 0, 1.6], eng: [2, 0.6, 1.0], intake: 'side' }, { pyl: 10, maxG: 9, lv: ['kamo', '#a9c4d8', '#7fa1bd', '#5a7f9f'] }),
  W('su30', 'Su-30 Flanker-C', 'Kanardlı çok rollü Flanker', 'h', 'swept', 21.9, 14.7, 26000, 62, 160, 262, { fus: 'twin', hy: 0.72, blend: 0.3, nac: [1.25, -0.55, 1.3, 1.3, 0.05, 0.5], boom: 1, ventral: 1, cockpitT: 0.2, canopyL: 0.22, lexL: 0.24, R: 1.15, wx: 1.6, nose: 0.28, wing: [42, 6.2, 1.6, 0.1, 0], lex: 1, can: [6.4, 1.6, -0.22], ht: [9.9, 3.0, 1.2, 45, 0.44], vt: [2, 3.6, 3.2, 1.3, 45, 0, 1.6], eng: [2, 0.6, 1.0], intake: 'side' }, { pyl: 12, maxG: 9, lv: ['dijital', '#7f9bb4', '#a8bfd1', '#536f87'] }),
  W('su35', 'Su-35 Flanker-E', 'İtki vektörlü süper manevra', 'h', 'swept', 21.9, 15.3, 25000, 62, 172, 284, { fus: 'twin', hy: 0.72, blend: 0.3, nac: [1.25, -0.55, 1.3, 1.3, 0.05, 0.5], boom: 1, ventral: 1, cockpitT: 0.2, lexL: 0.24, R: 1.15, wx: 1.6, nose: 0.28, wing: [42, 6.2, 1.6, 0.1, 0], lex: 1, ht: [9.9, 3.0, 1.2, 45, 0.44], vt: [2, 3.6, 3.2, 1.3, 45, 0, 1.6], eng: [2, 0.6, 1.0], intake: 'side' }, { pyl: 12, maxG: 9, rates: [1.6, 0.6, 4.6], lv: ['iki', '#8aa0b4', '#b9c7d2', '#5a6f82'] }),
  W('su47', 'Su-47 Berkut', 'İleri ok açılı kanat · deneysel', 'h', 'fwd', 22.6, 16.7, 25000, 61.9, 166, 284, { fus: 'twin', hy: 0.74, blend: 0.25, nac: [1.25, -0.55, 1.3, 1.25, 0.08, 0.5], boom: 1, cockpitT: 0.2, R: 1.15, wx: 1.6, nose: 0.28, wing: [-20, 6.2, 2.0, 0.15, 0], can: [7, 1.8, -0.2], ht: [8, 2.6, 1.0, 40, 0.44], vt: [2, 3.4, 3.0, 1.3, 40, 0, 1.6], eng: [2, 0.6, 1.0], intake: 'side' }, { pyl: 8, rates: [1.4, 0.5, 4.6], lv: ['iki', '#3a3f44', '#2a2e32', '#5a6068'] }),
  W('su57', 'Su-57 Felon', 'Rus hayalet avcısı', 'f', 'swept', 20.1, 14.1, 25000, 78.8, 176, 294, { fus: 'stealth', hy: 0.72, blend: 0.3, nac: [1.55, -0.5, 1.35, 1.1, 0.06, 0.5], cockpitT: 0.22, lexL: 0.22, lexW: 0.9, R: 1.2, wx: 1.7, flat: 1, nose: 0.27, wing: [48, 7.6, 1.6, 0.1, 0], lex: 1, ht: [9.2, 2.8, 1.1, 45, 0.44], vt: [2, 2.8, 2.8, 1.2, 40, 26, 1.6], eng: [2, 0.6, 1.2], intake: 'side' }, { pyl: 8, rates: [1.5, 0.55, 4.8], lv: ['dijital', '#7d8790', '#a3abb2', '#555e66'] }),
  W('j10', 'Chengdu J-10', 'Kanardlı delta Çin avcısı', 'f', 'delta', 16.9, 9.75, 14000, 39, 79, 123, { fus: 'round', ventral: 1, cockpitT: 0.24, R: 1.0, wx: 1.2, nose: 0.3, wing: [55, 7.0, 0.6, 0.15, 0], can: [5.4, 1.6, -0.15], vt: [1, 3.4, 3.6, 1.2, 50, 0, 0], eng: [1, 0.6], intake: 'chin' }, { pyl: 8, lv: GREY }),
  W('j20', 'Chengdu J-20', 'Kanardlı Çin hayalet avcısı', 'h', 'delta', 20.4, 13.5, 28000, 73, 200, 294, { fus: 'stealth', cockpitT: 0.22, nose: 0.24, R: 1.15, wx: 1.5, flat: 1, nose: 0.25, wing: [48, 8.4, 1.0, 0.18, 0], can: [6.6, 2.0, -0.12], vt: [2, 2.8, 2.8, 1.3, 45, 28, 1.3], eng: [2, 0.6, 0.7], intake: 'side' }, { pyl: 6, lv: DGREY }),
  W('jf17', 'JF-17 Thunder', 'Hafif çok rollü avcı', 'f', 'swept', 14.93, 9.45, 9000, 24.4, 49, 84, { fus: 'round', cockpitT: 0.26, R: 0.9, wx: 1.2, nose: 0.3, wing: [40, 4.2, 1.2, 0.1, 0], lex: 1, ht: [5.6, 2.0, 0.9, 40, 0.44], vt: [1, 3.0, 3.0, 1.2, 45, 0, 0], eng: [1, 0.55], intake: 'side' }, { pyl: 7, lv: ['iki', '#86918f', '#a9b2af', '#64706d'] }),
  W('typhoon', 'Eurofighter Typhoon', 'Kanardlı delta Avrupa avcısı', 'f', 'delta', 15.96, 10.95, 16000, 51.2, 120, 180, { fus: 'round', cockpitT: 0.22, crank: [0.35, 53], R: 1.0, wx: 1.2, nose: 0.3, wing: [53, 7.2, 0.8, 0.15, -0.05], can: [5.2, 1.4, -0.25], vt: [1, 3.4, 3.6, 1.2, 50, 0, 0], eng: [2, 0.5, 0.55], intake: 'chin' }, { pyl: 12, lv: GREY }),
  W('rafale', 'Dassault Rafale', 'Fransız çok rollü avcı', 'f', 'delta', 15.27, 10.8, 15000, 45.7, 100, 150, { fus: 'round', probe: 1, cockpitT: 0.24, R: 0.95, wx: 1.3, nose: 0.3, wing: [48, 7.0, 0.8, 0.15, 0], can: [5.6, 1.5, -0.17], vt: [1, 3.2, 3.6, 1.2, 50, 0, 0], eng: [2, 0.48, 0.55], intake: 'side' }, { pyl: 12, lv: DGREY }),
  W('gripen', 'Saab JAS 39 Gripen', 'Hafif kanardlı delta', 'f', 'delta', 15.2, 8.6, 9000, 30, 54, 80, { fus: 'round', cockpitT: 0.25, R: 0.9, wx: 1.2, nose: 0.3, wing: [45, 5.8, 0.8, 0.15, 0], can: [5.0, 1.4, -0.12], vt: [1, 3.0, 3.2, 1.1, 50, 0, 0], eng: [1, 0.5], intake: 'side' }, { pyl: 8, lv: GREY }),
  W('m2000', 'Mirage 2000', 'Kuyruksuz delta kanat', 'f', 'delta', 14.36, 9.13, 10500, 41, 64, 95, { fus: 'round', cockpitT: 0.26, R: 0.95, wx: 1.2, nose: 0.3, wing: [58, 8.2, 0.4, 0.15, -0.05], vt: [1, 3.4, 3.8, 1.1, 55, 0, 0], eng: [1, 0.55], intake: 'side' }, { pyl: 9, lv: ['kamo', '#8ba3b8', '#5e7a91', '#b5c6d3'] }),
  W('b52', 'B-52 Stratofortress', '8 motorlu dev bombardıman · 30 bomba', 'b', 'swept', 48.5, 56.4, 180000, 370, 488, 0, { fus: 'bomber', dih: -2.5, tw: 0.12, cockpitT: 0.1, R: 2.2, wx: 1.05, nose: 0.1, bomber: 1, wing: [36, 11, 4.5, 0.0, 1.6], ht: [16, 5, 2.4, 35, 0.44], vt: [1, 10, 8, 3.5, 30, 0, 0], pods: [[7, -1.6, 1.0, 6], [13.5, -1.4, 1.0, 6]], intake: 'none' }, { pyl: 0, bay: 30, guns: false, lv: ['kamo', '#6e7568', '#56604f', '#8a8f80'] }),
  W('b1b', 'B-1B Lancer', 'Süpersonik bombardıman · 24 bomba', 'bs', 'swept', 44.5, 33, 150000, 181, 260, 548, { fus: 'bomber', blend: 0.9, tw: 0.08, cockpitT: 0.12, R: 2.0, wx: 1.4, nose: 0.18, bomber: 1, wing: [40, 9, 2.5, 0.0, 0.3], ht: [13.6, 4, 2, 40, 0.45], vt: [1, 6.5, 7, 3, 45, 0, 0], pods: [[4.6, -1.2, 1.3, 9, 1]], intake: 'none' }, { pyl: 0, bay: 24, guns: false, lv: DGREY }),
  W('b2', 'B-2 Spirit', 'Uçan kanat hayalet bombardıman', 'b', 'delta', 21, 52.4, 150000, 478, 308, 0, { fus: 'bomber', flyingWing: 1, tw: 0.12, cockpitT: 0.2, R: 2.2, wx: 2.0, hy: 0.55, flat: 1, nose: 0.3, bomber: 1, wing: [33, 19, 2.5, 0.05, 0], intake: 'none', cockpit: true }, { pyl: 0, bay: 16, guns: false, CD0: 0.011, lv: ['duz', '#3d4247', '#3d4247', '#3d4247'] }),
  W('tu160', 'Tu-160 Blackjack', 'Dünyanın en büyük süpersonik uçağı', 'bs', 'swept', 54.1, 45, 240000, 400, 548, 980, { fus: 'bomber', blend: 0.8, tw: 0.08, cockpitT: 0.12, R: 2.4, wx: 1.4, nose: 0.15, bomber: 1, wing: [45, 10, 3, 0.02, 0.3], ht: [13.3, 5, 2.4, 45, 0.45], vt: [1, 8, 8, 3.5, 45, 0, 0], pods: [[5.2, -1.4, 1.4, 12, 1]], intake: 'none' }, { pyl: 0, bay: 24, guns: false, lv: ['duz', '#e8eaec', '#e8eaec', '#e8eaec'] }),
  W('spitfire', 'Supermarine Spitfire', 'Britanya Muharebesi avcısı', 'w', 'straight', 9.12, 11.23, 3000, 22.48, 1096, 0, { fus: 'ww2', ell: 1, dih: 6, cockpitT: 0.42, canopyL: 0.17, R: 0.7, nose: 0.08, prop: 1, blades: 4, wing: [3, 2.5, 0.9, -0.1, -0.35], ht: [3.3, 1.1, 0.5, 10, 0.43], vt: [1, 1.5, 1.4, 0.6, 20, 0, 0, 0.36] }, { pyl: 0, bay: 2, gunDmg: 4, rof: 70, lv: ['kamo', '#5b5a3b', '#6f7a5b', '#8a8a76'] }),
  W('p51', 'P-51 Mustang', 'Uzun menzilli eskort avcısı', 'w', 'straight', 9.83, 11.28, 4200, 21.83, 1111, 0, { fus: 'ww2', scoop: 1, dih: 5, cockpitT: 0.4, canopyL: 0.18, R: 0.75, nose: 0.08, prop: 1, blades: 4, wing: [5, 2.6, 1.2, -0.08, -0.4], ht: [4.1, 1.2, 0.7, 10, 0.44], vt: [1, 1.6, 1.6, 0.7, 25, 0, 0, 0.36] }, { pyl: 0, bay: 2, gunDmg: 4, rof: 70, lv: ['duz', '#c3c8cc', '#c3c8cc', '#c3c8cc'], metal: 1 }),
  W('bf109', 'Messerschmitt Bf 109', 'Alman İkinci Dünya Savaşı avcısı', 'w', 'straight', 8.95, 9.92, 3200, 16.05, 1100, 0, { fus: 'ww2', dih: 6, cockpitT: 0.42, canopyL: 0.18, R: 0.65, nose: 0.08, prop: 1, blades: 3, wing: [5, 2.1, 1.0, -0.12, -0.35], ht: [3.0, 1.0, 0.5, 10, 0.42, 0.5], vt: [1, 1.4, 1.3, 0.7, 15, 0, 0, 0.36] }, { pyl: 0, bay: 2, gunDmg: 4, rof: 70, lv: ['kamo', '#7d8580', '#5c6660', '#3f4743'] }),
];


const LV = { us: GREY, usn: ['iki', '#9aa3aa', '#c3c9cd', '#7b838a'], ru: ['kamo', '#8fa9bb', '#6b8799', '#4d6475'], rug: ['kamo', '#7a8f86', '#5d7066', '#a3b0a8'], cn: ['iki', '#87919a', '#b3bac0', '#6d757c'], cnd: DGREY, tr: ['iki', '#8a939a', '#b1b8bd', '#6c747b'], il: ['kamo', '#c6ad83', '#9c7c55', '#6f7d5a'], orman: ['kamo', '#4f5b3c', '#7a6b4b', '#2f3a2a'], col: ['kamo', '#c9b089', '#a8875c', '#7a6a4c'], gri: DGREY, siyah: BLACK, metal: ['duz', '#c6ccd0', '#c6ccd0', '#c6ccd0'], beyaz: ['duz', '#e3e6e8', '#e3e6e8', '#e3e6e8'], jp: ['kamo', '#3f6d9c', '#2c4f78', '#6f97bb'], lacivert: ['duz', '#22324a', '#22324a', '#22324a'], yesil: ['iki', '#55603f', '#a9b4bb', '#3f4a30'], uav: ['duz', '#b9c0c5', '#b9c0c5', '#b9c0c5'], ucgri: ['kamo', '#6f7980', '#8b959c', '#555e65'] };
const BAZ = Object.fromEntries(MILITARY.map((m) => [m.id, m]));
// Yeni gövde ailelerinin temelleri
BAZ.kargo = W('kargo', '', '', 'b', 'straight', 29.8, 40.4, 60000, 162, 13500, 0, { fus: 'bomber', R: 2.15, wx: 1.05, hy: 1.02, nose: 0.16, cockpit: false, window: 1, bomber: 1, tw: 0.14, tailLen: 0.36, tailR: 0.2, wing: [2, 5.2, 2.6, -0.02, 2.0], ht: [15.5, 3.6, 2, 8, 0.43, 1.2], vt: [1, 7.2, 6.4, 3, 18, 0, 0], pods: [[5.4, -0.5, 0.6, 4.4], [10.6, -0.4, 0.6, 4.4]], podProp: 2.05, intake: 'none' }, { pyl: 0, bay: 0, guns: false, kind: 'prop', vne: 180, mcrit: 0.68 });
BAZ.jetkargo = W('jetkargo', '', '', 'b', 'swept', 53, 51.7, 170000, 353, 720, 0, { fus: 'bomber', R: 3.2, wx: 1.02, hy: 1.02, nose: 0.13, cockpit: false, window: 1, bomber: 1, tw: 0.12, dih: -3, tailLen: 0.34, tailR: 0.18, wing: [27, 11, 3.6, -0.02, 2.7], ht: [19.8, 5.2, 2.4, 30, 0.46, 10], vt: [1, 9.6, 9, 5.4, 38, 0, 0], pods: [[7.6, -1.9, 1.35, 6.2], [14, -1.7, 1.35, 6.2]], intake: 'none' }, { pyl: 0, bay: 0, guns: false });
BAZ.yolcu = W('yolcu', '', '', 'b', 'swept', 39.5, 35.8, 64000, 124, 240, 0, { fus: 'bomber', R: 1.95, wx: 1, hy: 1.02, nose: 0.1, cockpit: false, window: 1, bomber: 1, tw: 0.12, dih: 6, tailLen: 0.32, tailR: 0.18, wing: [27, 7.4, 1.8, 0.0, -1.1], ht: [14.3, 3.9, 1.5, 33, 0.43, 0.6], vt: [1, 6.6, 6, 2.2, 37, 0, 0], pods: [[4.9, -1.5, 1.05, 4.2]], intake: 'none' }, { pyl: 0, bay: 4, guns: false });
BAZ.iha = W('iha', '', '', 'w', 'straight', 11, 20, 4700, 26, 671, 0, { fus: 'round', pusher: 1, prop: 1, straight: 1, ball: 1, R: 0.6, wx: 1.0, hy: 1.1, nose: 0.24, cockpit: false, tailLen: 0.2, tailR: 0.6, tw: 0.13, wing: [4, 1.6, 0.8, 0.02, 0.1], vt: [2, 2.6, 1.5, 0.8, 22, 48, 0.3, 0.33] }, { pyl: 4, bay: 0, guns: false, vne: 135, maxG: 3, iha: 1, lv: LV.uav });
const kat = (a, k, ix) => a.map((v, i) => ix.includes(i) ? v * k : v);
function olcek(sh, k) { const o = { ...sh }; if (o.R) o.R *= k; if (o.wing) o.wing = kat(o.wing, k, [1, 2, 4]); if (o.ht) o.ht = kat(o.ht, k, [0, 1, 2, 5]); if (o.vt) o.vt = kat(o.vt, k, [1, 2, 3, 6]); if (o.eng) o.eng = kat(o.eng, k, [1, 2]); if (o.can) o.can = kat(o.can, k, [0, 1]); if (o.nac) o.nac = kat(o.nac, k, [0, 1, 2, 3]); if (o.pods) o.pods = o.pods.map((p) => kat(p, k, [0, 1, 2, 3])); if (o.booms) o.booms = kat(o.booms, k, [0, 3]); for (const q of ['finY', 'dome', 'podProp']) if (o[q]) o[q] *= k; return o; }
const V = (id, name, tag, baz, nat, [len, span, mass, S, thr, ab = 0], lv, sh = {}, ex = {}) => { const b = BAZ[baz]; const y = { ...b, ...ex, id, name, tag, nat, len, span, mass, S, thr, ab, lv: LV[lv] || lv, shape: { ...olcek(b.shape, len / b.len), ...sh } }; BAZ[id] = y; return y; };
const YENI = [
  V('f16v', 'F-16V Viper Block 70', 'AESA radarlı son F-16 · sırt depoları', 'f16', 'us', [15.03, 9.96, 13500, 27.9, 79, 131], 'gri', { blend: 0.22, spine: 1.4 }, { pyl: 10 }),
  V('f16ozgur', 'F-16 ÖZGÜR', 'Yerli aviyonikle yenilenen Türk F-16', 'f16', 'tr', [15.03, 9.96, 12500, 27.9, 76, 127], 'tr'),
  V('f15ex', 'F-15EX Eagle II', '22 hava-hava füzesi taşıyabilen Eagle', 'f15e', 'us', [19.43, 13.05, 27500, 56.5, 162, 262], 'gri', {}, { pyl: 14 }),
  V('ea18g', 'EA-18G Growler', 'Elektronik harp uçağı', 'fa18e', 'us', [18.3, 13.62, 21500, 46.5, 124, 196], 'usn', { canopyL: 0.24, tipMsl: 1 }, { pyl: 8 }),
  V('fa18c', 'F/A-18C Hornet', 'Uçak gemisi savaş jeti', 'fa18e', 'us', [17.1, 12.3, 16500, 38, 98, 158], 'usn', { tipMsl: 1 }),
  V('f35b', 'F-35B', 'Dikey inebilen hayalet jet', 'f35a', 'us', [15.6, 10.7, 22500, 42.7, 125, 191], 'gri', { spine: 1.5 }),
  V('f35c', 'F-35C', 'Büyük kanatlı uçak gemisi modeli', 'f35a', 'us', [15.7, 13.1, 24000, 62, 125, 191], 'gri', { wing: [34, 6.2, 1.9, 0.1, 0] }),
  V('yf23', 'YF-23 Black Widow II', 'Baklava kanatlı hayalet yarışmacı', 'f22', 'us', [20.6, 13.3, 26000, 88, 210, 300], 'siyah', { wing: [40, 9.6, 0.9, 0.12, 0], crank: null, ht: null, vt: [2, 3.6, 4.2, 1.2, 42, 50, 1.6] }),
  V('f104', 'F-104 Starfighter', 'Füze gibi ince Mach 2 avcısı', 'mig21', 'us', [16.7, 6.6, 9400, 18.2, 48, 79], 'metal', { intake: 'side', cone: 0, nose: 0.36, wing: [18, 3.6, 1.8, 0.08, 0], straight: 1, dih: -10, ht: [3.6, 1.8, 0.8, 15, 0.42, 3], vt: [1, 3, 3.2, 1.6, 35, 0, 0], tipMsl: 1 }),
  V('f105', 'F-105 Thunderchief', 'Vietnam\'ın ağır taarruz jeti', 'f4', 'us', [19.6, 10.65, 16200, 35.8, 71, 118], 'orman', { dih2: 0, hdih: 0, crank: null, eng: [1, 0.7], nose: 0.34 }),
  V('f106', 'F-106 Delta Dart', 'Delta kanatlı önleyici', 'm2000', 'us', [21.6, 11.7, 15700, 64.8, 76, 109], 'us'),
  V('f111', 'F-111 Aardvark', 'Değişken kanatlı alçak uçuş bombacısı', 'f14', 'us', [22.4, 19.2, 37000, 61, 160, 224], 'orman', { nac: null, ventral: 0, vt: [1, 4.6, 5, 2, 50, 0, 0], eng: [2, 0.62, 0.8], canopyL: 0.15 }, { pyl: 8 }),
  V('f100', 'F-100 Super Sabre', 'İlk süpersonik ABD avcısı', 'f86', 'us', [15.2, 11.8, 13000, 37, 45, 71], 'orman', { wing: [45, 4.8, 1.4, 0.06, -0.2] }, { pyl: 4 }),
  V('a4', 'A-4 Skyhawk', 'Küçük ve dayanıklı taarruz jeti', 'f5', 'us', [12.2, 8.4, 8300, 24.1, 41], 'usn', { wing: [36, 4.6, 0.7, 0.1, -0.4], lex: 0, eng: [1, 0.5], spine: 1.5 }, { pyl: 5 }),
  V('a6', 'A-6 Intruder', 'Her havada uçan deniz bombacısı', 'a10', 'us', [16.6, 16.2, 20500, 49, 83], 'usn', { gun: 0, pods: null, straight: 0, crank: null, dih2: 0, wing: [26, 4.2, 1.8, 0.02, 0], vt: [1, 3.8, 3.4, 1.4, 30, 0, 0], ht: [6.2, 2.2, 1, 28, 0.43], eng: [2, 0.45, 0.9], intake: 'side', R: 1.1 }, { gunDmg: 5 }),
  V('a7', 'A-7 Corsair II', 'Kısa burunlu taarruz jeti', 'f100', 'us', [14.06, 11.8, 13200, 34.8, 66], 'orman', { cockpitT: 0.18 }, { pyl: 8 }),
  V('av8b', 'AV-8B Harrier II', 'Dikey kalkan savaş uçağı', 'hurjet', 'us', [14.12, 9.25, 10400, 22.6, 105], 'gri', { R: 1.1, wing: [30, 4, 1.4, 0.08, 0.55], dih: -10, hdih: -15, sqNoz: 0 }, { pyl: 7 }),
  V('f20', 'F-20 Tigershark', 'Tek motorlu hızlı Tiger', 'f5', 'us', [14.2, 8.13, 8000, 18.6, 49, 80], 'us', { eng: [1, 0.48] }),
  V('t38', 'T-38 Talon', 'Süpersonik eğitim uçağı', 'f5', 'us', [14.1, 7.7, 5400, 16, 26, 38], 'beyaz', { canopyL: 0.26, lex: 0 }, { pyl: 0 }),
  V('t7', 'T-7A Red Hawk', 'Yeni nesil eğitim jeti', 'hurjet', 'us', [14.3, 9.3, 5900, 25, 53, 79], 'kirmizi', { vt: [2, 2.4, 2.2, 1, 40, 12, 0.8] }),
  V('f8', 'F-8 Crusader', 'Son topçu avcı', 'f100', 'us', [16.5, 10.9, 13000, 34.8, 48, 80], 'usn', { wing: [42, 4.8, 1.4, 0.06, 0.6] }),
  V('b1h', 'B-21 Raider', 'Yeni uçan kanat hayalet', 'b2', 'us', [16.5, 42, 100000, 330, 240], 'us'),
  V('b17', 'B-17 Flying Fortress', '2. Dünya Savaşı\'nın uçan kalesi', 'kargo', 'us', [22.7, 31.6, 24500, 132, 3600], 'yesil', { R: 1.25, cockpit: true, cockpitT: 0.24, window: 0, tailLen: 0.6, wing: [8, 5.8, 2, -0.12, -0.5], dih: 4, ht: [13, 3, 1.6, 10, 0.42], vt: [1, 4.4, 5.6, 1.8, 40, 0, 0], podProp: 1.7 }, { bay: 12, vne: 140 }),
  V('b29', 'B-29 Superfortress', 'Basınçlı kabinli dev bombacı', 'b17', 'us', [30.2, 43, 54000, 161, 6560], 'metal', { R: 1.45, nose: 0.08, dih: 4 }, { bay: 18, vne: 170 }),
  V('b47', 'B-47 Stratojet', 'İlk ok kanatlı jet bombacı', 'b52', 'us', [32.6, 35.4, 92000, 132, 192], 'metal', {}, { bay: 12 }),
  V('b58', 'B-58 Hustler', 'Mach 2 delta bombacı', 'sr71', 'us', [29.5, 17.3, 70000, 143, 180, 276], 'metal', { fus: 'round', R: 0.95, wx: 1.1, spike: 1, wing: [60, 15, 0.6, 0.16, -0.2], vt: [1, 5, 6, 2, 55, 0, 0], pods: [[3.2, -1.2, 0.7, 7, 1], [6, -0.9, 0.7, 7, 1]], finY: 0 }, { bay: 4, cls: 'bs' }),
  V('u2', 'U-2 Dragon Lady', '21 km yüksekten bakan casus uçak', 'jetkargo', 'us', [19.2, 31.4, 16000, 92.9, 86], 'siyah', { R: 0.85, window: 0, cockpit: true, cockpitT: 0.2, pods: null, wing: [8, 4.6, 1.4, -0.02, 0], dih: 1, ht: [7.6, 2, 1, 12, 0.44], vt: [1, 3.4, 3, 1.4, 25, 0, 0], eng: [1, 0.6], intake: 'side', tw: 0.09 }, { cls: 'r', maxG: 2.5, bay: 0 }),
  // Türkiye
  V('kaanp', 'KAAN Blok 20', 'Gelişmiş hayalet · iç silah istasyonu', 'kaan', 'tr', [21, 14, 28000, 80, 190, 290], 'gri', { crank: [0.55, 42] }, { pyl: 10 }),
  V('hurkus', 'Hürkuş-C', 'Türk hafif taarruz uçağı', 'p51', 'tr', [11.17, 9.96, 4700, 18.6, 1190], 'tr', { scoop: 0, blades: 5, canopyL: 0.28, cockpitT: 0.34, wing: [3, 2.4, 1.2, 0, -0.5] }, { pyl: 7, bay: 0 }),
  V('tb2', 'Bayraktar TB2', 'Dünyaca ünlü SİHA', 'iha', 'tr', [6.5, 12, 700, 10, 78], 'uav', { booms: [1.25, 0.12, 0.5, 0.07], vt: [2, 1.5, 0.8, 0.6, 25, 38, 1.25, 0.4], R: 0.36, pusher: 1 }, { pyl: 4, vne: 62 }),
  V('tb3', 'Bayraktar TB3', 'Katlanır kanatlı gemi SİHA\'sı', 'tb2', 'tr', [8.35, 14, 1450, 14, 127], 'uav', {}, { pyl: 6, vne: 80 }),
  V('akinci', 'Bayraktar AKINCI', 'Çift motorlu ağır SİHA', 'iha', 'tr', [12.2, 20, 5500, 38, 1100], 'uav', { prop: 0, pusher: 0, R: 0.75, wing: [8, 2.4, 1, 0, 0.35], dih: 2, vt: [2, 3, 2, 1, 30, 35, 0.4, 0.32], pods: [[3.1, 0, 0.36, 2.4]], podProp: 1.25, blades: 5, intake: 'none' }, { pyl: 8, vne: 110 }),
  V('kizilelma', 'Bayraktar KIZILELMA', 'İnsansız savaş jeti', 'j20', 'tr', [14.7, 10, 8500, 34, 45, 75], 'ucgri', { cockpit: false, eng: [1, 0.5], R: 0.85, wing: [45, 5.4, 0.8, 0.16, 0], can: [5, 1.3, -0.16] }, { pyl: 6, iha: 1, guns: false }),
  V('anka', 'TUSAŞ ANKA', 'Uzun havada kalan İHA', 'iha', 'tr', [8.6, 17.5, 1700, 14, 127], 'uav', { vt: [2, 1.8, 1.1, 0.7, 25, -8, 0.7, 0.36], booms: [0.7, 0.2, 0.46, 0.06] }, { vne: 65 }),
  V('aksungur', 'TUSAŞ AKSUNGUR', 'Çift gövdeli ağır yük İHA\'sı', 'iha', 'tr', [12.5, 24, 3300, 30, 260], 'uav', { prop: 0, pusher: 0, booms: [2.4, -0.05, 0.47, 0.22], vt: [2, 2.2, 1.6, 0.9, 25, 0, 2.4, 0.36], ht: [4.8, 1.2, 1.1, 0, 0.45, 2], pods: [[2.4, 0.05, 0.3, 1.8]], podProp: 1, wing: [2, 1.8, 0.9, 0, 0.5], intake: 'none' }, { pyl: 6, vne: 75 }),
  V('anka3', 'TUSAŞ ANKA-3', 'Uçan kanat hayalet İHA', 'b2', 'tr', [7.9, 12.5, 6500, 38, 25], 'gri', { cockpit: false }, { iha: 1, bay: 4, cls: 'o', vne: 240 }),
  // Rusya
  V('mig17', 'MiG-17 Fresco', 'Kanadı daha ok açılı MiG-15', 'mig15', 'ru', [11.3, 9.63, 5350, 22.6, 26, 33], 'metal', { wing: [45, 3.6, 1.6, 0.02, -0.05] }),
  V('mig19', 'MiG-19 Farmer', 'Çift motorlu ilk süpersonik MiG', 'mig17', 'ru', [12.5, 9.2, 7560, 25, 51, 64], 'metal', { wing: [55, 4, 1.8, 0.04, 0], eng: [2, 0.4, 0.42] }, { mcrit: 0.92, vne: 400 }),
  V('mig23', 'MiG-23 Flogger', 'Değişken kanatlı avcı', 'f4', 'ru', [16.7, 13.9, 15700, 37, 83, 127], 'orman', { crank: null, dih2: 0, wing: [30, 3.4, 1.2, 0.02, 0.4], vt: [1, 3.8, 4.8, 1.2, 60, 0, 0], eng: [1, 0.65], hdih: 0 }, { pyl: 6 }),
  V('mig25', 'MiG-25 Foxbat', 'Mach 2.8 çelik önleyici', 'mig31', 'ru', [19.75, 14, 36700, 61.4, 147, 220], 'us', {}, { pyl: 4 }),
  V('mig27', 'MiG-27', 'Kara taarruz Flogger\'ı', 'mig23', 'ru', [17.1, 13.97, 18100, 37, 78, 113], 'col', { nose: 0.2, gun: 1 }, { gunDmg: 12 }),
  V('mig35', 'MiG-35', 'Son nesil Fulcrum', 'mig29', 'ru', [17.3, 12, 18500, 42, 106, 176], 'ru', { spine: 1.3 }, { pyl: 9 }),
  V('su7', 'Su-7 Fitter', 'Sovyet taarruz jeti', 'mig21', 'ru', [16.8, 9.3, 13500, 34, 66, 94], 'metal', { wing: [60, 6, 1.4, 0.1, 0] }),
  V('su22', 'Su-22 Fitter', 'Yarı değişken kanatlı', 'su7', 'ru', [19, 13.7, 16400, 38.5, 76, 110], 'orman', { spine: 1.6, wing: [35, 5, 1.8, 0.06, 0] }, { pyl: 8 }),
  V('su24', 'Su-24 Fencer', 'Alçak uçuş bombacısı', 'f111', 'ru', [22.5, 17.6, 38000, 55, 150, 219], 'us'),
  V('su33', 'Su-33 Flanker-D', 'Uçak gemisi Flanker\'ı', 'su30', 'ru', [21.9, 14.7, 29900, 67.8, 150, 251], 'jp', { canopyL: 0.18 }),
  V('su34', 'Su-34 Fullback', 'Yassı burunlu ağır bombacı', 'su30', 'ru', [23.3, 14.7, 39000, 62, 172, 262], 'ru', { wx: 1.9, nose: 0.3, hy: 0.66 }, { pyl: 12, maxG: 7 }),
  V('su37', 'Su-37 Terminator', 'İtki vektörlü gösteri efsanesi', 'su30', 'ru', [22.2, 14.7, 25700, 62, 167, 284], 'col'),
  V('su75', 'Su-75 Checkmate', 'Tek motorlu hayalet', 'yf23', 'ru', [17.5, 11.8, 18000, 60, 110, 176], 'ru', { eng: [1, 0.68], intake: 'chin' }),
  V('su30sm', 'Su-30SM2', 'Su-35 motorlu Flanker', 'su30', 'ru', [21.9, 14.7, 26500, 62, 172, 284], 'rug', {}, { pyl: 12 }),
  V('yak38', 'Yak-38 Forger', 'Sovyet dikey kalkış jeti', 'av8b', 'ru', [16.4, 7.1, 10400, 18.5, 67], 'lacivert'),
  V('yak130', 'Yak-130 Mitten', 'Eğitim ve hafif taarruz', 'hurjet', 'ru', [11.5, 9.8, 7300, 23.5, 49], 'rug', { lex: 1, eng: [2, 0.34, 0.6] }),
  V('yak141', 'Yak-141 Freestyle', 'Süpersonik dikey kalkış', 'mig29', 'ru', [18.3, 10.1, 15800, 31.7, 108, 152], 'us', { eng: [1, 0.75], nac: null }),
  V('tu95', 'Tu-95 Bear', '8 pervaneli stratejik bombacı', 'b52', 'ru', [46.2, 50, 170000, 310, 44000], 'metal', { R: 1.5, wing: [35, 7.6, 3, 0, 0], pods: [[6.4, -0.3, 0.7, 8], [12.6, -0.4, 0.7, 7]], podProp: 2.8, blades: 8 }, { kind: 'prop', vne: 255, bay: 20 }),
  V('tu22m', 'Tu-22M Backfire', 'Süpersonik deniz bombacısı', 'b1b', 'ru', [42.5, 34.3, 112000, 183, 300, 480], 'us', { R: 1.6, pods: null, eng: [2, 0.85, 1.1], intake: 'side', blend: 0.5, bomber: 1 }, { bay: 20 }),
  V('tu16', 'Tu-16 Badger', 'Soğuk Savaş bombacısı', 'b52', 'ru', [34.8, 33, 72000, 165, 186], 'metal', { pods: [[2.6, 0.2, 1.1, 14, 1]] }, { bay: 12 }),
  V('a50', 'A-50 Mainstay', 'Uçan radar', 'jetkargo', 'ru', [49.6, 50.5, 170000, 300, 471], 'beyaz', { dome: 4.6 }),
  V('il76', 'Il-76 Candid', 'Rus ağır nakliye uçağı', 'jetkargo', 'ru', [46.6, 50.5, 150000, 300, 471], 'us'),
  V('an124', 'An-124 Ruslan', 'Dev kargo uçağı', 'jetkargo', 'ru', [69.1, 73.3, 330000, 628, 918], 'beyaz', { ht: [25, 6, 3, 30, 0.42, 1] }),
  V('be200', 'Be-200 Altair', 'Yangın söndüren amfibi jet', 'yolcu', 'ru', [32, 32.8, 37000, 117, 147], 'beyaz', { wing: [23, 5.8, 1.7, 0, 1.6], dih: -1, pods: [[1.9, 1.7, 0.85, 3.6]] }),
  // Çin
  V('j7', 'Chengdu J-7', 'Çin yapımı MiG-21', 'mig21', 'cn', [14.9, 8.3, 7540, 24.9, 44, 65], 'cn'),
  V('j8', 'Shenyang J-8II', 'Uzun burunlu önleyici', 'f4', 'cn', [21.4, 9.3, 15300, 42.2, 86, 131], 'cn', { crank: null, dih2: 0, hdih: 0, wing: [58, 8, 0.8, 0.12, 0], nose: 0.34 }),
  V('j10c', 'Chengdu J-10C', 'AESA radarlı kanardlı avcı', 'j10', 'cn', [16.9, 9.8, 14500, 39, 89, 142], 'cnd', {}, { pyl: 11 }),
  V('j11', 'Shenyang J-11B', 'Çin Flanker\'ı', 'su27', 'cn', [21.9, 14.7, 23900, 62, 150, 264], 'cn'),
  V('j15', 'Shenyang J-15', 'Uçan Köpekbalığı · uçak gemisi avcısı', 'su33', 'cn', [22.3, 15, 27000, 67.8, 178, 264], 'cn'),
  V('j16', 'Shenyang J-16', 'Çok rollü Flanker', 'su30', 'cn', [21.9, 14.7, 27500, 62, 150, 270], 'cnd', { can: null }, { pyl: 12 }),
  V('j35', 'Shenyang J-35', 'Uçak gemisi hayaleti', 'f35c', 'cn', [17.3, 11.5, 25000, 50, 150, 220], 'cnd', { eng: [2, 0.5, 0.6] }),
  V('j36', 'Chengdu J-36', 'Kuyruksuz 6. nesil prototip', 'yf23', 'cn', [22, 19, 45000, 180, 300, 420], 'cnd', { vt: null, wing: [50, 15, 1.2, 0.08, 0], eng: [2, 0.6, 1.2] }, { pyl: 8 }),
  V('jh7', 'Xian JH-7', 'Uçan Leopar taarruz uçağı', 'f4', 'cn', [22.3, 12.7, 25000, 52, 110, 184], 'lacivert', { dih2: 0, crank: null, hdih: -8, wing: [47, 6.6, 1.6, 0.06, 0.7] }),
  V('q5', 'Nanchang Q-5', 'Taarruz jeti', 'mig19', 'cn', [15.4, 9.7, 9500, 28, 51, 64], 'orman', { intake: 'side', nose: 0.3 }),
  V('h6k', 'Xian H-6K', 'Seyir füzesi taşıyan bombacı', 'tu16', 'cn', [34.8, 33, 79000, 165, 240], 'cnd', {}, { bay: 16 }),
  V('y20', 'Xian Y-20', 'Çin stratejik nakliyesi', 'jetkargo', 'cn', [47, 50, 170000, 330, 560], 'us'),
  V('kj2000', 'KJ-2000', 'Çin uçan radarı', 'a50', 'cn', [49.6, 50.5, 165000, 300, 471], 'us'),
  V('wl2', 'Wing Loong II', 'Çin SİHA\'sı', 'iha', 'cn', [11, 20.5, 4200, 25, 370], 'uav', { vt: [2, 2.6, 1.6, 0.9, 25, 38, 0.3, 0.33] }, { pyl: 6 }),
  V('ch5', 'CH-5 Gökkuşağı', 'Uzun kanatlı SİHA', 'iha', 'cn', [11.3, 21, 3300, 25, 224], 'uav', {}, { pyl: 6, vne: 85 }),
  V('gj11', 'GJ-11 Keskin Kılıç', 'Hayalet insansız jet', 'anka3', 'cn', [12.2, 14, 10000, 60, 48], 'cnd'),
  // Avrupa
  V('tornado', 'Panavia Tornado', 'Değişken kanatlı alçak uçuş', 'f14', 'de', [16.7, 13.9, 20000, 26.6, 87, 147], 'gri', { nac: null, vt: [1, 4.4, 4, 1.6, 45, 0, 0], eng: [2, 0.5, 0.55], ventral: 0, R: 1.05 }, { pyl: 7 }),
  V('jaguar', 'SEPECAT Jaguar', 'İngiliz-Fransız taarruz jeti', 'f5', 'uk', [16.8, 8.7, 11000, 24.2, 46, 71], 'orman', { nose: 0.3, wing: [40, 4.2, 1.2, 0.04, 0.5], dih: -3 }, { pyl: 5 }),
  V('mf1', 'Mirage F1', 'Ok kanatlı Mirage', 'f5', 'fr', [15.3, 9.3, 10900, 25, 49, 70], 'm2', { eng: [1, 0.55], lex: 0, wing: [47, 4, 1.2, 0.06, 0.5], dih: -4 }),
  V('m3', 'Mirage III', 'Altı Gün Savaşı\'nın deltası', 'm2000', 'fr', [15, 8.2, 9600, 35, 41, 60], 'metal'),
  V('m4', 'Mirage IV', 'Fransa\'nın nükleer deltası', 'm2000', 'fr', [23.5, 11.9, 31600, 78, 98, 142], 'orman', { eng: [2, 0.6, 0.65] }),
  V('setendard', 'Super Étendard', 'Exocet atan uçak gemisi jeti', 'f8', 'fr', [14.3, 9.6, 9450, 28.4, 49], 'usn'),
  V('alphajet', 'Alpha Jet', 'Eğitim ve gösteri jeti', 'yak130', 'fr', [11.8, 9.1, 5000, 17.5, 26], ['serit', '#1d3f8f', '#f5f5f5', '#c8102e']),
  V('neuron', 'Dassault nEUROn', 'Avrupa hayalet İHA denemesi', 'anka3', 'fr', [9.5, 12.5, 7000, 45, 40], 'gri'),
  V('harrier', 'Hawker Harrier GR.3', 'İlk dikey kalkan savaş jeti', 'av8b', 'uk', [14.3, 7.7, 8000, 18.7, 96], 'orman'),
  V('hawk', 'BAE Hawk', 'Red Arrows\'un jeti', 'hurjet', 'uk', [12.4, 9.9, 5700, 16.7, 29], ['serit', '#c8102e', '#f5f5f5', '#1f3a7a'], { wing: [22, 3, 1.1, 0.06, -0.4] }),
  V('vulcan', 'Avro Vulcan', 'Dev delta bombacı', 'b2', 'uk', [30.5, 33.8, 77000, 330, 320], 'orman', { flyingWing: 0, fus: 'bomber', R: 1.4, wx: 1.1, hy: 1, nose: 0.2, cockpitT: 0.1, wing: [48, 17, 2.4, 0.08, 0], vt: [1, 6.4, 6, 3, 45, 0, 0], eng: [2, 0.7, 2.4], flat: 0 }, { bay: 21 }),
  V('victor', 'Handley Page Victor', 'Hilal kanatlı bombacı', 'b52', 'uk', [35, 36.6, 93000, 223, 306], 'beyaz', { pods: null, wing: [47, 11, 2.6, -0.02, 0], ht: [10, 3, 1.8, 40, 0.46, 5.4], eng: [2, 0.8, 2] }, { bay: 21 }),
  V('lightning', 'EE Lightning', 'Üst üste motorlu önleyici', 'mig21', 'uk', [16.8, 10.6, 15600, 44, 100, 145], 'metal', { wing: [60, 6.6, 1.4, 0.1, 0], hy: 1.25 }),
  V('tempest', 'GCAP Tempest', '6. nesil Avrupa-Japon avcısı', 'kaan', 'uk', [22, 15, 30000, 95, 200, 320], 'gri', { wing: [48, 10, 1, 0.12, 0], ht: null, vt: [2, 3, 3, 1.4, 45, 40, 1.8] }, { pyl: 10 }),
  V('m346', 'M-346 Master', 'İleri eğitim jeti', 'yak130', 'it', [11.5, 9.7, 6700, 23.5, 56], 'gri'),
  V('amx', 'AMX International', 'Hafif taarruz jeti', 'a7', 'it', [13.2, 8.9, 10700, 21, 49], 'gri', { intake: 'side' }, { pyl: 5 }),
  V('viggen', 'Saab 37 Viggen', 'Kanardlı İsveç efsanesi', 'gripen', 'se', [16.4, 10.6, 16000, 46, 72, 125], 'orman', { R: 1.1, can: [5.8, 2.6, -0.1], wing: [50, 7.4, 0.8, 0.16, -0.2] }, { pyl: 7 }),
  V('draken', 'Saab 35 Draken', 'Çift delta kanat', 'm2000', 'se', [15.2, 9.4, 11400, 49, 56, 78], 'metal', { crank: [0.4, 55], wing: [78, 11, 0.7, 0.08, 0] }),
  V('gripene', 'JAS 39E Gripen', 'Büyütülmüş yeni Gripen', 'gripen', 'se', [15.2, 8.6, 11000, 31, 64, 98], 'gri', {}, { pyl: 10 }),
  V('l39', 'Aero L-39 Albatros', 'Çek eğitim jeti', 'hawk', 'cz', [12.1, 9.46, 4700, 18.8, 17], 'orman', { wing: [6, 2.6, 1.3, 0.04, -0.4], tipMsl: 0 }),
  // Asya ve Orta Doğu
  V('f2', 'Mitsubishi F-2', 'Japonya\'nın büyütülmüş F-16\'sı', 'f16', 'jp', [15.5, 11.1, 14000, 34.8, 76, 131], 'jp', { wing: [33, 5.8, 1.4, 0.08, -0.05] }, { pyl: 13 }),
  V('x2', 'Mitsubishi X-2', 'Japon hayalet denemesi', 'f22', 'jp', [14.2, 9.1, 9700, 40, 98, 150], ['serit', '#f4f4f4', '#d62828', '#1d3557']),
  V('t4', 'Kawasaki T-4', 'Blue Impulse jeti', 'alphajet', 'jp', [13, 9.94, 5500, 21, 33], ['serit', '#1e5fb4', '#f5f5f5', '#1e5fb4']),
  V('kf21', 'KF-21 Boramae', 'Güney Kore\'nin yeni avcısı', 'f22', 'kr', [16.9, 11.2, 17200, 46.5, 116, 196], 'ucgri', { sqNoz: 0, crank: null, wing: [40, 6.4, 1.3, 0.1, 0] }, { pyl: 10 }),
  V('fa50', 'FA-50 Golden Eagle', 'Hafif savaş jeti', 'f16', 'kr', [13.1, 9.45, 8500, 23.7, 53, 79], 'gri', { intake: 'side', canopyL: 0.26 }, { pyl: 7 }),
  V('tejas', 'HAL Tejas', 'Hint hafif delta avcısı', 'm2000', 'in', [13.2, 8.2, 9800, 38.4, 54, 90], 'gri', { crank: [0.3, 60], wing: [48, 7.4, 0.5, 0.13, 0.2] }),
  V('su30mki', 'Su-30MKI', 'Hint Flanker\'ı · BrahMos taşır', 'su30', 'in', [21.9, 14.7, 26100, 62, 151, 246], 'us', {}, { pyl: 12 }),
  V('kfir', 'IAI Kfir', 'Kanardlı İsrail deltası', 'm3', 'il', [15.6, 8.2, 11600, 34.8, 53, 83], 'il', { can: [3.8, 1.4, -0.12] }),
  V('f15i', 'F-15I Ra\'am', 'İsrail\'in Gök Gürültüsü', 'f15e', 'il', [19.4, 13.05, 27000, 56.5, 158, 258], 'il'),
  V('f16i', 'F-16I Sufa', 'İsrail\'in Fırtına\'sı', 'f16v', 'il', [15.03, 9.96, 13800, 27.9, 79, 129], 'il', { canopyL: 0.25 }),
  V('f35i', 'F-35I Adir', 'İsrail\'in hayaleti', 'f35a', 'il', [15.7, 10.7, 22200, 42.7, 125, 191], 'gri'),
  V('heron', 'IAI Heron TP', 'Çift kirişli büyük İHA', 'aksungur', 'il', [14, 26, 5400, 40, 900], 'uav', { pods: null, podProp: 0, pusher: 1, prop: 1, booms: [1.9, 0.05, 0.47, 0.13], vt: [2, 2.2, 1.6, 0.9, 25, 0, 1.9, 0.36], ht: [3.8, 1.2, 1.1, 0, 0.45, 2] }, { vne: 115 }),
  V('kowsar', 'HESA Kowsar', 'İran yapımı Tiger', 'f5', 'ir', [14.5, 8.1, 7100, 17.3, 31, 44], 'col'),
  V('shahed129', 'Shahed 129', 'İran SİHA\'sı', 'iha', 'ir', [8, 16, 1200, 14, 75], 'uav', {}, { vne: 60 }),
  V('chingkuo', 'AIDC F-CK-1', 'Tayvan\'ın yerli avcısı', 'fa18c', 'tw', [14.2, 9.46, 9100, 24.2, 54, 84], 'us', { vt: [1, 3, 3, 1.2, 45, 0, 0] }),
  V('jf17b3', 'JF-17 Block III', 'AESA radarlı Thunder', 'jf17', 'pk', [14.9, 9.45, 9600, 24.4, 49, 84], 'gri', {}, { pyl: 8 }),
  // İHA, nakliye, uçan radar
  V('mq1', 'MQ-1 Predator', 'İlk silahlı İHA', 'iha', 'us', [8.2, 16.8, 1020, 11.5, 86], 'uav', { vt: [2, 1.4, 0.9, 0.6, 20, 145, 0.3, 0.36] }, { pyl: 2, vne: 60 }),
  V('mq9', 'MQ-9 Reaper', 'Ağır avcı-katil İHA', 'iha', 'us', [11, 20, 4760, 24, 671], 'uav', { ventral: 0 }, { pyl: 6 }),
  V('rq4', 'RQ-4 Global Hawk', 'Okyanus aşan keşif İHA\'sı', 'u2', 'us', [14.5, 39.9, 14600, 50, 34], 'us', { cockpit: false, spine: 2, nose: 0.2, R: 0.8, eng: [1, 0.5], intake: 'none', vt: [2, 2.6, 1.6, 0.9, 25, 42, 0.4], ht: null, wing: [6, 2.6, 0.9, 0.04, -0.3] }, { iha: 1 }),
  V('rq170', 'RQ-170 Sentinel', 'Gizemli uçan kanat casus', 'anka3', 'us', [4.5, 12, 3900, 30, 41], 'gri'),
  V('x47b', 'X-47B', 'Uçak gemisine inen İHA', 'anka3', 'us', [11.6, 18.9, 20000, 88, 79], 'us'),
  V('c130', 'C-130J Super Hercules', 'Dünyanın en ünlü nakliyesi', 'kargo', 'us', [29.8, 40.4, 60000, 162, 13800], 'us', { blades: 6 }),
  V('ac130', 'AC-130J Ghostrider', 'Uçan topçu bataryası', 'c130', 'us', [29.8, 40.4, 65000, 162, 13800], 'gri', {}, { guns: true, gunDmg: 26, rof: 12, bay: 10 }),
  V('a400m', 'A400M Atlas', '8 palli pervaneli nakliye', 'kargo', 'tr', [45.1, 42.4, 110000, 221, 33000], 'us', { R: 2.7, wing: [16, 7.4, 3.2, -0.02, 2.4], podProp: 2.65, blades: 8, ht: [19, 5, 2.4, 25, 0.46, 9.6], vt: [1, 9, 7.6, 5, 32, 0, 0] }, { vne: 220 }),
  V('c17', 'C-17 Globemaster III', 'Tank taşıyan dev', 'jetkargo', 'us', [53, 51.7, 190000, 353, 720], 'us'),
  V('c5', 'C-5M Super Galaxy', 'ABD\'nin en büyük uçağı', 'jetkargo', 'us', [75.3, 67.9, 300000, 576, 920], 'us'),
  V('c390', 'Embraer C-390', 'Brezilya\'nın jet nakliyesi', 'jetkargo', 'br', [35.2, 35, 70000, 180, 278], 'gri', { pods: [[4.9, -1.6, 1.1, 4.4]] }),
  V('e3', 'E-3 Sentry AWACS', 'Dönen radar çanağı', 'yolcu', 'us', [46.6, 44.4, 130000, 283, 380], 'us', { dome: 4.5, pods: [[7, -1.3, 0.8, 4], [13, -1.1, 0.8, 4]], wing: [35, 9, 2.4, 0, -1] }, { bay: 0 }),
  V('e7', 'E-7T Barış Kartalı', 'Türk Hava Kuvvetleri\'nin uçan radarı', 'yolcu', 'tr', [33.6, 35.8, 66000, 125, 240], 'us', { spine: 2.4 }, { bay: 0 }),
  V('p8', 'P-8 Poseidon', 'Denizaltı avcısı', 'yolcu', 'us', [39.5, 37.6, 75000, 125, 240], 'us', {}, { bay: 10 }),
  V('kc46', 'KC-46 Pegasus', 'Havada yakıt ikmal uçağı', 'yolcu', 'us', [50.5, 48.1, 140000, 283, 560], 'us', {}, { bay: 0 }),
  // Pervaneli
  V('a29', 'A-29 Super Tucano', 'Hafif taarruz turboprobu', 'hurkus', 'br', [11.4, 11.1, 4500, 19.4, 1196], 'orman', {}, { pyl: 5 }),
  V('zero', 'A6M Zero', 'Pasifik\'in çevik avcısı', 'p51', 'jp', [9.06, 12, 2400, 22.4, 700], 'beyaz', { scoop: 0, ell: 0, R: 0.72, blades: 3 }),
  V('fw190', 'Fw 190', 'Yıldız motorlu Alman avcısı', 'p51', 'de', [9, 10.5, 4400, 18.3, 1270], 'ucgri', { scoop: 0, R: 0.8, blades: 3 }),
  V('p47', 'P-47 Thunderbolt', '7 tonluk ağır avcı', 'spitfire', 'us', [11, 12.4, 6600, 27.9, 1800], 'metal', { R: 0.98 }),
  V('corsair', 'F4U Corsair', 'Martı kanatlı deniz avcısı', 'p51', 'us', [10.2, 12.5, 5500, 29.2, 1770], 'lacivert', { scoop: 0, R: 0.85, dih: -14, dih2: 10, crank: [0.3, 5] }),
  V('p38', 'P-38 Lightning', 'Çift gövdeli avcı', 'aksungur', 'us', [11.5, 15.9, 7900, 30.4, 2380], 'metal', { cockpit: true, cockpitT: 0.24, ball: 0, R: 0.55, booms: [2.5, -0.1, 0.46, 0.42], pods: [[2.5, 0, 0.48, 3]], podProp: 1.75, blades: 3, vt: [2, 2, 1.7, 1.2, 15, 0, 2.5, 0.34], ht: [5, 1.4, 1.4, 0, 0.42, 0.6] }, { pyl: 0, bay: 2, guns: true, gunDmg: 5, rof: 80, vne: 220, maxG: 6, iha: 0 }),
  V('hurricane', 'Hawker Hurricane', 'Britanya Savaşı\'nın iş atı', 'p51', 'uk', [9.84, 12.2, 3480, 23.9, 883], 'orman', { R: 0.75, blades: 3 }),
  V('yak3', 'Yak-3', 'Hafif Sovyet avcısı', 'bf109', 'ru', [8.5, 9.2, 2690, 14.9, 970], 'ucgri', { scoop: 1 }),
  V('la7', 'Lavoçkin La-7', 'Kozhedub\'un uçağı', 'fw190', 'ru', [8.6, 9.8, 3265, 17.6, 1380], 'ucgri'),
  V('me262', 'Me 262', 'İlk savaş jeti', 'su25', 'de', [10.6, 12.6, 6400, 21.7, 17.6], 'ucgri', { pods: [[2.3, -0.35, 0.42, 3.8, 1]], wing: [18, 2.8, 1.1, 0, -0.3], dih: 5 }, { cls: 'o', pyl: 0, bay: 2, gunDmg: 10, mcrit: 0.8, vne: 270 }),
  V('meteor', 'Gloster Meteor', 'İlk İngiliz jeti', 'me262', 'uk', [13.6, 11.3, 7120, 32.5, 32], 'metal', { dih: 4, wing: [6, 3.6, 1.6, 0, -0.1], pods: [[2.4, 0, 0.62, 4.6, 1]] }),
  V('vampire', 'DH Vampire', 'Çift kuyruk kirişli jet', 'heron', 'uk', [9.4, 11.6, 5600, 24, 15], 'metal', { pusher: 0, prop: 0, ball: 0, cockpit: true, cockpitT: 0.24, R: 0.72, eng: [1, 0.35], booms: [1.5, 0, 0.46, 0.2], vt: [2, 1.4, 1.4, 1, 20, 0, 1.5, 0.34], ht: [3, 1.1, 1.1, 0, 0.42, 0.8], intake: 'side' }, { cls: 'o', kind: 'jet', pyl: 2, guns: true, iha: 0, mcrit: 0.78, vne: 250, maxG: 7 }),
];
LV.m2 = 0;
const DEN = { m2: ['kamo', '#8ba3b8', '#5e7a91', '#b5c6d3'], kirmizi: ['serit', '#d62828', '#f5f5f5', '#1d3557'] };
for (const y of YENI) if (typeof y.lv === 'string') y.lv = DEN[y.lv] || GREY;
const ALAN = { p38: 1, vampire: 1, me262: 1 };

export function ucakListesi() {
  const T = {};
  for (const m of [...MILITARY, ...YENI]) {
    const c = MIL[m.cls], w = WING[m.wt];
    const t = { id: m.id, name: m.name, tag: m.tag, cat: 'savas', mil: true, shape: m.shape, url: m.url || null, rotY: m.rotY, len: m.len, span: m.span, mass: m.mass, S: m.S,
      ...c, CL0: m.wt === 'straight' ? 0.15 : 0.05, CLa: w.CLa, stall: m.cls === 'w' ? 17 : w.stall, K: w.K, flapCL: m.cls === 'b' || m.cls === 'bs' ? 0.7 : (m.cls === 'w' ? 0.5 : 0.25),
      gearCD: 0.015, CY: 0.6, structG: (m.maxG || c.maxG) * 1.45, tail: 12, guns: true, gunDmg: 7, rof: 100, ammo: 511, credit: m.credit || 'Oyun içinde üretilen model' };
    Object.assign(t, m);
    if (t.kind === 'jet') { t.thrust = m.thr * 1000; if (m.ab) t.ab = m.ab * 1000; else delete t.ab; }
    else { t.power = m.thr * 1000 * 0.8; t.static = m.thr * 1000 * 0.8 / 75; }
    t.structG = (t.maxG || c.maxG) * 1.45;
    if (m.cls === 'b' || m.cls === 'bs') { t.CLa = 4.8; t.flapCL = 0.9; t.tail = m.id === 'b2' ? 15 : 10; t.K = 0.05; }
    if (t.rof < 100) t.ammo = 1200;
    if (t.cls === 'a') t.ammo = 1150;
    t.vr = 1.15 * Math.sqrt(2 * t.mass * 9.81 / (1.225 * t.S * (t.CL0 + t.CLa * t.stall * Math.PI / 180 + t.flapCL * 0.5)));

    if (m.vne) t.vne = m.vne; if (m.mcrit) t.mcrit = m.mcrit;
    if (t.kind === 'prop' && t.mass > 9000) { t.static = Math.min(t.power / 45, t.mass * 9.81 * 0.4); }
    t.tur = 'ucak'; t.nat = m.nat; t.yap = () => buildWarplane(t.shape, t);
    t.sinif = m.iha ? 'İHA' : m.cls === 'b' || m.cls === 'bs' ? (m.bay ? 'Bombardıman' : 'Nakliye ve radar') : m.cls === 'r' ? 'Keşif' : m.cls === 'w' ? 'Pervaneli' : m.cls === 'a' ? 'Taarruz' : (m.shape.flat || m.shape.fus === 'stealth') ? 'Hayalet' : 'Avcı';
    T[m.id] = t;
  }
  return T;
}
