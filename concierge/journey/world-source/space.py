exec(open('./kit.py').read())
hx=lambda r,z,rot=0:[H(r*np.cos(np.radians(60*k+rot)),r*np.sin(np.radians(60*k+rot)),z) for k in range(6)]
def ringband(m,A,B_):n=len(A);add(m,list(A)+list(B_),[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)])
# hub: a deep hexagonal ring you fly through
O1,O2,I1,I2,M1=hx(8.6,2.6),hx(8.6,-3),hx(6.1,2.6),hx(6.1,-3),hx(7.2,3.5)
ringband('frame',O1,O2);ringband('frame',M1,O1);ringband('frame',I1,M1);ringband('frame',I2,I1);ringband('frame',O2,I2)
for r,z in((6.0,2.2),(6.0,-.2),(6.0,-2.6)):
    P=hx(r,z)
    for a,b in zip(P,P[1:]+P[:1]):beam('lamp',a,b,.09,.09,SZ)
for k in range(6):beam('frame',hx(6.0,2.5)[k],hx(6.0,-2.9)[k],.35,.35,SY if k%3 else SX)
# four arms: solar field on one side, mirror glass on the other, truss between
for k in range(4):
    an=np.radians(45+90*k);u=v(np.cos(an),np.sin(an),0);w=v(-np.sin(an),np.cos(an),0)*(1 if k%2==0 else -1);q=lambda a,b,z=0:ST+u*a+w*b+v(0,0,z)
    o=[(6.6,-3.1),(50,-5.4),(57.5,4.6),(11,4.4)];beam('frame',q(7.5,-.2,-.5),q(52.6,-.2,-.5),1.0,1.3,SZ)
    for a,b in zip(o,o[1:]+o[:1]):beam('frame',q(*a),q(*b),.34,.5,SZ)
    cuts=[.02,.30,.62,1.]
    for j,(s0,s1) in enumerate(zip(cuts,cuts[1:])):
        for side,(b0,b1) in enumerate(((-.1,-1),(.1,1))):
            f=lambda s,b:q(*( (6.6+(50-6.6)*s)*(-b if b<0 else 0)+(11+(57.5-11)*s)*(b if b>0 else 0)+(8.6+(53.5-8.6)*s)*(1-abs(b)), (-3.1-2.3*s)*(-b if b<0 else 0)+(4.4+.2*s)*(b if b>0 else 0) ),.12)
            g=.012;P=[f(s0+g,b0),f(s1-g,b0),f(s1-g,b1*.96),f(s0+g,b1*.96)];m='solar' if (side+j+k)%2 else 'mirror'
            n_=np.cross(P[1]-P[0],P[2]-P[0]);P=P if n_[2]>0 else P[::-1];quad(m,*P);quad('back',*[p-v(0,0,.34) for p in P[::-1]]);beam('frame',f(s1,-.96),f(s1,.96),.2,.34,SZ)
    for s in np.linspace(.04,.97,12):
        for b in(-1,1):box('lamp',f(s,b*1.005)+v(0,0,.24),(.13,.13,.08))
# hall behind the hub: floor, ribs, glass all round
R=15.5;N=8;oc=lambda r,y,zc=-18:[H(r*np.sin(np.radians(45*k+22.5)),y,zc+r*np.cos(np.radians(45*k+22.5))) for k in range(N)]
F,T,MID=oc(R,HF),oc(R-2.4,9.6),oc(R+1.6,1.6);add('granite',F+[p-v(0,.6,0) for p in F],[tuple(range(N)),tuple(range(2*N-1,N-1,-1))]+[(i,N+i,N+(i+1)%N,(i+1)%N) for i in range(N)])
for k in range(N):
    beam('frame',F[k],MID[k],.75,1.0);beam('frame',MID[k],T[k],.75,1.0);j=(k+1)%N;beam('frame',T[k],T[j],.6,.7);beam('frame',F[k]+up*.2 if 0 else F[k]+v(0,.2,0),F[j]+v(0,.2,0),.5,.4);beam('frame',T[k],H(0,11.4,-18),.34,.5)
    d=(H(0,0,-18)-F[k])*v(1,0,1);d/=np.linalg.norm(d);beam('lamp',F[k]+d*.66+v(0,.3,0),MID[k]+d*.66,.1,.06);beam('lamp',MID[k]+d*.66,T[k]+d*.62,.1,.06)
    if k not in(0,7):quad('glass',F[k],F[j],MID[j],MID[k]);quad('glass',MID[k],MID[j],T[j],T[k])
    if k in(0,7):pass
# front wall round the opening
for s in(-1,1):quad('wall',H(s*8.4,HF,-3),H(s*15.5*np.sin(np.radians(22.5)),HF,-18+15.5*np.cos(np.radians(22.5))),H(s*8,9,-5),H(s*7.6,5,-3))
for k,(r,h) in enumerate(((5.2,.14),(4.3,.3),(3.2,.44))):
    n=48;c=H(0,HF,-18);V=[c+v(r*np.cos(a),0,r*np.sin(a)) for a in np.linspace(0,2*np.pi,n,endpoint=False)];add('plinth',V+[p+v(0,h,0) for p in V],[tuple(range(2*n-1,n-1,-1))]+[(i,(i+1)%n,n+(i+1)%n,n+i)[::-1] for i in range(n)])
    X_=[c+v((r-.16)*np.cos(a),h+.015,(r-.16)*np.sin(a)) for a in np.linspace(0,2*np.pi,n,endpoint=False)];Y_=[c+v((r-.23)*np.cos(a),h+.015,(r-.23)*np.sin(a)) for a in np.linspace(0,2*np.pi,n,endpoint=False)];ringband('lamp',Y_,X_)
CR=H(0,1.3,-18)
MODS=[(s*7.7,y,-17.2+abs(y-1.3)*.12) for s in(-1,1) for y in(4.75,1.3,-2.15)]
