import sys; A=sys.argv[1:]; sys.argv=['x']
exec(open('sea.py').read())
LAND.hide_render=True; SPL.hide_render=True; SUN.hide_render=True
for o in C.objects:
    if o.name.startswith('bead') or o.name.startswith('Sphere'): o.hide_render=True
wt_.links.remove(bgn.inputs[0].links[0]); bgn.inputs[0].default_value=lin('#DDE6FF'); bgn.inputs[1].default_value=.62
KEY.data.energy=120; RIM.data.energy=120; BOT.scale=(1,)*3; BOT.location=(0,0,0)
w,h=map(int,A[0].split('x')); setup(w,h,int(A[1]),True); S.cycles.film_transparent_glass=True; S.view_settings.exposure=.1
cam.sensor_fit='VERTICAL'; cam.sensor_height=36; cam.lens=85; CAM.location=(0,-5.35,1.35); CAM.rotation_euler=(Vector((0,0,1.05))-Vector(CAM.location)).to_track_quat('-Z','Y').to_euler()
for i in [int(x) for x in A[3].split(',')] if len(A)>3 else range(48):
    p=f'{ROOT}/out/{A[2]}/{i:03d}.png'
    if os.path.exists(p): continue
    BOT.rotation_euler=(0,0,i/48*2*math.pi); shot(p); print('T',i,flush=True)
