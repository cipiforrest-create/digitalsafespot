import bpy,bmesh,sys,numpy as np
sys.path.insert(0,'../world')
from lay import *
B={}                                                   # material -> [verts, faces]
def add(m,V,F):
    a=B.setdefault(m,[[],[]]);n=len(a[0]);a[0]+=[tuple(map(float,p)) for p in V];a[1]+=[tuple(i+n for i in f) for f in F]
Q=[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)]
def hexa(m,A,Z):add(m,list(A)+list(Z),[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
def box(m,c,s,ux=v(1,0,0),uz=v(0,0,1),uy=v(0,1,0)):
    c=np.array(c,float);a,b,d=ux*s[0]/2,uy*s[1]/2,uz*s[2]/2;hexa(m,[c-a-b+d,c+a-b+d,c+a-b-d,c-a-b-d],[c-a+b+d,c+a+b+d,c+a+b-d,c-a+b-d])
def beam(m,p,q,w,h,up=v(0,1,0)):
    p,q=np.array(p,float),np.array(q,float);t=q-p;l=np.linalg.norm(t);t/=l;s=np.cross(t,up);s/=np.linalg.norm(s);u=np.cross(s,t);box(m,(p+q)/2,(w,h,l),s,-t,u)
def prism(m,P,y0,y1,top=None):
    P=[np.array(p,float) for p in P];a=sum(P[i][0]*P[(i+1)%len(P)][1]-P[(i+1)%len(P)][0]*P[i][1] for i in range(len(P)));P=P if a<0 else P[::-1];n=len(P);y=lambda q,p:q(p) if callable(q) else q
    V=[(p[0],y(y0,p),p[1]) for p in P]+[(p[0],y(y1,p),p[1]) for p in P];add(m,V,[tuple(range(n))[::-1]]);add(top or m,V,[tuple(range(n,2*n))]);add(m,V,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)])
def quad(m,a,b,c,d):add(m,[a,b,c,d],[(0,1,2,3)])
def strip(m,P,sec):                                     # section swept along a path: list of (side, up)
    T=np.gradient(P,axis=0);T[:,1]=0;T/=np.linalg.norm(T,axis=1)[:,None];N=np.stack([-T[:,2],0*T[:,0],T[:,0]],1);k=len(sec);V=[p+n*s+v(0,u,0) for p,n in zip(P,N) for s,u in sec]
    add(m,V,[(i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j) for i in range(len(P)-1) for j in range(k)]);add(m,V[:k],[tuple(range(k))[::-1]]);add(m,V[-k:],[tuple(range(k))])
def rail(P,h=1.05,step=3.2,glass=True):
    P=even(np.array(P,float),step)
    for p in P:box('dark',p+v(0,h/2,0),(.05,h,.05))
    for a,b in zip(P,P[1:]):
        beam('dark',a+v(0,h,0),b+v(0,h,0),.06,.05)
        if glass:quad('glass',a+v(0,.05,0),b+v(0,.05,0),b+v(0,h-.06,0),a+v(0,h-.06,0))
