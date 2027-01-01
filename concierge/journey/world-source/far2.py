# real fjord (Tracy Arm, public elevation data) as a ring of terrain round the journey
import numpy as np,cv2
h=np.load('src/h.npy');m=20.33;O=(803,628);SH,SV=.36,.50     # origin pixel, horizontal / vertical scale
# water: everything in the channel that the data interpolates between the shores
md=h.astype(np.float32)
for _ in range(3):md=cv2.medianBlur(md,5)
h=np.where(np.abs(h-md)>40,md,h).astype(np.float32);c=np.zeros(h.shape,np.uint8);L=np.array([(742,1279),(744,1010),(738,800),(762,700),(786,620),(788,500),(776,410),(806,350),(880,328),(960,345),(1050,390),(1180,378),(1279,370)],np.int32)
cv2.polylines(c,[L],False,1,1);dc=cv2.distanceTransform(1-c,cv2.DIST_L2,5);rng=np.random.RandomState(1);nz=cv2.GaussianBlur(rng.rand(*h.shape).astype(np.float32),(0,0),9);nz=(nz-nz.mean())/nz.std()
w=((dc<27+nz*4)|(cv2.GaussianBlur(h,(0,0),1.5)<48)&(dc<150)|(h<0)).astype(np.uint8);w=cv2.morphologyEx(cv2.morphologyEx(w,cv2.MORPH_OPEN,np.ones((7,7),np.uint8)),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
d=cv2.distanceTransform(1-w,cv2.DIST_L2,5);di=cv2.distanceTransform(w,cv2.DIST_L2,5)
H=np.where(w>0,-8-di*3,np.maximum(h-30,0)*np.clip(d/5,0,1)+d.clip(0,8)*5).astype(np.float32);H=cv2.GaussianBlur(H,(0,0),.8)
A,R=600,200;az=np.linspace(-np.pi,np.pi,A+1);r=55*(4200/55)**np.linspace(0,1,R);a,rr=np.meshgrid(az,r);X=np.sin(a)*rr;Z=-np.cos(a)*rr
px=O[0]+X/SH/m;py=O[1]+Z/SH/m;Y=cv2.remap(H,px.astype(np.float32),py.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)*SV
# fractal detail the 20 m data cannot hold
def ridge(x,y,oct=6):
    o=np.zeros_like(x);am,f=1.,1.
    rng=np.random.RandomState(3)
    for k in range(oct):
        t=cv2.GaussianBlur(np.pad(rng.rand(512,512).astype(np.float32),16,mode='wrap'),(0,0),2.2)[16:-16,16:-16];t=(t-t.mean())/t.std()
        v=cv2.remap(np.pad(t,2,mode='wrap'),((x*f/9)%512).astype(np.float32),((y*f/9)%512).astype(np.float32),cv2.INTER_CUBIC);o+=am*(1-np.abs(v));am*=.52;f*=2.03
    return o
k=np.clip(Y/60,0,1);det=ridge(X*.55,Z*.55);Y=Y+k*det*np.clip(rr*.012,2,16)*.55

# keep the water and the building plots clear
P=np.array([(0,0),(13,-12),(15,-30),(6,-50),(-5,-68),(-6,-86),(2,-101),(9,-114),(14,-146),(45,-195),(71,-238)],float);D=np.full(X.shape,1e9)
for a_,b_ in zip(P,P[1:]):
    e=b_-a_;t=np.clip(((X-a_[0])*e[0]+(Z-a_[1])*e[1])/(e@e),0,1);D=np.minimum(D,np.hypot(X-a_[0]-e[0]*t,Z-a_[1]-e[1]*t))
cap=(D-np.where(X>0,64,40))*.78+np.clip((D-36)*.06,0,9)*(ridge(X*.9+3,Z*.9,4)-.4)
Yb=cv2.GaussianBlur(Y.astype(np.float32),(0,0),3.);k=np.clip((520-rr)/260,0,1);Y=Y*(1-k)+Yb*k;t=np.clip(.5+.5*(cap-Y)/22,0,1);Y=cap*(1-t)+Y*t-22*t*(1-t);Yb=cv2.GaussianBlur(Y.astype(np.float32),(0,0),1.7);Y=Y*(1-k)+Yb*k
Y=Y+np.clip(Y/14,0,1)*(ridge(X*1.3+7,Z*1.3,5)-.6)*np.clip(rr*.008,.8,9);Y=np.where((rr>3300),Y*np.clip((4200-rr)/900,0,1)-8*(1-np.clip((4200-rr)/900,0,1)),Y)
np.savez('src/far.npz',X=X,Y=Y,Z=Z);print('height',Y.min(),Y.max(),'water half width',[round(float(r[np.argmax(Y[:,i]>0)])) for i in (0,75,150,225,300,375,450,525)])
v=cv2.resize(cv2.normalize(H,None,0,255,cv2.NORM_MINMAX).astype(np.uint8),(640,640));cv2.imwrite('t.jpg',np.hstack([v,cv2.resize(w*255,(640,640))]))
