import pyoidn,numpy as np,cv2
f=lambda a:((np.log2(np.maximum(a,0)+2**-10)+10)/14*255).clip(0,255).astype(np.uint8)
for n in('arch','hall'):
    L=np.load(f'out/{n}.npz')['lm'][...,:3].astype(np.float32);o=pyoidn.denoise(np.ascontiguousarray(L),hdr=True,filter_type='RTLightmap');np.save(f'out/{n}_dn.npy',o.astype(np.float16));print(n,o.shape)
    if n=='arch':cv2.imwrite('t.jpg',np.hstack([f(L)[500:1200,500:1400,::-1],f(o)[500:1200,500:1400,::-1]]))
