'use strict'
function hole9(){
 const metric=Scene10.values.kerr
 const M=location.hash.endsWith('/m87')?6500000000:4300000
 let cv=lab('KERR–NEWMAN　/　GEODESICS','旋转黑洞',
 '<div class="pair holeP9">'+[['人马座 A*',4300000],['M87*',6500000000],['天鹅座 X-1',21],['TON 618',66000000000]].map(([n,m])=>'<button data-bh="'+m+'">'+n+'</button>').join('')+'</div>'+ 
 '<p>度规模型（带电解只作数学基准）</p><div class="pair modelP9"><button data-model="schwarzschild">Schwarzschild</button><button data-model="kerr">Kerr</button><button data-model="rn">Reissner–Nordström</button><button data-model="kn">Kerr–Newman</button></div>'+
 seg('spectrum9',['热辐射','频移','偏振角'])+
 '<div class="pair">'+btn('runHole9','转动吸积盘')+btn('disk9','隐藏吸积盘')+'</div>'+
 '<div class="pair">'+btn('crit9','显示临界曲线')+btn('edgePreset9','正面观测')+'</div>'+
 range('spin9','自旋 a*',0,1,.001,metric.a??.72)+range('charge9','电荷 Q*',0,1,.001,0)+
 range('tilt9','视线倾角',1,179,.1,metric.i??78,'°')+range('mag9','放大倍率',.42,3,.01,.85)+
 range('light9','曝光',.1,5,.05,1)+range('mass9','质量',1,1e11,1,M,' M☉')+
 range('edr9','吸积率 Ṁ/Ṁᴇᴅᴅ',.0001,.3,.0001,.01)+
 '<div id="formula9"></div><p id="beam9"></p><p id="thermo9"></p>'+
 '<div class="pair"><button id="fetchShadow9">导出临界曲线</button><button id="snap9">导出图像</button></div>'+
 '<div class="modelLinks10"><a href="#scope/m=3">克尔几何 ↗</a><a href="#gr/light">光线偏折 ↗</a></div><a href="#gravity" class="btn">静态黑洞 · 偏折与引力钟 ↗</a><a href="#scope/fall" class="btn">径向自由落体 ↗</a>'+
 info('四种时空解','Schwarzschild 取 a*=Q*=0，Kerr 仅有自旋，Reissner–Nordström 仅有电荷，Kerr–Newman 同时有自旋与电荷。无视界边界由 a*²+Q*²≤1 判定。带电解保留为爱因斯坦–麦克斯韦方程的数学实验，普通天体黑洞预计会快速中和，不能把带电按钮解释成已观测黑洞。')+
 info('成像和假设','从远处观察，采用几何单位 G = c = M = 1。分离 Kerr–Newman 零测地线，以 Mino 时间进行四阶 Runge–Kutta 积分。在赤道首次穿过中性粒子顺行 ISCO 至 26 r_g 之间的薄盘时取样。用频移因子 g⁴ 修正总强度。四组天体快捷项只提供质量估计，度规模型按钮独立控制自旋和电荷。')+
 info('临界曲线与阴影','关闭吸积盘并打开临界曲线，比较光线追踪结果与球形光子轨道的解析边界。无自旋无电荷时，视界半径为 2 r_g，光子球半径为 3 r_g，远方阴影的冲击参数为 3√3 r_g。')+
 info('温度和颜色','以辐射效率 0.1 定义爱丁顿吸积率。温度用牛顿薄盘近似，σT⁴ = 3GMṀ(1−√(rᵢₙ/r))/(8πr³)。吸积盘、背景星空和相机泛光均为合成示意。色阶压缩用于比较温度，不能用来拟合实测光谱。')+
 info('如何读偏振图','用 Walker–Penrose 常数构造远场角度，色相随 2χ 变化。发射方向取盘法线投影，偏振度用散射大气近似 p = 0.1171(1−μ)/(1+3.582μ)。Q/I = p cos 2χ，U/I = p sin 2χ。未包含等离子体的法拉第旋转和吸收。角度以未滚转屏幕为准。'),
 '<canvas id="outline9" style="pointer-events:none"></canvas><div class="topInfo"><div id="knLabel" class="eyebrow"></div><strong id="knTitle"></strong><small id="knNote"></small></div><div class="stageFoot"><small id="knStage"></small><button id="restore9">重置视角</button></div>')
 let shader=null,renderer=null,roll=0,t=0,mode=0,spin=false,disk=true,dirty=true,finish=0,clock=0,actual=null,thermal=null,outline=false,precise=false,needsRays=true,selected=null
 try{shader=lensGPU9(cv)}catch(e){console.warn(e.message);let next=cv.cloneNode();cv.replaceWith(next);cv=next}
 renderer=shader||lensCPU9(cv)
 const read=k=>+$(k+'9').value
 const args=quality=>({a:read('spin'),q:read('charge'),elev:read('tilt')*Math.PI/180,zoom:read('mag'),exposure:read('light'),roll,mode,edge:1/actual.plus,innerR:disk?actual.isco:0,t,quality,T0:thermal.T0,rate:read('edr')})
 function curve(){
   return KN9.critical(read('spin'),read('charge'),read('tilt')*Math.PI/180,560)
 }
 function drawOverlay(){
   const {g,w,h}=canvas($('outline9'))
   if(!actual||!w||!h)return
   if(outline){
     const pts=curve(),k=Math.min(w,h)*read('mag')/23,co=Math.cos(roll),sn=Math.sin(roll)
     g.save();g.translate(w/2,h/2)
     g.beginPath()
     for(let [a,b] of pts)g.lineTo(k*(co*a+sn*b),k*(sn*a-co*b))
     g.closePath();g.strokeStyle='#071826d9';g.lineWidth=3.4;g.stroke()
     g.lineWidth=1.3;g.strokeStyle='#64ffde';g.setLineDash([6,3]);g.stroke()
     g.restore()
     const X=pts.map(v=>v[0]),Y=pts.map(v=>v[1])
     label(g,'Δα  '+(Math.max(...X)-Math.min(...X)).toFixed(4)+' r_g   /   Δβ  '+(Math.max(...Y)-Math.min(...Y)).toFixed(4)+' r_g',w/2,h*.86,'#75ead2',w<560?11:14,'center')
   }
   if(selected){
     let [x,y,header,more]=selected
     g.beginPath();g.arc(x,y,7,0,TAU);g.strokeStyle='#e3c288';g.lineWidth=1.3;g.stroke()
     const sz=w<580?11:13
     g.font=sz+'px Segoe UI'
     let W=Math.min(w-14,Math.max(...[header,more].map(v=>g.measureText(T(v)).width))+32)
     const left=clamp(x+12,7,w-W-7),top=y>h*.5?Math.max(8,y-72):Math.min(y+16,h-62)
     g.beginPath();g.roundRect(left,top,W,54,9);g.fillStyle='#061021ec';g.fill();g.strokeStyle='#e1b5776e';g.stroke()
     label(g,header,left+12,top+20,'#ffdc9f',sz)
     label(g,more,left+12,top+40,'#97e4de',sz)
   }
 }
 function update(retrace=true){
  const a=read('spin'),q=read('charge'),mass=read('mass'),g=KN9.metric(a,q)
  if(!q){metric.a=a;metric.i=read('tilt')}
  const rg=mass*1.32712440018e20/299792458**2/1000
  actual=g;dirty=true;cv.style.visibility=g?'visible':'hidden'
  if(retrace===true||!g){needsRays=true;precise=false}
  thermal=g?KN9.diskScale(mass,read('edr'),g.isco):null
  put('knLabel',shader?'WEBGL 2　/　RK4':'CPU　/　RK4')
  put('knTitle',g?(a?q?'Kerr–Newman':'Kerr':q?'Reissner–Nordström':'Schwarzschild'):'超极限 · 无实视界')
  put('knNote',g?['薄盘 · 热色示意','红色为低频侧　蓝色为高频侧','偏振角 χ　·　180° 周期'][mode]:'请调低自旋或电荷，使 a*² + Q*² ≤ 1。')
  put('formula9',g?'r₊ = '+(rg*g.plus).toPrecision(7)+' km　·　'+(g.minus?'r₋ = '+(rg*g.minus).toPrecision(7)+' km':'无独立内视界')+'　·　ISCO = '+g.isco.toFixed(4)+' r_g':'超极限 · 无实视界')
  put('knStage',g?'1 r_g = '+rg.toPrecision(5)+' km　·　GM/c³ = '+(rg/299792.458).toPrecision(4)+' s':'')
  put('beam9','拖动视角或点按画面，追踪单条光线。')
  put('thermo9',g?'Ṁ = '+thermal.mdot.toPrecision(4)+' kg/s　·　Tₘₐₓ ≈ '+thermal.Tmax.toPrecision(5)+' K':'')
  for(let k of ['fetchShadow9','snap9','crit9'])$(k).disabled=!g
  selected=null;drawOverlay()
 }
 for(let k of ['spin','charge','mag','tilt'])bind9(k+'9',()=>{update();modelSelect()})
 for(let k of ['light','edr'])bind9(k+'9',()=>update(false))
 function massSelect(){
   for(let b of all('[data-bh]'))b.classList.toggle('primary',+b.dataset.bh===read('mass'))
 }
 const modelValues={schwarzschild:[0,0],kerr:[.7,0],rn:[0,.7],kn:[.6,.45]}
 function modelSelect(){for(const b of all('[data-model]'))b.classList.toggle('primary',Math.abs(+b.dataset.a-read('spin'))<1e-5&&Math.abs(+b.dataset.q-read('charge'))<1e-5)}
 for(const b of all('[data-model]')){const [a,q]=modelValues[b.dataset.model];b.dataset.a=a;b.dataset.q=q;b.onclick=()=>{setRange('spin9',a);setRange('charge9',q);update();modelSelect()}}
 for(let b of all('[data-bh]'))b.onclick=()=>{setRange('mass9',b.dataset.bh);massSelect();update(false)}
 bind9('mass9',()=>{update(false);massSelect()})
 choose('spectrum9',i=>{mode=i;update(false)})
 click('restore9',()=>{roll=0;setRange('mag9',.85);setRange('tilt9',78);put('edgePreset9','正面观测');update()})
 click('disk9',()=>{disk=!disk;put('disk9',disk?'隐藏吸积盘':'显示吸积盘');update()})
 click('crit9',()=>{outline=!outline;put('crit9',outline?'隐藏临界曲线':'显示临界曲线');drawOverlay()})
 click('edgePreset9',()=>{const face=read('tilt')!==1;setRange('tilt9',face?1:78);roll=0;put('edgePreset9',face?'斜面观测':'正面观测');update()})
 click('runHole9',()=>{spin=!spin;put('runHole9',spin?'暂停吸积盘':'转动吸积盘');dirty=true})
 if(!shader){$('runHole9').disabled=true;put('runHole9','CPU 静帧')}
 click('fetchShadow9',()=>{if(actual)saveData('Kerr-Newman-critical.csv','alpha_rg,beta_rg,spherical_radius_rg\n'+curve().map(p=>p.join(',')).join('\n'))})
 click('snap9',()=>{
   if(!actual)return
   if(dirty||(!shader&&cv.dataset.complete!=='1')){note('图像仍在计算，请稍候。');return}
   const out=document.createElement('canvas');out.width=cv.width;out.height=cv.height
   const g=out.getContext('2d');g.drawImage(cv,0,0);g.drawImage($('outline9'),0,0,cv.width,cv.height)
   out.toBlob(blob=>{if(!blob)return
     const a=document.createElement('a');a.download='Astral-X-black-hole.png';a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
   })
 })
 gesture(cv,{move:(x,y)=>{roll+=x*.004;setRange('tilt9',read('tilt')+y*.22);update()},zoom:f=>{setRange('mag9',read('mag')*f);update()},tap:(x,y)=>{
  if(!actual)return
  let o=args(.035),f=23/(Math.min(cv.clientWidth,cv.clientHeight)*o.zoom),u=(x-cv.clientWidth/2)*f,v=(cv.clientHeight/2-y)*f
  let result=KN9.trace(u*Math.cos(roll)-v*Math.sin(roll),v*Math.cos(roll)+u*Math.sin(roll),o.a,o.q,o.elev,o.innerR,.018)
  let header=result.kind==='disk'?'r = '+result.r.toFixed(3)+' r_g　g = '+result.g.toFixed(4):result.kind==='capture'?'射入视界':result.kind==='sky'?'射向远方星空':'临界附近，未收敛'
  let more=result.kind==='disk'?'χ = '+((result.chi*180/Math.PI+180)%180).toFixed(1)+'°　p = '+(result.degree*100).toFixed(2)+'%':(result.steps||1800)+'　RK4'
  let detail=result.kind==='disk'?'　Q/I = '+result.Q.toFixed(4)+'　U/I = '+result.U.toFixed(4)+'　gT ≈ '+(result.g*thermal.temperature(result.r)).toPrecision(4)+' K':''
  put('beam9',header+'　·　'+more+detail)
  selected=[x,y,header,more];drawOverlay()
 }})
 on(window,'resize',()=>update())
 massSelect();modelSelect();update()
 animate((dt,time)=>{
   if(!actual)return
   if(spin){t+=dt*6;if(time-clock>.045)dirty=true}
   let full=!needsRays&&finish>0&&time>=finish&&(!spin||shader?.cached)
   if(!dirty&&!full)return
   if(needsRays||spin&&!shader?.cached){finish=time+.26;precise=false}
   if(full){finish=0;precise=true}
   let w=cv.clientWidth,h=cv.clientHeight
   if(!w||!h)return
   const ratio=Math.min(precise?2:1,Math.sqrt((shader?precise?1950000:202000:precise?137000:19000)/(w*h)))
   const W=Math.max(1,Math.round(w*ratio)),H=Math.max(1,Math.round(h*ratio))
   renderer(W,H,args(precise?.044:.104));dirty=false;needsRays=false;clock=time
   cv.dataset.quality=precise?'settled':'preview'
 })
}
function fall9(){
 const cv=lab('SCHWARZSCHILD　/　E = 1','自由落体',seg('fallMode9',['侧视图','下落者视角'],1)+range('fallM9','黑洞质量',1,1e10,1,10,' M☉')+range('fallR9','起始半径',3,30,.1,9,' r_g')+range('fallT9','固有时进度',0,100,.01,0,' %')+'<div class="pair">'+btn('fallPlay9','开始下落')+btn('fallReset9','复位')+'</div><p id="fallOut9"></p><p>从无穷远静止释放的无角动量质点。画面从选定半径开始，按下落者固有时推进。虚线为 r = 2 r_g。</p><p>dr/dτ = −√(2/r)　·　r(τ) = [r₀³ᐟ² − 3τ/√2]²ᐟ³</p><p>以 GM/c³ 为时间单位。适用无自旋黑洞，忽略潮汐破坏。下落者视角用局部正交标架和零测地线反推背景天球，α 表示黑暗区域的角半径。背景星点与频移着色为示意，拖动可滚转。</p><a href="#gravity/kn">返回黑洞成像 ↗</a>')
 let run=false,t=0,seat=true,angle=0,old='',skyview=cabin9()
 choose('fallMode9',i=>{seat=i===1;old=''})
 gesture(cv,{move:(x,y)=>{angle+=x*.009;old=''}})
 on(window,'resize',()=>old='')
 on(window,'languagechange',()=>old='')
 for(let k of ['fallM9','fallR9','fallT9'])bind9(k,()=>t=+$('fallT9').value/100)
 click('fallPlay9',()=>{if(t>=1)t=0;run=!run;put('fallPlay9',run?'暂停':'开始下落')})
 click('fallReset9',()=>{t=0;run=false;put('fallPlay9','开始下落')})
 animate(dt=>{
 if(run){t=clamp(t+dt*.082);if(t>=1){run=false;put('fallPlay9','再次下落')}}
 if(run||document.activeElement!==$('num_fallT9'))setRange('fallT9',100*t)
 let sec=+$('fallM9').value*4.925490947e-6,r0=+$('fallR9').value,r=r0*(1-t)**(2/3),T=Math.SQRT2/3*r0**1.5
 const sign=[t,sec,r0,seat,angle].join()
 if(old===sign)return
 old=sign
 let {g,w,h}=canvas(cv)
 if(seat)skyview(g,w,h,r,angle)
 else{
 sky(g,w,h);let x=w*.48,y=h/2,S=Math.min(w,h)*.42/r0
 glow(g,x,y,5*S,'#ff7945',.54);point(g,x,y,2*S,'#000')
 g.setLineDash([5,5]);g.strokeStyle='#ffc591';g.beginPath();g.arc(x,y,2*S,0,TAU);g.stroke()
 line(g,x,y,x+r0*S,y,'#a7cee4');g.setLineDash([])
 point(g,x+r*S,y,6,'#71e4ec')
 label(g,'r = '+r.toFixed(3)+' r_g',x,y-2*S-38,'#ffe6ad',17,'center')
 }
 put('fallOut9','τ = '+(sec*t*T).toPrecision(5)+' s　·　'+(r<=0?'到达奇点，经典模型终止':r<=2?'已越过视界，剩余固有时 '+(sec*(1-t)*T).toPrecision(4)+' s':'到视界还需 '+(sec*Math.SQRT2/3*(r**1.5-2**1.5)).toPrecision(5)+' s'))
 })
}


