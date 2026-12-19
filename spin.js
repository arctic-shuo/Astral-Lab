'use strict'
function spin(view){
 const angle={prepTheta:0,prepPhi:0,axisTheta:90,axisPhi:0},N0=1200
 let shots=N0,mode=0,filter='all',ensemble=[],prepared=[0,0,1],routeIndex=0,routeRecords=[],lastPlus=0,lastMinus=0,clock=0,dirty=true,drag=false,viewYaw=-.48,viewPitch=.35,history=[],trails=[],currentAxis=[1,0,0],currentTitle='X'
 const names=['X','Y','Z'],axes={X:[1,0,0],Y:[0,1,0],Z:[0,0,1]},axisLabels={X:'X 轴',Y:'Y 轴',Z:'Z 轴'}
 const cv=lab('04　/　QUANTUM　·　SPIN','斯特恩–盖拉赫实验',`
  ${seg('spinMode',['分束测量','连续测量'])}
  <p>制备一个自旋 1/2 量子态，选择测量方向，观察离散的两束与探测计数。</p>
  <h3>入射自旋态</h3>
  ${range('prepTheta','极角 θ',0,180,1,0,'°')}${range('prepPhi','方位角 φ',0,360,1,0,'°')}
  <div class="pair">${btn('spinPrepare','制备此态','primary')}${btn('spinReset','复位')}</div>
  <h3>测量轴 n̂</h3>
  ${seg('axisPreset',['X','Y','Z'])}
  ${range('axisTheta','极角 θₙ',0,180,1,90,'°')}${range('axisPhi','方位角 φₙ',0,360,1,0,'°')}
  ${range('spinShots','入射样本数',1,5000,1,N0,' 个')}
  <label class="spinSelect">后续分析器保留<select id="spinFilter" class="wide"><option value="all">+ 与 − 两束</option><option value="plus">仅 +ħ/2 束</option><option value="minus">仅 −ħ/2 束</option></select></label>
  <div class="pair">${btn('spinMeasure','通过分析器','primary')}${btn('spinRoute','运行 Z → X → Z')}</div>
  <div class="pair">${btn('spinNext','连续路线下一步')}${btn('spinRouteReset','重置路线')}</div>
  <h3>Born 概率与探测</h3>
  ${metrics({spinProb:'Pₙₑₓₜ (+)',spinPol:'入射极化量 ⟨σ⟩',spinN:'Nᵢₙ',spinPass:'透过分析器'})}
  ${metrics({spinPlus:'探测 +ħ/2',spinMinus:'探测 −ħ/2'})}
  <p id="spinStatus" aria-live="polite"></p><ol class="spinHistory" id="spinHistory"></ol>
  ${info('自旋投影与实验','自旋 1/2 沿任意选定方向 n̂ 的测量本征值为 Sₙ = ±ħ/2。自旋平方为 S² = 3ħ²/4，Bloch 球箭头表示量子态的极化方向，并非电子像小球那样自转。对纯态极化向量 r，P(±) = [1 ± r·n̂]/2。连续测量 Z → X → Z 会显示不对易测量带来的重新分布。')}
  ${info('真实装置与示意边界','历史上的斯特恩–盖拉赫实验使用中性银原子束，在非均匀磁场中按磁矩分成两束。单个自由电子带电，会受洛伦兹力偏转。本实验把它画成理想自旋 1/2 粒子束，并以银原子装置作经典参照。轨迹和探测点为教学示意，统计服从 Born 规则。磁力方向以 Fₙ ∝ μₙ ∂B/∂n 标示。')}
  <p class="spinEquation">S² = ¾ħ²　·　Sₙ = ±½ħ</p>
 `,`<div class="topInfo spinTop"><div class="eyebrow">A QUANTUM MEASUREMENT</div><strong id="spinHeadline">一个自旋，两个结果</strong><small id="spinSub">拖动 Bloch 球旋转视角 · 改变测量方向，比较统计</small></div>
 <div class="stageFoot"><small id="spinCaption">理想自旋 1/2 分束示意</small><div class="controls">${btn('spinRunStage','通过分析器','primary','play')}</div></div>`)
 const rad=x=>x*Math.PI/180,vec=(theta,phi)=>[Math.sin(rad(theta))*Math.cos(rad(phi)),Math.sin(rad(theta))*Math.sin(rad(phi)),Math.cos(rad(theta))]
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
 const norm=a=>{const n=Math.hypot(...a)||1;return a.map(x=>x/n)}
 function avg(){if(!ensemble.length)return [0,0,0];let a=[0,0,0];for(const p of ensemble)for(let i=0;i<3;i++)a[i]+=p[i];return a.map(x=>x/ensemble.length)}
 function probability(){return clamp((1+dot(avg(),currentAxis))/2,0,1)}
 function resetParticles(){prepared=vec(angle.prepTheta,angle.prepPhi);ensemble=Array.from({length:shots},()=>prepared.slice());lastPlus=lastMinus=0;routeIndex=0;routeRecords=[];history=[];trails=[];put('spinStatus','');currentAxis=vec(angle.axisTheta,angle.axisPhi);currentTitle=axisName(currentAxis);dirty=true;update()}
 function axisName(v){for(const k of names){const q=dot(v,axes[k]);if(Math.abs(q)>1-1e-12)return (q<0?'−':'')+k}return 'n̂'}
 function setAxis(k){angle.axisTheta=k==='Z'?0:k==='X'||k==='Y'?90:angle.axisTheta;angle.axisPhi=k==='Y'?90:0;currentAxis=vec(angle.axisTheta,angle.axisPhi);currentTitle=k;setRange('axisTheta',angle.axisTheta);setRange('axisPhi',angle.axisPhi);dirty=true;update()}
 function countsHTML(){const rows=history.slice(-6).reverse().map(r=>`<li><b>${r.title}</b><span>+ ${r.plus}　− ${r.minus}</span><small>${r.text}</small></li>`).join('');$('spinHistory').innerHTML=rows||'<li class="empty">等待测量。每次记录保留离散计数和期望值。</li>'}
 function update(){
  Array.from($('axisPreset').children).forEach((el,i)=>el.classList.toggle('on',names[i]===currentTitle));const p=probability(),pol=Math.hypot(...avg()),plus=$('spinPlus'),minus=$('spinMinus')
  put('spinProb',ensemble.length?(100*p).toFixed(2)+'%':'—');put('spinPol',pol.toFixed(3));put('spinN',String(lastPlus+lastMinus||ensemble.length));put('spinPass',String(ensemble.length))
  put('spinPlus',String(lastPlus));put('spinMinus',String(lastMinus))
  plus.parentElement.classList.toggle('spinHot',!!lastPlus);minus.parentElement.classList.toggle('spinHot',!!lastMinus)
  put('spinHeadline',mode?'连续测量会怎样？':'一个自旋，两个结果')
  put('spinSub',mode?'沿 Z → X → Z 逐次测量，观察统计如何改变。':'拖动 Bloch 球旋转视角 · 改变测量方向，比较统计')
  put('spinCaption','S'+currentTitle+' = ±ħ/2　·　Nₒᵤₜ = '+ensemble.length)
  countsHTML();dirty=true
 }
 function sampleOne(axis){
  const incoming=ensemble,passed=[],plusCount=0
  let pplus=0,minusCount=0
  const pavg=incoming.length?(()=>{let a=[0,0,0];for(const p of incoming)for(let j=0;j<3;j++)a[j]+=p[j]/incoming.length;return a})():[0,0,0]
  const expected=clamp((1+dot(pavg,axis))/2,0,1)
  for(const state of incoming){const plus=Math.random()<clamp((1+dot(state,axis))/2,0,1);if(plus)pplus++;else minusCount++
   if(filter==='all'||filter===(plus?'plus':'minus'))passed.push(plus?axis.slice():axis.map(x=>-x))
  }
  ensemble=passed;lastPlus=pplus;lastMinus=minusCount
  if(names.includes(axisName(axis)))setAxis(axisName(axis));const title=axisName(axis),record={title,plus:pplus,minus:minusCount,text:`P(+)= ${incoming.length?(100*expected).toFixed(1):'—'}%　·　Nₒᵤₜ ${passed.length}/${incoming.length}`};history.push(record)
  const pool=Array.from({length:Math.min(72,pplus+minusCount)},(_,i)=>({sign:(i+.5)/Math.min(72,incoming.length)<pplus/incoming.length?1:-1,seed:Math.random(),born:clock+Math.random()*.72}))
  trails=pool
  currentAxis=axis.slice();currentTitle=title
  return record
 }
 function measure(){if(!ensemble.length)return note('N = 0');const axis=vec(angle.axisTheta,angle.axisPhi),rec=sampleOne(axis);put('spinStatus',rec.title+'　+ħ/2 × '+rec.plus+'　−ħ/2 × '+rec.minus+'　'+rec.text);update()}
 function axisByName(k){return axes[k].slice()}
 function startRoute(){
  filter=$('spinFilter').value;prepared=vec(angle.prepTheta,angle.prepPhi);ensemble=Array.from({length:shots},()=>prepared.slice());history=[];routeRecords=[];routeIndex=0
  const recs=[];for(const k of ['Z','X','Z']){const r=sampleOne(axisByName(k));recs.push({...r,title:k})}
  routeRecords=recs;routeIndex=3
  put('spinStatus','Z → X → Z　·　'+recs.map(r=>r.plus+'/'+r.minus).join(' → '));update()
 }
 function nextRoute(){
  if(!routeIndex||routeIndex>=3){filter=$('spinFilter').value;prepared=vec(angle.prepTheta,angle.prepPhi);ensemble=Array.from({length:shots},()=>prepared.slice());history=[];routeRecords=[];routeIndex=0}
  filter=$('spinFilter').value;const k=['Z','X','Z'][routeIndex],rec=sampleOne(axisByName(k));routeRecords.push(rec);routeIndex++
  put('spinStatus',routeIndex+'/3　·　'+k+'　'+rec.text);update()
 }
 choose('spinMode',i=>{mode=i;put('spinRunStage',i?'运行下一步':'通过分析器');put('spinStatus',i?'Z → X → Z':'');update()})
 choose('axisPreset',i=>setAxis(['X','Y','Z'][i]))
 for(const k of ['prepTheta','prepPhi','axisTheta','axisPhi'])adjust(k,v=>{angle[k]=v;if(k==='prepTheta'||k==='prepPhi'){resetParticles();return}currentAxis=vec(angle.axisTheta,angle.axisPhi);currentTitle=axisName(currentAxis);update()})
 adjust('spinShots',v=>{shots=v;resetParticles()})
 $('spinFilter').onchange=()=>{filter=$('spinFilter').value;dirty=true}
 click('spinPrepare',resetParticles);click('spinReset',()=>{shots=N0;setRange('spinShots',shots);filter=$('spinFilter').value='all';angle.prepTheta=0;angle.prepPhi=0;angle.axisTheta=90;angle.axisPhi=0;for(const k of Object.keys(angle))setRange(k,angle[k]);$('axisPreset').children[0].click();resetParticles();put('spinStatus','已复位为 +z 输入态。')})
 click('spinMeasure',measure);click('spinRunStage',()=>mode?nextRoute():measure());click('spinRoute',startRoute);click('spinNext',nextRoute)
 click('spinRouteReset',resetParticles)
 const sphere=()=>{const W=cv.clientWidth,H=cv.clientHeight,R=Math.min(W*.17,H*.235,142);return {cx:W*.75,cy:H*.30,R}}
 function draw(){
  const {g,w:W,h:H}=canvas(cv),compact=W<620,{cx,cy,R}=sphere(),sy=H*.64,x0=W*.11,xm=W<620?W*.42:W*.49,xd=W<620?W*.72:W*.84,spread=Math.min(H*.19,W*.16),axis=currentAxis,pol=avg(),tickColor='#a9bfd451'
  const proj=v=>{const y1=v[1]*Math.cos(viewYaw)+v[0]*Math.sin(viewYaw),x1=v[0]*Math.cos(viewYaw)-v[1]*Math.sin(viewYaw),z1=v[2]*Math.cos(viewPitch)-y1*Math.sin(viewPitch),y2=v[2]*Math.sin(viewPitch)+y1*Math.cos(viewPitch);return [cx+R*(x1*.88-y2*.30),cy-R*(z1*.92+y2*.12)]}
  const mix=(a,b,t)=>a+(b-a)*t
  g.save();const bg=g.createRadialGradient(W*.45,H*.45,5,W*.48,H*.5,Math.max(W,H)*.85);bg.addColorStop(0,'#12213a');bg.addColorStop(.52,'#080f1c');bg.addColorStop(1,'#03060d');g.fillStyle=bg;g.fillRect(0,0,W,H)
  const rand=random(927);for(let i=0;i<310;i++){let x=rand()*W,y=rand()*H,a=.12+rand()*.48;g.globalAlpha=a;point(g,x,y,.35+rand()*.8,['#adcaff','#fff0d7','#b9dcff'][i%3])}g.globalAlpha=1
  // Bloch sphere and its coordinate axes.
  let sph=g.createRadialGradient(cx-R*.35,cy-R*.42,R*.03,cx,cy,R*1.25);sph.addColorStop(0,'#294664a8');sph.addColorStop(.72,'#14243896');sph.addColorStop(1,'#0c142033');point(g,cx,cy,R,sph)
  g.beginPath();g.ellipse(cx,cy,R,R*.36,-.16,0,Math.PI*2);g.strokeStyle='#a5c7e756';g.lineWidth=1;g.stroke()
  g.beginPath();g.ellipse(cx,cy,R*.48,R,0,0,Math.PI*2);g.strokeStyle='#a5c7e74b';g.stroke()
  const o=proj([0,0,0]);for(const [name,v,col] of [['X',[1,0,0],'#ffb98e'],['Y',[0,1,0],'#b99cff'],['Z',[0,0,1],'#7fe8df']]){let q=proj(v),m=proj(v.map(x=>-x));line(g,m[0],m[1],q[0],q[1],tickColor,1);label(g,name,q[0]+5,q[1]-4,col,compact?10:12)}
  // The Bloch vector represents the ensemble's quantum polarization.
  let rp=proj(pol),np=proj(axis);line(g,o[0],o[1],rp[0],rp[1],'#65f0dc',3);glow(g,rp[0],rp[1],12,'#65f0dc',.9);point(g,rp[0],rp[1],4,'#d8fff8')
  g.setLineDash([4,4]);line(g,o[0],o[1],np[0],np[1],'#d1a9ff',1.7);g.setLineDash([]);point(g,np[0],np[1],4,'#dfc7ff')
  label(g,compact?'':'BLOCH SPHERE',cx,cy-R-18,'#f1d4a7',compact?9:11,'center');label(g,'|⟨σ⟩| = '+Math.hypot(...pol).toFixed(3),compact?W*.21:cx,compact?H*.42:cy+R+21,'#b9d7ea',compact?9:11,'center')
  // Source, shaped pole pieces, nonuniform field and split trajectories.
  const yplus=sy-spread*.76,yminus=sy+spread*.76,magW=Math.min(122,W*.16),left=xm-magW*.57,right=xm+magW*.57
  const drawPath=(sign)=>{const yy=sign>0?yplus:yminus,enabled=filter==='all'||filter===(sign>0?'plus':'minus');g.save();g.globalAlpha=enabled?.9:.19;g.beginPath();g.moveTo(x0,sy);g.lineTo(left,sy);g.bezierCurveTo(xm,sy,xm,yy,right,yy);g.lineTo(xd,yy);g.strokeStyle=sign>0?'#6ce6dc':'#c39cff';g.lineWidth=enabled?2.2:1.2;g.stroke();g.restore()}
  drawPath(1);drawPath(-1)
  // Field arrows across the pole gap indicate the gradient direction.
  for(let i=0;i<5;i++){const x=left+10+(right-left-20)*i/4;line(g,x,sy-spread*.21,x,sy+spread*.21,'#77a9e366',1);line(g,x,sy-spread*.21,x-3,sy-spread*.21+6,'#77a9e366',1);line(g,x,sy+spread*.21,x-3,sy+spread*.21-6,'#77a9e366',1)}
  const pole=(pts,fill,stroke)=>{g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);g.closePath();g.fillStyle=fill;g.fill();g.strokeStyle=stroke;g.lineWidth=1;g.stroke()}
  pole([[left-17,sy-spread*.39],[right+8,sy-spread*.39],[right-18,sy-spread*.13],[left-17,sy-spread*.13]],'#263b58','#7493b5');pole([[left-17,sy+spread*.13],[right-18,sy+spread*.13],[right+8,sy+spread*.39],[left-17,sy+spread*.39]],'#412d54','#a889ca')
  label(g,'N',right-18,sy-spread*.2,'#d8eaff',compact?9:12,'center');label(g,'S',right-18,sy+spread*.31,'#ead5ff',compact?9:12,'center')
  g.save();g.shadowColor='#f2d19c';g.shadowBlur=14;point(g,x0,sy,11,'#ffd59e');g.shadowBlur=0;point(g,x0,sy,4,'#fff2d5');g.restore()
  label(g,compact?'s = ½':'自旋 1/2 粒子源',x0,sy+23,'#d5e2f1',compact?9:11,'center');label(g,'∇B',xm,sy-spread*.48,'#9fc6ff',compact?10:12,'center');label(g,compact?'SG':'非均匀磁场',xm,sy+spread*.49,'#9eb2cc',compact?9:11,'center')
  // Detector plate and two discrete spots.
  g.fillStyle='#8197b329';g.fillRect(xd-4,sy-spread*1.12,8,spread*2.24);g.strokeStyle='#94adc65c';g.strokeRect(xd-4,sy-spread*1.12,8,spread*2.24)
  for(const [sign,y,col,count,labelText] of [[1,yplus,'#72eee0',lastPlus,'+ħ/2'],[-1,yminus,'#d0acff',lastMinus,'−ħ/2']]){
   const enabled=filter==='all'||filter===(sign>0?'plus':'minus');g.save();g.globalAlpha=count?1:.24;glow(g,xd,y,Math.max(17,Math.min(46,8+Math.log2(count+1)*7)),col,.7);point(g,xd,y,5,col);g.globalAlpha=1;label(g,labelText,xd+14,y-5,col,compact?10:13);if(lastPlus+lastMinus)label(g,String(count),xd+14,y+12,'#e6edf7',compact?9:11);g.restore()
  }
  // Traveling detected atoms make the two allowed outcomes easy to follow.
  for(const q of trails){let age=clock-q.born;if(age<0||age>1.7)continue;let t=age/1.7,x=mix(x0,xd,t),target=q.sign>0?yplus:yminus,bend=clamp((x-left)/(right-left),0,1),y=mix(sy,target,bend*bend*(3-2*bend))+(q.seed-.5)*5;glow(g,x,y,6,q.sign>0?'#78eee1':'#ceaeff',.75);point(g,x,y,1.8,'#fff')}
  const cosine=dot(pol,axis),pcalc=(1+cosine)/2
  label(g,'⟨σ⟩ · n̂ = '+cosine.toFixed(3),W-26,H*.055,'#d5dff0',compact?10:13,'right')
  label(g,ensemble.length?'P(+) = '+(100*pcalc).toFixed(1)+'%':'N = 0',W-26,H*.055+19,'#b6d0dc',compact?9:11,'right')
  if(compact)label(g,'Sₙ = ±ħ/2',W*.21,H*.35,'#ffe3b6',16,'center');if(!compact){label(g,'Sₙ = ±ħ/2',W*.065,H*.33,'#fff1d6',Math.min(W*.05,50));label(g,'mₛ = ±½     ·     ħ = h / 2π',W*.065,H*.39,'#b0cde1',17);label(g,'P(+) = (1 + r · n̂) / 2',W*.065,H*.44,'#8bdad8',15)}
  if(mode){const y=compact?H*.19:Math.max(105,H*.16),x=W*.06;g.save();g.globalAlpha=.9;for(let i=0;i<3;i++){const xx=x+i*(W*.105),bw=Math.min(W*.09,68),active=i<routeIndex;g.beginPath();g.moveTo(xx+8,y);g.lineTo(xx+bw-8,y);g.quadraticCurveTo(xx+bw,y,xx+bw,y+8);g.lineTo(xx+bw,y+16);g.quadraticCurveTo(xx+bw,y+24,xx+bw-8,y+24);g.lineTo(xx+8,y+24);g.quadraticCurveTo(xx,y+24,xx,y+16);g.lineTo(xx,y+8);g.quadraticCurveTo(xx,y,xx+8,y);g.closePath();g.fillStyle=active?'#31425a':'#111a28';g.fill();g.strokeStyle=i===routeIndex-1?'#ffd49b':'#65789155';g.stroke();label(g,['Z','X','Z'][i],xx+bw/2,y+16,active?'#ffe2b4':'#91a5bd',10,'center');if(i<2)label(g,'→',xx+bw+8,y+16,'#aec6df',11)}g.restore()}
  if(trails.some(q=>clock-q.born<1.7))dirty=true
  g.restore()
 }
 gesture(cv,{start:(x,y)=>{const q=sphere();drag=Math.hypot(x-q.cx,y-q.cy)<q.R*1.5},move:(dx,dy)=>{if(drag){viewYaw+=dx*.009;viewPitch=clamp(viewPitch+dy*.008,-1.15,1.15);dirty=true}},end:()=>{drag=false}})
 on(window,'resize',()=>dirty=true);keys=k=>{if(k===' '||k==='Enter'){mode?nextRoute():measure();return}if(k.toLowerCase()==='r')resetParticles()}
 resetParticles();animate((dt,t)=>{clock=t;if(dirty){dirty=false;draw()}})
}


