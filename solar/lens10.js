'use strict'
// A second projection of the existing Atlas. Both lenses use the same WebGL
// context, live sphere meshes, ring maps, cloud layers and photosphere. The
// outer navigator supplies the DE421 projection in CSS pixels. Save and restore
// every override around the main pass, before the atlas paints its next frame.
window.solarLens10=(()=>{
 const html=document.documentElement
 let projection=null,store,dirtyCPU,reported='',observed,tick,span=1
 const cpuMaps={}
 let requestingEarth=false
 // Both the native Canvas atlas and DE421 close-ups share the same night layer.
 function earthLayers(){
  if(!requestingEarth)readEarth()
  return Object.keys(cpuMaps).length
 }
 async function readEarth(){
  if(requestingEarth)return
  requestingEarth=true
  for(const [name,key] of [['cloud','earth_clouds_nasa'],['night','earth_nightmap']]){
   try{
    const image=new Image()
    image.src=await loadPlate('planets/'+key+'-2k.jpg');await image.decode()
    const tile=document.createElement('canvas');tile.width=1024;tile.height=512
    const ctx=tile.getContext('2d')
    ctx.drawImage(image,0,0,tile.width,tile.height)
    cpuMaps[name]=ctx.getImageData(0,0,tile.width,tile.height).data
    dirtyCPU?.()
   }catch(error){console.warn('Earth layer',key,error)}
  }
 }
 function earthPixel(offset,ch,albedo,light,rim,mu,face){
  const coverage=(cpuMaps.cloud?.[offset]||0)/255
  const blend=1-Math.exp(-Math.pow(coverage,1.5)*1.8)
  const t=Math.min(1,Math.max(0,-mu/.22)),night=t*t*(3-2*t)
  const power=Math.max(0,((cpuMaps.night?.[offset]||0)-17)/238)
  const gain=power>0?Math.min(1,Math.pow(power,.65)*1.8):0
  const warm=ch===0?1:ch===1?.67+.22*power:.32+.35*power
  const lights=warm*255*gain*night*(1-.28*coverage)*Math.min(1,face/.18)
  const haze=(ch===0?9:ch===1?19:37)*Math.pow(1-face,3)*night
  return (albedo*(1-blend)+blend*216)*light*(1-.58*night)+lights+haze+rim*(ch===2?1:.64)
 }
 function report(mode,objects){
  const key=mode+'/'+objects
  if(reported===key)return
  reported=key
  html.dataset.projection=mode
  html.dataset.projectedBodies=objects
  parent.postMessage({astral:'lens10',mode,objects},'*')
 }
 function reset(){
  projection=null;reported='';span=1
  html.classList.remove('measuring10','atlasAxis10','atlasFar10')
  html.removeAttribute('data-projected-bodies')
  html.removeAttribute('data-projection')
  dirtyCPU?.();tick?.()
 }
 function connect(state){store=state}
 function applyState(data){
  if(!store)return
  const ui=store.getState()
  if(Number.isInteger(data.year)&&data.year>=1957&&data.year<=2026&&ui.timelineYear!==data.year)ui.setTimelineYear(data.year)
  if(data.action==='focus'){
    ui.closeUi()
    if(data.type==='moon')ui.focusMoon(data.body)
    else if(data.type==='comet')ui.focusComet(data.body)
    else ui.focusPlanet(data.body)
  }
 }
 if(parent!==window)addEventListener('message',e=>{
  const d=e.data
  if(e.source!==parent||!d||d.astral!=='atlasProjection10')return
  if(d.action==='normal'){
   observed=d.observed?{...d.observed,year:d.year}:null
   reset();applyState(d);return
  }
  if(d.action==='focus'){applyState(d);return}
  // The scale at the solar stop uses the native atlas unmodified, including
  // the ecliptic, mission tracks, labels, picking, globe materials and camera.
  // Only its framing and the two axis controls change.
  if(d.action==='chart'){
   if(!html.classList.contains('atlasAxis10')){
    reset()
    html.classList.add('atlasAxis10')
    const ui=store?.getState()
    if(ui?.playing)ui.togglePlay()
    applyState(d)
    if(d.overview&&ui?.focusKind!=='ATLAS')ui?.returnToAtlas()
   }
   span=Math.max(.2,Math.min(40,Number(d.span)||1))
   html.classList.toggle('atlasFar10',!!d.far)
   html.dataset.projection='atlas'
   dirtyCPU?.()
   return
  }
  if(d.action!=='project'||!Array.isArray(d.bodies)||!(d.w>0&&d.h>0))return
  if(!projection){
   span=1
   html.classList.remove('atlasAxis10','atlasFar10')
   html.classList.add('measuring10')
   const ui=store?.getState()
   if(ui){if(ui.playing)ui.togglePlay();ui.closeUi();if(ui.focusKind!=='ATLAS')ui.returnToAtlas()}
  }
  projection=d;dirtyCPU?.();tick?.()
 })
 function attach(renderer,scene,setMode,invalidate){
  // Pause the native chart only once it is fully hidden by the galactic
  // or microscopic chart. The visible postprocessing chain requires a live
  // render loop, even when the observer's date has stopped changing.
  let dormant=false
  tick=()=>{
   if(dormant===!!projection?.sleep)return
   dormant=!!projection?.sleep
   setMode(dormant?'demand':'always')
   if(!dormant)invalidate()
  }
  tick()
  const render=renderer.render
  let nodes,stage
  function collect(){
   stage=scene.getObjectByName('atlas-stage')
   if(!stage||!scene.getObjectByName('planet:earth'))return false
   const sun=scene.getObjectByName('sun')
   nodes=new Map()
   for(const id of ['mercury','venus','earth','mars','jupiter','saturn','uranus','neptune','pluto','moon','sun']){
    const mesh=id==='moon'?scene.getObjectByName('moon:moon')?.children[0]?.children[0]:
     id==='sun'?scene.getObjectByName('sun-core'):scene.getObjectByName('planet:'+id)
    if(!mesh)continue
    const group=id==='sun'?sun:mesh.parent.parent
    const pieces=[]
    group.traverse(child=>{if(child.material?.uniforms)pieces.push(child.material.uniforms)})
    nodes.set(id,{mesh,group,pieces,children:mesh.children.length,radius:mesh.geometry.parameters.radius})
   }
   return true
  }
  function pass(p,camera,renderScene){
   if(!nodes||stage.parent!==scene||nodes.get('earth')?.mesh.children.length!==nodes.get('earth')?.children){if(!collect())return renderScene()}
   const restore=[]
   const set=(obj,key,v)=>{if(obj[key]===v)return;const was=obj[key];restore.push(()=>obj[key]=was);obj[key]=v}
   const assign=(dst,src)=>{const was=dst.clone();restore.push(()=>dst.copy(was));dst.copy(src)}
   const V=(x,y,z)=>camera.position.clone().set(x,y,z)
   const vector=(x,y,z)=>V(x,y,z).applyQuaternion(camera.quaternion)
   const unit=(camera.top-camera.bottom)/camera.zoom/p.h
   const point=(x,y,z)=>vector((x-p.w/2)*unit,(p.h/2-y)*unit,-900+z).add(camera.position)
   const targets=new Map(p.bodies.map(o=>[o.id,o]))
   try{
    const planets=scene.getObjectByName('planets')
    for(const child of stage.children)if(child.name!=='sun'&&child!==planets)set(child,'visible',false)
    for(const child of planets.children){
     if(child.children.some(c=>c.name==='moon:moon')){
      set(child,'visible',true)
      for(const item of child.children)if(item.name!=='moon:moon')set(item,'visible',false)
     }else if(!child.children[0]?.children[0]?.name?.startsWith('planet:'))set(child,'visible',false)
    }
    for(const child of scene.children)if(child!==stage&&(child.name!=='starfield'||!p.backdrop)&&!child.material?.uniforms?.uPlate)set(child,'visible',false)
    const bg=scene.children.find(o=>o.material?.uniforms?.uPlate)?.material.uniforms
    const sun=targets.get('sun')
    if(bg){
     if(!p.backdrop)set(bg.light,'value',0)
     const xy=bg.sunUV.value.clone()
     xy.set(sun?sun.x/p.w:-2,sun?1-sun.y/p.h:-2)
     assign(bg.sunUV.value,xy)
     set(bg.aperture,'value',0)
    }
    let drawn=0
    for(const [id,{group,mesh,pieces,radius}] of nodes){
     const a=targets.get(id)
     set(group,'visible',!!a)
     if(!a)continue
     const center=point(a.x,a.y,a.z),r=unit*a.r
     assign(group.position,center)
     assign(group.scale,V(1,1,1).multiplyScalar(r/radius))
     if(id!=='sun'){
      // Rotate the atlas' equator to the true projected pole. Mesh meridians
      // follow the date. The spherical surface is lit from the DE421 Sun.
      const pole=vector(...a.polar).normalize(),east=vector(...a.h).normalize()
      const face=east.clone().cross(pole).normalize()
      const axes=group.matrix.clone().makeBasis(east,pole,face)
      const q=group.quaternion.clone().setFromRotationMatrix(axes)
      assign(group.quaternion,q)
      assign(mesh.parent.quaternion,q.clone().identity())
      const rot=mesh.quaternion.clone().setFromAxisAngle(V(0,1,0),2*Math.PI*a.turn)
      assign(mesh.quaternion,rot)
      if(id==='saturn'){
       const rings=group.children.find(child=>child.children[0]?.geometry?.type==='RingGeometry')
       if(rings)assign(rings.quaternion,q.clone().setFromAxisAngle(V(1,0,0),-Math.PI/2))
      }
      for(const uniforms of pieces){
       if(uniforms.uSunPosition)assign(uniforms.uSunPosition.value,vector(...a.star).multiplyScalar(10000).add(center))
       if(uniforms.uPlanetCenter)assign(uniforms.uPlanetCenter.value,center)
       if(uniforms.uPlanetRadius)set(uniforms.uPlanetRadius,'value',r)
       if(uniforms.uDim)set(uniforms.uDim,'value',1)
      }
     }else{
      // The atlas normally sets this from the map's focal length. After
      // remapping, base the granulation and limb darkening on the new disc.
      const detail=mesh.material.uniforms.uDetail
      if(detail)set(detail,'value',Math.min(1,Math.max(0,(a.r-8)/33)))
      const spin=mesh.quaternion.clone().setFromAxisAngle(V(0,1,0),2*Math.PI*a.turn)
      assign(mesh.quaternion,spin)
      // The full-screen flare is tied to the atlas origin. The navigator
      // places its optical halo on the projected Sun instead.
      for(const c of group.children)if(c.material?.uniforms?.uPerspective)set(c,'visible',false)
     }
     drawn++
    }
    const result=renderScene()
    report('webgl',drawn)
    return result
   }finally{
    for(let i=restore.length-1;i>=0;i--)restore[i]()
   }
  }
  // A focused Earth can line up with a much larger near planet or the
  // illustrative Sun. Isolate the globe in the native pass, preserving its
  // real scene transform, illumination and orbit camera.
  function portrait(draw){
   if(!nodes||stage.parent!==scene){if(!collect())return draw()}
   const earth=nodes.get('earth')?.group
   if(!earth)return draw()
   const hidden=[]
   const hide=object=>{if(object.visible){hidden.push(object);object.visible=false}}
   const bg=scene.children.find(o=>o.material?.uniforms?.uPlate)?.material.uniforms
   const light=bg?.light?.value
   try{
    let branch=earth
    while(branch?.parent&&branch!==scene){
     for(const peer of branch.parent.children){
      if(peer===branch||peer.name==='starfield'||peer.material?.uniforms?.uPlate)continue
      hide(peer)
     }
     branch=branch.parent
    }
    if(bg?.light)bg.light.value=0
    return draw()
   }finally{
    for(const peer of hidden)peer.visible=true
    if(bg?.light)bg.light.value=light
   }
  }
  renderer.render=function(root,camera,...rest){
   const draw=()=>render.call(this,root,camera,...rest)
   if(root!==scene||!camera.isOrthographicCamera)return draw()
   if(!projection)return store?.getState().focusId==='earth'?portrait(draw):draw()
   if(projection.sleep)return
   return pass(projection,camera,draw)
  }
 }
 function canvas(draw,objects){
  if(!projection)return false
  if(projection.sleep)return true
  let drawn=0
  for(const a of projection.bodies){
   const body=objects.find(o=>o.id===a.id)
   if(!body)continue
   const {star,polar,h,v,turn}=a
   const earth=a.id==='earth'&&a.r>12
   if(earth)earthLayers()
   const lens={
    quick:projection.quick,
    key:'sky/'+(earth?Object.keys(cpuMaps).length:'')+'/'+[...star,...polar,...h,turn].map(x=>x.toFixed(a.r>40?4:2)).join('/')+'/',
    flat:Math.max(.002,Math.abs(polar[2])),
    axis:Math.atan2(polar[0],polar[1])+(polar[2]<0?Math.PI:0),
    sample(x,y,z){
     this.mu=x*star[0]+y*star[1]+z*star[2]
     const lat=Math.max(-1,Math.min(1,x*polar[0]+y*polar[1]+z*polar[2]))
     this.row=Math.min(511,Math.floor(512*(.5-Math.asin(lat)/Math.PI)))
     const lon=Math.atan2(x*v[0]+y*v[1]+z*v[2],x*h[0]+y*h[1]+z*h[2])
     return Math.floor((.5+lon/(2*Math.PI)-turn)*1024)&1023
    }
   }
   draw(body,a.x,a.y,a.r,a.r>42,lens)
   drawn++
  }
  report('canvas',drawn)
  return true
 }
 function distance(id,year,label,au){
  if(observed?.year===Math.floor(year)&&observed.body===id){
   return [label.replace('当前','')+' · '+observed.date,observed.au.toFixed(3)+' AU']
  }
  return [label+' · '+Math.floor(year),au.toFixed(3)+' AU']
 }
 return {connect,attach,canvas,distance,earthLayers,earthPixel,get span(){return store?.getState().focusKind==='ATLAS'?span:1},get sky(){return projection?.backdrop!==false},registerCanvas(fn){dirtyCPU=fn}}
})()
