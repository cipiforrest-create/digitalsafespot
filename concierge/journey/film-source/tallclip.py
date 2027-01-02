"""The flight for upright phones: close to the picture while flying, a step back at every scene, with surroundings above and below that move in perspective.

  python tallclip.py <number 1-7> <pictures of this flight> <folder with the tall pictures 1.png ... 8.png> <out folder> [first last]

While flying the video fills most of the screen. Around a scene the camera steps back until everything fits on a phone. Above and below the video
then stands the tall picture of that scene: how the ground and the sky move from picture to picture is measured in the video, each as a plane,
so the surroundings follow the camera in true perspective and never have to be mirrored.
"""
import glob,os,sys
import cv2,numpy as np
from scipy.interpolate import PchipInterpolator
num,src,tall,out=int(sys.argv[1]),*sys.argv[2:5];cv2.setNumThreads(1);os.makedirs(out,exist_ok=True)
FW,FH,MID=864,1920,.335
# The part of the wide picture a phone shows at each scene and where it lies in the tall picture: the same numbers as TALL in places.ts
TALL=[[.215,.775,.2737,.7259],[.375,.995,.2957,.7044],[.008,.585,.2803,.7193],[.15,.995,.3229,.6226],[.018,.985,.3418,.6037],[.06,.93,.3273,.6182],[.285,.765,.2091,.7364],[.085,.915,.3295,.6345]]
LOOK={1:[(0,.508),(40,.52),(70,.56),(95,.63),(120,.658)],2:[(0,.658),(30,.63),(62,.45),(80,.35),(102,.299)],3:[(0,.299),(13,.33),(30,.4),(60,.49),(95,.5),(125,.45),(150,.42),(180,.42),(197,.43),(225,.45),(240,.42),(255,.383)],
 4:[(0,.383),(30,.38),(44,.41),(52,.45),(59,.4),(70,.38),(80,.44),(98,.48),(110,.5),(134,.5)],5:[(0,.5),(16,.5),(36,.52),(70,.5),(86,.52),(100,.55),(122,.5)],6:[(0,.5),(24,.6),(36,.6),(48,.53),(70,.5),(120,.508)],7:[(0,.508),(48,.5),(94,.502)]}[num]
STOPS={1,3,4,7,8};names=sorted(glob.glob(src+'/*.*'));n=len(names);ss=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
gray=[cv2.cvtColor(cv2.resize(cv2.imread(f),(640,360),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY) for f in names]
ra,rb=[(.34 if s in STOPS else .42)*(n-1) for s in(num,num+1)]
# How the ground (1) and everything above (0) move from picture i to i+1, as planes, in parts of the picture
dis=cv2.DISOpticalFlow_create(1);gx,gy=np.meshgrid(np.arange(4,640,10),np.arange(4,360,8));p=np.stack([gx,gy],-1).reshape(-1,2).astype(np.float32);N=np.diag([1/640,1/360,1.]);step=[]
for i in range(n-1):
    f=cv2.medianBlur(dis.calc(gray[i],gray[i+1],None),5)[gy,gx].reshape(-1,2);r=[]
    for up in(1,0):
        m=p[:,1]<170 if up else p[:,1]>205;S,_=cv2.estimateAffinePartial2D(p[m],p[m]+f[m],method=cv2.RANSAC,ransacReprojThreshold=1.);S=np.vstack([S if S is not None else np.eye(2,3),[0,0,1]])
        H,ok=cv2.findHomography(p[m],p[m]+f[m],cv2.RANSAC,1.);good=H is not None and ok.mean()>.45 and abs(H[2,0])<6e-5 and abs(H[2,1])<2.4e-4
        r.append(N@(H/H[2,2] if good else S)@np.linalg.inv(N))
    step.append(r)
def chain(i,end):   # from picture i to the scene at the start or the end
    r=[]
    for h in(0,1):
        M=np.eye(3)
        if end:
            for q in range(i,n-1):M=step[q][h]@M
        else:
            for q in range(i-1,-1,-1):M=np.linalg.inv(step[q][h])@M
        r.append(M/M[2,2])
    return r
look=PchipInterpolator(*zip(*LOOK))(np.arange(n));P={s:cv2.imread(f'{tall}/{s}.png') for s in(num,num+1)}
X,Y=np.meshgrid((np.arange(FW,dtype=np.float32)+.5)/FW,(np.arange(FH,dtype=np.float32)+.5)/FH)
def around(s,u,v,H,blur):
    a,b,t,e=TALL[s-1];r=[]
    for M in H:
        w=np.maximum(M[2,0]*u+M[2,1]*v+M[2,2],.12);r.append(((M[0,0]*u+M[0,1]*v+M[0,2])/w,(M[1,0]*u+M[1,1]*v+M[1,2])/w))
    k=ss((v-.3)/.4);x=r[0][0]*(1-k)+r[1][0]*k;y=r[0][1]*(1-k)+r[1][1]*k;I=P[s]
    return cv2.remap(I,((x-a)/(b-a)*1080-.5).astype(np.float32),((t+y*(e-t))*2400-.5).clip(0,2399).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101).astype(np.float32)
first,last=(int(sys.argv[5]),int(sys.argv[6])) if len(sys.argv)>6 else (0,n)
for i in range(first,min(n,last)):
    ua,ub=ss(i/ra),ss((n-1-i)/rb);k=float(ua*ub);a,b,t,e=TALL[num-1] if i<(n-1)/2 else TALL[num]
    V=float(np.exp(np.log(b-a)*(1-k)+np.log(MID)*k));x=min(1-V/2,max(V/2,(a+b)/2*(1-k)+float(look[i])*k));h=V*(16/9)*(FH/FW);c=((.5-(t+e)/2)/(e-t)+.5)*(1-k)+.5*k
    u=x-V/2+X*V;v=c-h/2+Y*h;I=cv2.imread(names[i]);s=1920*V/FW;I=cv2.GaussianBlur(I,(0,0),.42*s-.15) if s>1.1 else I
    near,end=(num,False) if i<(n-1)/2 else (num+1,True);w=1-(ua if not end else ub);d=np.maximum(-v,v-1);hh,ww=I.shape[:2]
    # far from a scene: the outermost rows of the picture run on, softer and darker
    small=cv2.resize(cv2.GaussianBlur(cv2.resize(I,(160,90),interpolation=cv2.INTER_AREA).astype(np.float32),(0,0),4.5),(640,360),interpolation=cv2.INTER_CUBIC);O=cv2.remap(small,(u*640-.5).astype(np.float32),(np.where(v<0,-v*.5,np.where(v>1,1-(v-1)*.5,v))*360-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    if w>.002:
        A=around(near,u,v,chain(i,end),0);f=float(ss((w-.12)/.5));away=(n-1-i) if end else i;g=float(ss((away-10)/24))*16;A=cv2.resize(cv2.GaussianBlur(cv2.resize(A,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA),(0,0),g/2),(FW,FH),interpolation=cv2.INTER_LINEAR)*min(1.,g)+A*(1-min(1.,g)) if g>.4 else A   # further away it is only a soft impression
        # the same brightness on both sides of the video's edge, fading outwards
        for up in(1,0):
            y0=int((0-(c-h/2))/h*FH) if up else int((1-(c-h/2))/h*FH)
            if not 24<y0<FH-24:continue
            q=slice(y0+4,y0+24) if up else slice(y0-24,y0-4);edge=cv2.remap(I,(u[q]*ww-.5).astype(np.float32),(v[q]*hh-.5).astype(np.float32),cv2.INTER_LINEAR).astype(np.float32).mean(0);z=slice(y0-22,y0-2) if up else slice(y0+2,y0+22)
            df=cv2.GaussianBlur((edge-A[z].mean(0))[None],(0,0),40,borderType=cv2.BORDER_REPLICATE).clip(-60,60);yy=np.arange(FH);r=np.exp(-np.abs(yy-y0)/(.17*FH)).astype(np.float32);A+=df*r[:,None,None]
        O=O*(1-f)+A*f
    O*=(1-.9*k**.6*ss(d/(.45-.25*k)))[...,None];F=cv2.remap(I,(u*ww-.5).astype(np.float32),(v*hh-.5).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    m=ss((np.minimum(v,1-v)-.004)/(.13+.03*k))[...,None];cv2.imwrite(f'{out}/{i+1:04d}.jpg',(O*(1-m)+F*m).clip(0,255).astype(np.uint8),[1,96,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
print(num,n,'done',flush=True)
