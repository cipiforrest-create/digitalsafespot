"""Packs the objects' own films (from goods.py) for computers with a mouse, and adds them to a scene in acts.json.

  python items.py <folder with watch, villa, dress, perfume> <scene number in the files> <media folder>
"""
import json,os,sys
import cv2
import goods
src,num,out=sys.argv[1],int(sys.argv[2]),sys.argv[3];PAUSE=dict(watch=.5,villa=.5,dress=0,perfume=.6)
code=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'clip.py')).read();G=dict(GOP=10);exec('import base64,struct,subprocess\n'+code[code.index('def run('):code.index('tmp=src')],G)
tags=['-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','iec61966-2-1','-color_range','tv','-movflags','+faststart'];items=[]
for k in('watch','villa','dress','perfume'):   # the order of the tabs
    x0,y0,x1,y1=goods.BOX[k];w,h=x1-x0,y1-y0;n=goods.IDLE+goods.ACTION[k];assert cv2.imread(f'{src}/{k}/{n:04d}.jpg').shape[:2]==(h,w);rec=dict(n=n,gop=10,files={},rect=[round(x0/2400,5),round(y0/1350,5),round(x1/2400,5),round(y1/1350,5)],idle=goods.IDLE,pause=PAUSE[k])
    for key,name,opt in(('',f'act-{num}-{k}.mp4',['-c:v','libx264','-preset','slow','-g','10','-keyint_min','10','-sc_threshold','0','-bf','0','-refs','3','-flags','+cgop','-profile:v','high','-crf','22','-level','4.0']),('v',f'act-{num}-{k}-v.mp4',['-c:v','libvpx-vp9','-crf','33','-b:v','0','-g','10','-keyint_min','10','-auto-alt-ref','0','-lag-in-frames','0','-row-mt','1','-cpu-used','3'])):
        G['run']('ffmpeg','-y','-loglevel','error','-framerate','24','-i',f'{src}/{k}/%04d.jpg','-an','-vf','scale=out_color_matrix=bt709:out_range=tv',*opt,*tags,f'{out}/{name}');rec['files'][key]=dict(name=name,w=w,h=h,**G['table'](f'{out}/{name}'));print(name,w,h,n,round(os.path.getsize(f'{out}/{name}')/1e6,2),'MB')
    items.append(rec)
p=f'{out}/acts.json';L=json.load(open(p));L[str(num-1)]['items']=items;json.dump(L,open(p,'w'),separators=(',',':'))
