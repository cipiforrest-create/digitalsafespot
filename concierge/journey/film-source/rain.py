"""Packs the open air of every picture, where the digits may fall: masks (white is outside) into one small file per film, as differences from picture to picture.

  python rain.py <folder of masks> <width> <height> <out file .bin>
"""
import glob,gzip,sys
import cv2,numpy as np
src,w,h,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
V=np.stack([cv2.resize(cv2.imread(f,0),(w,h),interpolation=cv2.INTER_AREA) for f in sorted(glob.glob(src+'/*.png'))]);V=(np.round(V/255*15)*17).astype(np.uint8)
open(out,'wb').write(gzip.compress(np.diff(V,axis=0,prepend=0).astype(np.uint8).tobytes(),9,mtime=0));print(out,V.shape,round(len(open(out,'rb').read())/1e3),'kB')
