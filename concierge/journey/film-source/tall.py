"""Tall pictures (1080 x 2400) for upright phones: the sharp original in the middle, extended surroundings above and below, without a visible join.

  python tall.py <originals 1.png ... 8.png> <extended pictures 3.png ... 8.png> <tall.json> <out folder>

tall.json holds the part of every picture a phone shows: a and b from left to right, y and h where the original lies in the extended picture.
Stops 1 and 2 need no extended picture: their sky, water and path are continued here.
"""
import json,sys
import cv2,numpy as np
pics,more,listing,dest=sys.argv[1:5];T=json.load(open(listing));W,H=1080,2400;SH=2160;OFF=(H-SH)//2   # the 1:2 sheet sits in the middle of the taller picture
S=cv2.SIFT_create(9000,contrastThreshold=.01);yy=np.arange(H,dtype=np.float32)[:,None,None]
ss=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
def find(O,y,r=26):   # the row of the join: the largest step that runs along the whole width
    g=cv2.GaussianBlur(O.mean(2),(5,1),0);R=range(int(y)-r,int(y)+r);return max(R,key=lambda k:float(np.mean(np.sqrt(np.abs(g[k+2]-g[k-2])))-.25*np.mean(np.sqrt(np.abs(g[k+8]-g[k+4])))-.25*np.mean(np.sqrt(np.abs(g[k-4]-g[k-8])))))
def half(O,y,far=420):   # everything above row y belongs to the extension
    W=O.shape[1];g=4;step=np.clip(O[y+g:y+g+5].mean(0)-O[y-g-5:y-g].mean(0),-70,70).astype(np.float32);step=cv2.GaussianBlur(step[None],(0,0),3)[0]
    pad=np.pad(step,((W,W),(0,0)),mode='reflect');T=pad.shape[0];F=np.fft.rfft(pad,axis=0);k=2*np.pi*np.fft.rfftfreq(T)[:,None]
    X=O.copy()
    for r in range(y-g+1):
        t=y-g-r+.5
        if t>far*3:continue
        e=np.fft.irfft(F*np.exp(-k*t*.9),T,axis=0)[W:2*W]*np.exp(-(t/far)**2);X[r]=O[r]+e
    for r in range(y-g+1,y+g):
        t=(r-(y-g))/(2*g);X[r]=X[y-g]*(1-t)+O[y+g]*t
    return X,step
def mend(O,y0,y1):
    a=find(O,y0);X,s=half(O,a);b=find(X,y1);V,q=half(X[::-1].copy(),len(O)-1-b);print('rows',a,b,'step',s.mean(0).round(1),q.mean(0).round(1));return V[::-1].copy()
def band(s):
    t=T[str(s)];I=cv2.imread(f'{pics}/{s}.png').astype(np.float32);h,w=I.shape[:2];k=(t['b']-t['a'])*w/W;y0=OFF+t['y']*SH
    M=np.float32([[k,0,t['a']*w+(k-1)/2],[0,k,-y0*k+(k-1)/2]]);I=cv2.GaussianBlur(I,(0,0),max(.01,.45*k-.1)) if k>1.15 else I
    return cv2.warpAffine(I,M,(W,H),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE),y0,y0+h/k
def match(x,y,m):    # bring soft colours of x to y inside the mask m, spread outwards
    f=cv2.resize(m.astype(np.float32),(135,300),interpolation=cv2.INTER_AREA);d=cv2.resize((y-x),(135,300),interpolation=cv2.INTER_AREA)*f[...,None];g=cv2.GaussianBlur(f,(0,0),14)[...,None]+1e-4;r=cv2.GaussianBlur(d,(0,0),14)/g
    return x+cv2.resize(r*np.clip(g*6,0,1),(W,H),interpolation=cv2.INTER_CUBIC)
def outer(s,B,y0,y1):
    if s>2:
        C=cv2.resize(cv2.imread(f'{more}/{s}.png'),(W,SH),interpolation=cv2.INTER_CUBIC);g=cv2.cvtColor(C,cv2.COLOR_BGR2GRAY);b=cv2.cvtColor(B[OFF:OFF+SH].clip(0,255).astype(np.uint8),cv2.COLOR_BGR2GRAY);m=np.zeros_like(b);m[int(y0-OFF)+4:int(y1-OFF)-4]=255
        ka,da=S.detectAndCompute(b,m);kb,db=S.detectAndCompute(g,None);q=[x for x,y in cv2.BFMatcher().knnMatch(da,db,k=2) if x.distance<.75*y.distance];P=np.float32([ka[x.queryIdx].pt for x in q]);Q=np.float32([kb[x.trainIdx].pt for x in q])
        A,ok=cv2.estimateAffine2D(P,Q,method=cv2.RANSAC,ransacReprojThreshold=5,maxIters=9000);print(s,'matches',int(ok.sum()),A.round(3).tolist())
        C=cv2.warpAffine(C.astype(np.float32),A,(W,SH),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REFLECT_101)
        # what is left: a soft bend, so seams meet
        d=cv2.DISOpticalFlow_create(1).calc(cv2.resize(b,None,fx=.5,fy=.5),cv2.resize(cv2.cvtColor(C.clip(0,255).astype(np.uint8),cv2.COLOR_BGR2GRAY),None,fx=.5,fy=.5),None);mm=cv2.resize(m,None,fx=.5,fy=.5).astype(np.float32)/255;d=np.clip(d,-10,10)
        d=cv2.GaussianBlur(d*mm[...,None],(0,0),22)/(cv2.GaussianBlur(mm,(0,0),22)[...,None]+.02);d=cv2.resize(d,(W,SH))*2;gx,gy=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(SH,dtype=np.float32));C=cv2.remap(C,gx+d[...,0],gy+d[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT_101)
        return np.vstack([C[:OFF][::-1],C,C[-OFF:][::-1]])
    out=B.copy();a,b=int(round(y0)),int(round(y1));sky=cv2.resize(cv2.imread(f'{more}/6.png'),(W,SH),interpolation=cv2.INTER_CUBIC).astype(np.float32)[:int(.335*SH),int(.07*W):int(.93*W)]
    if s==1:sky=sky[:,::-1]
    sky=cv2.resize(sky,(W,a+170));sky=np.vstack([sky,sky[-60:]])[:a+170];gr=sky.mean(2,keepdims=True);tint=B[a+4:a+150].mean((0,1));sky=sky*.5+gr*.5;sky=sky*(tint/sky[-170:].mean((0,1)))
    w=ss((a+165-yy[:a+170])/165);out[:a+170]=sky*w+B[:a+170]*(1-w)
    if s==1:   # calm water: mirrored and stretched towards the camera
        y=b-6;src=B[int(y0+(y1-y0)*.80):b-4];k=1.35
        while y<H:
            p=cv2.resize(src[::-1],(W,int(len(src)*k)),interpolation=cv2.INTER_CUBIC);n=min(len(p),H-y);f=min(40,n);w=ss(np.arange(f)/f)[:,None,None];out[y:y+f]=out[y:y+f]*(1-w)+p[:f]*w if y<b else p[:f]*w+np.roll(out[y-f:y],0,0)[::-1]*(1-w);out[y+f:y+n]=p[f:n];y+=n-(40 if y+n<H else 0);src=src[::-1];k*=1.5
    else:      # the stone path: the same ground, closer
        t=T['2'];vx,vy=(.655-t['a'])/(t['b']-t['a'])*W,y0+.47*(y1-y0);
        for k,at in((2.02,b),(2.9,vy+(y1-vy)*2.02)):
            M=np.float32([[1/k,0,vx*(1-1/k)],[0,1/k,vy*(1-1/k)]]);p=cv2.warpAffine(B,M,(W,H),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REFLECT_101);w=ss((yy-(at-120))/110);out=out*(1-w)+p*w
    return out
for s in range(1,9):
    B,y0,y1=band(s);O=outer(s,B,y0,y1);m=((yy>y0+8)&(yy<y1-8)).astype(np.float32)[...,0]*np.ones((1,W),np.float32);O=match(O,B,m) if s>2 else O;O=mend(O,y0,y1) if s in(3,4,5,6,8) else O;f=(y1-y0)*(.10 if s!=4 else .07)
    a=ss((yy-y0-3)/f)*ss((y1-3-yy)/f);X=B*a+O*(1-a)
    dark=1-.62*ss((.17*H-yy)/(.17*H));dark=dark*(1-.72*ss((yy-.80*H)/(.20*H)));X=X*dark
    cv2.imwrite(f'{dest}/tall-{s}.png',X.clip(0,255).astype(np.uint8));T[str(s)]['film']=dict(top=float(y0/H),bottom=float(y1/H))
json.dump(T,open(f'{dest}/tall2.json','w'))
