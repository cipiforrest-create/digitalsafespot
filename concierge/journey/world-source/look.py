exec(open('./scene.py').read())
# water for the preview
mat('water',(.01,.018,.022),.06);me=mesh('water',[(-4000,0,4000),(4000,0,4000),(4000,0,-4000),(-4000,0,-4000)],[(0,1,2,3)],'water')
V={1:(v(-3,3.4,31),v(.6,6.3,0),42),2:(v(15.5,4.4,-15),v(2,5.,-90),46),3:(v(14.6,6.1,-115.6),v(12.5,5.4,-128),46),4:(C(17,.9,1.75),C(30,.2,1.7),50),5:(L(3.5,0,2.2),L(28,.6,2.6),52),6:(LIFT+v(-.5,62,0.6),v(8,0,-60),52)}
S.render.resolution_x=640;S.render.resolution_y=360;S.cycles.samples=int(sys.argv[2]) if len(sys.argv)>2 else 24
for k in sys.argv[1].split(','):
    cam(*V[int(k)]);S.render.filepath=D+f'prev{k}.png';t=time.time();bpy.ops.render.render(write_still=True);print('SHOT',k,round(time.time()-t),flush=True)
