"""The space station while the camera rests: its lamps blink, sunlight runs along the metal, clouds move in the mirrors, the core breathes.

  python station.py <sharp picture 7.webp> <out folder>      (a seamless loop of 192 pictures, the part RECT of the picture)
"""
import os,sys
import cv2,numpy as np
src,out=sys.argv[1:3];os.makedirs(out,exist_ok=True);only=[int(v) for v in sys.argv[3].split(',')] if len(sys.argv)>3 else None
N=192;I=cv2.resize(cv2.imread(src),(2400,1350),interpolation=cv2.INTER_AREA).astype(np.float32);H,W=I.shape[:2];RECT=(.28,.1,.78,.9);r=np.random.default_rng(5);o=np.array([550,150])
poly=lambda *p:np.int32(np.array(p)+o)
MIRROR=[poly((285,180),(390,180),(455,260),(345,263)),poly((350,266),(458,262),(615,455),(497,460)),poly((500,537),(588,537),(465,677),(385,678)),poly((703,545),(812,545),(1050,792),(900,788)),poly((1020,95),(1170,84),(930,326),(815,326)),poly((810,338),(930,336),(822,452),(715,452)),poly((392,682),(497,682),(366,846),(250,842)),poly((968,792),(1055,794),(1108,860),(1022,860))]
EDGE=[((240,157),(515,500)),((415,162),(665,395)),((1182,80),(845,500)),((985,97),(675,395)),((210,862),(515,505)),((385,850),(630,610)),((845,517),(1160,882)),((700,560),(965,872))]
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);ship=np.zeros((H,W),np.uint8)
for a in(((235,150),(420,158),(670,395),(985,92),(1190,76),(850,505),(1168,890),(960,876),(660,605),(385,856),(205,868),(515,503)),):cv2.fillPoly(ship,[poly(*a)],255)
soft=cv2.GaussianBlur(ship,(0,0),3)/255;lum=I.min(2);line=np.clip((lum-cv2.GaussianBlur(lum,(0,0),7)-8)/50,0,1)*soft
# the lamps: small warm points on the ship
t=np.clip(lum-cv2.morphologyEx(lum,cv2.MORPH_OPEN,np.ones((11,11))),0,None)*(cv2.dilate(ship,np.ones((15,15)))>0);peak=(t==cv2.dilate(t,np.ones((31,31))))&(t>95);ys,xs=np.nonzero(peak);order=np.argsort(-t[ys,xs])[:60];lamps=[(xs[k],ys[k],r.uniform(0,6.28),r.integers(1,5),r.random()<.3) for k in order]
glass=[]
for q in MIRROR:
    m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[q],255);d=cv2.distanceTransform(m,cv2.DIST_L2,5);ax=((q[2]+q[3])-(q[0]+q[1]))/2.;ax/=np.hypot(*ax);c=q.mean(0);glass.append((np.clip(d/26,0,1),np.clip(d/3,0,1),ax,c,np.hypot(*(q[3]-q[0]))))
core=np.exp(-(((xx-1214)/95)**2+((yy-650)/78)**2)**2)*np.clip((lum-70)/120,0,1);x0,y0,x1,y1=[int(round(v)) for v in(RECT[0]*W,RECT[1]*H,RECT[2]*W,RECT[3]*H)]
for k in only or range(N):
    p=2*np.pi*k/N;F=I.copy()
    for j,(inner,full,ax,c,L) in enumerate(glass):   # the sky in the mirrors slides along the glass, a veil of light crosses it
        s=15*np.sin(p+j*.9)+5*np.sin(2*p+j);w=inner*s;M=cv2.remap(I,(xx+w*ax[0]).astype(np.float32),(yy+w*ax[1]).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);F=F*(1-full[...,None])+M*full[...,None]
        u=((xx-c[0])*ax[0]+(yy-c[1])*ax[1])/L;u+=.16*((xx-c[0])*-ax[1]+(yy-c[1])*ax[0])/L*3;z=((k/N+j*.137)%1)*3.4-1.7;F+=(np.exp(-((u-z)/.13)**2)*full*26)[...,None]*np.float32([1.,.93,.84])
    for j,(a,b) in enumerate(EDGE):   # sunlight along the metal
        a=np.array(a,float)+o;b=np.array(b,float)+o;v=((k/N+j*.121)%1)*1.7-.35;q=a+(b-a)*v;d=(xx-q[0])**2+(yy-q[1])**2;F+=((np.exp(-d/(2*34**2))*line*170+np.exp(-d/(2*15**2))*line*120))[...,None]*np.float32([.86,.95,1.])*float(np.clip(min(v+.1,1.1-v)*5,0,1))
    for x,y,f,n,hard in lamps:
        v=np.sin(n*p+f);v=(1. if v>.35 else -.55) if hard else v;g=.32*v;a,b=max(0,y-46),max(0,x-46);S=np.s_[a:y+47,b:x+47];d=(xx[S]-x)**2+(yy[S]-y)**2;F[S]*=1+(g*np.exp(-d/60))[...,None];F[S]+=(max(0,v)*(np.exp(-d/22)*80+np.exp(-d/260)*26))[...,None]*np.float32([.62,.84,1.])
    F+=(core*(16+26*np.sin(2*p)))[...,None]*np.float32([.7,.88,1.])+(np.exp(-(((xx-1214)/170)**2+((yy-650)/150)**2))*(5+7*np.sin(2*p)))[...,None]*np.float32([.55,.8,1.])
    cv2.imwrite(f'{out}/{k+1:04d}.jpg',F[y0:y1,x0:x1].clip(0,255).astype(np.uint8),[1,97])
print('RECT',RECT,'pictures',N,'lamps',len(lamps))
