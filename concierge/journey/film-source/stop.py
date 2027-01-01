"""One stop: the still picture at full sharpness, its distance map and its light map.

  python stop.py <number 1-8> <picture 2x> <distance .npz> <mask picture> <front picture> <media folder>

The distance, mask and front pictures cover 1944 x 1104 pixels, 136 and 70 more than the picture on its left and top.
Mask: red is water, green is sky and mist. Front: white where something stands before them and has to keep still.
"""
import sys,cv2,numpy as np
num,pic,dist,mask,front,out=sys.argv[1:7]
I=cv2.imread(pic)
for s,w,q in(('',2400,80),('-s',1280,78)):cv2.imwrite(f'{out}/{num}{s}.webp',cv2.resize(I,(w,round(w*9/16)),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,q])
W,H=640,360
def crop(a):
    k=a.shape[1]/1944;x,y=np.meshgrid((np.arange(W)+.5)/W*1672+136,(np.arange(H)+.5)/H*941+70);return cv2.remap(a,(x*k-.5).astype(np.float32),(y*a.shape[0]/1104-.5).astype(np.float32),cv2.INTER_LINEAR)
z=np.load(dist)['d'].astype(np.float32);q=1/np.maximum(z,1e-3);q=crop(cv2.dilate(q,np.ones((5,5))));lo,hi=np.percentile(q,[1,98.5]);q=np.clip((q-lo)/(hi-lo),0,1)**.6
m=crop(cv2.imread(mask).astype(np.float32));still=1-cv2.GaussianBlur(crop(cv2.dilate(cv2.imread(front,0),np.ones((7,7))).astype(np.float32)),(0,0),1.2)/255;m[...,1]*=still;m[...,2]*=still
# Only soft things drift: keep away from ridges, roofs and anything in front, or they would show twice
g=cv2.GaussianBlur(cv2.cvtColor(cv2.resize(I,(W,H),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY).astype(np.float32),(0,0),1.1);e=np.hypot(cv2.Sobel(g,-1,1,0),cv2.Sobel(g,-1,0,1))/8
hard=np.maximum((e>4.2).astype(np.float32),1-still);hard=cv2.dilate(hard,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15)));m[...,1]*=1-np.clip(cv2.GaussianBlur(hard,(0,0),5)*1.5,0,1)
# Lines of light: the brightest, colourless pixels outside the sky, with a little of their glow
P=cv2.resize(I,(W*2,H*2),interpolation=cv2.INTER_AREA).astype(np.float32)/255;hi=P.max(2);lit=np.clip((hi-.74)/.2,0,1)*np.clip((.34-(hi-P.min(2)))/.12,0,1);lit=cv2.resize(cv2.GaussianBlur(lit,(0,0),2.2),(W,H),interpolation=cv2.INTER_AREA)*1.5
m[...,0]=np.clip(lit,0,1)*255*(1-m[...,1]/255)*(1-m[...,2]/255)   # OpenCV order: blue, green, red
cv2.imwrite(f'{out}/{num}-map.webp',m.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,82]);cv2.imwrite(f'{out}/{num}-z.webp',cv2.cvtColor((cv2.GaussianBlur(q,(0,0),1.1)*255).astype(np.uint8),cv2.COLOR_GRAY2BGR),[cv2.IMWRITE_WEBP_QUALITY,88])
