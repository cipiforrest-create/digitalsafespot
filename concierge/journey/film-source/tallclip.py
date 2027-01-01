"""The flight for upright phones: every picture gets surroundings above and below that move with the camera.

  python tallclip.py <number 1-7> <pictures of this flight> <folder with tall-N.png and tall2.json> <out folder>

Around a stop the camera steps back until all panels fit on a phone. Above and below the video stands the extended picture of the nearest stop;
it is carried along with the movement of the camera, and everything that leaves the video at the top or bottom stays there a while longer.
"""
import glob,json,os,sys
import cv2,numpy as np
num,src,tall,out=int(sys.argv[1]),*sys.argv[2:5];cv2.setNumThreads(1);os.makedirs(out,exist_ok=True)
FW,FH,MID=864,1920,.45;CW,FR=960,540;TOP,BOT=int(1.45*FR),int(1.75*FR);CH=TOP+FR+BOT
LOOK={1:[(0,.508),(40,.52),(70,.56),(95,.63),(120,.658)],2:[(0,.658),(30,.63),(62,.45),(80,.35),(102,.299)],3:[(0,.299),(26,.31),(40,.46),(52,.5),(66,.43),(86,.4),(134,.383)],
 4:[(0,.383),(26,.38),(38,.33),(54,.44),(72,.48),(84,.52),(108,.5)],5:[(0,.5),(16,.5),(36,.52),(70,.5),(86,.52),(100,.55),(122,.5)],6:[(0,.5),(24,.6),(36,.6),(48,.53),(70,.5),(120,.508)],7:[(0,.508),(48,.5),(94,.502)]}[num]
REST={4:11};T=json.load(open(f'{tall}/tall2.json'));names=sorted(glob.glob(src+'/*.*'));n=len(names);ss=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
def stop(s):
    t=T[str(s)];I=cv2.imread(f'{tall}/tall-{s}.png').astype(np.float32);x,y=np.meshgrid((np.arange(CW)+.5)/CW,(np.arange(CH)+.5-TOP)/FR);f=t['film'];k=(t['b']-t['a'])*CW/1080
    u=((x-t['a'])/(t['b']-t['a'])*1080-.5).astype(np.float32);v=((f['top']+y*(f['bottom']-f['top']))*2400-.5).astype(np.float32);I=I if k>.9 else cv2.GaussianBlur(I,(0,0),.42/k-.2)
    # beside the tall picture: its mirror image, a little softer
    c=cv2.remap(I,u,v,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101);return c,(t['a'],t['b'],f['top'],f['bottom'])
A,ea=stop(num);B,eb=stop(num+1);small=[cv2.resize(cv2.imread(f),(CW,FR),interpolation=cv2.INTER_AREA) for f in names];gray=[cv2.cvtColor(cv2.resize(s,(480,270),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY) for s in small]
# Camera movement from picture to picture, for the upper and the lower half on its own (sky and ground move differently)
dis=cv2.DISOpticalFlow_create(1);gx,gy=np.meshgrid(np.arange(0,480,8),np.arange(0,270,8));move=np.zeros((n-1,2,4))
for i in range(n-1):
    f=cv2.medianBlur(dis.calc(gray[i],gray[i+1],None),5)[gy,gx].reshape(-1,2);p=np.stack([gx,gy],-1).reshape(-1,2).astype(np.float32)
    for h,m in enumerate((p[:,1]<150,p[:,1]>120)):
        M,ok=cv2.estimateAffinePartial2D(p[m],p[m]+f[m],method=cv2.RANSAC,ransacReprojThreshold=1.2);M=M if M is not None else np.eye(2,3)
        c=M@np.array([240,135,1.]);move[i,h]=np.clip([M[0,0],M[1,0],(c[0]-240)*2,(c[1]-135)*2],[.93,-.03,-30,-30],[1.08,.03,30,30])   # zoom, turn and shift of the centre
g=np.exp(-.5*(np.arange(-6,7)/2.2)**2);g/=g.sum();move=np.stack([np.stack([np.convolve(np.pad(move[:,h,k],6,'edge'),g,'valid') for k in range(4)],1) for h in(0,1)],1)
X,Y=np.meshgrid(np.arange(CW,dtype=np.float32),np.arange(CH,dtype=np.float32));WY=ss((np.arange(CH)-TOP-.2*FR)/(.6*FR)).astype(np.float32)[:,None];cx,cy=CW/2,TOP+FR/2
def carry(C,m,back,border=cv2.BORDER_REFLECT_101):
    """Moves the canvas one picture further (or back)."""
    r=[]
    for h in(0,1):
        a,b,dx,dy=m[h]
        if back:r.append((a*(X-cx)-b*(Y-cy)+dx+cx,b*(X-cx)+a*(Y-cy)+dy+cy))
        else:d=a*a+b*b;x,y=X-cx-dx,Y-cy-dy;r.append(((a*x+b*y)/d+cx,(-b*x+a*y)/d+cy))
    return cv2.remap(C,(r[0][0]*(1-WY)+r[1][0]*WY).astype(np.float32),(r[0][1]*(1-WY)+r[1][1]*WY).astype(np.float32),cv2.INTER_CUBIC if C.ndim>2 else cv2.INTER_LINEAR,borderMode=border)
e=np.minimum(np.arange(FR),np.arange(FR)[::-1]);IN=ss((e-2)/26).astype(np.float32)[:,None,None]
def lay(C,i):C[TOP:TOP+FR]=C[TOP:TOP+FR]*(1-IN)+small[i].astype(np.float32)*IN;return C
fwd=[lay(A.copy(),0).clip(0,255).astype(np.uint8)];c=fwd[0].astype(np.float32)
for i in range(n-1):c=lay(carry(c,move[i],False),i+1);fwd.append(c.clip(0,255).astype(np.uint8))
# Backwards the canvas shrinks: where the next stop's picture ends, its edge fades out and the other one stays
m=np.ones((CH,CW),np.float32);m*=ss(np.minimum(np.arange(CH),np.arange(CH)[::-1])/120)[:,None].astype(np.float32);c=lay(B.copy(),n-1);bwd=[None]*n;known=[None]*n;bwd[-1]=c.clip(0,255).astype(np.uint8);known[-1]=(m*255).astype(np.uint8)
for i in range(n-2,-1,-1):
    c=carry(c,move[i],True,cv2.BORDER_REPLICATE);m=carry(m,move[i],True,cv2.BORDER_CONSTANT);c=lay(c,i);m[TOP:TOP+FR]=np.maximum(m[TOP:TOP+FR],IN[...,0]);bwd[i]=c.clip(0,255).astype(np.uint8);known[i]=(m*255).clip(0,255).astype(np.uint8)
from scipy.interpolate import PchipInterpolator
look=PchipInterpolator(*zip(*LOOK))(np.arange(n));la,lb=REST.get(num,1),REST.get(num+1,1);view=[]
yy=(np.arange(FH)+.5)/FH;fx,fy=np.meshgrid(np.arange(FW,dtype=np.float32),np.arange(FH,dtype=np.float32))
for i in range(n):
    t=i/(n-1);r=.34*(n-1);ua=ss((i-la)/r);ub=ss((n-1-i-lb)/r);k=float(ua*ub);a,b,t0,t1=ea if t<.5 else eb
    V=float(np.exp(np.log(b-a)*(1-k)+np.log(MID)*k));x=(a+b)/2*(1-k)+float(look[i])*k;x=min(1-V/2,max(V/2,x));h=.253125/V;c=(t0+t1)/2*(1-k)+.475*k;top=c-h/2;view.append([round(x-V/2,5),round(x+V/2,5),round(top,5),round(top+h,5)])
    w=(ss((t-.30)/.26)*known[i].astype(np.float32)/255)[...,None];O=fwd[i]*(1-w)+bwd[i]*w
    for up in(1,0):   # the same brightness on both sides of the video's edge, fading outwards
        edge=small[i][4:26] if up else small[i][-26:-4];near=O[TOP-16:TOP-2] if up else O[TOP+FR+2:TOP+FR+16];df=cv2.GaussianBlur((edge.mean(0)-near.mean(0))[None].astype(np.float32),(0,0),34,borderType=cv2.BORDER_REPLICATE).clip(-70,70)
        q=np.exp(-np.abs(np.arange(CH)-(TOP if up else TOP+FR))/(.42*FR)).astype(np.float32)[:,None,None];part=slice(0,TOP+20) if up else slice(TOP+FR-20,CH);O[part]+=(df*q)[part]
    far=(np.maximum(TOP-np.arange(CH),np.arange(CH)-TOP-FR)/FR)[:,None,None].astype(np.float32);soft=lambda M,sig:cv2.resize(cv2.GaussianBlur(cv2.resize(M,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),(0,0),sig/4,borderType=cv2.BORDER_REPLICATE),(CW,CH),interpolation=cv2.INTER_CUBIC)
    j=float(ss((k-.08)/.5))
    if j>0:           # while flying the video itself goes on outwards, more and more out of focus: no edge
        idx=np.abs((np.arange(CH)-TOP)*.9);idx=np.where(np.arange(CH)>=TOP+FR,(FR-1)-(np.arange(CH)-TOP-FR)*.9,idx);idx=np.where((np.arange(CH)>=TOP)&(np.arange(CH)<TOP+FR),np.arange(CH)-TOP,idx);idx=np.abs((idx+2*FR)%(2*FR));idx=np.where(idx>FR-1,2*FR-1-idx,idx).clip(0,FR-1)
        R=cv2.remap(small[i].astype(np.float32),X,np.repeat(idx[:,None].astype(np.float32),CW,1),cv2.INTER_LINEAR);M=R
        for sig,d0,wd in((5,.0,.07),(14,.05,.16),(34,.16,.34)):g=ss((far-d0)/wd);M=M*(1-g)+soft(R,sig)*g
        O=O*(1-j)+M*j
    ux=(x-V/2+(fx+.5)/FW*V).astype(np.float32);uy=(((fy+.5)/FH-top)/h).astype(np.float32);o=cv2.remap(O.astype(np.float32),ux*CW-.5,uy*FR+TOP-.5,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT_101)
    d=np.maximum(-uy,uy-1)[:,:1];o*=(1-(.10+.42*k)*ss(d/(.95-.35*k)))[...,None]            # the surroundings stay calmer than the video
    I=cv2.imread(names[i]);s=1920*V/FW;I=cv2.GaussianBlur(I,(0,0),.42*s-.15) if s>1.1 else I;q=cv2.remap(I,ux*1920-.5,uy*1080-.5,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    m=ss((np.minimum(uy,1-uy)-.004)/(.06+.05*k))[...,None];cv2.imwrite(f'{out}/{i+1:04d}.jpg',(o*(1-m)+q*m).clip(0,255).astype(np.uint8),[1,97,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
json.dump(view,open(f'{out}.json','w'));print(num,n,'done',flush=True)
