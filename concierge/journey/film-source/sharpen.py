"""Raises the pictures of a 720p video to 1080p with Real-ESRGAN general v3 (BSD-3-Clause, github.com/xinntao/Real-ESRGAN).

  python sharpen.py <pictures> <out folder> <folder with realesr-general-x4v3.pth and realesr-general-wdn-x4v3.pth>

A third of the original stays in the result, so skin, stone and mist keep their own texture. About 2 seconds per picture on four cores.
"""
import glob,os,sys,time
import cv2,numpy as np,torch,torch.nn as nn,torch.nn.functional as F
src,out,models=sys.argv[1:4]
class Net(nn.Module):
    def __init__(s,f=64,n=32,u=4):
        super().__init__();b=[nn.Conv2d(3,f,3,1,1),nn.PReLU(f)]
        for _ in range(n):b+=[nn.Conv2d(f,f,3,1,1),nn.PReLU(f)]
        s.body=nn.ModuleList(b+[nn.Conv2d(f,3*u*u,3,1,1)]);s.up=nn.PixelShuffle(u)
    def forward(s,x):
        o=x
        for l in s.body:o=l(o)
        return s.up(o)+F.interpolate(x,scale_factor=4,mode='nearest')
a,b=(torch.load(f'{models}/realesr-general-{k}x4v3.pth',map_location='cpu',weights_only=True)['params'] for k in('','wdn-'))
net=Net();net.load_state_dict({k:(a[k]+b[k])/2 for k in a});net=net.eval().to(memory_format=torch.channels_last).to(torch.bfloat16)
os.makedirs(out,exist_ok=True);L=sorted(glob.glob(src+'/*.png'));t=time.time()
for i,f in enumerate(L):
    o=f'{out}/{os.path.basename(f)[:-4]}.jpg'
    if os.path.exists(o):continue
    im=cv2.imread(f)
    with torch.inference_mode():y=net(torch.from_numpy(im[:,:,::-1].copy()).permute(2,0,1)[None].float().div(255).to(memory_format=torch.channels_last).to(torch.bfloat16)).float().clamp(0,1)[0].permute(1,2,0).numpy()
    y=cv2.resize(y,(1920,1080),interpolation=cv2.INTER_AREA)[:,:,::-1]*255*.65+cv2.resize(im,(1920,1080),interpolation=cv2.INTER_LANCZOS4).astype(np.float32)*.35
    cv2.imwrite(o+'.part.jpg',y.clip(0,255).round().astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,96,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444]);os.replace(o+'.part.jpg',o)
    if i%40==0:print(i,len(L),round(time.time()-t),flush=True)
print('DONE',flush=True)
