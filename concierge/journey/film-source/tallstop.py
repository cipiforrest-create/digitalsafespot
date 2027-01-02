"""One stop for upright phones: tall picture, distance map and light map.   python tallstop.py <number> <tall folder> <distance .npz> <mask picture> <out folder>"""
import json,sys,cv2,numpy as np
num,tall,dist,mask,out=int(sys.argv[1]),*sys.argv[2:6];ss=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
T=json.load(open(f'{tall}/tall2.json'))[str(num)];I=cv2.imread(f'{tall}/tall-{num}.png');H,W=I.shape[:2];w,h=360,800;f=T['film']
cv2.imwrite(f'{out}/{num}-t.webp',I,[cv2.IMWRITE_WEBP_QUALITY,80])
d=np.load(dist);q=1/np.maximum(d['d'].astype(np.float32),1e-3);sky=cv2.resize(d['s'].astype(np.float32).clip(0,1),(w,h),interpolation=cv2.INTER_AREA);q=cv2.resize(cv2.dilate(q,np.ones((3,3))),(w,h),interpolation=cv2.INTER_AREA)
# Distances are spread over the part with the objects; the ground right before the camera counts as near
y0,y1=int(f['top']*h),int((f['top']+.86*(f['bottom']-f['top']))*h);lo=np.percentile(q,1);hi=np.percentile(q[y0:y1],99.2);z=np.clip((q-lo)/(hi-lo),0,1)**.6
# Water, drifting sky: from the wide picture's map in the middle, from the distance model above, by hand below
m=np.zeros((h,w,3),np.float32);X,Y=np.meshgrid((np.arange(w)+.5)/w,(np.arange(h)+.5)/h);M=cv2.imread(mask).astype(np.float32);k=M.shape[1]/1944
ux=T['a']+X*(T['b']-T['a']);uy=(Y-f['top'])/(f['bottom']-f['top']);b=cv2.remap(M,((ux*1672+136)*k-.5).astype(np.float32),((uy*941+70)*M.shape[0]/1104-.5).astype(np.float32),cv2.INTER_LINEAR)
band=(ss((uy-.0)/.06)*ss((1-uy)/.06))[...,None];m=b*band;water=np.zeros((h,w),np.float32)
if num==1:water=ss((Y-f['bottom']+.07)/.03)
if num in(5,8):water=ss((Y-f['bottom']+.06)/.04)
if num==4:water=ss((Y-f['bottom']+.05)/.05)*ss((X-.46)/.1)
if num==3:water=ss((Y-(.805-.065*ss((X-.3)/.7)))/.02)
m[...,2]=np.maximum(m[...,2],water*255);s=sky if num in(1,2,3,6) else np.zeros_like(sky);m[...,1]=np.maximum(m[...,1]*(1 if num in(4,5) else .6),s*255)
G=cv2.GaussianBlur(cv2.cvtColor(cv2.resize(I,(w,h),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY).astype(np.float32),(0,0),1.1);e=np.hypot(cv2.Sobel(G,-1,1,0),cv2.Sobel(G,-1,0,1))/8
hard=(e>5.5).astype(np.float32);hard=np.maximum(hard,(z>np.percentile(z,60)).astype(np.float32)*(s<.3));hard=cv2.dilate(hard,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(13,13)));hard*=1-.0*s;m[...,1]*=1-np.clip(cv2.GaussianBlur(hard*(s<.9),(0,0),5)*1.5,0,1)
P=cv2.resize(I,(w*2,h*2),interpolation=cv2.INTER_AREA).astype(np.float32)/255;top=P.max(2);lit=np.clip((top-.74)/.2,0,1)*np.clip((.34-(top-P.min(2)))/.12,0,1);lit=cv2.resize(cv2.GaussianBlur(lit,(0,0),2.0),(w,h),interpolation=cv2.INTER_AREA)*1.5
m[...,0]=np.clip(lit,0,1)*255*(1-m[...,1]/255)*(1-m[...,2]/255)
cv2.imwrite(f'{out}/{num}-t-map.webp',m.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,82]);cv2.imwrite(f'{out}/{num}-t-z.webp',cv2.cvtColor((cv2.GaussianBlur(z,(0,0),.9)*255).astype(np.uint8),cv2.COLOR_GRAY2BGR),[cv2.IMWRITE_WEBP_QUALITY,88])
