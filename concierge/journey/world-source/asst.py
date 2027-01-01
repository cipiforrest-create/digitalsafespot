import cv2,numpy as np
from scipy import ndimage as nd
W_='../work/';u=cv2.imread(W_+'src/u4.png');hh,ww=u.shape[:2];m=np.load(W_+'seg/c4_woman.npy').astype(np.float32)/255;m=m[70:1011,136:1808];m=cv2.resize(m,(ww,hh),interpolation=cv2.INTER_CUBIC);m=np.clip((m-.35)/.4,0,1)
b0=(m>.5).astype(np.uint8);b0=cv2.morphologyEx(b0,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(27,27)));iv,lv,sv,_=cv2.connectedComponentsWithStats(1-b0);b0|=np.isin(lv,[k for k in range(1,iv) if sv[k,4]<9000]).astype(np.uint8);m=np.maximum(m,cv2.GaussianBlur(b0.astype(np.float32),(0,0),1.5));m=np.clip((cv2.GaussianBlur(m,(0,0),5)-.38)/.24,0,1)
n_,l_,s2,_=cv2.connectedComponentsWithStats((m>.5).astype(np.uint8));m*=cv2.dilate((l_==1+np.argmax(s2[1:,4])).astype(np.uint8),np.ones((9,9)));x0,y0,x1,y1=629-20,106-20,2646+20,1882
d=cv2.resize(np.load(W_+'src/d4.npz')['d'].astype(np.float32),(ww,hh))[y0:y1,x0:x1];a=m[y0:y1,x0:x1];c=u[y0:y1,x0:x1].astype(np.float32);b=a>.5
# colour and depth bleed past the outline, so the edge never picks up the corridor behind her
er=nd.binary_erosion(b,iterations=6);ix=nd.distance_transform_edt(~er,return_distances=False,return_indices=True);c=np.where(er[...,None],c,c[tuple(ix)]);core=nd.binary_erosion(b,iterations=14);ix=nd.distance_transform_edt(~core,return_distances=False,return_indices=True);z=nd.median_filter(d[tuple(ix)][::4,::4],9);z=cv2.GaussianBlur(z,(0,0),3)
z0=np.median(z[b[::4,::4]]);f=.5*hh/np.tan(np.radians(26));r=(z-z0)/((x1-x0)/f*z0);print('relief, in widths',r[b[::4,::4]].min(),r[b[::4,::4]].max(),(x1-x0),(y1-y0));r=np.clip(r,-.32,.32)
w,h=1024,int(1024*(y1-y0)/(x1-x0));A=cv2.resize(cv2.GaussianBlur(a,(0,0),1.2),(w,h),interpolation=cv2.INTER_AREA);C=cv2.resize(c,(w,h),interpolation=cv2.INTER_AREA);cv2.imwrite('pub/asst.webp',np.dstack([C,A*255]).clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,86])
Z=cv2.resize(r,(320,int(320*h/w)),interpolation=cv2.INTER_AREA);cv2.imwrite('pub/asst-z.webp',((Z+.32)/.64*255).round().astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,101]);print(w,h)
cv2.imwrite('t.jpg',np.hstack([(C*A[...,None]).astype(np.uint8),cv2.cvtColor(cv2.resize(((Z+.32)/.64*255).astype(np.uint8),(w,h)),cv2.COLOR_GRAY2BGR)]))
