'use strict'
// Symmetric potential splitting with one unitary Cayley transform in each direction.
class WavePlane{
 constructor(N=240){
  this.N=N;this.dx=24/N;this.dt=.016
  for(const key of ['a','b','co','si','V'])this[key]=new Float64Array(N*N)
  for(const key of ['A','B','C','D','p','q'])this[key]=new Float64Array(N)
  const t=this.t=-this.dt/(4*this.dx**2)
  for(let i=1;i<N-1;i++){
   const re=1+t*this.D[i-1],im=-2*t-t*this.C[i-1],den=re*re+im*im
   this.A[i]=re/den;this.B[i]=-im/den;this.C[i]=-t*this.B[i];this.D[i]=t*this.A[i]
  }
 }
 reset(s){
  const {a,b,co,si,V,N,dx,dt}=this
  this.time=0
  let norm=0
  a.fill(0);b.fill(0);V.fill(0)
  for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){
   const x=(i+.5-N/2)*dx,y=(N/2-j-.5)*dx,idx=j*N+i
   const r=x-s.wall,Y=y-s.shift,xt=x-s.x,yt=y-s.y
   let amp=Math.exp(-.25*(xt**2/s.sigma**2+yt**2/(s.wide**2))),p=s.k*xt
   a[idx]=amp*Math.cos(p);b[idx]=amp*Math.sin(p);norm+=amp*amp*dx*dx
   let val=0
   if(s.type==='circle')val=(r*r+Y*Y<s.gap**2)?s.h:0
   if(s.type==='lens')val=-s.h*.6*Math.exp(-(r*r+Y*Y)/(2*s.gap*s.gap))
   if(s.type==='single'||s.type==='double'){
    let blocked=Math.abs(r)<.32&&(s.type==='single'?Math.abs(Y)>s.ap/2:Math.abs(Math.abs(Y)-s.gap*.5)>s.ap*.5)
    if(blocked)val=s.h
   }
   V[idx]=val;co[idx]=Math.cos(dt*val*.5);si[idx]=Math.sin(dt*val*.5)
  }
  for(let i=0;i<N*N;i++){a[i]/=Math.sqrt(norm);b[i]/=Math.sqrt(norm)}
 }
 phase(){
  const {a,b,co,si}=this
  for(let i=0;i<a.length;i++){let v=a[i];a[i]=v*co[i]+b[i]*si[i];b[i]=b[i]*co[i]-v*si[i]}
 }
 drift(axis){
  const {a,b,N,p,q,A,B,C,D,t}=this
  for(let j=1;j<N-1;j++){
   const offset=axis===1?j*N:j
   let k=offset+axis
   for(let i=1;i<N-1;i++,k+=axis){
    let x=2*a[k]+t*q[i-1],y=2*b[k]-t*p[i-1]
    p[i]=A[i]*x-B[i]*y;q[i]=B[i]*x+A[i]*y
   }
   let u=0,v=0;k-=axis
   for(let i=N-2;i>0;i--,k-=axis){
    let h=p[i]-C[i]*u+D[i]*v;v=q[i]-C[i]*v-D[i]*u;u=h
    a[k]=u-a[k];b[k]=v-b[k]
   }
  }
 }
 step(n){for(let j=0;j<n;j++){this.phase();this.drift(1);this.drift(this.N);this.phase();this.time+=this.dt}}
}
if(typeof module!=='undefined')module.exports=WavePlane
function plane(){
 const s={x:-6,y:0,sigma:1.25,wide:2.65,k:4,ap:1.3,gap:3.6,wall:-1,shift:0,h:38,type:'double',probe:4.5}
 Object.assign(s,Scene10.values.slits)
 const sim=new WavePlane(),{a,b,V,N,dx}=sim
 let run=false,tool=0,phase=false,dirty=true,clock=0,hold=0,track=0
 const cv=lab('01B　/　TWO DIMENSIONS','二维波包实验',`
 <div class="modelLinks10"><a href="#quantum">一维势场 ↗</a><a id="toSlits10" href="#scope/m=6">双缝与退相干 ↗</a></div>
 <p>调整开口，观察两束波在势垒后相遇。竖线截取此刻的概率密度，曲线随时间变化。</p>
 ${select('pot',{double:'双缝势垒',single:'单缝势垒',circle:'圆形散射体',lens:'高斯吸引势',none:'自由传播'},s.type)}
 ${seg('tool',['放波包','移势场','移截线'])}
 <div class="pair">${btn('go','开始传播','primary','play')}${btn('peak','看干涉')}${btn('restart','初态')}</div>
 ${seg('show',['概率密度','波函数相位'])}
 ${range('ap','缝宽',.4,2,.1,s.ap)}
 ${range('gap','双缝中心间距 / 半径',2.2,7,.1,s.gap)}
 ${range('h','势场强度',2,60,1,s.h)}
 ${range('k','初始动量',1,6,.1,s.k)}
 ${range('wide','波包纵向标准差',.6,3.6,.05,s.wide)}
 ${range('probe','观测截线 x',-11,11,.1,s.probe)}
 ${metrics({start:'初始中心',center:'势中心',space:'初始中心距离',sum:'总概率'})}
 <canvas id="slice" class="figure"></canvas>
 ${btn('save2','导出二维 ψ')}
 ${info('模型与读数','二维含时薛定谔方程，ℏ = m = 1。240 × 240 网格，Δx = Δy = 0.1，Δt = 0.016。波函数在外边界为零，长时间后有边界反射。势场按半步推进相位，动能在两个方向依次进行 Crank–Nicolson 推进。相位由颜色表示，亮度经过非线性映射，便于看清微弱干涉。截线是瞬时概率密度，不代表屏幕上的累计探测计数。')}`,
 `<div class="stageFoot"><small id="modeHint">拖动设置波包中心</small><div class="controls">${ib('run2','播放','play')}${ib('reset2','重置','reset')}</div></div>`)
 const slice=$('slice'),buffer=document.createElement('canvas')
 buffer.width=buffer.height=N
 const ctx=buffer.getContext('2d'),frame=ctx.createImageData(N,N)
 function play(on){
  run=on;put('go',on?'暂停':'开始传播');$('run2').innerHTML=icon(on?'pause':'play');$('run2').title=on?'暂停':'播放';$('run2').setAttribute('aria-label',$('run2').title)
 }
 function init(){
  if(s.type==='double')Object.assign(Scene10.values.slits,{k:s.k,gap:s.gap,ap:s.ap})
  $('toSlits10').hidden=s.type!=='double'
  play(false);sim.reset(s);dirty=true;clock=0;hold=0
 }
 function change(){
  s.type=$('pot').value
  $('wrap_ap').hidden=!['single','double'].includes(s.type)
  $('wrap_gap').hidden=['single','none'].includes(s.type)
  $('wrap_h').hidden=s.type==='none'
  put('peak',s.type==='double'?'看干涉':'快进')
  init()
 }
 $('pot').onchange=change
 for(let id of ['ap','gap','h','k','wide','probe'])adjust(id,x=>{s[id]=x;if(id!=='probe')init();dirty=true})
 choose('tool',i=>{tool=i;put('modeHint',['拖动设置波包中心','拖动移动势场','拖动移动观测截线'][i])})
 choose('show',i=>{phase=!!i;dirty=true})
 for(let id of ['run2','go'])click(id,()=>{hold=0;play(!run)})
 for(let id of ['restart','reset2'])click(id,init)
 click('peak',()=>{init();hold=Math.round(3.12/sim.dt);play(true)})
 click('save2',()=>saveData('wave2d-'+sim.time.toFixed(3)+'.csv','x,y,V,Re,Im,rho\n'+Array.from(a,(z,i)=>[((i%N+.5-N/2)*dx).toFixed(2),((N/2-.5-Math.floor(i/N))*dx).toFixed(2),V[i],z,b[i],z**2+b[i]**2].join(',')).join('\n')))
 function geom(w,h){let D=Math.min(w-20,h-96);return {D,L:(w-D)/2,T:(h-D)/2-5}}
 function place(u,v){
  const {D,L,T}=geom(cv.clientWidth,cv.clientHeight)
  const x=24*(u-L)/D-12,y=12-24*(v-T)/D
  if(tool===2){setRange('probe',x);s.probe=+$('probe').value;dirty=true;return}
  if(tool===1){s.wall=clamp(x,-9,9);s.shift=clamp(y,-8,8)}
  else{s.x=clamp(x,-9.5,9.5);s.y=clamp(y,-8,8)}
  init()
 }
 gesture(cv,{start:place,move:(dx,dy,x,y)=>place(x,y)})
 function draw(){
  const {g,w,h}=canvas(cv),{D,L,T}=geom(w,h),p=frame.data
  let norm=0
  for(let i=0;i<N*N;i++){
   let q=a[i]*a[i]+b[i]*b[i],f=Math.pow(1-Math.exp(-q*80),.5),j=i*4,m=V[i]
   norm+=q*dx*dx
   if(phase){
    let th=Math.atan2(b[i],a[i]);for(let k=0;k<3;k++)p[j+k]=9+f*(154+101*Math.cos(th+TAU*k/3))
   }else{
    p[j]=5+240*f**2.25;p[j+1]=10+223*f**1.36;p[j+2]=27+218*f**.73
   }
   if(m>0){p[j]+=180;p[j+1]+=118;p[j+2]+=42}
   if(m<0){p[j]+=80*m/(-s.h);p[j+2]+=140*m/(-s.h)}
   p[j+3]=255
  }
  ctx.putImageData(frame,0,0)
  g.drawImage(buffer,L,T,D,D)
  let X=x=>L+(x+12)*D/24,Y=y=>T+(12-y)*D/24
  for(let j=-12;j<=12;j+=4){
   line(g,X(j),T,X(j),T+D,'#98bce723');line(g,L,Y(j),L+D,Y(j),'#98bce723')
  }
  label(g,'t = '+sim.time.toFixed(3),L,T-13,'#fff',14)
  label(g,phase?'arg ψ   −π … π':'|ψ(x,y)|²',L+D,T-13,'#8bece4',14,'right')
  let id=clamp(Math.floor(N/2+s.probe/dx),1,N-2),y=clamp(Math.floor(N/2-track/dx),1,N-2)
  g.setLineDash([4,4]);line(g,X(s.probe),T,X(s.probe),T+D,'#89ffdb');g.setLineDash([])
  point(g,X(s.probe),Y(track),4,'#a2ffda')
  if(sim.time<.01){g.beginPath();g.arc(X(s.x),Y(s.y),7,0,TAU);g.strokeStyle='#fff';g.stroke()}
  put('sum',norm.toFixed(6));put('space',s.type==='none'?'—':Math.hypot(s.x-s.wall,s.y-s.shift).toFixed(3))
  put('start',s.x.toFixed(1)+', '+s.y.toFixed(1));put('center',s.type==='none'?'—':s.wall.toFixed(1)+', '+s.shift.toFixed(1))
  const {g:c,w:W,h:H}=canvas(slice)
  let q=Array.from({length:N},(_,i)=>a[i*N+id]**2+b[i*N+id]**2),peak=Math.max(1e-10,...q)
  label(c,'y = '+track.toFixed(2)+'   |ψ|² = '+q[y].toExponential(3),5,15,'#9cf3e6')
  line(c,7,H-24,W-7,H-24,'#83a5b767')
  for(let j=-12;j<=12;j+=6)label(c,j,12+(j+12)/24*(W-24),H-7,'#a1bdd9',11,'center')
  c.beginPath()
  for(let j=0;j<N;j++)c.lineTo(12+j/(N-1)*(W-24),H-24-q[N-1-j]/peak*(H-54))
  c.strokeStyle='#72eac9';c.lineWidth=1.6;c.stroke()
  let xx=12+(track+12)/24*(W-24);line(c,xx,23,xx,H-23,'#ffe7ab')
 }
 function slicePoint(x){track=clamp(24*(x-12)/(slice.clientWidth-24)-12,-11.9,11.9);dirty=true}
 gesture(slice,{start:slicePoint,move:(a,b,x)=>slicePoint(x)})
 init();on(window,'resize',()=>dirty=true)
 keys=k=>{if(k===' ')play(!run)}
 animate(dt=>{
  if(run){
   clock+=dt;let n=hold?Math.min(hold,12):Math.floor(clock/sim.dt)
   if(n>0){sim.step(n);dirty=true;if(hold){clock=0;hold-=n;if(!hold)play(false)}else clock-=n*sim.dt}
  }
  if(dirty){draw();dirty=false}
 })
}
