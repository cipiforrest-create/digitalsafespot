# turns the baked scene into the files the page loads
import numpy as np,json,gzip,sys,cv2,os
sys.path.insert(0,'../world')
from lay import *
import fast_simplification as fs
from scipy.spatial import cKDTree
SMALL=len(sys.argv)>1 and sys.argv[1]=='s';OUT='pub/'+('world-s' if SMALL else 'world');M=[];BL=[];off=0
enc=lambda c:np.clip((np.log2(np.maximum(c,0)+2**-10)+10)/14*255,0,255).round().astype(np.uint8)
def put(a):
    global off
    b=a.tobytes();o=off;BL.append(b);off+=len(b);p=(-off)%4
    if p:BL.append(b'\0'*p);off+=p
    return o
def emit(name,mat,V,N,I,C=None,UV=None,org=(0,0,0)):
    V=np.asarray(V,np.float64)-np.array(org);I=np.asarray(I).reshape(-1);u,first,inv=np.unique(I,return_index=True,return_inverse=True);od=np.argsort(first);rk=np.empty(len(od),int);rk[od]=np.arange(len(od));k=u[od];I=rk[inv];V,N=V[k],np.asarray(N)[k]
    lo,hi=V.min(0),V.max(0);s=np.maximum(hi-lo,1e-6);q=((V-lo)/s*65535).round().astype(np.uint16);N=N/np.maximum(np.linalg.norm(N,axis=1),1e-9)[:,None]
    dl=lambda a,t:np.diff(a.astype(np.int64),axis=0,prepend=0).astype(t)               # wraps on purpose: the page adds it up again
    m=dict(name=name,mat=mat,n=len(V),i=len(I),lo=[round(float(x),4) for x in lo],s=[round(float(x),4) for x in s],p=[put(dl(q[:,a],np.uint16)) for a in range(3)],nr=put((N*127).round().astype(np.int8).T.copy()),ix=put(dl(I,np.int32).astype(np.int32)))
    if C is not None:m['c']=put(dl(enc(C[k]).astype(int),np.uint8).T.copy())
    if UV is not None:m['uv']=[put(dl((np.clip(UV[k][:,a],0,1)*65535).round(),np.uint16)) for a in range(2)]
    M.append(m);print(name,mat,len(V),len(I)//3)
def welded(z,col=None,uv=None):
    li,tl=z['li'],z['tl'];nq=(z['nr']*60).round().astype(int);K=[li[:,None],nq]
    if uv is not None:K.append((uv*8192).round().astype(int))
    _,f,inv=np.unique(np.concatenate(K,1),axis=0,return_index=True,return_inverse=True);inv=inv.reshape(-1);return z['co'][li[f]],z['nr'][f],inv[tl],(col[li[f]] if col is not None else None),(uv[f] if uv is not None else None)
def normals(V,F):
    a,b,c=V[F[:,0]],V[F[:,1]],V[F[:,2]];n=np.cross(b-a,c-a);o=np.zeros_like(V);[np.add.at(o,F[:,k],n) for k in range(3)];return o
def rock(name,src,mat,tri,org=(0,0,0),parts=1,tf=None):
    z=np.load(f'out/{src}.npz');V,F,C=z['co'],z['li'][z['tl']],z['col']
    sp=f'src/{name}_s.ply'
    if SMALL and os.path.exists(sp):
        import trimesh;m=trimesh.load(sp,process=False);V2,F2=np.asarray(m.vertices),np.asarray(m.faces);d,i=cKDTree(V).query(V2,k=3,workers=-1);w=1/(d+1e-4);C=(C[i]*w[...,None]).sum(1)/w.sum(1)[:,None];V,F=V2,F2
    elif len(F)>tri*1.02:
        V2,F2=fs.simplify(V.astype(np.float32),F.astype(np.int32),target_count=tri,agg=7);d,i=cKDTree(V).query(V2,k=3,workers=-1);w=1/(d+1e-4);C=(C[i]*w[...,None]).sum(1)/w.sum(1)[:,None];V,F=V2,F2
    n=normals(V,F)
    if tf:V,n=tf(V,n)
    if parts==1:emit(name,mat,V,n,F,C,org=org);return
    c=V[F].mean(1);a=((np.arctan2(c[:,0],-c[:,2])/2/np.pi+1)%1*parts).astype(int)
    for k in range(parts):
        if (a==k).any():emit(f'{name}{k}',mat,V,n,F[a==k],C,org=org)
t=(lambda a,b:b if SMALL else a)
rock('x','x_lo','x',t(72000,26000));rock('island','island','rock',t(60000,18000));rock('rocks','rocks','rock',t(38000,11000));rock('landing','landing','rock',t(120000,36000));rock('atrium','atrium','rock',t(84000,24000));rock('far','far','far',t(200000,70000),parts=8)
z=np.load('out/dark.npz');V,N,I,C,_=welded(z,z['col']);a=V[I].mean(1);b=(a[:,2]<-145).astype(int)+(a[:,2]<-197).astype(int)
for k in range(3):emit(f'dark{k}','metal',V,N,I[b==k],C)
def lm(src,lmname,org=(0,0,0),dy=0):
    z=np.load(f'out/{src}.npz');V,N,I,_,UV=welded(z,uv=z['uv'])
    for k,m in enumerate(z['mats']):
        if (z['tm']==k).any():emit(f'{src}-{m}',str(m)+':'+lmname,V,N,I[z['tm']==k],UV=UV,org=org)
    L=np.load(f'out/{src}_dn.npy').astype(np.float32)[::-1];a=z['lm'][::-1,:,3]>0;e=(np.log2(np.maximum(L,0)+2**-10)+10)/14
    f=e.astype(np.float32)
    pass
    s=f.shape[0]//(2 if SMALL else 1);f=cv2.resize(f,(s,s),interpolation=cv2.INTER_AREA);cv2.imwrite(f'pub/{lmname}{"-s" if SMALL else ""}.webp',(f[:,:,::-1]*255+.5).clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,93]);print('lightmap',lmname,L.max(),np.median(L[a]))
lm('arch','lm-a')
O=tuple(ST)
if os.path.exists('out/hall.npz'):
    lm('hall','lm-h',org=O);z=np.load('out/frame.npz');V,N,I,C,_=welded(z,z['col']);emit('frame','frame',V,N,I,C,org=O)
    for k in('solar','mirror','back'):
        z=np.load(f'out/{k}.npz');V,N,I,_,_=welded(z);emit(k,k,V,N,I,org=O)
    z=np.load('out/space_raw.npz')
    for k in('lamp','glass'):
        V,F=z[k+'_v'],z[k+'_f'];I=np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]]);emit('s-'+k,k,V,normals(V,I),I,org=O)
B={};exec(open('kit.py').read().replace('import bpy,bmesh,sys,numpy as np','import sys'));exec(open('arch.py').read().split('\n',1)[1])
for k in('lamp','pillar','glass'):
    V,F=np.array(B[k][0]),B[k][1];I=np.array([(f[0],f[i],f[i+1]) for f in F for i in range(1,len(f)-1)]);V2=V[I].reshape(-1,3);I2=np.arange(len(V2)).reshape(-1,3);n=np.cross(V2[1::3]-V2[::3],V2[2::3]-V2[::3]).repeat(3,0);emit(k,k,V2,n,I2)
W_=dict(line=[[round(float(x),3) for x in p] for p in LINE],veins=[])
ve=np.load('src/veins.npz')
for k in ve.files:W_['veins'].append(dict(w=1 if k.endswith('_1') else .45,p=[[round(float(x),3) for x in p] for p in ve[k]]))
CR=ST+v(0,1.3,-18);MODS=[(s*7.7,y,-17.2+abs(y-1.3)*.12) for s in(-1,1) for y in(4.75,1.3,-2.15)]
W_.update(st=[round(float(x),3) for x in ST],lift=[round(float(x),3) for x in LIFT],s0=S0.tolist(),e0=[round(float(x),4) for x in E0],u=U.tolist(),w=W.tolist(),top=TOP,cl=CL,hf=HF,cases=[[round(float(x),3) for x in L(a,b)]+[s] for a,b,s in CASES],plants=[[round(float(x),3) for x in L(a,b,.72)] for a,b in PL],tablet=[round(float(x),3) for x in TB],core=[round(float(x),3) for x in CR-ST],mods=[[round(float(x),3) for x in m] for m in MODS])
h=json.dumps(dict(v=2,meshes=M,**W_),separators=(',',':')).encode();h+=b' '*((-len(h))%4);raw=len(h).to_bytes(4,'little')+h+b''.join(BL);g=gzip.compress(raw,9,mtime=0);open(OUT+'.bin','wb').write(g);print('bin',len(raw)//1000,'->',len(g)//1000,'KB')
