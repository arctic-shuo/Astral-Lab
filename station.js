'use strict'
const bodyNames=['sun','mercury','venus','earth','mars','jupiter','saturn','uranus','neptune','pluto']
let lastSolarYear=2026,lastSolarPose='map'
const solarScores={
 sun:'divine',mercury:'fate',venus:'divine',earth:'freedom',mars:'fate',jupiter:'divine',saturn:'fate',uranus:'afterglow',neptune:'freedom',pluto:'afterglow',
 moon:'divine',io:'fate',europa:'afterglow',titan:'fate',triton:'afterglow',enceladus:'freedom',charon:'afterglow',
 'sputnik-1':'afterglow','vostok-1':'freedom','apollo-11':'divine','viking-1':'fate','voyager-1':'freedom','voyager-2':'freedom',galileo:'divine',huygens:'fate',curiosity:'freedom',rosetta:'afterglow','new-horizons':'freedom',cassini:'fate','change-4':'afterglow','tianwen-1':'freedom',jwst:'divine','europa-clipper':'afterglow',parker:'divine',hubble:'divine',halley:'afterglow'
}
const cometIds10=['halley','67p','encke','hale-bopp','wild-2']
const solarBody10=i=>i===10?'moon':bodyNames[i]
const solarIndex10=id=>id==='moon'?10:bodyNames.indexOf(id)
function projectSolar10(frame,options){
 if(frame?.contentWindow)frame.contentWindow.postMessage({astral:'atlasProjection10',...options},'*')
}
// Keep the atlas attached to the same document during a change of projection.
// Moving or reparenting the iframe would destroy the WebGL context.
function solarStation(id='atlas',measure=false){
 const target=id==='intro'?'':id==='atlas'&&location.hash.split('/')[3]==='orbit'?'unfold':bodyNames[Number(id)]||id||'atlas'
 const labIndex=Math.max(0,Math.min(8,bodyNames.indexOf(target)))
 const fallback=()=>{location.replace('#orbitlab/'+(target?labIndex:3))}
 const existing=$('solarFrame')
 let frame=existing,params=new URLSearchParams({lang})
 let linked=false,wasOrbital=['orbit','real'].includes(existing?.dataset.pose)
 const wanted=location.hash.split('/')[3]
 if(!frame){
  const probe=document.createElement('canvas'),context=probe.getContext('webgl2')
  if(!context){params.set('render','canvas');if(!measure)note('当前设备使用兼容视图。')}
  context?.getExtension('WEBGL_lose_context')?.loseContext()
  frame=document.createElement('iframe')
  frame.id='solarFrame';frame.title='太阳系图谱';frame.allow='fullscreen'
  if(measure)page.prepend(frame)
  else page.replaceChildren(frame)
 }else{
  if(!measure)for(const node of [...page.childNodes])if(node!==frame)node.remove()
  if(frame.dataset.cpu==='1')params.set('render','canvas')
 }
 frame.classList.toggle('atlasLens10',measure)
 frame.inert=measure
 if(!measure){frame.removeAttribute('data-lens');frame.style.removeProperty('--lens-alpha');frame.classList.remove('nativeSky10');delete frame.dataset.axis}
 if(target){
  params.set('boot','0')
  let pin=Number(location.hash.split('/')[2])
  if(Number.isInteger(pin)&&pin>=1957&&pin<=2026)params.set('year',String(pin))
  if(bodyNames.includes(target))params.set('body',target)
  else if(/^mission\d+$/.test(target)){let i=+target.slice(7);params.set('object',['sputnik-1','vostok-1','mariner-2','apollo-11','pioneer-10','mariner-10','viking-1','voyager-1','voyager-2','voyager-2','hubble','cassini','messenger','new-horizons','juno','parker','tianwen-1','jwst','europa-clipper'][i]||'voyager-1')}
  else if(['deep','atlas','unfold'].includes(target))params.set('view',target)
  else if(target==='return'){params.set('body','earth');params.set('year',lastSolarYear);params.set('arrangement',lastSolarPose);if(lastSolarPose!=='map')params.set('unfold','1');if(lastSolarPose==='real')params.set('position','real')}
  else if(/^[-a-zA-Z0-9]+$/.test(target))params.set('object',target)
 }
 const pin=Number(location.hash.split('/')[2])
 const open=()=>{
  frame.dataset.cpu=params.has('render')?'1':'0'
  delete frame.dataset.ready
  openAstralFrame(frame,'solar/index.html','?'+params)
 }
 const resume=()=>{
   const year=Number.isInteger(pin)&&pin>=1957&&pin<=2026?pin:lastSolarYear
   const k=cometIds10.indexOf(target),day=Number(frame.dataset.day)
   const observed=k>=0&&Number.isFinite(day)?{body:target,date:Ephemeris9.date(day),au:cometPosition(comets[k],CometLayer10.year(day))[3]}:null
   projectSolar10(frame,{action:'normal',year,observed,selected:frame.dataset.selected})
   // Returning from the distance rail keeps the exact pose, including a hand drag.
   if(target==='unfold'||target==='atlas'){
    const saved=frame.dataset.returnPose==='yes'
    const action=target==='unfold'?'orbit':wanted==='year'?'year':saved?null:'map'
    if(action)frame.contentWindow.postMessage({astral:'controls10',action},'*')
    if(saved&&!action&&wasOrbital){
     try{history.replaceState(history.state,'','#solar/atlas/'+year+(frame.dataset.pose==='real'?'/year':'/orbit'))}catch{}
    }
   }
   delete frame.dataset.returnPose
   if(solarIndex10(target)>=0||cometIds10.includes(target))
    projectSolar10(frame,{action:'focus',type:cometIds10.includes(target)?'comet':target==='moon'?'moon':'planet',body:target,year})
 }
 let waiting=existing&&!measure&&!frame.dataset.ready
 on(window,'message',e=>{
  if(e.source!==frame.contentWindow||!e.data)return
  const {astral,id,route,year}=e.data
  if(astral==='gpuFallback'){
   if(params.has('render')){if(measure)note('太阳系图谱未能加载。');else fallback()}
   else{params.set('render','canvas');open()}
   return
  }
  if(astral==='solarTools10'&&waiting){waiting=false;resume()}
  if(measure&&frame.dataset.axis!=='native')return
     if(astral==='skyView10'&&e.data.action==='map'){Scene10.chooseSky('map');return}
   if(astral==='measure10'){
   const name=e.data.body
   if(cometIds10.includes(name))location.hash='atlas/comets/'+name
       else if(solarIndex10(name)>=0){frame.dataset.selected=name;Scene10.chooseSky('true',name)}
   return
  }
  if(astral==='solarFocus'){
   if(Object.prototype.hasOwnProperty.call(solarScores,id)){
    sceneSong=solarScores[id]
    playScene()
   }
  }
  if(astral==='solarYear'&&year>=1957&&year<=2026){
   if(year!==lastSolarYear){delete frame.dataset.day;delete frame.measureView10}
   frame.dataset.kind=e.data.kind||'ATLAS'
       if(e.data.focus)frame.dataset.focus=e.data.focus
    if(solarIndex10(e.data.focus)>=0)frame.dataset.selected=e.data.focus
   lastSolarYear=year;lastSolarPose=e.data.pos==='REAL'?'real':e.data.layer==='DEEP'?'deep':e.data.layer==='ORBITAL'?'orbit':'map'}
  if(astral==='solarYear'&&location.hash.split('/')[0]==='#solar'){
   const {focus,kind}=e.data
   if(['OBJECT','PLANET','MOON','COMET'].includes(kind)&&/^[-a-z0-9]+$/i.test(focus||'')){
    linked=true;const pin='#solar/'+focus+'/'+lastSolarYear
    if(location.hash!==pin)try{history.replaceState(history.state,'',pin)}catch{}
   }else if(kind==='ATLAS'){
         const orbital=e.data.layer==='ORBITAL'||e.data.pos==='REAL'
    if(linked||orbital||wasOrbital){
           const pin='#solar/atlas/'+lastSolarYear+(e.data.pos==='REAL'?'/year':orbital?'/orbit':'')
     if(pin!==location.hash)try{history.replaceState(history.state,'',pin)}catch{}
    }
    linked=false;wasOrbital=orbital
   }
  }
  if(astral==='ocean')location.hash='earthlab'
     if(astral==='leaveSolar'&&route==='atlas/comets'){Scene10.chooseSky('comets');return}
   if(astral==='leaveSolar'&&route==='deep9'){location.hash='atlas/local';return}
  if(astral==='leaveSolar'&&['home','orbitlab','orbitlab/scale','atlas/true','atlas/galaxy','atlas/local','atlas/orbits','sandbox','gravity','archive','solar','quantum'].includes(route))location.hash=({'orbitlab/scale':'atlas/orbits','gravity':'gravity/kn'})[route]||route
 })
 const reusable=measure||['atlas','unfold'].includes(target)||solarIndex10(target)>=0||cometIds10.includes(target)
 if(!existing||!reusable)open()
 else if(!measure&&!waiting)resume()
 return frame
}
function earthStation(){
 page.innerHTML='<iframe title="地球与海洋" id="earthFrame"></iframe>'
 const frame=$('earthFrame')
 on(window,'message',e=>{
  if(e.source!==frame.contentWindow||!e.data)return
  if(e.data.astral==='returnEarth')location.hash='solar/return'
 })
 openAstralFrame(frame,'solar/ocean.html','?lang='+lang)
}

