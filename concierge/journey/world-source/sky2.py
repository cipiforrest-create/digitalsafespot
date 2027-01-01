import cv2,numpy as np
# dark storm sky: store the square root so the webp keeps the dark steps
a=cv2.imread('out/pano.png').astype(np.float32)/255;H,W=a.shape[:2]
wrap=lambda f:(lambda p:f(p)[:,W//4:W//4+W])(np.concatenate([a[:,-W//4:],a,a[:,:W//4]],1))
# sparks that came with the plate
m=cv2.medianBlur((a*255).astype(np.uint8),9).astype(np.float32)/255;y=np.arange(H)[:,None,None]/H;x=np.arange(W)[None,:,None]/W
sp=((a-m).max(2,keepdims=True)>.03)&(y>.68)&((x<.08)|(x>.93));sp=cv2.dilate(sp.astype(np.uint8),np.ones((7,7)))[...,None];sp=cv2.GaussianBlur(sp.astype(np.float32),(0,0),2)[...,None];a=a*(1-sp)+m*sp
# flat band over the horizon: smooth it sideways and give it low, stretched cloud
g=wrap(lambda p:cv2.GaussianBlur(p,(0,0),sigmaX=170,sigmaY=14));r=np.random.default_rng(4);n=np.zeros((H,W),np.float32)
for s,k in((14,.5),(30,.3),(62,.2)):
    q=r.random((max(4,s),s)).astype(np.float32);q=np.concatenate([q,q[:,:4]],1);n+=k*cv2.resize(q,(int(W*(s+4)/s),H),interpolation=cv2.INTER_CUBIC)[:,:W]
fl=cv2.GaussianBlur((np.abs(cv2.Laplacian(cv2.GaussianBlur(a.mean(2),(0,0),2),cv2.CV_32F))),(0,0),40);fl=np.clip(1-fl/np.percentile(fl[:int(H*.6)],30),0,1)[...,None]
k=np.clip((y-.77)/.06,0,1)*cv2.GaussianBlur(fl,(0,0),12)[...,None];b=g*(.62+.72*n[...,None])*(1-.25*np.clip((y-.8)/.2,0,1));a=a*(1-k)+b*k
b=cv2.GaussianBlur(a,(0,0),1.1);d=np.abs(a-b).max(2,keepdims=True);a=b+(a-b)*np.clip((d-.006)/.02,0,1)
cv2.imwrite('t.jpg',cv2.convertScaleAbs(cv2.resize(a,(1900,514))*255,alpha=1.8))
for n_,w,h,q in(('sky.webp',4096,1109,90),('sky-s.webp',2048,555,86)):
    c=np.sqrt(np.clip(cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA),0,1))*255;c=c+r.uniform(-.5,.5,c.shape[:2])[...,None]
    cv2.imwrite('pub/'+n_,c.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
