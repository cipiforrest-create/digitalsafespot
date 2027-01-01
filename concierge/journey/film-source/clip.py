"""One flight between two stops: turns a finished video clip into files the page can scroll through, picture by picture, in both directions.

  python clip.py <clip.mp4> <number 1-7> <media folder> <clips.json>

Writes clip-N.mp4 (computers), clip-N-s.mp4 (phones), clip-N-v.mp4 (VP9, for browsers without H.264) and clip-N-flow.bin
(how every picture moves into the next one, so slow scrolling never shows single pictures), and adds the clip to clips.json.
"""
import base64,gzip,json,os,struct,subprocess,sys,tempfile
import cv2,numpy as np
src,num,out,listing=sys.argv[1],int(sys.argv[2]),sys.argv[3],sys.argv[4]
GOP=10;FW,FH=64,36
def run(*a):subprocess.run(a,check=True)
def boxes(b,lo,hi):
    while lo<hi:
        n,t=struct.unpack('>I4s',b[lo:lo+8]);h=8
        if n==1:n=struct.unpack('>Q',b[lo+8:lo+16])[0];h=16
        yield t.decode('latin1'),lo+h,lo+(n or hi-lo);lo+=n or hi-lo
def find(b,path,lo=0,hi=None):
    hi=len(b) if hi is None else hi
    for t,a,z in boxes(b,lo,hi):
        if t==path[0]:return (a,z) if len(path)==1 else find(b,path[1:],a,z)
    raise KeyError(path)
def table(name):
    """Where every picture sits in the file."""
    b=open(name,'rb').read();st=['moov','trak','mdia','minf','stbl'];I=lambda o:struct.unpack('>I',b[o:o+4])[0]
    a,_=find(b,st+['stsz']);n=I(a+8);sizes=[I(a+12+4*i) for i in range(n)] if not I(a+4) else [I(a+4)]*n
    a,_=find(b,st+['stsc']);runs=[(I(a+8+12*i),I(a+12+12*i)) for i in range(I(a+4))]
    a,_=find(b,st+['stco']);chunks=[I(a+8+4*i) for i in range(I(a+4))];pos=[];k=0
    for c,o in enumerate(chunks,1):
        for _ in range([r for r in runs if r[0]<=c][-1][1]):pos.append(o);o+=sizes[k];k+=1
    assert all(pos[i+1]==pos[i]+sizes[i] for i in range(n-1)),'pictures must follow each other'
    a,_=find(b,st+['stss']);keys=[I(a+8+4*i)-1 for i in range(I(a+4))];assert keys==list(range(0,n,GOP)),keys
    a,z=find(b,st+['stsd']);kind=b[a+12:a+16].decode();body=a+16+78
    if kind=='avc1':
        c,d=find(b,['avcC'],body,z);return dict(codec='avc1.'+b[c+1:c+4].hex(),head=base64.b64encode(b[c:d]).decode(),at=pos[0],sizes=sizes)
    c,_=find(b,['vpcC'],body,z);return dict(codec='vp09.%02d.%02d.%02d'%(b[c+4],b[c+5],b[c+6]>>4),at=pos[0],sizes=sizes)
tmp=tempfile.mkdtemp();run('ffmpeg','-y','-loglevel','error','-i',src,'-an',tmp+'/%04d.png');names=sorted(os.listdir(tmp));n=len(names);h,w=cv2.imread(f'{tmp}/{names[0]}').shape[:2]
tags=['-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','iec61966-2-1','-color_range','tv','-movflags','+faststart'];first=['ffmpeg','-y','-loglevel','error','-framerate','24','-i',tmp+'/%04d.png','-an']
x=['-c:v','libx264','-preset','veryslow','-g',str(GOP),'-keyint_min',str(GOP),'-sc_threshold','0','-bf','0','-refs','3','-flags','+cgop'];full=min(w,1920);small=960
files={'':(f'clip-{num}.mp4',x+['-crf','22' if full<=1280 else '23','-profile:v','high','-level','4.0' if full<=1280 else '4.2'],full),'s':(f'clip-{num}-s.mp4',x+['-crf','24','-profile:v','high','-level','3.1'],small),
 'v':(f'clip-{num}-v.mp4',['-c:v','libvpx-vp9','-crf','33','-b:v','0','-g',str(GOP),'-keyint_min',str(GOP),'-auto-alt-ref','0','-lag-in-frames','0','-row-mt','1','-cpu-used','2'],min(w,1280))}
rec=dict(n=n,gop=GOP,files={})
for k,(f,opt,width) in files.items():
    even=round(width*9/32)*2;run(*first,'-vf',f'scale={width}:{even}:flags=lanczos:out_color_matrix=bt709:out_range=tv',*opt,*tags,f'{out}/{f}');rec['files'][k]=dict(name=f,w=width,h=even,**table(f'{out}/{f}'))
# Movement from each picture to the next, on a small grid, in 1/256 of the picture width
dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);G=[cv2.cvtColor(cv2.resize(cv2.imread(f'{tmp}/{x}'),(640,360),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY) for x in names];V=[];speed=[]
for i in range(n-1):
    f=dis.calc(G[i],G[i+1],None);speed.append(float(np.percentile(np.linalg.norm(f,axis=2),60))/640);f=cv2.medianBlur(f,5);f=cv2.resize(cv2.GaussianBlur(f,(0,0),3),(FW,FH),interpolation=cv2.INTER_AREA);V.append(np.clip(np.round(f/640*1024),-127,127).astype(np.int8))
V=np.stack(V+[np.zeros_like(V[0])]);d=np.diff(V.astype(np.int16),axis=0,prepend=0).astype(np.int8)
open(f'{out}/clip-{num}-flow.bin','wb').write(gzip.compress(d.transpose(3,0,1,2).tobytes(),9,mtime=0));rec['flow']=[FW,FH,1024]
# Even out the speed a little: where the camera rushes, the scroll takes more room
s=np.cumsum([0]+[max(v,.0012)**.6 for v in speed]);s/=s[-1];rec['time']=[round(float(v),2) for v in np.interp(np.linspace(0,1,41),s,np.arange(n))]
L=json.load(open(listing)) if os.path.exists(listing) else {};L[str(num)]=rec;json.dump(dict(sorted(L.items())),open(listing,'w'),separators=(',',':'))
print({k:round(os.path.getsize(f'{out}/{v[0]}')/1e6,2) for k,v in files.items()},'flow',os.path.getsize(f'{out}/clip-{num}-flow.bin'),n,rec['time'][::8],rec['files']['']['codec'],rec['files']['v']['codec'])
