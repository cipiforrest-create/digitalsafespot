"""Takes back what sharpening overdid: no pixel may be darker or much brighter than its surroundings in the real video, so no dark lines around edges.

  python calm.py <pictures before sharpening> <sharpened pictures> <out folder>
"""
import glob,os,sys
from concurrent.futures import ThreadPoolExecutor
import cv2,numpy as np
cv2.setNumThreads(1)
def clamp(raw,sharp):
    u=cv2.resize(raw,(1920,1080),interpolation=cv2.INTER_CUBIC);k=np.ones((5,5),np.uint8);lo=cv2.erode(u,k).astype(np.int16)-2;hi=cv2.dilate(u,k).astype(np.int16)+10
    s=sharp.astype(np.int16);d=np.minimum(s-lo,0)            # only the part that went too dark, softly given back
    s=s-np.round(d*.95).astype(np.int16);return np.minimum(s,np.maximum(hi,s-((s-hi)*7//10))).clip(0,255).astype(np.uint8)
def job(a):
    raw,sharp,out=a;cv2.imwrite(out,clamp(cv2.imread(raw),cv2.imread(sharp)),[1,97,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
raw,sharp,out=sys.argv[1:4];os.makedirs(out,exist_ok=True);names=sorted(glob.glob(sharp+'/*.*'))
with ThreadPoolExecutor(4) as ex:list(ex.map(job,[(r,s,f'{out}/{os.path.basename(s).rsplit(".",1)[0]}.jpg') for r,s in zip(sorted(glob.glob(raw+'/*.*')),names)]))
