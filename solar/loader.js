'use strict'
const tileCache=new Map(),requested=new Map()
function localScript(file){
 if(!requested.has(file))requested.set(file,new Promise((resolve,reject)=>{
 const el=document.createElement('script')
 el.onload=()=>{el.remove();resolve()};el.onerror=()=>{el.remove();requested.delete(file);reject(Error(file))}
 el.src=window.plateUrl?.(file)||file;document.head.append(el)
 }))
 return requested.get(file)
}
window.solarTile=(key,img)=>tileCache.set(key,img)
window.loadPlate=async key=>{
 if(!Object.prototype.hasOwnProperty.call(tileList,key))throw Error(key)
 if(!tileCache.has(key))await localScript(tileList[key])
 if(!tileCache.has(key))throw Error('texture '+key)
 return tileCache.get(key)
}
window.orbitalData=async name=>{
 if(!['elements','catalog'].includes(name))throw Error('data')
 await localScript(name+'.js');return name==='elements'?window.orbitElements:window.orbitCatalog
}
window.addEventListener('error',e=>{if(parent!==self&&e.message&&/Error creating WebGL|initializing WebGL|WebGL context|WebGL 2|WebGLRenderer/i.test(e.message))parent.postMessage({astral:'gpuFallback'},'*')})


window.addEventListener('keydown',e=>{if(e.key==='?'&&!e.target.matches('input,select,textarea')&&parent!==self)parent.postMessage({astral:'guide9'},'*')})

// Keep the original filter controls and view strip in the chart. Their
// events drive this camera and the continuous distance axis in the parent.
if(parent!==self){
 const root=document.documentElement,find=q=>document.querySelector(q)
 root.classList.add('host10')
 let last='',pending='',cover=false,ratio,focus='earth',extra
 let language=new URLSearchParams(window.__astralQuery||location.search).get('lang')||'zh'
 const post=(astral,data={})=>parent.postMessage({astral,...data},'*')
 function coverAxis(){
  const next=!!find('dialog[open],.catalogpanel,.navmenu,.searchpanel,.creatorpanel,.guide')
  if(cover===next)return
  cover=next
  if(next){ratio?.close();extras(false)}
  post('axisOverlay10',{open:next})
 }
 document.addEventListener('toggle',coverAxis,true)
 document.addEventListener('close',coverAxis,true)
 const viewing=()=>root.classList.contains('atlasAxis10')&&find('.vBar')?.dataset.level==='ATLAS'
 // Make the atlas camera's +/- controls follow the same units as wheel
 // input when reading the ruler. Reset returns to the solar scale mark.
 document.addEventListener('click',event=>{
  const button=event.target.closest('.vCamera button')
  if(!viewing()||!button)return
  const i=Array.prototype.indexOf.call(button.parentNode.children,button)
  if(i===1||i===2){event.stopImmediatePropagation();changeDistance(i===1?-.3:.3)}
  if(i===3)parent.postMessage({astral:'scaleReset10'},'*')
 },true)
 const changeDistance=delta=>parent.postMessage({astral:'scaleDelta10',delta},'*')
 addEventListener('wheel',e=>{
  if(!viewing()||!e.target.closest('canvas,.canvas-layer,.label-layer')||e.target.closest('.archive,.vReader'))return
  e.preventDefault();e.stopImmediatePropagation()
  changeDistance(Math.max(-.32,Math.min(.32,e.deltaY*(e.deltaMode===1?.028:.0018))))
 },{capture:true,passive:false})
 addEventListener('keydown',e=>{
  if(!viewing()||e.target.closest('input,select,button,dialog,.topbar,.archive')||!find('#ratio10')?.hidden)return
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();e.stopImmediatePropagation()
   changeDistance(e.key==='ArrowRight'?.16:-.16)
  }
 },true)
 window.atlasPinch10=factor=>{
  if(!viewing()||!(factor>0))return false
  changeDistance(-Math.log(factor)*1.38)
  return true
 }
 function extras(open){
  root.classList.toggle('extraTools10',open)
  extra?.setAttribute('aria-expanded',String(open))
 }
 function extrasLabel(){
  if(extra)extra.textContent=({zh:'更多',en:'More',ja:'他',de:'Mehr',ru:'Ещё'})[language]||'More'
 }
 function compactTools(){
  extra=document.createElement('button')
  extra.type='button';extra.className='navbtn moreAtlas10'
  extrasLabel();extras(false)
  extra.onclick=()=>extras(!root.classList.contains('extraTools10'))
  find('.topbar__row').append(extra)
  document.addEventListener('pointerdown',e=>{
   if(!e.target.closest('.moreAtlas10,.topbar__utility,.vTools'))extras(false)
  },true)
  document.addEventListener('click',e=>{
   if(e.target.closest('.topbar__utility button,.vTools button'))extras(false)
  })
  addEventListener('keydown',e=>{
   if(e.key==='Escape'&&root.classList.contains('extraTools10')){extras(false);extra.focus()}
  })
  addEventListener('resize',()=>extras(false))
 }
 function report(){
  const bar=find('.vBar')
  if(!bar)return
  const layer=bar.dataset
  if(AtlasBar10.accepts(layer.body))focus=layer.body
  const mode=layer.layer==='ORBITAL'?1:layer.arrangement==='REAL'?2:0
  const stamp=mode+'/'+focus
  if(last===stamp)return
  last=stamp
  post('solarTools10',{mode,focus})
  if(pending){const command=pending;pending='';apply(command)}
 }
 function apply(command){
  const bar=find('.vView')
  if(!bar){pending=command;return}
  const button=bar.querySelector({map:'.vc0',orbit:'.vc1',year:'.vc2'}[command])
  if(!button)return
  ratio?.close()
  button.dataset.command=command
  try{button.click()}finally{delete button.dataset.command}
 }
 addEventListener('message',e=>{
  if(e.source!==parent)return
  const d=e.data||{}
  if(d.astral==='controls10'&&['map','orbit','year'].includes(d.action))apply(d.action)
  if(d.astral==='locale'){language=d.lang;ratio?.close();ratio?.hint();extrasLabel();extras(false)}
  if(d.astral==='atlasProjection10'){
   if(d.action==='project'&&root.classList.contains('extraTools10'))extras(false)
   if(AtlasBar10.accepts(d.selected))focus=d.selected
   if(d.action==='normal'||d.action==='chart'||d.action==='project')ratio?.close()
  }
 })
 const init10=new MutationObserver(()=>{
  const view=find('.vView')
  if(!view)return
  init10.disconnect()
  compactTools()
  ratio=AtlasBar10.install(view.querySelector('.vc0'),
   ()=>({body:focus,lang:language,actual:false}),
   (key,body)=>{
    if(key==='true')post('measure10',{body})
    else if(root.classList.contains('atlasAxis10'))post('skyView10',{action:'map'})
    else apply('map')
   })
  // The scale button also returns to time without resetting a dragged pose.
  view.querySelector('.vc3').addEventListener('click',e=>{
   if(!root.classList.contains('atlasAxis10'))return
   e.stopPropagation()
   post('skyView10',{action:'map'})
  },true)
  const clock=new MutationObserver(coverAxis)
  clock.observe(document.getElementById('root'),{childList:true,subtree:true,attributes:true,attributeFilter:['open']})
  new MutationObserver(report).observe(view.closest('.vBar'),{attributes:true,attributeFilter:['data-layer','data-arrangement','data-body']})
  report()
 })
 init10.observe(document.getElementById('root'),{subtree:true,childList:true})

}
