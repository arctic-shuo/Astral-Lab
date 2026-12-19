'use strict'
// The atlas is the only planetary renderer. Plane-of-sky positions are in CSS
// pixels for both the Atlas camera and the outer observation overlays.
function projection10(canvas,refresh){
 let frame,asleep=false,items=[],active=false,native=false,stamp=''
 const mount=()=>{
  if(frame)return
  frame=solarStation('atlas',true)
  on(window,'message',e=>{
   if(e.source!==frame.contentWindow)return
   const data=e.data||{}
   if(data.astral==='solarTools10'||data.astral==='ready'){stamp='';refresh()}
   if(data.astral!=='lens10'||native)return
   if(!frame.dataset.lens)refresh()
   frame.dataset.lens=data.mode
   frame.dataset.count=data.objects
   canvas.dataset.atlas=data.mode
  })
 }
 if($('solarFrame'))mount()
 function chart(day,ratio,alpha,overview){
  mount()
  if(!native){
   native=true;asleep=false;active=false;stamp=''
   frame.classList.add('nativeSky10');frame.inert=false
   frame.dataset.axis='native'
   delete frame.dataset.lens;delete frame.dataset.count
   canvas.dataset.atlas='chart'
  }
  const year=clamp(Number(Ephemeris9.date(day).slice(0,4)),1957,2026)
  const span=Math.pow(ratio,ratio<1?.45:.78),far=ratio>2.8
  frame.style.setProperty('--lens-alpha',alpha.toFixed(5))
  const signature=[span.toFixed(6),alpha.toFixed(5),year,!!frame.dataset.ready].join('/')
  if(signature!==stamp){
   projectSolar10(frame,{action:'chart',span,far,year,overview,selected:frame.dataset.selected})
   stamp=signature
  }
 }
 function begin(enabled){
  if(native){
   native=false;frame.classList.remove('nativeSky10');frame.inert=true
   delete frame.dataset.axis;delete canvas.dataset.atlas
  }
  active=enabled
  items=[]
  if(enabled)mount()
  else if(frame&&!asleep){
   frame.style.setProperty('--lens-alpha','0')
   projectSolar10(frame,{action:'project',w:1,h:1,bodies:[],sleep:true})
   asleep=true
  }
 }
 function add(obj,C,r=obj.r){
  if(!active||r<.15||!Number.isFinite(r))return
  const {x,y,star,polar,h,v,turn,i,world}=obj
  if(x<-r*2.5||y<-r*2.5||x>C.w+r*2.5||y>C.h+r*2.5)return
  let z=0
  for(let j=0;j<3;j++)z+=(world[j]-C.origin[j])*C.M[6+j]/C.R
  items.push({x,y,r,star,polar,h,v,turn,id:solarBody10(i),z:clamp(z*16,-62,62)})
 }
 function draw(C,day,alpha,quick,backdrop){
  if(!active)return
  items.sort((a,b)=>a.z-b.z)
  asleep=false
  const year=Number(Ephemeris9.date(day).slice(0,4))
  frame.dataset.day=day
  lastSolarYear=clamp(year,1957,2026)
  frame.style.setProperty('--lens-alpha',alpha.toFixed(5))
  projectSolar10(frame,{action:'project',w:C.w,h:C.h,bodies:items,quick,backdrop})
 }
 return {begin,add,draw,chart,get native(){return native},get ready(){return !!frame?.dataset.lens&&active}}
}

// All comet elements refer to the J2000 ecliptic. The paths are sampled in E,
// so the narrow perihelion of a high-eccentricity orbit is well resolved.
const CometLayer10=(()=>{
 const name=['哈雷彗星','楚留莫夫–格拉西缅科彗星','恩克彗星','海尔–波普彗星','维尔特二号彗星']
 const short=['1P · Halley','67P','2P · Encke','C/1995 O1','81P · Wild 2']
 const lo=Ephemeris9.days('1900-01-01'),hi=Ephemeris9.days('2150-12-31')+1-1e-7
 const year=t=>2000+t/365.25
 const valid=t=>t>=Ephemeris9.lo&&t<=Ephemeris9.hi
 const trails=new Map()
 function perihelion(i,day){
  const c=comets[i],first=-c[6]/360*c[7]*365.25,period=c[7]*365.25
  const k=clamp(Math.round((day-first)/period),Math.ceil((lo-first)/period),Math.floor((hi-first)/period))
  return first+k*period
 }
 function full(i){const c=comets[i];return Plot9.scaleAt(c[1]*(1+c[2])*1.21*Plot9.au)}
 // Look along the chosen orbital normal, then roll the apsidal line away
 // from the notes. This keeps even Halley's retrograde ellipse legible.
 function angle(i=-1){
  const c=comets[i],d=Math.PI/180
  const n=c?c[4]*d:0,inc=c?c[3]*d:0
  const normal=c?[Math.sin(inc)*Math.sin(n),-Math.sin(inc)*Math.cos(n),Math.cos(inc)]:[.24,-.54,.807]
  const p=Plot9.ecl(normal),yaw=Math.atan2(p[0],p[2]),tilt=Math.asin(p[1]/Math.hypot(...p))
  const m=Plot9.basis(yaw,tilt,0),a=Plot9.ecl(c?cometPosition(c,2000,0):[1,0,0])
  const u=k=>m[k]*a[0]+m[k+1]*a[1]+m[k+2]*a[2]
  return [yaw,tilt,Math.atan2(u(3),u(0))+(c?.38:.19)]
 }
 function trail(i){
  if(!trails.has(i)){
   const n=i===3?1120:480
   trails.set(i,Array.from({length:n+1},(_,j)=>Plot9.ecl(cometPosition(comets[i],2000,j*TAU/n))))
  }
  return trails.get(i)
 }
 function template(i){
  return '<div class="cometRead10"><select id="comet10" aria-label="选择彗星">'+name.map((s,k)=>'<option value="'+k+'" '+(i===k?'selected':'')+'>'+s+'　'+short[k]+'</option>').join('')+'</select>'+
   '<div class="orbitRead10"><strong id="au"></strong><small id="orbitData10"></small></div><div class="orbitJump10">'+
   '<button id="peri">近日点</button><button id="whole10">整条轨道</button><a id="cometArchive10">图谱档案 ↗</a></div></div>'
 }
 function select(i){
  const c=comets[i]
  $('comet10').value=i
  $('cometArchive10').href='#solar/'+cometIds10[i]
  put('orbitData10','P '+c[7]+' yr  ·  i '+c[3]+'°\na '+c[1]+' AU  ·  e '+c[2])
 }
 function draw(g,C,pick,t,i,cv){
  const R=C.R/Plot9.au
  const [sx,sy]=C.plot([0,0,0])
  const tags=[],points=[]
  delete cv.dataset.nucleus
  const radius=cometPosition(comets[i],year(t))[3]
  cv.dataset.comet=cometIds10[i];cv.dataset.cometAu=radius.toFixed(8)
  put('au',radius.toFixed(3)+' AU')
  if(R<.04||R>1200)return tags
  g.save()
  for(const k of [0,1,2,3,4].filter(k=>k!==i).concat(i)){
   const c=comets[k],active=k===i,q=cometPosition(c,year(t)),p=Plot9.ecl(q)
   const [x,y,d]=C.plot(p)
   if(!active&&(q[3]/R<.048||c[1]*(1-c[2])/R>2.7))continue
   g.setLineDash(active?[]:[3,5])
   g.lineWidth=active?1.65:.9
   if(c[1]*(1-c[2])/R<3.5)projectPaths9(g,C,trail(k),active?'#ffd695eb':'#ded7c779',active?1.55:.9)
   if(d<.12||x<0||x>C.w||y<0||y>C.h||q[3]/R>3.5)continue
   points.push({x,y,q,k,p,active})
  }
  g.setLineDash([])
  for(const o of points){
   const {x,y,q,p,k,active}=o
   const dx=x-sx,dy=y-sy,len=Math.hypot(dx,dy)
   const col=active?'#ffdda8':'#cee1ea'
   if(len>3&&q[3]<6.6){
    // A schematic ion tail, pointing anti-sunward. Suppress at large r.
    const span=Math.min(145,.23*C.radius,105/Math.sqrt(q[3]))*Plot9.smooth((6.6-q[3])/4)*(active?1:.42)
    g.save();g.translate(x,y);g.rotate(Math.atan2(dy,dx))
    const beam=g.createLinearGradient(0,0,span,0)
    beam.addColorStop(0,active?'#edfbffda':'#d8e5eebd')
    beam.addColorStop(.21,'#afd4e661');beam.addColorStop(1,'#b8d8ff00')
    g.fillStyle=beam
    g.beginPath();g.moveTo(-1,0);g.lineTo(span,.095*span);g.lineTo(span,-.095*span);g.closePath();g.fill()
    line(g,0,0,span,0,beam,1.4)
    g.restore()
   }
   if(active){
    cv.dataset.nucleus=[x,y].map(a=>a.toFixed(2)).join(',')
    g.beginPath();g.arc(x,y,10,0,TAU);g.strokeStyle='#ffe1a9cb';g.lineWidth=1.15;g.stroke()
   }
   glow(g,x,y,active?13:6,col,.62);point(g,x,y,active?3:2,'#fefaf0')
   tags.unshift([active?name[k]:short[k],x,y,active?12:4,col,active?1:.8])
   pick.push([x,y,{kind:'comet',id:k,name:name[k],p,dist:q[3]*Plot9.au},active?14:9])
  }
  g.restore()
  return tags
 }
 // Beyond the local DE421 subset, retain the original extended epoch range
 // using only mean orbital elements. No precision readouts or lunar data there.
 function meanPlanets(g,C,day,add){
  const tags=[],R=C.R/Plot9.au
  const [sx,sy]=C.plot([0,0,0])
  add({x:sx,y:sy,i:0,star:[0,0,1],polar:[0,1,0],h:[1,0,0],v:[0,0,-1],turn:day/25.38%1,world:[0,0,0]},C,12)
  for(let i=8;i>0;i--){
   const w=orbit(i,day),world=Plot9.ecl(w),[x,y,d]=C.plot(world)
   if(w[3]/R<.05||w[3]/R>3||d<.08)continue
   projectPaths9(g,C,Array.from({length:201},(_,j)=>Plot9.ecl(orbit(i,day,j*TAU/200))),'#dfd1b952')
   const state=Array(11);state[i]=[w[0],.91748206*w[1]-.39777716*w[2],.39777716*w[1]+.91748206*w[2]].map(v=>v*Ephemeris9.au)
   const size=i>4?10:6
   add(Surface9.body(i,day,state,C),C,size)
   tags.push([planets[i][0],x,y,size,'#e5d6c6',.88])
  }
  return tags
 }
 return {name,short,lo,hi,valid,year,perihelion,angle,full,template,select,draw,meanPlanets}
})()

// A projected separation and a three-dimensional distance differ if the
// observer rotates the scene. Report the ephemeris distance explicitly.
function pairMeasure10(g,C,earth,moon,km){
 const dx=moon.x-earth.x,dy=moon.y-earth.y,span=Math.hypot(dx,dy)
 if(span<60||[earth,moon].some(({x,y})=>x<8||x>C.w-8||y<16||y>C.h-16))return
 const x=.5*(earth.x+moon.x),y=.5*(earth.y+moon.y)
 const phi=Math.atan2(dy,dx),side=Math.cos(phi)<0?-1:1
 const text=Math.round(km).toLocaleString('en-US')+' km'
 g.save()
 g.translate(x,y);g.rotate(phi)
 g.strokeStyle='#eacda58a';g.lineWidth=1
 g.setLineDash([3,4]);g.beginPath()
 g.moveTo(-span/2+Math.max(9,earth.r+4),0);g.lineTo(span/2-Math.max(9,moon.r+4),0);g.stroke()
 g.setLineDash([]);g.beginPath()
 for(const k of [-1,1]){
  g.moveTo(k*span/2,12*side);g.lineTo(k*span/2,25*side)
  g.moveTo(k*span/2,20*side);g.lineTo(k*(span*.5-Math.min(18,.06*span)),20*side)
 }
 g.stroke()
 g.restore()
 g.save()
 g.textAlign='center';g.font=(C.w<660?11:13)+'px "Orbit Mono",Consolas,monospace'
 g.fillStyle='#f5d59f';g.shadowColor='#000';g.shadowBlur=5
 const tx=x-Math.sin(phi)*side*24,ty=y+Math.cos(phi)*side*24+4
 g.fillText(text,tx,ty)
 g.font=(C.w<660?10:12)+'px "Orbit Mono",Consolas,monospace'
 g.fillStyle='#ded3c2';g.fillText(T('单程光行时')+' '+(km/299792.458).toFixed(3)+' s',tx,ty+18)
 g.restore()
}
