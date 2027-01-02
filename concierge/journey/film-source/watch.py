"""The watch on the big glass screen: cut into its parts once, then put together and taken apart again.

  python watch.py <sharp picture 5.webp> <lama.onnx>      (writes a sheet to look at: watch-sheet.jpg)
"""
import sys
import cv2,numpy as np
X0,Y0,X1,Y1=130,330,770,870   # the part of the 2400 x 1350 picture that moves
RING=[(356,361),(330,368),(290,386),(252,414),(222,450),(200,490),(182,535),(171,570),(166,600),(167,620),(176,647),(193,673),(220,686),(245,690),(268,687),(290,673),(340,637),(375,596),(400,548),(411,510),(418,458),(415,425),(402,397),(380,376)]
HOLE=[(349,412),(330,426),(305,447),(280,475),(260,505),(242,540),(231,572),(225,602),(227,620),(234,624),(246,622),(266,610),(292,582),(315,548),(335,510),(347,475),(353,440),(352,418)]
STRAP=[(300,655),(246,690),(242,712),(250,747),(260,767),(288,793),(308,815),(324,829),(336,846),(400,852),(498,850),(474,826),(445,802),(429,789),(404,771),(381,751),(369,728),(362,704),(361,680),(358,655),(350,634),(330,645)]
UPPER=[(370,368),(400,368),(440,362),(462,370),(486,384),(510,420),(502,428),(478,408),(460,398),(445,404),(436,420),(424,436),(414,452),(398,420)]
AWAY=(88,2)   # the finished watch moves to the middle of its screen
# every loose part: outline, where it goes, how large it is there, when it leaves (0-1), quarter turns on the way
LOOSE={
 'dial':([(418,480),(440,458),(470,446),(500,447),(530,460),(550,482),(561,520),(560,560),(550,605),(530,645),(500,675),(465,696),(430,697),(400,685),(375,655),(363,620),(366,590),(380,592),(398,553),(412,512)],(303,513),.98,0.,0),
 'back':([(630,578),(660,570),(690,575),(712,600),(720,640),(712,690),(692,735),(665,762),(640,770),(615,762),(600,735),(598,690),(600,655),(613,618),(622,596)],(330,540),.72,.22,0),
 'gold':([(585,608),(600,606),(605,625),(604,655),(592,680),(570,692),(552,690),(547,672),(550,645),(563,620)],(330,520),.7,.14,3),
 'pale':([(540,606),(562,604),(566,612),(552,640),(548,668),(546,688),(532,688),(520,678),(524,655),(530,640)],(330,520),.7,.11,0),
 'side':([(605,612),(622,614),(618,640),(604,668),(600,660),(604,640)],(330,525),.7,.18,0),
 'spring':([(602,486),(624,482),(640,492),(646,515),(638,545),(618,564),(600,562),(588,545),(588,515)],(330,500),.7,.1,4),
 'wheel':([(563,540),(580,533),(592,545),(588,570),(575,586),(562,588),(556,575),(556,553)],(330,520),.7,.07,-4),
 'small':([(505,672),(520,667),(526,680),(518,705),(503,719),(489,720),(484,706),(490,686)],(330,530),.7,.08,4),
 'nut1':([(576,442),(590,442),(592,462),(580,470),(570,462)],(335,500),.5,.05,2),'nut2':([(556,474),(572,471),(580,490),(572,508),(555,502)],(335,505),.5,.04,-2),
 'nut3':([(553,715),(566,713),(570,728),(560,736),(550,731)],(330,560),.5,.1,2),'pin1':([(660,533),(676,528),(678,540),(664,553),(656,548)],(335,505),.5,.16,2),
 'pin2':([(465,708),(477,706),(479,714),(455,734),(444,730)],(330,560),.5,.03,-2),'pin3':([(590,695),(600,693),(603,700),(588,710),(578,708)],(335,545),.5,.12,2),
 'pin4':([(592,588),(606,584),(608,594),(600,610),(590,606)],(335,520),.5,.15,2),'pin5':([(626,577),(640,560),(652,566),(650,580),(640,592),(624,600),(618,590)],(335,525),.6,.2,0),
 'rod1':([(252,342),(268,352),(270,370),(262,376),(248,372),(222,400),(222,414),(204,412),(194,404),(196,392),(206,390),(236,354)],(236,474),.5,.02,0),
 'rod2':([(207,682),(222,690),(214,704),(212,716),(196,716),(186,704),(190,692),(202,693)],(232,662),.5,.05,0)}
ss=lambda v:np.clip(v,0,1)**2*(3-2*np.clip(v,0,1))
def poly(p,h,w,grow=0):
    m=np.zeros((h*4,w*4),np.uint8);cv2.fillPoly(m,[np.int32((np.float32(p)-[X0,Y0])*4)],255);m=cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA)
    return cv2.dilate(m,np.ones((2*grow+1,)*2)) if grow else m
def glass(A):
    """The empty glass, as a smooth field through its dark pixels, and how far every pixel is from it."""
    h,w=A.shape[:2];yy,xx=np.mgrid[0:h,0:w].astype(np.float32);X,Y=xx+X0,yy+Y0;f=lambda X,Y:np.stack([np.ones_like(X),X/500,Y/500,(X/500)**2,(Y/500)**2,X*Y/250000],-1)
    dark=(A[...,0]-A[...,2]>10)&(A.max(2)<75)&(X>165)&(X<700)&(Y>340+.43*(X-150))&(Y<800);P=np.zeros_like(A)
    for c in range(3):
        m=dark.copy()
        for _ in range(4):k=np.linalg.lstsq(f(X[m],Y[m]),A[...,c][m],rcond=None)[0];m=dark&(np.abs(A[...,c]-f(X,Y)@k)<8)
        P[...,c]=f(X,Y)@k
    return P,np.abs(A-P).max(2)
class Watch:
    def __init__(s,I,lama):
        import onnxruntime as ort
        s.A=A=I[Y0:Y1,X0:X1].astype(np.float32);s.h,s.w=h,w=A.shape[:2];s.P,D=glass(A);yy_=np.mgrid[0:h,0:w][0]+Y0;s.ring=cv2.GaussianBlur((poly(RING,h,w)/255.).astype(np.float32),(0,0),.6)
        hole=((poly(HOLE,h,w,3)>0)&(D<16)).astype(np.uint8);hole=cv2.morphologyEx(cv2.morphologyEx(hole,cv2.MORPH_OPEN,np.ones((3,3))),cv2.MORPH_CLOSE,np.ones((15,15)))&(poly(HOLE,h,w,3)>0);s.hole=cv2.GaussianBlur(hole.astype(np.float32),(0,0),.8);s.front=s.ring*(1-s.hole)
        # the glass without the loose parts
        gone=np.zeros((h,w),np.uint8)
        for p,*_ in LOOSE.values():gone|=poly(p,h,w,7)
        gone=((gone>0)&(s.ring<.5)).astype(np.uint8);S=ort.InferenceSession(lama);plate=A.copy();edge=(np.mgrid[0:h,0:w][1]+X0)>690
        soft=cv2.GaussianBlur(cv2.dilate(gone,np.ones((3,3))).astype(np.float32),(0,0),2)[...,None]*(1-s.ring[...,None]);rest=A-s.P;ok=(1-cv2.dilate(gone,np.ones((9,9)))).astype(np.float32)*(D<14)
        low=cv2.GaussianBlur(rest*ok[...,None],(0,0),22)/(cv2.GaussianBlur(ok,(0,0),22)[...,None]+1e-3);r=np.random.default_rng(1);grain=cv2.GaussianBlur(r.normal(0,1.6,(h,w,1)).astype(np.float32),(0,0),.7)[...,None]
        plate=A*(1-soft)+(s.P+low+grain)*soft
        y,x,n=h-512,w-512,512;c=A[y:y+n,x:x+n].copy();c=np.where(soft[y:y+n,x:x+n]>.02,plate[y:y+n,x:x+n],c);m=((gone>0)&edge)[y:y+n,x:x+n].astype(np.float32)
        o=S.run(None,{'image':(c[...,::-1]/255).transpose(2,0,1)[None].astype(np.float32),'mask':m[None,None]})[0][0].transpose(1,2,0)[...,::-1];m=cv2.GaussianBlur(cv2.dilate(m,np.ones((5,5))),(0,0),2)[...,None];plate[y:y+n,x:x+n]=plate[y:y+n,x:x+n]*(1-m)+o*m;s.plate=plate
        m=np.maximum(poly(STRAP,h,w,1),poly(UPPER,h,w,3))/255.;solid=cv2.morphologyEx((D>13).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9)));a=cv2.GaussianBlur((solid*m).astype(np.float32),(0,0),.7);low_=ss((846-yy_)/14);s.case=np.maximum(s.ring*(1-s.hole),a*low_)
        g2=cv2.dilate(((s.case>.02)|(poly(RING,h,w,3)>0)|((m>.5))).astype(np.uint8),np.ones((9,9)));soft=cv2.GaussianBlur(g2.astype(np.float32),(0,0),2)[...,None];ok=((1-g2)*(1-cv2.dilate(gone,np.ones((9,9))))).astype(np.float32)*(D<14)
        low=cv2.GaussianBlur(rest*ok[...,None],(0,0),26)/(cv2.GaussianBlur(ok,(0,0),26)[...,None]+1e-3);e=plate*(1-soft)+(s.P+low+grain)*soft;foot=((g2>0)&(yy_>800)).astype(np.float32);y,x=h-512,40;c=np.where(foot[y:y+n,x:x+n,None]>0,e[y:y+n,x:x+n],e[y:y+n,x:x+n]);m=foot[y:y+n,x:x+n]
        o=S.run(None,{'image':(c[...,::-1]/255).transpose(2,0,1)[None].astype(np.float32).clip(0,1),'mask':m[None,None]})[0][0].transpose(1,2,0)[...,::-1];m=cv2.GaussianBlur(cv2.dilate(m,np.ones((5,5))),(0,0),2)[...,None];e[y:y+n,x:x+n]=e[y:y+n,x:x+n]*(1-m)+o*m;s.empty=e
        s.dots=cv2.GaussianBlur((ss((A.min(2)-70)/60)*poly([(484,798),(545,798),(545,826),(484,826)],h,w)/255).astype(np.float32),(0,0),.5)
        s.parts={}
        for k,(p,to,z,when,turn) in LOOSE.items():
            m=poly(p,h,w,1)/255.;q=np.float32(p)
            a=cv2.GaussianBlur(ss((D-9)/22)*m,(0,0),.55) if k!='dial' else cv2.GaussianBlur(m.astype(np.float32),(0,0),.8)
            if k=='back':a=np.maximum(a,cv2.GaussianBlur(cv2.erode(poly(p,h,w),np.ones((7,7))).astype(np.float32)/255,(0,0),1.5)*.9)
            a=a.astype(np.float32)*(1-s.ring);e=cv2.fitEllipse(q);col=A.copy()
            if k=='dial':
                e=cv2.fitEllipse(np.float32([t for t in p if t[0]>430 or t[1]>600]));col,a=s.whole(col,a,e)
                a=a*1.
            (cx,cy),(ma,mi),ang=e;c=np.float32([cx-X0,cy-Y0]) if k=='dial' else (q.min(0)+q.max(0))/2-[X0,Y0];t=np.deg2rad(ang);R=np.float32([[np.cos(t),-np.sin(t)],[np.sin(t),np.cos(t)]]);s.parts[k]=dict(a=a,c=np.float32(c),to=np.float32(to)-[X0,Y0],z=z,when=when,turn=turn,E=R@np.diag([ma/2,mi/2]),img=col)
        (hx,hy),(ma,mi),ang=cv2.fitEllipse(np.float32(HOLE));t=np.deg2rad(ang);R=np.float32([[np.cos(t),-np.sin(t)],[np.sin(t),np.cos(t)]]);d=s.parts['dial'];s.seat=R@np.diag([ma*.535,mi*.515])@np.linalg.inv(d['E']);d['to']=np.float32([hx-X0,hy-Y0]);s.hands(S)
    def whole(s,col,a,e):
        """The left edge of the dial is hidden behind the case: it is filled with the opposite side, turned half around."""
        (cx,cy),(ma,mi),ang=e;cx-=X0;cy-=Y0;full=np.zeros((s.h*4,s.w*4),np.uint8);cv2.ellipse(full,((cx*4,cy*4),(ma*4,mi*4),ang),255,-1);full=cv2.GaussianBlur(cv2.resize(full,(s.w,s.h),interpolation=cv2.INTER_AREA).astype(np.float32)/255,(0,0),.8)
        M=np.float32([[-1,0,2*cx],[0,-1,2*cy]]);back=cv2.warpAffine(col,M,(s.w,s.h));seen=cv2.GaussianBlur(cv2.erode((s.ring<.02).astype(np.uint8),np.ones((5,5))).astype(np.float32),(0,0),1.5)[...,None];return col*seen+back*(1-seen),full
    def hands(s,S):
        d=s.parts['dial'];C=np.float32([452,557])-[X0,Y0];s.pivot=C;H={'hour':[(416,516),(424,514),(450,545),(456,556),(450,562),(442,556),(418,528)],'minute':[(534,482),(541,484),(541,492),(468,556),(458,560),(452,552),(462,542)]};s.hand={};hid=np.zeros((s.h,s.w),np.uint8)
        for k,p in H.items():s.hand[k]=cv2.GaussianBlur(poly(p,s.h,s.w).astype(np.float32)/255,(0,0),.6);hid|=poly(p,s.h,s.w,2)
        s.handimg=d['img'].copy();cx,cy=int(C[0])-128,int(C[1])-128;c=d['img'][cy:cy+256,cx:cx+256];a=cv2.resize(c,(512,512),interpolation=cv2.INTER_CUBIC);m=(cv2.resize(hid[cy:cy+256,cx:cx+256],(512,512))>60).astype(np.float32)
        o=S.run(None,{'image':(a[...,::-1]/255).transpose(2,0,1)[None].astype(np.float32).clip(0,1),'mask':m[None,None]})[0][0].transpose(1,2,0)[...,::-1];o=cv2.resize(o,(256,256),interpolation=cv2.INTER_AREA);w=cv2.GaussianBlur((hid[cy:cy+256,cx:cx+256]>60).astype(np.float32),(0,0),1.2)[...,None];d['bare']=d['img'].copy();d['bare'][cy:cy+256,cx:cx+256]=c*(1-w)+o*w
        cap=np.zeros((s.h*4,s.w*4),np.uint8);cv2.ellipse(cap,((C[0]*4,C[1]*4),(64,76),20),255,-1);s.cap=cv2.GaussianBlur(cv2.resize(cap,(s.w,s.h),interpolation=cv2.INTER_AREA).astype(np.float32)/255,(0,0),.7)
    def spin(s,img,a,E,c,ang,move=(0,0),z=np.eye(2)):
        """Turns something flat around its own axis, seen at the angle it lies in the picture, and puts it at its place."""
        r=np.float32([[np.cos(ang),-np.sin(ang)],[np.sin(ang),np.cos(ang)]]);L=z@E@r@np.linalg.inv(E);t=np.float32(c)+np.float32(move)-L@np.float32(c);M=np.float32(np.hstack([L,t[:,None]]));f=dict(flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
        return cv2.warpAffine(img,M,(s.w,s.h),**f),cv2.warpAffine(a,M,(s.w,s.h),flags=cv2.INTER_LINEAR)
    def picture(s,g,turns=0.,sway=0.,light=-1.):
        """g: 0 in pieces, 1 together. turns: how far the hands have gone round. sway: a place in a loop (0-1) for the weightless drift. light: where a gleam stands on the case (0-1)."""
        far=np.float32(AWAY)*float(ss((g-.35)/.65));M=np.float32([[1,0,far[0]],[0,1,far[1]]]);shift=lambda i:cv2.warpAffine(i,M,(s.w,s.h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);case,hole,front=shift(s.case),shift(s.hole),shift(s.front);img=shift(s.A)
        F=s.empty.copy();lay=lambda F,i,a:F*(1-a[...,None])+i*a[...,None];order=['rod1','rod2','back','side','pin5','pin1','spring','gold','pale','pin4','pin3','nut3','wheel','small','nut1','nut2','pin2','dial']
        F=lay(F,img,case)
        for n,k in enumerate(order):
            p=s.parts[k];u=float(ss((g*1.28-p['when'])/(1.)));drift=(1-u)*np.float32([np.sin(2*np.pi*(sway+n*.37))-np.sin(2*np.pi*n*.37),np.cos(2*np.pi*(sway+n*.61))-np.cos(2*np.pi*n*.61)])*(2.2 if k in('dial','back') else 3.6)
            d=p['to']-p['c'];move=(d+far)*u+drift+np.float32([-d[1],d[0]])*.1*np.sin(np.pi*u)*(1 if n%2 else -1)*(k not in('dial','back'));z=np.eye(2)*(1-u)+(s.seat if k=='dial' else np.eye(2)*p['z'])*u;ang=p['turn']*np.pi/2*u+(0 if k in('dial','back','pale','side','pin5','rod1','rod2') else .35*(np.sin(2*np.pi*(sway+n*.2))-np.sin(2*np.pi*n*.2))*(1-u))
            if k!='dial':
                i,a=s.spin(p['img'],p['a'],p['E'],p['c'],ang,move,z);F=lay(F,i,a*(1-.0*u));continue
            i,a=s.spin(p['bare'],p['a'],p['E'],p['c'],0,move,z);F=lay(F,i,a)
            for h,v in(('hour',turns/12),('minute',turns)):i,a=s.spin(s.handimg,s.hand[h],p['E'],s.pivot,2*np.pi*v,p['c']+move-s.pivot+z@(s.pivot-p['c']),z);F=lay(F,i,a)
            i,a=s.spin(s.handimg,s.cap,p['E'],p['c'],0,move,z);F=lay(F,i,a)
            # inside the case the dial lies in the shade of the rim
            q=hole*u;sh=cv2.GaussianBlur(1-hole,(0,0),9);F=F*(1-(q*np.clip(sh*1.1,0,.5))[...,None])
        F=lay(lay(F,img,front),s.A,s.dots)
        if light>=0:
            yy,xx=np.mgrid[0:s.h,0:s.w].astype(np.float32);b=np.exp(-(((xx*.8+yy*.45)/560-(light*1.5-.2))/.07)**2);lum=img.min(2);F=F+(front*b*np.clip((lum-60)/110,0,1)*95+hole*g*b*26)[...,None]*np.float32([1,.98,.95])
        return F
if __name__=='__main__':
    W=Watch(cv2.imread(sys.argv[1]),sys.argv[2]);T=[W.picture(g,t,0,l) for g,t,l in((0,0,-1),(.3,0,-1),(.5,.1,-1),(.7,.3,-1),(.85,.5,-1),(1,1,.5))]+[W.plate];T=[t.clip(0,255).astype(np.uint8) for t in T];T.append(np.clip(np.abs(T[0].astype(np.float32)-W.A)*4,0,255).astype(np.uint8));cv2.imwrite('watch-sheet.jpg',np.vstack([np.hstack(T[:4]),np.hstack(T[4:])]))
