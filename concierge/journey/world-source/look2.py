src=open('./scene.py').read().replace("exec(open(D+'arch.py').read().split(\"import bpy,bmesh\",1)[0]);exec(open(D+'arch.py').read())","exec(open(D+'space.py').read())")
a=src.index("RK={}");b=src.index("def tube");src=src[:a]+src[b:];a=src.index("tube('line'");b=src.index("w=bpy.data.worlds.new");src=src[:a]+src[b:]
src=src.replace("OB={k:mesh","mat('frame',(.32,.31,.30),.32,.95);mat('solar',(.01,.016,.05),.2,.3);mat('mirror',(.5,.55,.6),.06,1);mat('back',(.05,.05,.055),.5,.5)\nOB={k:mesh").replace("for k in('glass','case')","for k in('glass',)")
src=src.replace("so=bpy","sl.energy=3.2;so=bpy").replace("az,el=np.radians(13),np.radians(24)","az,el=np.radians(-62),np.radians(4)")
a=src.index("im=bpy.data.images.load");b=src.index("S.render.engine='CYCLES'");src=src[:a]+"""
# earth light from below, black sky above
tc=nt.nodes.new('ShaderNodeTexCoord');sp=nt.nodes.new('ShaderNodeSeparateXYZ');rp=nt.nodes.new('ShaderNodeValToRGB');nt.links.new(tc.outputs['Generated'],sp.inputs[0]);nt.links.new(sp.outputs[2],rp.inputs[0]);rp.color_ramp.elements[0].position=.0;rp.color_ramp.elements[0].color=(.0,.0,.0,1);rp.color_ramp.elements[1].position=1.;rp.color_ramp.elements[1].color=(0,0,0,1)
mr=nt.nodes.new('ShaderNodeMapRange');mr.inputs['From Min'].default_value=-1;mr.inputs['From Max'].default_value=-.3;mr.inputs['To Min'].default_value=1;mr.inputs['To Max'].default_value=0;nt.links.new(sp.outputs[2],mr.inputs[0]);mx=nt.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs[6].default_value=(.001,.0014,.003,1);mx.inputs[7].default_value=(.06,.13,.26,1);nt.links.new(mr.outputs[0],mx.inputs[0]);nt.links.new(mx.outputs[2],nt.nodes['Background'].inputs['Color'])
"""+src[b:]
SRC=src
if __name__=='__main__' and len(sys.argv)>1 if 'sys' in globals() else True:
    import sys
    exec(src);S.render.resolution_x=640;S.render.resolution_y=360;S.cycles.samples=16
    for k,(p,t_,f) in {7:(H(-30,26,92),H(-10,-2,0),50),8:(H(0,.6,-3.6),H(0,.9,-18),52)}.items():
        cam(p,t_,f);S.render.filepath=D+f'prev{k}.png';bpy.ops.render.render(write_still=True);print('SHOT',k,flush=True)
