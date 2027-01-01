import os;os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
import cv2,numpy as np,OpenEXR
for a,b in(('corr','env-corr'),('gal','env-gal'),('hall','env-hall')):
    ch=OpenEXR.File(f'out/env_{a}.exr').channels();e=next(c.pixels for c in ch.values() if c.pixels.ndim==3)[:,:,2::-1];print(a,e.shape,e.max(),np.median(e));e=np.minimum(e,14);l=(np.log2(np.maximum(e,0)+2**-10)+10)/14;cv2.imwrite(f'pub/{b}.webp',(l*255).clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,94])
v=[cv2.imread(f'pub/env-{k}.webp') for k in('corr','gal','hall')];cv2.imwrite('t.jpg',np.hstack(v))
