// Bütün araçların ortak listesi, fiyatlar ve silah yükleri
import { ucakListesi } from './ucaklar.js'; import { heliListesi } from './heli.js'; import { karaListesi } from './kara.js'; import { gemiListesi } from './gemi.js'; import { FUZE } from './fuze.js';
export const ARAC = { ...ucakListesi() };
for (const L of [heliListesi(), karaListesi(), gemiListesi()]) for (const k in L) { if (ARAC[k]) console.error('çift kimlik ' + k); ARAC[k] = L[k]; }
const yuv = (v) => v < 20 ? Math.max(3, Math.round(v)) : v < 100 ? Math.round(v / 5) * 5 : Math.round(v / 10) * 10;
export const BASLANGIC = ['hurkus', 'f5', 't55'];// herkeste bedava
export function fiyatHesap(t) {
  if (BASLANGIC.includes(t.id)) return 0;
  if (t.tur === 'ucak') { if (t.sinif === 'Nakliye ve radar') return yuv(25 + t.mass / 5000); if (t.sinif === 'Bombardıman') return yuv(70 + t.mass / 1400 + (t.shape.flat ? 120 : 0)); if (t.sinif === 'Pervaneli') return yuv(6 + t.mass / 900); if (t.iha) return yuv(10 + t.mass / 350 + (t.shape.flat ? 40 : 0)); return yuv(8 + (t.ab || t.thrust * 0.7) / 5200 + (t.pyl || 0) * 1.6 + (t.sinif === 'Hayalet' ? 75 : 0) - (t.gen < 4 ? 8 : 0)); }
  if (t.tur === 'heli') return yuv(8 + t.mass / 450 + (t.missiles || 0) * 1.6);
  if (t.tur === 'kara') { const a = t.mass / 1000; return yuv(t.sinif === 'Tank' ? 5 + a * 0.55 + (t.s.aps ? 14 : 0) + (t.s.era ? 5 : 0) : t.sinif === 'Zırhlı' ? 4 + a * 0.5 : t.sinif === 'Topçu' ? 14 + a * 0.6 : t.sinif === 'Hava savunma' ? 15 + (t.mz || 0) * 0.5 : 30 + Math.sqrt(t.mz) * 2.2); }
  return yuv(t.sinif === 'Sivil gemi' ? 30 : 18 + Math.sqrt(t.mass / 1000) * 0.95 + (t.vls || 0) * 0.55 + (t.sinif === 'Uçak gemisi' ? 90 : 0));
}
for (const k in ARAC) ARAC[k].fiyat = fiyatHesap(ARAC[k]);
// ülkeye göre silahlar: [yakın hava, uzak hava, yer, seyir, bomba, güdümlü bomba, savunma]
const S = { us: ['aim9x', 'aim120', 'agm65', 'jassm', 'mk82', 'gbu31', 'sm2'], tr: ['bozdogan', 'gokdogan', 'mamt', 'som', 'mk82', 'hgk', 'siperf'], ru: ['r73', 'r77', 'kh29', 'kalibr', 'fab500', 'kab500', 'n48'], cn: ['pl10', 'pl15', 'kd10', 'cj10', 'mk82', 'ls6', 'hhq9'], uk: ['asraam', 'meteor_f', 'brimstone', 'stormshadow', 'mk82', 'gbu12', 'aster30'], fr: ['magic', 'mica', 'agm65', 'exocet', 'mk82', 'gbu12', 'aster30'], de: ['irist', 'aim120', 'agm65', 'taurus', 'mk82', 'gbu12', 'pac3'], il: ['python5', 'derby', 'spike', 'jassm', 'mk84', 'spice', 'stunner'], in: ['r73', 'astra', 'kh29', 'brahmos', 'mk82', 'spice', 'n48'], jp: ['aim9x', 'aam4', 'agm65', 'harpoon', 'mk82', 'gbu31', 'sm2'], kr: ['aim9x', 'aim120', 'agm65', 'taurus', 'mk82', 'gbu31', 'sm2'] };
S.ua = S.pl = S.ir = S.kp = S.pk = S.ru; S.pk = S.cn;
export function silahlar(t) {
  const s = S[t.nat || { f: 'us' }.f] || S.us, y = [], ek = (id, n) => { if (n > 0) y.push({ id, n, max: n }); };
  if (t.tur === 'ucak') { const p = t.pyl || 0, eski = t.thrust && t.thrust < 90000 && !t.ab;
    if (t.sinif === 'Bombardıman') { ek(t.nat === 'ru' ? 'kh101' : s[3], Math.max(2, Math.round((t.bay || 4) / 4))); ek(s[5], Math.round((t.bay || 4) / 3)); ek(s[4], t.bay || 8); if (t.id === 'b2') ek('gbu57', 2); if (t.id === 'tu22m') ek('kinzhal', 2); }
    else if (t.iha) { ek(t.nat === 'tr' ? 'maml' : t.nat === 'cn' ? 'kd10' : 'agm114', p || 2); ek(s[5], Math.floor(p / 3)); if (p > 5) ek(s[0], 2); }
    else if (t.sinif === 'Taarruz') { ek(s[0], 2); ek(s[2], 6); ek(s[4], 6); ek('hydra', 14); }
    else if (p) { ek(s[0], p > 5 ? 4 : 2); if (!eski && p > 5) ek(s[1], p > 9 ? 6 : 4); if (p > 3) ek(s[2], 2); if (p > 7) ek(s[3], 2); ek(p > 5 ? s[5] : s[4], Math.max(2, Math.floor(p / 2))); if (t.id === 'su57' || t.id === 'mig31') ek('r37', 2); if (t.id === 'mig31') ek('kinzhal', 1); if (t.id === 'f14') ek('aim54', 4); if (t.id === 'su30mki') ek('brahmos', 1); }
    else if (t.bay) ek(s[4], Math.min(12, t.bay)); }
  else if (t.tur === 'heli') { const h = { tr: 'umtas', ru: 'ataka', cn: 'kd10', il: 'spike' }[t.nat] || 'agm114'; ek(h, t.missiles || 0); if (t.silah) { ek('hydra', 38); ek({ ru: 'r60', tr: 'stinger' }[t.nat] || 'stinger', 2); } }
  else if (t.tur === 'kara') { if (t.sinif === 'Hava savunma') { const o = { s400: 'n48', s500: 'n40', s300: 'n48', patriot: 'pac3', thaad: 'thaadf', siper: 'siperf', hisaro: 'hisarof', hisara: 'hisaraf', sungur: 'stinger', avenger: 'stinger', demirkubbe: 'tamir', davut: 'stunner', buk: 'm9m317', kub: 'm9m317', tor: 'm9m331', osa: 'm9m331', pantsir: 'e57', tunguska: 'e57', sampt: 'aster30', hq9: 'hhq9', nasams: 'aim120', iris: 'irist' }[t.id] || (t.mz > 60 ? 'n48' : t.mz > 8 ? 'm9m317' : ''); if (o) ek(o, 24); }
    else if (t.sinif === 'Füze rampası') ek({ tayfun: 'tayfunf', bora: 'boraf', atmacak: 'atmaca', iskander: 'iskanderf', scud: 'scudf', bastion: 'moskit', df21: 'df21f', df17: 'df17f', typhon: 'tomahawk', brahmosk: 'brahmos', darkeagle: 'hacm', topolm: 'topolf', yars: 'topolf' }[t.id] || 'trident', 6);
    else if (t.s.yuk) ek({ himars: 'gmlrs', m270: 'gmlrs', trlg: 'trg300', k239: 'gmlrs' }[t.id] || 'grad122', t.s.yuk[0] > 12 ? 40 : 12); else if (t.s.atgm) ek('spike', 4); }
  else { if (t.sinif === 'Denizaltı') { ek({ us: 'tomahawk', ru: 'kalibr', tr: 'gezgin', uk: 'tomahawk', fr: 'exocet', cn: 'cj10', in: 'brahmos' }[t.nat] || 'harpoon', 12); if ((t.s.silo || 0) >= 12) ek(t.nat === 'ru' ? 'bulava' : 'trident', 4); } else if (t.sinif !== 'Sivil gemi' && !(t.tip === 'zirhli')) { ek({ us: 'harpoon', tr: 'atmaca', ru: 'moskit', cn: 'yj12', no: 'nsm', in: 'brahmos' }[t.nat] || 'exocet', t.tip === 'amfibi' || t.tip === 'ucakgemisi' ? 4 : 8); ek({ ru: 'm9m317' }[t.nat] || (t.vls > 40 ? s[6] : 'essm'), Math.max(16, Math.min(64, t.vls || 16))); if (t.vls > 40) ek(t.nat === 'ru' ? 'kalibr' : t.nat === 'cn' ? 'cj10' : 'tomahawk', 16); if (t.id === 'gorshkov') ek('zircon', 8); } }
  return y;
}
export { FUZE };
