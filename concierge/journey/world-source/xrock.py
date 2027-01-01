import numpy as np,trimesh,time
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter,zoom,map_coordinates
from skimage.measure import marching_cubes
rng=np.random.RandomState(11);t=time.time();h=.075
lo=np.array([-7.2,-.6,-3.2]);hi=np.array([7.2,15.4,3.2]);n=np.ceil((hi-lo)/h).astype(int);ax=[lo[i]+np.arange(n[i])*h for i in range(3)];P=np.stack(np.meshgrid(*ax,indexing='ij'),-1).astype(np.float32).reshape(-1,3)
def noise(P,f,seed,o=4):
    r=np.random.RandomState(seed);out=np.zeros(len(P),np.float32);a=1.
    for k in range(o):
        g=r.rand(32,32,32).astype(np.float32)*2-1;out+=a*map_coordinates(g,(P*f%32).T,order=1,mode='wrap');a*=.5;f*=2.07
    return out
# two leaning slabs, wider at the foot, like the reference stone
Q=P+np.stack([noise(P,.35,k,3) for k in(1,2,3)],-1)*.16
def slab(Q,a,b,wa,wb,d):
    a,b=np.array(a),np.array(b);u=b-a;L=np.linalg.norm(u);u/=L;v=np.array([-u[1],u[0]]);r=Q[:,:2]-a;s=r@u;w=r@v;k=np.clip(s/L,0,1);W=wa+(wb-wa)*k
    q=np.stack([np.abs(s-L/2)-L/2,np.abs(w)-W,np.abs(Q[:,2])-d],-1);return np.linalg.norm(np.maximum(q,0),axis=1)+np.minimum(q.max(1),0)
A=slab(Q,(-4.1,-1.5),(3.75,14.1),1.75,1.55,1.72);B=slab(Q,(4.3,-1.5),(-4.15,14.5),1.7,1.62,1.95);d=np.minimum(A,B)
# blocky fracture: stretched cells, each block slid and tilted a little
S=np.array([1.15,1.5,1.0]);c=rng.rand(1500,3)*(hi-lo)*1.1+lo-.5;T=cKDTree(c/S);Dk,I=T.query((P+np.stack([noise(P,.9,k,2) for k in(5,6,7)],-1)*.10)/S,k=2,workers=-1);f=Dk[:,1]-Dk[:,0]
off=rng.normal(0,.13,1500);off[rng.rand(1500)<.09]+=.42;tilt=rng.normal(0,.13,(1500,3));d=d+off[I[:,0]]+((P-c[I[:,0]])*tilt[I[:,0]]).sum(1)
cr=np.clip(1-f/.085,0,1);d=d+cr**1.5*.16
c2=rng.rand(16000,3)*(hi-lo)*1.1+lo-.5;D2,I2=cKDTree(c2).query(P,k=2,workers=-1);d+=rng.normal(0,.035,16000)[I2[:,0]]+np.clip(1-(D2[:,1]-D2[:,0])/.05,0,1)*.035
d+=noise(P,1.6,9,5)*.055
v=d.reshape(n).astype(np.float32);v[:,ax[1]<-.45]=1;v[[0,-1]]=1;v[:,-1]=1;v[:,:,[0,-1]]=1
V,F,_,_=marching_cubes(v,0);V=V*h+lo;m=trimesh.Trimesh(V,F[:,::-1],process=False);cc=sorted(m.split(only_watertight=False),key=lambda a:-len(a.faces));m=cc[0];print('x',len(m.vertices),len(m.faces),m.bounds.round(1).tolist(),round(time.time()-t));m.export('src/x.ply')
# light veins: cheapest paths along the block seams on the front and the back face
from skimage.graph import route_through_array
F3=f.reshape(n);Z={}
for side in(1,-1):
    idx=(v<0);k=idx[:,:,::-1] if side>0 else idx;zi=k.argmax(2);has=idx.any(2);z=np.where(side>0,n[2]-1-zi,zi);gx,gy=np.meshgrid(np.arange(n[0]),np.arange(n[1]),indexing='ij');seam=F3[gx,gy,np.clip(z,0,n[2]-1)];seam=gaussian_filter(np.where(has,seam,1),.6)
    cost=.05+np.clip(seam,0,.5)*3+(~has)*50+np.random.RandomState(4).rand(*seam.shape)*.05
    g=lambda p:(int((p[0]-lo[0])/h),int((p[1]-lo[1])/h));C=(0,6.55) if side>0 else(.1,6.4);paths=[]
    ends=[(-3.6,13.2),(3.3,12.9),(-3.55,.2),(3.7,.2),(-1.9,11.9),(2.3,8.2),(-2.9,9.1),(-1.2,2.6),(2.9,4.1),(4.2,11.6)]
    done=[]
    for j,e in enumerate(ends):
        s=C if j<4 else min(done,key=lambda q:(q[0]-e[0])**2+(q[1]-e[1])**2)
        r,_=route_through_array(cost,g(s),g(e),fully_connected=True,geometric=True);r=np.array(r);p=np.stack([ax[0][r[:,0]],ax[1][r[:,1]],ax[2][z[r[:,0],r[:,1]]]+side*.05],-1);p[:,2]=gaussian_filter(p[:,2],1.2,mode='nearest');paths.append((j<4,p[::2]));done+= [tuple(q[:2]) for q in p[::4]]
    Z[side]=paths
np.savez('src/veins.npz',**{f'{"f" if s>0 else "b"}_{j}_{int(a)}':p for s,ps in Z.items() for j,(a,p) in enumerate(ps)});print('veins',sum(len(p) for ps in Z.values() for _,p in ps),round(time.time()-t))
