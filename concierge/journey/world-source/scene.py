import bpy,bmesh,sys,numpy as np,time
sys.path.insert(0,'../world')
D='./'
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
exec(open(D+'arch.py').read().split("import bpy,bmesh",1)[0]);exec(open(D+'arch.py').read())
def c2b(V):V=np.asarray(V,np.float32).reshape(-1,3);return np.stack([V[:,0],-V[:,2],V[:,1]],1)
MT={}
def mat(n,col,rough=.6,metal=0,emit=0,glass=False):
    m=bpy.data.materials.new(n);m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(*col,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
    if emit:p.inputs['Emission Color'].default_value=(*col,1);p.inputs['Emission Strength'].default_value=emit
    if glass:p.inputs['Alpha'].default_value=.06;p.inputs['Roughness'].default_value=.02
    MT[n]=m;return m
mat('slate',(.045,.05,.055),.28);mat('granite',(.05,.055,.06),.14);mat('dark',(.02,.022,.025),.35,.7);mat('roof',(.16,.17,.18),.38,.85);mat('soffit',(.11,.115,.12),.6);mat('wall',(.10,.105,.11),.7);mat('plinth',(.06,.063,.068),.3);mat('soil',(.02,.017,.012),.9)
mat('lamp',(1,.93,.82),emit=26);mat('pillar',(.86,.94,1),emit=7);mat('line',(.93,.96,1),emit=34);mat('vein',(.9,.95,1),emit=60);mat('glass',(.8,.9,.95),glass=True);mat('case',(.8,.9,.95),glass=True);mat('rock',(.085,.088,.092),.75);mat('ground',(.06,.065,.055),.85)
def mesh(n,V,F,m,smooth=False):
    me=bpy.data.meshes.new(n);me.from_pydata(c2b(V).tolist(),[],[tuple(int(i) for i in f) for f in F]);me.materials.append(MT[m]);me.update();o=bpy.data.objects.new(n,me);S.collection.objects.link(o)
    if smooth:me.shade_smooth()
    return o
def tris(n,V,F,m,smooth=True):
    me=bpy.data.meshes.new(n);V=c2b(V);F=np.asarray(F,np.int32);me.vertices.add(len(V));me.vertices.foreach_set('co',V.ravel());me.loops.add(len(F)*3);me.loops.foreach_set('vertex_index',F.ravel());me.polygons.add(len(F));me.polygons.foreach_set('loop_start',np.arange(0,len(F)*3,3,dtype=np.int32));me.polygons.foreach_set('loop_total',np.full(len(F),3,np.int32));me.update(calc_edges=True);me.validate();me.materials.append(MT[m])
    if smooth:me.shade_smooth()
    o=bpy.data.objects.new(n,me);S.collection.objects.link(o);return o
OB={k:mesh(k,V,F,k) for k,(V,F) in B.items()}
for k in('glass','case'):OB[k].visible_shadow=False;OB[k].visible_diffuse=False
def ply(n):
    b=open(D+f'src/{n}.ply','rb').read();h=b.index(b'end_header\n')+11;t=b[:h].decode();nv=int(t.split('element vertex ')[1].split()[0]);nf=int(t.split('element face ')[1].split()[0]);import re
    pr=re.findall(r'property (\w+) (\w+)',t.split('element vertex')[1].split('element face')[0]);dt=np.dtype([(b_,{'float':'<f4','double':'<f8','uchar':'u1'}[a]) for a,b_ in pr]);V=np.frombuffer(b,dt,nv,h);F=np.frombuffer(b,np.dtype([('n','u1'),('i','<i4',3)]),nf,h+nv*dt.itemsize);return np.stack([V['x'],V['y'],V['z']],1),F['i']
RK={}
for n in('x_lo','island','rocks','landing','atrium'):RK[n]=tris(n,*ply(n),'rock')
z=np.load(D+'src/far.npz');X,Y,Z=z['X'],z['Y'],z['Z'];r,c=X.shape;i=np.arange(r*c).reshape(r,c);a,b,c_,d=i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1];F=np.concatenate([np.stack([a,b,c_],-1).reshape(-1,3),np.stack([a,c_,d],-1).reshape(-1,3)]);V=np.stack([X,Y,Z],-1).reshape(-1,3);k=(V[F][:,:,1]>-7.5).any(1);RK['far']=tris('far',V,F[k],'ground')
def tube(n,Ps,r,m,k=6):
    cu=bpy.data.curves.new(n,'CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=1
    for P in Ps:
        P=c2b(P);s=cu.splines.new('POLY');s.points.add(len(P)-1);s.points.foreach_set('co',np.c_[P,np.ones(len(P))].astype(np.float32).ravel())
    cu.materials.append(MT[m]);o=bpy.data.objects.new(n,cu);S.collection.objects.link(o);return o
tube('line',[LINE],.045,'line');ve=np.load(D+'src/veins.npz');tube('veins',[ve[k] for k in ve.files if k.endswith('_1')],.075,'vein');tube('veins2',[ve[k] for k in ve.files if k.endswith('_0')],.03,'vein')
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;nt=w.node_tree;im=bpy.data.images.load(D+'out/pano_eq.png');e=nt.nodes.new('ShaderNodeTexEnvironment');e.image=im;mp=nt.nodes.new('ShaderNodeMapping');tc=nt.nodes.new('ShaderNodeTexCoord');nt.links.new(tc.outputs['Generated'],mp.inputs['Vector']);nt.links.new(mp.outputs['Vector'],e.inputs['Vector']);nt.links.new(e.outputs['Color'],nt.nodes['Background'].inputs['Color']);nt.nodes['Background'].inputs['Strength'].default_value=1.7
# Blender's equirect centre looks down -Y... our front (-z) is Blender +Y, so turn it by 90 degrees
mp.inputs['Rotation'].default_value=(0,0,np.radians(ENVROT) if 'ENVROT' in globals() else np.radians(-90))
sl=bpy.data.lights.new('sun','SUN');sl.energy=.55;sl.color=(1,.9,.76);sl.angle=.09;so=bpy.data.objects.new('sun',sl);S.collection.objects.link(so)
from mathutils import Vector
az,el=np.radians(13),np.radians(24);dr=c2b(v(np.sin(az)*np.cos(el),np.sin(el),-np.cos(az)*np.cos(el)))[0];so.rotation_euler=Vector((-dr).tolist()).to_track_quat('-Z','Y').to_euler()
S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.use_denoising=True;S.view_settings.view_transform='AgX';S.view_settings.look='None';S.view_settings.exposure=1.0;S.cycles.max_bounces=5;S.cycles.transparent_max_bounces=12
def cam(p,t,fov):
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);S.collection.objects.link(o);p,t=c2b(p)[0],c2b(t)[0];from mathutils import Vector
    o.location=Vector(p.tolist());o.rotation_euler=(Vector((t-p).tolist())).to_track_quat('-Z','Y').to_euler();c.sensor_fit='VERTICAL';c.angle_y=np.radians(fov);c.clip_end=9000;c.clip_start=.05;S.camera=o
