'use strict'
let cached9
function fly9(id){
 const {stops,basis,smooth,format,landmarks,ra}=Plot9
 const {logScale,position,min}=Scale10
 const scale=s=>10**logScale(s)
 let paintNear=null,nearZone=-1,blendCanvas
 const legacy=Scene10.takeScale()
 const hasMotion=!matchMedia('(prefers-reduced-motion: reduce)').matches
 let s=Math.max(0,stops.findIndex(u=>u[0]===id)),dest=s,run=false,sign=1,rot=false,yaw=.22,tilt=.79,roll=0,names=true,dirty=true,pick=[],prev=-1,dead=false,years=false
 let pairView=false,panX=0,panY=0,perspective=.195,targetView=null,choice=null,zone=-1,travelRate=1,compass=true,down=false,panning=false
 const cal=Ephemeris9
 const liveFrame=$('solarFrame'),lastDay=Number(liveFrame?.dataset.day)
 const startDay=lastDay>=cal.lo&&lastDay<=cal.hi?lastDay:cal.days(Math.max(1957,Math.min(2050,lastSolarYear||2026))+'-01-01')
 let day=startDay,dayRate=22,lastOrbitDay=-Infinity,lastPositions=null,paths=[],gl,cloud,observations
 const visible={model:true,exo:true,lv:true,ng:true,gc:true,hyg:true,qso:true,backdrop:true}
 if(legacy){s=dest=position(legacy.meters-Scale10.meters);yaw=legacy.yaw??yaw;tilt=legacy.tilt??tilt}
 if(id==='micro')s=dest=Scale10.at(1.65e-10)
 const deepNight=id==='true'&&parseTarget()==='earth/night'
  const target=deepNight?'earth':parseTarget(),lastView=liveFrame?.measureView10
 const com=CometLayer10
 let showComets=id==='comets',comet=Math.max(0,cometIds10.indexOf(target||liveFrame?.dataset.focus))
 if(!legacy&&s===0&&!showComets){[yaw,tilt,roll]=com.angle()}
 if(showComets){
  ;[yaw,tilt,roll]=com.angle(comet)
  if(lastDay>=com.lo&&lastDay<=com.hi)day=lastDay
  s=dest=com.full(comet);perspective=0
 }
 function parseTarget(){
  let str=location.hash.split('/').slice(2).join('/')
  try{return decodeURIComponent(str)}catch{return ''}
 }
 page.className='voyage9'
 for(const node of [...page.childNodes])if(node!==liveFrame)node.remove()
 page.insertAdjacentHTML('beforeend',`<div class="map9"><canvas id="points9"></canvas><canvas id="grain9" aria-hidden="true"></canvas><canvas id="nav9" aria-label="以太阳为原点的三维航线" tabindex="0"></canvas><div id="hover9" hidden></div></div>
 <div class="track9" aria-label="尺度节点"><button id="micro10" data-at="${Scale10.at(1.65e-10)}"><span>微观世界</span><small>1s</small></button>${stops.map(([k,n,d,u],i)=>`<button data-at="${i}"><span>${n}</span><small>${u}</small></button>`).join('')}</div>
 <section class="about9"><div class="eyebrow" id="title9"></div><h2 id="place9"></h2><p id="desc9"></p><a id="cross9"></a><div class="sub9" id="extra9"></div><div id="counts9"></div></section>
 <section id="dataCard9" hidden><button class="exit9" id="exit9" aria-label="关闭">×</button><div id="measure9"></div><button id="aim9">调整视角</button></section>
 <div id="state9">正在读取星表与星历…</div><button type="button" id="caption10" aria-controls="extra9"></button><div class="dock9"><div class="switchAxis10"><button id="timeRail10">时间轴</button><span>尺度轴</span><button id="turnOrbit10">展开轨道</button><button id="innerAxis10">内太阳系</button></div><div class="tools9">
 ${btn('auto6','连续漫游')}${btn('rotate9','旋转')}${btn('front9','视角')}${btn('name9','标注')}${btn('filters9','图层')}${btn('back9','复位')}<button id="panel9">详情</button></div>
 <div class="seek9"><button id="near9" aria-label="拉近">−</button><input id="distance6" type="range" min="${min}" max="9" step=".0001" value="${s}" aria-label="宇宙尺度"><button id="far9" aria-label="拉远">+</button><button id="scale9" title="输入视野半径"></button></div></div>`)
 const cv=$('nav9'),glcv=$('points9'),slider=$('distance6'),back=$('grain9'),hint=$('hover9')
 cv.dataset.right='true'
 cv.oncontextmenu=e=>e.preventDefault()
 backdrop9(back)
 const qsos=gaiaSample9.map(r=>({p:ra(r[1],r[2],r[4]),name:r[0],kind:'qso',ra:r[1],dec:r[2],dist:r[4],r}))

 const lens=projection10(cv,()=>dirty=true)
  // Keep the native camera interactive on the solar stop. Distances outside
  // this stop use a physical chart, never a second set of enlarged planets.
  let chartOpen=false,atlasFocus=false,atlasOverlay=false
  const timeRail=(pose='')=>{
   const frame=$('solarFrame')
   if(frame)frame.dataset.returnPose='yes'
   location.hash='solar/atlas'+(pose?'/'+lastSolarYear+'/'+pose:'')
  }
  const poseLabel=()=>{
   const orbital=['orbit','real'].includes($('solarFrame')?.dataset.pose)
   put('turnOrbit10',T(orbital?'回到侧视':'展开轨道'))
   $('turnOrbit10').setAttribute('aria-pressed',String(orbital))
  }
  click('timeRail10',()=>timeRail())
  click('turnOrbit10',()=>{
   const frame=$('solarFrame')
   const action=$('turnOrbit10').getAttribute('aria-pressed')==='true'?'map':'orbit'
   frame?.contentWindow?.postMessage({astral:'controls10',action},'*')
  })
  click('innerAxis10',()=>$('inner9')?.click())
  on(window,'message',e=>{
   if(e.source!==$('solarFrame')?.contentWindow||!e.data||!chartOpen)return
   const {astral,kind,year,delta}=e.data
   if(astral==='scaleReset10')seek(0)
   if(astral==='scaleDelta10'&&Number.isFinite(delta))seek(position(logScale(dest)+clamp(delta,-.42,.42)))
   if(astral==='solarTools10')poseLabel()
   if(astral==='axisOverlay10'){
    atlasOverlay=!!e.data.open
    page.classList.toggle('coverAxis10',atlasOverlay||atlasFocus)
   }
   if(astral==='solarYear'){
    atlasFocus=kind!=='ATLAS'
    if(atlasFocus){pause();dest=s}
    page.classList.toggle('coverAxis10',atlasOverlay||atlasFocus)
    if(year>=1957&&year<=2026&&clamp(+cal.date(day).slice(0,4),1957,2026)!==year){
     calSet(cal.days(year+'-01-01'))
    }
   }
  })
 let anchor=id==='true'?3:0,real=id==='true',quickUntil=0,settling=false,staged=null
 if(real){
  const i=solarIndex10(target||liveFrame?.dataset.focus)
  if(i!==-1)anchor=i
 }
 function realScale(i){
   return Plot9.scaleAt(Surface9.data[i][2]*Plot9.km*(i===6?2.86:1.57))
 }
 // The scale can also change through the wheel, keyboard, reset or continuous flight.
 // Coalesce requests and keep only the latest pending explicit focus.
 let epPending=false,epFailed=false,afterEp=null
 function needEphemeris(action){
   if(dead)return
   if(window.de421set){action?.();return}
   if(action)afterEp=action
   if(epPending)return
   epPending=true;epFailed=false;put('state9','正在读取行星星历…')
   loadScript('de421.js').then(()=>{
     if(dead)return
     if(!window.de421set)throw Error('Missing DE421 coefficients')
     epPending=false;dirty=true
     const fn=afterEp;afterEp=null;fn?.()
   }).catch(e=>{
     if(dead)return
     epPending=false;epFailed=true;afterEp=null;dirty=true
     put('state9','星历读取失败，请重新选择太阳系。');console.error(e)
   })
 }
 function zoomBody(i,immediate=false){
   if(!com.valid(day))calSet(clamp(day,cal.lo,cal.hi))
   if(!window.de421set)return needEphemeris(()=>zoomBody(i,immediate))
   hide();real=true;pairView=false;prev=-1;staged=null;targetView=null;years=false
   const states=cal.system(day)
   if(!immediate&&i!==anchor&&s<-.47){
    const next=realScale(i),origin=cal.project(states[anchor]),final=cal.project(states[i]),spread=Math.max(Math.hypot(...origin),Math.hypot(...final))
    const level=Plot9.scaleAt(4.5*spread)
    if(s<level-.09){
      staged={i,level,next}
      seek(level);put('year9','开始公转');return
    }
   }
   anchor=i;prev=-1;zone=-1
   if($('solarFrame'))$('solarFrame').dataset.selected=solarBody10(i)
   if(!immediate)pinRoute()
   const angles=Surface9.focusAngle(i,states,immediate&&deepNight&&i===3)
   if(immediate){
    [yaw,tilt,roll]=angles;s=dest=realScale(i)
   }else{
    pose(...angles);seek(realScale(i))
   }
   dayRate=i===10?.5:.05;perspective=0;dirty=true
 }
 function transition(){
   if(staged&&Math.abs(s-staged.level)<.002){
     anchor=staged.i;prev=-1;pinRoute()
     const next=staged.next;staged=null
     pose(...Surface9.focusAngle(anchor,cal.system(day)));seek(next)
     dayRate=anchor===10?.5:.05;perspective=0
   }
 }
 function follow(R){
   if(!window.de421set||!com.valid(day)||!anchor||!real||R>160*Plot9.au)return [0,0,0]
   const system=cal.system(day)
   let pos=cal.project(system[anchor])
   if(pairView&&anchor===3){
    const moon=cal.project(system[10])
    const weight=.5*smooth((R/Plot9.km-80000)/300000)
    pos=pos.map((v,i)=>v+(moon[i]-v)*weight)
   }
   const r=Math.hypot(...pos)
   // No change of coordinates. The camera target follows one DE421 object
   // in the close-up and recedes to the Sun over more than a decade.
   const u=1-smooth((Math.log10(R/r)+.78)/1.42)
   return pos.map(v=>v*u)
 }
 function closeControls(){
   if(!$('extra9'))return
   $('extra9').insertAdjacentHTML('afterbegin',`<div class="trueControls9">
     <div><select aria-label="追踪天体" id="trueBody9">${Surface9.data.map(([n],i)=>'<option '+(i===anchor?'selected':'')+' value="'+i+'">'+n+'</option>').join('')}</select><button id="focusBody9">等比靠近</button></div>
     <div class="truePick9"><button id="nightEarth10" hidden>观察夜面</button><button id="earthMoon9">地月距离</button><button id="system9">太阳系全景</button></div>
     <p id="bodyText9"></p>
   </div>`)
   click('focusBody9',()=>zoomBody(+$('trueBody9').value))
   $('trueBody9').onchange=e=>zoomBody(+e.target.value)
       click('nightEarth10',()=>{
     if(!window.de421set)return
     years=false;pairView=false;staged=null;dayRate=.05;perspective=0
     const night=$('nightEarth10').getAttribute('aria-pressed')!=='true'
     pose(...Surface9.focusAngle(3,cal.system(day),night))
     seek(realScale(3));pinRoute(night)
     put('year9','开始公转')
     page.classList.remove('show9')
    })
    click('earthMoon9',()=>{
    if(!window.de421set)return needEphemeris(()=>$('earthMoon9')?.click())
    if(!com.valid(day))calSet(clamp(day,cal.lo,cal.hi))
    real=true;pairView=true;staged=null;anchor=3;prev=-1;pinRoute()
     const V=cal.system(day),a=cal.project(V[3]),b=cal.project(V[10]),d=b.map((x,i)=>x-a[i])
     const y=Math.atan2(-d[2],d[0]),t=0
     dayRate=.5;perspective=0;pose(y,t,Math.atan2(d[1],Math.hypot(d[0],d[2])))
     seek(Plot9.scaleAt(555000*Plot9.km));years=false
     page.classList.remove('show9')
   })
   click('system9',()=>page.querySelector('.track9 [data-at="0"]').click())
 }
 function closeBodies(g,C,R,system){
   const markers=[],D=Surface9.data,km=Plot9.km
   const value=R/km,bodies=[];let selected=null
   for(let i=0;i<D.length;i++){
     let obj=Surface9.body(i,day,system,C)
     if(i===anchor)selected=obj
     const delta=Math.hypot(...obj.world.map((v,k)=>v-C.origin[k]))/R
     if(obj.d<.08||delta>3.4)continue
     const z=C.M[6]*obj.world[0]+C.M[7]*obj.world[1]+C.M[8]*obj.world[2]
     bodies.push({...obj,z,delta})
   }
   bodies.sort((a,b)=>a.z-b.z)
   let quick=down||rot||years||!!targetView||s!==dest
   if(quick){settling=true;quickUntil=performance.now()+135}
   for(let obj of bodies){
    const {x,y,r,name,col,i}=obj
    if(showComets&&!real&&!i)continue
     if(showComets&&!real&&obj.delta<.055)continue
     lens.add(obj,C)
     if(!i&&r<4&&r>.03)glow(g,x,y,Math.max(3,13*r),col,.76)
    const target={kind:'planet',id:i,p:obj.world,dist:Math.hypot(...obj.world),date:cal.date(day),name,r:system[i]}
    if(!i&&R/Plot9.au>130)continue
     if(i===10&&R/Plot9.au>.04)continue
    if(r<3&&names){
      g.save();g.strokeStyle=col+'b3';g.lineWidth=1;g.beginPath();g.arc(x,y,5,0,TAU);g.stroke();g.restore()
    }
    if(r<25)markers.push([name,x,y,Math.max(5,r),col,.98])
    if(x>0&&x<C.w&&y>0&&y<C.h)pick.push([x,y,target,Math.max(11,r)])
   }
   const moon=Math.hypot(...system[10].slice(0,3).map((z,j)=>z-system[3][j]))
   if(names&&pairView&&anchor===3){
    const earth=bodies.find(o=>o.i===3),luna=bodies.find(o=>o.i===10)
    if(earth&&luna)pairMeasure10(g,C,earth,luna,moon)
   }
   if(selected&&real&&$('bodyText9')){
    let text='R = '+selected.rad.toLocaleString('en-US')+' km'
    if(anchor!==0)text+='　·　'+(100*selected.lit).toFixed(1)+'% 受光'
    if(anchor===3||anchor===10)text+='\n'+T('地月距离')+'　'+Math.round(moon).toLocaleString('en-US')+' km'
         const side=$('nightEarth10')
     if(side){
      side.hidden=anchor!==3||pairView
      if(!side.hidden){
       const isDark=selected.lit<.04
       put('nightEarth10',T(isDark?'回到日照':'观察夜面'))
       side.setAttribute('aria-pressed',String(isDark))
      }
     }
     put('bodyText9',text)
    if($('solarFrame'))$('solarFrame').dataset.focus=solarBody10(anchor)
    cv.dataset.focus=selected.name;cv.dataset.km=value.toFixed(3)
    cv.dataset.illum=selected.lit.toFixed(7);cv.dataset.moon=moon.toFixed(3)
   }
   return markers
 }

 const sides=()=>[...page.querySelectorAll('.track9,.about9,.dock9,#dataCard9,#state9')].filter(e=>e.offsetHeight).map(e=>{let q=e.getBoundingClientRect(),b=cv.getBoundingClientRect();return [q.left-b.left-5,q.top-b.top-4,q.right-b.left+6,q.bottom-b.top+4]})
 function showQ(v){
  const [id,a,b,z,dist]=v
  modal('Gaia DR3 · 类星体候选','<div class="eyebrow">SOURCE ID</div><p>'+id+'</p><p>α = '+a.toFixed(5)+'°　δ = '+b.toFixed(5)+'°</p><p>估计红移 z = '+z.toFixed(4)+'　·　共动距离约 '+format(dist)+'</p><p>样本经过分类与质量筛选。距离从红移积分估算，采用平直 ΛCDM，H₀ = 67.4 km/s/Mpc，Ωₘ = 0.315，Ωᵣ = 0.000092。红移为 Gaia QSOC 估计值。</p><a class="link" href="#cosmic/'+z+'">计算红移与距离 ↗</a>')
 }
 function pause(){run=false;put('auto6','连续漫游');$('auto6').setAttribute('aria-pressed','false')}
 function rotate(v){rot=v;$('rotate9').classList.toggle('on',v);$('rotate9').setAttribute('aria-pressed',v)}
 function hide(){
  choice=null;$('dataCard9').hidden=true
  page.classList.remove('inspecting9')
  dirty=true
 }
 function focus(o){
   if(!o)return
   if(o.kind==='comet'){chooseComet(o.id,false);if(innerWidth<=860)page.classList.add('show9');return}
   if(o.kind==='qso'){pause();dest=s;showQ(o.r);return}
   if(o.kind==='route'){
     if(o.route==='solar/0'&&s<.24){zoomBody(0);return}
     location.hash=o.route;return
   }
   if(o.kind==='planet')years=false
   put('aim9',o.kind==='planet'?'等比靠近':'调整视角')
   if($('year9'))put('year9',years?'暂停公转':'开始公转')
   pause();rotate(false);dest=s
   choice=o;$('measure9').innerHTML=describe9(o);$('dataCard9').hidden=false
   page.classList.remove('show9');page.classList.add('inspecting9')
   dirty=true
 }
 function seek(t,clear=true){
   afterEp=null
   if(t>=Plot9.min&&t<.5&&!window.de421set)needEphemeris()
   if(clear)hide()
   if(!com.valid(day)&&t>=Plot9.min&&t<-.595){
    day=clamp(day,cal.lo,cal.hi);lastPositions=null;years=false
    note('已回到星历范围内最近的日期。')
   }
   if(staged&&Math.abs(staged.level-t)>1e-7)staged=null
   dest=clamp(t,min,9);pause();dirty=true;hint.hidden=true
 }
 function aim(o){
  let [x,y,z]=o.p,n=Math.hypot(x,y,z)
  if(!n)return
  const Y=Math.atan2(-z,x)
  const X=Math.hypot(x,z)
  pose(Y,Math.atan2(-.18*X,Math.abs(y)+.18*X),Math.atan2(y,X)-.22)
  seek(Plot9.scaleAt(n*1.9),false)
 }
 click('aim9',()=>choice?.kind==='planet'?zoomBody(choice.id):aim(choice));click('exit9',hide)
 clean.push(()=>{
  dead=true
  const live=$('solarFrame')
     if(live)live.dataset.returnPose='yes'
   if(live&&s<.34&&s>=Plot9.min)live.measureView10={anchor,real,pairView,showComets,comet,s,yaw,tilt,roll,panX,panY,perspective,dayRate,day}
  else if(live)delete live.measureView10
 })
 function loaded(){
  if(dead)return
  cloud=cached9||(cached9=field9())
  observations=observed9()
  try{gl=project9(glcv,cloud.sets)}catch(e){console.warn(e)}
  if(!real&&target){
    let host=systems9().hosts.get(target),planet=systems9().byName.get(target)
    let o=host||(planet?systems9().hosts.get(planet[1]):null)||[...observations.lv,...observations.gc,...observations.ng].find(r=>r.name===target)
    if(o){focus(o);aim(o)}
  }
  dirty=true
 }
 const catalogues=['hyg.js','ngc9.js','neargal9.js','exodata9.js']
 const resume=lastView&&!deepNight&&!legacy&&lastView.day===day&&(
  id==='true'&&lastView.real&&lastView.anchor===anchor||
  id==='comets'&&lastView.showComets&&lastView.comet===comet||
  id==='orbits'&&!lastView.real&&!lastView.showComets&&!target&&lastView.s>-.55)
 if(resume){
  ;({s,yaw,tilt,roll,panX,panY,perspective,dayRate,pairView}=lastView)
  dest=s;needEphemeris()
 }else if(real)zoomBody(anchor,true)
 else if(s>=Plot9.min&&s<.5)needEphemeris()
 let catalogPending=false
 function loadCatalogues(){
  if(catalogPending)return
  catalogPending=true
  Promise.all(catalogues.map(loadScript)).then(loaded).catch(e=>{if(!dead){put('state9','星表读取失败，请检查本地数据文件。');console.error(e)}})
 }
 if(s>=Plot9.min)loadCatalogues()
 on(glcv,'webglcontextlost',e=>{e.preventDefault();gl=null;dirty=true})
 function toggleLayer(key,on){
  visible[key]=on
  if(key==='qso'&&$('qData9'))$('qData9').checked=on
  if(key==='model'&&$('web9'))$('web9').checked=on
  if(choice?.kind===key)hide()
  dirty=true
 }
 function calSet(v){
   if(!Number.isFinite(v)||v<minDay()||v>maxDay())return
   if(!com.valid(v)&&real){anchor=0;real=false;prev=-1;seek(0);staged=null}
   years=false;day=v;lastPositions=null
   put('year9','开始公转')
   if($('epDate9'))$('epDate9').value=cal.date(day)
   if($('epRange9'))$('epRange9').value=day
   dirty=true
 }
 const minDay=()=>showComets?com.lo:cal.lo,maxDay=()=>showComets?com.hi:cal.hi
 function pinRoute(night=false){
  const route=showComets?'comets/'+cometIds10[comet]:real?'true/'+solarBody10(anchor)+(night&&anchor===3?'/night':''):'orbits'
  if(location.hash.startsWith('#atlas/'))try{history.replaceState(history.state,'','#atlas/'+route)}catch{}
 }
 function chooseComet(i,fit=true){
  showComets=true;comet=i;years=false
  hide();pause()
  if(fit){
   real=false;anchor=0;dayRate=22;staged=null;perspective=0
   pose(...com.angle(i));seek(com.full(i))
  }
  if($('comet10'))com.select(i)
  if($('solarFrame'))$('solarFrame').dataset.focus=cometIds10[i]
  prev=-1;zone=-1;dirty=true;pinRoute()
 }
 function toggleComets(){
  if(!showComets||s<Plot9.min||s>=.34){
   const onMap=s>=-.54&&s<=.23&&!real
   const objectRadius=cometPosition(comets[comet],com.year(day))[3]*Plot9.au
   chooseComet(comet,!onMap||objectRadius>scale(s)*.92)
   return
  }
  if(!com.valid(day))note('已回到星历范围内最近的日期。')
  showComets=false;day=clamp(day,cal.lo,cal.hi);lastPositions=null
  delete cv.dataset.comet;delete cv.dataset.cometAu;delete cv.dataset.nucleus
  prev=-1;zone=-1;dirty=true;pinRoute()
 }
 function bindComets(){
  com.select(comet)
  $('comet10').onchange=e=>{chooseComet(+e.target.value);if(innerWidth<=860)page.classList.remove('show9')}
  click('whole10',()=>{chooseComet(comet);page.classList.remove('show9')})
  click('peri',()=>{
   real=false;anchor=0;prev=-1;dayRate=1;staged=null;perspective=0
   calSet(com.perihelion(comet,day))
   const c=comets[comet],radius=c[1]*(1-c[2])
   seek(Plot9.scaleAt(Math.max(1.45*radius,.85)*Plot9.au))
   pose(...com.angle(comet));page.classList.remove('show9')
  })
 }
 function layerControls(){
   on(document,'skyView10',event=>{
    const {action,body}=event.detail
    if(!['map','orbit','year','scale','true','comets'].includes(action))return
    event.preventDefault()
    if(['map','orbit','year'].includes(action)){
     timeRail(action==='map'?'':action)
     return
    }
    if(action==='scale'){
     page.querySelector('.track9 [data-at="0"]').click()
     return
    }
    if(action==='comets'){
     toggleComets()
     if(innerWidth<=860&&showComets)page.classList.add('show9')
     return
    }
    if(!com.valid(day)){
     calSet(clamp(day,cal.lo,cal.hi));note('已回到星历范围内最近的日期。')
    }
    if(showComets)toggleComets()
    const i=solarIndex10(body)
    zoomBody(i<0?3:i)
    page.classList.remove('show9')
   })
 }
 function refreshCalendar(){
  if(!$('epDate9'))return
  if(document.activeElement!==$('epDate9')&&cal.date(day)!==$('epDate9').value)$('epDate9').value=cal.date(day)
  if(years)$('epRange9').value=day
  put('ephTag10',com.valid(day)?'JPL DE421 · TDB':'平均轨道根数 · 近似位置')
  if($('ephWarn10'))$('ephWarn10').hidden=com.valid(day)
 }
 function bindCalendar(){
   const date=$('epDate9'),range=$('epRange9')
   date.min=cal.date(minDay());date.max=cal.date(maxDay());range.min=minDay();range.max=maxDay()
   date.onchange=()=>{calSet(cal.days(date.value));date.value=cal.date(day)}
   range.oninput=()=>calSet(+range.value)
   click('year9',()=>{if(!years&&day>=maxDay()-1)day=minDay();years=!years;put('year9',years?'暂停公转':'开始公转')})
   $('epRate9').value=String(dayRate)
   $('epRate9').onchange=e=>dayRate=+e.target.value
   click('inner9',()=>{
     real=true;anchor=0;prev=-1;pairView=false;staged=null;years=false;perspective=0;dayRate=22
     if(!com.valid(day)){calSet(clamp(day,cal.lo,cal.hi));note('已回到星历范围内最近的日期。')}
     pose(...com.angle());seek(Plot9.scaleAt(2.2*Plot9.au));page.classList.remove('show9')
    })
   if(showComets)bindComets()
   refreshCalendar()
 }
 function change(j){
  const [k,n,d,u,intro,go,t]=stops[j]
  put('title9','SCALE　'+String(j+1).padStart(2,'0')+'　/　10')
  put('place9',n);put('desc9',intro);put('cross9',t+' ↗');$('cross9').href='#'+go
  $('extra9').innerHTML=j===0?`${showComets?com.template(comet):""}<div class="calendar9"><label><small id="ephTag10">JPL DE421 · TDB</small> <input type="date" id="epDate9" min="1957-01-01" max="2050-12-31" value="${cal.date(day)}" aria-label="星历日期"></label>
  <input type="range" id="epRange9" min="${cal.lo}" max="${cal.hi}" value="${day}" step="1" aria-label="星历时间轴"><div><button id="year9">${years?'暂停公转':'开始公转'}</button><select id="epRate9" aria-label="公转速度"><option value="0.05">1.2 h/s</option><option value="0.5">12 h/s</option><option value="1">1 d/s</option><option value="22">22 d/s</option><option value="180">180 d/s</option><option value="365">365 d/s</option></select></div></div>
  <p id="ephWarn10" hidden>超出星历范围，行星改用平均根数。等比近景限于 1957 至 2050 年。</p>
  <div class="solarSteps10"><button id="inner9">内太阳系</button><button id="cometToggle10" aria-pressed="${showComets}">${showComets?'收起彗星':'彗星轨道'}</button></div>`:
  j===1?'<a href="#scope/exo/TRAPPIST-1%20e">TRAPPIST-1 e ↗</a>':j===2?'<a href="#atlas/nebula">三维星云 ↗</a>':j===3?'<a href="#atlas/local">深空星图 ↗</a>':j===9?'<a href="#archive/cosmology">深场影像 ↗</a>':''
  if(j===8){
   $('extra9').innerHTML='<label><input id="qData9" type="checkbox" '+(visible.qso?'checked':'')+'> Gaia DR3 · '+qsos.length+'</label><label><input type="checkbox" id="web9" '+(visible.model?'checked':'')+'> 模拟结构</label><button id="sample9">查看样本</button>'
   $('qData9').onchange=e=>toggleLayer('qso',e.target.checked)
   $('web9').onchange=e=>toggleLayer('model',e.target.checked)
   $('sample9').onclick=()=>showQ(qsos[33].r)
  }
  if(j===0){
   bindCalendar()
   if(!showComets||real)closeControls()
   $('cometToggle10').onclick=toggleComets
  }
  for(let b of all('.track9 button')){
    let active=+b.dataset.at===j
    b.classList.toggle('on',active)
    if(active)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')
  }
  if(innerWidth<=860){let q=all('.track9 button')[j+1];q.parentNode.scrollLeft=q.offsetLeft-q.parentNode.offsetWidth*.4}
  prev=j;scoreFor('atlas',k)
 }
 const dock=slider.closest('.dock9')
 let drag=null
 const layoutRail=()=>{if(!drag)dock.classList.toggle('railChart10',chartOpen)}
 function toolbar(){
  for(let b of all('.track9 button'))b.onclick=()=>{
    if(+b.dataset.at===0){
     if(showComets){
       showComets=false;day=clamp(day,cal.lo,cal.hi);lastPositions=null
       delete cv.dataset.comet;delete cv.dataset.cometAu;delete cv.dataset.nucleus
      }
           const departClose=real&&s<0
      if(!departClose){real=false;anchor=0;perspective=.195}
      prev=-1;dayRate=22;years=false;staged=null
      pose(...com.angle())
      if(location.hash.startsWith('#atlas/'))try{history.replaceState(history.state,'','#atlas/orbits')}catch{}
    }
    seek(+b.dataset.at);page.classList.remove('show9')
   }
  // Freeze just the rail's layout for a drag, not the atlas scene. Browser
  // range controls keep native keyboard/assistive input. Pointer input uses
  // the starting rail and pointer capture, even over the cross-origin frame.
  const moveRail=e=>{
   if(!drag||e.pointerId!==drag.pointer)return
   const f=clamp((e.clientX-drag.origin)/drag.width)
   slider.value=String(min+(9-min)*f)
   seek(slider.valueAsNumber)
  }
  on(slider,'pointerdown',e=>{
   if(drag||e.button!==0)return
   e.preventDefault()
   const rect=slider.getBoundingClientRect(),width=Math.max(1,rect.width-12)
   const thumb=(slider.valueAsNumber-min)*width/(9-min)
   const offset=e.clientX-rect.left-6-thumb
   drag={pointer:e.pointerId,width,origin:rect.left+6+(Math.abs(offset)<7?offset:0)}
   slider.focus({preventScroll:true})
   slider.setPointerCapture(e.pointerId)
   moveRail(e)
  })
  const releaseRail=e=>{
   if(!drag||e.pointerId!=null&&e.pointerId!==drag.pointer)return
   if(e.type==='pointerup')moveRail(e)
   drag=null;layoutRail();dirty=true
  }
  on(slider,'pointermove',moveRail)
  for(const event of ['pointerup','lostpointercapture','pointercancel'])on(slider,event,releaseRail)
  on(window,'blur',releaseRail)
  slider.oninput=()=>seek(+slider.value)
  click('scale9',()=>{
   const d=scale(s),factor=d<1e-3*Plot9.km?Plot9.km*(d<1e-15*Plot9.km?1e-18:d<1e-12*Plot9.km?1e-15:d<1e-9*Plot9.km?1e-12:d<1e-6*Plot9.km?1e-9:1e-6):d<Plot9.km?Plot9.km*1e-3:d<.006*Plot9.au?Plot9.km:d<.005?Plot9.au:d>1e9?1e9:d>1e6?1e6:1
   modal('视野参考半径','<p>参考半径从 1 飞米到 480 亿光年。微观段依次更换参照物，大小为压缩示意。等比模式下跟随选中的行星，拉远后回到日心参考系。</p><div class="pair"><input aria-label="距离" type="number" id="jump9" step="any" min="0" value="'+Number((d/factor).toPrecision(8))+'"><select id="jumpUnit9" aria-label="单位"><option value="'+Plot9.km*1e-18+'">fm</option><option value="'+Plot9.km*1e-15+'">pm</option><option value="'+Plot9.km*1e-12+'">nm</option><option value="'+Plot9.km*1e-9+'">μm</option><option value="'+Plot9.km*1e-6+'">mm</option><option value="'+Plot9.km*1e-3+'">m</option><option value="'+Plot9.km+'">km</option><option value="'+Plot9.au+'">AU</option><option value="1">ly</option><option value="'+Plot9.pc+'">pc</option><option value="1000">kly</option><option value="1000000">Mly</option><option value="1000000000">Gly</option></select></div><p id="jumpHint9"></p><button id="commit9" class="primary">前往</button>')
   $('jumpUnit9').value=String(factor)
   $('commit9').onclick=()=>{
    const d=$('jump9').valueAsNumber*+$('jumpUnit9').value
    if(!Number.isFinite(d)||d<1e-18*Plot9.km*(1-1e-8)||d>48e9*(1+1e-9)){put('jumpHint9','超出范围，请调整数值。');return}
    $('pop').close();seek(position(Math.log10(d)))
   }
   $('jump9').onkeydown=e=>{if(e.key==='Enter')$('commit9').click()}
   $('jump9').focus();$('jump9').select()
  })
  click('near9',()=>seek(position(logScale(dest)-.3)));click('far9',()=>seek(position(logScale(dest)+.3)))
  click('auto6',()=>{if(run){pause();dest=s;return}hide();if(s>8.98)sign=-1;if(s<.02)sign=1;run=true;dest=s;put('auto6','暂停');$('auto6').setAttribute('aria-pressed','true')})
  click('rotate9',()=>{targetView=null;rotate(!rot)})
  click('panel9',()=>{hide();page.classList.toggle('show9');dirty=true})
  click('caption10',()=>$('panel9').click())
  click('front9',openView)
  click('filters9',layers)
  click('name9',()=>{names=!names;$('name9').classList.toggle('off',!names);$('name9').setAttribute('aria-pressed',names);dirty=true})
  click('back9',()=>{
   targetView=null;[yaw,tilt,roll]=showComets?com.angle(comet):com.angle();panX=panY=0;perspective=showComets?0:.195;rotate(false)
   day=startDay;years=false;prev=-1;lastPositions=null;staged=null;real=false;anchor=0;dayRate=22;seek(0)
   page.classList.remove('show9')
  })
 }
 function pose(y,t,r){
   rotate(false)
   const wrap=(a,v)=>a+Math.atan2(Math.sin(v-a),Math.cos(v-a))
   targetView=[wrap(yaw,y),wrap(tilt,t),wrap(roll,r)]
   if(!hasMotion){[yaw,tilt,roll]=targetView;targetView=null;panX=panY=0}
   dirty=true
 }
 function openView(){
   const p=Plot9.ecl([0,0,1]).map(x=>x/Plot9.au)
   const views=[['从黄道北极俯视',Math.atan2(p[0],p[2]),Math.asin(p[1]),0],['银河系俯视',0,Math.PI/2,0],['沿银河盘侧看',.35,.038,0],['默认视角',.22,.79,0]]
   modal('相机与漫游',`<div class="angle9">${views.map(([name],i)=>`<button data-vue="${i}">${name}</button>`).join('')}</div>
   <div class="layerMenu9"><label><input id="ortho9" type="checkbox" ${perspective===0?'checked':''}>正交投影</label><label><input type="checkbox" id="axes9" ${compass?'checked':''}>方向与比例尺</label></div>
   <label>漫游速度　<select id="travel9"><option value="0.45">0.45 ×</option><option value="1">1 ×</option><option value="2">2 ×</option><option value="4">4 ×</option></select></label>
   <p>左键旋转，右键平移，Shift 加拖动滚转。正交投影便于比较距离，透视投影用于观察前后关系。</p>`)
   for(let b of all('[data-vue]'))b.onclick=()=>{pose(...views[+b.dataset.vue].slice(1));$('pop').close()}
   $('ortho9').onchange=e=>{perspective=e.target.checked?0:.195;dirty=true}
   $('axes9').onchange=e=>{compass=e.target.checked;dirty=true}
   $('travel9').value=String(travelRate);$('travel9').onchange=e=>travelRate=+e.target.value
 }
 function layers(){
   const options=[['hyg','恒星','HYG'],['exo','系外行星','NASA'],['gc','球状星团','LVDB'],['lv','近邻星系','LVDB'],['ng','红移估距','OpenNGC'],['qso','类星体候选','Gaia DR3'],['model','模拟结构','MODEL'],['backdrop','背景星空','SKY']]
   modal('三维数据图层','<div class="layerMenu9">'+options.map(([key,t,label])=>`<label><input type="checkbox" data-vis="${key}" ${visible[key]?'checked':''}>${t}<small>${label}</small></label>`).join('')+'</div><p>图层随视野半径渐入和渐出。青色代表宿主系统与近邻星系，琥珀色代表红移样本。关闭模拟结构可单看星表与位置标记。</p><button id="onlyData9">仅看数据</button> <button id="allData9">全部开启</button>')
   const boxes=all('[data-vis]')
   for(let box of boxes)box.onchange=()=>toggleLayer(box.dataset.vis,box.checked)
   function set(value){for(let b of boxes){b.checked=value||!['model','backdrop'].includes(b.dataset.vis);b.onchange()}}
   click('onlyData9',()=>set(false));click('allData9',()=>set(true))
 }
 function hit(x,y){
   let chosen=null,limit=18
   for(let i=pick.length-1;i>=0;i--){
     let [u,v,o,r=10]=pick[i],dist=Math.hypot(u-x,v-y)
     if(dist>r+(innerWidth<=860?6:1))continue
     let penalty=dist/(1+.036*r)
     if(penalty<limit){chosen=o;limit=penalty}
   }
   return chosen
 }
 function resetPointer(){hint.hidden=true;cv.style.cursor=''}
 on(cv,'pointerleave',resetPointer)
 on(cv,'pointermove',e=>{
   if(down||e.pointerType==='touch')return
   const x=e.offsetX,y=e.offsetY
   if(hasMotion&&visible.backdrop){back.style.setProperty('--dx',(x/cv.clientWidth-.5)*17+'px');back.style.setProperty('--dy',(y/cv.clientHeight-.5)*14+'px')}
   const obj=hit(x,y)
   if(!obj){resetPointer();return}
   cv.style.cursor='pointer';hint.hidden=false
   put('hover9',obj.name+(obj.dist>0?'　·　'+format(obj.dist):''))
   hint.style.left=clamp(x+15,7,cv.clientWidth-hint.offsetWidth-10)+'px'
   hint.style.top=clamp(y-41,6,cv.clientHeight-42)+'px'
 })
 gesture(cv,{
   start:(x,y,e)=>{resetPointer();down=true;panning=e.button===2;targetView=null;rotate(false)},
   move:(x,y,u,v,e)=>{
     if(panning){panX=clamp(panX+x/cv.clientWidth,-.75,.75);panY=clamp(panY+y/cv.clientHeight,-.75,.75)}
     else if(e.shiftKey)roll+=x*.009
     else{yaw-=x*.007;tilt+=y*.007}
     dirty=true
   },
   end:()=>{down=false;panning=false},
   zoom:f=>seek(position(logScale(dest)-Math.log(f)*1.38)),
   tap:(x,y,e)=>{if(e.button!==0)return;let obj=hit(x,y);if(obj)focus(obj);else{hide();page.classList.remove('show9')}}
 })
 keys=k=>{
   if(k===' ')$('auto6').click()
   if(k==='Escape'){hide();page.classList.remove('show9')}
   if(k==='ArrowLeft'||k==='ArrowRight')seek(position(logScale(dest)+(k==='ArrowLeft'?-.16:.16)))
   if(k.toLowerCase()==='l')layers()
   if(k.toLowerCase()==='v')openView()
   if(['q','e'].includes(k.toLowerCase())){targetView=null;roll+=k.toLowerCase()==='q'?-.15:.15;dirty=true}
 }
 on(window,'resize',()=>dirty=true)

 function updateZone(j,R){
   if(j!==prev){change(j);zone=-1}
   const v=R/Plot9.au
   const k=s>=1?6:v<3?0:v<76?1:v<530?2:v<1800?3:v<148000?4:5
   if(s<-.595&&!real&&!showComets&&com.valid(day)){
    real=true;anchor=s<Plot9.min+.25?3:0;zone=-1;perspective=0;prev=-1;dirty=true
   }
   if(showComets&&!real&&j===0&&v<1200){
    if(zone!==30+comet){
     put('place9',com.name[comet])
     put('title9','COMET　/　'+com.short[comet])
     put('desc9','金线为选中的彗星轨道。日心距离按开普勒模型计算，彗尾方向为示意。')
     zone=30+comet
    }
    return
   }
   if(real&&s<-.002){
    if(zone===10+anchor)return
    zone=10+anchor
    put('place9',Surface9.data[anchor][0]+'　·　1:1')
    put('cross9','图谱档案 ↗');$('cross9').href='#solar/'+solarBody10(anchor)
    put('desc9',anchor===3?'天体半径与距离同尺。夜灯按现代城市分布示意，随地球转动，在晨昏线附近渐隐。':'天体半径与距离同尺。空心圈用于定位微小天体。受光方向随日期与视角改变，表面纹理和经度为示意。')
    return
   }
   if(k===zone)return
   zone=k
   if(!j){put('cross9',stops[0][6]+' ↗');$('cross9').href='#'+stops[0][5]}
   if(real&&s>=-.002&&s<.08){put('place9','太阳系　·　1:1');put('desc9','半径与距离同尺，细小天体用空心圆定位。选择天体靠近，或继续拉远。');return}
   if(k>5)return
   const [name,text]=[
    ['内太阳系','点选行星查看日心速度与光行时间。空心圈标记小于屏幕像素的天体。'],
    ['太阳系',stops[0][4]],
    ['日球层顶','太阳风与星际介质相遇。约 120 AU 的球壳标示旅行者探测器穿越的距离尺度，真实形状并不规则。'],
    ['星际空间','远离太阳风，在稀薄的星际介质中前进。我们仍然处于太阳引力可束缚小天体的范围。'],
    ['奥尔特云','远方长周期彗星可能来自这里。粒子展示约 2,000 至 100,000 AU 的假想储库，实际密度与边界仍不确定。'],
    ['太阳近邻',stops[1][4]]
   ][k]
   put('place9',name);put('desc9',text)
 }
 function orbits(g,C,R){
       const {radius,center}=C,v=R/Plot9.au
   if(v>66&&v<1500&&visible.model){
     g.save();g.globalAlpha=smooth((v-66)/35)*smooth((1500-v)/800)
     g.beginPath();g.setLineDash([3,6]);g.strokeStyle='#6abcce97'
     const t=120/v
     g.arc(...center,radius*t/Math.sqrt(1-(t*perspective)**2),0,TAU);g.stroke();g.restore()
   }
           // The native atlas handles the solar overview. Only the real-scale
    // measurement and comet overlays use ephemeris vectors here.
    if(v>1200||(!real&&!showComets))return []
    if(!com.valid(day))return com.meanPlanets(g,C,day,lens.add)
    if(!window.de421set)return []
    if(!lastPositions||day!==lastPositions.time){
      const system=cal.system(day)
      lastPositions={time:day,system}
      if(Math.abs(day-lastOrbitDay)>18){
        paths=system.map((z,i)=>i>0&&i<=9?cal.conic(z,i):[])
        lastOrbitDay=day
      }
    }
    const {system}=lastPositions
    if(s>-.7){
      g.globalAlpha=smooth((s+.7)*3.3)
      for(let k=1;k<=8;k++)if(planets[k][4]/v<3.2)projectPaths9(g,C,paths[k],showComets?'#d9c6a54a':planets[k][2]+'7a')
      g.globalAlpha=1
    }
    if(showComets&&!real){
     // Comet tracking needs a common AU ruler. The planet positions are
     // annotated with small locators, separate from their physical radii.
     const sun=Surface9.body(0,day,system,C)
     lens.add(sun,C,Math.max(sun.r,clamp(12/(1+v/90),3,12)))
    }
    return closeBodies(g,C,R,system)
  }
 function render(){
   const {w,h,g}=canvas(cv)
   if(!w||!h)return
   const R=scale(s),ratio=R/stops[0][2]
    if(!showComets&&!staged&&s>=Plot9.min){
     if(!real&&R<3*Plot9.au&&com.valid(day)){
      real=true;anchor=dest<Plot9.min+.35?3:0;perspective=0;zone=-1;prev=-1
     }else if(real&&s>=-.000001&&dest>=0){
      real=false;anchor=0;prev=-1;perspective=.195;pairView=false;years=false
     }
    }
    const chart=!showComets&&!real&&R>=3*Plot9.au&&ratio<9
    if(chartOpen!==chart){
     chartOpen=chart
     page.classList.toggle('inChart10',chart)
     if(!chart){
      page.classList.remove('coverAxis10')
      atlasFocus=atlasOverlay=false
     }else{
      hide();rotate(false);years=false;hint.hidden=true;page.classList.remove('show9')
      poseLabel()
     }
     layoutRail()
    }
    if(!com.valid(day)&&s>=Plot9.min&&s<-.595){
    day=clamp(day,cal.lo,cal.hi);years=false;lastPositions=null
    note('已回到星历范围内最近的日期。')
   }
   const measured=real&&s>=Plot9.min&&s<.34
   const selected=choice?.kind==='planet'?solarBody10(choice.id):measured?solarBody10(anchor):$('solarFrame')?.dataset.selected
   Scene10.markSky(chart?'native':showComets&&s<.34?'comets':measured?'true':'scale',selected)
   if(measured&&$('solarFrame')&&$('solarFrame').dataset.selected!==solarBody10(anchor))$('solarFrame').dataset.selected=solarBody10(anchor)
   const nearLog=logScale(s)+Scale10.meters
   const nearOpacity=smooth((Plot9.min+.075-s)/.075)
   const atlasFade=chart?1-smooth((ratio-3)/6):real||showComets?smooth((.34-s)/.14)*(1-nearOpacity):0
    cv.parentElement.style.opacity=String(1-atlasFade*Number(chart))
    if(chart){
     delete cv.dataset.focus;delete cv.dataset.illum;delete cv.dataset.km;delete cv.dataset.moon
     lens.chart(day,ratio,atlasFade,true)
     poseLabel()
    }else lens.begin(atlasFade>0)
   glcv.style.opacity=String(1-atlasFade*.7)
           if(s<Plot9.min){
     cv.dataset.solarView='micro'
     pairView=false
    const j=Scale10.index(nearLog)
    if(nearZone!==j){
     nearZone=j;prev=-2;zone=-1;pick=[];years=false;hide()
     const [,name,desc,href,label]=Scale10.stops[j]
     put('title9','SCALE　/　10^'+nearLog.toFixed(1)+' m')
     put('place9',name);put('desc9',desc)
     $('cross9').href='#'+href;put('cross9',label+' ↗')
     $('extra9').innerHTML='<div class="minorScale10">'+Scale10.stops.slice(0,-1).map(([m,n],k)=>'<button data-mini="'+k+'" class="'+(k===j?'on':'')+'">'+n+'</button>').join('')+'</div>'
     for(const b of all('[data-mini]'))b.onclick=()=>seek(Scale10.at(Scale10.stops[b.dataset.mini][0]))
     for(const b of all('.track9 button')){b.classList.toggle('on',b.id==='micro10');b.removeAttribute('aria-current')}
     $('micro10').setAttribute('aria-current','step')
     $('micro10').parentNode.scrollLeft=0
     put('state9','SI　·　教学示意');put('counts9','')
    }
    put('title9','SCALE　/　10^'+nearLog.toFixed(2)+' m')
    paintNear??=Scale10.prepare()
    paintNear(g,w,h,nearLog,yaw,tilt,roll,names)
    if(!drag&&!slider.matches(':active'))slider.value=s
    const caption=Scale10.format(10**nearLog)
    slider.setAttribute('aria-valuetext',caption);put('scale9',caption)
    cv.dataset.radius=R.toPrecision(12);cv.dataset.scale=s.toFixed(6);cv.dataset.meters=nearLog.toFixed(6)
    cv.dataset.planetMarkers='0';cv.dataset.orientation=[yaw,tilt,roll].map(x=>x.toFixed(4)).join(',')
    return
   }
   if(nearZone!==-1){
    nearZone=-1;prev=-1;zone=-1
    // Close views track Earth. A jump to the full planetary system restores the heliocentric view.
    real=R<3*Plot9.au&&dest<-.002&&com.valid(day)&&!showComets;anchor=real?3:0;perspective=real||showComets?0:.195
   }
   if(!real||anchor!==3||R>2e7*Plot9.km)pairView=false
   const M=basis(yaw,tilt,roll),C=camera9(w,h,R,M,panX,panY,perspective,follow(R))
   const {center,radius,plot}=C,j=Math.max(0,Math.round(s))
   updateZone(j,R)
   const weights=cloud?cloud.sets.map(a=>visible[a.layer]?smooth((s-a.start)*2.15)*smooth((a.end-s)*2.1):0):[]
   if(gl)gl(w,h,R,M,radius,weights,center,perspective,C.origin)
   else alternate9(g,C,cloud,weights,1-atlasFade)
   if(visible.model&&!chart)dust9(g,C,s,1)
   back.style.opacity=visible.backdrop?String((1-atlasFade)*(.72-.4*smooth((s-1.1)/2.1))):'0'
   back.style.setProperty('--mx',Math.sin(yaw)*25+'px');back.style.setProperty('--my',Math.sin(tilt)*17+'px')
   pick=[]
   if(j===0)refreshCalendar()
   const margins=sides(),annotate=labelPlan9(g,C,names,margins)
   const survey=observations?drawSurvey9({observations,plot,s,R,g,pick,w,h,names,annotate,visible}):null
       const markers=s<.34&&(!chart||ratio>3)?orbits(g,C,R):[]
   const comLabels=showComets&&s<.34?com.draw(g,C,pick,day,comet,cv):[]
   cv.dataset.date=cal.date(day)
   cv.dataset.model=com.valid(day)?'DE421':'mean'
   if(!chart)lens.draw(C,day,atlasFade,down||rot||years||!!targetView||s!==dest,visible.backdrop)
   cv.dataset.ephemeris=window.de421set?'ready':epFailed?'error':epPending?'loading':'idle'
   cv.dataset.planetMarkers=String(markers.length)
    cv.dataset.solarView=chart?'atlas':showComets?'comets':real&&s<.34?'true':'sky'
   if(s>1.36&&s<2.73&&visible.exo){
     g.save();g.globalAlpha=smooth((s-1.36)*3.92)*smooth((2.73-s)*4)
     const ring=Array.from({length:81},(_,i)=>ra(290.6667+8*Math.cos(i*TAU/80),44.5+5.7*Math.sin(i*TAU/80),2650))
     projectPaths9(g,C,ring,'#ffd790bd')
     g.setLineDash([3,5])
     for(let i of [0,20,40,60])projectPaths9(g,C,[[0,0,0],ring[i]],'#afdee17a')
     g.restore()
   }
   if(s>8.07){
     const delta=Cosmos9.horizon*1e9/R
     const r=radius*delta/Math.sqrt(1-(delta*perspective)**2)
     g.save();g.strokeStyle='#94cdf899';g.globalAlpha=smooth((s-8.07)*1.92)
     g.beginPath();g.arc(...center,r,0,TAU);g.stroke()
     if(visible.model){
       let bg=g.createRadialGradient(...center,r*.73,...center,r)
       bg.addColorStop(0,'#12385600');bg.addColorStop(.91,'#3760bd18');bg.addColorStop(1,'#ff985420')
       g.fillStyle=bg;g.fill()
     }
     g.restore()
   }
   let numberQ=0
   if(s>6.83&&visible.qso){
     g.save();g.globalAlpha=.93*smooth((s-6.83)*2.25)
     for(const o of qsos){
       if(o.dist>R*1.85)continue
       let [x,y,d]=plot(o.p)
       if(x<2||x>w-2||y<2||y>h-2)continue
       const opacity=g.globalAlpha;g.globalAlpha*=smooth((1.85-o.dist/R)/.57)
       if(g.globalAlpha>.03){point(g,x,y,1.62/d,'#ffc677');numberQ++}
       if(g.globalAlpha>.22)pick.push([x,y,o,7])
       g.globalAlpha=opacity
     }
     g.restore()
   }
   const priority=[]
   for(let [idx,[name,pos,lo,hi,route]] of landmarks.entries()){
         if(idx===0&&(chart&&ratio<=3||real&&R/Plot9.au<=130))continue
    const a=smooth((s-lo)*5)*smooth((hi-s)*5)
    if(!a)continue
    const [x,y,d]=plot(pos)
    const dist=Math.hypot(...pos)
    if(d<.09||x<0||x>w||y<0||y>h||dist/R>2.8)continue
    const c=idx===0?'#ffcf93':idx===1?'#ffd6ae':'#d8ecfe'
    const size=idx===0&&s<.34&&showComets&&!real?14:idx===0?3.7:2.85
    g.save()
         if(!idx&&s<.34&&atlasFade>.005&&!chart){
     const disk=clamp(14*Math.min(1,C.w/920)**.52/(1+R/Plot9.au/165),3,17)
     glow(g,x,y,disk*4.5,'#ffbd62',.38)
     if(!lens.ready||atlasFade<1)glow(g,x,y,disk*1.1,'#ffdb93',.9)
    }else if(!idx&&s<.91){
     const area=clamp(.00465047*Plot9.au/R*radius,4.8,24)
     flare(g,x,y,area*(1-.39*smooth((s-.52)*3)),c)
    }else if(idx===9||idx===10||idx===11){
     g.translate(x,y);g.rotate(idx===9?-.35:.68);g.scale(1,.49)
     const z=(idx===9?22:idx===10?27:15)
     // These extended halos are markers on the catalogue, never new stars.
     glow(g,0,0,z*1.4,'#80aefc',.51*a)
     glow(g,0,0,z*.5,'#ffe5c4',.77*a)
     g.globalAlpha=a;g.beginPath();g.ellipse(0,0,z*.68,z*.42,0,0,TAU);g.strokeStyle='#bed9e57e';g.stroke()
    }else if(idx===1){
     g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=1.4;g.beginPath();g.arc(x,y,6.5,0,TAU);g.stroke()
     point(g,x,y,2,'#080c14')
    }else{
     if(idx<6&&idx>0)glow(g,x,y,size*5,c,.33*a)
     g.globalAlpha=a;point(g,x,y,size,c)
    }
    if(a>.22){
     let dest={name,dist,kind:'route',route}
     const exo=idx===2?'Proxima Cen':idx===4?'TRAPPIST-1':''
     if(exo&&observations)dest=systems9().hosts.get(exo)||dest
     pick.push([x,y,dest,13])
    }
    priority.push([name,x,y,size,c,a])
    g.restore()
   }
   for(const [,x,y,r] of [...markers,...priority,...comLabels])margins.push([x-r,y-r,x+r,y+r])
   for(let item of [...comLabels.slice(0,1),...priority,...markers,...comLabels.slice(1)])annotate(...item)
   survey?.labels()
   if(choice){
     const [x,y,d]=plot(choice.p)
     if(d>.05){
       g.save();g.strokeStyle='#7cf1dd';g.lineWidth=1.45
       g.beginPath();g.arc(x,y,12,0,TAU);g.stroke()
       g.setLineDash([2,5]);line(g,center[0],center[1],x,y,'#6fe2d490')
       g.restore()
     }
   }
       if(!chart)navInstruments9(g,C,s,compass)
   cv.dataset.meters=nearLog.toFixed(6)
   if(nearOpacity>.55){
    put('place9','行星尺度')
    put('desc9',Scale10.stops.at(-1)[2]);zone=-1
    delete cv.dataset.focus
   }
   if(nearOpacity>0){
    paintNear??=Scale10.prepare()
    blendCanvas??=document.createElement('canvas')
    if(blendCanvas.width!==cv.width||blendCanvas.height!==cv.height){blendCanvas.width=cv.width;blendCanvas.height=cv.height}
    const layer=blendCanvas.getContext('2d')
    layer.setTransform(cv.width/w,0,0,cv.height/h,0,0)
    paintNear(layer,w,h,nearLog,yaw,tilt,roll,names)
    g.save();g.globalAlpha=nearOpacity;g.drawImage(blendCanvas,0,0,w,h);g.restore()
   }
   if(!drag&&!slider.matches(':active'))slider.value=s
   slider.setAttribute('aria-valuetext',format(R))
   put('scale9',format(R));cv.dataset.scale=s.toFixed(6);cv.dataset.orientation=[yaw,tilt,roll].map(x=>x.toFixed(4)).join(',')
   cv.dataset.origin=center.map(v=>v.toFixed(3)).join(',');cv.dataset.projection=perspective?'perspective':'orthographic';cv.dataset.radius=R.toPrecision(12)
   if(cloud){
     const intro=s<.45?'':(gl?'WebGL 2':'Canvas')+'　·　'
     put('state9',s<.5&&!window.de421set?(epFailed?'星历读取失败，请重新选择太阳系。':'正在读取行星星历…'):intro+(s<.45?cal.date(day)+(com.valid(day)?' TDB':' · Kepler'):s<2.44?'HYG　'+cloud.valid.toLocaleString('en-US'):visible.model?'星表 + 模拟结构':'观测数据')+(w<1050?'':'　　拖动旋转　右键平移　Shift 滚转'))
     const counts=survey?.counts||{}
     if(numberQ)counts.qso=numberQ
     const names={hyg:'HYG',exo:'NASA',gc:'LVDB GC',lv:'LVDB',ng:'OpenNGC',qso:'Gaia DR3'}
     put('counts9',Object.entries(counts).filter(a=>a[1]).map(([key,v])=>names[key]+' · '+v.toLocaleString('en-US')).join('　'))
   }
 }
 toolbar();layerControls();change(Math.max(0,Math.round(s)))
 animate(dt=>{
  const frozen=$('pop').open
  if(targetView){
    let rate=1-Math.exp(-dt*7.6)
    let [y,t,r]=targetView
    yaw+=(y-yaw)*rate;tilt+=(t-tilt)*rate;roll+=(r-roll)*rate;panX*=1-rate;panY*=1-rate
    if(Math.abs(t-tilt)+Math.abs(r-roll)+Math.abs(y-yaw)+Math.abs(panX)+Math.abs(panY)<.0005){
     [yaw,tilt,roll]=targetView;panX=panY=0;targetView=null
    }
    dirty=true
  }
  if(!frozen&&run){
    const floor=min
    const next=logScale(dest)+sign*dt*travelRate*(s<Plot9.min?1.14:.228)
    dest=position(next)
    if(dest===9)sign=-1
    if(sign<0&&dest<=floor){dest=floor;sign=1}
  }
  if(rot&&!frozen){yaw+=.094*dt;dirty=true}
  if(years&&s<.5&&!frozen){
    if(real&&day+dt*dayRate>cal.hi){day=cal.hi;years=false;put('year9','开始公转')}
    if(years)day=clamp(day+dt*dayRate,minDay(),maxDay())
    if(day>=maxDay()){years=false;put('year9','开始公转')}
    dirty=true
  }
  if(s!==dest){
    if(!hasMotion&&!run)s=dest
    else{
     const approach=1-Math.exp(-dt*7.4)
     const gap=logScale(dest)-logScale(s),speed=clamp(.89+.70*Math.abs(gap),1.53,Math.min(s,dest)<Plot9.min?10:4.4)
     const step=clamp(gap*approach,-dt*speed,dt*speed)
     s=Math.abs(gap)<.00021?dest:position(logScale(s)+step)
    }
    dirty=true
  }
  if(s>=Plot9.min&&s<.5&&!window.de421set&&!epPending&&!epFailed)needEphemeris()
  if(!catalogPending&&Math.max(s,dest)>=Plot9.min)loadCatalogues()
  transition()
  if(settling&&performance.now()>quickUntil){settling=false;dirty=true}
  if(dirty){
   dirty=false;render()
   for(const range of [slider,$('epRange9')])if(range)range.style.setProperty('--pct',((range.valueAsNumber-Number(range.min))/(Number(range.max)-Number(range.min))*100).toFixed(3)+'%')
   if($('year9'))$('year9').setAttribute('aria-pressed',years)
   const open=page.classList.contains('show9')
   put('caption10',$('place9').textContent+(open?'  −':'  +'))
   $('caption10').setAttribute('aria-expanded',open);$('panel9').setAttribute('aria-expanded',open)
  }
 })
}
