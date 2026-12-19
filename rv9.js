'use strict'
// Radial velocity method: stellar reflex motion produces periodic Doppler shift.
// For eccentric orbits: v(t) = K[cos(ω + ν(t)) + e cos(ω)] where ν is true anomaly.
const RV9=(()=>{
 const pi=Math.PI,TAU=2*pi,G=6.6743e-11,msun=1.98847e30,mearth=5.972e24
 // Solve Kepler equation M = E - e sin(E) for eccentric anomaly E via Newton-Raphson
 function eccAnomaly(M,e,tol=1e-9){
  let lo=M-e,hi=M+e,E=M
  for(let i=0;i<50;i++){
   const f=E-e*Math.sin(E)-M
   if(Math.abs(f)<tol*(1-e))break
   if(f<0)lo=E;else hi=E
   const next=E-f/(1-e*Math.cos(E))
   E=next>lo&&next<hi?next:(lo+hi)/2
  }
  return E
 }
 // True anomaly from mean anomaly
 function trueAnomaly(M,e){
  if(e<1e-6)return M
  const E=eccAnomaly(M,e)
  return 2*Math.atan2(Math.sqrt(1+e)*Math.sin(E/2),Math.sqrt(1-e)*Math.cos(E/2))
 }
 // Radial velocity at phase t (in units of period)
 function velocity(t,K,e,omega){
  const M=TAU*t,nu=trueAnomaly(M,e)
  return K*(Math.cos(omega+nu)+e*Math.cos(omega))
 }
 // Generate RV curve over time range
 function curve(K,P,e,omega,periods=2){
  const pts=[]
  for(let i=0;i<=800;i++){
   const t=(i/800-0.5)*periods
   const v=velocity(t,K,e,omega)
   pts.push([t*P,v])
  }
  return pts
 }
 // K in m/s, P in days, Mstar in solar masses. Small-companion approximation.
 function mpSini(K,P,Mstar,e=0){
  if(!(K>=0&&P>0&&Mstar>0&&e>=0&&e<1))return NaN
  return K*Math.sqrt(1-e*e)*Math.cbrt(P*86400*(Mstar*msun)**2/(TAU*G))/mearth
 }
 const shift=v=>6563*v/299792458 // H-alpha, in angstroms
 return {velocity,curve,trueAnomaly,mpSini,shift,eccAnomaly}
})()
if(typeof module!=='undefined')module.exports=RV9

function rv9(){
 const wrapper=page
 let dead=false
 clean.push(()=>dead=true)
 wrapper.innerHTML='<div class="initial">NASA Exoplanet Archive</div>'
 loadScript('exodata9.js').then(()=>{
  if(dead)return
  const {hosts,byName}=systems9()
  let value=''
  try{value=decodeURIComponent(location.hash.split('/')[2]||'')}catch{}
  const row=byName.get(value)||hosts.get(value)?.members[0]||byName.get('51 Peg b')
  const [name,host,alpha,delta,pc,year,method,P0,AU,ecc,incl,rEarth,mEarth,mSun,rSun,temp,observed,duration,K0,provenance,flag,facility]=row

  const hasRV=K0>0&&isFinite(K0)
  const missing=[!hasRV&&'K',!(P0>0)&&'P',!(mSun>0)&&'M★',!(ecc!=null&&ecc>=0&&ecc<1)&&'e'].filter(Boolean)
  const p={
   K:hasRV?K0:50,
   P:P0>0&&isFinite(P0)?P0:4.2,
   e:ecc>0&&ecc<1?ecc:0,
   omega:(ecc>0.05?90:0)*Math.PI/180
  }
  const init={...p},remember=planetState10(name,'rv',p,init)
  let go=false,dirty=true,phase=0,model=[],lastModel=''

  const nice=(v,n=4)=>v==null?'—':Number(v.toPrecision(n))
  const cat=(d,u='')=>d==null?'—':nice(d,5)+u
  const labelMap={'Transit':'凌星法','Radial Velocity':'视向速度法','Microlensing':'引力微透镜法','Imaging':'直接成像'}

  const cv=lab('NASA　 /　 EXOPLANETS','系外行星',`
  <div class="exo9">${planetTabs10('视向速度曲线','凌星光变','scope/exo/'+encodeURIComponent(name),'rvName9')}<input id="rvSearch9" type="search" aria-label="查找行星" placeholder="51 Peg / HD 189733 / Proxima"><div id="rvOptions9"></div>
  <div class="chips9">${['51 Peg b','HD 189733 b','HD 80606 b','Proxima Cen b'].map(t=>`<a class="${name===t?'chosen9':''}" href="#scope/rv/${encodeURIComponent(t)}">${t}</a>`).join('')}</div>
  
  <p class="meta9">${cat(pc*Plot9.pc,' ly')}　·　${year||'—'}　·　${esc(labelMap[method]||method)}<br>${esc(facility)}</p>
  <div class="pair"><button class="primary" id="rvPlay9">播放动画</button><button id="rvReset9">恢复档案值</button></div>
  ${metrics({rvK:'RV半振幅 K',rvMpsini:'Mₚ sin i ≈',rvLambda:'波长偏移 Δλ',rvVel:'当前速度'})}
  <p id="rvStatus9"></p>
  ${range('rvK9','RV半振幅 K',Math.min(.01,p.K),Math.max(500,Math.ceil(p.K*1.1)),'any',p.K,' m/s')}
  ${range('rvP9','轨道周期 P',Math.min(.01,p.P),Math.max(1000,Math.ceil(p.P*1.1)),'any',p.P,' d')}
  ${range('rvE9','偏心率 e',0,.99,'any',p.e)}
  ${range('rvOmega9','近星点幅角 ω',0,360,1,p.omega*180/Math.PI,'°')}
  ${range('rvPhase9','时间偏移 / 周期',-1,1,0.001,0)}
  <div class="pair"><button id="rvExport9">导出模型 CSV</button><a class="btn" href="#atlas/${pc*Plot9.pc<126?'near':'kepler'}/${encodeURIComponent(host)}">三维定位 ↗</a></div>
  <details open><summary>档案参数与视向速度方法</summary>
   <p>P = ${cat(P0,' d')}　·　a = ${cat(AU,' AU')}<br>i = ${cat(incl,'°')}　·　e = ${cat(ecc)}<br>Rₚ = ${cat(rEarth,' R⊕')}　·　Mₚ = ${cat(mEarth,' M⊕')}<br>M★ = ${cat(mSun,' M☉')}　·　R★ = ${cat(rSun,' R☉')}<br>K = ${cat(K0,' m/s')}　·　T★ = ${cat(temp,' K')}</p>
   <p>行星引力使恒星绕共同质心运动。光谱线的周期性红移和蓝移反映了恒星沿视线方向的速度。</p>
   <p>v = K [cos(ω + ν) + e cos ω]</p>
   <p>曲线按单行星模型生成。近星点幅角与时间零点为演示设定。缺测时采用 K = 50 m/s、P = 4.2 d、e = 0 或 M★ = 1 M☉。</p>
   <a href="https://exoplanetarchive.ipac.caltech.edu/overview/${encodeURIComponent(name)}" rel="noopener" target="_blank">NASA Exoplanet Archive ↗</a>
  </details>
  <details><summary>RV振幅与行星质量</summary>
   <p>Mₚ sin i ≈ K √(1 − e²) ∛[P M★² / (2πG)]</p>
   <p>该式假定行星质量远小于恒星质量。测得的是投影质量，需结合轨道倾角才能推算真实质量。</p>
   <p>热木星质量大、周期短，能让恒星的视向速度半振幅达到数百 m/s。地球让太阳产生的半振幅约为 0.09 m/s。</p>
   <p>偏心轨道产生非对称曲线，近星点处速度变化更剧烈。调整偏心率和近星点幅角观察曲线形状变化。</p>
  </details>
  <details><summary>波长偏移与多普勒效应</summary>
   <p>向我们运动时光谱线蓝移，远离时红移。图中放大了移动幅度。</p>
   <p>Δλ/λ ≈ v/c　·　Hα (656.3 nm)<br>100 m/s → 0.00219 Å</p>
  </details>
  <p>${exoData9.length}　行星　·　${hosts.size}　宿主系统</p></div>`)

  put('rvName9',name)
  const search=$('rvSearch9'),options=$('rvOptions9')
  const key=s=>s.toLowerCase().replace(/[-\s]/g,'')
  const index=exoData9.map(u=>[key(u[0]),u])
  search.oninput=()=>{
   let q=key(search.value)
   let hits=q?index.filter(([t])=>t.includes(q)).sort(([a],[b])=>Number(a!==q)-Number(b!==q)||a.indexOf(q)-b.indexOf(q)).slice(0,18):[]
   options.innerHTML=hits.map(([,u])=>`<a href="#scope/rv/${encodeURIComponent(u[0])}"><b>${esc(u[0])}</b>　${nice(u[4]*Plot9.pc)} ly${u[18]>0?' · K='+nice(u[18],3)+' m/s':''}</a>`).join('')||(q?'<p>换一个名称试试。</p>':'')
  }
  search.onkeydown=e=>{if(e.key==='Enter')options.querySelector('a')?.click();if(e.key==='Escape'){search.value='';search.oninput()}}

  function calculate(){
   remember()
   const Mstar=mSun>0&&isFinite(mSun)?mSun:1
   const msini=RV9.mpSini(p.K,p.P,Mstar,p.e)
   put('rvK',nice(p.K,5)+' m/s')
   put('rvMpsini',nice(msini,5)+' M⊕')
   const v=RV9.velocity(phase,p.K,p.e,p.omega)
   put('rvVel',(v>=0?'+':'')+nice(v,5)+' m/s')
   const dlambda=RV9.shift(v)
   put('rvLambda',(dlambda>=0?'+':'')+nice(dlambda,4)+' Å')
   const key=[p.K,p.P,p.e,p.omega].join('/')
   if(key!==lastModel){
    lastModel=key;model=RV9.curve(p.K,p.P,p.e,p.omega)
    const changed=Object.keys(init).some(k=>init[k]!==p[k])
    const kind=changed?'自定义模型':missing.length?'演示参数':'档案参数'
    put('rvStatus9',[T(kind)+(missing.length?' · '+missing.join(', ')+' '+T('缺测'):''),T('模拟曲线'),msini/(Mstar*332954)>.02?T('小质量近似误差较大'):''].filter(Boolean).join('　·　'))
   }
   dirty=true
  }

  function setRun(v){go=v;put('rvPlay9',go?'暂停动画':'播放动画')}
  on(window,'languagechange',()=>{lastModel='';calculate()})

  bind9('rvK9',v=>{p.K=v;calculate()})
  bind9('rvP9',v=>{p.P=v;calculate()})
  bind9('rvE9',v=>{p.e=v;calculate()})
  bind9('rvOmega9',v=>{p.omega=v*Math.PI/180;calculate()})
  bind9('rvPhase9',v=>{setRun(false);phase=v;calculate()})

  click('rvPlay9',()=>{if(!go&&phase>=0.999)phase=-1;setRun(!go)})
  click('rvReset9',()=>{
   Object.assign(p,init);setRun(false);phase=0
   setRange('rvK9',p.K);setRange('rvP9',p.P);setRange('rvE9',p.e)
   setRange('rvOmega9',p.omega*180/Math.PI);setRange('rvPhase9',0)
   calculate()
  })

  click('rvExport9',()=>{
   const data=model
   saveData(name.replace(/[^\w.-]/g,'-')+'-rv.csv','time_days,radial_velocity_m_s\n'+data.map(u=>u.join(',')).join('\n'))
  })

  const jump=x=>{
   setRun(false)
   phase=clamp(2*(x/cv.clientWidth-.135)/.77-1,-1,1)
   setRange('rvPhase9',phase)
   calculate()
  }
  gesture(cv,{start:jump,move:(dx,dy,x)=>jump(x)})
  keys=k=>{
   if(k===' ')$('rvPlay9').click()
   if(k==='ArrowLeft'||k==='ArrowRight'){
    phase=clamp(phase+(k==='ArrowLeft'?-.015:.015),-1,1)
    setRun(false);setRange('rvPhase9',phase);calculate()
   }
  }
  on(window,'resize',()=>dirty=true)
  calculate()

  animate(dt=>{
   if(!go&&!dirty)return
   if(go){
    phase+=dt*0.25
    if(phase>1){phase=-1}
    setRange('rvPhase9',phase)
    calculate()
   }
   dirty=false

   const {g,w,h}=canvas(cv),small=h<460||w<550
   if(!w||!h)return

   sky(g,w,h)
   g.fillStyle='#030c18b5';g.fillRect(0,0,w,h)
   const left=.135*w,right=.905*w,mid=.27*w,sx=.723*w,cy=h*.29
   const bodyRadius=Math.min(w*.17,h*.147),r0=bodyRadius/(1+p.e)
   const t=phase*p.P,v=RV9.velocity(phase,p.K,p.e,p.omega)
   const ink='#e5f3fc',dim='#a5bcd1',aqua='#70dfd0',warm='#ffcd89'
   const accent=v>0?'#ff8b79':'#75beff',fs=small?10:13
   const txt=(s,x,y,color=dim,size=fs,align='center',max=w*.43)=>{
    g.font=size+'px "Segoe UI","Microsoft YaHei",sans-serif'
    g.fillStyle=color;g.textAlign=align;g.fillText(T(String(s)),x,y,max)
   }
   txt(name,w*.052,h*.071,ink,small?15:23,'left')
   txt('P = '+nice(p.P,6)+' d',w*.95,h*.071,warm,fs,'right')
   line(g,w*.5,h*.115,w*.5,h*.46,'#c1dfff23')
   // The reference frame is centred on the barycentre. The dash outlines
   // the reflex orbit, drawn to an illustrative size, with a fixed inclination.
   function pos(phi){
    const nu=RV9.trueAnomaly(2*Math.PI*phi,p.e)
    const r=r0*(1-p.e*p.e)/(1+p.e*Math.cos(nu))
    return [mid+r*Math.cos(nu+p.omega),cy-r*Math.sin(nu+p.omega)*.61]
   }
   g.save();g.setLineDash([4,5]);g.strokeStyle='#96cce2a8'
   g.beginPath()
   for(let j=0;j<=360;j++)g.lineTo(...pos(j/360))
   g.closePath();g.stroke();g.restore()
   const [x,y]=pos(phase)
   line(g,mid-6,cy,mid+6,cy,dim);line(g,mid,cy-6,mid,cy+6,dim)
   const col=temp>6900?'#b8daff':temp>4600?'#ffcd82':'#ff995e'
   const sr=bodyRadius*.23
   glow(g,x,y,4.1*sr,col,.6)
   const grad=g.createRadialGradient(x-.28*sr,y-.24*sr,0,x,y,sr)
   grad.addColorStop(0,'#fffde4');grad.addColorStop(.7,col);grad.addColorStop(1,col+'96')
   point(g,x,y,sr,grad)
   txt('恒星轨道运动',mid,h*.468,dim)
   // Exaggerated absorption-line displacement with a stationary reference.
   const sw=.345*w,sh=h*.083
   const band=g.createLinearGradient(sx-sw/2,0,sx+sw/2,0)
   ;['#3961ca','#49a9d9','#73d6c6','#eedb88','#f19d65','#d15353'].forEach((c,i)=>band.addColorStop(i/5,c))
   g.fillStyle=band;g.fillRect(sx-sw*.5,cy-sh/2,sw,sh)
   const dx=v/p.K*sw*.195
   g.fillStyle='#061220'
   g.fillRect(sx+dx-Math.max(1,w*.0025),cy-sh/2,Math.max(2,w*.005),sh)
   g.save();g.setLineDash([3,3]);line(g,sx,cy-sh*.72,sx,cy+sh*.75,'#ffffffcd',1.3);g.restore()
   txt((v>=0?'+':'')+nice(v,5)+' m/s',sx,h*.193,accent,small?14:22)
   txt('Hα  ·  656.3 nm',sx,h*.402,ink,fs)
   txt('光谱线多普勒位移',sx,h*.468,dim)
   const plotT=h*.60,plotB=h*.88,Kmax=p.K*(1+Math.abs(p.e*Math.cos(p.omega)))*1.12
   const X=tt=>left+(right-left)*(.5+tt/(2*p.P))
   const Y=vv=>plotT+(plotB-plotT)*(.5-vv/(2*Kmax))
   txt(T('径向速度')+' (m/s)',left,plotT-h*.04,aqua,fs,'left',w*.32)
   txt('t = '+nice(t,4)+' d',right,plotT-h*.04,warm,fs,'right')
   for(let j=-2;j<=2;j++){
    const vv=Kmax*j*.5,yy=Y(vv),tt=j*p.P*.5,xx=X(tt)
    line(g,left,yy,right,yy,j?'#98c4de29':'#98c4de6b')
    if(j%2===0)txt(nice(vv,3),left-6,yy+4,dim,fs,'right',left-8)
    line(g,xx,plotT,xx,plotB,'#98c4de21')
    txt(nice(tt,4),xx,plotB+fs+6,dim,fs,'center',w*.16)
   }
   txt(T('时间')+' (d)',(left+right)/2,h*.986,dim,fs)
   g.beginPath()
   for(const [tt,vv] of model)g.lineTo(X(tt),Y(vv))
   g.strokeStyle=aqua;g.lineWidth=2;g.stroke()
   const px=X(t),py=Y(v)
   line(g,px,plotT-4,px,plotB,'#ffd59cb0',1.4)
   glow(g,px,py,14,warm,.6);point(g,px,py,4.6,warm)
  })
 }).catch(e=>{if(!dead){page.textContent='星表读取失败';console.error(e)}})
}
