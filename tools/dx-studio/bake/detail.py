"""Tileable height maps: R = leather pebble, G = linen weave, B = boucle. Deterministic."""
import numpy as np
from pathlib import Path
from PIL import Image
N=512
yy,xx=np.mgrid[0:N,0:N].astype('f4')/N
rng=np.random.default_rng(8)
def smooth(a,b,x):
 t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def noise(freq,seed):
 r=np.random.default_rng(seed);g=r.random((freq,freq)).astype('f4')
 x,y=xx*freq,yy*freq;i,j=np.floor(x).astype(int),np.floor(y).astype(int);u,v=x-i,y-j
 u,v=u*u*(3-2*u),v*v*(3-2*v);a=lambda p,q:g[q%freq,p%freq]
 return (a(i,j)*(1-u)+a(i+1,j)*u)*(1-v)+(a(i,j+1)*(1-u)+a(i+1,j+1)*u)*v
def cells(n,seed,jit=.86,warp=0):
 r=np.random.default_rng(seed);pts=(r.random((n,n,2))-.5)*jit+.5;size=r.random((n,n))
 x=(xx+warp*(noise(9,seed+1)-.5))*n;y=(yy+warp*(noise(9,seed+2)-.5))*n
 ci,cj=np.floor(x).astype(int),np.floor(y).astype(int)
 f1=np.full((N,N),9.);f2=f1.copy();s=np.zeros((N,N))
 for dj in range(-2,3):
  for di in range(-2,3):
   p=pts[(cj+dj)%n,(ci+di)%n];d=np.hypot(ci+di+p[...,0]-x,cj+dj+p[...,1]-y)
   near=d<f1;f2=np.where(near,f1,np.minimum(f2,d));s=np.where(near,size[(cj+dj)%n,(ci+di)%n],s);f1=np.minimum(f1,d)
 return f1,f2,s
def unit(a):
 lo,hi=np.percentile(a,.2),np.percentile(a,99.8);return np.clip((a-lo)/(hi-lo),0,1)
f1,f2,s=cells(30,3,warp=.05)
leather=.70*smooth(.0,.34,f2-f1)+.16*s-.20*f1
g1,g2,_=cells(74,5);leather+=.15*smooth(0,.4,g2-g1)
leather+=.16*noise(12,6)+.05*noise(180,7)-.16*smooth(.62,.7,1-abs(noise(5,9)-.5)*2.6)*noise(40,2)
T=34
wx=xx*T+.17*(noise(17,21)-.5);wy=yy*T+.17*(noise(17,22)-.5)
def thread(a,b,seed):
 i=np.floor(a).astype(int)%T;r=np.random.default_rng(seed)
 w=(.40+.14*r.random(T))[i]*(1+.24*(noise(24,seed+3)-.5))
 lift=np.cos(np.pi*(b-.5+((i%2)==1)))
 return np.sqrt(np.clip(1-((a%1-.5)/w)**2,0,1))*(.60+.40*lift)-.04*(1-lift)+(.10*(r.random(T)-.5))[i],w
p,_=thread(wx,wy,31);q,_=thread(wy,wx+1,32)
weave=np.maximum(p,q)+.09*(noise(150,33)-.5)+.07*(noise(256,34)-.5)
h1,h2,z=cells(42,41,1.,.12);boucle=.75*np.sqrt(np.clip(1-(h1/.78)**2,0,1))*(.6+.4*z)
k1,k2,z=cells(63,44,1.,.12);boucle=np.maximum(boucle,.62*np.sqrt(np.clip(1-(k1/.72)**2,0,1))*(.5+.5*z))+.14*noise(170,45)
rgb=np.stack([unit(leather),unit(weave),unit(boucle)],-1)
Image.fromarray((rgb*255).round().astype('u1')).save(Path(__file__).resolve().parent.parent/'media/detail.webp',quality=82,method=6)
