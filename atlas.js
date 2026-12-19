'use strict'
const chapters={
 orbits:['太阳系航迹与彗星轨道','AU / 年份 / AU','选择星历日期并叠加彗星轨道。打开等比后，天体半径与距离使用同一比例。','solar','太阳系漫游',-.42,.89,.86],
 local:['恒星天球','HYG v4.0','把恒星投影到同一球面，星座只代表方向。搜恒星名、HIP、HYG 或 M 编号，比较视星等与距离。','archive/starclusters','星团',1.52,-.12,1.45],
 nebula:['星云内部','3D / GAS','气体发光，尘埃吸收沿途的光。转动体积，改变消光和亮度，观察重叠的壳层。颜色与结构为程序模拟。','view/ring','南环星云',.23,.3,1.08],
 galaxy:['银河系','≈ 10⁵ ly','沿着旋臂寻找太阳。炽热蓝星寿命短，常在恒星形成区附近。旋臂和银心以粒子示意，转到侧面观察薄盘。','gravity','黑洞成像',.42,.68,1.18],
 group:['本星系群','≈ 10⁷ ly','银河系和仙女座星系是本星系群的两个主要成员。示意图放大了星系，间距与姿态仅用于辨认。','archive/galaxies','星系',.1,.24,1.02],
 cosmos:['宇宙网','≈ 10⁹ ly','引力让密度起伏不断增长。物质沿纤维汇聚成团，其间留下空洞。这里用程序生成结构，深场照片可作观测对照。','view/deep','韦布首张深场',.41,.33,.8]
}
function flightLayer(mode,root){
 const $=id=>root.querySelector('#'+id),all=q=>[...root.querySelectorAll(q)]
 const put=(id,x)=>{if($(id)&&$(id).textContent!==String(x))$(id).textContent=x}
 const click=(id,f)=>$(id).onclick=f,setRange=(id,x)=>{$(id).value=x;if($('num_'+id)&&document.activeElement!==$('num_'+id))$('num_'+id).value=$(id).value}
 const adjust=(id,f)=>$(id).oninput=e=>{setRange(id,e.target.value);f(+e.target.value)}
 const lab=(code,title,body)=>{root.innerHTML='<canvas id="cv"></canvas><aside class="rail"><div class="eyebrow" id="counts"></div>'+(isSky?'<div class="paired10"><span aria-current="page">深空星图</span><a class="link" id="chartHR10" href="#scope/hr">赫罗图与恒星光谱</a></div>':'')+body+'</aside>';return $('cv')}
 const index=Object.keys(chapters).indexOf(mode)
 const [name,unit,intro,href,more,y0,t0,z0]=chapters[mode],isSky=mode==='local',isGas=mode==='nebula'

 const cv=lab(`ASTRAL　 /　 0${index+1}　 /　 06`,name,`
 <p>${intro}</p>
 <div class="pair">${btn('turn','自动旋转')}${btn('marks','隐藏标注')}</div>
 ${isSky?'<details open><summary>深空图层</summary><div class="layers8"><label><input type="checkbox" checked> 星座连线</label><label><input type="checkbox" checked> 亮星标记</label><label><input type="checkbox" checked> 梅西耶天体 · 110</label><a href="#archive">观测影像库 ↗</a></div></details><input type="search" id="starQ" placeholder="Sirius / HIP 32349 / M31"><div id="starHits"></div>':''}
 ${isGas?range('dust','尘埃消光',0,3,.01,1)+range('emission','气体亮度',.2,3,.01,1):''}
 <div id="picked"></div>
 <a class="btn primary contextLink" href="#${href}">${more} ↗</a>
 ${range('az','方位角',-180,180,.1,y0/DEG,'°')}
 ${range('elev','仰角',-180,180,.1,t0/DEG,'°')}
 ${range('magZ','倍率',.35,isSky?70:8,.01,z0,' ×')}
 <p><a class="link" href="#sources">说明和来源 ↗</a></p>`)
 let shape9=0;let previous=NaN;let yaw=y0,tilt=t0,z=z0,density=1,bright=1,spin=false,labels=true,dirty=true,settle=0,secs=0,selected=null,candidates=[],lastW,lastH
 const base=document.createElement('canvas');cv.before(base);base.style.pointerEvents='none'
 let {values,lights}=buildCloud(mode),gpu
 try{gpu=starRenderer(base,values,isGas)}catch(e){console.warn(e.message)}
 const opt8=[true,true,true]
 root.querySelectorAll('.layers8 input').forEach((e,i)=>e.onchange=()=>{opt8[i]=e.checked;dirty=true})
 const layers9=isSky?skyTools9(root,()=>dirty=true):null
 const stars=isSky?starsData():null
 const messier=isSky?celestial.messier.map(([m,d,t,mag,ra,dec])=>({name:m,alias:[d,t].filter(Boolean).join(' · '),mag,ra,dec,pos:direction(ra,dec),m})):null
 const allObjects=[]
 if(mode==='group')for(let [i,[n,...p]] of neighbors.entries())allObjects.push({name:n,pos:p.slice(0,3),href:i===0?'atlas/galaxy':'archive/galaxies'})
 if(mode==='galaxy')for(let [name,pos,href] of [['银心 · Sgr A*',[0,0,0],'gravity/kn'],['太阳系 · 距银心 8.2 kpc',[.47,0,.26],'solar/0'],['旋臂',[-.49,0,-.51],'archive/nebulae']])allObjects.push({name,pos,href})
 if(isGas)allObjects.push({name:'中心星',pos:[0,0,0],href:'view/ring'},{name:'电离气体',pos:[-.52,.34,0],href:'view/orion'},{name:'尘埃',pos:[.52,-.32,-.24],href:'view/horse'})
 if(mode==='cosmos')for(let i of [1,5,14,20])allObjects.push({name:'星系团 '+(i+1),pos:lights[lights.length-26+i][0],href:'archive/cosmology'})
 function chooseObject(a,center=false,initial=false){
  selected=a;dirty=true
  if(isSky&&center){yaw=a.ra*DEG;tilt=a.dec*DEG;z=Math.max(z,1.6);spin=false;put('turn','自动旋转');sync()}
  if(!initial){
   if(a.m==='M31'||a.name==='地球'||a.name==='太阳'&&mode==='galaxy')scoreFor('atlas','local')
   else if(a.name==='银心'||a.m==='M1'||a.name==='土星')scoreFor('gravity')
   else if(a.name==='中心星'||a.name==='太阳'||a.m==='M16')scoreFor('atlas','nebula')
   else if(a.i!=null)scoreFor('solar',a.i)
  }
  const desc=isSky?`<small>${esc(a.alias||a.con||'')}　${a.hip?'HIP '+a.hip:''}</small>
  <p>RA ${((a.ra+360)%360).toFixed(3)}°　Dec ${a.dec.toFixed(3)}°<br>m = ${a.mag??'—'}　${a.d>0?(a.d*3.26156).toFixed(2)+' 光年':a.m?'':'距离未知'}</p>`:''
  let goto=a.href||({M1:'view/crab',M16:'view/pillars',M42:'view/orion'})[a.m]
  $('picked').innerHTML=`<div class="eyebrow">${unit}</div><b>${esc(a.name)}</b>${desc}${layers9?layers9.photo(a):''}${goto?`<a class="link" href="#${goto}">进入 ↗</a>`:''}`
  if(isSky)$('chartHR10').href='#scope/hr'+(a.hip?'/'+a.hip:'')
 }
 if(isSky){
  chooseObject(stars.bright[0],true,true)
  function searchStars(){
   const v=$('starQ').value.toLowerCase().trim()
   const hits=v?[...messier.filter(m=>(m.name+' '+m.alias).toLowerCase().includes(v)),...layers9.lookup(v),...stars.find(v)].slice(0,20):[]
   $('starHits').innerHTML=hits.map(a=>`<button>${esc(a.name+' '+(a.alias||a.con||''))}</button>`).join('')||(v?'<p>换一个名称试试。</p>':'')
   all('#starHits button').forEach((b,i)=>b.onclick=()=>{chooseObject(hits[i],true);$('starHits').replaceChildren()})
  }
  $('starQ').oninput=searchStars;if($('starQ').value)searchStars();$('starQ').onkeydown=e=>{if(e.key==='Enter')$('starHits').firstElementChild?.click()}
 }else chooseObject(allObjects[0],false,true)
 const count=(values.length/7-(isSky?1:0)).toLocaleString('en-US')
 put('counts',count+(isSky?' HYG　 ·　 110 M':' 粒子')+(gpu?'':'　 ·　 CPU'))
 function sync(){
  yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw));tilt=Math.atan2(Math.sin(tilt),Math.cos(tilt));z=clamp(z,.35,isSky?70:8)
  setRange('az',yaw/DEG);setRange('elev',tilt/DEG);setRange('magZ',z)
  dirty=true
 }
 function moving(){dirty=true;settle=performance.now()+145}
 adjust('az',v=>{yaw=v*DEG;moving()});adjust('elev',v=>{tilt=v*DEG;moving()});adjust('magZ',v=>{z=v;moving()})
 if(isGas){
 const names9=['行星状气体壳','双极外流','电离气柱','超新星激波','环状气体','辐射侵蚀前沿']
 const targets9=['ring','ring','pillars','crab','ring','cliffs']
 $('wrap_dust').insertAdjacentHTML('beforebegin',select('shape9',Object.fromEntries(names9.entries()),0)+'<p id="cloud9"></p>')
 function setShape(){
   shape9=+$('shape9').value
   put('cloud9',gpu?'体渲染 · '+names9[shape9]+'。用程序生成密度场，照片用于对照形态。':'当前为粒子示意，体渲染需 WebGL 2。')
   const link=root.querySelector('.contextLink')
   link.href='#view/'+targets9[shape9];link.textContent='相关观测影像 ↗'
   dirty=true
 }
 $('shape9').onchange=setShape;setShape()
 adjust('dust' ,v=>{density=v;moving()});adjust('emission',v=>{bright=v;moving()})}
 function zoom(f){z*=f;sync();moving()}
 
 
 click('marks',()=>{labels=!labels;put('marks',labels?'隐藏标注':'显示标注');dirty=true})
 click('turn',()=>{spin=!spin;put('turn',spin?'暂停自转':'自动旋转');moving()})
 function tapPoint(x,y){
  const a=candidates.map(([a,u,v])=>[Math.hypot(x-u,y-v),a]).sort((a,b)=>a[0]-b[0])[0]
  if(a&&a[0]<22){chooseObject(a[1],isSky);return}
  if(!isSky)return
  const rot=skyBasis(yaw,tilt),r=Math.min(lastW,lastH)*.43*z,X=(x-lastW/2)/r,Y=(lastH/2-y)/r
  let q=-1,ss=(16/r)**2
  for(let i=7;i<values.length;i+=7){
   let a=values[i],b=values[i+1],c=values[i+2]
   if(a*rot[6]+b*rot[7]+c*rot[8]<0)continue
   const d=(a*rot[0]+b*rot[1]+c*rot[2]-X)**2+(a*rot[3]+b*rot[4]+c*rot[5]-Y)**2
   if(d<ss){q=i/7;ss=d}
  }
  if(q>=0)chooseObject(stars.record(q))
 }
 function draw(active){
  const {g,w,h}=canvas(cv),r=Math.min(w,h)*.43,rot=skyBasis(yaw,tilt)
  lastW=w;lastH=h;candidates=[]
  function project([x,y,v],k=z){return [w*.5+r*k*(rot[0]*x+rot[1]*y+rot[2]*v),h*.5-r*k*(rot[3]*x+rot[4]*y+rot[5]*v),rot[6]*x+rot[7]*y+rot[8]*v]}
  if(gpu)gpu(rot,w,h,r,z,isSky,active,density,bright,shape9)
  else{
   g.fillStyle='#020511';g.fillRect(0,0,w,h)
   if(isGas){
    for(let i=0;i<280;i++){let a=i*2.4,d=.59+.16*Math.sin(i*77.2),q=i/140-1,
     pos=[[Math.cos(a)*d,Math.sin(a)*d,.3*Math.sin(i)],[Math.cos(a)*(.1+.4*Math.abs(q)),q*.82,Math.sin(a)*(.1+.4*Math.abs(q))],[(i%3-1)*.43+.05*Math.sin(i),q*.7,.1*Math.cos(a)],[.83*d*Math.cos(a),d*Math.sin(a),.43*Math.sin(i)],[.56*Math.cos(a),.56*Math.sin(a),.17*Math.sin(i)],[q,.28*Math.sin(q*3)+.17*Math.cos(a),Math.cos(i)*.6]][shape9],
     [x,y]=project(pos);glow(g,x,y,r*z*.28,d>.6?'#ed652c':'#3af6ed',bright*.047)}
   }
   const skip=7*Math.max(1,Math.ceil(values.length/7/(active?36000:125000)))
   for(let i=0;i<values.length;i+=skip){
    let [x,y,b]=project(values.subarray(i,i+3),values[i+6]<0?1:z)
    if(x<0||y<0||x>w||y>h||isSky&&b<0)continue
    let d=clamp(Math.abs(values[i+6])*.6,.72,3)
    g.fillStyle=values[i+3]>values[i+5]?'#ffb989':'#a1c3ff';g.globalAlpha=clamp(2*values[i+4]);g.fillRect(x,y,d,d)
   }
   g.globalAlpha=1
  }
  for(let [p,s] of lights){const [x,y]=project(p,Math.hypot(...p)>1.9?1:z);flare(g,x,y,s,'#bfdaff')}
  const boxes=[]
  function marker(a,pos,c='#bcd9ff',size=2,show=true){
   let [x,y,f]=project(pos)
   if(isSky&&f<0||x<0||x>w||y<0||y>h)return
   const chosen=a===selected,col=chosen?'#ffe4ad':c
   if(a.m||chosen){g.beginPath();g.arc(x,y,chosen?11:4,0,TAU);g.strokeStyle=chosen?col:'#88ded893';g.stroke()}
   if(size)flare(g,x,y,size,c)
   candidates.push([a,x,y])
   if(!labels||!show&&!chosen)return
   let txt=T(a.name.split(' / ')[0]),ww=txt.length*7.6+14,l=x+12
   if(l+ww>w)l=x-ww
   if(!chosen&&boxes.some(([u,v,m])=>Math.abs(v-y)<20&&u<l+ww&&l<u+m))return
   boxes.push([l,y,ww]);g.shadowColor='#000';g.shadowBlur=5;label(g,txt,l,y-6,col,chosen?14:12);g.shadowBlur=0
  }
  if(isSky){
   if(labels&&opt8[0])for(let [,lines] of celestial.lines)for(let list of lines){
    let prev=null
    for(let q of list){let pos=project(direction(...q));if(prev&&prev[2]>0&&pos[2]>0)line(g,prev[0],prev[1],pos[0],pos[1],'#89b9ea43');prev=pos}
   }
   layers9.overlay(g,project,w,h,z,marker,active,labels,yaw,tilt)
   marker(selected,selected.pos,'#fff0ce',selected.m?1:3.7)
   if(opt8[1])for(let a of stars.bright)if(a!==selected)marker(a,a.pos,'#cce5ff',clamp(3.2-a.mag,.55,4),a.mag<1.23)
   if(opt8[2])for(let a of messier)if(a!==selected)marker(a,a.pos,'#99eee2',0,z>2.1||a.mag<5)
  }else{
   if(mode==='galaxy'){glow(g,w/2,h/2,r*.37*z,'#dac6ff',.13)}
   for(let a of allObjects)marker(a,a.pos,a===selected?'#ffd49b':'#b8efff',isGas&&a===allObjects[0]?6:2)
  }
 }
 sync()
 
 return {zoom,tap:tapPoint,render(dt,offset,dx,dy,resize){
  const scale=z
  if(dx||dy){yaw-=dx*.005;tilt+=dy*.005;sync()}
  z*=Math.exp(-offset*1.6)
  if(offset!==previous||resize)dirty=true
  previous=offset
 
  secs+=dt
  if(spin&&secs>.034){
   if(spin){yaw+=secs*.094;sync()}
   dirty=true;secs=0
  }
  const act=spin||Math.abs(offset)>.01||performance.now()<settle
  if(!act&&settle){dirty=true;settle=0}
  if(dirty){draw(act);dirty=false}
  if(mode==='galaxy'){
   const rot=skyBasis(yaw,tilt),k=Math.min(cv.clientWidth,cv.clientHeight)*.43*z*clamp(-offset,0,1)
   const X=-k*(rot[0]*.47+rot[2]*.26),Y=k*(rot[3]*.47+rot[5]*.26)
   base.style.transform=cv.style.transform='translate('+X+'px,'+Y+'px)'
  }
  z=scale
 }}
}

