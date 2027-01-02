"""The crystal hall while the camera rests: small lightning leaps out of the cracks of the X, and light runs along the cables to the six glasses.

  python sparks.py <sharp picture 8.webp> <out folder>      (a seamless loop of 192 pictures, the part RECT of the picture)
"""
import os,sys
import cv2,numpy as np
src,out=sys.argv[1:3];os.makedirs(out,exist_ok=True);only=[int(v) for v in sys.argv[3].split(',')] if len(sys.argv)>3 else None
N=192;I=cv2.imread(src).astype(np.float32);H,W=I.shape[:2];RECT=(.09,.07,.91,.93);r=np.random.default_rng(11)
# The cracks: bright and inside the stone
X=np.array([[1032,425],[1165,428],[1215,520],[1265,435],[1370,432],[1300,590],[1385,800],[1262,802],[1210,715],[1155,800],[1042,800],[1140,610]],np.int32);stone=np.zeros((H,W),np.uint8);cv2.fillPoly(stone,[X],255)
lum=I.min(2);crack=np.clip((lum-170)/60,0,1)*(stone>0);crack[:435]=0;ys,xs=np.nonzero(crack>.6);gem=np.zeros((H,W),np.uint8);cv2.fillPoly(gem,[np.int32([[1204,195],[1605,598],[1204,1015],[806,598]])],255)
facet=cv2.GaussianBlur((gem>0).astype(np.float32),(0,0),3)*np.clip(cv2.GaussianBlur(lum,(0,0),6)/110,.12,1.3)*(1-.75*(cv2.GaussianBlur(stone,(0,0),4)/255))
def path(a,b,rough):   # a jagged way from a to b
    p=[np.array(a,float),np.array(b,float)];s=rough*np.hypot(*(p[1]-p[0]))
    while np.hypot(*(p[1]-p[0]))>7:
        q=[p[0]]
        for u,v in zip(p,p[1:]):
            d=v-u;q+=[(u+v)/2+np.array([-d[1],d[0]])/max(1e-6,np.hypot(*d))*r.normal()*s,v]
        p=q;s*=.56
    return np.array(p)
class Bolt:
    def __init__(b,t):
        k=r.integers(len(xs));a=np.array([xs[k],ys[k]],float);c=np.array([1210,605.]);d=a-c;far=np.hypot(*d);d=d/far if far>40 else np.array([np.cos(z:=r.uniform(0,6.28)),np.sin(z)]);w=r.normal()*.75;d=np.array([d[0]*np.cos(w)-d[1]*np.sin(w),d[0]*np.sin(w)+d[1]*np.cos(w)])
        L=r.uniform(130,300);b.t=t;b.life=r.integers(6,10);b.power=r.uniform(.7,1.15);b.ways=[]
        for v in range(3):   # it flickers between slightly different ways
            e=a+d*L*(1+.08*r.normal())+r.normal(size=2)*9;m=path(a,e,.17);w=[(m,1.)]
            for _ in range(r.integers(1,4)):
                j=r.integers(len(m)//4,len(m)-3);u=m[j]-m[max(0,j-6)];g=r.choice([-1,1])*r.uniform(.4,.95);u=np.array([u[0]*np.cos(g)-u[1]*np.sin(g),u[0]*np.sin(g)+u[1]*np.cos(g)]);u=u/max(1,np.hypot(*u));w.append((path(m[j],m[j]+u*L*r.uniform(.2,.5),.2),.55))
            b.ways.append(w)
    def light(b,t):
        k=(t-b.t)%N
        return 0 if k>=b.life else b.power*[.55,1.,.45,.95,.6,.38,.22,.12,.06,.03][k]
    def draw(b,t,S):
        v=b.light(t)
        if v<=0:return
        k=(t-b.t)%N;w=b.ways[(k//2)%3];show=.62 if k==0 else 1
        for m,p in w:
            m=m[:max(2,int(len(m)*show))];n=len(m)-1
            for q in range(n):cv2.line(S,tuple(int(z*8) for z in m[q]),tuple(int(z*8) for z in m[q+1]),float(v*p*(1-.55*q/n)),(4 if q<n*.35 else 3 if q<n*.7 else 2) if p==1 else 2,cv2.LINE_AA,3)
# A rhythm with quiet moments and small bursts
times=[];t=4
while t<N-8:
    for _ in range(r.integers(1,4)):times.append((t+int(r.integers(0,6)))%N)
    t+=int(r.integers(9,24))
bolts=[Bolt(t) for t in times]
# The cables, from the gem to the glass, and the glasses
bez=lambda a,b,c,d:np.array([(1-u)**3*np.array(a)+3*(1-u)**2*u*np.array(b)+3*(1-u)*u*u*np.array(c)+u**3*np.array(d) for u in np.linspace(0,1,90)])
CABLE=[bez((910,490),(820,480),(830,355),(732,353)),bez((868,676),(820,630),(790,612),(735,616)),bez((928,738),(840,760),(830,870),(738,873)),bez((1498,490),(1590,480),(1580,355),(1682,355)),bez((1545,676),(1590,630),(1620,612),(1680,616)),bez((1482,738),(1570,760),(1580,870),(1682,872))]
GLASS=[[(270,200),(708,290),(708,490),(270,462)],[(262,500),(708,532),(708,748),(262,748)],[(288,785),(712,800),(712,990),(288,1012)],[(1702,290),(2140,205),(2140,455),(1702,490)],[(1702,530),(2150,502),(2150,748),(1702,748)],[(1702,800),(2150,786),(2150,1012),(1702,990)]]
mask=[];line=np.clip((lum-150)/70,0,1)
for g in GLASS:
    m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.int32(g)],255);mask.append(cv2.GaussianBlur(m,(0,0),6)/255*line)
start=[10,74,138,42,106,170];blue=np.float32([1.,.90,.80]);x0,y0,x1,y1=[int(round(v)) for v in(RECT[0]*W,RECT[1]*H,RECT[2]*W,RECT[3]*H)]
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
for t in only or range(N):
    F=I.copy();S=np.zeros((H,W),np.float32);flash=0
    for b in bolts:b.draw(t,S);flash=max(flash,min(1,b.light(t)))
    breathe=.5+.5*np.sin(2*np.pi*(t/N*4));S*=(cv2.dilate(gem,np.ones((3,3)))>0)*1+.0
    glow=cv2.GaussianBlur(S,(0,0),4)*2.3+cv2.GaussianBlur(S,(0,0),15)*3.2
    F+=(crack*(18+26*breathe+150*flash)+cv2.GaussianBlur(crack,(0,0),13)*(10+22*breathe+120*flash))[...,None]*blue
    F*=1+(facet*.24*flash)[...,None];F+=(facet*flash*10)[...,None]*blue
    F+=(S*235)[...,None]*np.float32([1.,.97,.93])+(glow*120)[...,None]*np.float32([1.,.74,.52])
    # the floor answers
    R=np.zeros((H,W),np.float32);up=(S+crack*.5*flash)[420:805];R[1040:1040+150]=cv2.resize(up[::-1],(W,150));F+=(cv2.GaussianBlur(R,(0,0),16,sigmaY=12)*190)[...,None]*blue
    for k,c in enumerate(CABLE):
        u=((t-start[k])%N)/30;
        if u<1.25:
            q=c[min(89,int(min(u,1)*89))];d=((xx-q[0])**2+(yy-q[1])**2);near=np.exp(-d/(2*26**2))*(1 if u<1 else max(0,1-(u-1)*4));F+=(near*(line*150+34))[...,None]*np.float32([.96,.97,1.])
        v=((t-start[k]-28)%N)/40
        if v<1:F+=(mask[k]*85*np.sin(np.pi*v)**2)[...,None]*np.float32([1.,.95,.9])
    cv2.imwrite(f'{out}/{t+1:04d}.jpg',F[y0:y1,x0:x1].clip(0,255).astype(np.uint8),[1,97])
print('RECT',RECT,'pictures',N)
