import numpy as np,trimesh,time,sys,fast_simplification as fs
from scipy.spatial import cKDTree
from scipy.ndimage import map_coordinates
from skimage.measure import marching_cubes
t0=time.time()
def noise(P,f,seed,o=4):
    r=np.random.RandomState(seed);out=np.zeros(len(P),np.float32);a=1.
    for k in range(o):
        g=r.rand(32,32,32).astype(np.float32)*2-1;out+=a*map_coordinates(g,(P*f%32).T,order=1,mode='wrap');a*=.5;f*=2.07
    return out
def poly(x,z,V):
    V=np.array(V,np.float32);d=np.full(x.shape,1e9,np.float32);s=np.ones(x.shape,np.float32);j=len(V)-1
    for i in range(len(V)):
        a,b=V[i],V[j];e=b-a;wx,wz=x-a[0],z-a[1];k=np.clip((wx*e[0]+wz*e[1])/(e@e),0,1);d=np.minimum(d,(wx-e[0]*k)**2+(wz-e[1]*k)**2)
        c=np.stack([z>=a[1],z<b[1],e[0]*wz>e[1]*wx]);s=np.where(c.all(0)|(~c).all(0),-s,s);j=i
    return s*np.sqrt(d)
def smax(a,b,k):h=np.clip(.5+.5*(a-b)/k,0,1);return b+(a-b)*h+k*h*(1-h)
def build(name,lo,hi,h,base,cell,off,cr,fine,tris,keep=.01,warp=1.):
    lo,hi=np.array(lo,float),np.array(hi,float);n=np.ceil((hi-lo)/h).astype(int);ax=[lo[i]+np.arange(n[i])*h for i in range(3)];out=np.empty(n,np.float32);rng=np.random.RandomState(len(name)*7+3)
    S=np.array(cell);N=int(np.prod((hi-lo)/S)*1.2);c=rng.rand(N,3)*(hi-lo)*1.06+lo-.03*(hi-lo);T=cKDTree(c/S);of=rng.normal(0,off,N);of[rng.rand(N)<.1]+=off*2.6;ti=rng.normal(0,.11,(N,3))
    S2=S*.3;N2=min(int(np.prod((hi-lo)/S2)*1.1),900000);c2=rng.rand(N2,3)*(hi-lo)*1.04+lo;T2=cKDTree(c2/S2);o2=rng.normal(0,off*.3,N2)
    for a in range(0,n[0],24):
        b=min(a+24,n[0]);P=np.stack(np.meshgrid(ax[0][a:b],ax[1],ax[2],indexing='ij'),-1).astype(np.float32).reshape(-1,3);d=np.full(len(P),9.,np.float32)
        b0=base(P);k=np.abs(b0)<off*4+1.5;d=b0.astype(np.float32);p=P[k]
        if len(p):
            w=np.stack([noise(p,.25/S[0]*1.5,j,2) for j in(5,6,7)],-1)*.16*S[0]*warp;D,I=T.query((p+w)/S,k=2,workers=-1);f=D[:,1]-D[:,0];D2,I2=T2.query((p+w*.4)/S2,k=2,workers=-1)
            d[k]+=of[I[:,0]]+((p-c[I[:,0]])*ti[I[:,0]]).sum(1)+np.clip(1-f/.08,0,1)**1.4*cr+o2[I2[:,0]]+np.clip(1-(D2[:,1]-D2[:,0])/.06,0,1)*cr*.25+noise(p,1.1/h*.25,9,4)*fine
        out[a:b]=d.reshape(b-a,n[1],n[2])
    out[[0,-1]]=1;out[:,-1]=1;out[:,:,[0,-1]]=1
    V,F,_,_=marching_cubes(out,0);V=(V*h+lo).astype(np.float32);F=F[:,::-1].astype(np.int32);full=len(F)
    m=trimesh.Trimesh(V,F,process=False);cc=m.split(only_watertight=False);big=max(len(q.faces) for q in cc);m=trimesh.util.concatenate([q for q in cc if len(q.faces)>keep*big])
    m.export(f'src/{name}_hi.ply')
    V,F=fs.simplify(m.vertices.astype(np.float32),m.faces.astype(np.int32),target_count=tris,agg=8);m=trimesh.Trimesh(V,F);m.export(f'src/{name}.ply');print(name,full,'->',len(F),m.bounds.round(1).tolist(),round(time.time()-t0),flush=True)
TER=[(4,-110),(15,-109),(29,-119),(32,-134),(25,-148),(2,-149),(-6,-132),(-4,-114)]
def island(P):
    x,y,z=P.T;g=noise(P*[1,0,1],.16,21,3);r=np.hypot((x+.3)/10.2,(z-.1)/6.4);top=1.62+g*.34-np.clip(r-.74,0,2)*7.5;r2=np.hypot((x+1)/15.5,(z-.5)/10.5);t1=.75+noise(P*[1,0,1],.2,22,3)*.5-np.clip(r2-.66,0,2)*5.5;r3=np.hypot((x-1)/24,(z+1)/15);t2=-.2+noise(P*[1,0,1],.13,23,3)*.9-np.clip(r3-.6,0,2)*3.
    way=np.hypot((x-13)/6.5,(z+3)/8);t1=np.where(way<1,np.minimum(t1,.25),t1);t2=np.where(way<1,np.minimum(t2,.1),t2);return y-np.maximum(np.maximum(top,t1),t2)
def landing(P):
    x,y,z=P.T;g=noise(P*[1,0,1],.05,31,3);a=poly(x,z,TER)-2.6-np.clip(3.5-y,0,9)*.28;a=smax(a,y-np.where(poly(x,z,TER)<1.2,1.7,3.4)-g*.15,.5)
    c=poly(x,z,[(-17.5,-112),(-14,-102),(-20,-95),(-40,-99),(-62,-116),(-68,-148),(-52,-176),(-24,-175),(-12,-164),(-10,-154),(-17.5,-150)])-np.clip(30-y,0,40)*.2+g*1.2;h=27+g*7-np.clip(np.hypot(x+36,z+136)-14,0,40)*.34;c=smax(c,(y-h)*.8,2.5);return np.minimum(a,c)
U=np.array([np.sin(np.radians(32)),-np.cos(np.radians(32))]);W=np.array([-U[1],U[0]]);E=np.array([14,-146])+U*58
loc=lambda a,b:tuple(E+U*a+W*b)
ATR=[loc(-3,-9),loc(-1,9),loc(12,19),loc(48,20),loc(58,10),loc(59,-9),loc(46,-20),loc(10,-18)]
def atrium(P):
    x,y,z=P.T;g=noise(P*[1,0,1],.05,41,3);a=poly(x,z,ATR)-1.5-np.clip(3.5-y,0,9)*.25;a=smax(a,y-np.where(poly(x,z,ATR)<-1.,1.6,3.3)-g*.12,.5)
    c=poly(x,z,[loc(8,24),loc(30,26),loc(50,25),loc(64,8),loc(74,-20),loc(110,0),loc(90,70),loc(20,70)])-np.clip(24-y,0,30)*.22+g*1.5;h=15+g*6+np.clip((x-80)*.35,0,24);c=smax(c,(y-h)*.8,2.5);return np.minimum(a,c)
RK=np.random.RandomState(5);RS=[(RK.uniform(-34,40),RK.uniform(-98,16),RK.uniform(1.2,4.6)) for _ in range(90)]
PATH=np.array([(8,3),(13,-12),(15,-30),(6,-50),(-5,-68),(-6,-86),(2,-101),(9,-114)])
def dist(p):
    d=9e9
    for a,b in zip(PATH,PATH[1:]):k=np.clip((p-a)@(b-a)/((b-a)@(b-a)),0,1);d=min(d,np.linalg.norm(p-a-(b-a)*k))
    return d
RS=[r for r in RS if dist(np.array(r[:2]))>r[2]+5 and np.hypot(r[0],r[1])>24 and not(r[1]>-4 and abs(r[0])<20)][:22]
def rocks(P):
    x,y,z=P.T;d=np.full(len(P),9.,np.float32)
    for i,(a,b,r) in enumerate(RS):
        an=i*1.7;u=(x-a)*np.cos(an)+(z-b)*np.sin(an);w=-(x-a)*np.sin(an)+(z-b)*np.cos(an);d=np.minimum(d,(np.sqrt((u/1.5)**2+(w/.8)**2+((y+r*.18)*1.5)**2)-r)*.8)
    return d
for k in sys.argv[1:]:
    if k=='island':build('island',(-27,-2.2,-17),(27,3.,17),.14,island,(2.7,1.5,2.2),.23,.34,.05,60000)
    if k=='landing':build('landing',(-76,-3.5,-184),(40,42,-88),.38,landing,(5.2,7.5,4.6),.62,1.,.16,110000)
    if k=='atrium':build('atrium',(20,-3.5,-292),(150,40,-172),.42,atrium,(5.4,7,4.8),.6,1.,.16,80000)
    if k=='rocks':build('rocks',(-42,-1.6,-104),(48,5.5,20),.2,rocks,(1.9,1.5,1.6),.2,.28,.06,42000,keep=.03)
