"""A scene's own film, played while the camera rests there: pictures into files, and a line in acts.json.

  python act.py <folder of pictures 0001.jpg ...> <scene number in the files, 1-8> <media folder> <left,top,right,bottom of the wide picture> [segments.json]

Writes act-N.mp4 (computers), act-N-s.mp4 (phones, tablets) and act-N-v.mp4 (VP9, for browsers without H.264).
"""
import json,os,sys
import cv2
src,num,out,rect=sys.argv[1],int(sys.argv[2]),sys.argv[3],[float(v) for v in sys.argv[4].split(',')];segs=json.load(open(sys.argv[5]))['segs'] if len(sys.argv)>5 else None
code=open(os.path.join(os.path.dirname(__file__),'clip.py')).read();G=dict(GOP=10);exec('import base64,struct,subprocess\n'+code[code.index('def run('):code.index('tmp=src')],G)
names=sorted(f for f in os.listdir(src) if f.endswith('.jpg'));n=len(names);h,w=cv2.imread(f'{src}/{names[0]}').shape[:2];even=lambda v:int(round(v/2))*2
tags=['-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','iec61966-2-1','-color_range','tv','-movflags','+faststart'];x=['-c:v','libx264','-preset','slow','-g','10','-keyint_min','10','-sc_threshold','0','-bf','0','-refs','3','-flags','+cgop','-profile:v','high']
big=min(w,even(1920*(rect[2]-rect[0])*1.05));small=even(1280*(rect[2]-rect[0]));size=lambda v:(even(v),even(v*h/w));rec=dict(n=n,gop=10,files={},rect=rect)
for k,name,opt,(a,b) in(('',f'act-{num}.mp4',x+['-crf','23','-level','4.2'],size(big)),('s',f'act-{num}-s.mp4',x+['-crf','25','-level','4.0'],size(small)),('v',f'act-{num}-v.mp4',['-c:v','libvpx-vp9','-crf','36','-b:v','0','-g','10','-keyint_min','10','-auto-alt-ref','0','-lag-in-frames','0','-row-mt','1','-cpu-used','3'],size(small))):
    G['run']('ffmpeg','-y','-loglevel','error','-framerate','24','-i',f'{src}/%04d.jpg','-an','-vf',f'scale={a}:{b}:flags=lanczos:out_color_matrix=bt709:out_range=tv',*opt,*tags,f'{out}/{name}');rec['files'][k]=dict(name=name,w=a,h=b,**G['table'](f'{out}/{name}'));print(name,a,b,round(os.path.getsize(f'{out}/{name}')/1e6,2),'MB')
if segs:rec['segs']=segs
p=f'{out}/acts.json';L=json.load(open(p)) if os.path.exists(p) else {};L[str(num-1)]=rec;json.dump(dict(sorted(L.items())),open(p,'w'),separators=(',',':'))
