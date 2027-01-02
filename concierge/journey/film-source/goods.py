"""The four objects of the gallery in motion: every object's own film for the mouse, and one film in which all of them play by themselves for touch screens.

  python goods.py <sharp picture 5.webp> <lama.onnx> <out folder> [item or all] [pictures to look at]

Writes out/<watch|villa|dress|perfume>/0001.jpg … (quiet loop, then the movement, both from rest to rest) and out/all/0001.jpg …
"""
import glob,os,sys
import cv2,numpy as np
IDLE=96;ACTION=dict(watch=150,villa=168,dress=193,perfume=152);RECT=(.04,.1,.99,.7);LOOP=288;START=dict(watch=8,villa=64,dress=0,perfume=126)   # when each movement begins in the film for touch screens
BOX=dict(watch=(130,330,770,870),villa=(740,510,1060,810),dress=(1464,500,1800,836),perfume=(1800,290,2370,830))
ss=lambda v:float(np.clip(v,0,1)**2*(3-2*np.clip(v,0,1)));bump=lambda f,a,b,c,d:ss((f-a)/(b-a))*(1-ss((f-c)/(d-c)))
class Dress:
    """The silk in the wind: waves run through it from the shoulder outwards, and the light runs with them."""
    def __init__(s,I,lama):
        import onnxruntime as ort
        x0,y0,x1,y1=BOX['dress'];s.A=I[y0:y1,x0:x1].astype(np.float32);s.h,s.w=s.A.shape[:2];W,H=704,640;q=np.float32([(1464+x*.7-x0,500+y*.7-y0) for x,y in((58,116),(446,36),(412,414),(22,392))]);s.M=cv2.getPerspectiveTransform(np.float32([(0,0),(W,0),(W,H),(0,H)]),q);f=cv2.warpPerspective(s.A,np.linalg.inv(s.M),(W,H),flags=cv2.INTER_CUBIC)
        g=np.zeros((H,W),np.float32)
        for a,b,c,d in((12,24,78,60),(140,22,364,50),(638,30,686,70),(344,582,404,620),(0,594,54,616)):g[b:d,a:c]=1   # the small signs on the glass do not move with the silk
        o=ort.InferenceSession(lama).run(None,{'image':(cv2.resize(f,(512,512),interpolation=cv2.INTER_AREA)[...,::-1]/255).transpose(2,0,1)[None].astype(np.float32).clip(0,1),'mask':(cv2.resize(g,(512,512))>.3).astype(np.float32)[None,None]})[0][0].transpose(1,2,0)[...,::-1];m=cv2.GaussianBlur(g,(0,0),3)[...,None];s.B=f*(1-m)+cv2.resize(o.astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)*m
        s.y,s.x=np.mgrid[0:H,0:W].astype(np.float32);e=lambda v:np.clip(v,0,1)**2*(3-2*np.clip(v,0,1));s.k=e((515-s.x)/430)*e((s.y-120)/130)*e((632-s.y)/46)*e(s.x/22+.35);arm=np.zeros((H,W),np.uint8);cv2.fillPoly(arm,[np.int32([(505,190),(700,190),(700,640),(560,640),(500,530),(520,420)])],255);s.k=cv2.GaussianBlur(s.k*(1-cv2.GaussianBlur(arm,(0,0),9).astype(np.float32)/255),(0,0),5)
        lum=s.B.mean(2);s.silk=cv2.GaussianBlur(e((lum-52)/46)*(s.y>205),(0,0),6)
        p=np.zeros((H,W),np.uint8);cv2.rectangle(p,(10,12),(W-16,H-20),255,-1);s.mask=cv2.warpPerspective(cv2.GaussianBlur(p,(0,0),4).astype(np.float32)/255,s.M,(s.w,s.h))[...,None];keep=cv2.warpPerspective(cv2.GaussianBlur(cv2.dilate(g,np.ones((5,5))),(0,0),2),s.M,(s.w,s.h));s.marks=(keep*np.clip((s.A.min(2)-105)/70,0,1))[...,None]
    def picture(s,t,much=1.):
        """t: a place in the wind's loop (0 to 1), much: how strong it blows."""
        x,y,T=s.x,s.y,2*np.pi;a=T*(x/300+y/640+2*t);b=T*(x/170-y/420+3*t+.3);c=T*(x/96+y/210+5*t+.7);k=s.k*much
        dy=k*(25*np.sin(a)+10*np.sin(b)+2.6*np.sin(c)+9*np.sin(T*(t+.1)));dx=k*(13*np.cos(a+.6)+6*np.cos(b)+1.4*np.cos(c));F=cv2.remap(s.B,(x-dx).astype(np.float32),(y-dy).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
        silk=cv2.remap(s.silk,(x-dx).astype(np.float32),(y-dy).astype(np.float32),cv2.INTER_LINEAR);light=.30*np.cos(a+.5)+.20*np.cos(b-.4)+.09*np.cos(c);F=F*(1+(silk*k*light)[...,None]);F=F+(silk*k*np.maximum(0,light-.24)*120)[...,None]*np.float32([1,.985,.96])
        f=cv2.warpPerspective(F,s.M,(s.w,s.h),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE);F=s.A*(1-s.mask)+f*s.mask;return F*(1-s.marks)+np.maximum(F,s.A)*s.marks
class Goods:
    def __init__(s,src,lama,only=None):
        sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
        from watch import Watch;from perfume import Perfume;from villa import Villa
        s.I=I=cv2.imread(src);use=lambda k:only in(None,'all',k);s.o={}
        if use('watch'):s.o['watch']=Watch(I,lama)
        if use('villa'):s.o['villa']=Villa(I)
        if use('dress'):s.o['dress']=Dress(I,lama)
        if use('perfume'):s.o['perfume']=Perfume(I,lama)
    def quiet(s,k,t):
        """The quiet loop, t from 0 to 1, soft at both ends."""
        o=s.o[k];q=ss(t)
        if k=='watch':F=o.picture(0,0,q)
        elif k=='villa':F=o.picture(.0,[1]*6+[1+.12*np.sin(6.283*q)*np.sin(18.85*q),1],q)
        elif k=='dress':F=o.picture(t,.2*np.sin(np.pi*t)**2)
        else:F=o.picture(0,0,0,q)
        w=ss(t*IDLE/9)*ss((1-t)*IDLE/9);return o.A*(1-w)+F*w
    def move(s,k,f):
        o=s.o[k];n=ACTION[k]-1
        if k=='watch':g=min(1,f/60) if f<75 else 1-min(1,max(0,f-92)/57);g=g*g*(3-2*g)*.35+g*.65;F=o.picture(g,2*(ss(f/80) if f<80 else 1-ss((f-88)/61)),0,(f-56)/34 if 56<f<92 else -1)
        elif k=='villa':
            up=1-ss((f-126)/40);rooms=[(1-ss((f-10-i*4)/12)) if f<46 else ss((f-50-i*7)/9)*(1+.3*up) for i in range(8)];F=o.picture(ss(f/42)*up,rooms,f/n,ss((f-38)/70)*up)
        elif k=='dress':F=o.picture(f/96%1,bump(f,0,30,n-38,n))
        else:F=o.picture(bump(f,0,26,122,n-2),bump(f,17,46,102,128),(f-44)/62,f/n,bump(f,30,70,84,130))
        e=6 if k!='dress' else 5;w=ss(f/e)*ss((n-f)/e);return o.A*(1-w)+F*w
    def film(s,k,i):return s.quiet(k,i/IDLE) if i<IDLE else s.move(k,i-IDLE)
    def together(s,i):
        x0,y0,x1,y1=[int(round(v*(2400 if n%2==0 else 1350))) for n,v in enumerate(RECT)];F=s.I[y0:y1,x0:x1].astype(np.float32).copy()
        for k,(a,b,c,d) in BOX.items():
            if k=='dress':P=s.o[k].picture(i/96%1,.35+.65*(.5-.5*np.cos(2*np.pi*i/LOOP))) if i>12 and i<LOOP-12 else s.o[k].A*(1-ss(min(i,LOOP-i)/12))+s.o[k].picture(i/96%1,.35*ss(min(i,LOOP-i)/12))*ss(min(i,LOOP-i)/12)
            else:
                f=(i-START[k])%LOOP;n=ACTION[k];P=s.move(k,f) if f<n else s.quiet(k,(f-n)/(LOOP-n))
            F[b-y0:d-y0,a-x0:c-x0]=P
        return F
if __name__=='__main__':
    src,lama,out=sys.argv[1:4];what=sys.argv[4] if len(sys.argv)>4 else 'all';G=Goods(src,lama,what);os.makedirs(f'{out}/{what}',exist_ok=True);n=LOOP if what=='all' else IDLE+ACTION[what];some=[int(v) for v in sys.argv[5].split(',')] if len(sys.argv)>5 else range(n)
    for i in some:cv2.imwrite(f'{out}/{what}/{i+1:04d}.jpg',(G.together(i) if what=='all' else G.film(what,i)).clip(0,255).astype(np.uint8),[1,96,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
    print(what,n,'done',flush=True)
