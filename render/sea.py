import bpy, sys, os, math, time
import numpy as np
from mathutils import Vector
ROOT=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; C=S.collection; rng=np.random.default_rng(7)
def lin(h):
    h=h.lstrip('#'); f=lambda c:(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4); return tuple(f(int(h[i:i+2],16)/255) for i in (0,2,4))+(1,)
def mat(n,col='#ffffff',rough=.5,**k):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=lin(col); b.inputs['Roughness'].default_value=rough
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    return m
def P(m): return m.node_tree.nodes['Principled BSDF']
ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def ez(t,a,b): return float(ss(t,a,b))
def lerp(a,b,t): return a+(b-a)*t

# ---------- noise
_p=rng.permutation(256); _p=np.concatenate([_p,_p,_p]); _g=rng.uniform(0,2*np.pi,256); _gx,_gy=np.cos(_g),np.sin(_g)
def perlin(x,y):
    xi=np.floor(x).astype(int); yi=np.floor(y).astype(int); xf=x-xi; yf=y-yi; xi&=255; yi&=255
    u=xf**3*(xf*(xf*6-15)+10); v=yf**3*(yf*(yf*6-15)+10)
    def g(ix,iy,dx,dy): h=_p[_p[ix]+iy]; return _gx[h]*dx+_gy[h]*dy
    a=g(xi,yi,xf,yf); b=g(xi+1,yi,xf-1,yf); c=g(xi,yi+1,xf,yf-1); d=g(xi+1,yi+1,xf-1,yf-1)
    return (a+(b-a)*u)+((c+(d-c)*u)-(a+(b-a)*u))*v
def ridged(x,y,o=7,s=.034):
    h=0;a=1;w=1
    for i in range(o):
        n=(1-np.abs(perlin(x*s+i*17.3,y*s-i*9.1))*1.9); n=np.clip(n,0,1)**2*w; h=h+n*a; w=np.clip(n*1.7,0,1); a*=.5; s*=2.07
    return h
# ---------- land and sea on one grid
NX,NY=(520,620)
u=np.linspace(-1,1,NX); gx=np.sign(u)*(np.abs(u)*16+np.abs(u)**2.6*74); v=np.linspace(0,1,NY); gy=-30+v*0; 
gy=np.where(v<.5,-34+(v/.5)*46,12+((v-.5)/.5)**1.9*108)
X,Y=np.meshgrid(gx,gy); X=X.astype(np.float64); Y=Y.astype(np.float64)
warpx=perlin(X*.05,Y*.05)*7; warpy=perlin(X*.05+40,Y*.05)*7
MT=ridged(X+warpx,Y+warpy); MT=np.maximum(MT-.3,0)**1.12*6.0
for px,py,ph,pw in [(-9,4,6,11),(12,14,7,13),(-22,30,8,16),(4,38,7,14),(26,96,13,24),(52,104,11,22),(-48,100,9.5,24),(-14,108,6,20),(-80,92,11,22),(84,96,13,24)]:
    rr=np.hypot(X-px+warpx*.5,(Y-py)+warpy*.5); MT+=ph*np.clip(1-rr/pw,0,1)**1.25*(.72+.4*ridged(X+px,Y,5,.11))
MT+=.5*np.abs(perlin(X*.6,Y*.6))+.22*np.abs(perlin(X*1.7,Y*1.7))
FAR=np.maximum(ss(Y,70,90),ss(np.abs(X)+Y*.18,62,80)); MT=MT*(1-.12*FAR)+FAR*.4
R0=np.hypot(X,Y)
me=bpy.data.meshes.new('land'); idx=np.arange(NX*NY).reshape(NY,NX); q=np.stack([idx[:-1,:-1],idx[:-1,1:],idx[1:,1:],idx[1:,:-1]],-1).reshape(-1,4)
me.vertices.add(NX*NY); me.loops.add(q.size); me.polygons.add(len(q)); me.loops.foreach_set('vertex_index',q.ravel()); me.polygons.foreach_set('loop_start',np.arange(0,q.size,4)); me.update(calc_edges=True)
me.polygons.foreach_set('use_smooth',np.ones(len(q),bool)); at=me.attributes.new('melt','FLOAT','POINT'); ac=me.attributes.new('crest','FLOAT','POINT')
LAND=bpy.data.objects.new('land',me); C.objects.link(LAND)
W=[]
for i in range(46):
    L=7.5*.88**i+.16; a=rng.normal(math.radians(100),.75); W.append((2*np.pi/L,a,.0105*L**.92,rng.uniform(0,6.28),.62))
def ocean(t,wx,wy):
    h=np.zeros_like(wx); 
    for k,a,A,ph,Q in W:
        th=k*(np.cos(a)*wx+np.sin(a)*wy)-max(1,round(math.sqrt(9.8*k)*.55*4/6.28318))*6.28318/4*t+ph; h+=A*(np.exp(np.sin(th)*.95-.95)*1.9-.72)
    return h
def land_state(f,t):
    R=-10+118*ez(f,8,66)**1.15 if f<500 else 200
    m=ss(R-R0+perlin(X*.16,Y*.16)*6,0,13)*(1-FAR)
    o=ocean(t,X,Y)*(1-.75*ss(Y,40,95))
    front=np.exp(-((R0-R+5)/3.2)**2)*1.5*(1-FAR)*(1-ez(f,52,66))
    rip=f-51; r2=R0
    if 0<rip<60: o=o+(1-ss(np.float64(rip),36,58))*(.34*np.exp(-((r2-rip*.17)/.5)**2)*math.exp(-rip/17)*np.cos((r2-rip*.17)*5)+ .10*np.exp(-((r2-rip*.1)/.35)**2)*math.exp(-rip/24))
    Z=MT*(1-m)**1.25+o*m+front*m
    co=np.empty((NX*NY,3),np.float32); co[:,0]=X.ravel(); co[:,1]=Y.ravel(); co[:,2]=Z.ravel()
    me.vertices.foreach_set('co',co.ravel()); at.data.foreach_set('value',ss(m,.35,.8).ravel().astype(np.float32)); ac.data.foreach_set('value',(ss(o,.16,.52)*m).ravel().astype(np.float32)); me.update(); LAND.update_tag()
lm=mat('land'); nt=lm.node_tree; N,L=nt.nodes,nt.links; out=N['Material Output']; salt=P(lm)
geo=N.new('ShaderNodeNewGeometry'); tcn=N.new('ShaderNodeTexCoord')
n1=N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value=.35; n1.inputs['Detail'].default_value=9; L.new(geo.outputs['Position'],n1.inputs['Vector'])
cr=N.new('ShaderNodeValToRGB'); e=cr.color_ramp; e.elements[0].position=.3; e.elements[0].color=lin('#D9715A'); e.elements[1].position=.72; e.elements[1].color=lin('#FBE3DA'); x=e.elements.new(.5); x.color=lin('#F0A591'); L.new(n1.outputs[0],cr.inputs[0]); L.new(cr.outputs[0],salt.inputs['Base Color'])
salt.inputs['Roughness'].default_value=.38; salt.inputs['Subsurface Weight'].default_value=.0
vo=N.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value=2.2; L.new(geo.outputs['Position'],vo.inputs['Vector']); vo.feature='F1'; vo.distance='CHEBYCHEV'
bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.55; bp.inputs['Distance'].default_value=.22; L.new(vo.outputs['Distance'],bp.inputs['Height']); L.new(bp.outputs[0],salt.inputs['Normal'])
wt=N.new('ShaderNodeBsdfPrincipled'); wt.inputs['Roughness'].default_value=.06; wt.inputs['IOR'].default_value=1.33
cm=N.new('ShaderNodeMix'); cm.data_type='RGBA'; cm.inputs['A'].default_value=(.0012,.006,.115,1); cm.inputs['B'].default_value=(.03,.13,.42,1); a2=N.new('ShaderNodeAttribute'); a2.attribute_name='crest'; L.new(a2.outputs['Fac'],cm.inputs['Factor']); L.new(cm.outputs['Result'],wt.inputs['Base Color'])
wn=N.new('ShaderNodeTexNoise'); wn.inputs['Scale'].default_value=3.2; wn.inputs['Detail'].default_value=6; wn.noise_dimensions='4D'; L.new(geo.outputs['Position'],wn.inputs['Vector']); wb=N.new('ShaderNodeBump'); wb.inputs['Strength'].default_value=.22; wb.inputs['Distance'].default_value=.12; L.new(wn.outputs[0],wb.inputs['Height']); L.new(wb.outputs[0],wt.inputs['Normal'])
a1=N.new('ShaderNodeAttribute'); a1.attribute_name='melt'; mx=N.new('ShaderNodeMixShader'); L.new(a1.outputs['Fac'],mx.inputs[0]); L.new(salt.outputs[0],mx.inputs[1]); L.new(wt.outputs[0],mx.inputs[2]); L.new(mx.outputs[0],out.inputs[0]); me.materials.append(lm)

# ---------- the bottle, measured from the product photo (275 px = body radius)
U=1/1000
def lathe(name,prof,m,seg=160,rib=None,smooth=True):
    pr=np.array(prof,float)*U; a=np.linspace(0,2*np.pi,seg,endpoint=False); vs=[]
    for r,z in pr:
        rr=r*(1+(rib*np.cos(a*rib_n) if rib else 0)); vs.append(np.stack([rr*np.sin(a),-rr*np.cos(a),np.full(seg,z)],-1))
    vs=np.concatenate(vs); n=len(pr); fs=[(i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j) for i in range(n-1) for j in range(seg)]
    d=bpy.data.meshes.new(name); d.from_pydata(vs.tolist(),[],fs); o=bpy.data.objects.new(name,d); C.objects.link(o); d.materials.append(m)
    for p in d.polygons: p.use_smooth=smooth
    uv=d.uv_layers.new(); 
    for p in d.polygons:
        for li in p.loop_indices:
            vi=d.loops[li].vertex_index; j=vi%seg; i=vi//seg; uu=j/seg
            if uu<.001 and any(d.loops[k].vertex_index%seg>seg*.6 for k in p.loop_indices): uu=1.0
            uv.data[li].uv=((uu+.5)%1.0 if not(uu==.5 and any(d.loops[k].vertex_index%seg<seg/2 and d.loops[k].vertex_index%seg>0 for k in p.loop_indices)) else 1.0, (pr[i,1]/U)/(1728*H_LABEL))
    o.parent=BOT; return o
H_LABEL=.75  # label is 4096x3072 around a 1728 px circumference
rib_n=78
BOT=bpy.data.objects.new('BOT',None); C.objects.link(BOT)
bm=mat('body','#F2F2F4',.2,Coat_Weight=.35,Coat_Roughness=.06); nt=bm.node_tree; ti=nt.nodes.new('ShaderNodeTexImage')
lab=ROOT+'/label.png'
if os.path.exists(lab):
    ti.image=bpy.data.images.load(lab); ti.extension='EXTEND'; mi=nt.nodes.new('ShaderNodeMix'); mi.data_type='RGBA'; mi.inputs['A'].default_value=lin('#F2F2F4'); nt.links.new(ti.outputs[0],mi.inputs['B']); nt.links.new(ti.outputs[1],mi.inputs['Factor']); nt.links.new(mi.outputs['Result'],P(bm).inputs['Base Color'])
arc=lambda cx,cz,r,a0,a1,n:[(cx+r*math.cos(math.radians(a)),cz+r*math.sin(math.radians(a))) for a in np.linspace(a0,a1,n)]
body=[(0,14),(150,10)]+arc(213,62,62,-90,0,10)+[(275,z) for z in np.linspace(90,1285,40)]+[(275-150*(1-math.cos(t)),1285+190*math.sin(t)) for t in np.linspace(0.05,math.pi/2,16)]+[(140,1478),(140,1500)]
lathe('body',body,bm)
wp=mat('white','#ECECEE',.32); lathe('collar',[(120,1492),(150,1492),(153,1500),(153,1520),(148,1528),(147,1700),(150,1712),(146,1735),(128,1738)],wp,seg=78*8,rib=.012)
lathe('ring',[(126,1735),(131,1742),(130,1830),(125,1842),(80,1842)],wp); lathe('noz',[(78,1835),(78,2030),(74,2042),(0,2044)],wp)
hole=lathe('hole',[(0,0),(29,0),(33,3),(33,8),(29,8)],mat('hole','#C9CACE',.4),seg=48); hole.rotation_euler=(math.radians(90),0,0); hole.location=(0,-.076,1.985)
gl=mat('cap','#ffffff',.03,Transmission_Weight=1.0,IOR=1.25); lathe('cap',[(131,1838),(130,1850),(126,2080),(120,2094),(0,2097),(0,2091),(117,2088),(122,2076),(126,1850),(127,1838)],gl)
BOT.scale=(1.05,)*3
for o in C.objects:
    if o.name.startswith('cap'): o.visible_shadow=False; o.visible_diffuse=False
# water beads on the bottle
drop=mat('drop','#ffffff',.0,Transmission_Weight=1.0,IOR=1.33)
bpy.ops.mesh.primitive_uv_sphere_add(segments=14,ring_count=8,radius=1); D0=bpy.context.object; D0.data.materials.append(drop); [setattr(p,'use_smooth',True) for p in D0.data.polygons]; D0.hide_render=True
def beads(n=230):
    for i in range(n):
        a=rng.uniform(0,2*np.pi); z=rng.uniform(.12,1.42); r=.275 if z<1.285 else .275-.15*(1-math.cos(math.asin(min(1,(z-1.285)/.19)))); s=rng.choice([.004,.006,.008,.012],p=[.45,.3,.18,.07])*rng.uniform(.8,1.25)
        o=bpy.data.objects.new('bead',D0.data); C.objects.link(o); o.location=(r*math.sin(a),-r*math.cos(a),z); o.scale=(s,s*.55,s*rng.uniform(1,1.5)); o.rotation_euler=(0,0,a); o.parent=BOT; o.visible_shadow=False; o.visible_diffuse=False
beads()
# splash: one merged mesh, stretched along its travel
ND=520; ico_v,ico_f=None,None
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=1); _o=bpy.context.object; ico_v=np.array([v.co for v in _o.data.vertices]); ico_f=np.array([p.vertices[:] for p in _o.data.polygons]); bpy.data.objects.remove(_o)
sa=rng.uniform(0,2*np.pi,ND); sv=rng.uniform(1.6,6.2,ND)*rng.uniform(.6,1,ND); so=rng.uniform(.5,1.75,ND); ssz=np.clip(rng.lognormal(-4.0,.55,ND),.006,.06); st0=rng.uniform(0,.22,ND)
sm=bpy.data.meshes.new('splash'); nf=len(ico_v); faces=np.concatenate([ico_f+i*nf for i in range(ND)]); sm.from_pydata(np.zeros((ND*nf,3)).tolist(),[],faces.tolist()); [setattr(p,'use_smooth',True) for p in sm.polygons]; sm.materials.append(drop); SPL=bpy.data.objects.new('splash',sm); C.objects.link(SPL); SPL.visible_shadow=False; SPL.visible_diffuse=False
def splash(f,start=50):
    t=(f-start)/24*1.15-st0; r=.3+so*np.maximum(t,0); z=sv*t-4.4*t*t; vz=sv-8.8*t; vr=so; n=np.hypot(vz,vr); live=(t>0)&(z>-.25)
    ax=np.stack([np.sin(sa)*vr/n,-np.cos(sa)*vr/n,vz/n],-1); st=1+np.clip(n*.16,0,.9); s=np.where(live,ssz*np.clip(1.25-t*.5,.3,1),0)
    loc=ico_v[None]*s[:,None,None]; along=(loc*ax[:,None]).sum(-1,keepdims=True); loc=loc+ax[:,None]*along*(st-1)[:,None,None]
    c=np.stack([r*np.sin(sa),-r*np.cos(sa),np.where(live,z,-5)],-1); sm.vertices.foreach_set('co',(loc+c[:,None]).astype(np.float32).ravel()); sm.update(); SPL.update_tag()

# ---------- dawn light
S.world=bpy.data.worlds.new('w'); S.world.use_nodes=True; wt_=S.world.node_tree; bgn=wt_.nodes['Background']; tc=wt_.nodes.new('ShaderNodeTexCoord'); sp=wt_.nodes.new('ShaderNodeSeparateXYZ'); wt_.links.new(tc.outputs['Generated'],sp.inputs[0]); ra=wt_.nodes.new('ShaderNodeValToRGB'); wt_.links.new(sp.outputs['Z'],ra.inputs[0]); ra.color_ramp.interpolation='B_SPLINE'; el=ra.color_ramp.elements
el[0].position=0; el[0].color=lin('#FFC3AE'); el[1].position=1; el[1].color=lin('#0A1A9E')
for p_,c_ in ((.07,'#F6B9BE'),(.17,'#A9A7E4'),(.34,'#4B62DA'),(.6,'#1B32C0')): x=el.new(p_); x.color=lin(c_)
wt_.links.new(ra.outputs[0],bgn.inputs[0]); bgn.inputs[1].default_value=1.05
su=bpy.data.lights.new('sun','SUN'); su.energy=4.2; su.angle=.02; su.color=lin('#FFD2B0')[:3]; SUN=bpy.data.objects.new('sun',su); C.objects.link(SUN); SUN.rotation_euler=Vector((.75,.62,-.34)).to_track_quat('-Z','Y').to_euler()
if len(sys.argv)>1 and sys.argv[1][0]=='p':  # phones: a paler sky for the headline, seen by the camera only
    rb=wt_.nodes.new('ShaderNodeValToRGB'); rb.color_ramp.interpolation='B_SPLINE'; wt_.links.new(sp.outputs['Z'],rb.inputs[0]); e2=rb.color_ramp.elements
    e2[0].position=0; e2[0].color=lin('#FFC3AE'); e2[1].position=1; e2[1].color=lin('#93A6F2')
    for p_,c_ in ((.07,'#F9C6C6'),(.17,'#D3C8EE'),(.34,'#B3BDF4'),(.6,'#9DB0F4')): x=e2.new(p_); x.color=lin(c_)
    lp_=wt_.nodes.new('ShaderNodeLightPath'); mm=wt_.nodes.new('ShaderNodeMix'); mm.data_type='RGBA'; wt_.links.new(lp_.outputs['Is Camera Ray'],mm.inputs['Factor']); wt_.links.new(ra.outputs[0],mm.inputs['A']); wt_.links.new(rb.outputs[0],mm.inputs['B']); wt_.links.new(mm.outputs['Result'],bgn.inputs[0])
def area(loc,to,size,e,col):
    l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size,l.size_y=size; l.energy=e; l.color=lin(col)[:3]; o=bpy.data.objects.new('a',l); C.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; return o
KEY=area((-3.2,-3.2,3.2),(0,0,1.1),(1.2,3.4),190,'#ffffff'); RIM=area((2.8,1.8,2.6),(0,0,1.1),(.7,3.2),150,'#BFD0FF')
LC=bpy.data.collections.new('lit'); [LC.objects.link(o) for o in C.objects if o.parent==BOT or o.name=='splash']
for a_ in (KEY,RIM): a_.light_linking.receiver_collection=LC
cam=bpy.data.cameras.new('cam'); CAM=bpy.data.objects.new('cam',cam); C.objects.link(CAM); S.camera=CAM; cam.clip_end=400
def look(loc,to,lens,portrait,sx=0,sy=0):
    CAM.location=loc; CAM.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); cam.sensor_fit='HORIZONTAL'; cam.sensor_width=36*(.5 if portrait else 1); cam.lens=lens; cam.shift_x=sx; cam.shift_y=sy
N=110; LOOP=96
def state(f,portrait):
    t=f/24; land_state(f,t); splash(f); W0=(N-1)/48; wn.inputs['W'].default_value=t*.5 if f<N-1 else W0+.3183*math.sin((f-N+1)/LOOP*2*math.pi)
    k=ez(f,0,64); k2=k**.85; 
    a=Vector((0,-30,17)); b=Vector((0,-6.6,1.5) if portrait else (0,-5.2,1.3)); loc=a.lerp(b,k2); loc.z=loc.z+3.2*math.sin(math.pi*min(1,k2*1.15))*(1 if k2<.87 else 0)
    to=Vector((0,24,2)).lerp(Vector((0,0,1.12 if portrait else 1.16)),k); s=ez(f,40,80)
    look(loc,to,lerp(24,29 if portrait else 38,k),portrait,-.17*s if not portrait else 0,(.035 if portrait else .05)*s)
    u_=np.clip((f-46)/30,0,1); c=1.5; r=1+(c+1)*(u_-1)**3+c*(u_-1)**2; BOT.location=(0,0,lerp(-3.0,.1,float(r))+.035*math.sin((f-N+1)/LOOP*2*math.pi)*ez(f,74,96)); BOT.rotation_euler=(math.radians(-3)*ez(f,60,90),math.radians(5)*ez(f,60,95)+.012*math.sin((f-N+1)/LOOP*2*math.pi)*ez(f,90,109)*(f>=N-1),math.radians(lerp(-400,14,ez(f,46,92))))
    BOT.hide_render=False
def setup(w,h,spp,transparent=False):
    p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='METAL'; p.get_devices()
    for d in p.devices: d.use=d.type=='METAL'
    S.render.engine='CYCLES'; c=S.cycles; c.device='GPU'; c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.denoising_use_gpu=True; c.max_bounces=8; c.diffuse_bounces=2; c.glossy_bounces=4; c.transmission_bounces=8; c.sample_clamp_indirect=5; c.caustics_reflective=c.caustics_refractive=False
    S.render.resolution_x=w; S.render.resolution_y=h; S.render.use_persistent_data=True; S.render.film_transparent=transparent; S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=.15; S.render.image_settings.file_format='PNG'
def shot(p): os.makedirs(os.path.dirname(p),exist_ok=True); S.render.filepath=p; bpy.ops.render.render(write_still=True)
if __name__=='__main__' and len(sys.argv)>1:
    mode=sys.argv[1]; w,h=map(int,sys.argv[2].split('x')); spp=int(sys.argv[3]); out=ROOT+'/out/'+sys.argv[4]; fr=[int(x) for x in sys.argv[5].split(',')] if len(sys.argv)>5 else range(N)
    if mode=='strip':
        setup(w,h,spp); land_state(999,3); BOT.location=(0,0,-9); SPL.hide_render=True; look((0,-9,3.0),(0,0,.1),30,False); shot(out+'/0.png'); sys.exit()
    if mode=='loop' or mode=='ploop': fr=range(N,N+LOOP)
    pt=mode[0]=='p'; setup(w,h,spp,transparent=mode.endswith('fg'))
    for f in fr:
        p=f'{out}/{f:03d}.png'
        if os.path.exists(p): continue
        t=time.time(); state(f,pt); shot(p); print('T',f,round(time.time()-t,1),flush=True)
