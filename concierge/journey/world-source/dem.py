import urllib.request,math,numpy as np,cv2,concurrent.futures as cf,sys,os
def tile(z,x,y):
    p=f'src/dem_{z}_{x}_{y}.png'
    if not os.path.exists(p):open(p,'wb').write(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',timeout=30).read())
    a=cv2.imread(p).astype(np.float32);return a[...,2]*256+a[...,1]+a[...,0]/256-32768
def area(lat,lon,z,r):
    n=2**z;x=(lon+180)/360*n;y=(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n;X,Y=int(x),int(y)
    c=[(z,X+i,Y+j) for j in range(-r,r+1) for i in range(-r,r+1)]
    with cf.ThreadPoolExecutor(12) as e:t=list(e.map(lambda a:tile(*a),c))
    k=2*r+1;return np.vstack([np.hstack(t[j*k:j*k+k]) for j in range(k)]),156543.03*math.cos(math.radians(lat))/n
if __name__=='__main__':
    v=[]
    for n,la,lo in [('rudyerd',55.59,-130.72),('tracy',57.82,-133.38),('endicott',57.56,-133.35),('walker',55.72,-130.9),('behm',55.45,-130.85),('keith',58.63,-136.9)]:
        h,m=area(la,lo,11,1);gy,gx=np.gradient(h,m);s=np.clip(.55-gx*.5+gy*.4,0,1)*255;s=cv2.cvtColor(s.astype(np.uint8),cv2.COLOR_GRAY2BGR);s[h<=2]=(120,60,20);cv2.putText(s,f'{n} {m:.0f}m/px max{h.max():.0f}',(8,24),0,.7,(0,0,255),2);v.append(s)
    cv2.imwrite('t.jpg',np.vstack([np.hstack(v[:3]),np.hstack(v[3:])]))
