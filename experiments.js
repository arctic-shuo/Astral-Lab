const demos9=[
['外场驱动 · 拉比振荡','驱动 Ω','失谐 Δ','独立二能级粒子，初态为基态。旋波近似下 Pₑ = Ω² sin²(ωt/2)/ω²，ω² = Ω² + Δ²。金色圆点为按理论概率绘出的期望比例。点“抽样测量”可独立抽取 400 次结果。'],
['热浴 · 二能级跃迁','温度 kT','能隙 ε','基态出发，平衡占据 1/(1+exp(ε/kT))。金色为激发态，青色为基态。金线为 400 个粒子的激发比例，青线为理论期望。速率比满足细致平衡，总弛豫率取 1。'],
['伊辛模型 · 自旋翻转','温度 kT','外场 H','周期边界，最近邻 J = 1。Metropolis 更新接受率 min(1,exp(−ΔE/kT))。尝试在零场附近升温。横轴为蒙特卡洛步。'],
['理论力学 · 耦合摆','重力 g/L','耦合 κ','小角近似，两相同摆的简正频率为 √(g/L) 和 √(g/L+2κ)。观察拍频与能量交换。'],
['电动力学 · 回旋运动','磁场 B','初速 v','匀强磁场垂直纸面向外，正粒子 q/m=1，非相对论。洛伦兹力不做功，半径 v/B，角频率 B。'],
['统计热力学 · 理想气体','温度 kT','质量 m','三维麦克斯韦速率分布 f(v) ∝ v² exp(−mv²/2kT)。升温使分布展宽，最概然速率 √(2kT/m)。'],
['狭义相对论 · 光钟','速度 β','镜间距 L','取 c=1。运动光钟每半周期走过斜线，Δt = γL，γ = 1/√(1−β²)。比较同一实验室时间内的两只钟。']]
function exp9(i){
i=+i
if(i>=3)return instrument10('d'+i)
const [name,A,B,note]=demos9[i],cv=lab('PHYSICS　/　0'+(i+1),name,select('demo9',Object.fromEntries(demos9.map((d,k)=>[k,d[0]])),i)+range('a9',A,i===6||i===0?0:.01,i===6?.99:10,.01,i===6?.8:2)+range('b9',B,i===2?-3:i===0?-6:.01,6,.01,i===0||i===2?0:1)+'<div class="pair">'+btn('stop9','暂停','primary')+btn('new9','重置')+'</div>'+(i===0?btn('measureR','抽样测量')+btn('piR','π 脉冲')+'<p id="countsR"></p>':'')+'<h3 id="out9"></h3><p>'+note+'</p><p>采用约化单位。'+(i===1||i===2?'改变外场时保留当前粒子状态。':'改变参数后从初态演化。')+'</p><a href="#scope">‹ 物理观测台</a>')
let t=0,run=true,S,seed,H=[],p=0,sweeps=0,clock=0,batch=0
function init(){seed=random(913);S=Array.from({length:400},()=>i===1?-1:seed()<.5?-1:1);t=0;H=[];p=0;clock=0;sweeps=0;batch=0;if(i===0)put("countsR","")}
init();$('demo9').onchange=e=>location.hash='scope/d'+e.target.value
$('stop9').onclick=()=>{run=!run;put('stop9',run?'暂停':'继续')}
$('new9').onclick=init;for(let key of ['a9','b9'])bind9(key,()=>{if(i!==1&&i!==2)init()})
if(i===0){
 click('piR',()=>{let a=+$('a9').value;if(a<=0){setRange('a9',2);a=2}setRange('b9',0);init();t=Math.PI/a;run=false;put('stop9','继续')})
 click('measureR',()=>{let n=0;for(let j=0;j<400;j++)n+=Math.random()<p;put('countsR','第 '+(++batch)+' 组　'+n+'/400　·　Pₑ = '+p.toFixed(4))})
}
animate(dt=>{
let a=+$('a9').value,b=+$('b9').value,{g,w,h}=canvas(cv),x=w/2,y=h/2,r=Math.min(w,h)*.32,c='#7feedb',d='#ffbf78',f=Math.hypot(a,b),out=''
if(run)t+=dt
if(i<3){
if(i===0)p=f?(a/f*Math.sin(f*t/2))**2:0
if(i===1&&run){
 const eq=1/(1+Math.exp(b/a)),d=-Math.expm1(-dt)
 p+=(eq-p)*d
 for(let j=0;j<S.length;j++){
   const prob=S[j]===1?(1-eq)*d:eq*d
   if(seed()<prob)S[j]*=-1
 }
}
if(i===2){
if(run)clock+=dt*22;while(clock>=1){clock--;sweeps++;for(let j=0;j<400;j++){let k=Math.floor(seed()*400),u=k%20,v=k-u,D=2*S[k]*(b+S[v+(u+1)%20]+S[v+(u+19)%20]+S[(k+20)%400]+S[(k+380)%400]);if(D<=0||seed()<Math.exp(-D/a))S[k]*=-1}}
p=S.filter(v=>v>0).length/400}
for(let j=0;j<400;j++)point(g,x+(j%20-9.5)*r/12,h*.42+(Math.floor(j/20)-9.5)*r/12,r/33,(i===1||i===2?S[j]>0:(j*173%400+.5)/400<p)?d:c)
const observed=i===1?S.filter(s=>s>0).length/400:p
if(run){H.push([t,observed,p,sweeps]);while(H.length>1&&(i===2?sweeps-H[0][3]>160:t-H[0][0]>8))H.shift()}
for(let j of [0,.5,1]){let y=h*(.912-.16*j);line(g,w*.12,y,w*.91,y,'#32465b');label(g,i===2?(2*j-1).toFixed(0):j.toFixed(1),w*.103,y+4,'#b6c5d9',11,'right')}
for(let k of (i===1?[1,2]:[1])){
 g.beginPath();g.strokeStyle=k===1?d:c;g.lineWidth=1.7
 for(let row of H){
  let u=i===2?(row[3]-Math.max(0,sweeps-160))/160:(row[0]-Math.max(0,t-8))/8
  g.lineTo(w*(.12+.79*u),h*(.912-.16*row[k]))
 }
 g.stroke()
}
label(g,i===2?'M/N　·　'+sweeps+' sweeps':'t = '+t.toFixed(2)+'　·　Pₑ',x,h*.97,'#adc3e4',12,'center')
out=i===2?'M/N = '+(2*p-1).toFixed(3):'Pₑ = '+p.toFixed(5)+(i===1?'　·　Nₑ = '+Math.round(observed*400):'')
}
put('out9',out);label(g,out,24,36,c,15)
})
}
