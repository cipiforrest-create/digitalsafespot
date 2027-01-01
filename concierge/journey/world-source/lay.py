# one layout shared by every script. y is up, -z is the way the journey runs
import numpy as np
v=lambda *a:np.array(a,float)
TH=np.radians(32);U=v(np.sin(TH),0,-np.cos(TH));W=v(np.cos(TH),0,np.sin(TH));S0=v(14,4,-146);CL=58.;E0=S0+U*CL
def L(a,b,y=0):return E0+U*a+W*b+v(0,y,0)          # gallery frame: a along, b across
def C(a,b,y=0):return S0+U*a+W*b+v(0,y,0)          # corridor frame
LIFT=L(52,0);TOP=92.
def cat(P,n,closed=False):
    P=np.array(P,float);A=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[]
    for i in range(1,len(A)-2):
        p0,p1,p2,p3=A[i-1:i+3];d=lambda a,b:np.linalg.norm(b-a)**.5;t0=0;t1=t0+d(p0,p1);t2=t1+d(p1,p2);t3=t2+d(p2,p3)
        for k in range(n):
            t=t1+(t2-t1)*k/n;a1=(t1-t)/(t1-t0)*p0+(t-t0)/(t1-t0)*p1;a2=(t2-t)/(t2-t1)*p1+(t-t1)/(t2-t1)*p2;a3=(t3-t)/(t3-t2)*p2+(t-t2)/(t3-t2)*p3
            b1=(t2-t)/(t2-t0)*a1+(t-t0)/(t2-t0)*a2;b2=(t3-t)/(t3-t1)*a2+(t-t1)/(t3-t1)*a3;o.append((t2-t)/(t2-t1)*b1+(t-t1)/(t2-t1)*b2)
    o.append(P[-1]);return np.array(o)
def even(P,step):
    d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];n=max(2,int(d[-1]/step));s=np.linspace(0,d[-1],n+1);return np.stack([np.interp(s,d,P[:,i]) for i in range(3)],1)
WALK=even(cat([v(8.9,.82,3.4),v(11.6,.86,-3),v(14.6,.9,-14),v(15,.95,-30),v(6,1.0,-50),v(-5,1.1,-68),v(-6,1.7,-86),v(1.5,3.1,-101),v(9,4.0,-112)],16),1.)
WW=2.35
TER=[(4,-110),(15,-109),(29,-119),(32,-134),(25,-148),(2,-149),(-6,-132),(-4,-114)]
def side(P,o):
    T=np.gradient(P,axis=0);T[:,1]=0;T/=np.linalg.norm(T,axis=1)[:,None];N=np.stack([-T[:,2],0*T[:,0],T[:,0]],1);return P+N*o
# the line of light: foot of the stone, left edge of the walkway, round the tablet, corridor, gallery, lift, sky
LINE=even(np.vstack([cat([v(3.75,1.62,2.3),v(4.9,1.98,3.1),v(6.4,1.72,3.2),v(7.0,1.15,2.6)],6),(side(WALK,-WW+.16)+v(0,.06,0))[2:-3],cat([v(8.,4.06,-113.5),v(11.5,4.06,-117.2),v(16.6,4.06,-121),v(19.2,4.06,-127),v(18.2,4.06,-134),v(15.2,4.06,-140.5)],12)[:-1],cat([C(1,1.6,.06),C(20,2.1,.06),C(36,1.8,.06),C(52,.6,.06),L(6,0,.06),L(24,0,.06),L(40,0,.06),L(49,0,.06)],10)[:-1],cat([L(50.6,0,.06),LIFT+v(0,.5,0),LIFT+v(0,4,0),LIFT+v(0,40,0)],8)]),.5)
ST=LIFT*v(1,0,1)+v(0,640,0)                            # centre of the station hub, straight above the lift
SX,SY,SZ=v(1,0,0),v(0,1,0),v(0,0,1)
def H(x,y,z):return ST+v(x,y,z)
HF=-5.2                                                # hall floor, below the hub centre
