import sys; A=sys.argv[1:]; sys.argv=['x']
exec(open('sea.py').read())
LAND.hide_render=True; SPL.hide_render=True; SUN.hide_render=True
for o in C.objects:
    if o.name.startswith('bead') or o.name.startswith('Sphere'): o.hide_render=True
wt_.links.remove(bgn.inputs[0].links[0]); bgn.inputs[0].default_value=lin('#DDE6FF'); bgn.inputs[1].default_value=.62
KEY.data.energy=120; RIM.data.energy=120; BOT.scale=(1,)*3; BOT.location=(0,0,0)
w,h=map(int,A[0].split('x')); setup(w,h,int(A[1]),True); S.cycles.film_transparent_glass=True; S.view_settings.exposure=.1
cam.sensor_fit='VERTICAL'; cam.sensor_height=36; cam.lens=85; CAM.location=(0,-5.35,1.35); CAM.rotation_euler=(Vector((0,0,1.05))-Vector(CAM.location)).to_track_quat('-Z','Y').to_euler()

for o in C.objects:
    if o.name.startswith('cap'): o.hide_render=True
BOT.rotation_euler=(0,math.radians(-9),math.radians(-44)); BOT.location=(.16,0,0)
BOT.rotation_mode='ZYX'
from mathutils import Euler,Matrix
BOT.matrix_world=Matrix.Translation((.17,0,0))@Matrix.Rotation(math.radians(-9),4,'Y')@Matrix.Rotation(math.radians(-44),4,'Z')
for nm in ('up','down'):
    if nm=='down':
        for o in C.objects:
            if o.name.startswith('noz') or o.name.startswith('hole'): o.location.z-=.085
    shot(f'{ROOT}/out/nocap/{nm}.png')
