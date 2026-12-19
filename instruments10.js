'use strict'
function instrument10(id){
 const D=Dynamics10,[category,title,question,fields,presets,readings,help,formula,next]=experiments10[id]
 const secondary=id[0]==='d',play=secondary?'stop9':'pauseL',reset=secondary?'new9':'resetL',readout=secondary?'out9':'value9'
 const labels=secondary?['a9','b9','c9','d9']:['lesson0','lesson1','lesson2','lesson3']
 const presetsHTML=presets.map(([n],i)=>'<button data-config="'+i+'">'+n+'</button>').join('')
 const stationary=id==='c5',rotatable=['d4','c2','d5','c3'].includes(id)
 const extra=id==='c4'?seg('process10',['等温膨胀','绝热膨胀','等温压缩','绝热压缩']):id==='d4'?seg('sign10',['正电荷','负电荷']):''
 const units={'理论力学':'MECHANICS','统计热力学':'THERMODYNAMICS','狭义相对论':'SPECIAL RELATIVITY','电动力学':'ELECTRODYNAMICS'}
 const defaults=fields.map(a=>a[4]),shared=Scene10.values
 let v=defaults.slice()
 if(category==='狭义相对论'&&Number.isFinite(shared.sr.beta)&&shared.sr.beta>=fields[0][1]&&shared.sr.beta<=fields[0][2])v[0]=shared.sr.beta
 if((id==='c0'||id==='d3')&&shared.pendulum.length)v[0]=shared.pendulum.length
 const cv=lab(units[category]+'　/　'+category,title,`
  <p class="question10">${question}</p>
  <div class="presets10">${presetsHTML}</div>
  ${extra}
  ${fields.map(([name,lo,hi,step,,unit],i)=>range(labels[i],name,lo,hi,step,v[i],unit?' '+unit:'')).join('')}
  <div class="pair controller10">${stationary?'':btn(play,'暂停','primary')}${btn(reset,'重置')}</div>
  ${!stationary?'<div class="row motion10"><span>播放速度</span>'+seg('rate10',['¼×','½×','1×','2×'],2)+'</div>':''}
  ${metrics(Object.fromEntries(readings.map((label,j)=>['read10_'+j,label])))}
  <p id="${readout}" class="measure10"></p>
  <p>${help}</p>${info('方程与条件',formula)}
  <div class="modelLinks10"><a href="#scope/${next}">${experiments10[next]?.[1]||({bosons:'双阱中的玻色子','m=1':'测地线与进动'})[next]} ↗</a>
  ${({c7:'<a href="#scope/rv">视向速度曲线 ↗</a>',d6:'<a href="#gr/earth">地面双钟 ↗</a>',c1:'<a href="#atlas/orbits">太阳系 ↗</a>',c3:'<a href="#gr/light">光线偏折 ↗</a>'})[id]||''}</div>`,
  `<div class="benchTitle10"><div><span>${units[category]}</span><b id="benchStatus10"></b></div><output id="time10"></output></div>
  <div class="benchFoot10"><small>${({c0:'拖动摆球改变释放角',c5:'拖动探测能量',c6:'拖动查看旅行进度'})[id]||(rotatable?'拖动旋转视角':'空格暂停 · 方向键单步')}</small>
   ${stationary?'':ib('run10','暂停','pause')+ib('step10','单步','next')}${ib('home10','复位','reset')}</div>`)
 page.classList.add('instrument10')
 cv.tabIndex=0
 const {sin,cos,sqrt,hypot,PI,abs}=Math,rad=D.deg
 let run=!stationary,t=0,lastPaint=-1,rate=1,charge=1,sim,history=[],dirty=true,yaw=-.48,tilt=.27,held=false,release=true
 let state,drag=null,chartDrag=null,releaseSign=1,holdOrigin
 const setRun=r=>{
  run=r&&!stationary
  if(stationary)return
  put(play,run?'暂停':'继续')
  $('run10').innerHTML=icon(run?'pause':'play')
  $('run10').title=T(run?'暂停':'继续')
  $('run10').setAttribute('aria-label',$('run10').title)
 }
 function resetView(){yaw=-.48;tilt=.27;dirty=true}
 function sync(){
  if(category==='狭义相对论')shared.sr.beta=v[0]
  if(id==='c0'||id==='d3')shared.pendulum.length=v[0]
  for(const b of all('[data-config]'))b.setAttribute('aria-pressed',String(v.every((x,j)=>Math.abs(x-presets[b.dataset.config][j+1])<1e-7)))
 }
 function begin(){
  t=0;lastPaint=-1;dirty=true;history=[];sync()
  if(id==='c0')sim=D.pendulum(v[0],releaseSign*v[1]*rad,v[2])
  if(id==='d5')sim=D.gas(...v)
  if(sim)state=sim.state()
 }
 const setValue=(j,x)=>{
  const k=labels[j];setRange(k,x);v[j]=+$(k).value
 }
 fields.forEach((f,j)=>bind9(labels[j],x=>{
  v[j]=x;releaseSign=1
  if(id==='c5'||id==='c3'||(id==='c7'&&j===1)){dirty=true;sync()}
  else begin()
 }))
 for(const b of all('[data-config]'))b.onclick=()=>{
  presets[b.dataset.config].slice(1).forEach((value,i)=>setValue(i,value));releaseSign=1;begin()
 }
 function restore(){
  defaults.forEach((value,i)=>setValue(i,value));charge=1;releaseSign=1;resetView()
  if(id==='d4')$('sign10').children[0].click()
  if(!stationary)$('rate10').children[2].click()
  begin()
 }
 click(reset,restore)
 click('home10',()=>{resetView();begin()})
 if(!stationary){
  choose('rate10',i=>rate=[.25,.5,1,2][i])
  click(play,()=>setRun(!run));click('run10',()=>setRun(!run))
  click('step10',()=>{setRun(false);advance(1/30)})
 }
 if(id==='d4')choose('sign10',i=>{charge=i?-1:1;begin()})
 if(id==='c4')choose('process10',i=>{t=(i+.02)*3;dirty=true})
 gesture(cv,{
  start:(x,y)=>{
   if(id==='c0'&&drag&&hypot(drag.x-x,drag.y-y)<drag.R){
    held=true;holdOrigin=[drag.X,drag.Y];release=run;setRun(false)
   }
   if(id==='c5'||id==='c6')chartDrag?.(x,y)
  },
  move:(dx,dy,x,y)=>{
   if(held){
    const a=Math.atan2(x-holdOrigin[0],y-holdOrigin[1])
    releaseSign=a<0?-1:1;setValue(1,clamp(Math.round(abs(a)/rad),2,175));begin()
   }else if(rotatable){yaw+=dx*.009;tilt=clamp(tilt+dy*.01,-1.25,1.25);dirty=true}
   else chartDrag?.(x,y)
  },
  end:()=>{if(held){held=false;setRun(release)}}
 })
 keys=k=>{
  if(!stationary&&k===' ')setRun(!run)
  if(!stationary&&k==='ArrowRight')$('step10').click()
  if(k==='r'||k==='R')restore()
 }
 on(window,'resize',()=>{dirty=true})
 on(window,'languagechange',()=>{dirty=true})
 function advance(dt){
  t+=dt
  if(id==='c0'){
   state=sim.step(dt);history.push([state.a,state.v,t]);while(history[0][2]<t-state.T*2)history.shift()
  }
  if(id==='d5')state=sim.step(dt*.095)
  dirty=true
 }
 begin();setRun(run)
 animate(dt=>{
  if(run&&!$('pop').open)advance(rate*dt)
  if(!dirty||run&&lastPaint>=0&&t-lastPaint<.017*rate)return
  dirty=false;lastPaint=t;draw()
 })
 function draw(){
  const {g,w,h}=canvas(cv,1.8)
  if(!w||!h)return
  const mint='#74e8d8',gold='#ffd08a',cold='#81afff',white='#eaf3ff',muted='#a3bdd2',rose='#ff8d8d',grid='#8abdec24'
  const small=w<620||h<430,fs=small?10:13,s=Math.min(w,h)
  const pad=small?14:Math.min(52,w*.05),top=small?52:80,bottom=h-(small?44:62)
  const W=w-2*pad,H=bottom-top
  const x=w/2,y=(bottom+top)/2
  const [a,b,c,d]=v
  const number=(x,n=3)=>Number.isFinite(x)?x.toFixed(n):'—'
  const fmt=(x,n=3)=>Number.isFinite(x)?String(Number(x.toPrecision(n))):'—'
  const lineTo=(A,B,col=grid,n=1)=>line(g,...A,...B,col,n)
  function txt(str,X,Y,col=muted,n=fs,align='center',max=w*.6,mono=false){
   g.save();g.textAlign=align;g.textBaseline='middle'
   g.font=(mono?'500 ':'400 ')+n+'px '+(mono?'"Orbit Mono",Consolas':'"Orbit Sans","Microsoft YaHei"')+',sans-serif'
   g.fillStyle=col;g.fillText(T(String(str)),X,Y,max);g.restore()
  }
  function path(fn,col,n=1.6,N=140,fill=null){
   g.beginPath()
   for(let j=0;j<=N;j++)g.lineTo(...fn(j/N))
   g.strokeStyle=col;g.lineWidth=n
   if(fill){g.fillStyle=fill;g.fill()}
   if(n>0)g.stroke()
  }
  function arc(X,Y,r,col,n=1.3,st=0,end=TAU){
   g.beginPath();g.arc(X,Y,Math.max(0,r),st,end);g.strokeStyle=col;g.lineWidth=n;g.stroke()
  }
  function dash(fn){g.save();g.setLineDash([4,5]);fn();g.restore()}
  function arrow(A,B,col,n=1.6){
   let u=B[0]-A[0],v=B[1]-A[1],l=hypot(u,v)
   if(l<1)return
   u/=l;v/=l
   const size=Math.min(l*.32,small?6:9)
   lineTo(A,B,col,n);g.beginPath();g.moveTo(...B)
   for(let j of [-1,1])g.lineTo(B[0]-size*(u+j*v*.48),B[1]-size*(v-j*u*.48))
   g.fillStyle=col;g.fill()
  }
  function bead(X,Y,r,col){
   const q=g.createRadialGradient(X-.35*r,Y-.38*r,.02*r,X,Y,r)
   q.addColorStop(0,'#ffffff');q.addColorStop(.23,col);q.addColorStop(.56,col+'d9');q.addColorStop(.93,'#0b192d');q.addColorStop(1,col+'ac')
   point(g,X,Y,r,q);arc(X,Y,r,col+'b0',.85)
   if(r>6){point(g,X-.35*r,Y-.39*r,.115*r,'#fffefa');arc(X,Y,r*.9,col+'a9',.85,.25,1.18)}
  }
  function metal(x,y,W,H,col){
   const f=g.createLinearGradient(x,y,x,y+H)
   for(const [u,c] of [[0,'#506c80'],[.18,'#d7eaf0'],[.36,'#96acbc'],[.67,'#334d64'],[1,'#172a43']])f.addColorStop(u,c)
   box(x,y,W,H,f,'#b3d2e1a3',Math.min(4,H*.3))
   if(col)line(g,x+3,y+H-1,x+W-3,y+H-1,col,1.25)
  }
  function box(X,Y,U,V,fill='#11110f94',stroke='#b1ac9b32',rr=10){
   g.beginPath();g.roundRect(X,Y,Math.max(.5,U),Math.max(.5,V),rr);g.fillStyle=fill;g.fill()
   if(stroke){g.strokeStyle=stroke;g.lineWidth=1;g.stroke()}
  }
  function plot(l,r,t0,b0,m,n){
   for(let j=0;j<=m;j++)line(g,l+(r-l)*j/m,t0,l+(r-l)*j/m,b0,grid)
   for(let j=0;j<=n;j++)line(g,l,b0-(b0-t0)*j/n,r,b0-(b0-t0)*j/n,grid)
   line(g,l,b0,r,b0,'#7fa6c076')
  }
  function radiant(X,Y,r,col){
   glow(g,X,Y,r*3.2,col,.35);point(g,X,Y,r,col);point(g,X,Y,r*.45,white)
  }
  function result(status,list,read,time='t = '+number(t,2)+' s'){
   put('benchStatus10',status);put('time10',time)
   list.forEach((r,j)=>put('read10_'+j,r));put(readout,read)
   cv.dataset.clock=t.toFixed(5);cv.dataset.model=id
  }
  function project(X,Y,k){
   const sy=sin(yaw),cy=cos(yaw),sp=sin(tilt),cp=cos(tilt)
   return (x,y,z)=>[X+k*(x*cy+z*sy),Y-k*(y*cp+(x*sy-z*cy)*sp)]
  }
  const bg=g.createRadialGradient(w*.44,h*.4,0,x,y,Math.max(w,h)*.82)
  bg.addColorStop(0,'#282a2c');bg.addColorStop(.52,'#141617');bg.addColorStop(1,'#0c0d0e')
  g.fillStyle=bg;g.fillRect(0,0,w,h)
  if(id==='c1'||id==='c6'||id==='c7'){
   g.save();g.globalAlpha=.5;sky(g,w,h);g.restore()
  }else{
   const inc=small?20:30
   for(let j=0;j<w;j+=inc)for(let k=0;k<h;k+=inc)point(g,j,k,.77,'#8dc6eb28')
  }
  g.lineJoin='round';g.lineCap='round'
  // Linked scene and plot, stacked on a phone. Keep a safe label margin.
  const stacked=w<560&&H>.66*w
  const midX=stacked?x:w*.265,midY=stacked?top+H*.212:y
  const R=Math.max(16,stacked?Math.min(.33*w,.192*H):Math.min(.196*w,.39*H))
  const L=stacked?pad+14:w*.526,U=w-pad-12,V=stacked?top+H*.577:top+H*.18,B=bottom-(stacked?18:H*.15)
  const GX=(L+U)*.5,GY=(V+B)*.5
  const wide=Math.max(8,U-L),high=Math.max(8,B-V)
  const marker=(u,v,col)=>radiant(u,v,small?3.5:5,col)
  const header=(name,sub)=>{txt(name,L,V-(small?14:29),white,fs,'left',wide*.64);txt(sub,U,V-(small?14:29),mint,fs,'right',wide*.44,true)}
  const axis=(left,center,right)=>{const Y=B+(small?13:21);txt(left,L,Y,muted,fs,'left',wide*.31);txt(center,GX,Y,muted,fs,'center',wide*.38);txt(right,U,Y,muted,fs,'right',wide*.31)}
  if(id==='c0'){
   const q=state,A=b*rad,vmax=2*sqrt(D.g0/a)*sin(A/2)
   const X=midX,maxX=(stacked?X-pad:Math.min(X-pad,L-X-10))-R*.12
   const R0=Math.max(9,Math.min(R*(1.68-.80*sin(A*.5)**1.5),maxX/sin(Math.min(A,PI/2))))
   const Y=midY-R0*(1+Math.min(0,cos(A)))*.52
   const pos=u=>[X+R0*sin(u),Y+R0*cos(u)]
   const [px,py]=pos(q.a)
   drag={x:px,y:py,R:Math.max(R*.152,24),X,Y}
   cv.style.cursor=held?'grabbing':'grab'
   glow(g,X,Y+R*.68,R*1.23,'#297b91',.22)
   dash(()=>{line(g,X,Y,X,Y+R0+8,grid);path(f=>pos((f*2-1)*A),mint+'6f')})
   metal(X-R*.32,Y-7,R*.64,10)
   for(let j=0;j<7;j++)line(g,X-R*.26+j*.08*R,Y-6,X-R*.23+j*.08*R,Y+1,'#7896ae')
   const dir=q.a>=0?1:-1
   path(f=>[X+R0*.3*sin(q.a*f),Y+R0*.3*cos(q.a*f)],gold,1.3,36)
   line(g,X,Y,px,py,'#294351',5);line(g,X,Y,px,py,'#d1e4f2',1.8)
   bead(X,Y,small?4:6,'#a4cfea')
   glow(g,px,py,R*.35,gold,.3);bead(px,py,Math.max(7,R*.098),gold)
   const dV=R*.36*q.v/vmax
   arrow([px,py],[px+cos(q.a)*dV,py-sin(q.a)*dV],mint,2)
   txt(number(q.a/rad,1)+'°',X-dir*R*.38,Y+R*.23,gold,fs)
   header('相空间','ω / rad s⁻¹')
   plot(L,U,V,B,8,6)
   line(g,L,GY,U,GY,'#8eacc88a');line(g,GX,V,GX,B,'#8eacc88a')
   const map=(th,o)=>[GX+.466*wide*th/A,GY-.445*high*o/vmax]
   for(let i of [-1,1]){
    path(f=>{let u=(f*2-1)*A;return map(u,i*sqrt(Math.max(0,2*D.g0/a*(cos(u)-cos(A)))))},'#83a7ca75',1.3)
   }
   if(history.length>1)path(f=>map(...history[Math.round((history.length-1)*f)]),mint,2,Math.min(500,history.length))
   marker(...map(q.a,q.v),gold);axis('−'+b+'°','θ','+'+b+'°')
   if(!stacked){
    const Yb=bottom-H*.035
    txt('动能',pad,Yb,mint,fs,'left')
    const start=pad+fs*3,span=W-6*fs
    box(start,Yb-4,span,8,'#748eab39',null,4)
    if(q.K>0)box(start,Yb-4,span*q.K/q.E0,8,mint,null,4)
    if(q.U>0)box(start+span*q.K/q.E0,Yb-4,span*q.U/q.E0,8,gold,null,4)
    txt('势能',w-pad,Yb,gold,fs,'right')
   }
   result(c?'阻尼振动':'自由振动',[number(q.a/rad,2)+'°',number(q.v)+' rad/s',number(q.E)+' J/kg',number(q.T)+' s'],'T₀ = '+number(q.T0,4)+' s　·　T = '+number(q.T,4)+' s')
  }
  if(id==='d3'){
   const q=D.pair(c*rad,b,a,t),Y=midY-R*.77,ends=[]
   metal(midX-R*.95,Y-7,R*1.9,10)
   for(let j=0;j<2;j++){
    const X=midX+(j-.5)*R*1.05,th=j?q.b:q.a,length=1.48*R
    const px=X+length*sin(th),py=Y+length*cos(th),col=j?gold:mint
    dash(()=>line(g,X,Y,X,Y+length+8,'#b7d7e047'))
    line(g,X,Y,px,py,'#c7dfef',2);bead(X,Y,4,'#accbe3')
    ends.push([X+(px-X)*.69,Y+(py-Y)*.69])
    glow(g,px,py,.37*R,col,.38);bead(px,py,Math.max(6,.102*R),col)
    txt(j?'B':'A',X,Y-17,col,fs)
   }
   if(b>0){
    const [[sx,sy],[ex,ey]]=ends
    const spring=f=>[sx+(ex-sx)*f+R*.012*cos(20*PI*f),sy+(ey-sy)*f+sin(20*PI*f)*R*.044*sin(PI*f)**.25]
    path(spring,'#4c687f',4,280)
    path(f=>{let [x,y]=spring(f);return [x,y-1]},'#e9f4f8',1.25,280)
    for(const pos of ends)bead(...pos,3.8,cold)
   }
   header('摆角与拍频','θ / °');plot(L,U,V,B,6,6)
   line(g,L,GY,U,GY,'#8cadbd66')
   const span=b>0?Math.min(30,Math.max(7,q.beat*1.1)):9,lo=Math.max(0,t-span*.88)
   for(let j=0;j<2;j++){
    const col=j?gold:mint
    path(f=>[L+f*wide,GY-high*.43*D.pair(c*rad,b,a,lo+f*span)[j?'b':'a']/(c*rad)],col,1.65,320)
    marker(L+wide*(t-lo)/span,GY-high*.43*(j?q.b:q.a)/(c*rad),col)
   }
   axis(number(lo,1),'t / s',number(lo+span,1))
   if(!stacked){
    const y=bottom-H*.035,len=W*.75
    let x0=x-len/2
    for(const [energy,col] of [[q.E1,mint],[q.Ec,muted],[q.E2,gold]]){
     const u=len*energy/q.E
     if(u>.3)box(x0,y-3,u,6,col,null,2)
     x0+=u
    }
    txt('E₁',x-len/2-20,y,mint);txt('E₂',x+len/2+20,y,gold)
   }
   result('简正模式叠加',[number(q.s)+' rad/s',number(q.d)+' rad/s',b?number(q.beat,2)+' s':'—',number(q.E,4)+' J/kg'],'E₁ = '+number(q.E1)+'　·　E₂ = '+number(q.E2)+'　·　Eκ = '+number(q.Ec))
  }
  if(id==='c1'){
   const year=t/7,M=TAU*year*sqrt(c/b**3),q=D.orbit(a,b,c,M),radius=Math.min(W*.414,H*.397)
   const X=x+radius*a,Y=y-H*.017,k=radius/b,pos=v=>[X+v.x*k,Y-v.y*k]
   const at=u=>pos(D.orbit(a,b,c,u))
   const sun=[X,Y],planet=pos(q),f=TAU/12
   for(const [delta,col] of [[0,gold],[PI,mint]]){
    const p=z=>at(M+delta-f+z*f)
    path(p,col,2,120)
    g.lineTo(...sun);g.closePath();g.fillStyle=col+'26';g.fill()
    lineTo(sun,p(0),col+'a2');lineTo(sun,p(1),col+'ad')
    marker(...p(1),col)
   }
   dash(()=>line(g,x-radius,Y,x+radius,Y,'#9bbed153'))
   path(u=>[x+radius*cos(u*TAU),Y-radius*sqrt(1-a*a)*sin(u*TAU)],'#d9f2ff88',1.45,340)
   const sunsize=Math.min(Math.max(4,radius*.057),Math.max(3,radius*(1-a)*.53))
   glow(g,X,Y,radius*.57,'#ff9944',.55);flare(g,X,Y,sunsize*.8,gold);bead(X,Y,sunsize,gold)
   glow(g,...planet,radius*.14,cold,.6);bead(...planet,Math.max(4,radius*.033),cold)
   const den=radius*.21/Math.max(q.speed,1)
   arrow(planet,[planet[0]+den*q.vx,planet[1]-den*q.vy],mint,1.7)
   // Anchor the label away from the orbit so it never sits on the velocity vector.
   const tagX=clamp(planet[0]+(planet[0]>x?-1:1)*.19*radius,pad+60,w-pad-60)
   const tagY=planet[1]<Y?top+fs:bottom-fs*3.1
   const tagWidth=small?96:129
   dash(()=>line(g,planet[0],planet[1],tagX,tagY,cold+'72',1))
   box(tagX-tagWidth/2,tagY-fs,tagWidth,2*fs,'#141310db','#f2cc904d',fs)
   txt('r = '+number(q.r)+' AU',tagX,tagY,white,fs,'center',tagWidth-6,true)
   txt('Δt = T / 12',x-W*.23,bottom-10,gold,fs,'center',W*.42,true)
   txt('ΔA = '+fmt(q.area,4)+' AU²',x+W*.23,bottom-10,mint,fs,'center',W*.44,true)
   result('等时扫掠',[number(q.r)+' AU',number(q.speed,2)+' km/s',number(q.T)+' yr',fmt(q.area,5)+' AU²'],'M = '+number(q.M/rad,2)+'°　·　E = '+number(q.E/rad,2)+'°',number(year,3)+' yr')
  }
  if(id==='d4'){
   const sample=dt=>D.helix(a,b,c*rad,charge*d,dt),base=sample(0),tt=D.cycle(t,3*base.T),q=sample(tt)
   const side=Math.max(q.r*1.5,1.6*abs(q.pitch)),sx=R*.85/Math.max(.001,side),P=project(midX,midY,sx)
   const p=s=>P(s.x,s.z-1.5*q.pitch,s.y)
   const u=side*1.02
   for(let j=-1;j<=1;j++)for(let l=-1;l<=1;l++)arrow(P(j*u*.52,-u,l*u*.52),P(j*u*.52,u,l*u*.52),'#84c1fc51',1)
   g.save()
   const coils=abs(q.pitch)<1e-8?1:3
   g.shadowColor='#69bcec';g.shadowBlur=small?4:8
   path(f=>p(sample(coils*q.T*f)),'#81b5e7a5',1.8,280)
   g.shadowColor=mint;g.shadowBlur=small?5:12
   path(f=>p(sample(tt*f)),mint,2.6,260)
   g.restore()
   for(let j=0;j<coils;j++){
    const u=q.T*(j+.45)
    arrow(p(sample(u)),p(sample(u+q.T*.06)),mint,1.55)
   }
   const [px,py]=p(q)
   glow(g,px,py,26,gold,.42);bead(px,py,6,gold)
   arrow([px,py],P(q.x+q.vx*side*.35/b,q.z-1.5*q.pitch+q.vz*side*.35/b,q.y+q.vy*side*.35/b),gold,1.8)
   txt('B ↑',midX-R*.88,midY-.73*R,cold)
   const r=.33*Math.min(wide,high),xx=GX+r*q.x/q.r,yy=GY-r*q.y/q.r
   header('垂直磁场的投影','x – y')
   plot(L,U,V,B,6,6)
   arc(GX,GY,r,mint+'aa');line(g,GX,GY,xx,yy,'#aacbe276')
   arrow([xx,yy],[xx+(q.vx/b)*r*.58,yy-(q.vy/b)*r*.58],gold,2)
   arrow([xx,yy],[GX+(xx-GX)*.38,GY+(yy-GY)*.38],rose,2)
   marker(xx,yy,mint)
   txt('v⊥',L+wide*.31,B+fs*1.45,gold);txt('F = qv × B',L+wide*.67,B+fs*1.45,rose)
   result(charge>0?'正电荷':'负电荷',[fmt(q.r,4)+' m',fmt(q.T,4)+' s',fmt(abs(q.pitch)<1e-10?0:q.pitch,4)+' m',fmt(hypot(q.ax,q.ay),4)+' m/s²'],'v∥ = '+number(q.vz)+' m/s　·　ω = '+number(q.omega,2)+' rad/s')
  }
  if(id==='c2'){
   const q=D.induction(a,b,c,d*1e-4,t),F=q.angle
   const P=project(midX,midY,R*.77)
   // Axis of rotation y. n=(cos F,0,sin F) and B is along x.
   const wire=(u,v,z=0)=>P(-sin(F)*u+z*cos(F),v,cos(F)*u+z*sin(F))
   // Copper winding and the opposite pole faces of the field source.
   for(const side of [-1,1]){
    const p=(u,v)=>P(side*1.29,v,u),col=side<0?'#f8997b':'#86bafa'
    g.beginPath()
    for(const [u,v] of [[-.63,-.92],[-.63,.92],[.63,.92],[.63,-.92]])g.lineTo(...p(u,v))
    g.closePath();g.strokeStyle=col+'76';g.lineWidth=1.5;g.stroke()
    g.fillStyle=col+(a?'2d':'0a');g.fill()
    if(a)txt(side<0?'N':'S',...p(0,.84),col)
   }
   if(a)for(let j=-2;j<=2;j++)for(let k of [-.51,.51])arrow(P(-1.27,j*.33,k),P(1.27,j*.33,k),'rgba(119,208,240,'+(.24+.23*a)+')',1.18)
   dash(()=>lineTo(P(0,1.42,0),P(0,-1.35,0),muted))
   const layers=Math.min(6,Math.round(1+Math.log(c/10)))
   g.save();g.shadowColor='#ffad64';g.shadowBlur=4
   for(let j=-layers;j<=layers;j++){
    const A=wire(-.72,.92,j*.025),Z=wire(.72,.92,j*.025),C=wire(.72,-.92,j*.025),D0=wire(-.72,-.92,j*.025)
    g.beginPath();g.moveTo(...A);for(const p of [Z,C,D0,A])g.lineTo(...p)
    g.strokeStyle=j%3?'#ac6238':'#ffd699';g.lineWidth=j%3?2.4:1.55;g.stroke()
    if(j===0){g.fillStyle='#ffbd8113';g.fill()}
   }
   g.restore()
   for(let j of [-1,1])bead(...P(0,1.12*j,0),R*.051,'#96b9d1')
   arrow([midX,midY],wire(0,0,1.1),mint,2)
   txt('n',...wire(0,0,1.29),mint)
   txt(a?'B →':'B = 0',midX-R*.92,midY-R*.95,cold)
   header('磁链与感应电动势','φ = '+number(D.cycle(F,TAU)/rad,0)+'°')
   plot(L,U,V,B,8,4)
   line(g,L,GY,U,GY,'#8eacc88a')
   for(let j=0;j<2;j++){
    const fn=f=>[L+f*wide,GY-(a?high*.416:0)*(b?(j?sin:cos)(F+TAU*(f-1)*1.5):j?0:1)]
    path(fn,j?gold:mint,2,195);marker(...fn(1),j?gold:mint)
   }
   txt('NΦ',L+wide*.3,B+fs*1.6,mint);txt('ε',L+wide*.7,B+fs*1.6,gold)
   result(b?'旋转线圈':'线圈静止',[fmt(q.flux,4)+' Wb',fmt(q.emf,4)+' V',fmt(q.peak*b,4)+' V',fmt(q.rms,4)+' V'],'ε = '+number(q.emf,4)+' V　·　NΦ = '+number(q.flux,4)+' Wb')
  }
  if(id==='c3'){
   const omega=2.3*t,fieldAt=z=>D.field(a,b*rad,c*rad,omega-z),q=fieldAt(0)
   const z0=top+H*.229,K=Math.min(H*.133,W*.117)/Math.max(1,a)
   const P=(d,u,v)=>[pad+W*d+v*K*.64*cos(yaw),z0-u*K-v*K*.54*sin(yaw)+H*.12*tilt*(d-.5)]
   arrow(P(0,0,0),P(1,0,0),muted)
   const fn=(f,j)=>{const a=fieldAt(4*PI*f);return P(.06+.88*f,j?a.bx:a.x,j?a.by:a.y)}
   for(let j=1;j>=0;j--){
    for(let i=0;i<=52;i++)lineTo(P(.06+.88*i/52,0,0),fn(i/52,j),j?'#ffd28258':'#73e9d889',1.3)
    path(f=>fn(f,j),j?gold:mint,1.9,220)
   }
   txt('E',pad+12,z0-H*.161,mint);txt('cB',pad+42,z0-H*.161,gold)
   const r=Math.min(.219*H,.202*W),X=x-.17*W,Y=top+H*.726,amp=sqrt(.5*(1+a*a+hypot(1-a*a,2*a*cos(b*rad)))),s0=r/amp
   arc(X,Y,r,'#76a3b957')
   for(let j=0;j<36;j++){
    const a=TAU*j/36
    line(g,X+.94*r*cos(a),Y+.94*r*sin(a),X+r*cos(a),Y+r*sin(a),grid)
   }
   const pol=p=>[X+r*p*cos(c*rad),Y-r*p*sin(c*rad)]
   dash(()=>lineTo(pol(-1.16),pol(1.16),gold))
   path(f=>{let u=fieldAt(TAU*f);return [X+u.x*s0,Y-u.y*s0]},'#52bebe',1.5)
   const tip=[X+s0*q.x,Y-s0*q.y],pin=pol(q.projection/amp)
   arrow([X,Y],tip,mint,2);arrow([X,Y],pin,gold,2.4)
   dash(()=>lineTo(tip,pin,white+'7a'))
   marker(...tip,mint)
   const xx=x+.227*W
   txt('透射光强占比',xx,Y-.46*r,muted,fs)
   txt(number(q.intensity*100,1)+'%',xx,Y,white,small?19:31,'center',W*.31,true)
   const width=.26*W
   box(xx-width/2,Y+.43*r,width,6,'#a5e8ff23',null,4)
   if(q.intensity>0)box(xx-width/2,Y+.43*r,width*q.intensity,6,gold,null,4)
   result(a===0||b%180===0?'线偏振':a===1&&abs(b)===90?'圆偏振':'椭圆偏振',[number(q.x),number(q.y),number(100*q.intensity,1)+'%',b+'°'],'I / I₀ = '+number(q.intensity,4)+'　·　α = '+c+'°','ωt = '+number(D.cycle(omega,TAU),2)+' rad')
  }
  if(id==='d5'){
   const q=state,P=project(midX,midY,R*1.38)
   const data=q.particles
   for(const axis of [0,1,2])for(const u of [-.5,.5])for(const v of [-.5,.5]){
    const pos=k=>{const p=[u,v];p.splice(axis,0,k);return P(...p)}
    lineTo(pos(-.5),pos(.5),'#84c4ef65',1.4)
   }
   const binCount=20,end=4.4*sqrt(a/b),bin=end/binCount,bins=Array(binCount).fill(0)
   const sorted=data.map((p,j)=>[j,...P(p[0]-.5,p[1]-.5,p[2]-.5),p[2]*cos(yaw)-p[0]*sin(yaw)]).sort((a,b)=>a[3]-b[3])
   for(const [j,px,py] of sorted){
    const u=q.speeds[j],index=Math.floor(u/bin)
    if(index<binCount)bins[index]++
    const col=u>q.vp*1.44?gold:u>q.vp*.84?mint:cold
    if(j%7===0){
     const p=data[j]
     lineTo([px,py],P(...p.slice(0,3).map((x,i)=>x-.5-p[i+3]/q.vp*.07)),col+'80')
    }
    bead(px,py,Math.max(1.5,R*.028),col)
   }
   header('三维速率分布','N = '+c)
   plot(L,U,V,B,5,4)
   const expected=x=>D.maxwell(x,a,b)
   const scale=high/Math.max(expected(q.vp)*1.35,...bins.map(n=>1.1*n/(c*bin)))
   for(let j=0;j<binCount;j++){
    const ht=scale*bins[j]/(c*bin)
    if(ht>0)box(L+wide*j/binCount+1,B-ht,wide/binCount-2,ht,'#608ccd73',null,2)
   }
   path(f=>[L+wide*f,B-scale*expected(f*end)],mint,2.1,185)
   const i0=L+wide*q.vp/end
   dash(()=>line(g,i0,B,i0,V,gold))
   txt('vₚ',i0+12,V+8,gold,fs)
   axis('0','v',fmt(end,3))
   result('弹性碰撞',[number(q.vp),number(q.rms),q.collisions.toLocaleString('en-US'),number(q.energy,2)],'½ m⟨v²⟩ = '+number(.5*b*q.rms**2,4)+'　·　³⁄₂ kT = '+number(1.5*a,4),'t = '+number(q.t,3))
  }
  if(id==='c4'){
   const q=D.carnot(a,b,c,t/3),j=q.stage
   const names=['等温膨胀','绝热膨胀','等温压缩','绝热压缩'],colors=[gold,'#a4b9e3',mint,'#a4b9e3']
   Array.from($('process10').children).forEach((el,k)=>el.classList.toggle('on',j===k))
   const X=midX-.67*R,Y=midY+.83*R,piston=Y-q.V/q.Vmax*R*1.55,span=1.34*R
   const col=q.T>(a+b)/2?gold:mint
   let fill=g.createLinearGradient(0,piston,0,Y)
   fill.addColorStop(0,col+'0e');fill.addColorStop(1,col+'36')
   box(X,piston,span,Y-piston,fill,null,2)
   for(let side of [0,1])box(X+side*span-4,Y-1.6*R,8,R*1.61,'#354d61','#8baec1',4)
   box(midX-R*.048,Y-1.85*R,.096*R,piston-Y+1.86*R,'#566e86','#82a0b6',4)
   metal(X+3,piston-7,span-6,9,col)
   for(let k=0;k<11;k++)line(g,X-5,Y-1.55*R*k/10,X-(k%5?10:17),Y-1.55*R*k/10,'#b8d7e48c',1)
   box(X-7,Y,span+14,9,j%2?'#57687c':col,null,4)
   const rng=random(827)
   for(let k=0;k<95;k++){
    const f=rng()*TAU+2*t*sqrt(q.T/400)
    const u=(rng()*.92+.04+cos(f)*.028),v=rng()*.91+.04+sin(f)*.031
    point(g,X+span*u,Y-(Y-piston)*v,Math.max(1,.011*R),col+'b9')
   }
   txt(number(q.T,1)+' K',midX,Y+.28*R,white,fs,'center',R*1.8,true)
   header('压力与体积','p / kPa')
   plot(L,U,V,B,6,5)
   const scaleV=wide*.94/q.Vmax,scaleP=high*.91/(D.R*a/10)
   const map=q=>[L+q.V*scaleV,B-q.p*scaleP]
   path(u=>map(D.carnot(a,b,c,u*4)),null,0,340,'#45bfa728')
   for(let k=0;k<4;k++){
    const fn=f=>map(D.carnot(a,b,c,k+f))
    path(fn,colors[k],k===j?3:1.6)
    point(g,...fn(0),3,white);arrow(fn(.44),fn(.57),colors[k],1.6)
   }
   marker(...map(q),white)
   axis('0','V / L',fmt(q.Vmax/.94,3))
   result(names[j],[number(100*q.eta,2)+'%',number(q.Qh,1)+' J',number(q.Qc,1)+' J',number(q.W,1)+' J'],
    'p = '+number(q.p,1)+' kPa　·　V = '+number(q.V,2)+' L',(j+1)+' / 4')
  }
  if(id==='c5'){
   const val=z=>D.occupation(a,b,z),q=val(c)
   const left=pad+28,right=w-pad-14,X=u=>left+(right-left)*u/6,topY=top+H*.16,zero=bottom-H*.12
   const ymax=Math.log1p(val(0).be),Y=u=>zero-(zero-topY)*Math.log1p(u)/ymax
   plot(left,right,topY,zero,6,5)
   for(let j=0;j<=6;j++)txt(j,X(j),zero+15,muted)
   for(let j=0;j<=5;j++)txt(fmt(j*ymax/5,2),left-6,zero-(zero-topY)*j/5,muted,fs,'right',36)
   for(const [j,key] of ['be','fd','mb'].entries()){
    const color=[gold,mint,muted][j],title=['Bose–Einstein','Fermi–Dirac','Boltzmann'][j]
    txt(title,left+(.15+.34*j)*(right-left),topY-24,color,fs,'center',(right-left)*.29)
    path(f=>[X(6*f*f),Y(val(6*f*f)[key])],color,2,320)
   }
   const Xc=X(c)
   dash(()=>line(g,Xc,zero,Xc,topY,white+'b5'))
   for(const [key,col] of [['be',gold],['fd',mint],['mb',white]])marker(Xc,Y(q[key]),col)
   chartDrag=x=>{setValue(2,clamp((x-left)/(right-left))*6);sync();dirty=true}
   txt('ε / eV',x,zero+(small?26:33),white)
   result('平均占据数',[fmt(q.be,5),fmt(q.fd,5),fmt(q.mb,5),number(c,2)+' eV'],'nᴮ(0) = '+fmt(val(0).be,5)+'　·　nᶠ(0) = '+fmt(val(0).fd,5),'ln (1 + ⟨n⟩)')
  }
  if(id==='d6'){
   const q=D.clocks(a,b,t),G=q.G,half=q.half,sc=Math.min(W*.69/Math.max(1e-8,2*a*half),.26*H/b)
   const Y=H*.25,dd=sc*b,halfMirror=Math.min(.09*W,dd*.37)
   for(let j=0;j<2;j++){
    const col=j?gold:mint
    const base=x-(j?a*half*sc:0),cy=top+Y*(1+2*j),cx=base+(j?q.x*sc:0)
    const py=cy+((j?q.y:q.rest)-.5)*dd
    g.save()
    const rail=g.createLinearGradient(0,cy-dd*.5,0,cy+dd*.5)
    rail.addColorStop(0,col+'25');rail.addColorStop(.5,col+'05');rail.addColorStop(1,col+'25')
    box(cx-halfMirror,cy-dd*.5,2*halfMirror,dd,rail,col+'33',3)
    for(let sign of [-1,1]){const xx=cx+sign*halfMirror*.91;line(g,xx,cy-.5*dd,xx,cy+.5*dd,col+'66',1.35)}
    g.restore()
    txt(j?'运动光钟':'静止光钟',pad,cy-Y*.75,col,fs,'left',W*.43)
    txt((j?'τ':'t')+' = '+number(j?q.proper:t,2)+' s',w-pad,cy-Y*.75,col,fs,'right',W*.49,true)
    if(j){
     for(let k=0;k<2;k++)dash(()=>line(g,base+k*a*half*sc,cy+(.5-k)*dd,base+(k+1)*a*half*sc,cy+(k-.5)*dd,'#e7daba88'))
     arrow([base,cy+dd*.5+14],[x+a*half*sc,cy+dd*.5+14],cold)
    }
    const progress=j?D.cycle(t,2*half)/half:D.cycle(t,2*b)/b
    const peak=[x,cy-dd*.5]
    if(progress>1)lineTo([base,cy+dd*.5],peak,col,1.7)
    lineTo(progress<=1?[base,cy+dd*.5]:peak,[cx,py],col,1.7)
    for(const dir of [-1,1]){
     const Y=cy+dir*dd*.5
     metal(cx-halfMirror,Y-4,2*halfMirror,8)
     line(g,cx-halfMirror,Y-dir*3,cx+halfMirror,Y-dir*3,col,2)
    }
    glow(g,cx,py,small?21:40,col,.37)
    radiant(cx,py,small?4:6,col)
    const ticks=Math.floor(t/(2*(j?half:b)))
    txt('N = '+ticks,w-pad,cy+Y*.64,col,fs,'right',W*.2,true)
   }
   line(g,pad,y,w-pad,y,grid)
   result('光速不变',[number(G,4),number(b)+' s',number(half)+' s',number(t/G)+' s'],'Δt / Δτ = '+number(G,5)+'　·　c = 1')
  }
  if(id==='c6'){
   const u=D.cycle(t,12)/12,q=D.twins(a,b,u),height=H*.83
   const OX=w*.18,OY=bottom-.075*H,sc=Math.min(height/q.T,W*.66/(2*b)),ty=OY-q.T*sc
   const P=(d,t)=>[OX+d*sc,OY-t*sc],ship=P(q.x,q.t),sim=P(0,q.simultaneous)
   for(let j=1;j<=6;j++){
    const f=j/6
    lineTo(P(0,f*q.T),P(b*1.25,f*q.T),grid)
    lineTo(P(f*b*1.25,0),P(f*b*1.25,q.T),grid)
   }
   arrow([OX,OY+3],[OX,ty-15],mint)
   arrow([OX-5,OY],[OX+Math.max(42,b*1.4*sc),OY],muted)
   txt('ct',OX-16,ty-12,mint)
   txt('x',OX+Math.max(52,b*1.4*sc+8),OY,white)
   const turn=P(b,q.T*.5)
   lineTo(P(0,0),turn,gold,2.1);lineTo(turn,P(0,q.T),gold,2.1)
   dash(()=>lineTo(ship,sim,cold,1.65))
   dash(()=>lineTo(ship,P(0,q.received),muted))
   const markerTimes=[q.simultaneous,q.t,q.received]
   for(const [j,t0] of markerTimes.entries()){
    if(j===1)continue
    lineTo(P(0,t0),[OX-5,OY-t0*sc],j===0?cold:muted,2)
   }
   marker(...sim,cold);marker(...turn,gold);marker(...P(0,q.t),mint);marker(...ship,gold)
   txt('地球',OX-15,OY+13,mint,fs,'right')
   txt('掉头',turn[0]+10,turn[1],gold,fs,'left',w*.1)
   txt('重逢',OX-12,ty+4,muted,fs,'right')
   const xp=w*.805
   for(let j=0;j<3;j++){
    const yc=top+H*(.22+.25*j)
    txt(['地球时刻','飞船时刻','同时线交点'][j],xp,yc,muted,fs)
    txt(number([q.t,q.proper,q.simultaneous][j],2)+' yr',xp,yc+fs*2,[mint,gold,cold][j],small?13:20,'center',w*.28,true)
   }
   chartDrag=(xx,yy)=>{setRun(false);t=clamp((OY-yy)/(sc*q.T),0,.999999)*12;dirty=true}
   result(u<.5?'去程':'返程',[number(q.T,2)+' yr',number(q.total,2)+' yr',number(q.proper,2)+' yr',number(q.jump,2)+' yr'],'Δτ = '+number(q.T-q.total,3)+' yr　·　γ = '+number(q.G,4),number(u*100,1)+' %')
  }
  if(id==='c7'){
   const q=D.doppler(a,b)
   function color(nm){
    if(nm<380||nm>780)return muted
    const hue=nm<440?275-46*(nm-380)/60:nm<490?229-42*(nm-440)/50:nm<530?187-76*(nm-490)/40:nm<590?111-68*(nm-530)/60:Math.max(0,43-43*(nm-590)/70)
    return 'hsl('+hue+',90%,65%)'
   }
   const cy=top+.32*H,obs=pad+W*.15,X=x+W*.10,sc=Math.min(W*.066,H*.081)
   const interval=b/530*q.G,phase=D.cycle(t*1.28/interval,1)
   g.save();g.beginPath();g.rect(pad,top,W,.62*H);g.clip()
   for(let i=0;i<32;i++){
    const age=(i+phase)*interval,r=age*sc
    if(r>W*1.8)break
    g.globalAlpha=Math.max(.12,.95/(1+i*.16))
    arc(X-a*r,cy,r,'#79bbdfb0',1.45)
   }
   g.restore();dash(()=>line(g,obs,cy,X,cy,'#d7e5ef4d'))
   glow(g,X,cy,small?32:87,gold,.52);radiant(X,cy,small?5:8,gold)
   arrow([obs+sc,cy],[obs-sc,cy],cold,2.4)
   arrow([X,cy],[X+a*W*.26,cy],gold,2.2)
   txt('接收方向',obs,cy+26,white,fs,'center',.26*W);txt('光源',X,cy+26,white,fs)
   const left=pad+W*.265,len=W*.72
   for(let j=0;j<2;j++){
    const nm=j?q.observed:b,YY=top+H*(.729+.173*j)
    const ramp=g.createLinearGradient(left,0,left+len,0)
    for(let k=0;k<=20;k++)ramp.addColorStop(k/20,color(380+20*k))
    txt(j?'接收':'发射',pad,YY-fs*.55,muted,fs,'left',W*.22)
    txt(fmt(nm,5)+' nm',pad,YY+fs*.85,white,fs,'left',W*.24,true)
    const hh=Math.min(H*.098,30)
    g.save();g.globalAlpha=.7;box(left,YY-hh/2,len,hh,ramp,null,4);g.restore()
    const dot=left+len*clamp((nm-380)/400)
    if(nm>=380&&nm<=780){
     line(g,dot,YY-hh/2,dot,YY+hh/2,'#030915',4)
     line(g,dot-3,YY-hh/2-3,dot+3,YY-hh/2-3,white,2)
    }else{
     const side=nm<380?1:-1
     box(dot+(side<0?-66:0),YY-10,66,20,'#041020da',null,4)
     txt(nm<380?'← UV':'IR →',dot+side*33,YY,white,fs)
    }
   }
   result(a>0?'红移':a<0?'蓝移':'无频移',[fmt(q.observed,6)+' nm',number(q.ratio,5),number(q.frequency,5),number(q.z,5)],'λᵣ / λₑ = '+number(q.ratio,5)+'　·　γ = '+number(q.G,4),'β = '+number(a))
  }
 }
}
