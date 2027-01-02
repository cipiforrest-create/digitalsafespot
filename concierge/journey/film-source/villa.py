"""The penthouse on its glass screen: night falls, stars come out, the rooms go dark and light up again one after the other.

  python villa.py <sharp picture 5.webp>      (writes villa-sheet.jpg)
"""
import sys
import cv2,numpy as np
X0,Y0,X1,Y1=740,510,1060,810
z=lambda *p:[(744+x/2.4,513+y/2.4) for x,y in p]
SCREEN=z((96,76),(650,203),(686,622),(112,640));HOUSE=z((664,200),(600,226),(583,240),(578,264),(540,258),(188,363),(184,388),(298,410),(298,456),(252,458),(196,478),(198,494),(412,520),(414,540),(330,552),(270,572),(215,590),(150,598),(108,645),(700,640))
PANES=[z((300,372),(328,366),(328,470),(300,470)),z((331,364),(349,360),(349,470),(331,470)),z((352,356),(387,346),(387,468),(352,470)),z((390,344),(455,326),(455,467),(390,468)),z((458,324),(533,304),(533,466),(458,467)),z((537,303),(612,316),(612,465),(537,466))]
LAMP=z((420,520),(540,500),(545,560),(520,600),(480,625),(470,560));SMALL=z((580,240),(660,214),(664,282),(600,262))
ss=lambda v:np.clip(v,0,1)**2*(3-2*np.clip(v,0,1))
class Villa:
    def __init__(s,I):
        s.A=A=I[Y0:Y1,X0:X1].astype(np.float32);s.h,s.w=A.shape[:2];s.yy,s.xx=np.mgrid[0:s.h,0:s.w].astype(np.float32);P=s.poly;B=lambda m,r:cv2.GaussianBlur(m,(0,0),r)
        s.screen=B(P(SCREEN),1.2);s.sky=np.clip(P(SCREEN)-P(HOUSE),0,1);marks=ss((A.min(2)-118)/70)*cv2.dilate(s.sky,np.ones((3,3)))*(s.yy+Y0<513+250/2.4);s.marks=B(cv2.dilate(marks,np.ones((2,2))),.4)
        s.calm=A*(1-np.clip(s.marks*1.6,0,1))[...,None]+cv2.inpaint(A.clip(0,255).astype(np.uint8),(s.marks>.06).astype(np.uint8)*255,4,cv2.INPAINT_TELEA).astype(np.float32)*np.clip(s.marks*1.6,0,1)[...,None]
        warm=ss((A[...,2]-A[...,0]+6)/40);s.panes=[B(P(p),.7)*(.45+.55*warm) for p in PANES];s.lamp=B(P(LAMP),4)*warm;s.small=B(P(SMALL),1)*warm
        r=np.random.default_rng(11);s.stars=[(x,y,.35+.65*r.random()**2,r.random(),r.integers(1,4)) for x,y in zip(r.uniform(0,s.w,260),r.uniform(0,(430/2.4),260))]
    def poly(s,p):
        m=np.zeros((s.h*4,s.w*4),np.uint8);cv2.fillPoly(m,[np.int32((np.float32(p)-[X0,Y0])*4)],255);return cv2.resize(m,(s.w,s.h),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    def picture(s,night,rooms,loop=0.,near=0.):
        """night: 0 dusk, 1 night. rooms: how bright each of the six panes, the lamp below and the small house are (1 is the picture itself). loop: a place in a loop for stars and clouds. near: a slow step closer."""
        A=s.calm;X,Y=s.xx,s.yy;l=2*np.pi*loop;drift=cv2.remap(A,(X+s.sky*3.5*np.sin(l)).astype(np.float32),Y,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);sky=cv2.GaussianBlur(s.sky,(0,0),.8)
        F=A*(1-sky[...,None])+drift*sky[...,None];lum=F.mean(2,keepdims=True);dark=(F*.35+lum*.25)*np.float32([1.05,.72,.5])*.62;high=np.clip(1-(Y+Y0-513)/190,0,1)[...,None];dark_sky=F*np.float32([.33,.25,.2])+np.float32([26,15,9])*(.55+.45*high)
        N=dark*(1-sky[...,None])+dark_sky*sky[...,None]
        for x,y,b,f,n in s.stars:
            xi,yi=int(x),int(y)
            if s.sky[yi,xi]<.99:continue
            p=b*(.55+.45*np.sin(2*np.pi*(n*loop+f)))*night;r=.62 if b<.8 else .95;q=slice(max(0,yi-4),yi+5),slice(max(0,xi-4),xi+5);N[q]+=(p*225*np.exp(-((X[q]-x)**2+(Y[q]-y)**2)/(2*r*r)))[...,None]*np.float32([1,.95,.9])
        F=F*(1-night)+N*night;light=np.zeros_like(F)
        for m,v in zip(s.panes+[s.lamp,s.small],rooms):   # every room from dark to bright, whatever the sky does
            F=F*(1-m[...,None])+(A*(.16+.84*min(v,1.))*np.float32([1-.25*(1-min(v,1)),1-.14*(1-min(v,1)),1])*(1+.28*max(0,v-1)))*m[...,None];light+=A*m[...,None]*max(0,v)
        glow=cv2.GaussianBlur(light,(0,0),9)*.34+cv2.GaussianBlur(light,(0,0),26)*.5;F=F+glow*night*np.float32([.55,.8,1])
        sea=sky*ss((Y+Y0-513-500/2.4)/12);rip=.5+.5*np.sin(Y*.95+2.2*np.sin(X*.16+l)+l*2);F=F+(sea*night*np.exp(-((X-96-2.5*np.sin(Y*.5+l))/(7+.13*Y*.3))**2)*rip**2*46)[...,None]*np.float32([.5,.8,1])
        if near>0:
            k=1+.085*near;c=np.float32([900-X0,690-Y0]);M=np.float32([[k,0,c[0]*(1-k)],[0,k,c[1]*(1-k)]]);F=cv2.warpAffine(F,M,(s.w,s.h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
        F=F*(1-s.marks[...,None])+np.maximum(F,s.A)*s.marks[...,None];return s.A*(1-s.screen[...,None])+F*s.screen[...,None]
if __name__=='__main__':
    V=Villa(cv2.imread(sys.argv[1]));o=[1]*8;T=[V.picture(*a) for a in((0,o),(.4,[1,1,.5,0,0,0,.4,1]),(.85,[0]*8,.2,.3),(1,[1.3,1.3,1.1,.4,0,0,0,0],.3,.6),(1,[1.3]*6+[1.5,1.3],.5,1),(.4,[1.1]*8,.8,.4))];T=[cv2.resize(t.clip(0,255).astype(np.uint8),None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC) for t in T];cv2.imwrite('villa-sheet.jpg',np.vstack([np.hstack(T[:3]),np.hstack(T[3:])]))
