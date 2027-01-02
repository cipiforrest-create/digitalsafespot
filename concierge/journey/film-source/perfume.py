"""The perfume on the big glass screen: the crystal stopper lifts off and swings aside, a fine mist rises, the bottle closes again.

  python perfume.py <sharp picture 5.webp> <lama.onnx>      (writes perfume-sheet.jpg)
"""
import sys
import cv2,numpy as np
X0,Y0,X1,Y1=1800,290,2370,830
CAP=[(2003,442),(2019,424),(2044,404),(2070,400),(2139,391),(2168,409),(2168,437),(2148,455),(2122,467),(2117,461),(2104,456),(2098,457),(2076,457),(2066,459),(2057,466),(2050,475),(2022,480),(2004,467)]
STEM=(2070,412,2104,460);LIQUID=[(2014,543),(2205,525),(2199,705),(2013,711)];UP=np.float32([20,-50]);ASIDE=np.float32([82,8])
ss=lambda v:np.clip(v,0,1)**2*(3-2*np.clip(v,0,1))
class Perfume:
    def __init__(s,I,lama):
        import onnxruntime as ort
        s.A=A=I[Y0:Y1,X0:X1].astype(np.float32);s.h,s.w=h,w=A.shape[:2];s.yy,s.xx=np.mgrid[0:h,0:w].astype(np.float32);S=ort.InferenceSession(lama);P=lambda p,g=0:s.poly(p,g)
        s.cap=cv2.GaussianBlur(P(CAP),(0,0),.6);n=512;y,x=0,20;m=(P(CAP,6)>.02).astype(np.float32)[y:y+n,x:x+n];m[(s.yy[y:y+n,x:x+n]+Y0>466)&(np.abs(s.xx[y:y+n,x:x+n]+X0-2086)<36)]=0
        o=S.run(None,{'image':(A[y:y+n,x:x+n][...,::-1]/255).transpose(2,0,1)[None].astype(np.float32).copy(),'mask':m[None,None]})[0][0].transpose(1,2,0)[...,::-1]
        # behind the stopper there is only dark glass: the filled picture, calmed
        calm=(1-P([(2044,456),(2126,456),(2128,530),(2042,530)],9)[y:y+n,x:x+n])*(1-P([(1965,560),(2012,514),(2190,498),(2224,526),(2226,738),(1966,758)],6)[y:y+n,x:x+n]);o=cv2.GaussianBlur(o.astype(np.float32)*calm[...,None],(0,0),9)/(cv2.GaussianBlur(calm,(0,0),9)[...,None]+1e-3);r=np.random.default_rng(2);o+=cv2.GaussianBlur(r.normal(0,1.8,(n,n,1)).astype(np.float32),(0,0),.7)[...,None];k=cv2.GaussianBlur(cv2.dilate(m,np.ones((3,3))),(0,0),1.3)[...,None];s.bare=A.copy();s.bare[y:y+n,x:x+n]=A[y:y+n,x:x+n]*(1-k)+o*k
        # the spray head, made from the gold stem that shows through the crystal
        a,b,c,d=STEM;t=A[b-Y0:d-Y0,a-X0:c-X0];nw,nh=24,34;t=cv2.resize(t[6:],(nw,nh),interpolation=cv2.INTER_AREA);u=np.linspace(-1,1,nw)[None];t=t*(.78+.5*np.exp(-((u+.35)/.28)**2))[...,None];al=np.ones((nh*4,nw*4),np.uint8)*0;cv2.rectangle(al,(4,14),(nw*4-5,nh*4),255,-1);cv2.ellipse(al,(nw*2,16),(nw*2-4,12),0,0,360,255,-1);al=cv2.resize(al,(nw,nh),interpolation=cv2.INTER_AREA)/255.
        top=np.zeros((nh*4,nw*4),np.uint8);cv2.ellipse(top,(nw*2,16),(nw*2-6,10),0,0,360,255,-1);top=cv2.resize(top,(nw,nh),interpolation=cv2.INTER_AREA)[...,None]/255.;t=t*(1-top)+np.float32([96,150,196])*top;hole=np.exp(-((np.mgrid[0:nh,0:nw][1]-6)**2/5+(np.mgrid[0:nh,0:nw][0]-13)**2/7))[...,None];t=t*(1-hole*.9)
        y,x=430-Y0,2087-nw//2-X0;q=s.bare[y:y+nh,x:x+nw];s.bare[y:y+nh,x:x+nw]=q*(1-al[...,None])+t*al[...,None]
        # the collar stays in front of the spray head
        front=P([(2050,463),(2064,457),(2112,457),(2122,463),(2124,520),(2048,520)]);front=cv2.GaussianBlur(front*ss((s.yy+Y0-455)/5),(0,0),.7)[...,None]*(1-cv2.GaussianBlur(P(CAP),(0,0),1.)[...,None]);s.bare=s.bare*(1-front)+A*front
        # seen from below, the stopper has a gold socket
        s.top=A.copy();rim=lambda rx,ry,dy=0:s.oval((2086,463+dy),rx,ry,-7);body=rim(36,11);edge=rim(33,8.5,1);gold=np.float32([70,128,186])*(.55+.9*np.exp(-((s.xx+X0-2070)/13)**2)+.35*np.exp(-((s.xx+X0-2110)/6)**2))[...,None];s.top=s.top*(1-body[...,None])+gold*body[...,None];s.top=s.top*(1-edge[...,None])+np.float32([22,34,46])*edge[...,None];s.cap=np.maximum(s.cap,body)
        s.screen=cv2.GaussianBlur(P([(1862,428),(2330,232),(2312,1010),(1826,960)]),(0,0),9)
        s.nozzle=np.float32([2081-X0,443-Y0]);s.c=np.float32([2086-X0,436-Y0]);liq=cv2.GaussianBlur(P(LIQUID),(0,0),4);s.inner=cv2.GaussianBlur(cv2.erode(P(LIQUID),np.ones((67,67))),(0,0),15);s.liquid=liq*ss((A[...,2]-A[...,0]-20)/60);s.gem=ss((A.min(2)-95)/80)*cv2.GaussianBlur(P([(1965,560),(2012,514),(2190,498),(2224,526),(2226,738),(1966,758)]),(0,0),3)
        r=np.random.default_rng(7);N=1500;s.p=dict(t=r.random(N),a=r.normal(0,.17,N),v=.75+.5*r.random(N),f=r.random((N,2)),g=r.random(N))
    def poly(s,p,g=0):
        m=np.zeros((s.h*4,s.w*4),np.uint8);cv2.fillPoly(m,[np.int32((np.float32(p)-[X0,Y0])*4)],255);m=cv2.resize(m,(s.w,s.h),interpolation=cv2.INTER_AREA);m=cv2.dilate(m,np.ones((2*g+1,)*2)) if g else m;return m.astype(np.float32)/255
    def oval(s,c,rx,ry,ang):
        m=np.zeros((s.h*4,s.w*4),np.uint8);cv2.ellipse(m,(((c[0]-X0)*4,(c[1]-Y0)*4),(rx*8,ry*8),ang),255,-1);return cv2.GaussianBlur(cv2.resize(m,(s.w,s.h),interpolation=cv2.INTER_AREA).astype(np.float32)/255,(0,0),.5)
    def mist(s,F,a):
        """a: 0-1, from the press to the last drops."""
        if a<=0 or a>=1:return F
        L=np.zeros((s.h,s.w),np.float32);p=s.p;d=np.float32([-.93,-.37])
        for i in range(len(p['t'])):
            born=p['t'][i]*.42;q=(a-born)/.5
            if not 0<q<1:continue
            far=235*p['v'][i]*(1-(1-q)**2.1);side=far*np.tan(p['a'][i]);x=s.nozzle[0]+d[0]*far-d[1]*side+7*np.sin(6.3*(p['f'][i,0]+q*.8))*q;y=s.nozzle[1]+d[1]*far+d[0]*side+q*q*26+7*np.sin(6.3*(p['f'][i,1]+q*.7))*q
            R=.9+q*13*(.25+p['g'][i]**2);b=(1-q)**1.2*min(1,q*14)/(1+R*R*.07)*.34;r=int(R*2.6)+1;xi,yi=int(x),int(y);ya,yb,xa,xb=max(0,yi-r),min(s.h,yi+r+1),max(0,xi-r),min(s.w,xi+r+1)
            if ya<yb and xa<xb:L[ya:yb,xa:xb]+=b*np.exp(-((s.xx[ya:yb,xa:xb]-x)**2+(s.yy[ya:yb,xa:xb]-y)**2)/(2*R*R))
        L=(1-np.exp(-L*1.6))*s.screen;return F+(255-F)*(L*.8)[...,None]*np.float32([.84,.93,1.])
    def picture(s,up,aside,mist=0.,loop=0.,glow=0.):
        """up: how far the stopper is lifted, aside: how far it has swung away, mist: 0-1 through the spray, loop: a place in a loop for the liquid, glow: a light through the bottle."""
        t=loop;X,Y=s.xx,s.yy;k=s.inner*4.5;mx=X+k*(np.sin(2*np.pi*(Y/88+t))-np.sin(2*np.pi*Y/88));my=Y+k*(np.sin(2*np.pi*(X/100-t))-np.sin(2*np.pi*X/100));F=cv2.remap(s.bare if up>0 else s.A,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
        wave=.5+.5*np.sin(2*np.pi*((X-210)/255+(Y-240)/360-t));w0=.5+.5*np.sin(2*np.pi*((X-210)/255+(Y-240)/360));F=F*(1+s.liquid[...,None]*((.34+.5*glow)*(wave**3-(1-glow)*w0**3*0)*min(1,abs(np.sin(np.pi*t))*3+glow))[...,None]*np.float32([.7,.95,1.1]));F=F+(s.gem*glow*wave*60)[...,None]*np.float32([.75,.92,1])
        if up>0:
            ang=np.deg2rad(13*aside);z=1+.02*up;c,n=np.cos(ang)*z,np.sin(ang)*z;L=np.float32([[c,-n],[n,c]]);move=UP*up*[aside*1.,1]+ASIDE*aside+np.float32([0,-9])*np.sin(np.pi*aside);p=s.c+move-L@s.c;M=np.float32(np.hstack([L,p[:,None]]))
            sh=cv2.warpAffine(s.cap,M,(s.w,s.h));i=cv2.warpAffine(s.top,M,(s.w,s.h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);F=F*(1-sh[...,None])+i*(1+.16*np.sin(np.pi*aside)+.1*aside)*sh[...,None]
        return s.mist(F,mist)
if __name__=='__main__':
    W=Perfume(cv2.imread(sys.argv[1]),sys.argv[2]);T=[W.picture(*a).clip(0,255).astype(np.uint8) for a in((0,0),(.5,0),(1,.4),(1,1),(1,1,.15,.3,.5),(1,1,.35,.5,1),(1,1,.6,.7,.6),(.3,0,.9,.9,0))];cv2.imwrite('perfume-sheet.jpg',np.vstack([np.hstack(T[:4]),np.hstack(T[4:])]))
