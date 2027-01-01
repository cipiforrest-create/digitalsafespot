import cv2,numpy as np
W,H=6144,1664;E0,E1=-7.5,90.
az=((np.arange(W)+.5)/W*360-180)[None].repeat(H,0).astype(np.float32);el=(E1-(np.arange(H)+.5)/H*(E1-E0))[:,None].repeat(W,1).astype(np.float32)
a=cv2.imread('src/cedar_bridge_sunset_2.jpg').astype(np.float32)/255;h,w=a.shape[:2]
# sun (x~.61 of the picture) turned to azimuth +14
u=((az-14)/360+.612)%1*w;v=(90-np.maximum(el,5.5+1.2*np.sin(np.radians(az*3))))/180*h
b=np.concatenate([a,a[:,:8]],1);s=cv2.remap(b,u,v.astype(np.float32),cv2.INTER_LINEAR)
L=(s@np.array([.114,.587,.299],np.float32));lo=cv2.GaussianBlur(L,(0,0),60)
d=np.clip((L-lo)*1.25+lo*.9,0,1);t=np.clip((d-.30)/.62,0,1);g=t**2.35*.62+.018
cold=np.array([1.30,.98,.72],np.float32);warm=np.array([.82,1.,1.14],np.float32);k=np.clip((g-.22)/.3,0,1)[...,None];wm=(k*np.exp(-((az-14)/38)**2)[...,None])
c=g[...,None]*(cold*(1-wm)+warm*wm)
# clean horizon: haze instead of the photographed ground
hz=cv2.GaussianBlur(np.concatenate([c[int((E1-22)/(E1-E0)*H)]]*1)[None],(0,0),1);r=c[int((E1-24)/(E1-E0)*H):int((E1-17)/(E1-E0)*H)].mean(0);r=np.concatenate([r,r,r])[None];r=cv2.GaussianBlur(r,(0,0),420,borderType=cv2.BORDER_REPLICATE)[0,W:2*W]
r=r*.55+np.array([.150,.118,.088],np.float32)*.55;k=np.clip((17-el)/8,0,1)[...,None];k=k*k*(3-2*k);c=c*(1-k)+r[None]*k
# light break and rays out of the first reference image
P=cv2.imread('../work/src/sky1.png').astype(np.float32)/255;f=800;x=np.tan(np.radians(np.clip(az,-60,60)))*f+1060;y=640-np.tan(np.radians(np.clip(el,0,50)))*f/np.cos(np.radians(np.clip(az,-60,60)))
p=cv2.remap(P,x.astype(np.float32),y.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
m=np.clip(1.25-np.sqrt(((az-3)/36)**2+((el-22)/18)**2),0,.55)/.55;m=(m*m*(3-2*m))[...,None]
c=c*(1-m)+p*1.05*m
# the second break, over the water behind the visitor, from the sixth image
r0=c.copy();Q=cv2.imread('../work/src/sky6.png').astype(np.float32)/255;q=(az-180+540)%360-180;f=900;x=np.tan(np.radians(np.clip(q,-60,60)))*f+1430;y=300-np.tan(np.radians(np.clip(el,-5,40)))*f/np.cos(np.radians(np.clip(q,-60,60)))
p=cv2.remap(Q,x.astype(np.float32),y.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT_101)
m=np.clip(1.3-np.sqrt(((q-0)/24)**2+((el-10)/9)**2),0,.6)/.6;m=(m*m*(3-2*m))[...,None]
c=c*(1-m)+p*.95*m
c=np.clip(c,0,1);z=np.clip((el-70)/20,0,1)[...,None];c=c*(1-z)+c[:200].mean((0,1))*z
o=(c*255+np.random.rand(H,W,1)*.9).clip(0,255).astype(np.uint8);cv2.imwrite('out/pano.png',o);cv2.imwrite('t.jpg',np.roll(cv2.resize(o,(2048,555)),0,1))
