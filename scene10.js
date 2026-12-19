'use strict'
// A single navigation surface for the sky, the laboratory and the embedded atlas.
// Only comparable observables are carried between independent models.
const Scene10=(()=>{
 const values={earth:{},clock:{},ray:{},star:{},kerr:{},barrier:{},slits:{},free:{},sr:{},planet:{},pendulum:{}}
 const sky=[
  ['solar/atlas','图谱'],['atlas/orbits','尺度'],['atlas/comets','彗星'],
  ['atlas/local','深空'],['sandbox','模拟'],['gravity/kn','黑洞']
 ]
 const deck=$('deck10')
 let current='',skyOrigin=false,selected=-1,previous='',fromScale=null
 const pathsBar=$('paths10')
 const views=[['map','图谱'],['orbit','轨道'],['year','按年份'],['scale','尺度'],['deep','深空'],['lab','模拟'],['hole','黑洞'],['comets','彗星']]
 const routesFor=i=>i===7?[['scope/hr','恒星观测'],['scope/exo','系外行星'],...catalog9[i][3].slice(3)]:catalog9[i][3]
 const compact={
 '旋转黑洞与偏振':'旋转黑洞','光线与引力透镜':'引力透镜','径向自由落体':'自由落体','测地线与进动':'进动','引力钟与红移':'引力红移','双黑洞并合':'并合',
 '地面双钟':'地面双钟','中子星表面钟':'表面钟','系外行星与凌星':'凌星','视向速度曲线':'视向速度','赫罗图与恒星光谱':'赫罗图','量子势场':'波包与势场','氢原子电子云':'电子云','相位与隧穿':'隧穿','双缝与退相干':'退相干','不确定性原理':'不确定性','纠缠与贝尔检验':'贝尔检验',
 '单摆与相空间':'单摆','开普勒第二定律':'开普勒轨道','麦克斯韦速率分布':'气体速率','光钟与时间膨胀':'光钟','双生子与世界线':'双生子','拉比振荡':'拉比振荡'
 }
 function classify(r,id){
  let key=(r==='scope'||r==='gr'||r==='atlas'||r==='gravity'&&id==='kn')&&id?r+'/'+id:r
  if(r==='scope'&&id?.includes('='))key='scope/m='+(new URLSearchParams(id).get('m')||'0')
  const shared=r==='sandbox'||key==='gravity/kn'
  const inSky=['solar','atlas','orbitlab','earthlab','cosmic'].includes(r)||(shared&&skyOrigin)
  if(inSky){
   if(['solar','earthlab','orbitlab','cosmic'].includes(r))key='solar/atlas'
   if(r==='atlas'&&!sky.some(a=>a[0]===key))key=id==='nebula'?'atlas/local':'solar/atlas'
  }
  return [key,inSky?-1:catalog9.findIndex(row=>row[3].some(a=>a[0]===key))]
 }
 function highlight(key){
  if(key==='scope/rv')key='scope/exo'
  if(deck.hidden)return
  const active=deck.querySelector('.route10 [data-path="'+CSS.escape(key)+'"]')
  if(!active)return
  for(const a of deck.querySelectorAll('.route10 [data-path]')){
   a.classList.toggle('sel9',a===active)
   if(a===active)a.setAttribute('aria-current','page')
   else a.removeAttribute('aria-current')
  }
  const rail=active.parentNode,wrap=rail.parentNode,items=[...rail.children]
  // Fit whole labels after changing the language or rotating the phone.
  wrap.classList.remove('paged10','single10')
  items.forEach(item=>item.hidden=false)
  const width=wrap.clientWidth,gap=parseFloat(getComputedStyle(rail).columnGap)||0
  const widths=items.map(a=>a.getBoundingClientRect().width+gap)
  if(widths.reduce((n,w)=>n+w,0)<=width+gap-1)return
  wrap.classList.add('paged10')
  const stepWidth=wrap.firstElementChild.getBoundingClientRect().width+parseFloat(getComputedStyle(wrap).columnGap)
  let left=items.indexOf(active),right=left,space=width-2*stepWidth-widths[left]-2
  for(let turn=0;turn<items.length;turn++){
   const dl=widths[left-1]??Infinity,dr=widths[right+1]??Infinity
   if(space<Math.min(dl,dr))break
   if(space>=dl&&(turn%2===0||space<dr)){left--;space-=dl}
   else{right++;space-=dr}
  }
  wrap.classList.toggle('single10',left===right)
  items.forEach((item,i)=>item.hidden=i<left||i>right)
 }
 function menu(){
  const groups=[['星海航线',sky],...catalog9.map(([title,,,rows])=>[title,rows])]
  const start=selected+1
  modal('切换实验',`<div class="contents10"><a href="#home">首页</a>${[...$('nav').children].map(a=>'<a href="'+a.hash+'">'+a.textContent+'</a>').join('')}<button id="helpIndex10">探索指南与硬件适配</button></div><div class="switchGrid10">${groups.map(([name,rows],i)=>`<section class="${i===start?'current10':''}"><h3>${name}</h3>${directoryLinks10(rows,i,i===start?current:'')}</section>`).join('')}</div>`)
  // Choosing the second method in this dialog must give the same target
  // as choosing it on the observation panel, including in a new tab.
  for(const a of all('.contents10 a'))a.onclick=()=>$('pop').close()
  $('helpIndex10').onclick=()=>{$('pop').close();guide8()}
  const follow=(url,to)=>{
   for(const a of all('.switchGrid10 a[href="#'+url+'"]'))a.setAttribute('href','#'+to)
  }
  if(current==='scope/exo'||current==='scope/rv'){
   const name=values.planet.name
   if(name)for(const url of ['scope/exo','scope/rv'])follow(url,url+'/'+encodeURIComponent(name))
  }
  if(current==='atlas/local'||current==='scope/hr'){
   const fromMap=$('chartHR10')?.hash.match(/^#scope\/hr\/(\d+)$/)
   const fromChart=$('skyHR10')?.hash.match(/^#atlas\/local\/HIP%20(\d+)$/)
   const hip=(fromMap||fromChart)?.[1]
   if(hip){follow('scope/hr','scope/hr/'+hip);follow('atlas/local','atlas/local/HIP%20'+hip)}
  }
  for(const link of all('.switchGrid10 a'))link.onclick=()=>{
   skyOrigin=link.dataset.group==='0'
   $('pop').close()
   if(location.hash===link.hash)mount(page.dataset.route,page.dataset.experiment)
  }
  const root=$('inside'),match=root.querySelector('.current10')
  // The automatic translation observer runs after this event. Lay out the
  // translated links before measuring the row, especially in landscape.
  if(lang!=='zh')translateNode(root)
  root.scrollTop=0
  if(match){
   const focus=match.querySelector('[aria-current=page]')||match
   if(match.offsetHeight>root.clientHeight-24)focus.scrollIntoView({block:'center'})
   else match.scrollIntoView({block:'nearest'})
   focus.focus({preventScroll:true})
  }
 }
 // The embedded chart owns the original IX strip. Outside its camera,
 // use the same shortcuts and scale menu above the observation surface.
 function chooseSky(action,body){
  if(document.dispatchEvent(new CustomEvent('skyView10',{detail:{action,body},cancelable:true}))){
   const route={map:'solar/atlas',orbit:'solar/atlas/'+lastSolarYear+'/orbit',year:'solar/atlas/'+lastSolarYear+'/year',scale:'atlas/orbits',deep:'atlas/local',lab:'sandbox',hole:'gravity/kn',comets:'atlas/comets',true:'atlas/true/'+body,archive:'solar/'+body}[action]
   if(route)location.hash=route
  }
 }
 function markSky(mode,body){
  if(!pathsBar.firstChild)return
  if(body&&pathsBar.dataset.body!==body&&AtlasBar10.accepts(body))pathsBar.dataset.body=body
  const native=mode==='native'
  if(pathsBar.hidden!==native){
   pathsBar.hidden=native
   if(native)pathsBar.picker10?.close()
  }
  if(mode===pathsBar.dataset.view)return
  pathsBar.dataset.view=mode
  const active=mode==='true'?'map':mode
  for(const button of pathsBar.querySelectorAll('[data-view]')){
   button.setAttribute('aria-current',String(button.dataset.view===active))
  }
  if(!native){
   const b=pathsBar.querySelector('[aria-current=true]')
   if(b)pathsBar.scrollLeft=Math.max(0,b.offsetLeft-(pathsBar.clientWidth-b.offsetWidth)/2)
  }
 }
 function mountSky(r,id,key){
  const item=([name,title],i)=>'<button class="vc'+i+'" data-view="'+name+'"><i aria-hidden="true"></i>'+title+'</button>'
  pathsBar.innerHTML='<div class="vView">'+views.map(item).join('')+'</div><div class="vTools"><button id="switch10" aria-haspopup="dialog">切换实验</button><button id="guide8">指南</button></div>'
  $('switch10').onclick=menu
  $('guide8').onclick=guide8
  const ratio=AtlasBar10.install(pathsBar.querySelector('.vc0'),()=>{
   const actual=pathsBar.dataset.view==='true'
   return {body:pathsBar.dataset.body,lang,actual:actual||null,archive:actual}
  },chooseSky)
  for(const button of pathsBar.querySelectorAll('[data-view]:not(.vc0)'))button.onclick=()=>chooseSky(button.dataset.view)
  pathsBar.picker10=ratio
  clean.push(()=>{ratio.destroy();delete pathsBar.picker10})
  markSky(key==='atlas/local'?'deep':r==='sandbox'?'lab':r==='gravity'?'hole':r!=='atlas'?'map':id==='true'?'true':id==='comets'?'comets':id==='orbits'?'native':'scale',
   $('solarFrame')?.dataset.selected||'earth')
 }
 function mount(r,id){
  const [key,group]=classify(r,id)
  previous=current;current=key;selected=group
  const showing=group>=0||['solar','atlas','earthlab','orbitlab','cosmic','sandbox','gravity'].includes(r)
  skyOrigin=showing&&group<0
  deck.hidden=!showing||group<0;deck.replaceChildren()
  pathsBar.hidden=true;pathsBar.replaceChildren()
  delete pathsBar.dataset.view;delete pathsBar.dataset.body
  document.body.classList.toggle('workspace10',showing)
  setMore10(false)
  if(!showing)return false
  if(group<0){
   if(r!=='solar')mountSky(r,id,key)
   return true
  }
  const head=catalog9[group][0]
  deck.className='bar8 deck10'
  deck.dataset.group=group
  deck.innerHTML=`<button id="switch10" aria-label="切换实验" aria-haspopup="dialog" title="切换实验">${icon('grid10')}<span>${head}</span>${icon('down10')}</button>
  <div class="navRow10">${ib('prevScene10','上一个窗口','prev')}<div class="route10">${routesFor(group).map(([url,title])=>`<a href="#${url}" title="${title}" data-path="${url}"><span>${compact[title]||title}</span></a>`).join('')}</div>${ib('nextScene10','下一个窗口','next')}</div>
  <div class="sceneActions10"><a class="allLabs10" href="#scope" title="物理观测台" aria-label="物理观测台">${icon('scope')}<span>观测台</span></a></div>`
  $('switch10').onclick=menu
  if(['scope/rv','scope/exo','scope/hr'].includes(key)){
   const here=deck.querySelector('[data-path="'+(key==='scope/rv'?'scope/exo':key)+'"]')
   if(here)here.href=location.hash
  }
  const strip=deck.querySelector('.route10')
  function adjacent(d){
   const items=[...strip.children],i=items.findIndex(a=>a.hasAttribute('aria-current'))
   items[(i+d+items.length)%items.length].click()
  }
  $('prevScene10').onclick=()=>adjacent(-1)
  $('nextScene10').onclick=()=>adjacent(1)
  let touch
  strip.ontouchstart=e=>{touch=e.touches.length===1?e.touches[0]:null}
  strip.ontouchend=e=>{
   if(!touch)return
   const x=e.changedTouches[0].clientX-touch.clientX,y=e.changedTouches[0].clientY-touch.clientY
   touch=null
   if(Math.abs(x)>36&&Math.abs(x)>Math.abs(y)*1.5){e.preventDefault();adjacent(Math.sign(-x))}
  }
  strip.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
   e.stopPropagation();e.preventDefault()
   const items=[...strip.children],i=items.indexOf(e.target)
   const next=items[e.key==='Home'?0:e.key==='End'?items.length-1:(i+(e.key==='ArrowRight'?1:-1)+items.length)%items.length]
   if(next.hidden)next.click();else next.focus()
  }
  highlight(key)
  if(lang!=='zh')requestAnimationFrame(()=>{if(strip.isConnected)highlight(strip.querySelector('.sel9')?.dataset.path||key)})
  return group<0
 }
 function receive(e){
  if(e.source!==$('solarFrame')?.contentWindow||e.data?.astral!=='solarTools10')return
  const frame=$('solarFrame'),first=!frame.dataset.ready
  frame.dataset.ready='1'
  if(!['solar','atlas'].includes(page.dataset.route))return
  const command=page.dataset.experiment==='unfold'?'orbit':location.hash.split('/')[3]
  if(first&&page.dataset.route==='solar'&&['orbit','year'].includes(command)&&e.data.mode!==(command==='year'?2:1)){
   frame.contentWindow.postMessage({astral:'controls10',action:command},'*')
   return
  }
  const solarMode=e.data.mode
  frame.dataset.pose=solarMode===1?'orbit':solarMode===2?'real':'map'
  if(page.dataset.route==='solar')current='solar/atlas'
 }
 addEventListener('message',receive)
 document.fonts?.addEventListener('loadingdone',()=>{if(!deck.hidden)highlight(deck.querySelector('.sel9')?.dataset.path||current)})
 addEventListener('languagechange',()=>{if(!deck.hidden)highlight(deck.querySelector('.sel9')?.dataset.path||current)})
 addEventListener('resize',()=>{if(!deck.hidden)highlight(deck.querySelector('.sel9')?.dataset.path||current)})
 // A single escape hatch for the old classroom scale bookmark, in log10(m).
 function legacy(q){
  const log=q.get('s'),n=log===null?11:Number(log)
  fromScale={meters:Number.isFinite(n)?clamp(n,-15,26.64):11}
  for(const [name,key] of [['yaw','y'],['tilt','p']])if(q.has(key)&&Number.isFinite(+q.get(key)))fromScale[name]=clamp(+q.get(key),-8,8)
 }
 function takeScale(){const v=fromScale;fromScale=null;return v}
 return {mount,highlight,markSky,chooseSky,values,legacy,takeScale,menu,get previous(){return previous},get key(){return current}}
})()
Object.assign(paths,{
 map10:'M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0 M2 16Q10 6 22 7 M8 19q4-6 12-6',
 orbit10:'M20.6 4.2C17 1 2 11 2.5 17.5S23.8 14 20.6 4.2Z M11 12a1.6 1.6 0 1 1 0 .1 M16.8 4.4a1.5 1.5 0 1 1 0 .1',
 scale10:'M19.5 16a9.1 9.1 0 0 1-12-12A9.1 9.1 0 1 0 19.5 16Z M15 3v6m-3-3h6M20 9v4m-2-2h4',
 deep10:'M2 18C4 13 20 2 21.5 5S4 22 2 18Z M2 21 22 3 M6 4v4M4 6h4',
 sandbox10:'M10 4q2-2 4 0l7 6q2 2 0 4l-7 6q-2 2-4 0l-7-6q-2-2 0-4Z M6 13q6-6 12-2 M13 12a1.2 1.2 0 1 1-2.4 0 1.2 1.2 0 1 1 2.4 0',
 hole10:'M18 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0 M6 11C2 13 1 15 2 16c2 3 21-4 20-8q-.5-1.5-4.5-.6',
 comet10:'M5 12a3.7 3.7 0 1 0 5 5L21 4 5 12Z M9 14 18 8 M11 20l7-7 M4 9l7-4',
 ruler10:'M2 8h20v9H2zM6 8v5m4-5v3m4-3v5m4-5v3',
 grid10:'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z',
 down10:'M6 9l6 6 6-6',
 tools10:'M3 7h6m4 0h8M3 17h10m4 0h4 M13 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 help10:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M9 9a3 3 0 1 1 4 2.8q-1 .4-1 2.2 M12 17v.2'
})
// Narrow screens keep the same controls, revealed from the right margin.
function setMore10(visible){
 document.body.classList.toggle('moreOpen10',visible)
 $('more10').setAttribute('aria-expanded',String(visible))
}
$('more10').onclick=()=>setMore10(!document.body.classList.contains('moreOpen10'))
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.actions'))setMore10(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('moreOpen10')){setMore10(false);$('more10').focus()}})
document.querySelector('.actions').addEventListener('click',e=>{if(e.target.closest('#about,#find,#full,#musicMenu'))setMore10(false)})
// Local, pointer-following light only on the active card. No continuous animation loop.
function lightCards10(root){
 if(!matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches)return
 let last
 const clear=()=>{last?.classList.remove('lit10');last=null}
 on(root,'pointerleave',clear)
 on(root,'pointermove',e=>{
  const card=e.target.closest('.cards>a,.shelf9')
  if(last!==card){clear();last=card}
  if(!card)return
  const r=card.getBoundingClientRect()
  card.style.setProperty('--beam-x',(e.clientX-r.left)+'px')
  card.style.setProperty('--beam-y',(e.clientY-r.top)+'px')
  card.classList.add('lit10')
 })
}

// A single observation target with two independent forward models. Only P is
// shared: a circular transit has no meaningful time origin for an eccentric RV fit.
function planetState10(name,mode,p,init){
 const store=Scene10.values.planet
 if(store.name!==name)Object.assign(store,{name,rv:{},exo:{},customP:null})
 Object.assign(p,store[mode])
 if(store.customP)p.P=store.customP
 const remember=()=>{
  store.customP=p.P===init.P?null:p.P
  store[mode]=mode==='exo'?{u:p.u,b:p.b,k:p.k}:{K:p.K,e:p.e,omega:p.omega}
 }
 return remember
}
function planetTabs10(focus,other,url,id){
 return '<div class="observation10 planetHeading"><h3 id="'+id+'"></h3>'+
  '<div class="paired10"><span aria-current="page">'+focus+'</span><a class="link" href="#'+url+'">'+other+'</a></div></div>'
}
