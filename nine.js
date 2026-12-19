'use strict'
function box9(){
 const B=BoxLevels9
 const cv=lab('01　/　QUANTUM　·　[0,L]','波包与势场',
   '<div class="pair qLinks"><a class="btn" href="#spin">自旋实验 ↗</a><a class="btn" href="#plane">二维双缝 ↗</a></div>'+
   seg('solver',['波包演化','定态观测','散射态'])+select('pot',potentials,'box')+
   '<p class="boxIntro9">ψ(0) = ψ(L) = 0　·　阱外 V = ∞</p>'+
   '<div id="prep9">'+seg('init9',['单一定态','两态叠加'])+
   range('n9','量子数 n',1,24,1,1)+
   '<div id="mixControls9" hidden>'+range('mPeer9','第二能级 m',1,24,1,2)+range('weight9','第二态概率',0,1,.001,.5)+range('phi9','初始相对相位',-180,180,1,0,'°')+'</div></div>'+
   '<div id="packetControls9" hidden>'+range('c9','初始中心 x₀/L',.15,.85,.01,.3)+range('k9','初始波数 kL',-45,45,1,22)+range('sigmaBox9','宽度 σ/L',.035,.15,.005,.07)+'</div>'+
   range('l9','阱宽 L',.1,20,.1,1,' nm')+range('m9','质量',.1,2000,.1,1,' mₑ')+range('x9','探针 x/L',0,1,.001,.5)+
   '<div class="pair"><button class="primary" id="run9">播放</button><button id="next9">单步</button><button id="reset9">复位</button></div>'+
   '<div id="integral9"></div><p id="result9"></p>'+
   '<div class="pair"><button id="boxPulse9">施加电场脉冲</button><button id="sampleE9">测量能量</button></div><div id="reading9" aria-live="polite"></div>'+
   '<details id="pulseControls9"><summary>电场与跃迁</summary>'+range('fieldBox9','势能差 ΔV/E₁',-48,48,.01,17)+range('durBox9','脉冲时长 Δt/Tᵣ',0,.4,.0001,.091)+
   '<p id="fieldRead9"></p><p>施加矩形脉冲 V(x) = ΔV(x/L − ½)，再切回原势阱。保留 64 个正弦基态并对角化哈密顿量。图下方给出撤去电场后各能级的占据概率。</p><p>把 ΔV 设为零再试。外场关闭时各能级的概率保持不变。</p></details>'+
   '<details open id="boxTime9"><summary>区间、时间与导出</summary>'+range('left9','左端点 a/L',0,1,.001,0)+range('rev9','自由演化 t/Tᵣ',0,1,.00001,0)+
   '<p id="revText9"></p><div class="pair"><button id="sampleCsv9">导出 ψ</button><button id="levelsCSV9">导出能谱</button></div></details>'+
   '<p id="nonrel9"></p>'+
   info('能级和波函数','阱外没有开放散射通道。ψₙ = √(2/L) sin(nπx/L)，Eₙ = n²h²/(8mL²)，复现时间 Tᵣ = h/E₁。定态的相位在转动，概率密度保持不变。叠加态的相对相位随能量差演化，产生拍频。')+
   info('如何读图','上图的青色曲线是概率密度，阴影是两个探针间的概率。蓝色与橙色分别表示波函数实部与虚部。下图每根柱子对应一次能量测量的理论概率。点选能级可以重新制备定态，测量按钮会依照当前概率随机投影。')+
   '<a class="btn" href="#scope/bosons">多粒子双阱 ↗</a>')
 const pi=Math.PI,N=512,value=k=>+$(k+'9').value
 let t=0,run=false,station=true,mixed=false,c=[],summary=null,dirty=true,rows=[],levels=12,selecting=false,status='',stepCount=0
 function stop(){run=false;put('run9','播放')}
 function adopt(v,info=''){
   t=0;c=v;summary=B.stats(c);dirty=true;setRange('rev9',0)
   status=info;put('reading9',status)
   levels=8
   for(let i=0;i<B.N;i++)if(summary.P[i]>1e-5)levels=Math.max(levels,i+1)
   levels=Math.max(8,Math.min(B.N,4*Math.ceil(levels/4)))
   cv.dataset.levels=String(levels)
 }
 function prepare(){
   stop();stepCount=0
   const n=value('n')
   let state=station?mixed?B.pair(n,value('mPeer'),value('weight'),value('phi')*pi/180):B.eig(n):B.packet(value('c'),value('k'),value('sigmaBox'))
   adopt(state,station&&mixed&&n===value('mPeer')?'两个量子数相同，使用单个归一化定态。':'')
 }
 choose('solver',i=>{station=i===1;$('prep9').hidden=!station;$('packetControls9').hidden=station;prepare()})
 $('solver').children[2].disabled=true
 $('solver').children[2].title='无限深势阱没有开放散射通道'
 choose('init9',i=>{mixed=i===1;$('mixControls9').hidden=!mixed;prepare()})
 $('solver').children[1].click()
 $('pot').onchange=e=>location.hash='quantum/'+e.target.value
 for(let k of ['n','l','m','c','k','sigmaBox','mPeer','weight','phi'])bind9(k+'9',prepare)
 for(let k of ['x','left','fieldBox','durBox'])bind9(k+'9',()=>dirty=true)
 bind9('rev9',v=>{stop();t=v;dirty=true})
 click('run9',()=>{run=!run;put('run9',run?'暂停':'播放')})
 click('reset9',prepare)
 function timestep(){return c.length===1?.02/c[0][2]**2:Math.min(.0005,.017/(summary.spread||1))}
 click('next9',()=>{stop();t=(t+timestep())%1;dirty=true})
 click('sampleCsv9',()=>{
   stop();draw();saveData('infinite-well.csv','t_fs,x_nm,Re_psi_per_sqrt_nm,Im_psi_per_sqrt_nm,rho_per_nm,current_per_fs\n'+rows.join('\n'))
 })
 click('levelsCSV9',()=>{
   stop()
   const E=B.energy(value('l'),value('m'))
   saveData('well-spectrum.csv','n,E_eV,p\n'+Array.from(summary.P,(p,i)=>[i+1,(i+1)**2*E,p].join(',')).join('\n'))
 })
 click('boxPulse9',()=>{
   stop()
   const E=B.energy(value('l'),value('m')),prior=summary.E,delta=value('fieldBox'),d=value('durBox')
   const next=B.pulse(B.flow(c,t),delta,d,spectrumReal9)
   adopt(next,'脉冲 '+(++stepCount)+'　·　Δ⟨E⟩ = '+((B.stats(next).E-prior)*E).toPrecision(5)+' eV')
 })
 click('sampleE9',()=>{
   stop()
   const n=B.measure(summary.P),E=B.energy(value('l'),value('m'))
   adopt(B.eig(n),'测量　n = '+n+'　·　E = '+(E*n*n).toPrecision(6)+' eV')
 })
 keys=k=>{if(k===' ')$('run9').click();if(k==='ArrowRight')$('next9').click()}
 on(window,'resize',()=>dirty=true)
 function probe(x,e){
   const normalized=clamp((x/cv.clientWidth-.098)/.822,0,1)
   setRange(e.shiftKey?'left9':'x9',normalized);dirty=true
 }
 gesture(cv,{start:(x,y,e)=>{
   const u=(x/cv.clientWidth-.098)/.822
   selecting=y/cv.clientHeight>.806&&u>=0&&u<=1
   if(selecting){
     const n=clamp(1+Math.floor(u*levels),1,levels)
     stop()
     if(n<=24){setRange('n9',n);$('init9').children[0].click();$('solver').children[1].click()}
     adopt(B.eig(n),'已制备　n = '+n)
   }else probe(x,e)
 },move:(dx,dy,x,y,e)=>{if(!selecting)probe(x,e)}})
 function draw(){
  const {g,w,h}=canvas(cv),L=value('l'),m=value('m'),E=B.energy(L,m)
  if(!w||!h)return
  const co=B.flow(c,t),st=B.stats(co)
  const data=Array.from({length:N+1},(_,j)=>B.sample(co,j/N,L)),X=u=>w*(.098+.822*u)
  const small=w<560||h<440,fs=small?10:13
  const d=Math.max(2/L,Math.max(...data.map(a=>a[0]))*1.05)
  const yy=r=>h*(.378-.228*r/d)
  const a=Math.min(value('left'),value('x')),u=Math.max(value('left'),value('x'))
  const prob=B.probability(co,a,u),mean=st.X
  const main=g.createLinearGradient(0,0,0,h)
  main.addColorStop(0,'#111f35');main.addColorStop(1,'#060f1e');g.fillStyle=main;g.fillRect(0,0,w,h)
  let b=g.createLinearGradient(X(0),0,X(1),0);b.addColorStop(0,'#182839');b.addColorStop(.2,'#0b1829');b.addColorStop(.8,'#0b1829');b.addColorStop(1,'#182839')
  g.fillStyle=b;g.fillRect(X(0),.102*h,X(1)-X(0),.586*h)
  for(let j=1;j<10;j++)line(g,X(j/10),.102*h,X(j/10),.688*h,'#b1d5ff16')
  for(let k of [0,1]){
    const x=X(k)
    line(g,x,.102*h,x,.688*h,'#ffcc87',2.5)
    for(let y=.104*h;y<.685*h;y+=8)line(g,x,y,x+(k?1:-1)*8,y+6,'#ffcc8740')
    label(g,'∞',x,h*.075,'#ffcc87',small?15:20,'center')
  }
  for(let [color,l,r] of [['#4cdccc12',0,1],['#54e8d331',a,u]]){
    g.fillStyle=color;g.beginPath();g.moveTo(X(l),yy(0));g.lineTo(X(l),yy(B.sample(co,l,L)[0]))
    for(let j=Math.ceil(N*l);j<=N*r;j++)g.lineTo(X(j/N),yy(data[j][0]))
    g.lineTo(X(r),yy(B.sample(co,r,L)[0]));g.lineTo(X(r),yy(0));g.closePath();g.fill()
  }
  for(let y of [.378,.541])line(g,X(0),y*h,X(1),y*h,'#53677a')
  const colors=['#61edd1','#80bdff','#ffbc83']
  for(let i of [0,1,2]){
    g.strokeStyle=colors[i];g.lineWidth=small?1.6:2;g.beginPath()
    data.forEach((item,j)=>g.lineTo(X(j/N),i?h*(.541-.128*item[i]/Math.sqrt(d)):yy(item[0])))
    g.stroke()
  }
  for(let v of [a,u])line(g,X(v),.102*h,X(v),.69*h,'#dab4ff9e')
  point(g,X(value('x')),yy(B.sample(co,value('x'),L)[0]),3.7,'#e2beff')
  g.setLineDash([3,5]);line(g,X(mean),.126*h,X(mean),.38*h,'#ffe4a4aa');g.setLineDash([])
  for(let [i,k] of ['|ψ|²','Re ψ','Im ψ'].entries())label(g,k,X(.065+i*.184),h*.07,colors[i],fs+1)
  label(g,'⟨x⟩ = '+nice(mean*L,4)+' nm',X(.935),h*.07,'#efcd9e',fs,'right')
  label(g,'0',X(0),h*.735,'#bccde6',fs,'center')
  label(g,'L = '+L+' nm',X(1),h*.735,'#bccde6',fs,'right')
  label(g,'x = '+(L*value('x')).toFixed(4)+' nm',X(.48),h*.735,'#d4bbff',fs,'center')
  label(g,'P(Eₙ)',X(0),h*.802,'#93d9db',fs)
  label(g,'ΣP = '+st.norm.toFixed(7),X(1),h*.802,'#9cb8cf',fs,'right')
  const width=(X(1)-X(0))/levels,Y=h*.932
  for(let n=1;n<=levels;n++){
   const p=summary.P[n-1],x=X((n-.5)/levels)
   const bw=width*.75
   g.fillStyle='#1b3047';g.fillRect(x-bw/2,Y-.095*h,bw,.095*h)
   const ht=.095*h*p
   g.fillStyle=p>.00001?'#ebb475':'#3e5971';g.fillRect(x-bw/2,Y-Math.max(ht,1.1),bw,Math.max(ht,1.1))
   if(p>.008&&width>30)label(g,(p*100).toFixed(width>50?1:0)+'%',x,Y-.049*h+4,p>.58?'#081423':'#f7e3bd',fs,'center')
   if(width>19||n===1||n%Math.ceil(21/width)===0)label(g,n,x,h*.972,'#b9cbdb',fs,'center')
  }
  const T=4.135667696/E,time=t*T,norm=data.reduce((s,item)=>s+item[0]*L/N,0)
  const currentFactor=2*E*L*L/(pi*pi*.65821195695)
  rows=data.map(([p,x,y,j],index)=>[time,L*index/N,x,y,p,j*currentFactor].join(','))
  const density=B.sample(co,value('x'),L)[0]
  put('integral9','P('+(a===0?'0':(a*L).toFixed(4))+' ≤ x ≤ '+(L*u).toFixed(4)+' nm) = '+prob.toFixed(7))
  put('nonrel9',summary.E*E>510998.95*m*.01?'该能量下相对论效应可能显著。结果仅表示非相对论模型。':'拖动探针，Shift 拖动可移动另一端。点击下方能级柱可制备定态。')
  put('result9','⟨E⟩ = '+(summary.E*E).toPrecision(7)+' eV　·　ρ = '+density.toFixed(5)+' nm⁻¹　·　∫ρ dx = '+norm.toFixed(7)+'　·　t = '+time.toPrecision(5)+' fs')
  put('revText9','Tᵣ = '+T.toPrecision(6)+' fs　·　ΔE = '+(summary.spread*E).toPrecision(5)+' eV')
  put('fieldRead9','ΔV = '+nice(value('fieldBox')*E,5)+' eV　·　Δt = '+nice(value('durBox')*T,6)+' fs')
  cv.dataset.mean=mean.toPrecision(12);cv.dataset.levels=String(levels)
  cv.dataset.p1=summary.P[0].toPrecision(12);cv.dataset.p2=summary.P[1].toPrecision(12)
  cv.dataset.norm=norm.toPrecision(14)
 }
 const nice=(v,p)=>Number(v.toPrecision(p))
 animate(dt=>{
   if(!dirty&&!run)return
   dirty=false
   if(run){t=(t+dt*(c.length===1?.25/c[0][2]**2:Math.min(.028,.48/(summary.spread||1))))%1;setRange('rev9',t)}
   draw()
 })
}
function bind9(k,update){
 const slider=$(k),number=$('num_'+k)
 number.dataset.world='lab'
 slider.oninput=()=>{if(document.activeElement!==number)number.value=slider.value;update(+slider.value)}
 function sync(commit){
   if(number.value!==''&&Number.isFinite(number.valueAsNumber)){
     const inside=number.valueAsNumber>=+slider.min&&number.valueAsNumber<=+slider.max
     if(inside||commit){let last=slider.value;slider.value=number.value;tintRange10(slider);if(last!==slider.value)update(+slider.value)}
   }
   if(commit)number.value=slider.value
 }
 number.oninput=()=>sync(false);number.onchange=number.onblur=()=>sync(true)
}


