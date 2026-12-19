const potentials={box:'无限深势阱',barrier:'有限方势垒',well:'有限方势阱',osc:'谐振子势',double:'双势垒',step:'阶跃势',coulomb:'软核库仑势',twin:'对称双势阱',gauss:'高斯势垒',crystal:'周期晶格',free:'自由粒子',custom:'手绘势场'}
function quantum(key){
 if(key==="box")return box9()
 const s={pos:-8,k:3.4,sigma:1.1,center:0,depth:6,width:.8,type:'barrier',probe:-7.5,speed:1}
 const presets={barrier:[-8,3.4,6,.8],well:[-1,1.8,8,9],osc:[-5,0,6,6],double:[-8,3,6,4],step:[-8,3.3,4,1],coulomb:[-6,.6,8,1.2],twin:[-4,1.7,4,4],gauss:[-8,3.6,6,1.5],crystal:[-13,3,4,2],free:[-8,2,0,1],custom:[-9,3,6,1]}
 const hints={barrier:'波包抵达势垒后，观察反射和透射。保持动量不变，缩窄势垒再试。',osc:'从偏离平衡点的位置释放。观察平均位置随时间往复运动。',well:'束缚态与连续谱成分可同时出现。尝试提高初动量。',double:'调节势垒间距，观察两壁之间的干涉与透射变化。',step:'越过台阶时动能改变，比较两侧的振荡波长。',free:'观察波包的自由展宽。减小初始宽度会增大动量不确定度。',coulomb:'用有限软化长度避开原点奇点。此处是一维模型。',twin:'改变中间势垒，比较波包从左阱到右阱的迁移。',gauss:'高斯峰的宽度控制势能变化的快慢。',crystal:'晶格仅覆盖中心两侧各 9 个单位。改变周期，观察多重反射。',custom:'选择画势，在上方绘图区横向拖动，越高势能越大，横轴以下可以画出势阱。'}

 Object.assign(s,{box:24,field:new QWorld.Field()})
 let solver=0,level=0,view=0,span=48,follow=false,strobe='',running=false,mode=0,w,dirty=true,rem=0,ref,last
 const format=(v,n=3)=>!Number.isFinite(v)?'—':v===0?'0':Math.abs(v)>=1e6||Math.abs(v)<10**-n?v.toExponential(n):String(+v.toFixed(n))
 const wide=(id,t,val)=>range(id,t,-24,24,'any',val)
 const cv=lab('01　/　QUANTUM　·　ℝ','波包与势场',`
 <div class="modelLinks10"><a href="#scope/m=5">相位与隧穿 ↗</a><a href="#scope/m=7">不确定性原理 ↗</a></div><div class="pair qLinks"><a class="btn" href="#spin">自旋实验 ↗</a><a class="btn" href="#plane">二维双缝 ↗</a></div>
 ${seg('solver',['波包演化','定态观测','散射态'])}
 ${select('pot',potentials,'barrier')}<p id="tip"></p>
 <div class="qMethod" id="qMethod"></div>
 <div id="levels" hidden>${range('level','能级序号（0 为基态）',0,9,1,0)}${range('box','求解半宽 L',8,256,1,s.box)}<p id="eval"></p></div>
 ${seg('tool',['放波包','移探针','移势场','画势','平移'])}
 <div class="pair">${btn('go','开始演化','primary','play')}${btn('step','单步')}${btn('reset','复位')}</div>
 <div class="qRange">
 ${wide('pos','初始中心 x₀',s.pos)}
 ${wide('center','势中心 xᵥ',s.center)}
 ${wide('probe','探针 x',s.probe)}
 <p>位置可直接输入。滑块随视野移动，滚轮或双指缩放。</p>
 </div>
 ${range('k','初始动量 k₀',-6,6,.05,s.k)}
 ${range('sigma','波包标准差 σ',.4,2.3,.05,s.sigma)}
 ${range('depth','势能强度 V₀',.1,15,.1,s.depth)}
 ${range('width','特征宽度 a',.2,12,.05,s.width)}
 ${range('speed','演化速度',.1,3,.1,1,' ×')}
 <div class="qPair">${btn('follow','跟随波包')}${btn('fitQ','全览')}${btn('toPot','看势场')}${btn('toProbe','看探针')}</div>
 <div class="pair">${btn('hold','留存对照')}${btn('csv','导出 ψ')}</div>
 ${metrics({mean:'平均位置 ⟨x⟩',sig:'当前位置标准差',energy:'平均能量 ⟨H⟩',norm:'总概率',right:'势中心右侧概率',dist:'初始中心间距',flux:'概率流 j',qStep:'空间步长'})}
 <div id="qReflect" hidden>${metrics({qR:'反射率 R',qT:'透射率 T'})}</div>
 <p id="qAlert"></p>
 ${info('怎么读图','顶部金色为 V(x)，蓝绿色表示 |ψ|²，共用位置轴、纵轴各自缩放。下图展示波函数实部、虚部。紫色竖线是探针。移动探针不会改变波函数。留存对照会保留此刻的概率密度虚线。右侧概率仅为 x > xᵥ 区域瞬时积分。')}
 ${info('实轴与数值精度','自由波包、谐振子和分段常势的散射态在实轴上求解。其余波包使用 Crank–Nicolson 自适应扩域，Δx = 1/32，Δt = 0.003。波尾接近边缘时扩展网格，达到内存预算时暂停。数值网格外忽略微小波尾。取 ℏ = m = 1。')}
 ${info('束缚态与散射态','谐振子采用厄米函数。其他定态在有限区间内用硬壁近似，可增大 L 检查能量收敛。散射态从左侧入射，入射振幅为 1，按概率流计算 R 和 T。周期势以 1152 层常势近似。')}
 <a class="btn" href="#orbital">氢原子三维电子云 ↗</a>`,
 `<div class="qFloat"><button id="minusQ" aria-label="缩小">−</button><span>×</span><input id="qSpan" aria-label="视野宽度" type="number" step="any" value="48"><button id="plusQ" aria-label="放大">+</button>${ib('homeQ','全览','target')}</div>
 <div class="stageFoot"><small id="qCaption"></small><div class="controls">${btn('toggleQ','开始','primary')}${ib('again','重新开始','reset')}</div></div>`)
 const ids=['pos','center','probe']
 function sync(){
  for(const k of ids){
   const el=$(k),num=$('num_'+k),a=view-span/2,b=view+span/2
   el.min=a;el.max=b;el.value=s[k];el.classList.toggle('offscale',s[k]<a||s[k]>b)
   if(document.activeElement!==num)num.value=String(s[k])
  }
  if(document.activeElement!==$('qSpan'))$('qSpan').value=String(+span.toPrecision(7))
  $('follow').classList.toggle('on',follow);$('follow').setAttribute('aria-pressed',String(follow))
 }
 function focus(x,windowWidth=span,track=false){
  if(!Number.isFinite(x)||!Number.isFinite(windowWidth)||windowWidth<=0)return
  span=Math.max(.08,windowWidth,Math.abs(x)*Number.EPSILON*1200);view=x;follow=track;dirty=true
  sync()
 }
 function fit(){
  const pts=solver===2?[s.center,s.probe]:solver===1?[s.center,s.probe]:[s.pos,s.center,s.probe,w.mean]
  let a=Math.min(...pts),b=Math.max(...pts)
  if(solver===0&&w.std){a=Math.min(a,w.mean-w.std*4);b=Math.max(b,w.mean+w.std*4)}
  const min=solver===1?Math.min(2*s.box,Math.max(22,w.std*9)):34
  focus(a+(b-a)/2,Math.max((b-a)*1.2,min))
 }
 function status(v){
  running=v;$('go').innerHTML=icon(v?'pause':'play')+T(v?'暂停':'开始演化');put('toggleQ',v?'暂停':'开始')
 }
 function init(){
  if(s.type==='barrier')Object.assign(Scene10.values.barrier,{depth:s.depth,width:s.width,k:s.k})
  if(s.type==='free')Scene10.values.free.sigma=s.sigma
  status(false);rem=0;w=QWorld.solve(s,solver,level)
  if(solver===1)put('eval','E'+level+' = '+format(w.E,6))
  $('wrap_box').hidden=s.type==='osc'
  put('qMethod',solver===2?(s.type==='crystal'?'ℝ　·　分层近似':'ℝ　·　散射态'):w.exact?'ℝ　·　解析解':w.box?'[−L, L] + xᵥ　·　有限盒':'ℝ　·　动态扩域')
  dirty=true
 }
 function moveValue(id,v,seek){
  if(!Number.isFinite(v))return sync()
  if(Math.abs(v)*Number.EPSILON>Math.min(.01,s.sigma/50)){note('坐标过大，无法保持当前精度。');sync();return}
  s[id]=v
  if(id!=='probe')init()
  if(seek&&Math.abs(v-view)>span*.47)focus(v)
  else sync()
  dirty=true
 }
 for(const k of ids){
  const el=$('num_'+k)
  el.dataset.world='1';el.removeAttribute('min');el.removeAttribute('max');el.step='any'
  el.onchange=()=>moveValue(k,el.valueAsNumber,true)
  el.onblur=()=>{el.value=String(s[k])}
  $(k).oninput=e=>moveValue(k,+e.target.value,false)
 }
 function controls(){
  const noCenter=['free','custom'].includes(s.type)
  $('levels').hidden=solver!==1;$('wrap_pos').hidden=solver!==0
  $('wrap_k').hidden=solver===1;$('wrap_sigma').hidden=solver!==0
  $('wrap_center').hidden=noCenter;$('wrap_depth').hidden=noCenter;$('wrap_width').hidden=noCenter||s.type==='step'
  $('tool').children[0].hidden=solver!==0;$('tool').children[2].hidden=noCenter;$('tool').children[3].hidden=solver===2
  $('qReflect').hidden=solver!==2;$('follow').hidden=solver!==0
  for(const id of ['right','mean','sig','norm','dist'])$(id).parentElement.hidden=solver===2
  $('k').min=$('num_k').min=solver===2?.05:-6
  if(solver===2&&s.k<.05){s.k=Math.max(.05,Math.abs(s.k));setRange('k',s.k)}
  for(const o of $('pot').options)o.disabled=o.value!=='box'&&solver===2&&!QWorld.scatterTypes.includes(o.value)
  if(solver===2)put('tip','从左边入射，改变 k₀ 和势垒宽度，观察反射与透射。')
  else put('tip',hints[s.type])
  $('tool').children[solver?1:s.type==='custom'?3:0].click()
 }
 function changePot(k){
  s.type=k;$('pot').value=k
  let [pos,k0,h,a]=presets[k]
  Object.assign(s,{pos,k:k0,depth:h||1,width:a,probe:pos+.5,center:0,field:new QWorld.Field()})
  const shared=Scene10.values
  if(k==='barrier')Object.assign(s,shared.barrier)
  if(k==='free')Object.assign(s,shared.free)
  for(const id of ['k','depth','width','sigma'])setRange(id,s[id])
  controls();init();focus(0,48)
 }
 choose('solver',i=>{
  solver=i
  if(i===2&&!QWorld.scatterTypes.includes(s.type))return changePot('barrier')
  controls();init()
  if(solver===1)focus(s.center,Math.max(18,Math.min(2*s.box,w.std*9)))
  else if(solver===2)focus(s.center,22)
  else focus(s.pos,48)
 })
 choose('tool',i=>{
  mode=i;last=null
  if(mode===3&&s.type!=='custom'){
   const field=new QWorld.Field()
   for(let j=0;j<=1536;j++){
    const x=view+span*(j/1536-.5)
    field.points.push([x,clamp(QWorld.V(s,x),-12,12)])
   }
   s.field=field;s.type='custom';$('pot').value=s.type;controls();init()
  }
  put('qCaption',['拖动改变初态','拖动紫色探针，读取波函数','拖动金色势场，改变中心','拖动画势 · 双击清空','左右拖动平移视野'][i])
 })
 $('pot').onchange=e=>e.target.value==='box'?location.hash='quantum/box':changePot(e.target.value)
 for(const id of ['k','sigma','depth','width','speed','box','level'])adjust(id,v=>{
   if(id==='level')level=v;else s[id]=v
   if(id!=='speed')init()
 })
 click('go',()=>status(!running));click('toggleQ',()=>status(!running))
 click('step',()=>{status(false);w.step(20);dirty=true});click('reset',init);click('again',init)
 click('plusQ',()=>focus(view,span/1.65));click('minusQ',()=>focus(view,span*1.65))
 click('homeQ',fit);click('fitQ',fit)
 $('qSpan').onchange=e=>{let v=e.target.valueAsNumber;focus(view,v>0?v:span);e.target.value=span}
 $('qSpan').onkeydown=e=>{if(e.key==='Enter')e.target.blur()}
 click('toPot',()=>focus(s.center,Math.max(18,s.width*6)))
 click('toProbe',()=>focus(s.probe,Math.min(span,32)))
 click('follow',()=>focus(w.mean,Math.max(20,w.std*9),!follow))
 function samples(count){
  return Array.from({length:count+1},(_,i)=>{
   const x=view+(i/count-.5)*span,v=QWorld.V(s,x),[a,b,j]=w.at(x)||[NaN,NaN,NaN]
   return [x,v,a,b,a*a+b*b,j]
  })
 }
 click('hold',()=>{ref=ref?null:{data:samples(2048),t:w.t};put('hold',ref?'清除对照':'留存对照');dirty=true})
 click('csv',()=>{
  let values=samples(4096).filter(r=>Number.isFinite(r[4]))
  saveData('wave-'+s.type+'-'+w.t.toFixed(3)+'.csv','t,x,V,Re,Im,rho,j\n'+values.map(r=>[w.t,...r].join(',')).join('\n'))
 })
 const geo=(W,H)=>{const L=W<530?22:47,R=W-L,top=Math.max(95,H*.195),zero=H*.46,bot=H*.555,mid=H*.645,bottom=H-79
  return {L,R,top,zero,bot,mid,bottom,X:v=>L+(.5+(v-view)/span)*(R-L),x:u=>view+((u-L)/(R-L)-.5)*span}}
 function place(u,y){
  const {x,top,zero}=geo(cv.clientWidth,cv.clientHeight)
  if(mode===4)return
  const xx=+x(u).toPrecision(13)
  if(mode===3){
   const v=clamp((zero-y)*15/(y>zero?bot-zero:zero-top),-12,12)
   const [a,b]=last||[xx,v]
   s.field.line(a,b,xx,v);last=[xx,v];init()
  }else moveValue(['pos','probe','center'][mode],xx,false)
 }
 gesture(cv,{start:place,move:(dx,dy,x,y)=>{
  if(mode===4){let {R,L}=geo(cv.clientWidth,cv.clientHeight);focus(view-span*dx/(R-L))}
  else place(x,y)
 },end:()=>{last=null},zoom:(factor,px)=>{const {x}=geo(cv.clientWidth,cv.clientHeight),anchor=x(px);focus(anchor+(view-anchor)/factor,span/factor)}})
 cv.ondblclick=()=>{if(mode===3){s.field=new QWorld.Field();init()}else fit()}
 changePot(Object.prototype.hasOwnProperty.call(potentials,key)?key:'barrier')
 const aqua='#6eeee1',gold='#ffd49b',violet='#c1a2ff',blue='#67beff',pink='#f8a6d5'
 function draw(){
  const {g,w:W,h:H}=canvas(cv),q=geo(W,H),{L,R,top,zero,bot,mid,bottom,X}=q
  const compact=W<600,count=Math.max(360,Math.min(1400,Math.round(W*1.1)))
  const rows=samples(count)
  let ymax=Math.max(.008,...rows.map(r=>Number.isFinite(r[4])?r[4]:0),ref?Math.max(...ref.data.map(r=>Number.isFinite(r[4])?r[4]:0)):0);ymax*=1.16
  const yprob=v=>zero-clamp(v/ymax,0,1.35)*(zero-top),ypot=v=>zero-clamp(v,-15,15)*(v<0?bot-zero:zero-top)/15
  const ywave=v=>mid-clamp(v/Math.sqrt(ymax),-1,1)*(mid-bot)*.82
  g.save();let bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#07101e');bg.addColorStop(.55,'#060b15');bg.addColorStop(1,'#080c17');g.fillStyle=bg;g.fillRect(0,0,W,H)
  for(const y of [top,zero,bot,mid,bottom])line(g,L,y,R,y,'#91b5d126')
  const ticks=compact?4:8
  for(let i=0;i<=ticks;i++){const x=L+(R-L)*i/ticks,world=view+(i/ticks-.5)*span;line(g,x,top-4,x,bottom,'#91b5d11a');label(g,format(world,2),x,bottom+17,'#93a9c4',compact?9:11,'center')}
  label(g,'V(x)　·　|ψ(x,t)|²',L,top-12,'#dce9ff',compact?12:14)
  label(g,'V '+format(QWorld.V(s,s.probe),4)+'　·　x = '+format(s.probe,5),R,top-30,gold,compact?10:12,'right')
  g.beginPath();g.moveTo(X(rows[0][0]),zero);for(const r of rows)g.lineTo(X(r[0]),ypot(r[1]));g.lineTo(X(rows.at(-1)[0]),zero);g.closePath()
  let vf=g.createLinearGradient(0,top,0,zero);vf.addColorStop(0,'#ffd49b55');vf.addColorStop(1,'#ffd49b08');g.fillStyle=vf;g.fill()
  g.beginPath();rows.forEach((r,i)=>i?g.lineTo(X(r[0]),ypot(r[1])):g.moveTo(X(r[0]),ypot(r[1])));g.strokeStyle=gold;g.lineWidth=1.7;g.shadowColor=gold;g.shadowBlur=8;g.stroke();g.shadowBlur=0
  g.beginPath();const inside=rows.filter(r=>Number.isFinite(r[4]));if(inside.length){g.moveTo(X(inside[0][0]),zero);for(const r of inside)g.lineTo(X(r[0]),yprob(r[4]));g.lineTo(X(inside.at(-1)[0]),zero);g.closePath()}
  let pf=g.createLinearGradient(0,top,0,zero);pf.addColorStop(0,'#6eeee190');pf.addColorStop(1,'#6eeee10b');g.fillStyle=pf;g.fill()
  g.beginPath();rows.forEach((r,i)=>{const y=yprob(r[4]);if(!Number.isFinite(y))return;i?g.lineTo(X(r[0]),y):g.moveTo(X(r[0]),y)});g.strokeStyle=aqua;g.lineWidth=2;g.shadowColor=aqua;g.shadowBlur=10;g.stroke();g.shadowBlur=0
  if(ref){g.beginPath();ref.data.forEach((r,i)=>{const y=yprob(r[4]);if(!Number.isFinite(y))return;i?g.lineTo(X(r[0]),y):g.moveTo(X(r[0]),y)});g.strokeStyle='#f4edffb8';g.lineWidth=1.3;g.setLineDash([5,5]);g.stroke();g.setLineDash([])}
  line(g,L,mid,R,mid,'#c3d8ef45')
  for(const [field,color] of [[2,blue],[3,pink]]){g.beginPath();let started=false;for(const r of rows){const v=r[field];if(!Number.isFinite(v)){started=false;continue}const x=X(r[0]),y=ywave(v);if(!started){g.moveTo(x,y);started=true}else g.lineTo(x,y)}g.strokeStyle=color;g.lineWidth=1.35;g.stroke()}
  const js=rows.map(r=>r[5]).filter(Number.isFinite),jmax=Math.max(1e-8,...js.map(Math.abs)),jy=bottom-10,jamp=Math.max(4,(bottom-mid)*.21);line(g,L,jy,R,jy,'#c3d8ef2c');g.beginPath()
  rows.forEach((r,i)=>{const v=r[5];if(!Number.isFinite(v))return;const x=X(r[0]),y=jy-clamp(v/jmax,-1,1)*jamp;i?g.lineTo(x,y):g.moveTo(x,y)});g.strokeStyle='#f3a9ff';g.lineWidth=1.25;g.stroke()
  label(g,'Re ψ',L,mid+16,blue,compact?10:11);label(g,'Im ψ',L+49,mid+16,pink,compact?10:11);label(g,'概率流 j',L,jy-jamp-5,'#f3a9ff',compact?9:10)
  const xp=X(s.probe),qv=w.at(s.probe),valid=qv&&Number.isFinite(qv[0]);label(g,valid?'ψ = '+format(qv[0],4)+(qv[1]<0?' − ':' + ')+format(Math.abs(qv[1]),4)+'i':'ψ = —',L,compact?50:36,violet,compact?11:15);g.setLineDash([3,5]);line(g,xp,top,xp,bottom,violet,1.2);g.setLineDash([])
  if(valid){const rho=qv[0]*qv[0]+qv[1]*qv[1];glow(g,xp,yprob(rho),19,violet,.68);point(g,xp,yprob(rho),4,violet)}
  g.setLineDash([3,6]);line(g,X(s.center),top,X(s.center),bot,gold,1);g.setLineDash([])
  if(solver===0){point(g,X(s.pos),zero,4,blue);label(g,'x₀',X(s.pos),zero+15,blue,10,'center')}
  if(solver===1&&w.box){g.setLineDash([2,5]);line(g,X(s.center-s.box),top,X(s.center-s.box),bottom,'#f5c86e80');line(g,X(s.center+s.box),top,X(s.center+s.box),bottom,'#f5c86e80');g.setLineDash([])}
  label(g,'t = '+format(w.t,4)+'　'+(solver===2?'stationary scattering':'ħ = m = 1'),R,H-12,'#9eb0c9',compact?9:11,'right');g.restore()
  const display=(v,n=4)=>Number.isFinite(v)?format(v,n):'—';put('mean',display(w.mean));put('sig',display(w.std));put('energy',display(w.E,6));put('norm',display(w.norm,7))
  put('right',solver===2?'—':Number.isFinite(w.right)?(100*w.right).toFixed(2)+'%':'—');put('dist',solver===2?'—':display(Math.abs(s.pos-s.center),3));put('flux',valid?display(qv[2],5):'—');put('qStep',w.g?format(w.g.dx,5):'解析')
  if(solver===2){put('qR',(100*w.Re).toFixed(3)+'%');put('qT',(100*w.Tr).toFixed(3)+'%')}
  put('qAlert',w.limited?'网格已达到内存预算，演化暂停。可增大波包初始宽度或缩短传播距离。':w.added?`自适应网格已扩展 ${w.added} 次，边缘概率尾部持续监测。`:'')
  put('qCaption','x = '+format(view,5)+(ref?' · tᵣ = '+format(ref.t):''))
 }
 on(window,'resize',()=>dirty=true)
 keys=k=>{if(k===' ')status(!running);if(k.toLowerCase()==='r')init();if(k==='ArrowLeft'||k==='ArrowRight')focus(view+(k==='ArrowLeft'?-1:1)*span*.12)}
 animate(dt=>{if(running&&dt>0){rem+=dt*s.speed/w.dt;const n=Math.floor(rem);rem-=n;if(n){w.step(n);dirty=true;if(w.limited)status(false)}}if(follow&&dirty){view=w.mean;sync()}if(dirty){draw();dirty=false}})
}

