import sys
WHICH=sys.argv[1]
if WHICH=='in':exec(open('./scene.py').read())
else:sys.argv=['x'];exec(open('./look2.py').read().split("if __name__")[0]);exec(SRC)
S.render.resolution_x=512;S.render.resolution_y=256;S.cycles.samples=96;S.render.image_settings.file_format='OPEN_EXR';S.view_settings.view_transform='Raw';S.view_settings.exposure=0
for n,p in({'corr':S0+U*28+v(0,2.2,0),'gal':E0+U*24+v(0,3.4,0)} if WHICH=='in' else {'hall':H(0,1,-13)}).items():
    cam(p,np.array(p)+np.array([0,0,-1.]),50);S.camera.data.type='PANO';S.camera.data.panorama_type='EQUIRECTANGULAR';S.render.filepath=D+f'out/env_{n}.exr';bpy.ops.render.render(write_still=True);print('ENV',n,flush=True)
