// Nokta hangi ülkede? + sınır çizimi
import { SINIR } from './sinir.js';
export const ULKE = SINIR.map(([id, ad, C]) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const P = C.map((c) => c.map((r) => { const o = new Float32Array(r.length); let x = 0, y = 0; for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; const a = o[i] = x / 20, b = o[i + 1] = y / 20; if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b; } return o; })); return { id, ad, P, x0, x1, y0, y1 }; });
const ic = (r, x, y) => { let k = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) { const yi = r[i + 1], yj = r[j + 1]; if ((yi > y) !== (yj > y) && x < (r[j] - r[i]) * (y - yi) / (yj - yi) + r[i]) k = !k; } return k; };
export function ulkeBul(lat, lon, pay = 0) {
  lon = ((lon + 540) % 360) - 180;
  for (const u of ULKE) { if (lon < u.x0 || lon > u.x1 || lat < u.y0 || lat > u.y1) continue; for (const c of u.P) if (ic(c[0], lon, lat) && !c.slice(1).some((h) => ic(h, lon, lat))) return u; }
  if (pay) for (const r of [pay * 0.4, pay]) for (let i = 0; i < 12; i++) { const u = ulkeBul(lat + Math.sin(i * 0.5236) * r, lon + Math.cos(i * 0.5236) * r / Math.max(0.2, Math.cos(lat * 0.01745))); if (u) return u; }
  return null;
}
