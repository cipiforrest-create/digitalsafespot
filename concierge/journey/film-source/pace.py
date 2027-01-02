"""Sets the pace of the flights again from their movement files, without touching the films: where the camera rushes, the scroll takes more room.

  python pace.py <media folder film>
"""
import gzip,json,sys
import numpy as np
d=sys.argv[1];L=json.load(open(f'{d}/clips.json'))
def pace(speed,n):
    """Even steps for the eye: fast pictures get more scroll, but no more than eight times the usual, and the quiet start and end get little."""
    v=np.convolve(np.pad(speed,3,mode='edge'),np.ones(7)/7,'valid');v=np.clip(v,.0022,8*np.median(v))**.85;s=np.r_[0,np.cumsum(v)];s/=s[-1];return [round(float(x),2) for x in np.interp(np.linspace(0,1,41),s,np.arange(n))]
if __name__=='__main__':
    for k,c in L.items():
        w,h,u=c['flow'];n=c['n'];b=np.frombuffer(gzip.decompress(open(f'{d}/clip-{k}-flow.bin','rb').read()),np.int8).reshape(2,n,h,w);f=np.cumsum(b.astype(np.int64),1).astype(np.int8).astype(np.float32)/u;v=np.array([np.percentile(np.hypot(f[0,i],f[1,i]),60) for i in range(n-1)])
        old=c['time'];c['time']=pace(v,n);g=lambda t:max(np.interp(np.arange(n-1)+.5,t,np.arange(41)) is not None and [v[int(a):max(int(a)+1,int(b))].sum() for a,b in zip(t,t[1:])]);print(k,n,'busiest step before',round(float(g(old)),3),'now',round(float(g(c['time'])),3),c['time'][::5])
    json.dump(L,open(f'{d}/clips.json','w'),separators=(',',':'))
