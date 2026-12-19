'use strict'
// Uniform-disk intersection is analytic. For linear limb darkening we integrate
// the area enclosed by each isophote, avoiding a singularity at the limb.
const Transit9=(()=>{
 const pi=Math.PI,au=149597870.7,solar=695700,earth=6378.1
 const boundedCos=x=>Math.acos(Math.max(-1,Math.min(1,x)))
 function overlap(R,p,z){
   if(R<=0||p<=0||z>=R+p)return 0
   if(z<=Math.abs(R-p))return pi*Math.min(R,p)**2
   let q=(R+p+z)*(R+p-z)*(p+z-R)*(z+R-p)
   return R*R*boundedCos((z*z+R*R-p*p)/(2*z*R))+p*p*boundedCos((z*z+p*p-R*R)/(2*z*p))-.5*Math.sqrt(Math.max(0,q))
 }
 // Reference brightness I(mu) = 1 - u + u*mu, mu=sqrt(1-r^2).
 function depth(z,k,u=0,N=48){
   if(z>=1+k)return 0
   if(k>=1+z)return 1
   const base=overlap(1,k,z)
   if(!u)return base/pi
   // The integral over mu is constant up to t0 and zero beyond t1.
   let t0=Math.sqrt(Math.max(0,1-(z+k)**2)),t1=Math.sqrt(Math.max(0,1-(z-k)**2))
   let I=t0*pi*k*k,s=0,d=(t1-t0)/N
   if(k>z&&z+k>1)t0=0
   for(let j=0;j<=N;j++){
    let m=t0+d*j,R=Math.sqrt(Math.max(0,1-m*m))
    s+=(j===0||j===N?1:j%2?4:2)*overlap(R,k,z)
   }
   I+=s*d/3
   if(k>z)I+=pi*(2/3-t1+t1*t1*t1/3)
   return Math.max(0,Math.min(1,((1-u)*base+u*I)/(pi*(1-u/3))))
 }
 function circle({A,k,b,P,u=0}){
   let sinI=Math.sqrt(Math.max(0,1-(b/A)**2)),inc=Math.acos(b/A)*180/pi
   const duration=b>=1+k?0:P*24/pi*Math.asin(Math.min(1,Math.sqrt((1+k)**2-b*b)/(A*sinI)))
   const span=Math.min(5.99*P,Math.max(.79*duration,24*P/(2*pi)*Math.asin(Math.min(1,(1.58+k)/A))))
   const peak=depth(b,k,u)
   function at(hours){
     const phase=2*pi*hours/(24*P),x=A*Math.sin(phase),y=b*Math.cos(phase)
     const distance=Math.hypot(x,y),F=Math.cos(phase)>0?1-depth(distance,k,u):1
     return {x,y,distance,F}
   }
   return {duration,span,inc,at,peak}
 }
 function initial(row){
   const absent=[]
   let get=(v,f,name)=>{
     if(v>0&&isFinite(v))return v
     absent.push(name);return f
   }
   const P=get(row[7],10,'P'),R=get(row[14],1,'R★'),r=get(row[11],1,'Rₚ'),a=get(row[8],Math.cbrt((P/365.256)**2*(row[13]||1)),'a')
   let A=a*au/(R*solar),k=r*earth/(R*solar)
   if(!isFinite(k)||k>2){absent.push('Rₚ/R★');k=.1}
   if(!isFinite(A)||A<=1+k){absent.push('a/R★');A=10}
   let b=row[10]==null?0:Math.abs(A*Math.cos(row[10]*pi/180))
   if(row[10]==null)absent.push('i')
   return {P,A,k,b,u:.48,absent}
 }
 return {overlap,depth,circle,initial}
})()
if(typeof module!=='undefined')module.exports=Transit9
function exoplanet9(){
 const wrapper=page
 let dead=false
 clean.push(()=>dead=true)
 wrapper.innerHTML='<div class="initial">NASA Exoplanet Archive</div>'
 loadScript('exodata9.js').then(()=>{
  if(dead)return
  const {hosts,byName}=systems9()
  let value=''
  try{value=decodeURIComponent(location.hash.split('/')[2]||'')}catch{}
  const row=byName.get(value)||hosts.get(value)?.members[0]||byName.get('TRAPPIST-1 e')
  const [name,host,alpha,delta,pc,year,method,P0,AU,ecc,incl,rEarth,mEarth,mSun,rSun,temp,observed,duration,K,provenance,flag,facility]=row
  const p=Transit9.initial(row),init={...p},absent=p.absent
  const remember=planetState10(name,'exo',p,init)
  let heat=clamp(((temp||4800)-2400)/5800),phase=0,go=false,dirty=true,model=null,curve=[],grain=null,lastU=-1
  const nice=(v,n=4)=>v==null?'—':Number(v.toPrecision(n))
  const labelMap={'Transit':'凌星法','Radial Velocity':'视向速度法','Microlensing':'引力微透镜法','Imaging':'直接成像'}
  const parent=pc*Plot9.pc<126?'near':'kepler'
  const cat=(d,u='')=>d==null?'—':nice(d,5)+u
  const cv=lab('NASA　 /　 EXOPLANETS','系外行星',`
  <div class="exo9">${planetTabs10('凌星光变','视向速度曲线','scope/rv/'+encodeURIComponent(name),'exoName9')}<input id="exoSearch9" type="search" aria-label="查找行星" placeholder="TRAPPIST-1 / Kepler-22 / Proxima"><div id="exoOptions9"></div>
  <div class="chips9">${['TRAPPIST-1 e','HD 209458 b','Kepler-22 b','Proxima Cen b'].map(t=>`<a class="${name===t?'chosen9':''}" href="#scope/exo/${encodeURIComponent(t)}">${t}</a>`).join('')}</div>
  
  <p class="meta9">${cat(pc*Plot9.pc,' ly')}　·　${year||'—'}　·　${esc(labelMap[method]||method)}<br>${esc(facility)}</p>
  <div class="pair"><button class="primary" id="exoPlay9">播放凌星</button><button id="exoReset9">恢复档案值</button></div>
  ${metrics({drop9:'模型凌星深度',duration9:'模型持续时间',dropObs9:'档案凌星深度',spanObs9:'档案持续时间'})}
  <p id="exoStatus9"></p>
  ${range('exoP10','轨道周期 P',Math.min(.01,p.P),Math.max(1000,Math.ceil(p.P*1.1)),'any',p.P,' d')}
  ${range('exoChord9','冲击参数 b',0,Math.min(p.A,Math.max(1.55,p.b*1.02)),.0001,+p.b.toFixed(5))}
  ${range('exoK9','半径比 Rₚ/R★',.00001,Math.min(p.A-1-.000001,Math.max(.35,p.k*1.15)),.00001,+p.k.toFixed(5))}
  ${range('exoU9','临边昏暗 u',0,1,.01,p.u)}
  ${range('exoTime9','时间偏移 / 半窗',-1,1,.0001,0)}
  <div class="pair"><button id="exoExport9">导出光变曲线</button><a class="btn" href="#atlas/${parent}/${encodeURIComponent(host)}">三维定位 ↗</a></div>
  <details open><summary>档案参数与适用条件</summary>
   <p>P = ${cat(P0,' d')}　·　a = ${cat(AU,' AU')}<br>i = ${cat(incl,'°')}　·　e = ${cat(ecc)}<br>Rₚ = ${cat(rEarth,' R⊕')}　·　Mₚ = ${cat(mEarth,' M⊕')} (${esc(provenance||'—')})<br>R★ = ${cat(rSun,' R☉')}　·　M★ = ${cat(mSun,' M☉')}<br>T★ = ${cat(temp,' K')}　·　K = ${cat(K,' m/s')}</p>
   <p>采用圆轨道和线性临边昏暗，假设恒星为球形。档案参数来自多篇文献，有些半径按质量关系估计。曲线为计算结果。</p>
   <p id="exoAbsent9"></p>
   <a href="https://exoplanetarchive.ipac.caltech.edu/overview/${encodeURIComponent(name)}" rel="noopener" target="_blank">NASA Exoplanet Archive ↗</a>
  </details>
  <details><summary>为何掠过边缘时变暗得更少？</summary><p>在均匀恒星盘上，行星完全进入盘面时遮住的光约为 (Rₚ/R★)²。临边昏暗使恒星边缘比中心暗。试着固定半径比，改变 b，看深度和持续时间如何一起改变。</p>
   <p>b = (a/R★) |cos i|<br>I(μ) / I(1) = 1 − u(1−μ)<br>μ = √(1 − r²/R★²)</p>
   <p>b ≥ 1 + Rₚ/R★ 时不会出现凌星。图中时间范围随轨道自动调整。拖动下方曲线可以逐点查看。</p></details>
  <p>${exoData9.length}　行星　·　${hosts.size}　宿主系统</p></div>`)
  put('exoName9',name)
  const search=$('exoSearch9'),options=$('exoOptions9')
  const key=s=>s.toLowerCase().replace(/[-\s]/g,'')
  const index=exoData9.map(u=>[key(u[0]),u])
  search.oninput=()=>{
   let q=key(search.value)
   let hits=q?index.filter(([t])=>t.includes(q)).sort(([a],[b])=>Number(a!==q)-Number(b!==q)||a.indexOf(q)-b.indexOf(q)).slice(0,18):[]
   options.innerHTML=hits.map(([,u])=>`<a href="#scope/exo/${encodeURIComponent(u[0])}"><b>${esc(u[0])}</b>　${nice(u[4]*Plot9.pc)} ly</a>`).join('')||(q?'<p>换一个名称试试。</p>':'')
  }
  search.onkeydown=e=>{if(e.key==='Enter')options.querySelector('a')?.click();if(e.key==='Escape'){search.value='';search.oninput()}}
  put('dropObs9',observed!=null?nice(observed,5)+'%':'—')
  put('spanObs9',cat(duration,' h'))
  put('exoAbsent9',absent.length?'采用演示值的参数　'+absent.join('、')+'。倾角缺测时设为 90°，不能据此认定存在凌星。':'')
  function calculate(){
    remember()
    model=Transit9.circle(p)
    const {span,peak,duration}=model
    curve=Array.from({length:401},(_,j)=>{
      const h=(j/200-1)*span,{F,distance}=model.at(h)
      return [h,F,distance]
    })
    put('drop9',nice(100*peak,5)+'%');put('duration9',nice(duration,5)+' h')
    put('exoStatus9',(p.P!==init.P?'自定义周期 · 固定轨道几何。':'')+(flag?'档案记录了凌星。':'档案未标注凌星，当前为几何实验。')+
    (p.b>=1+p.k?'当前几何条件下没有凌星。':'')+(absent.length?'部分参数采用演示值。':'')+
    ' i = '+nice(model.inc,6)+'°')
    dirty=true
  }
  function setRun(v){go=v;put('exoPlay9',go?'暂停':'播放凌星')}
  bind9('exoP10',v=>{p.P=v;calculate()})
  bind9('exoChord9',v=>{p.b=Math.min(p.A,v);calculate()})
  bind9('exoK9',v=>{p.k=Math.min(p.A-1-1e-8,v);calculate()})
  bind9('exoU9',v=>{p.u=v;calculate()})
  bind9('exoTime9',v=>{setRun(false);phase=v;dirty=true})
  click('exoPlay9',()=>{if(!go&&phase>=.999)phase=-1;setRun(!go)})
  click('exoReset9',()=>{
   Object.assign(p,init);setRun(false);phase=0
   for(let [id,v] of [['exoP10',p.P],['exoChord9',p.b],['exoK9',p.k],['exoU9',p.u],['exoTime9',0]])setRange(id,v)
   calculate()
  })
  click('exoExport9',()=>saveData(name.replace(/[^\w.-]/g,'-')+'-transit.csv','time_from_conjunction_h,relative_flux,projected_distance_in_stellar_radii\n'+curve.map(u=>u.join(',')).join('\n')))
  function disk(){
    const N=650,c=document.createElement('canvas');c.width=c.height=N
    const g=c.getContext('2d'),image=g.createImageData(N,N),rng=random(47)
    let C=[255-26*heat,133+120*heat,67+188*heat]
    for(let i=0;i<N;i++)for(let j=0;j<N;j++){
      let x=2*i/N-1,y=2*j/N-1,d2=x*x+y*y
      if(d2>1)continue
      let mu=Math.sqrt(1-d2),I=1-p.u*(1-mu)
      let grain=(rng()+rng()+rng()-1.5)*.069+.011*Math.sin(48*x+Math.sin(y*51)*2)+.018*Math.cos(86*y+Math.sin(11*x))
      let k=4*(i+j*N)
      for(let l=0;l<3;l++)image.data[k+l]=C[l]*Math.pow(I,.66+l*.32)*(1.04+grain)
      image.data[k+3]=Math.min(255,(1-d2)*N*125)
    }
    g.putImageData(image,0,0)
    lastU=p.u;grain=c
  }
  const jump=x=>{setRun(false);phase=clamp(2*(x/cv.clientWidth-.135)/.77-1,-1,1);setRange('exoTime9',phase);dirty=true}
  gesture(cv,{start:jump,move:(dx,dy,x)=>jump(x)})
  keys=k=>{if(k===' ')$('exoPlay9').click();if(k==='ArrowLeft'||k==='ArrowRight'){phase=clamp(phase+(k==='ArrowLeft'?-.015:.015),-1,1);setRun(false);setRange('exoTime9',phase);dirty=true}}
  on(window,'resize',()=>dirty=true)
  calculate()
  animate(dt=>{
   if(!go&&!dirty)return
   dirty=false
   if(go){phase+=dt*.207;if(phase>1)phase=-1;setRange('exoTime9',phase)}
   const {g,w,h}=canvas(cv),small=h<460||w<550
   if(!w||!h)return
   let x=w*.52,y=h*.332,r=Math.min(w*.225,h*.218)
   sky(g,w,h);g.fillStyle='#0006168a';g.fillRect(0,0,w,h)
   if(!grain||p.u!==lastU)disk()
   let hours=phase*model.span,obj=model.at(hours)
   const gold=heat>.7?'#b7d7ff':heat>.32?'#ffc268':'#ff813b'
   glow(g,x,y,r*2.43,gold,.28);glow(g,x,y,r*1.33,gold,.85)
   g.drawImage(grain,x-r,y-r,r*2,r*2)
   g.save();g.setLineDash([4,6]);g.beginPath()
   for(let k=0;k<=128;k++){
    let u=model.at(model.span*(k/64-1))
    g.lineTo(x+r*u.x,y-r*u.y)
   }
   g.strokeStyle='#eaf5ff66';g.stroke();g.restore()
   const px=x+obj.x*r,py=y-obj.y*r
   point(g,px,py,r*p.k,'#020812')
   if(p.k*r<4){
     g.beginPath();g.arc(px,py,7,0,TAU);g.strokeStyle='#5dffd5c0';g.lineWidth=1;g.stroke()
   }
   label(g,name,19,small?21:37,'#f1e3c7',small?14:21)
   label(g,'F / F₀   '+obj.F.toFixed(7),w-19,small?21:37,'#87ecd8',small?11:15,'right')
   const u=w*.135,v=w*.905,top=h*.67,bottom=h*.87
   let peak=Math.max(model.peak*1.13,1e-7)
   const X=t=>u+(v-u)*(.5+t/(2*model.span)),Y=f=>top+(1-f)/peak*(bottom-top)
   for(let j=0;j<=4;j++){
      let a=top+(bottom-top)*j/4
      line(g,u,a,v,a,'#94bfff2c')
      if(!(j%2))label(g,j?('−'+nice(peak*j*1e6/4,3)):'0',u-7,a+4,'#a8bace',small?9:12,'right')
      let q=(j-2)*model.span/2
      line(g,X(q),top,X(q),bottom,'#94bfff1a')
      label(g,(q>0?'+':'')+nice(q,3)+' h',X(q),bottom+(small?16:23),'#a8bace',small?9:12,'center')
   }
   label(g,'ΔF / F₀   (ppm)',u,top-(small?8:15),'#99c1dc',small?10:13)
   label(g,(hours>=0?'+':'')+hours.toFixed(3)+' h',v,top-(small?8:15),'#f0cf97',small?11:15,'right')
   g.beginPath();for(let a of curve)g.lineTo(X(a[0]),Y(a[1]))
   g.strokeStyle='#72d8e9';g.lineWidth=2;g.stroke();g.lineTo(v,bottom);g.lineTo(u,bottom)
   const grad=g.createLinearGradient(0,top,0,bottom)
   grad.addColorStop(0,'#65cadd24');grad.addColorStop(1,'#65cadd00')
   g.fillStyle=grad;g.fill()
   line(g,X(hours),top-4,X(hours),bottom,'#fdca88b0');point(g,X(hours),Y(obj.F),4.4,'#ffd189')
  })
 }).catch(e=>{if(!dead){page.textContent='星表读取失败';console.error(e)}})
}
