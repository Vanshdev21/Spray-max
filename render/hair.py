import sys; A=sys.argv[1:]; sys.argv=['x']
exec(open('sea.py').read())
for o in list(C.objects):
    if o not in (CAM,KEY,RIM): o.hide_render=True
for a_ in (KEY,RIM): a_.light_linking.receiver_collection=None
wt_.links.remove(bgn.inputs[0].links[0]); bgn.inputs[0].default_value=lin('#DDE6FF'); bgn.inputs[1].default_value=.7
KEY.location=(-2.6,-3.4,3.0); KEY.data.energy=330; RIM.location=(2.6,2.2,2.6); RIM.data.energy=520
K,M=9000,40; r2=np.random.default_rng(3)
hc=bpy.data.hair_curves.new('h'); hc.add_curves([M]*K); H=bpy.data.objects.new('h',hc); C.objects.link(H)
hm=bpy.data.materials.new('hair'); hm.use_nodes=True; nt=hm.node_tree; nt.nodes.clear(); o_=nt.nodes.new('ShaderNodeOutputMaterial'); hb=nt.nodes.new('ShaderNodeBsdfHairPrincipled'); hb.parametrization='MELANIN'; hb.inputs['Melanin'].default_value=.78; hb.inputs['Melanin Redness'].default_value=.55; hb.inputs['Random Color'].default_value=.35; nt.links.new(hb.outputs[0],o_.inputs[0]); hc.materials.append(hm)
bpy.ops.mesh.primitive_cube_add(size=1); BAR=bpy.context.object; BAR.scale=(1.36,.36,.2); BAR.location=(0,0,2.42); bv=BAR.modifiers.new('b','BEVEL'); bv.width=.05; bv.segments=6; BAR.data.materials.append(mat('bar','#0A0AA8',.25,Coat_Weight=.5))
rx=r2.uniform(-.56,.56,K); ry=r2.normal(0,.045,K); NC=17; cx=np.sort(r2.uniform(-.55,.55,NC)); cx=np.linspace(-.52,.52,NC)+r2.normal(0,.012,NC); cid=np.clip(np.searchsorted((cx[1:]+cx[:-1])/2,rx+r2.normal(0,.02,K)),0,NC-1)
NW=30; wx=np.linspace(-.54,.54,NW)+r2.normal(0,.01,NW); wy=r2.normal(0,.05,NW); wid=np.argmin(np.abs(rx[:,None]+r2.normal(0,.03,K)[:,None]-wx[None]),1)
wph=r2.uniform(0,6.28,NW); wfr=r2.uniform(2.1,3.0,NW); wam=r2.uniform(.7,1.25,NW); ln=r2.normal(1,.045,K); jx,jy=r2.normal(0,1,K),r2.normal(0,1,K); fp,fq=r2.uniform(0,6.28,K),r2.uniform(5,13,K); fly=(r2.uniform(0,1,K)<.05)*r2.uniform(.5,1,K); s=np.linspace(0,1,M)[None]
def hair(p):
    # p 0 flat and stringy, 1 textured
    v=float(ss(np.float64(p),0,1)); a=s**.8; Ln=2.12*(ln[:,None])*(1-.13*v)
    # flat: strands collapse into thin strings
    g=np.clip(s*1.5,0,1)**.8*.9; X0=rx[:,None]*(1-g)+(cx[cid]*.93)[:,None]*g+jx[:,None]*.007; Y0=ry[:,None]*(1-g*.8)
    # textured: loose bent pieces, wider and deeper
    sp=1+.62*np.sin(np.clip(s,0,1)*2.2)*1.0; amp=.075*np.clip(s*2.2-.12,0,1); ph=wfr[wid][:,None]*s*6.28*.95+wph[wid][:,None]
    g1=np.clip(s*1.2,0,1)*.52
    X1=(rx[:,None]*(1-g1)+wx[wid][:,None]*g1)*sp+(amp*wam[wid][:,None])*np.sin(ph)+jx[:,None]*.028*a+np.sin(s*fq[:,None]+fp[:,None])*.012*a+fly[:,None]*jx[:,None]*.13*a
    Y1=ry[:,None]*(1+3.4*a)+wy[wid][:,None]*2.2*a+(amp*wam[wid][:,None])*np.cos(ph)*1.1+jy[:,None]*.03*a+np.cos(s*fq[:,None]+fp[:,None])*.012*a
    Xx=X0+(X1-X0)*v; Yy=Y0+(Y1-Y0)*v; Zz=2.36-Ln*s+np.sin(ph)*.02*v*a
    co=np.stack([Xx,Yy,Zz],-1).astype(np.float32); hc.attributes['position'].data.foreach_set('vector',co.ravel())
    rad=hc.attributes.get('radius') or hc.attributes.new('radius','FLOAT','POINT'); rad.data.foreach_set('value',np.broadcast_to(.0021*(1-.55*s**3),(K,M)).astype(np.float32).ravel())
    hb.inputs['Roughness'].default_value=.24+.16*v; hb.inputs['Radial Roughness'].default_value=.3+.2*v; hb.inputs['Coat'].default_value=.0; hc.update_tag(); H.update_tag()
w,h=map(int,A[0].split('x')); setup(w,h,int(A[1]),True); S.cycles.max_bounces=14; S.cycles.transmission_bounces=14; S.cycles.glossy_bounces=6; S.view_settings.exposure=.55
cam.sensor_fit='VERTICAL'; cam.sensor_height=36; cam.lens=70; CAM.location=(0,-5.2,1.35); CAM.rotation_euler=(Vector((0,0,1.3))-Vector(CAM.location)).to_track_quat('-Z','Y').to_euler(); cam.lens=66
for i in [int(x) for x in A[3].split(',')] if len(A)>3 else range(37):
    p=f'{ROOT}/out/{A[2]}/{i:03d}.png'
    if os.path.exists(p): continue
    t=time.time(); hair(i/36); shot(p); print('T',i,round(time.time()-t,1),flush=True)
