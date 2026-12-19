function sandbox(){
 const {advance,mu}=Astro,cv=lab('05　/　N-BODY','引力沙盒',`
 ${select('setup',{star:'单星与行星',binary:'双星系统',three:'三体 · 8 字轨道',swarm:'小行星带'},'binary')}
 ${seg('tool',['发射','移动','改速度','移除'])}
 <p id="explain"></p>
 <div class="pair">${btn('go','开始','primary','play')}${btn('one','单步')}${btn('again','重置')}</div>
 ${range('stepRate','时间倍速',1,300,1,70,' 日/秒')}
 ${select('newMass',{planet:'地球质量',giant:'木星质量',dwarf:'0.1 个太阳质量',solar:'1 个太阳质量'},'planet')}
 <div class="pair">${btn('trail','清空轨迹')}${btn('undo','撤销')}</div>
 ${metrics({days:'已过时间',number:'天体数',err:'相对能量漂移',velocity:'选中天体速度'})}
 <div id="edit"><b id="btitle"></b>${range('logmass','质量 log₁₀(M/M☉)',-6,.7,.01,0)}
 <div class="pair">${btn('circular','设为圆轨道')}${btn('erase','删除天体')}</div></div>
 <div class="pair">${btn('saveSim','保存场景')}${btn('loadSim','读取场景')}</div>
 ${info('模拟规则','牛顿万有引力，平面点质量，距离单位 AU，时间单位日。使用速度 Verlet 积分，步长不超过 0.025 日，软化长度 0.001 AU。轨迹与物体显示半径为示意。接近碰撞时能量误差可能迅速增大，模型不模拟合并。圆轨道按钮按当前最重的另一颗天体设置瞬时相对速度。')}
 `,`<div class="topInfo"><div class="eyebrow">NEWTONIAN　/　2D</div><strong id="scenario"></strong><small id="gesture"></small></div><div class="stageFoot"><small>拖动发射 · 点击选中 · 滚轮缩放</small><div class="controls">${ib('minus','缩小','minus')}${ib('plus','放大','plus')}${ib('home','复位镜头','reset')}</div></div>`)
 let arr=[],day=0,play=false,active=0,tool=0,drag=null,speed=70,zoom=1,E0=1,history=[],pan=[0,0],base=1
 const colors=['#ffe0a9','#81c6ff','#72ecde','#f9966b','#bf95ff','#edf2ff']
 function add(m,x,y,u,v){arr.push({m,x,y,u,v,color:colors[arr.length%colors.length],tail:[]})}
 function energy(){let E=0;arr.forEach((a,i)=>{E+=a.m*(a.u*a.u+a.v*a.v)*.5;for(let j=0;j<i;j++){let b=arr[j];E-=mu*a.m*b.m/Math.sqrt((a.x-b.x)**2+(a.y-b.y)**2+1e-6)}});return E}
 function chooseBody(i){
  active=i;let b=arr[i];$('edit').hidden=!b
  if(!b)return
  setRange('logmass',Math.log10(b.m));put('btitle','天体 '+(i+1)+' · '+b.m.toPrecision(3)+' M☉')
 }
 function state(){return JSON.stringify({day,active,bodies:arr.map(({x,y,m,u,v,color})=>({x,y,m,u,v,color}))})}
 function record(){history.push(state());if(history.length>30)history.shift()}
 function load(s){let obj=JSON.parse(s);if(!Array.isArray(obj.bodies)||obj.bodies.length>60||obj.bodies.some(b=>![b.m,b.x,b.y,b.u,b.v].every(Number.isFinite)||b.m<=0))throw Error();day=obj.day;arr=obj.bodies.map(b=>({...b,tail:[]}));chooseBody(obj.active);E0=energy();playing(false)}
 function playing(v){play=v;$('go').innerHTML=icon(v?'pause':'play')+(v?'暂停':'开始')}
 function reset(){
  let key=$('setup').value;put('scenario',$('setup').selectedOptions[0].text)
  arr=[];day=0;zoom=1;pan=[0,0];history=[];playing(false)
  if(key==='binary'){let v=Math.sqrt(mu*.5);add(1,-.5,0,0,-v);add(1,.5,0,0,v);add(.000955,1.84,0,0,Math.sqrt(mu*2/1.84))}
  if(key==='star'){add(1,0,0,0,0);add(3.003e-6,1,0,0,Math.sqrt(mu))}
  if(key==='three'){
   let u=.466203685*Math.sqrt(mu),v=.43236573*Math.sqrt(mu)
   add(1,.97000436,-.24308753,u,v);add(1,-.97000436,.24308753,u,v);add(1,0,0,-2*u,-2*v)
  }
  if(key==='swarm'){add(1,0,0,0,0);const rand=random(728);for(let j=0;j<35;j++){
   let t=rand()*TAU,r=.65+rand()*1.31,v=Math.sqrt(mu/r)*(.95+.1*rand());add(1e-6,r*Math.cos(t),r*Math.sin(t),-v*Math.sin(t),v*Math.cos(t))
  }}
  E0=energy();chooseBody(arr.length-1)
 }
 function action(i){tool=i;put('explain',['从空白处按下并拖出速度箭头，松手创建天体。点选天体可调整质量。','按住已有天体移动位置，拖动空白区域平移镜头。','从已有天体拖出箭头，重设其速度。','点选天体即可移除，可撤销。'][i]);put('gesture',['拖出速度箭头','移动天体或平移镜头','拖动天体重定速度','点击移除'][i])}
 function erase(){if(active<0)return;record();arr.splice(active,1);chooseBody(arr.length-1);E0=energy()}
 function change(){chooseBody(active);E0=energy()}
 function walk(d){
  let n=Math.ceil(d/.025);if(!n)return
  advance(arr,d/n,n);day+=d
  for(let b of arr){b.tail.push([b.x,b.y]);if(b.tail.length>960)b.tail.shift()}
 }
 choose('tool',action);action(0);reset();$('setup').onchange=reset
 click('again',reset);click('go',()=>playing(!play));click('one',()=>{playing(false);walk(1)})
 click('undo',()=>history.length?load(history.pop()):note('暂时没有可撤销的操作'))
 click('trail',()=>arr.forEach(a=>a.tail=[]));click('erase',erase)
 click('circular',()=>{
  let b=arr[active],a=arr.filter(i=>i!==b).sort((a,b)=>b.m-a.m)[0]
  if(!a||!b)return note('至少需要两颗天体。')
  let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)
  if(d<.02)return note('请先把两颗天体分开。')
  record();let f=Math.sqrt(mu*(a.m+b.m)/d**3);b.u=a.u-dy*f;b.v=a.v+dx*f;change()
 })
 $('logmass').onpointerdown=record
 adjust('logmass',v=>{arr[active].m=10**v;change()});adjust('stepRate',v=>speed=v)
 click('saveSim',()=>{try{localStorage.setItem('astral-scene',state());note('已保存在本机浏览器。')}catch{note('浏览器禁止本地存储。')}})
 click('loadSim',()=>{try{record();load(localStorage.getItem('astral-scene'))}catch{note('没有可用的本地场景。')}})
 const mag=f=>zoom=clamp(zoom*f,.03,8)
 click('home',()=>{zoom=1;pan=[0,0]});click('plus',()=>mag(1.3));click('minus',()=>mag(.76))
 function pos(x,y){return [(x-cv.clientWidth*.5-pan[0])/base,(cv.clientHeight*.54+pan[1]-y)/base]}
 gesture(cv,{start:(x,y)=>{
  let [a,b]=pos(x,y),id=arr.findIndex(o=>Math.hypot(o.x-a,o.y-b)*base<19)
  if(id<0&&tool>1)return
  if(id>=0)chooseBody(id)
  if(tool===3){erase();return}
  drag={a,b,id,u:0,v:0,play};playing(false)
  if(id>=0&&tool===1)record()
 },move:(dx,dy,x,y)=>{
  if(!drag)return
  let [a,b]=pos(x,y)
  if(tool===1){
    if(drag.id<0){pan[0]+=dx;pan[1]+=dy;return}
    let obj=arr[drag.id];obj.x=a;obj.y=b;obj.tail=[];return
  }
  drag.u=(a-drag.a)*.042;drag.v=(b-drag.b)*.042
 },end:()=>{
  if(!drag)return
  let {id,a,b,u,v}=drag
  if(tool===0&&id<0){
   if(arr.length<60){record();add(({planet:3.003e-6,giant:.000955,dwarf:.1,solar:1})[$('newMass').value],a,b,u,v);chooseBody(arr.length-1)}
   else note('一个场景最多 60 颗天体。')
  }else if(tool===2&&id>=0){record();Object.assign(arr[id],{u,v})}
  if(!(id>=0&&!tool))change()
  playing(drag.play);drag=null
 },zoom:f=>{if(drag)playing(drag.play);drag=null;mag(f)}})
 function paint(){
  const {g,w,h}=canvas(cv,1.8);sky(g,w,h)
  base=Math.min(w,h)*zoom/4.6;const X=x=>w/2+x*base+pan[0],Y=y=>h*.54-y*base+pan[1]
  let len=10**Math.round(Math.log10(74/base));line(g,28,h-78,28+len*base,h-78,'#a2bed3');label(g,len+' AU',28,h-86)
  arr.forEach((b,i)=>{
   let x=X(b.x),y=Y(b.y),r=clamp(5+Math.log10(b.m*1e6)*1.6,4,22)
   g.beginPath();for(let p of b.tail)g.lineTo(X(p[0]),Y(p[1]));g.strokeStyle=b.color+'94';g.stroke()
   glow(g,x,y,r*4,b.color,b.m>.01?.85:.28);point(g,x,y,r,b.color);glow(g,x-r*.3,y-r*.3,r*.75,'#ffffff',.7)
   if(i===active){g.beginPath();g.arc(x,y,r+6,0,TAU);g.strokeStyle='#fff';g.stroke();label(g,'#'+(i+1),x,y+r+23,'#fff',12,'center')}
  })
  if(drag&&tool!==1){
   let {a,b,u,v}=drag;line(g,X(a),Y(b),X(a+u/.042),Y(b+v/.042),'#ffd89f',2);point(g,X(a+u/.042),Y(b+v/.042),4,'#ffdc99')
   label(g,(Math.hypot(u,v)*1731.46).toFixed(1)+' km/s',X(a),Y(b)-22,'#ffdea5',13)
  }
  put('days',day.toFixed(1)+' d');put('number',arr.length);put('err',Math.abs(E0)<1e-18?'—':Math.abs((energy()-E0)/E0).toExponential(2));put('velocity',arr[active]?(Math.hypot(arr[active].u,arr[active].v)*1731.46).toFixed(2)+' km/s':'—')
 }
 keys=k=>{if(k===' ')playing(!play)}
 let elapsed=0
 animate(dt=>{elapsed+=dt;if(elapsed>=.024){if(play)walk(elapsed*speed);paint();elapsed=0}})
}
