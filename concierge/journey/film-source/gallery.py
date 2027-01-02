"""The gallery while the camera is there: the parts of the watch float, the silk moves, light runs through the perfume and along the glass.

  python gallery.py <sharp picture 5.webp> <out folder> [pictures]      (a seamless loop of 192 pictures, the part RECT of the picture)
"""
import os,sys
import cv2,numpy as np
src,out=sys.argv[1:3];os.makedirs(out,exist_ok=True);only=[int(v) for v in sys.argv[3].split(',')] if len(sys.argv)>3 else None
N=192;RECT=(.04,.1,.99,.7);Z=1.5;I=cv2.resize(cv2.imread(src),(2400,1350),interpolation=cv2.INTER_AREA);H,W=I.shape[:2]
x0,y0,x1,y1=[int(round(v)) for v in(RECT[0]*W,RECT[1]*H,RECT[2]*W,RECT[3]*H)];I=I[y0:y1,x0:x1].astype(np.float32);h,w=I.shape[:2];yy,xx=np.mgrid[0:h,0:w].astype(np.float32);X,Y=(xx+x0)/Z,(yy+y0)/Z   # X, Y: places on a picture 1600 wide
ss=lambda v:np.clip(v,0,1)**2*(3-2*np.clip(v,0,1));disc=lambda cx,cy,rx,ry,f=1.45:1-ss((np.hypot((X-cx)/rx,(Y-cy)/ry)-1)/(f-1))
# place, size, way (x, y), moment in the loop, times per loop
PARTS=[(195,345,86,108,(-4.5,-2.5),0,1),(290,258,26,16,(-4.5,-2.5),0,1),(238,508,92,54,(-4.5,-2.5),0,1),(315,380,57,86,(1.5,2.6),.18,1),(154,252,22,24,(-3,-5),.35,1),(133,466,11,10,(-4,3),.6,1),(412,350,21,28,(3.2,-3.4),.3,1),
 (383,325,13,26,(2,-4.5),.55,1),(445,360,7,8,(4,-4),.1,2),(383,432,18,31,(1.5,3.4),.45,1),(338,462,13,17,(-2.5,4),.7,1),(357,440,9,20,(0,2.4),.25,1),(428,450,25,62,(4.2,2.2),.05,1),(308,480,10,8,(-3.5,4.5),.85,1),(373,483,7,7,(2,4.5),.4,2),(391,468,6,6,(3,3),.65,2)]
M=[disc(*p[:4]) for p in PARTS];S=np.maximum(1,sum(M));wall=ss((X-84)/14)*ss((470-X)/9)
silk=ss((X-1003)/30)*ss((1150-X)/26)*ss((Y-428)/26)*ss((522-Y)/16)*(1-.85*disc(1128,425,20,45));cloth=ss((I.min(2)-38)/60);cloth=cv2.GaussianBlur(cloth,(0,0),5)
liquid=np.zeros((h,w),np.float32);cv2.fillPoly(liquid,[np.int32([(px*Z-x0,py*Z-y0) for px,py in((1343,362),(1470,350),(1466,470),(1342,474))])],1.);liquid=cv2.GaussianBlur(liquid,(0,0),4)*ss((I[...,2]-I[...,0]-20)/60)
inner=cv2.GaussianBlur(cv2.erode((liquid>.3).astype(np.float32),np.ones((45,45))),(0,0),12)
flask=np.zeros((h,w),np.float32);cv2.fillPoly(flask,[np.int32([(px*Z-x0,py*Z-y0) for px,py in((1335,265),(1446,262),(1446,312),(1412,335),(1484,346),(1482,492),(1310,506),(1302,350),(1368,334),(1337,310))])],1.);flask=cv2.GaussianBlur(flask,(0,0),3)
glass=np.zeros((h,w),np.float32)
for q in(((74,96),(484,280),(486,566),(80,610)),((1206,285),(1566,136),(1556,618),(1206,578)),((514,356),(690,396),(692,522),(520,530)),((982,384),(1190,344),(1184,530),(984,522))):
    a=np.int32([(px*Z-x0,py*Z-y0) for px,py in q]);e=np.zeros((h,w),np.float32);cv2.fillPoly(e,[a],1.);glass=np.maximum(glass,e-cv2.erode(e,np.ones((41,41))))
low=I.min(2);glass=cv2.GaussianBlur(glass,(0,0),3)*np.clip((low-cv2.GaussianBlur(low,(0,0),9)-10)/60,0,1)
r=np.random.default_rng(4);lum=I.min(2)*flask;top=(lum==cv2.dilate(lum,np.ones((31,31))))&(lum>200);star=[(x,y,r.random(),r.integers(1,4)) for y,x in np.argwhere(top)];metal=cv2.GaussianBlur((sum(m for m,p in zip(M,PARTS)).clip(0,1)),(0,0),2)*ss((low-70)/90)
def picture(i):
    t=i/N;dx=np.zeros((h,w),np.float32);dy=dx.copy();c=lambda n,f:np.sin(2*np.pi*(n*t+f))-np.sin(2*np.pi*f)
    for m,p in zip(M,PARTS):k=c(p[6],p[5])*Z*.9;dx+=m*p[4][0]*k;dy+=m*p[4][1]*k
    dx*=wall/S;dy*=wall/S
    u=silk*cloth;a=2*np.pi*(X/46+Y/90-2*t);b=2*np.pi*(X/46+Y/90);dx+=u*2.2*(np.sin(a)-np.sin(b));dy+=u*4.2*(np.cos(a*.5+.6)*0+np.sin(a+1)-np.sin(b+1))
    mx,my=xx-dx,yy-dy
    k=inner*3.4;mx=mx+k*(np.sin(2*np.pi*(Y/58+t))-np.sin(2*np.pi*Y/58));my=my+k*(np.sin(2*np.pi*(X/66-t))-np.sin(2*np.pi*X/66))
    F=cv2.remap(I,mx.astype(np.float32),my.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    wave=.5+.5*np.sin(2*np.pi*((X-1340)/170+(Y-350)/240-t));F=F*(1+liquid[...,None]*(.34*wave**3)[...,None]*np.float32([.7,.95,1.1]))
    for n,f in((0,0.),(1,.5)):   # a soft light walks along the glass and over the metal
        q=((t+f)%1)*1.5-.25;band=np.exp(-((((X/1600+.18*Y/900)-q)/.045)**2));F=F+(glass*band*120)[...,None]*np.float32([1,.98,.94])+(metal*band*42)[...,None]
    for sx,sy,f,n in star:
        p=max(0,np.sin(2*np.pi*(n*t+f)))**10
        if p>.03:
            R=26;s=slice(max(0,sy-R),min(h,sy+R+1)),slice(max(0,sx-R),min(w,sx+R+1));ax,ay=xx[s]-sx,yy[s]-sy;e=np.exp(-(ax**2+ay**2)/9)+.55*np.exp(-np.abs(ax)/7-np.abs(ay)/.9)+.55*np.exp(-np.abs(ay)/7-np.abs(ax)/.9);F[s]+=(e*p*190)[...,None]*np.float32([.8,.93,1])
    return F
edge=(ss(np.minimum(np.minimum(xx,w-1-xx),np.minimum(yy,h-1-yy))/24))[...,None]
for i in only or range(N):F=picture(i);cv2.imwrite(f'{out}/{i+1:04d}.jpg',(I*(1-edge)+F*edge).clip(0,255).astype(np.uint8),[1,96,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
