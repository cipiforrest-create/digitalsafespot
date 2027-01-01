exec(open('./scene.py').read())
what=sys.argv[1];spp=int(sys.argv[2]);size=int(sys.argv[3]) if len(sys.argv)>3 else 2048
# glow of the hologram, the screens and the tablet, only for the light calculation
mat('holo',(.72,.88,1),emit=3.2);mat('scr',(.95,.93,.9),emit=1.5)
def gq(n,m,c,w,h,nn):
    t=np.cross(v(0,1,0),nn);t/=np.linalg.norm(t);c=np.array(c);mesh(n,[c-t*w/2-v(0,h/2,0),c+t*w/2-v(0,h/2,0),c+t*w/2+v(0,h/2,0),c-t*w/2+v(0,h/2,0)],[(0,1,2,3)],m)
box_=lambda c,s:None
me=bpy.data.meshes.new('h');bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=12,v_segments=8,radius=.55);bm.to_mesh(me);bm.free();me.materials.append(MT['holo']);o=bpy.data.objects.new('h',me);o.location=c2b(C(28,-1.3,1.3))[0].tolist();o.scale=(1,1,1.7);S.collection.objects.link(o)
for i in range(4):gq(f'hp{i}','holo',C(30+i*.5,.3+i*.85,1.7),.7,1.1,-U)
for a,b,s in CASES:
    yw=np.radians(38)*s;n_=-U*np.cos(yw)+W*s*np.sin(abs(yw));n_/=np.linalg.norm(n_);gq('sc%d'%a,'scr',L(a,b,2.2)-n_*.35,3.5,3.,n_)
gq('tab','scr',TB+v(0,2.1,0),3.0,1.8,tn)
S.cycles.samples=spp;S.cycles.use_denoising=False;S.render.bake.margin=8;S.cycles.max_bounces=6
def active(o):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
def save(n,o,extra={}):
    me=o.data;me.calc_loop_triangles();nv=len(me.vertices);co=np.empty(nv*3,np.float32);me.vertices.foreach_get('co',co);nl=len(me.loops);li=np.empty(nl,np.int32);me.loops.foreach_get('vertex_index',li);nt=len(me.loop_triangles);tl=np.empty(nt*3,np.int32);me.loop_triangles.foreach_get('loops',tl);tm=np.empty(nt,np.int32);me.loop_triangles.foreach_get('material_index',tm);nr=np.empty(nl*3,np.float32);me.corner_normals.foreach_get('vector',nr)
    b2c=lambda a:np.stack([a[:,0],a[:,2],-a[:,1]],1);np.savez(D+f'out/{n}.npz',co=b2c(co.reshape(-1,3)),li=li,tl=tl.reshape(-1,3),tm=tm,nr=b2c(nr.reshape(-1,3)),mats=np.array([m.name for m in me.materials]),**extra)
t=time.time()
if what=='arch':
    ks=['slate','granite','roof','soffit','wall','plinth','soil'];bpy.ops.object.select_all(action='DESELECT')
    for k in ks:OB[k].select_set(True)
    bpy.context.view_layer.objects.active=OB['slate'];bpy.ops.object.join();o=OB['slate'];active(o)
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=np.radians(60),island_margin=.0016,area_weight=0,correct_aspect=True,scale_to_bounds=False);bpy.ops.object.mode_set(mode='OBJECT')
    im=bpy.data.images.new('lm',size,size,float_buffer=True,alpha=True);im.colorspace_settings.name='Non-Color'
    for m in o.data.materials:
        n=m.node_tree.nodes.new('ShaderNodeTexImage');n.image=im;m.node_tree.nodes.active=n
    print('UV',round(time.time()-t),flush=True);bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},margin=8);px=np.empty(size*size*4,np.float32);im.pixels.foreach_get(px);uv=np.empty(len(o.data.loops)*2,np.float32);o.data.uv_layers.active.data.foreach_get('uv',uv);save('arch',o,dict(lm=px.reshape(size,size,4).astype(np.float16),uv=uv.reshape(-1,2)))
else:
    for k in what.split(','):
        o=OB[k] if k in OB else RK[k];me=o.data;ca=me.color_attributes.new('bake','FLOAT_COLOR','POINT');me.color_attributes.active_color=ca;active(o);bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},target='VERTEX_COLORS');c=np.empty(len(me.vertices)*4,np.float32);ca.data.foreach_get('color',c);save(k,o,dict(col=c.reshape(-1,4)[:,:3]));print('VC',k,round(time.time()-t),flush=True)
print('BAKED',what,round(time.time()-t),flush=True)
