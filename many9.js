'use strict'
// Real symmetric two-site Bose-Hubbard Hamiltonian. Columns of V contain
// the orthonormal Fock-space eigenvectors. Hamiltonian is in units of J.
function twoSite9(N,U,bias){
 const m=N+1,mat=fn=>Array.from({length:m},(_,i)=>Float64Array.from({length:m},(_,j)=>fn(i,j)))
 let H=mat((i,j)=>i===j?U*.5*(i*(i-1)+(N-i)*(N-i-1))+bias*(i-N*.5):Math.abs(i-j)===1?-Math.sqrt((Math.min(i,j)+1)*(N-Math.min(i,j))):0)
 const {E,V}=spectrumReal9(H)
 let cr=new Float64Array(m),ci=new Float64Array(m)
 function prepare(state){
  cr.fill(0);ci.fill(0)
  for(let i=0;i<m;i++)for(let j=0;j<m;j++){
   cr[j]+=V[i][j]*(state?state.x[i]:+(i===0));ci[j]+=V[i][j]*(state?state.y[i]:0)
  }
 }
 function at(t){
  let x=new Float64Array(m),y=new Float64Array(m),energy=0
  for(let j=0;j<m;j++){
   let c=Math.cos(E[j]*t),s=Math.sin(E[j]*t)
   energy+=(cr[j]**2+ci[j]**2)*E[j]
   for(let i=0;i<m;i++){
    x[i]+=V[i][j]*(cr[j]*c+ci[j]*s);y[i]+=V[i][j]*(ci[j]*c-cr[j]*s)
   }
  }
  let P=Array.from(x,(a,i)=>a*a+y[i]*y[i]),mean=P.reduce((u,v,i)=>u+v*i,0),variance=P.reduce((u,v,i)=>u+v*(i-mean)**2,0),norm=P.reduce((u,v)=>u+v)
  return {x,y,P,mean,variance,norm,energy}
 }
 prepare()
 return {prepare,at,E}
}
if(typeof module!=='undefined')module.exports=twoSite9
function bosons9(){
 const cv=lab('MANY BODY　/　BOSE–HUBBARD','双阱中的玻色子','<p>把粒子放入左阱。它们能一起穿过势垒吗？</p>'+
 range('countB','粒子数 N',1,24,1,6)+range('repB','相互作用 U/J',-4,4,.01,0)+range('biasB','右阱偏置 Δ/J',-10,10,.01,0)+
 range('timeB','最近一次改变后 Jt/ℏ',0,12,.001,0)+
 '<div class="pair">'+btn('goB','演化','primary')+btn('resetB','重新制备')+'</div>'+
 '<div class="pair">'+btn('freeB','无相互作用')+btn('holdB','强排斥')+'</div><div class="pair">'+btn('kickB','施加偏置')+btn('sampleB','测量粒子数')+'</div>'+
 '<p id="readB"></p><p id="recordB"></p><p>改变 U 或 Δ 会保留瞬时量子态并重新计时。改变 N 会重新制备。每次测量后状态投影到相应占据数，结果具有随机性。</p>'+
 info('如何计算','固定 N 的双模模型。横轴 k 为右阱粒子数。对角能量为 U[k(k−1)+(N−k)(N−k−1)]/2 + Δ(k−N/2)。相邻占据态间耦合为 −J√[(k+1)(N−k)]。对 N+1 维实对称矩阵做 Jacobi 对角化，逐项演化复振幅。忽略高能轨道和环境退相干。')+
 info('检验一个特殊情况','令 U = Δ = 0。若最初全部在左阱，则每个粒子在右阱的概率为 sin²(Jt/ℏ)，分布为二项式。把时间调到 π/4 附近，平均数应为 N/2。')+'<a href="#quantum/twin">单粒子双势阱 ↗</a>　<a href="#scope">返回观测台</a>')
 let N,H,t=0,run=false,dirty=true
 function start(state){
  N=+$('countB').value;H=twoSite9(N,+$('repB').value,+$('biasB').value)
  if(state)H.prepare(state)
  t=0;setRange('timeB',0);dirty=true
 }
 function change(){let p=H.at(t);start(p);put('recordB','外场已改变，已保留当前波函数。')}
 function pause(){run=false;put('goB','演化')}
 function reset(){pause();start();put('recordB','初态 |N, 0⟩')}
 bind9('countB',reset);bind9('repB',change);bind9('biasB',change)
 bind9('timeB',v=>{pause();t=v;dirty=true})
 click('goB',()=>{if(run)return pause();if(t>=12)t=0;run=true;put('goB','暂停')})
 click('resetB',reset)
 for(let [id,u] of [['freeB',0],['holdB',2]])click(id,()=>{setRange('repB',u);setRange('biasB',0);reset()})
 click('kickB',()=>{setRange('biasB',+$('biasB').value?0:4);change()})
 click('sampleB',()=>{
  let P=H.at(t).P,u=Math.random(),k=0
  while(k<N&&u>P[k]){u-=P[k];k++}
  let x=new Float64Array(N+1);x[k]=1;pause();start({x,y:new Float64Array(N+1)})
  put('recordB','本次测得左 '+(N-k)+' 个，右 '+k+' 个。')
 })
 reset();on(window,'resize',()=>dirty=true)
 animate(dt=>{
  if(run){t=Math.min(12,t+dt*.37);if(t===12)pause();setRange('timeB',t);dirty=true}
  if(!dirty)return;dirty=false
  const {g,w,h}=canvas(cv),q=H.at(t),left=N-q.mean,right=q.mean,r=Math.min(w,h),mint='#76e4dd',amber='#f4b975'
  const grad=g.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#102035');grad.addColorStop(1,'#040a15');g.fillStyle=grad;g.fillRect(0,0,w,h)
  for(let [x,n,color,title] of [[w*.28,left,mint,'左'],[w*.72,right,amber,'右']]){
   glow(g,x,h*.32,r*.235,color,n/N*.51);g.beginPath();g.ellipse(x,h*.32,r*.142,r*.112,0,0,TAU);g.strokeStyle=color+'99';g.stroke()
   for(let j=0;j<Math.ceil(n);j++){
     let a=j*2.4,d=Math.sqrt((j+.34)/Math.max(4,n))*r*.084
     g.globalAlpha=clamp(n-j);point(g,x+Math.cos(a)*d*1.3,h*.32+Math.sin(a)*d,clamp(r*.014,3,10),color)
   }
   g.globalAlpha=1;label(g,title+'　'+n.toFixed(3),x,h*.123,color,16,'center')
  }
  label(g,'⟨n⟩',w*.5,h*.34,'#96aabb',13,'center')
  let dx=.82*w/(N+1)
  for(let k=0;k<=N;k++){
   let x=w*.09+k*dx,p=q.P[k]
   g.fillStyle='#29415c';g.fillRect(x+1,h*.6,dx-2,h*.25)
   g.fillStyle=amber;g.fillRect(x+1,h*(.85-.25*p),dx-2,h*.25*p)
   if(k%Math.max(1,Math.ceil(22/dx))===0||k===N)label(g,k,x+.5*dx,h*.85+19,'#c7d3e4',12,'center')
   if(p>.08&&dx>31)label(g,(p*100).toFixed(0)+'%',x+.5*dx,h*(.849-.25*p)-4,'#f7dbac',11,'center')
  }
  label(g,'P(k)　·　右阱粒子数分布',w*.09,h*.55,mint,14)
  put('readB','ΣP = '+q.norm.toFixed(8)+'　·　Var(k) = '+q.variance.toFixed(4)+'　·　⟨H⟩/J = '+q.energy.toFixed(4))
 })
}

function spectrumReal9(H){
 const m=H.length,V=Array.from({length:m},(_,i)=>Float64Array.from({length:m},(_,j)=>+(i===j)))
 for(let sweep=0;sweep<70;sweep++){
  let largest=0
  for(let p=0;p<m;p++)for(let q=p+1;q<m;q++){
   let h=H[p][q];largest=Math.max(largest,Math.abs(h));if(Math.abs(h)<1e-13)continue
   const theta=.5*Math.atan2(2*h,H[p][p]-H[q][q]),c=Math.cos(theta),s=Math.sin(theta)
   let x=H[p][p],y=H[q][q]
   H[p][p]=c*c*x+2*c*s*h+s*s*y;H[q][q]=s*s*x-2*c*s*h+c*c*y;H[p][q]=H[q][p]=0
   for(let k=0;k<m;k++){
    if(k!==p&&k!==q){let A=H[k][p],B=H[k][q];H[k][p]=H[p][k]=c*A+s*B;H[k][q]=H[q][k]=c*B-s*A}
    let a=V[k][p],b=V[k][q];V[k][p]=c*a+s*b;V[k][q]=c*b-s*a
   }
  }
  if(largest<1e-12)break
 }
 const E=H.map((r,i)=>r[i])
 return {E,V}
}
if(typeof module!=="undefined")module.exports.diagonalize=spectrumReal9
