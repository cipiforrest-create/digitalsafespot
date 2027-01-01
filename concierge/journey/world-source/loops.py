import cv2,glob,numpy as np,subprocess,sys
sys.path.insert(0,'../world')
R='../../../';O='./'
w=sorted(glob.glob(R+'cinematic-watch/media/watch/desktop/*.webp'));p=sorted(glob.glob(R+'cinematic-penthouse/assets/tour/frames/*.jpg'));q=sorted(glob.glob(R+'cinematic-perfume/public/cinematic/smooth-v2/scene-03/desktop/*.webp'))
c=cv2.VideoCapture(R+'cinematic-clothes/assets/videos/cloth-4.mp4');cl=[]
while True:
    ok,f=c.read()
    if not ok:break
    cl.append(f)
S={'watch':[cv2.imread(f) for f in w[34:92]],'villa':[cv2.imread(f) for f in p[62:178:2]],'moda':cl[56:190:2],'parfem':[cv2.imread(f) for f in q[20:205:3]]}
post=[]
for n,F in S.items():
    F=[cv2.resize(f,(896,504),interpolation=cv2.INTER_AREA) for f in F];F=F+F[-2:0:-1];fps=12;a=['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s','896x504','-r',str(fps),'-i','-']
    for ext,args in(('webm',['-c:v','libvpx-vp9','-crf','40','-b:v','0','-row-mt','1','-cpu-used','2','-an','-pix_fmt','yuv420p']),('mp4',['-c:v','libx264','-crf','28','-preset','slow','-an','-pix_fmt','yuv420p','-movflags','+faststart'])):
        subprocess.run(a+args+[O+f'pub/{n}.{ext}'],input=b''.join(f.tobytes() for f in F),check=True)
    post.append(F[len(F)//4]);print(n,len(F),flush=True)
cv2.imwrite(O+'pub/loops.webp',np.vstack([np.hstack(post[:2]),np.hstack(post[2:])]),[cv2.IMWRITE_WEBP_QUALITY,80])
