words.push(...`物理观测台|Observatory|観測所|Обсерватория|Observatorium
宇宙尺度|Scale|宇宙の尺度|Масштаб|Skala
量子力学|Quantum mechanics|量子力学|Квантовая механика|Quantenmechanik
课程推导|Equations|式の導出|Формулы|Formeln
导览路线|Guided tours|ガイド|Маршруты|Touren
课堂链接|Class link|授業リンク|Ссылка|Kurslink
微观量子域|Quantum world|量子世界|Микромир|Quantenwelt
内太阳系|Inner solar system|内太陽系|Внутренняя система|Inneres Sonnensystem
外太阳系|Outer solar system|外太陽系|Внешняя система|Äußeres Sonnensystem
星际空间|Interstellar space|星間空間|Межзвёздная среда|Interstellarer Raum
测地线与进动|Perihelion advance|近日点移動|Прецессия|Periheldrehung
引力钟与红移|Clocks and redshift|時計と赤方偏移|Часы и красное смещение|Uhren und Rotverschiebung
克尔黑洞|Kerr black hole|カー時空|Чёрная дыра Керра|Kerr-Loch
双黑洞并合|Binary merger|連星合体|Слияние|Verschmelzung
相位与隧穿|Phase and tunneling|位相とトンネル|Туннелирование|Tunneleffekt
双缝与退相干|Decoherence|デコヒーレンス|Декогеренция|Dekohärenz
不确定性原理|Uncertainty|不確定性|Неопределённость|Unschärfe
纠缠与贝尔检验|Bell test|ベル実験|Тест Белла|Bell-Test
教学示意|Illustration|模式図|Схема|Modell`.split('\n').map(s=>s.split('|')))
function scope(id){
const titles=['宇宙尺度','测地线与进动','引力钟与红移','克尔黑洞','双黑洞并合','相位与隧穿','双缝与退相干','不确定性原理','纠缠与贝尔检验']
const specs=[[],[['M / M☉',.75,1.7,.01,1],['v / km s⁻¹',52,62,.1,59],['Δϖ ×',1,200000,1,100000]],[['r / rₛ',1.01,18,.01,1.5]],[['a*',0,1,.001,.83],['i / °',1,179,.1,75]],[['M / M☉',10,100,1,60],['ψ / °',0,45,1,0]],[['V₀',.1,15,.1,6],['a',.2,12,.05,.8],['k',.05,6,.05,3]],[['D',0,1,.01,0],['φ / °',0,360,1,0],['入射波数 k',1,6,.1,4],['双缝中心间距 d',2.2,7,.1,3.6],['缝宽 a',.4,2,.1,1.3]],[['σₓ',.4,2.3,.05,.8],['N',3,121,2,41]],[['A / °',0,180,.5,0],['B / °',0,180,.5,22.5]]]
const eq=['L = 10ˣ m','Gμν + Λgμν = 8πG Tμν / c⁴<br>Δϖ ≈ 6πGM / (pc²)','dτ/dt = √(1 − rₛ/r)<br>λ∞ = λ₀ dt/dτ','r₊ / r𝗀 = 1 + √(1 − a*²)','h₊ ∝ cos(2φ) cos(2ψ)<br>ΔΦ ≈ 4πLh₊ / λ','iħ∂ₜψ = [−ħ²∂ₓ²/2m + V(x)]ψ<br>E = k²/2　·　ħ = m = 1','V = √(1 − D²)<br>I ∝ 1 + V cos(δ + φ)','σₚ = ħ/(2σₓ)　·　ħ = m = 1<br>σₓ(t)² = σₓ² + t²σₚ²','E = −cos 2(A−B)<br>S = |E₀₀ + E₀₁ + E₁₀ − E₁₁| ≤ 2 (local)']
const help=['拖动旋转，滚轮改变尺度。点击光点进入实验。','固定起点为水星近日点。金色轨迹放大了弱场近日点进动，虚线为牛顿轨道。','靠近视界，比较悬停钟与远方钟。波长超过可见光时以红色示意。','阴影边缘来自球形光子轨道。吸积盘亮度和拖拽旋纹为示意。','调节偏振角，观察粒子环与干涉臂。波形和声音为合成示意。','颜色表示复相位。散射态从左入射，使用波数的绝对值。零动量时采用默认入射波数。方势垒与太阳内部的库仑势形状不同。','与二维波包共用 k、缝距和缝宽。此处以 sin θ 为纵轴，按单色远场双缝强度累计抽样。D 表示路径可区分度，D = 1 时只剩单缝包络。改变参数会清空计数。','缩小位置宽度，观察动量展宽。点线为有限平面波叠加，读数为理想高斯包。','光子单态。另两角取 A + 45°、B − 45°。四组独立抽样，单侧结果随机。']
const deriv=[
 'x = log₁₀(L / m)',
 'p = r₀²v²/(GM)　·　e = |p/r₀ − 1|<br>Δϖ ∝ M²/v²　(r₀ = 4.6 × 10⁷ km)',
 '1 + z = λ∞ / λ₀ = 1 / √(1 − rₛ/r)',
 'Δ = r² − 2r𝗀r + a*²r𝗀² = 0<br>r𝗀 = GM/c²',
 'fISCO = c³ / (6√6 πGM)<br>h× ∝ cos(2φ) sin(2ψ)',
 'κ = √[2(V₀ − E)]　(E < V₀)<br>T = [1 + V₀² sinh²(κa) / (4E(V₀ − E))]⁻¹',
 'D² + V² = 1　·　Tr(ρ²) = (1 + V²)/2<br>u = sin θ　·　I ∝ sinc²(kau/2) [1 + V cos(kdu + φ)]<br>sinc x = sin(x)/x',
 'Δx(t) Δp = √(ħ²/4 + t²σₚ⁴/m²)',
 'A₁ = A₀ + 45°　·　B₁ = B₀ − 45°<br>Sᴽ ≤ 2√2　·　P(A+) = P(B+) = ½']
const tours=[[1,5,2,3],[7,6,8,2],[1,3,4,2],[5,7,6,8]]
const qs=new URLSearchParams(id||''),num=(k,d,a,b)=>qs.has(k)&&Number.isFinite(+qs.get(k))?clamp(+qs.get(k),a,b):d
let yaw=num('y',.2,-8,8),pitch=num('p',.49,-1.5,1.5),m=Math.floor(num('m',1,1,8)),v=[],t=num('t',0,0,1e7),pause=qs.get('stop')==='1',last=-1,guide=null,elapsed=0,fade=1,old=document.createElement('canvas'),bins=[],hits=[],wave,ac
const partners=[[],[['scope/c1','开普勒轨道'],['atlas/orbits','宇宙尺度']],[['gr/clock','黑洞时钟'],['gravity/clock','引力钟']],[['gravity/kn','旋转黑洞']],[['star','中子星']],[['quantum/barrier','波包与势场']],[['plane','二维双缝']],[['quantum/free','自由粒子']],[['spin','自旋实验室']]]
const channels={2:['clock','radius'],3:['kerr','a','i'],5:['barrier','depth','width','k'],6:['slits',null,null,'k','gap','ap'],7:['free','sigma']}
const shared=Scene10.values
function publish(){
 const group=channels[m]
 if(group)group.slice(1).forEach((key,j)=>{if(key)shared[group[0]][key]=v[j]})
}
page.innerHTML=`<section class="stage" id="stage"><canvas id="cv" aria-label="物理观测台"></canvas>
<div class="readV"><strong id="headV"></strong><small id="dataV"></small></div>
<div class="footV">${ib('playV','暂停','pause')}${ib('resetV','复位','reset')}${btn('tour','导览路线')}${btn('settings','画质与声音')}<button id="panelV" aria-label="参数">☰</button><span id="stepV"></span></div></section>
<aside class="rail" id="vr"><button id="grip">━━</button><div class="eyebrow" id="subjectV"></div><h2 id="lessonName10"></h2><div id="lesson"></div><button id="shareV">课堂链接</button></aside>`
const cv=$('cv'),rail=$('vr'),low=!document.createElement('canvas').getContext('webgl2')
let quality=low?1:2,sound=false
let localHash=location.hash
function save(){
 if(!cv.isConnected||location.hash!==localHash)return
 cv.dataset.frozen=0;publish();const q=new URLSearchParams({m,y:yaw.toFixed(3),p:pitch.toFixed(3),t:t.toFixed(3),stop:+pause});v.forEach((x,i)=>q.set('v'+i,x));try{history.replaceState(null,'','#scope/'+q);localHash=location.hash}catch{}}
function clear(){hits=[];bins=Array.from({length:4},()=>[0,0]);if(m===5)wave=new QWorld.Scattering({type:'barrier',center:0,depth:v[0],width:v[1],k:v[2]})}
function openLab(i,restore=false){
 if(last>=0&&cv.width>1){old.width=cv.width;old.height=cv.height;old.getContext('2d').drawImage(cv,0,0);fade=0}
 m=i;last=-1;if(!restore)t=0
 const group=channels[m]
 v=specs[m].map(([,a,b,d,x],j)=>{
  const remembered=group&&shared[group[0]][group[j+1]]
  const compatible=m===5&&j===2&&remembered!=null?Math.abs(remembered):remembered
  const fallback=compatible==null||compatible<a||compatible>b?x:compatible
  return restore?num('v'+j,fallback,a,b):x
 })
 clear();rail.scrollTop=0
 const key='m='+m
 if(Scene10.key!=='scope/'+key)Scene10.mount('scope',key)
 page.dataset.experiment=key
 put('subjectV',m<=4?'GR　/　广义相对论':'QM　/　量子力学')
 put('lessonName10',titles[m])
 cv.setAttribute('aria-label',titles[m])
 $('lesson').innerHTML='<p id="hintV"></p>'+specs[m].map(([n,a,b,d],j)=>range('param'+j,n,a,b,d,v[j])).join('')+(m===6?'<div class="pair"><button id="which">D ↔ 0 / 1</button><button id="one">+ 1 e⁻</button></div>':'')+'<details id="derive"><summary>课程推导</summary><div id="eqV">'+eq[m]+'<br>'+deriv[m]+'</div><p id="valuesV"></p></details><div id="extraV"></div>'
 if(m===6){click('which',()=>{setRange('param0',1-v[0]);$('param0').oninput({target:$('param0')})});click('one',()=>{pause=true;sample();save()})}
 v.forEach((x,j)=>adjust('param'+j,z=>{v[j]=z;clear();save();$('eqV').animate([{color:'#fff'},{color:'#e8c27a'}],650)}))
 if(m)page.classList.remove('closed')
 save()
}
click('panelV',()=>page.classList.toggle('closed'))
click('grip',()=>page.classList.toggle('closed'))
click('resetV',()=>{yaw=.2;pitch=.49;openLab(m)})
click('playV',()=>{pause=!pause;save()})
click('shareV',()=>{save();modal('课堂链接','<input class="wide" readonly id="lessonURL"><p>离线版可将 # 开头的部分附在另一台电脑的星穹 X 地址后。</p>');$('lessonURL').value=location.href;$('lessonURL').select()})
click('settings',()=>{modal('图层与画质',seg('qV',['低','中','高'],quality-1)+'<label><input type="checkbox" id="fxV" '+(sound?'checked':'')+'> 实验音效</label><p>Space　⏯　·　Esc　↩</p>');choose('qV',i=>{quality=i+1;save()});$('fxV').onchange=e=>{sound=e.target.checked;if(sound){ac??=new AudioContext();ac.resume()}}})
clean.push(()=>ac?.close())
click('tour',()=>{modal('导览路线','<div class="qPair">'+['从太阳到视界','光子的旅程','时空的涟漪','从波包到纠缠'].map((x,i)=>'<button id="tour'+i+'">'+x+'</button>').join('')+'</div>');tours.forEach((a,i)=>click('tour'+i,()=>{$('pop').close();guide=a.slice();elapsed=0;pause=false;openLab(guide.shift())}))})
keys=k=>{
 if(k===' ')$('playV').click()
 if(k==='Escape')location.hash='scope'
 if(k==='ArrowUp'||k==='ArrowDown'){guide=null;location.hash='scope/m='+clamp(m+(k==='ArrowUp'?-1:1),1,8)}
}
gesture(cv,{move:(x,y)=>{yaw=(yaw+x*.009)%TAU;pitch=clamp(pitch+y*.008,-1.5,1.5);save()}})
gesture($('grip'),{move:(dx,dy)=>{rail.style.height=clamp(rail.clientHeight-dy,150,innerHeight*.7)+'px'}})
on(window,'resize',()=>{cv.dataset.frozen=0;last=-1})
on(page,'click',()=>{cv.dataset.frozen=0})
openLab(m,true)

const {cos,sin,sqrt,exp,PI,abs}=Math,rad=PI/180,gold='#e8c27a',blue='#60a5fa',red='#fb7185',violet='#a78bfa',mint='#34d399'
function bell(j){return -cos(2*rad*(v[0]+(j>=2?45:0)-v[1]+(j%2?45:0)))}
function tone(f,end,d){
 if(!sound||!ac||!armed)return
 const o=ac.createOscillator(),gain=ac.createGain(),now=ac.currentTime
 o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(end,now+d)
 gain.gain.value=.018*volumeLevel();gain.gain.exponentialRampToValueAtTime(.0001,now+d)
 o.connect(gain).connect(ac.destination);o.start();o.stop(now+d)
}
function sample(){
 if(m===6){
 let x
 do{x=Math.random()*2-1}while(Math.random()*2>Dynamics10.slitIntensity(x,...v))
 hits.push([x,Math.random()]);if(hits.length>8000)hits.shift()
 }else if(m===8)bins.forEach((b,i)=>{const a=Math.random()<.5?1:-1,c=Math.random()<(1+bell(i))/2?a:-a;b[0]+=a*c;b[1]++})
}
let carry=0,sec=0
animate(dt=>{
 if(pause&&fade>=1&&last>=0&&cv.dataset.frozen==='1')return;cv.dataset.frozen=pause?'1':'0';if(!pause){
 const prev=t;t+=dt
 if(guide){elapsed+=dt;yaw+=dt*.12;if(elapsed>9){elapsed=0;if(guide.length)openLab(guide.shift());else guide=null}}
 if(m===4&&prev%9<5.9&&t%9>=5.9)tone(80,650,1.4)
 if(m===6||m===8){carry+=dt*(m===6?100:350);while(carry>=1){sample();carry--}if(Math.floor(t*3)!==Math.floor(prev*3))tone(900,480,.03)}
 }
 sec+=dt;if(sec>.8){save();sec=0}
 if(last!==m){
  last=m;put('headV',titles[m]);put('hintV',help[m])
  $('extraV').innerHTML=partners[m].map(([href,name])=>'<a class="btn" href="#'+href+'">'+T(name)+' ↗</a>').join('')
 }
 if($('playV').dataset.paused!==String(pause)){$('playV').dataset.paused=pause;$('playV').setAttribute('aria-label',T(pause?'播放':'暂停'));$('playV').innerHTML=icon(pause?'play':'pause')}
 put('stepV',guide?'▶ '+(4-guide.length)+' / 4':'')
 const {g,w,h}=canvas(cv,[0,1,1.5,2][quality]),x=w*.535,y=h*.54,D=Math.min(w*.43,h*.365)
 if(!D)return
 sky(g,w,h);g.fillStyle='#05070b80';g.fillRect(0,0,w,h)
 g.save();g.translate(x,y)
 const txt=(s,u,z,c=gold,n=13)=>label(g,s,u*D,z*D,c,n,'center')
 const P=(a,b,c=0)=>{let a1=a*cos(yaw)+b*sin(yaw),b1=b*cos(yaw)-a*sin(yaw),k=D/(1+(b1*cos(pitch)+c*sin(pitch))*.18);return [a1*k,(b1*sin(pitch)-c*cos(pitch))*k]}
 const curve=(fn,c,n=160,size=1.4)=>{g.beginPath();for(let j=0;j<=n;j++)g.lineTo(...fn(j/n));g.strokeStyle=c;g.lineWidth=size;g.stroke()}
 const orb=(u,z,R,c)=>{glow(g,u,z,R*2.8,c,.55);let f=g.createRadialGradient(u-R*.35,z-R*.36,0,u,z,R);f.addColorStop(0,'#fffbe8');f.addColorStop(.45,c);f.addColorStop(1,'#191421');point(g,u,z,R,f)}
 const ring=(R,c)=>curve(q=>P(R*cos(q*TAU),R*sin(q*TAU)),c)
 let read=''
 if(m===1){
 const [M,s,F]=v,mu=1.3271244e11*M,rp=46e6,p=rp**2*s*s/mu,e=p/rp-1,pre=6*PI*mu/(p*299792.458**2)
 for(let j=-9;j<=9;j++)for(let k=0;k<2;k++)curve(u=>{let a=j/8,b=2.25*(u-.5);return P(k?a:b,k?b:a,-M*.1/sqrt(.04+a*a+b*b))},'#e8c27a39',54,1)
 orb(0,0,D*.08,gold)
 const path=(a,f)=>{let R=.45*p/rp/Math.max(.08,1+e*cos(a)),q=a*(1+f*pre/TAU);return P(R*cos(q),R*sin(q))}
 g.setLineDash([4,5]);curve(u=>path(u*TAU,0),blue);g.setLineDash([])
 curve(u=>path(t*1.2-TAU*u,F),gold);orb(...path(t*1.2,F),5,mint)
 read=e>=1?'e ≥ 1 · unbound':'Δϖ = '+(pre*206264.8).toFixed(4)+'″ / orbit  ·  e = '+abs(e).toFixed(3)
 }else if(m===2){
 const f=sqrt(1-1/v[0])
 for(let j of [-1,1]){
 let a=t*(j===1?f:1),c=j===1?red:blue
 for(let k=0;k<60;k++){const b=k*TAU/60;line(g,D*(.52*j+.32*cos(b)),D*.32*sin(b),D*(.52*j+.35*cos(b)),D*.35*sin(b),c,k%5?1:3)}
 line(g,j*.52*D,0,D*(j*.52+.28*sin(a)),D*(-.28*cos(a)),c,3)
 txt(a.toFixed(2)+' s',j*.52,.51,c)
 curve(u=>[D*(j*.52+.8*(u-.5)),D*(.7+.055*sin(52*u*(j===1?f:1)-a*3))],c)
 }
 read='dτ/dt = '+f.toFixed(3)+'   λ∞ = '+(450/f).toFixed(0)+' nm'
 }else if(m===3){
 const [a,i]=v,I=i*rad,L=D/9
 g.save();g.scale(L,L)
 for(let j=0;j<135;j++){
 let R=5.3+j*.04
 g.beginPath();g.ellipse(a*2,0,R,R*(.77+.15*cos(I)),0,0,TAU);g.strokeStyle='rgba(255,179,92,'+(.43*exp(-j*.032))+')';g.lineWidth=.09;g.stroke()
 }
 for(let j=0;j<quality*1500;j++){
 const q=j*2.4+t*(.3+a)*(1-j/(quality*1700)),R=5.5+5*(j%137)/137
 g.globalAlpha=.18+.6*(1-cos(q)*sin(I))/2;point(g,R*cos(q),R*sin(q)*cos(I),.055,cos(q)<0?'#ffe4ae':'#ee7347')
 }
 g.globalAlpha=1
 const outline=KN9.critical(a,0,I,360)
 g.beginPath();for(const p of outline)g.lineTo(...p)
 g.closePath();g.fillStyle='#020307';g.fill();g.strokeStyle='#ffe6bc';g.lineWidth=.065;g.stroke()
 for(let j=0;j<80;j++){
 let R=5.6+j*.057
 g.beginPath();g.ellipse(0,0,R,R*Math.max(.055,abs(cos(I))),0,0,PI)
 let f=g.createLinearGradient(-R,0,R,0);f.addColorStop(0,'#fff2c4');f.addColorStop(.55,'#ed9c46');f.addColorStop(1,'#a73b21')
 g.strokeStyle=f;g.lineWidth=.073;g.globalAlpha=(.38+.27*sin(j*1.5+t*2))*(1-j/80);g.stroke()
 }
 g.restore()
 read='r₊ = '+(1+sqrt(1-a*a)).toFixed(3)+' GM/c²'
 }else if(m===4){
 const u=t%9,A=clamp(u/7),b=14*(1-(1-A)**.63)*TAU,a=v[1]*rad,R=.36*(1-A)**.38
 for(let j=0;j<100;j++){let q=j*TAU/100,rho=.81+.085*exp(-abs(u-7))*cos(2*q-2*a)*cos(2*b+20*Math.max(0,u-7));point(g,D*rho*cos(q),D*rho*sin(q),2,mint)}
 for(let j of [-1,1]){let [U,V]=P(j*R*cos(b),j*R*sin(b));glow(g,U,V,D*.23,gold);point(g,U,V,D*(u<7?.085:.135),'#030407')}
 curve(z=>{let q=clamp((u-4+4*z)/7),f=28*(1-(1-q)**.63)*TAU;return [D*(z*2-1),D*(.98-.12*q*q*cos(f+20*Math.max(0,u-11+4*z))*cos(2*a)*exp(-Math.max(0,u-11+4*z)*3))]},blue,400)
 read='fISCO ≈ '+Math.round(4397/v[0])+' Hz　·　ΔΦ ∝ h₊'
 }
 else if(m===5){
 wave.t=t
 g.fillStyle='#e8c27a32';g.fillRect(-D*v[1]/12,-D*v[0]/19,D*v[1]/6,D*v[0]/19)
 line(g,-D,0,D,0,gold)
 for(let i=0;i<650;i++){
 const u=i/325-1,[a,b]=wave.at(u*6),rho=a*a+b*b
 point(g,D*(u+b*.055),D*(a*.18+b*.05),1.7+rho*.45,'hsl('+(Math.atan2(b,a)*180/PI+240)+' 85% 72%)')
 }
 curve(u=>{let [a,b]=wave.at(12*u-6);return [D*(2*u-1),D*(.77-.13*(a*a+b*b))]},mint)
 txt('|ψ|²',-.84,.89,mint)
 read='R = '+wave.Re.toFixed(4)+'   T = '+wave.Tr.toFixed(4)
 }else if(m===6){
 const V=sqrt(1-v[0]**2),a=v[1]*rad
 glow(g,-D*.5,0,D*.45,violet,.38)
 curve(q=>[D*(-.5+.36*cos(q*TAU)),D*.36*sin(q*TAU)],violet)
 curve(q=>[D*(-.5+.36*cos(q*TAU)),D*.14*sin(q*TAU)],blue)
 line(g,-.5*D,0,D*(-.5+.36*V*cos(a)),.14*D*V*sin(a),mint,3)
 for(let [u,z] of hits)point(g,D*(.1+z*.5),D*u*.87,1,mint)
 curve(q=>[D*(.65+.16*Dynamics10.slitIntensity(2*q-1,...v)),D*(2*q-1)*.87],gold)
 txt('ρ',-.5,.53);txt('sin θ',.35,-.91);read='V = '+V.toFixed(3)+'   N = '+hits.length
 }else if(m===7){
 let [s,N]=v,tau=t%8,p=.5/s,x=sqrt(s*s+p*p*tau*tau)
 for(let j of [-1,1]){
 let sig=j<0?x:p
 line(g,D*(j*.51-.45),.38*D,D*(j*.51+.45),.38*D,gold)
 curve(u=>[D*(j*.51+.45*(2*u-1)),D*(.38-.88*exp(-.5*((2*u-1)*5/sig)**2)/sqrt(1+sig))],j<0?violet:mint,350)
 txt((j<0?'σₓ = ':'σₚ = ')+sig.toFixed(3),j*.51,.56)
 }
 g.setLineDash([3,3])
 curve(u=>{let a=0,b=0,z=0;for(let i=0;i<N;i++){let k=(i/(N-1)-.5)*10*p,f=exp(-s*s*k*k),q=k*(2*u-1)*5-k*k*tau/2;a+=f*cos(q);b+=f*sin(q);z+=f}
 return [D*(-.51+.45*(2*u-1)),D*(.38-.88*(a*a+b*b)/z**2/sqrt(1+s))]},gold,220);g.setLineDash([])
 read='Δx Δp = '+(x*p).toFixed(3)+' ħ    t = '+tau.toFixed(2)
 }else{
 for(let j of [-1,1]){
 let a=v[j<0?0:1]*rad
 curve(q=>[D*(j*.76+.18*cos(q*TAU)),D*(-.35+.18*sin(q*TAU))],violet)
 line(g,D*(j*.76-.18*cos(a)),D*(-.35+.18*sin(a)),D*(j*.76+.18*cos(a)),D*(-.35-.18*sin(a)),gold,3)
 glow(g,j*D*.76*(t%1),-D*.35,11,mint)
 }
 orb(0,-.35*D,7,violet)
 const S=f=>abs(f(0)+f(1)+f(2)-f(3)),n=bins[0][1]
 curve(u=>[D*(2*u-1),D*(.49+.3*cos(u*TAU))],violet)
 for(let j=0;j<4;j++){let a=((v[0]-v[1]+(j>=2?45:0)+(j%2?45:0))%180+180)%180
 if(n)point(g,D*(a/90-1),D*(.49-.3*bins[j][0]/n),4,mint)}
 txt('E(θ)   0° → 180°',0,.91)
 line(g,-.8*D,0,.8*D,0,'#ffffff44',6)
 line(g,-.8*D,0,D*(.5*S(bell)-.8),0,mint,5)
 g.setLineDash([3,3]);line(g,.2*D,-.09*D,.2*D,.12*D,gold,2);g.setLineDash([])
 txt('S = 2',.37,.13,gold,11)
 read='S = '+S(bell).toFixed(3)+'   Sₙ = '+(n?S(j=>bins[j][0]/n).toFixed(3):'—')+'   N = '+n
 }
 g.restore()
 if(fade<1){fade=Math.min(1,fade+dt/.8);g.globalAlpha=1-fade*fade*(3-2*fade);const k=fade*.22;g.drawImage(old,-w*k,-h*k,w*(1+2*k),h*(1+2*k));g.globalAlpha=1}
 put('dataV',read);put('valuesV',v.map((a,i)=>specs[m][i][0]+' = '+a).join('   ·   ')+'　'+read)
})
}
