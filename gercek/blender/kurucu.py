# Uçak kurucu: Blender içinde çalışır. Ölçüler metre; s = burundan geriye, x = sağa, y = yukarı.
import math, json, struct, sys, os
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
SKIN, DARK, GLASS, LINE, TIRE, METAL, WHITE = range(7)
rad = math.radians
def pchip(xs, ys):
    n = len(xs); h = [xs[i+1]-xs[i] for i in range(n-1)]; d = [(ys[i+1]-ys[i])/h[i] for i in range(n-1)]; m = [0]*n
    m[0] = d[0]; m[-1] = d[-1]
    for i in range(1, n-1):
        if d[i-1]*d[i] > 0: a = 2*h[i]+h[i-1]; b = h[i]+2*h[i-1]; m[i] = (a+b)/(a/d[i-1]+b/d[i])
    def f(x):
        if x <= xs[0]: return ys[0]
        if x >= xs[-1]: return ys[-1]
        i = 0
        while x > xs[i+1]: i += 1
        t = (x-xs[i])/h[i]; t2 = t*t; t3 = t2*t
        return (2*t3-3*t2+1)*ys[i]+(t3-2*t2+t)*h[i]*m[i]+(3*t2-2*t3)*ys[i+1]+(t3-t2)*h[i]*m[i+1]
    return f
def sp(c, e): return math.copysign(abs(c)**e, c)
class Fus:
    """Kesitlerden gövde. Kesit: (s, r, yc) yuvarlak ya da (s, w, üst, alt[, en geniş y, n üst, n alt])"""
    def __init__(f, st, nb=.62, x=0):
        L = []
        for q in st:
            if len(q) == 3: q = (q[0], q[1], q[2]+q[1], q[2]-q[1])
            q = list(q)
            if len(q) < 5 or q[4] is None: q[4:5] = [(q[2]+q[3])/2]
            if len(q) < 6: q.append(2.1)
            if len(q) < 7: q.append(q[5])
            L.append(q)
        f.st = L; f.x = x; f.s0 = L[0][0]; f.s1 = L[-1][0]; f.f = [pchip([q[0] for q in L], [q[k] for q in L]) for k in range(1, 7)]
        f.kor = L[0][1] < .06 and nb; f.q0, f.q1 = L[0], L[1]
    def at(f, s):
        v = [g(s) for g in f.f]; a, b = f.q0, f.q1
        if f.kor and s < b[0]:
            t = max(0, (s-a[0])/(b[0]-a[0]))**f.kor; m = v[3]; v[3] = m = a[4]+(b[4]-a[4])*((s-a[0])/(b[0]-a[0])); v[0] = a[1]+(b[1]-a[1])*t; v[1] = m+(b[2]-b[4])*t+.004; v[2] = m-(b[4]-b[3])*t-.004
        return v
    def pt(f, s, a, o=0):
        w, T, B, M, nt, nb = f.at(s); c, d = math.cos(a), math.sin(a); n = nt if d >= 0 else nb; e = 2/n
        return (f.x+sp(c, e)*(w+o), s, M+sp(abs(d), e)*((T-M+o) if d >= 0 else -(M-B+o)))
    def top(f, s): return f.at(s)[1]
    def bot(f, s): return f.at(s)[2]
    def yan(f, s, y):
        w, T, B, M, nt, nb = f.at(s); h, n = (T-M, nt) if y >= M else (M-B, nb); k = min(1, abs(y-M)/max(h, 1e-6)); return w*max(0, 1-k**n)**(1/n)
class Ucak:
    def __init__(u, id, L, **m):
        u.id, u.L, u.meta = id, L, m; u.par = {}; u.glow = []; u.ab = []; u.pyl = []; u.ins = []; u.isik = []; u.F = None; u.koltuk = []; u.props = []; u.can = []; u.is_ = []
    # ---- ham parça: (malzeme, grup, düzleme açısı, noktalar(x,s,y), yüzler)
    def ekle(u, V, F, mat=SKIN, g='s', ac=38, dis=True, tin=1.0):
        P = [Vector((p[0], p[2], p[1]-u.L/2)) for p in V]
        if dis:
            vol = 0
            for q in F:
                for i in range(1, len(q)-1): vol += P[q[0]].dot(P[q[i]].cross(P[q[i+1]]))
            if vol < 0: F = [tuple(reversed(q)) for q in F]
        u.par.setdefault((g, mat, ac), []).append((P, F, tin))
    def ayna(u, V, F, **k):
        u.ekle(V, F, **k); u.ekle([(-p[0], p[1], p[2]) for p in V], [tuple(reversed(q)) for q in F], **k)
    def orgu(u, R, kapa=(True, True), kapali=True):
        n = len(R[0]); V = [p for r in R for p in r]; F = []
        for i in range(len(R)-1):
            for j in range(n if kapali else n-1):
                k = (j+1) % n; F.append((i*n+j, i*n+k, (i+1)*n+k, (i+1)*n+j))
        for t, i in ((kapa[0], 0), (kapa[1], len(R)-1)):
            if t:
                c = [sum(p[q] for p in R[i])/n for q in range(3)]; V.append(tuple(c)); k = len(V)-1
                for j in range(n): F.append((i*n+j, i*n+(j+1) % n, k) if i else (i*n+(j+1) % n, i*n+j, k))
        return V, F
    # ---- gövde
    def govde(u, st, nb=.62, x=0, N=32, K=46, ana=None, cizgi=True, radom=0, kes=(True, True), tin=1, ayna=False):
        f = Fus(st, nb, x); S = [f.s0+(f.s1-f.s0)*(i/(K-1))**1.25 for i in range(K)]; S = sorted(set(S+[q[0] for q in f.st])); S2 = [S[0]]
        for s in S[1:]:
            if s-S2[-1] > (f.s1-f.s0)*.004: S2.append(s)
        S2[-1] = f.s1
        for g in ([f, Fus(st, nb, -x)] if ayna else [f]):
            if radom:
                a = [s for s in S2 if s < radom]+[radom]; b = [radom]+[s for s in S2 if s > radom]
                for q, t, kp in ((a, .72, (True, False)), (b, tin, (False, kes[1]))):
                    V, F = u.orgu([[g.pt(s, 2*math.pi*j/N) for j in range(N)] for s in q], kp); u.ekle(V, F, tin=t, dis=False) if 0 else u.ekle(V, F, tin=t)
            else:
                V, F = u.orgu([[g.pt(s, 2*math.pi*j/N) for j in range(N)] for s in S2], kes); u.ekle(V, F, tin=tin)
            if cizgi:
                U = f.s1-f.s0; k = max(5, min(13, int(U/1.5)))
                for i in range(1, k): u.halka(g, f.s0+U*(i+.25*(i % 2))/k)
                for a in (28, 62, 118, 152, -40, -140): u.boy(g, f.s0+U*.16, f.s0+U*.93, rad(a))
        if u.F is None or ana: u.F = f
        return f
    def halka(u, f, s, a0=0, a1=2*math.pi, w=.012, o=.007, mat=LINE, N=28, tin=1):
        A = [a0+(a1-a0)*i/N for i in range(N+1)]; V, F = u.orgu([[f.pt(s-w, a, o) for a in A], [f.pt(s+w, a, o) for a in A]], (False, False), False); u.ekle(V, F, mat=mat, dis=False, tin=tin)
    def boy(u, f, s0, s1, a, w=.012, o=.007, mat=LINE, N=18):
        R = []
        for i in range(N+1):
            s = s0+(s1-s0)*i/N; q = f.at(s); d = w/max(.15, (q[0]+q[1]-q[2])/3); R.append([f.pt(s, a-d, o), f.pt(s, a+d, o)])
        V, F = u.orgu(R, (False, False), False); u.ekle(V, F, mat=mat, dis=False)
    # ---- kanat, kuyruk, dikey kuyruk: açı 0 yatay, 90 dik
    def yuzey(u, x0, y0, ac, pts, tc=.05, cizgi=((.74, .06, .6), (.74, .62, .95), (-.12, .1, .97)), ayna=True, NC=9, tip=.5, bol=None, tin=1, kam=0, g='s'):
        pts = [tuple(p)+(0,)*(4-len(p)) for p in pts]; ca, sa = math.cos(rad(ac)), math.sin(rad(ac)); H = pts[-1][0]-pts[0][0]; P = []
        for a, b in zip(pts, pts[1:]):
            n = max(1, round((b[0]-a[0])/H*(bol or 9)))
            for i in range(n): t = i/n; P.append([a[k]+(b[k]-a[k])*t for k in range(4)])
        P.append(list(pts[-1]))
        if P[0][0] == pts[0][0] and len(P) > 1: a, b = P[0], P[1]; P.insert(1, [a[k]+(b[k]-a[k])*.25 for k in range(4)])
        X = [(1-math.cos(math.pi*i/NC))/2 for i in range(NC+1)]
        def prof(t): return 5*(.2969*math.sqrt(t)-.126*t-.3516*t*t+.2843*t**3-.1036*t**4)
        def tc_(h): return tc if not isinstance(tc, tuple) else tc[0]+(tc[1]-tc[0])*(h-pts[0][0])/H
        def nk(q, t, sd, o=0):
            h, le, te, dy = q; c = te-le; y = dy+c*(prof(t)*tc_(h)*sd+kam*4*t*(1-t))+o*sd; return (x0+h*ca-y*sa, le+c*t, y0+h*sa+y*ca)
        R = []
        for q in P: R.append([nk(q, t, 1) for t in X]+[nk(q, t, -1) for t in reversed(X[1:-1])])
        if tip:
            q = P[-1]; c = q[2]-q[1]; d = c*tc_(q[0])*tip; e = [q[0]+d, q[1]+c*.06, q[2]-c*.03, q[3]]; m = len(X); R.append([tuple(nk(e, t, 1)[k]*.55+nk(e, t, -1)[k]*.45 for k in range(3)) for t in X]+[tuple(nk(e, t, 1)[k]*.45+nk(e, t, -1)[k]*.55 for k in range(3)) for t in reversed(X[1:-1])])
        V, F = u.orgu(R); (u.ayna if ayna else u.ekle)(V, F, tin=tin, g=g)
        def ara(h):
            for a, b in zip(P, P[1:]):
                if h <= b[0]: t = (h-a[0])/max(1e-9, b[0]-a[0]); return [a[k]+(b[k]-a[k])*t for k in range(4)]
            return P[-1]
        fn = u.ayna if ayna else u.ekle
        for t, a, b in cizgi or ():
            t = abs(t); w = .016
            for sd in (1, -1):
                hs = [pts[0][0]+H*(a+(b-a)*i/10) for i in range(11)]; Q = [ara(h) for h in hs]
                Rr = [[nk(q, max(0, t-w/max(.2, q[2]-q[1])), sd, .006), nk(q, min(1, t+w/max(.2, q[2]-q[1])), sd, .006)] for q in Q]; V, F = u.orgu(Rr, (False, False), False); fn(V, F, mat=LINE, dis=False)
                for h in (hs[0], hs[-1]):
                    ts = [t+(1-t)*i/4 for i in range(5)] if t > .5 else [t*i/4 for i in range(5)]; Rr = [[nk(ara(max(pts[0][0], h-w)), k, sd, .006), nk(ara(min(pts[-1][0], h+w)), k, sd, .006)] for k in ts]; V, F = u.orgu(Rr, (False, False), False); fn(V, F, mat=LINE, dis=False)
        k = dict(nk=nk, ara=ara, h0=pts[0][0], h1=pts[-1][0], x0=x0, y0=y0, tc=tc_); return k
    def kanat(u, x0, y0, ac, pts, tc=.05, arma=.62, isik=True, **k):
        w = u.yuzey(x0, y0, ac, pts, tc, **k); u.W = w; h = w['h0']+(w['h1']-w['h0'])*arma; q = w['ara'](h); p = w['nk'](q, .45, 1, .02); c = q[2]-q[1]
        u.ins.append(['k', *u.z(p), min(2.6, c*.62), ac])
        if isik: q = w['ara'](w['h1']); u.isik.append(u.z(w['nk'](q, .35, 1)))
        return w
    def z(u, p): return [round(p[0], 3), round(p[2], 3), round(p[1]-u.L/2, 3)]
    # ---- kokpit
    def kokpit(u, s0, s1, w, h, tepe=.36, cer=(.3,), kol=(.42,), f=None, gom=.55, pilot=True, on=.62, arka=1.0, kir=False):
        f = f or u.F; K = 18; M = 14; u.can.append((s0, s1, w, f))
        def g(t): return (t/tepe)**on if t < tepe else max(0, 1-((t-tepe)/(1-tepe))**1.9)**arka
        g2 = lambda t: max(.02, g(t)) if t < tepe else max(.02, min(1, g(t)))
        dip = h*gom
        def nk(t, a, o=0):
            s = s0+(s1-s0)*t; k = g2(t); kw = min(1, k**.6*1.0); yb = f.top(s)-dip*(.5+.5*k); c, d = math.cos(a), math.sin(a); return (f.x+c*(w*kw+o), s, yb+sp(d, .85)*((h+dip)*k+o))
        T = [i/K for i in range(K+1)]; A = [math.pi*j/M for j in range(M+1)]
        V, F = u.orgu([[nk(t, a) for a in A] for t in T], (False, False), False); u.ekle(V, F, mat=GLASS, dis=False, ac=60)
        def ser(t0, t1, a0=0, a1=math.pi, n=1):
            V, F = u.orgu([[nk(t0+(t1-t0)*i/n, a0+(a1-a0)*j/M, .012) for j in range(M+1)] for i in range(n+1)], (False, False), False); u.ekle(V, F, mat=SKIN, dis=False, ac=60, tin=.8)
        b = .045/(s1-s0)
        for t in cer: ser(t-b*1.3, t+b*1.3)
        for a0, a1 in ((0, .16), (math.pi-.16, math.pi)): ser(.02, .985, a0, a1, 14)
        if pilot:
            for t in kol:
                s = s0+(s1-s0)*t; y = f.top(s); hh = h*g2(t); k = min(1.15, max(.55, w/.42)) if w < .7 else 1; x = [0] if w < .75 else [-w*.45, w*.45]
                for xx in x:
                    xx += f.x; u.kutu(xx, s+.34*k, y+hh*.28, .2*k, .07, hh*.42, DARK); u.kure(xx, s+.13*k, y+hh*.42, .135*k, WHITE); u.kure(xx, s+.06*k, y+hh*.42, .115*k, DARK); u.kutu(xx, s+.1*k, y+hh*.05, .22*k, .13, hh*.2, DARK)
                u.kutu(f.x, s-.5*k, y+hh*.12, min(.3, w*.6), .12, hh*.2, DARK)
        s = s0+(s1-s0)*kol[0]; u.meta.setdefault('cp', [f.x, round(f.top(s)+h*.55, 3), round(s-u.L/2, 3)]); return nk
    def camlar(u, L, f=None, mat=GLASS, o=.012):  # gövdeye oturan pencereler: (s0,s1,açı0,açı1) derece
        f = f or u.F
        for s0, s1, a0, a1 in L:
            for sd in (0, 1):
                a, b = (rad(a0), rad(a1)) if not sd else (math.pi-rad(a0), math.pi-rad(a1)); V, F = u.orgu([[f.pt(s0+(s1-s0)*i/3, a+(b-a)*j/3, o) for j in range(4)] for i in range(4)], (False, False), False); u.ekle(V, F, mat=mat, dis=False, ac=60)
    def pencere(u, s0, s1, n, ac, r=.12, f=None):
        f = f or u.F
        for i in range(n):
            s = s0+(s1-s0)*i/max(1, n-1); d = r*1.35/max(.3, f.at(s)[1]-f.at(s)[3]); u.camlar([(s-r*.75, s+r*.75, ac-math.degrees(d)/1, ac+math.degrees(d))], f)
    # ---- küçük parçalar
    def kutu(u, x, s, y, dx, ds, dy, mat=SKIN, g='s', ayna=False, tin=1):
        V = [(x+a*dx, s+b*ds, y+c*dy) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)]; F = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]; (u.ayna if ayna else u.ekle)(V, F, mat=mat, g=g, ac=20, tin=tin)
    def kure(u, x, s, y, r, mat=DARK, g='s', ayna=False, es=1, N=12):
        R = [[(x+r*math.sin(t)*math.cos(a), s-r*es*math.cos(t), y+r*math.sin(t)*math.sin(a)) for a in (2*math.pi*j/N for j in range(N))] for t in (math.pi*(i+.15)/7.3 for i in range(8))]; V, F = u.orgu(R); (u.ayna if ayna else u.ekle)(V, F, mat=mat, g=g, ac=60)
    def boru(u, a, b, r, r2=None, mat=METAL, g='s', ayna=False, N=10, tin=1):
        a, b = Vector(a), Vector(b); d = (b-a).normalized(); e = d.cross(Vector((0, 0, 1)) if abs(d.z) < .9 else Vector((1, 0, 0))).normalized(); f = d.cross(e); r2 = r if r2 is None else r2
        V, F = u.orgu([[tuple(p+(e*math.cos(t)+f*math.sin(t))*q) for t in (2*math.pi*j/N for j in range(N))] for p, q in ((a, r), (b, r2))]); (u.ayna if ayna else u.ekle)(V, F, mat=mat, g=g, tin=tin)
    def donel(u, x, y, P, mat=SKIN, N=22, g='s', ayna=False, kapa=(True, True), tin=1, ac=38, ey=1, dis=True):  # P: (s, r)
        V, F = u.orgu([[(x+r*math.cos(t), s, y+r*ey*math.sin(t)) for t in (2*math.pi*j/N for j in range(N))] for s, r in P], kapa); (u.ayna if ayna else u.ekle)(V, F, mat=mat, g=g, tin=tin, ac=ac, dis=dis)
    def pitot(u, y=0, l=.9, r=.03, s=0, x=0): u.boru((x, s+.1, y), (x, s-l, y), r, r*.35, mat=METAL, N=6)
    def anten(u, s, h=.28, ust=True, f=None, x=0, c=.4):
        f = f or u.F; y = f.top(s)-.03 if ust else f.bot(s)+.03; k = 1 if ust else -1; V = [(x-.02, s, y), (x+.02, s, y), (x+.02, s+c, y), (x-.02, s+c, y), (x-.008, s+c*.55, y+k*h), (x+.008, s+c*.55, y+k*h), (x+.008, s+c*1.05, y+k*h), (x-.008, s+c*1.05, y+k*h)]; u.ekle(V, [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], ac=20, tin=.85)
    # ---- hava girişi: içi boş kanal
    def giris(u, x, y, hw, hh, s0, s1, n=4, egim=0, yan=0, son=None, ayna=True, N=28, dudak=.06, derin=1.6, K=9, tin=1, orta=None):
        """egim: üst kenar öne (+), yan: dış kenar geriye (+); son: (x,y,hw,hh)"""
        e = son or (x, y, hw*.8, hh*.8); o = orta or tuple((a+b)/2 for a, b in zip((x, y, hw, hh), e)); T = [i/K for i in range(K+1)]; f = [pchip([0, .5, 1], [a, b, c]) for a, b, c in zip((x, y, hw, hh), o, e)]
        def hal(t, k, ds=0):
            X, Y, W, H = [g(t) for g in f]; s = s0+(s1-s0)*t+ds; q = (1-t)**2; r = []
            for j in range(N):
                a = 2*math.pi*j/N; c, d = sp(math.cos(a), 2/n), sp(math.sin(a), 2/n); r.append((X+c*W*k, s+(-egim*d*H+yan*c*W)*q, Y+d*H*k))
            return r
        V, F = u.orgu([hal(t, 1) for t in T], (False, True)); fn = u.ayna if ayna else u.ekle; fn(V, F, tin=tin)
        b = max(.8, 1-dudak/min(hw, hh)); d = min(derin, (s1-s0)*.8)/(s1-s0)
        V, F = u.orgu([hal(0, 1), hal(.004, b, -.02), hal(d*.5, b*.94), hal(d, b*.8)], (False, True)); fn(V, F, mat=SKIN, tin=.3, dis=False)
        u.is_.append((x, y))
    # ---- egzoz
    def egzoz(u, x, y, s, r, l=.9, tip='y', ayna=False, ab=True, dar=.8, N=24, ey=1):
        xs = [x, -x] if ayna else [x]
        for X in xs:
            if tip == 'k':  # iki boyutlu yassı (F-22)
                w, h = r*1.15, r*.8
                for sd in (1, -1): V = [(X-w, s, y+sd*h), (X+w, s, y+sd*h), (X+w, s+l, y+sd*h*.12), (X, s+l*1.22, y+sd*h*.1), (X-w, s+l, y+sd*h*.12), (X-w, s, y+sd*h*.8), (X+w, s, y+sd*h*.8), (X+w, s+l, y+sd*h*.04), (X-w, s+l, y+sd*h*.04)]; u.ekle(V, [(0, 1, 2, 3, 4), (5, 8, 7, 6), (0, 5, 6, 1), (1, 6, 7, 2), (4, 8, 5, 0), (2, 7, 8, 4)], mat=DARK, ac=25)
                for sd in (1, -1): u.kutu(X+sd*w, s+l*.32, y, .03, l*.4, h*.85, SKIN, tin=.75)
                u.kutu(X, s+.06, y, w*.95, .03, h*.75, DARK)
            else:
                dis_ = tip == 't'
                def hal(q, k, ss=s, pr=True):
                    R = []
                    for j in range(N*2):
                        a = 2*math.pi*j/(N*2); m = 1-(.022 if j % 4 == 0 and pr else 0); t = ss
                        if dis_ and ss > s+l*.9: t += (.5-abs((j % 8)/8-.5))*l*.34-.02
                        R.append((X+k*m*math.cos(a), t, y+k*m*ey*math.sin(a)))
                    return R
                R = [hal(0, r, s-.12, False), hal(0, r, s+l*.18), hal(0, r*(1+dar)/2*1.02, s+l*.6), hal(0, r*dar, s+l)]; V, F = u.orgu(R, (False, False)); u.ekle(V, F, mat=METAL if tip != 'd' else DARK, ac=24, tin=.8)
                R = [hal(0, r*dar, s+l), hal(0, r*dar*.95, s+l*.98), hal(0, r*.8, s+l*.45), hal(0, r*.76, s-l*.25, False)]; V, F = u.orgu(R, (False, True)); u.ekle(V, F, mat=DARK, dis=False, tin=.55)
                for k in (.62, .36): u.donel(X, y, [(s+l*.02, r*k), (s+l*.02, r*k*.86)], mat=METAL, kapa=(False, False), dis=False, tin=.5)
            u.glow.append([round(X, 3), round(y, 3), round(s+l*.12-u.L/2, 3), round(r*.72, 3)])
            if ab: u.ab.append([round(X, 3), round(y, 3), round(s+l*.9-u.L/2, 3), round(r*dar, 3)])
        u.is_ += [(X, y) for X in xs]; u.kur = max(getattr(u, 'kur', 0), s)
    # ---- motor nasseli
    def nasel(u, x, y, r, s0, s1, tip='fan', dir=None, sivri=.55, ayna=True, ab=False, dr=1.0):
        l = s1-s0; fn = dict(ayna=ayna)
        if tip == 'fan':
            u.donel(x, y, [(s0+.0*l, r*.9), (s0+.03*l, r*.97), (s0+.15*l, r*1.04), (s0+.45*l, r), (s0+.7*l, r*.8)], kapa=(False, False), **fn); u.donel(x, y, [(s0, r*.9), (s0+.02*l, r*.84), (s0+.16*l, r*.86)], mat=METAL, kapa=(False, False), dis=False, **fn); u.donel(x, y, [(s0+.16*l, r*.87), (s0+.17*l, r*.28)], mat=DARK, kapa=(False, True), dis=False, **fn)
            u.donel(x, y, [(s0+.08*l, .01), (s0+.11*l, r*.16), (s0+.17*l, r*.29)], mat=METAL, kapa=(True, False), **fn); u.donel(x, y, [(s0+.62*l, r*.62), (s0+.85*l, r*.5), (s1, r*.36)], mat=METAL, kapa=(False, False), **fn); u.donel(x, y, [(s1-.12*l, r*.3), (s1+.12*l, .01)], mat=DARK, **fn); u.donel(x, y, [(s0+.7*l, r*.8), (s0+.62*l, r*.62)], mat=DARK, kapa=(False, False), dis=False, **fn); gs, gr = s1, r*.34
        elif tip == 'jet':
            u.donel(x, y, [(s0, r*.72), (s0+.06*l, r*.84), (s0+.25*l, r), (s0+.6*l, r), (s0+.86*l, r*.78), (s1, r*.62)], kapa=(False, False), **fn); u.donel(x, y, [(s0, r*.72), (s0+.03*l, r*.66), (s0+.18*l, r*.62)], mat=SKIN, tin=.3, kapa=(False, True), dis=False, **fn); u.donel(x, y, [(s0+.02*l, .01), (s0+.18*l, r*.32)], mat=METAL, **fn); u.donel(x, y, [(s1, r*.62), (s1-.12*l, r*.55)], mat=DARK, kapa=(False, True), dis=False, **fn); gs, gr = s1-.1*l, r*.52
        else:  # pervaneli motor kaportası
            u.donel(x, y, [(s0, r*.62), (s0+.06*l, r*.88), (s0+.22*l, r), (s0+.55*l, r*.96), (s0+.85*l, r*.55), (s1, r*.12)], **fn); u.kutu(x, s0+.1*l, y-r*.86, r*.4, .1*l, r*.2, SKIN, ayna=ayna, tin=.9); u.kutu(x, s0+.0*l, y-r*.86, r*.33, .012, r*.14, DARK, ayna=ayna); return
        if dir is not None: # direk
            a, b, c, d, yk = dir; V = []
            for (sa, sb, yy) in ((a, b, y+r*.8), (c, d, yk)):
                m = (sa*.65+sb*.35); V += [(x, sa, yy), (x+.14*dr, m, yy), (x, sb, yy), (x-.14*dr, m, yy)]
            fnn = u.ayna if ayna else u.ekle; fnn(V, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (0, 3, 2, 1), (4, 5, 6, 7)], ac=30)
        for X in ([x, -x] if ayna else [x]):
            u.glow.append([round(X, 3), round(y, 3), round(gs-u.L/2, 3), round(gr, 3)])
            if ab: u.ab.append([round(X, 3), round(y, 3), round(gs-u.L/2, 3), round(gr, 3)])
    def pervane(u, x, y, s, r, n=3, itici=False, kr=.2, kl=.6, ayna=False, en=.1, uc=None, kont=0):
        for i, X in enumerate([x, -x] if ayna else [x]):
            g = 'p%d' % len(u.props); k = 1 if itici else -1; u.props.append([round(X, 3), round(y, 3), round(s-u.L/2, 3), round(r, 3), -1 if i else 1])
            P = [(s-k*kl*.12, kr), (s+k*kl*.25, kr*.9), (s+k*kl*.65, kr*.55), (s+k*kl, .01)]; u.donel(X, y, P if itici else P, mat=METAL, g=g, N=18)
            for q in range(n*(2 if kont else 1)):
                a = 2*math.pi*q/n+(.4 if q >= n else 0); ca, sa = math.cos(a), math.sin(a); R = []; ds = .0 if q < n else -k*kont
                for j in range(9):
                    t = j/8; h = kr*.7+(r-kr*.7)*t; c = r*en*(.55+1.5*t-1.55*t*t+.05)*(1 if t < .97 else .6); tw = rad(68-46*t); cc, ss = math.cos(tw)*c, math.sin(tw)*c; th = r*.012*(1.3-t)
                    R.append([(X+ca*h-sa*e*cc+sa*z*ss*0, s+ds+e*ss*k*-1+z*th, y+sa*h+ca*e*cc) for e, z in ((-1, 0), (0, 1), (1, 0), (0, -1))])
                V, F = u.orgu(R); u.ekle(V, F, mat=DARK, g=g, ac=50)
    # ---- iniş takımı
    def teker(u, x, s, y, r, w, ayna=False):
        N = 18; P = [(-w, r*.55), (-w, r*.82), (-w*.6, r*.98), (0, r), (w*.6, r*.98), (w, r*.82), (w, r*.55)]
        def hal(q, k): return [(x+q, s+k*math.cos(a), y+k*math.sin(a)) for a in (2*math.pi*j/N for j in range(N))]
        fn = u.ayna if ayna else u.ekle; V, F = u.orgu([hal(*p) for p in P], (False, False)); fn(V, F, mat=TIRE, g='gear', ac=60, dis=False); V, F = u.orgu([hal(-w*.8, r*.55), hal(w*.8, r*.55)]); fn(V, F, mat=METAL, g='gear')
    def takim(u, burun, ana, yer, kapak=True):
        """burun: (s, r, çift, üst y); ana: [(x, s, r, tip, üst x, üst y, yatım)] tip 1 tek, 2 çift, 4 dörtlü"""
        def ayak(x, s, r, tip, xt, yt, ay, st=None):
            y = yer+r; w = r*.3; k = max(.035, r*.17); st = s if st is None else st; o = 0 if tip == 2 or tip == 4 else w+k*.9; X = x-(o if x > .01 else 0) if tip == 1 else x; m = (X*.45+xt*.55, s*.45+st*.55, y*.45+yt*.55)
            u.boru((xt, st, yt), m, k*1.35, k*1.25, WHITE, 'gear', ay); u.boru(m, (X, s, y), k*.8, k*.8, METAL, 'gear', ay); u.boru((X, s+k*1.6, y+r*.25), (m[0], m[1]+k*2.4, (m[2]+y)/2), k*.35, None, WHITE, 'gear', ay, 6); u.boru(((X+xt)/2, (s+st)/2, (m[2]+yt)/2), ((X*.2+xt*.8), st-(yt-y)*.45, yt), k*.6, None, WHITE, 'gear', ay, 8)
            if tip == 1: u.boru((X, s, y), (x, s, y), k*.7, None, METAL, 'gear', ay, 8); u.teker(x, s, y, r, w, ay)
            elif tip == 2:
                u.boru((x-w*2.1, s, y), (x+w*2.1, s, y), k*.7, None, METAL, 'gear', ay, 8)
                for d in (-1, 1): u.teker(x+d*w*1.75, s, y, r, w, ay)
            else:
                n = tip//2; ss = [(i-(n-1)/2)*r*2.25 for i in range(n)]; u.boru((x, s+ss[0], y), (x, s+ss[-1], y), k*.8, None, METAL, 'gear', ay, 8)
                for q in ss:
                    for d in (-1, 1): u.teker(x+d*w*2, s+q, y, r, w, ay)
        if burun:
            s, r, cift, yt = burun[:4]; ayak(0, s, r, 2 if cift else 1, 0, yt, False)
            if kapak:
                for d in (-1, 1): u.kutu(d*r*1.05, s+r*.6, yt-r*1.15-.05, .015, r*2.0, r*1.0, SKIN, 'gear')
        for a in ana:
            x, s, r, tip, xt, yt = a[:6]; ayak(x, s, r, tip, xt, yt, x > .01, a[6] if len(a) > 6 else None)
            if kapak: u.kutu((x*.5+xt*.5)+r*.55, s, yt-r*1.2, .018, r*1.05, r*1.15, SKIN, 'gear', x > .01)
        u.yer = yer
    def fuze(u, x, s, y, l=2.9, r=.065, ayna=True, mat=WHITE):  # kanat ucu füzesi
        u.donel(x, y, [(s, .01), (s+l*.05, r*.7), (s+l*.1, r), (s+l, r), (s+l+.02, r*.7)], mat=mat, N=10, ayna=ayna)
        for ds, h, c in ((l*.14, .16, .2), (l*.9, .2, .3)):
            for q in range(4):
                a = math.pi/4+q*math.pi/2; ca, sa = math.cos(a), math.sin(a); V = [(x+ca*r*.8, s+ds, y+sa*r*.8), (x+ca*(r+h), s+ds+c*.6, y+sa*(r+h)), (x+ca*(r+h), s+ds+c, y+sa*(r+h)), (x+ca*r*.8, s+ds+c, y+sa*r*.8)]; (u.ayna if ayna else u.ekle)(V, [(0, 1, 2, 3)], mat=mat, dis=False)
    def aski(u, L, w=None):  # silah askıları: kanat üzerinde yarı açıklık oranı listesi ya da (x, s, y)
        w = w or getattr(u, 'W', None)
        for k in L:
            if isinstance(k, tuple): x, s, y = k; u.pyl.append([round(x, 3), round(y, 3), round(s-u.L/2, 3)]); continue
            h = w['h0']+(w['h1']-w['h0'])*k; q = w['ara'](h); c = q[2]-q[1]; a = w['nk'](q, .16, -1); b = w['nk'](q, .62, -1); d = .3; t = a[2]-d
            for sd in (1, -1):
                V = [(sd*(a[0]+e*.045), s, y) for e in (-1, 1) for s, y in ((a[1], a[2]+.04), (b[1], b[2]+.04), (b[1]-.1, t), (a[1]-.25+.1*c*.2, t))]; u.ekle(V, [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], ac=20)
                u.pyl.append([round(sd*a[0], 3), round(t-.1, 3), round((a[1]*.55+b[1]*.45)-u.L/2, 3)])
    def govarma(u, s, y=None, b=None, f=None):
        f = f or u.F; q = f.at(s); y = q[3] if y is None else y; u.ins.append(['g', *u.z((f.yan(s, y)+f.x+.03, s, y)), b or min(1.5, (q[1]-q[2])*.6), 0])
    # ---- bitir: normaller, ortam gölgesi, dosya
    def yaz(u, yol, isin=20):
        obj = []
        for (g, mat, ac), L in u.par.items():
            V, F, T = [], [], []
            for P, Q, t in L: o = len(V); V += P; F += [tuple(i+o for i in q) for q in Q]; T += [t]*len(P)
            me = bpy.data.meshes.new('m'); me.from_pydata([tuple(v) for v in V], [], F); me.update(); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); me.set_sharp_from_angle(angle=rad(ac)); me.calc_loop_triangles(); obj.append((g, mat, me, T))
        V, F = [], []
        for g, mat, me, T in obj:
            if mat in (GLASS, LINE) or g != 's': continue
            o = len(V); V += [v.co.copy() for v in me.vertices]; F += [tuple(i+o for i in t.vertices) for t in me.loop_triangles]
        bvh = BVHTree.FromPolygons(V, F); D = []; R = u.L*.16; ga = math.pi*(3-math.sqrt(5))
        for i in range(isin): z = 1-(i+.5)/isin; r = math.sqrt(1-z*z); D.append(Vector((r*math.cos(ga*i), r*math.sin(ga*i), z)))
        kur = getattr(u, 'kur', None); out = []; bv = bytearray(); bi = bytearray(); nv = 0; ni = 0; mn = [1e9]*3; mx = [-1e9]*3
        for g, mat, me, T in obj:
            for v in me.vertices:
                if g != 'gear' and mat != LINE:
                    for k in range(3): mn[k] = min(mn[k], v.co[k]); mx[k] = max(mx[k], v.co[k])
        olc = max(max(abs(a) for a in mn), max(abs(a) for a in mx), abs(getattr(u, 'yer', 0))+1)*1.02/32767
        for g, mat, me, T in obj:
            sh = [1.0]*len(me.vertices); gom = [False]*len(sh)
            if mat in (SKIN, DARK, METAL, WHITE) and g == 's':
                for i, v in enumerate(me.vertices):
                    n = v.normal; e = n.orthogonal().normalized(); f = n.cross(e); a = 0; ic = 0; p = v.co+n*.025
                    for d in D:
                        q = e*d.x+f*d.y+n*d.z; h = bvh.ray_cast(p, q, R)
                        if h[0] is not None and h[3] > .05:
                            if h[1].dot(q) > 0: ic += 1
                            a += 1-(h[3]/R)**.8*.75
                    sh[i] = max(.34, 1-a/isin*.8); gom[i] = ic > isin*.45 and mat == SKIN
                if any(gom):
                    ko = [[] for _ in sh]
                    for e in me.edges: a, b = e.vertices; ko[a].append(b); ko[b].append(a)
                    for _ in range(3):
                        for i, b in enumerate(gom):
                            if b: q = [sh[j] for j in ko[i] if not gom[j]]; sh[i] = sum(q)/len(q)*.8 if q else .45
                kk = [[] for _ in sh]
                for e in me.edges: a, b = e.vertices; kk[a].append(b); kk[b].append(a)
                for _ in range(3): sh = [(s_*2+sum(sh[j] for j in q)/len(q)*3)/5 if q else s_ for s_, q in zip(sh, kk)]
                if mat == SKIN:
                    for i, v in enumerate(me.vertices):
                        s = v.co.z+u.L/2; y = v.co.y; x = v.co.x
                        for s0, s1, w, f in u.can:
                            if s0+.05 < s < s1-.12 and abs(x-f.x) < w*.93 and T[i] == 1 and y > f.top(s)-w*.6: sh[i] = .16
                        if kur is not None and s > kur-1.6 and y > -9:
                            for q in u.glow:
                                d = math.hypot(x-q[0], y-q[1]); sh[i] *= 1-.22*max(0, 1-(kur-s)/1.6)*(d < q[3]*2)
            idx = {}; ids = []; no = me.corner_normals
            for t in me.loop_triangles:
                for l in t.loops:
                    vi = me.loops[l].vertex_index; n = no[l].vector; key = (vi, round(n.x*60), round(n.y*60), round(n.z*60)); k = idx.get(key)
                    if k is None:
                        k = idx[key] = len(idx); c = me.vertices[vi].co; bv += struct.pack('<hhhbbbB', *(max(-32767, min(32767, round(c[q]/olc))) for q in range(3)), *(max(-127, min(127, round(n[q]*127))) for q in range(3)), max(0, min(255, round(255*max(.1, min(1, sh[vi]*T[vi])))))); bv += b'\0\0'
                    ids.append(k)
            assert len(idx) < 65536, (u.id, len(idx)); bi += struct.pack('<%dH' % len(ids), *ids); out.append([g, mat, nv, len(idx), ni, len(ids)]); nv += len(idx); ni += len(ids)
        M = dict(u.meta, L=u.L, k=olc, p=out, glow=u.glow, ab=u.ab, props=u.props, pyl=u.pyl, ins=u.ins, isik=u.isik, gh=round(-u.yer, 3), mn=[round(a, 2) for a in mn], mx=[round(a, 2) for a in mx], tri=ni//3)
        j = json.dumps(M, separators=(',', ':')).encode(); j += b' '*((4-len(j) % 4) % 4)
        open(os.path.join(yol, u.id+'.bin'), 'wb').write(struct.pack('<4sIII', b'UCAK', len(j), nv, ni)+j+bv+bi)
        for _, _, me, _ in obj: bpy.data.meshes.remove(me)
        return M
