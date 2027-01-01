exec(open('./kit.py').read())
# --- walkway
strip('slate',WALK,[(-WW,0),(WW,0),(WW,-.42),(-WW,-.42)]);strip('dark',WALK,[(WW,.05),(WW+.12,.05),(WW+.12,-.5),(WW,-.5)]);strip('dark',WALK,[(-WW-.12,.05),(-WW,.05),(-WW,-.5),(-WW-.12,-.5)])
rail(side(WALK,WW+.06)[3:])
for p in WALK[10:-12:13]:box('dark',p+v(0,-2.2,0),(.9,3.6,.9))
# --- terrace
prism('dark',TER,3.5,4.,'slate');R=[v(a,4,b) for a,b in TER];rail([R[1]+v(.6,0,0),R[2],R[3],R[4],C(0,3.9)]);rail([R[0],R[7]+v(1,0,1)])
# --- entrance hall: glass front, shard roof
F0,F1=v(.5,4,-113.5),v(6.,4,-147.5);n=12;f=F1-F0;ln=np.linalg.norm(f);fd=f/ln
RA,RB,RC,RD=v(-24,15.5,-154),v(-24,17,-113),v(13.5,10.2,-102),v(17.5,13.2,-153)
def roof(p):                                           # height of the roof plane under (x,z)
    A=np.array([[q[0],q[2],1] for q in(RA,RB,RC,RD)]);return float(np.linalg.lstsq(A,np.array([q[1] for q in(RA,RB,RC,RD)]),rcond=None)[0]@np.array([p[0],p[2],1]))
for i in range(n+1):
    p=F0+f*i/n;h=roof(p)-4;box('dark',p+v(0,h/2,0),(.16,h,.34),uz=np.cross(fd,v(0,1,0)),ux=fd)
    if i<n:
        q=F0+f*(i+1)/n;quad('glass',p,q,v(q[0],roof(q),q[2]),v(p[0],roof(p),p[2]));beam('dark',p+v(0,4.4,0),q+v(0,4.4,0),.1,.1)
P0=v(-16,4,-113.5);h=roof(F0)-4
for a,b,k in((F0,P0,6),):
    for i in range(k+1):
        p=a+(b-a)*i/k;hh=roof(p)-4;box('dark',p+v(0,hh/2,0),(.3,hh,.14))
        if i<k:q=a+(b-a)*(i+1)/k;quad('glass',p,q,v(q[0],roof(q),q[2]),v(p[0],roof(p),p[2]))
prism('granite',[(.5,-113.5),(6,-147.5),(-16,-149),(-16,-113.5)],3.86,4.005)
quad('wall',v(-16,4,-113),v(-16,4,-150),v(-16,17,-150),v(-16,17,-113));quad('wall',v(-16,4,-148.5),v(7,4,-148.5),v(7,16,-148.5),v(-16,16,-148.5))
top=[RA,RB,RC,RD];c=sum(top)/4;up=v(0,1,0)
hexa('roof',[p for p in top],[p+up*(.85 if k!=2 else .12) for k,p in enumerate(top)])
for k in range(5):
    a=v(-13+k*3.6,0,-146+k*.2);b=v(-15.5+k*3.6,0,-116);a[1]=roof(a)-.06;b[1]=roof(b)-.06;beam('lamp',a,b,.09,.05)
beam('lamp',v(RC[0]-1.2,roof(RC)-.03,RC[2]-.9),v(16.3,roof(v(16.3,0,-149))-.03,-149),.07,.04)
for k in range(3):box('wall',v(-9+k*1.5,5.,-122-k*9),(5,1.9,1.1));box('lamp',v(-9+k*1.5,5.97,-122-k*9),(4.6,.03,.1))
# --- the tablet on its plinth
TB=v(11.2,4,-124.6);ty=np.radians(14);tu=v(np.cos(ty),0,np.sin(ty));tn=v(-np.sin(ty),0,np.cos(ty))
hexa('plinth',[TB+tu*a+tn*b for a,b in((-1.5,.6),(1.5,.6),(1.5,-.6),(-1.5,-.6))],[TB+tu*a*.62+tn*b*.62+up*1.0 for a,b in((-1.5,.6),(1.5,.6),(1.5,-.6),(-1.5,-.6))]);box('lamp',TB+up*1.02+tn*.14,(1.75,.04,.05),tu,tn)
# --- glass corridor over the inlet
hw=3.5;H=4.5;a0,a1=C(-2,0),C(CL+1,0)
box('granite',(a0+a1)/2+up*-.1,(2*hw,.2,CL+3),W,-U);box('dark',(a0+a1)/2+up*-.55,(2*hw+.5,.7,CL+3),W,-U);box('roof',(a0+a1)/2+up*(H+.22),(2*hw+.9,.44,CL+3.4),W,-U);box('soffit',(a0+a1)/2+up*(H-.02),(2*hw,.04,CL+3),W,-U)
for s in(-1,1):
    for k in range(21):
        a=k*CL/20;box('dark',C(a,s*hw,H/2),(.24,H,.09),W,-U)
        if k<20:quad('glass',C(a,s*hw),C(a+CL/20,s*hw),C(a+CL/20,s*hw,H),C(a,s*hw,H))
    beam('dark',C(0,s*hw,.12),C(CL,s*hw,.12),.16,.2);beam('dark',C(0,s*hw,1.05),C(CL,s*hw,1.05),.07,.05);beam('lamp',C(1,s*2.5,H-.05),C(CL-1,s*2.5,H-.05),.08,.04)
for a in(16,42):
    for s in(-1,1):beam('dark',C(a,s*2.6,-.8),C(a+s*3,s*1.2,-9),.5,.5)
# --- gallery
G=[L(0,-8),L(0,8),L(12,16),L(44,17),L(49,9),L(49,-9),L(44,-17),L(12,-16)];prism('granite',[(p[0],p[2]) for p in G],3.84,4.)
def gr(a,b):return 8.6+a*.085+abs(b)*.05                # roof height above the floor
ga=[(0,-8),(0,8),(12,16),(44,17),(49,9),(49,-9),(44,-17),(12,-16)]
for (a,b),(a2,b2) in zip(ga,ga[1:]+ga[:1]):
    n=max(1,int(np.hypot(a2-a,b2-b)/3.2));fl=(a,a2)==(0,0) or (a,a2)==(49,49)
    for i in range(n+1):
        t=i/n;aa,bb=a+(a2-a)*t,b+(b2-b)*t
        if fl and abs(bb)<3.3:continue
        h=gr(aa,bb);d=L(a2,b2)-L(a,b);d/=np.linalg.norm(d);box('dark',L(aa,bb,h/2),(.14,h,.3),d,np.cross(d,up))
    for i in range(n):
        t,t2=i/n,(i+1)/n;p,q=(a+(a2-a)*t,b+(b2-b)*t),(a+(a2-a)*t2,b+(b2-b)*t2);y0=4.9 if fl and abs(p[1]+q[1])/2<3.3 else 0;quad('glass',L(*p,y0),L(*q,y0),L(*q,gr(*q)),L(*p,gr(*p)))
        beam('dark',L(*p,4.9),L(*q,4.9),.12,.12)
# roof: two folded wings with a glass spine between them, and a tip over the cliff
for s in(-1,1):
    o=[(-5,2.2),(-2,11),(12,19.5),(45,21),(50.5,11),(50.5,2.2)];P=[L(a,s*b,gr(a,b)+.02) for a,b in o];T=[p+up*(.7 if 0<i<5 else .5) for i,p in enumerate(P)];m=len(P);V=P+T;r=range(m)
    add('soffit',V,[tuple(r) if s>0 else tuple(r)[::-1]]);add('roof',V,[tuple(range(2*m-1,m-1,-1)) if s>0 else tuple(range(m,2*m))]);add('roof',V,[(i,(i+1)%m,m+(i+1)%m,m+i)[::(1 if s<0 else -1)] for i in r])
    for b in(5.5,10,14.5):beam('lamp',L(4+b*.5,s*b,gr(4+b*.5,b)-.04),L(45-b*.1,s*b,gr(45,b)-.04),.09,.05)
for k in range(17):a=-5+k*3.45;beam('dark',L(a,-2.3,gr(a,2)+.4),L(a,2.3,gr(a,2)+.4),.1,.22)
quad('glass',L(-5,-2.2,gr(-5,2)+.55),L(-5,2.2,gr(-5,2)+.55),L(50.5,2.2,gr(50.5,2)+.55),L(50.5,-2.2,gr(50.5,2)+.55))
CASES=[(12,-6.6,1),(17,6.8,-1),(27,-7.4,1),(32,7.4,-1)]
for a,b,s in CASES:                                    # four show cases, turned to the aisle
    c=L(a,b);yw=np.radians(38)*s;n_=-U*np.cos(yw)+W*s*np.sin(abs(yw));n_/=np.linalg.norm(n_);t_=np.cross(up,n_);box('plinth',c+up*.22,(4.0,.44,1.7),t_,n_);box('plinth',c+up*4.05,(4.0,.12,1.7),t_,n_)
    for i in(-1,1):
        for j in(-1,1):box('dark',c+t_*i*1.96+n_*j*.81+up*2.2,(.06,3.6,.06),t_,n_)
    for (i,j),(k,l) in zip([(-1,1),(1,1),(1,-1),(-1,-1)],[(1,1),(1,-1),(-1,-1),(-1,1)]):quad('case',c+t_*i*1.96+n_*j*.81+up*.45,c+t_*k*1.96+n_*l*.81+up*.45,c+t_*k*1.96+n_*l*.81+up*3.98,c+t_*i*1.96+n_*j*.81+up*3.98)
    box('lamp',c+up*3.97,(3.5,.03,.12),t_,n_);box('lamp',c+up*.455+n_*.7,(3.6,.02,.05),t_,n_)
PL=[(21,-3.9),(22.5,11.5),(8,9),(38,-10.5),(39,3.8),(7,-9.5)]
for a,b in PL:box('wall',L(a,b,.35),(2.2,.7,2.2),W,-U);box('soil',L(a,b,.71),(2.,.02,2.),W,-U)
# --- lift: two slim rails, hexagonal glass cabin is drawn live
for s in(-1,1):beam('dark',LIFT+W*s*2.75+v(0,-3,0),LIFT+W*s*2.75+v(0,TOP,0),.28,.28,U)
for k in range(13):
    y=8+k*7
    for s in(-1,1):beam('dark',LIFT+W*s*2.75+v(0,y,0),LIFT+W*s*2.75+U*-1.4+v(0,y,0),.12,.12)
    beam('dark',LIFT-W*2.75+U*1.6+v(0,y,0),LIFT+W*2.75+U*1.6+v(0,y,0),.14,.14)
box('granite',L(50.2,0,-.1),(5.2,.2,3.4),W,-U)
# pillars of light on the shores
PIL=[(v(-52,-1.5,-44),21),(v(58,1.,-58),21)]
for p,h in PIL:box('pillar',p+up*h/2,(1.5,h,1.5));box('wall',p+up*-.6,(3,2.4,3))
