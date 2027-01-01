"""One flight between two stops: turns a video clip into files the page can scroll through, picture by picture, in both directions.

  python clip.py <clip.mp4 or folder of pictures 0001.jpg ...> <number 1-7> <media folder> <clips.json>

Writes clip-N.mp4 (computers), clip-N-p.mp4 (upright phones: a tall window that follows the subject, at full height),
clip-N-s.mp4 (tablets and phones on their side), clip-N-v.mp4 (VP9, for browsers without H.264) and clip-N-flow.bin (how every
picture moves into the next one, so slow scrolling never shows single pictures), and adds the clip to clips.json.
"""
import base64,gzip,json,os,struct,subprocess,sys,tempfile
import cv2,numpy as np
from scipy.interpolate import PchipInterpolator
src,num,out,listing=sys.argv[1],int(sys.argv[2]),sys.argv[3],sys.argv[4]
GOP=10;FW,FH=64,36;TALL=.4
# Where an upright phone looks during each flight: picture number in the clip, place from left (0) to right (1)
LOOK={1:[(0,.508),(40,.52),(70,.56),(95,.63),(120,.658)],2:[(0,.658),(30,.63),(62,.45),(80,.35),(102,.299)],3:[(0,.299),(26,.31),(40,.46),(52,.5),(66,.43),(86,.4),(134,.383)],
 4:[(0,.383),(26,.38),(38,.33),(54,.44),(72,.48),(84,.52),(108,.831)],5:[(0,.831),(16,.72),(36,.52),(70,.5),(86,.52),(100,.66),(122,.742)],6:[(0,.742),(24,.76),(36,.68),(48,.53),(70,.5),(120,.508)],7:[(0,.508),(48,.5),(94,.502)]}[num]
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
tmp=src
if not os.path.isdir(src):tmp=tempfile.mkdtemp();run('ffmpeg','-y','-loglevel','error','-i',src,'-an',tmp+'/%04d.png')
names=sorted(os.listdir(tmp));n=len(names);end=names[0][4:];h,w=cv2.imread(f'{tmp}/{names[0]}').shape[:2];assert LOOK[-1][0]==n-1,(num,n,LOOK[-1])
look=[round(float(v),4) for v in PchipInterpolator(*zip(*LOOK))(np.linspace(0,n-1,41))];tall=tempfile.mkdtemp();th=min(h,1080);tw=round(th*16/9*TALL/16)*16
for i,f in enumerate(names):   # the tall window for phones
    c=np.clip(np.interp(i/(n-1)*40,np.arange(41),look),TALL/2,1-TALL/2);k=TALL*w/tw;M=np.float32([[k,0,(c-TALL/2)*w+(k-1)/2],[0,h/th,(h/th-1)/2]])
    cv2.imwrite(f'{tall}/{i+1:04d}.png',cv2.warpAffine(cv2.imread(f'{tmp}/{f}'),M,(tw,th),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE))
tags=['-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','iec61966-2-1','-color_range','tv','-movflags','+faststart']
x=['-c:v','libx264','-preset','veryslow','-g',str(GOP),'-keyint_min',str(GOP),'-sc_threshold','0','-bf','0','-refs','3','-flags','+cgop','-profile:v','high'];full=min(w,1920)
files={'':(f'clip-{num}.mp4',x+['-crf','22' if full<=1280 else '25','-level','4.0' if full<=1280 else '4.2'],full,round(full*9/32)*2),'p':(f'clip-{num}-p.mp4',x+['-crf','25','-level','4.0'],tw,th),
 's':(f'clip-{num}-s.mp4',x+['-crf','26','-level','3.1'],1280,720),'v':(f'clip-{num}-v.mp4',['-c:v','libvpx-vp9','-crf','37','-b:v','0','-g',str(GOP),'-keyint_min',str(GOP),'-auto-alt-ref','0','-lag-in-frames','0','-row-mt','1','-cpu-used','2'],1280,720)}
rec=dict(n=n,gop=GOP,files={},look=look)
for k,(f,opt,ww,hh) in files.items():
    run('ffmpeg','-y','-loglevel','error','-framerate','24','-i',f'{tall}/%04d.png' if k=='p' else f'{tmp}/%04d{end}','-an','-vf',f'scale={ww}:{hh}:flags=lanczos:out_color_matrix=bt709:out_range=tv',*opt,*tags,f'{out}/{f}');rec['files'][k]=dict(name=f,w=ww,h=hh,**table(f'{out}/{f}'))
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
