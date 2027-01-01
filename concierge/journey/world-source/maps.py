import cv2,numpy as np
WB=lambda p,a,q=82:cv2.imwrite('pub/'+p,a,[cv2.IMWRITE_WEBP_QUALITY,q])
T='ph/tex/'
# colour and packed normal.xy + roughness for every surface
for n,o,f,g in(('marble_rock_01','stone',1.,0),('dark_rock_02','cliff',1.15,0),('aerial_rocks_02','moss',.9,0),('patterned_slate_tiles','slate',1.,0),('granite_tile','granite',1.,0)):
    d=cv2.imread(T+n+'_Diffuse.jpg').astype(np.float32);N=cv2.imread(T+n+'_nor_gl.jpg');R=cv2.imread(T+n+'_Rough.jpg',0);A=cv2.imread(T+n+'_AO.jpg',0);d*=(.55+.45*(A.astype(np.float32)/255))[...,None]
    l=d.mean(2,keepdims=True);d=l+(d-l)*(.25 if o in('stone','cliff','slate','granite') else .75);d=d*f
    for s,z in((1024,''),(512,'-s')):
        WB(f'{o}{z}.webp',cv2.resize(d,(s,s),interpolation=cv2.INTER_AREA).clip(0,255).astype(np.uint8),80);p=np.dstack([R,N[:,:,1],N[:,:,2]]);WB(f'{o}-n{z}.webp',cv2.resize(p,(s,s),interpolation=cv2.INTER_AREA),84)
# storm sky, -7.5 to 90 degrees
a=cv2.imread('out/pano.png');WB('sky.webp',cv2.resize(a,(4096,1109),interpolation=cv2.INTER_AREA),84);WB('sky-s.webp',cv2.resize(a,(2048,555),interpolation=cv2.INTER_AREA),82)
# space: the Earth plate unwrapped to directions, horizon made level, 8 degrees under eye level
P=cv2.imread('../../../cinematic-journey/media/7-bg.webp').astype(np.float32);h,w=P.shape[:2]
# horizon points of the plate (x,y at 2916 wide) -> the line through them gives the roll
g=P[:,:,0]*1.-P[:,:,2]*.5;xs=np.arange(450,w-60,40);ys=[int(np.argmax(cv2.GaussianBlur(g[:,x-3:x+4].mean(1)[:,None],(1,31),0)[380:1500]))+380 for x in xs];c=np.polyfit(xs,ys,2);print('horizon',np.round(np.polyval(c,[0,w/2,w])))
roll=np.arctan(c[0]*2*w*.42+c[1]);yc=np.polyval(c,w*.5);F=1750.;W,H=6144,956;E1,E0=30.,-26.;DIP=8.
az=((np.arange(W)+.5)/W*360-180)[None].repeat(H,0);el=(E1-(np.arange(H)+.5)/H*(E1-E0))[:,None].repeat(W,1)
def layer(d):
    e=np.clip(el,-50,60);t=np.maximum(-DIP-e,0);e=np.where(t>0,-DIP-15.*(1-np.exp(-t/15.)),e)
    x=np.tan(np.radians(d))*F;y=-np.tan(np.radians(e+DIP))*F/np.cos(np.radians(d));X=w*.5+np.cos(roll)*x-np.sin(roll)*y;Y=yc+np.sin(roll)*x+np.cos(roll)*y
    xr=np.cos(roll)*(X-w*.5)+np.sin(roll)*(Y-yc);b=np.interp(xr,hx,hy)*.92;X=X-np.sin(roll)*b;Y=Y+np.cos(roll)*b;return cv2.remap(P,X.astype(np.float32),Y.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT_101)
hx=np.linspace(-1500,1500,61);hy=[]
for q in hx:
    lo=np.linspace(-400,400,801);px=w*.5+np.cos(roll)*q-np.sin(roll)*lo;py=yc+np.sin(roll)*q+np.cos(roll)*lo;f=py-np.polyval(c,px);hy.append(lo[np.argmin(np.abs(f))])
tri=lambda d,a,b:b-np.abs((d-a)%(2*(b-a))-(b-a))
k=np.clip((np.abs(az+1)-35.5)/3,0,1)[...,None]                       # beyond the plate: its sunless part, mirrored
o=layer(np.clip(az,-39.5,37.5))*(1-k)+layer(tri(az,-22.,37.5))*k
up=np.clip((el-6)/16,0,1)[...,None];o=o*(1-up)+np.array([16,9,6],np.float32)*up;dn=np.clip((-el-22)/34,0,1)[...,None];lo=o[int((E1+26)/(E1-E0)*H)-60:int((E1+26)/(E1-E0)*H)].mean((0,1));o=o
side=np.clip((np.abs(az)-60)/50,0,1)[...,None];o=o*(1-side*.35)
WB('space.webp',o.clip(0,255).astype(np.uint8),86);WB('space-s.webp',cv2.resize(o,(3072,478),interpolation=cv2.INTER_AREA).clip(0,255).astype(np.uint8),84);cv2.imwrite('t.jpg',o[:,1700:4400].clip(0,255).astype(np.uint8))
# ripples for the lake: sum of random wave trains that tile
rng=np.random.RandomState(7);n=512;yy,xx=np.mgrid[0:n,0:n]/n*2*np.pi;gx=np.zeros((n,n));gy=np.zeros((n,n))
for _ in range(150):
    k=rng.randint(3,46);a=rng.normal(.35,.75);kx,ky=int(round(k*np.cos(a))),int(round(k*np.sin(a)))
    if kx==0 and ky==0:continue
    p=kx*xx+ky*yy+rng.rand()*6.283;m=np.hypot(kx,ky);am=m**-.62;c_=np.cos(p)*am*(1+.5*np.cos(p));gx+=kx/m*c_;gy+=ky/m*c_
s_=np.hypot(gx,gy).std()*3.2;WB('water-n.webp',(np.dstack([np.full((n,n),1.),gy/s_*.5+.5,gx/s_*.5+.5]).clip(0,1)*255).astype(np.uint8),90)
# tiling cloud noise: three octave groups in one picture
rng=np.random.RandomState(2)
def til(n,s0,o=5):
    f=np.fft.fft2(rng.randn(n,n));k=np.hypot(*np.meshgrid(np.fft.fftfreq(n)*n,np.fft.fftfreq(n)*n));k[0,0]=1;a=np.real(np.fft.ifft2(f*(k>=s0)*k**-1.75));a=(a-a.mean())/a.std();return np.clip(a*.22+.5,0,1)
# billows: folded noise keeps the cauliflower edges
a=til(1024,2);b=1-np.abs(til(1024,5)-.5)*2.6;c_=1-np.abs(til(1024,14)-.5)*2.6;WB('cloud.webp',(np.dstack([c_,b,a]).clip(0,1)*255).astype(np.uint8),88)

# the assistant: picture with soft alpha and a depth map, cut from the fourth reference image
W_='../work/';S_=lambda f:np.load(W_+f);u=cv2.imread(W_+'src/u4.png');m=S_('seg/c4_woman.npy').astype(np.float32)/255;m=m[70:1011,136:1808];hh,ww=u.shape[:2];m=cv2.resize(m,(ww,hh),interpolation=cv2.INTER_CUBIC);m=np.clip((m-.35)/.4,0,1)
n_,l_,s2,_=cv2.connectedComponentsWithStats((m>.5).astype(np.uint8));m*=cv2.dilate((l_==1+np.argmax(s2[1:,4])).astype(np.uint8),np.ones((9,9)));ys,xs=np.where(m>.5);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;print('woman box',x0,y0,x1,y1,ww,hh)
z=S_('src/d4.npz');print({k:(z[k].min(),z[k].max()) for k in z.files});d=z['d'].astype(np.float32);print(d.shape)
