import sys
sys.argv=['x'];exec(open('./look2.py').read().split("if __name__")[0]);exec(SRC)
b=open(D+'bake.py').read();exec(b[b.index("S.cycles.samples=spp"):b.index("t=time.time()\nif what")].replace('spp','96'))
mat('glow',(.8,.9,1),emit=5);me=bpy.data.meshes.new('h');bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=12,v_segments=8,radius=1.1);bm.to_mesh(me);bm.free();me.materials.append(MT['glow']);o=bpy.data.objects.new('h',me);o.location=c2b(CR)[0].tolist();S.collection.objects.link(o)
t=time.time();size=1024;ks=['granite','wall','plinth'];bpy.ops.object.select_all(action='DESELECT')
for k in ks:OB[k].select_set(True)
bpy.context.view_layer.objects.active=OB['granite'];bpy.ops.object.join();o=OB['granite'];active(o);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=np.radians(60),island_margin=.003);bpy.ops.object.mode_set(mode='OBJECT')
im=bpy.data.images.new('lm',size,size,float_buffer=True,alpha=True);im.colorspace_settings.name='Non-Color'
for m in o.data.materials:
    n=m.node_tree.nodes.new('ShaderNodeTexImage');n.image=im;m.node_tree.nodes.active=n
bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},margin=8);px=np.empty(size*size*4,np.float32);im.pixels.foreach_get(px);uv=np.empty(len(o.data.loops)*2,np.float32);o.data.uv_layers.active.data.foreach_get('uv',uv);save('hall',o,dict(lm=px.reshape(size,size,4).astype(np.float16),uv=uv.reshape(-1,2)));print('HALL',round(time.time()-t),flush=True)
for k in('frame',):
    o=OB[k];me=o.data;ca=me.color_attributes.new('bake','FLOAT_COLOR','POINT');me.color_attributes.active_color=ca;active(o);bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},target='VERTEX_COLORS');c=np.empty(len(me.vertices)*4,np.float32);ca.data.foreach_get('color',c);save(k,o,dict(col=c.reshape(-1,4)[:,:3]))
for k in('solar','mirror','back'):save(k,OB[k])
V={k:B[k] for k in('lamp','glass')};np.savez(D+'out/space_raw.npz',**{f'{k}_{n}':np.array(x) for k,(a,b_) in V.items() for n,x in(('v',a),('f',b_))})
print('BAKED hall',round(time.time()-t),flush=True)
