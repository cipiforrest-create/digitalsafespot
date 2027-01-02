"""Cuts one long flight into the clips between the stops and makes it land on the sharp pictures.

  python cut.py <pictures of the video> <folder with picture-N-*.jpg> <out folder>

The video flies through every stop, but a few pixels beside the original pictures and with slightly other colours.
Around each stop the view is nudged until it lies on the picture, fading out on both sides. In the last few pictures it is also bent a little;
the bend travels with the objects, so straight edges stay straight. The colours follow from stop to stop.
Writes out/<flight>/0001.jpg … and out/stop-7.png.
"""
import glob,os,sys
from concurrent.futures import ThreadPoolExecutor
import cv2,numpy as np
src,pics,out=sys.argv[1:4]
# Stop: picture of the video that fits best. Stop 7 stands differently in the video, so the video itself is the picture there.
STOPS={2:0,3:102,4:236,5:344,6:466,7:586,8:680};FREE={7};REACH=28;BEND=9
REST={4:11}   # the assistant keeps working around her stop (ALIVE in film.ts), so nothing may shift in these pictures
names=sorted(glob.glob(src+'/*.*'));first=cv2.imread(names[0]);H,W=first.shape[:2];S=W/1280
smooth=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
def small(a,w=1280):return cv2.resize(a,(w,w*9//16),interpolation=cv2.INTER_AREA) if a.shape[1]!=w else a
gx,gy=np.meshgrid(np.arange(1280,dtype=np.float32),np.arange(720,dtype=np.float32))
sift=cv2.SIFT_create(6000,contrastThreshold=.015);dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
def nudge(p,f):
    """Where every point of the picture lies in the video picture, and the colour change between them."""
    P,F=(cv2.cvtColor(a,cv2.COLOR_BGR2GRAY) for a in(p,f));(ka,da),(kb,db)=(sift.detectAndCompute(a,None) for a in(P,F))
    m=[x for x,y in cv2.BFMatcher().knnMatch(da,db,k=2) if x.distance<.74*y.distance];a=np.float32([ka[x.queryIdx].pt for x in m]);b=np.float32([kb[x.trainIdx].pt for x in m])
    M,_=cv2.estimateAffine2D(a,b,method=cv2.RANSAC,ransacReprojThreshold=4,maxIters=8000);d=np.dstack([gx*M[0,0]+gy*M[0,1]+M[0,2]-gx,gx*M[1,0]+gy*M[1,1]+M[1,2]-gy]).astype(np.float32);base=d.copy()
    for blur in(20,13,9):   # the rest, from coarse to fine, as a soft bend
        w=cv2.remap(F,gx+d[...,0],gy+d[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);e=dis.calc(cv2.GaussianBlur(P,(0,0),1.2),cv2.GaussianBlur(w,(0,0),1.2),None)
        trust=np.clip(cv2.GaussianBlur(np.abs(cv2.Laplacian(P,cv2.CV_32F)),(0,0),4)/6,.03,1)[...,None];e=np.clip(e,-14,14);e=cv2.GaussianBlur(e*trust,(0,0),blur)/cv2.GaussianBlur(trust,(0,0),blur)[...,None]
        r=(d-base)+e;d=base+np.clip(r,-18,18)
    d=base+cv2.GaussianBlur(d-base,(0,0),4);w=cv2.remap(f,gx+d[...,0],gy+d[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    x=cv2.resize(cv2.GaussianBlur(w,(0,0),5),(160,90)).reshape(-1,3).astype(np.float64)/255;y=cv2.resize(cv2.GaussianBlur(p,(0,0),5),(160,90)).reshape(-1,3).astype(np.float64)/255
    keep=np.abs(x-y).max(1)<.16;x,y=x[keep],y[keep];A=np.hstack([x,np.ones((len(x),1))]);R=np.diag([6.,6.,6.,20.])*len(x)/2000;T=np.linalg.solve(A.T@A+R,A.T@y+R@np.vstack([np.eye(3),np.zeros((1,3))]))
    return base,d-base,T,M
D={};B={};C={};same=np.vstack([np.eye(3),np.zeros((1,3))])
for s,k in STOPS.items():
    if s in FREE:C[s]=same;continue
    p=small(cv2.imread(glob.glob(f'{pics}/picture-{s}-*.jpg')[0]));f=small(cv2.imread(names[k]));D[s],B[s],C[s],M=nudge(p,f);d=D[s]+B[s]
    a=np.clip((cv2.remap(f,gx+d[...,0],gy+d[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).astype(np.float64)/255).reshape(-1,3)@C[s][:3]+C[s][3],0,1).reshape(720,1280,3)*255
    print(f'stop {s} at {k}: moved {np.abs(d).mean():.1f} px, bent {np.abs(B[s]).mean():.1f}, zoom {np.hypot(M[0,0],M[1,0]):.3f}, difference {np.abs(f.astype(float)-p).mean():.1f} -> {np.abs(a-p).mean():.1f}',flush=True)
order=list(STOPS)
def colour(t):
    i=np.clip(np.searchsorted([STOPS[s] for s in order],t,'right')-1,0,len(order)-2);a,b=order[i],order[i+1];k=smooth((t-STOPS[a])/(STOPS[b]-STOPS[a]));return C[a]*(1-k)+C[b]*k
def make(t):
    im=cv2.imread(names[t]);d=np.zeros((720,1280,2),np.float32);moved=False
    for s,f in D.items():
        far=max(0,abs(t-STOPS[s])-REST.get(s,0));w=float(smooth(1-far/REACH))
        if w>0:d+=f*w;moved=True
        w=float(smooth(1-far/BEND))
        if w>0:
            if t!=STOPS[s]:
                a,b=(cv2.cvtColor(small(x,640),cv2.COLOR_BGR2GRAY) for x in(im,cv2.imread(names[STOPS[s]])));m=cv2.resize(cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM).calc(a,b,None),(1280,720),interpolation=cv2.INTER_LINEAR)*2
                m=cv2.GaussianBlur(cv2.medianBlur(m,5),(0,0),3)   # where each object will be at the stop
                d+=cv2.remap(B[s],gx+m[...,0],gy+m[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)*w
            else:d+=B[s]
    if moved:
        if S!=1:d=cv2.resize(d,(W,H),interpolation=cv2.INTER_LINEAR)*S
        x,y=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32));im=cv2.remap(im,x+d[...,0],y+d[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    T=colour(t);im=cv2.transform(im.astype(np.float32),np.hstack([T[:3].T,T[3:].T*255]).astype(np.float32));return im.clip(0,255).round().astype(np.uint8)
def job(a):
    flight,i,t=a;cv2.imwrite(f'{out}/{flight}/{i+1:04d}.jpg',make(t),[cv2.IMWRITE_JPEG_QUALITY,97,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
cv2.setNumThreads(1);todo=[]
for a,b in zip(order,order[1:]):
    os.makedirs(f'{out}/{a}',exist_ok=True);[os.remove(f) for f in glob.glob(f'{out}/{a}/*')];todo+=[(a,i,t) for i,t in enumerate(range(STOPS[a],STOPS[b]+1))]
if len(sys.argv)<5:
    with ThreadPoolExecutor(4) as ex:list(ex.map(job,todo))
for s in FREE:cv2.imwrite(f'{out}/stop-{s}.png',make(STOPS[s]))
print({a:STOPS[b]-STOPS[a]+1 for a,b in zip(order,order[1:])})
