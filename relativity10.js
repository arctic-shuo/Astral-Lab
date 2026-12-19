'use strict'
// Native adaptation of dev/inputs/星穹-广义相对论.html. The same integrators
// are used by the lens, stellar structure and four course views.
function relativity10(key){
const {star,photon}=Astro
const gold='#ffda9c',mint='#7fe9e6',white='#f5f8ff',soft='#aec5dd'
let W,H,ctx2,back,backKey=''
function random(seed){return()=>{seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296}}
function seg(x,y,u,v,col,width=1){const a=ctx2;a.beginPath();a.moveTo(x,y);a.lineTo(u,v);a.strokeStyle=col;a.lineWidth=width;a.stroke()}
function dot(x,y,r,col){const a=ctx2;a.beginPath();a.arc(x,y,r,0,TAU);a.fillStyle=col;a.fill()}
function ring(x,y,r,col,lw=1,p=-Math.PI/2,q=3*Math.PI/2){const a=ctx2;a.beginPath();a.arc(x,y,r,p,q);a.strokeStyle=col;a.lineWidth=lw;a.stroke()}
function halo(x,y,r,col,strength=1){
 const a=ctx2,g=a.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
 a.save();a.globalAlpha=strength;dot(x,y,r,g);a.restore()
}
function txt(s,x,y,col=white,size=14,align='left',mono=false,bold=400){
 const a=ctx2;a.save();a.textAlign=align;a.textBaseline='middle'
 a.font=bold+' '+size+'px '+(mono?'Consolas,monospace':'"Microsoft YaHei","PingFang SC",sans-serif')
 a.fillStyle=col;a.shadowColor='#030918';a.shadowBlur=5;a.fillText(T(String(s)),x,y);a.restore()
}
function sky(a,w,h,kind){
 const rand=random(2123+kind)
 let grad=a.createLinearGradient(0,0,w*.9,h);grad.addColorStop(0,'#071324');grad.addColorStop(.5,'#050b17');grad.addColorStop(1,'#070e1c')
 a.fillStyle=grad;a.fillRect(0,0,w,h)
 halo(w*.82,h*.25,w*.72,'#143c69',.21);halo(w*.51,h*.52,w*.38,'#1d385f',.15)
 for(let i=0;i<w*h/410;i++){
  let x=rand()*w,y=rand()*h,z=rand()**7
  a.globalAlpha=.17+rand()*.68;dot(x,y,.28+.83*z,i%6?'#bad9f8':'#ffe7c5')
  if(i%55===4){halo(x,y,5,'#6ebfff',.36);dot(x,y,1,'#f9fdff')}
 }
 a.globalAlpha=1
 if(kind===0)earthLimb(a,w,h)
 if(kind===1){
  let x=w*.5,y=h*.5,r=Math.min(w*.081,h*.133)
  halo(x,y,3.3*r,'#dc6720',.28);halo(x,y,1.6*r,'#ffab52',.28)
  a.save();a.translate(x,y);a.rotate(-.17)
  for(let i=0;i<5200;i++){
   const t=rand()*TAU,k=(1.12+1.4*rand()**1.8)*r
   const px=Math.cos(t)*k,py=Math.sin(t)*k*(.16+rand()*.07)
   a.globalAlpha=.15+rand()*.6;dot(px,py,.35+rand()*.73,i%5?'#e58d53':'#ffecb5')
  }a.restore()
  ring(x,y,1.07*r,'#f88f4277',r*.15);ring(x,y,r,'#ffd092',1.5);dot(x,y,r-.8,'#010309')
 }
}
function earthLimb(a,w,h){
 const rand=random(991),r=Math.max(w*1.74,h*1.87),cx=w*.28,cy=h*.812+r
 const g=a.createRadialGradient(cx,cy,r-h*.25,cx,cy,r+h*.23)
 for(let [s,c] of [[0,'#020818'],[.29,'#08203e'],[.46,'#0d4579'],[.505,'#37a6e6'],[.518,'#91deff'],[.524,'#399bde'],[.58,'#1764be73'],[.72,'#13549238'],[1,'#12528400']])g.addColorStop(s,c)
 dot(cx,cy,r+h*.23,g)
 const at=x=>cy-Math.sqrt(r*r-(x-cx)**2)
 a.save();a.beginPath();a.arc(cx,cy,r-2,0,TAU);a.clip()
 for(let i=0;i<6600;i++){
  let x=rand()*w,y=at(x)+rand()**1.5*h*.24,t=rand()*.035+.006
  const no=Math.cos(x*.035+y*.12)+Math.sin(x*.012-y*.17)+Math.sin(x*.056+y*.217)
  a.globalAlpha=t*(1.3+Math.max(no,0)*2.2);a.fillStyle=(i%6)?'#90c7eb':'#173558'
  a.beginPath();a.ellipse(x,y,1+rand()*7,.22+rand()*.72,(x-cx)/r+.08*rand(),0,TAU);a.fill()
 }
 for(let i=0;i<38;i++){
  let x0=rand()*w,y0=at(x0)+(.04+rand()*.167)*h
  for(let j=0;j<37;j++){
   let d=rand()**2,x=x0+Math.sin(j*7.1)*d*w*.05,y=y0+Math.cos(j*4.6)*d*h*.025+(x-x0)*(x0-cx)/r
   a.globalAlpha=.18+rand()*.55;dot(x,y,.17+rand()*.69,'#ffdb92')
  }
 }
 const shade=a.createLinearGradient(0,h*.82,0,h)
 shade.addColorStop(0,'#01061800');shade.addColorStop(1,'#020718dc');a.globalAlpha=1;a.fillStyle=shade;a.fillRect(0,h*.82,w,h*.18)
 a.restore()
 const sx=w*.78,sy=at(sx)
 a.save();a.globalCompositeOperation='lighter'
 halo(sx,sy,h*.22,'#ff8e39',.48);halo(sx,sy,h*.073,'#ffdb78',.89);halo(sx,sy,h*.027,'#fff7dc')
 a.translate(sx,sy);a.rotate((sx-cx)/r);a.scale(1,.036);halo(0,0,w*.345,'#ffe9ae',.96);a.restore()
}
function canvasStart(k){
 const w=cv.clientWidth,h=cv.clientHeight,r=Math.min(2,window.devicePixelRatio||1)
 if(!w||!h)return false
 const key=[k,w,h,r].join('-')
 if(backKey!==key){
  W=w;H=h;cv.width=Math.round(w*r);cv.height=Math.round(h*r)
  back=document.createElement('canvas');back.width=cv.width;back.height=cv.height
  ctx2=back.getContext('2d');ctx2.setTransform(r,0,0,r,0,0);sky(ctx2,w,h,k);ctx2=ctx;backKey=key
 }
 ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(back,0,0);ctx.setTransform(r,0,0,r,0,0)
 ctx.lineCap='round';return true
}
function dial(x,y,r,color,sec,progress){
 const a=ctx2
 halo(x,y,r*1.48,color,.2)
 const g=a.createRadialGradient(x-r*.25,y-r*.31,0,x,y,r)
 g.addColorStop(0,'#152d46');g.addColorStop(1,'#070f1e')
 dot(x,y,r,g);ring(x,y,r,color+'7c',1);ring(x,y,r*.905,color+'24')
 for(let i=0;i<60;i++){
  let b=TAU*i/60,c=Math.cos(b),s=Math.sin(b)
  seg(x+c*r*(i%5?.83:.75),y+s*r*(i%5?.83:.75),x+c*r*.89,y+s*r*.89,i%5?color+'68':color,i%5?.8:1.6)
 }
 if(progress){
  ring(x,y,r*1.065,color+'33',3)
  ring(x,y,r*1.065,color,3,-Math.PI/2,TAU*sec/60-Math.PI/2)
  if(r>56)for(let i=0;i<4;i++)txt([60,15,30,45][i],x+r*.63*Math.sin(i*TAU/4),y-r*.63*Math.cos(i*TAU/4),soft,12,'center',true)
 }
 let ang=TAU*sec/60
 seg(x-r*.095*Math.sin(ang),y+r*.095*Math.cos(ang),x+r*.72*Math.sin(ang),y-r*.72*Math.cos(ang),color,2)
 dot(x,y,r*.076,color);dot(x,y,r*.033,'#101624')
}
function drawEarth(p){
 const {height,days}=p,x=W*.305,y=H*.657,r=Math.min(W*.094,H*.112),up=H*(.37-.161*Math.sqrt(height/10))
 const bx=W*.55,tx=bx+W*.04,fs=W<445?13:15
 const delta=height*9.81/(299792458**2)*days*86400*1e9
 ctx.setLineDash([3,5]);seg(x,up,bx+4,up,'#f0d7a884');seg(x,y,bx+4,y,'#8be4e981');seg(x,up+r+6,x,y-r-6,'#c9e4f773');ctx.setLineDash([])
 for(let j=0;j<3;j++){let py=y-r-7-(j+1)*(y-up-2*r-14)/4;dot(x,py,1.8,white);halo(x,py,7,'#8ad8ff',.52)}
 seg(bx,up,bx,y,'#a1b9d6bb');for(let yy of [up,y]){seg(bx-5,yy,bx+5,yy,'#d9e3f4',1.4);dot(bx,yy,2.3,white)}
 dial(x,up,r,gold,7,false);dial(x,y,r,mint,7,false)
 txt('高处钟',tx,up-12,gold,fs,'left',false,600);txt('+'+delta.toFixed(delta<.01?5:delta<.1?4:2)+' ns',tx,up+12,white,W<350?14:W<445?16:22,'left',true)
 txt('低处钟',tx,y-12,mint,fs,'left',false,600);txt(days+' 天',tx,y+13,white,fs+1)
 txt('h = '+height.toFixed(2)+' m',tx,(up+y)/2,soft,fs,'left',true)
}
function drawClock(p){
 const f=Math.sqrt(1-1/p.radius),r=Math.min(W*.155,H*.225),y=H*.486
 for(let j=0;j<2;j++){
  const x=W*(j?.758:.242),c=j?gold:mint,sec=(j?60*f:60)*fraction
  dial(x,y,r,c,sec,true)
  txt(j?'悬停钟':'远方参考钟',x,y-r-37,c,W<425?14:16,'center',false,600)
  txt(sec.toFixed(2)+' s',x,y+r+42,white,W<425?20:26,'center',true)
 }
 txt(fraction===1?'r / rₛ = '+p.radius.toFixed(2):'计时回放　× 10',W*.5,H*.91,soft,13,'center',fraction===1)
}
function drawRay(s){
 const {b,ray}=s
 const x=W*.5,y=H*.542,k=Math.min(H*.354/Math.max(6.1,b),W*.403/Math.max(7.4,b)),a=ctx,d=W<470?11:13
 let inc=y-b*k
 a.save();a.setLineDash([5,6]);seg(0,inc,W,inc,'#9cb3ca75')
 a.setLineDash([]);seg(0,y,W,y,'#9db4d529')
 for(let q=0;q<TAU;q+=Math.PI/6)seg(x,y,x+W*Math.cos(q),y+W*Math.sin(q),'#8ba9cf11')
 for(let j of [6,9,12,15,18,25,50,75,100,125,150])if(j*k<W*.78)ring(x,y,j*k,'#94b3e126')
 const x0=W*.12
 seg(x0,inc,x0,y,'#bcd6e981');for(let yy of [inc,y])seg(x0-4,yy,x0+4,yy,'#bcd6e9')
 txt('b',x0-10,(inc+y)/2,'#cedaec',16,'right',true)
 let rg=2*k;halo(x,y,rg*2.5,'#ff852f',.39);dot(x,y,rg,'#01030a')
 ring(x,y,rg,'#f7ac60',1.4);a.setLineDash([4,5]);ring(x,y,3*k,'#ffc785',1.3);a.setLineDash([])
 a.save();a.beginPath()
 let borderX=0,borderY=0,last,visible=[]
 for(const q of ray.points){
  const u=x+q[0]*k,v=y-q[1]*k
  if(!last)a.moveTo(u,v);else a.lineTo(u,v)
  if(u>=0&&u<=W&&v>=0&&v<=H-41){borderX=u;borderY=v;visible.push([u,v])}
  last=q
 }
 a.strokeStyle=fraction===1?'#50ddee45':'#50ddee15';a.lineWidth=5.5;a.stroke();a.strokeStyle=fraction===1?mint:'#6cbbc26a';a.lineWidth=2;a.stroke();a.restore()
 if(fraction!==1&&visible.length>1){
  const lastPt=Math.floor((visible.length-1)*fraction)
  a.save();a.strokeStyle=mint;a.lineWidth=2.2;a.beginPath();a.moveTo(...visible[0]);for(let u=1;u<=lastPt;u++)a.lineTo(...visible[u]);a.stroke()
  const [hx,hy]=visible[lastPt];halo(hx,hy,20,'#84ffe7',.94);dot(hx,hy,4,white);a.restore()
 }else if(!ray.caught&&visible.length>5){
  let [u,v]=visible.at(-1)
  let n=visible.length-2
  while(n>0&&Math.hypot(u-visible[n][0],v-visible[n][1])<24)n--
  let [u0,v0]=visible[n],ori=Math.atan2(v-v0,u-u0)
  let u1=u-9*Math.cos(ori),v1=v-9*Math.sin(ori)
  seg(u1,v1,u1-8*Math.cos(ori+.51),v1-8*Math.sin(ori+.51),mint,1.9)
  seg(u1,v1,u1-8*Math.cos(ori-.51),v1-8*Math.sin(ori-.51),mint,1.9)
 }
 if(ray.caught&&fraction===1){dot(borderX,borderY,3.8,white);halo(borderX,borderY,12,mint,.65)}
 let xi=W*.204
 let close=ray.points.filter(u=>u[0]*k+x>xi)[0],arY=close?y-close[1]*k:inc
 seg(xi-7,arY-4,xi,arY,mint,1.8);seg(xi-7,arY+4,xi,arY,mint,1.8)
 txt('入射光',xi,arY-18,mint,d,'center')
 let ly=H-22
 a.fillStyle='#070e1be8';a.fillRect(0,H-43,W,43)
 const space=W/3
 for(let i=0;i<3;i++){
  const t=['光路','视界 2rɢ','光子球 3rɢ'][i],lx=space*(.5+i)-(i===0?14:i===1?22:27)
  if(i===2)a.setLineDash([3,4]);seg(lx-15,ly,lx-1,ly,i===0?mint:gold,2);a.setLineDash([])
  txt(t,lx+5,ly,soft,d)
 }
 a.restore()
}
function drawStar(s){
 const {model,curve}=s,small=W<480
 const area={l:small?45:61,r:W-(small?22:34),t:small?64:77,b:H-53},L=area.l,R=area.r,T=area.t,B=area.b
 let minR=Math.floor(Math.min(...curve.map(x=>x.R)))-1,maxR=Math.ceil(Math.max(...curve.map(x=>x.R)))+1
 const peak=curve.reduce((a,b)=>a.M>b.M?a:b),maxM=Math.ceil((peak.M+.14)*4)/4
 const x=r=>L+(R-L)*(r-minR)/(maxR-minR),y=m=>B-(B-T)*m/maxM
 txt('质量 M / M☉',L,T-20,'#c1d4e7',12)
 for(let j=0;j<=maxM+.01;j+=.5){
  seg(L,y(j),R,y(j),'#9bb6d439');txt(j.toFixed(1),L-9,y(j),'#a7c1db',12,'right',true)
 }
 let stride=Math.ceil((maxR-minR)/(small?6:10))
 for(let j=minR;j<=maxR;j+=stride){seg(x(j),T,x(j),B,'#9bb6d426');txt(j,x(j),B+15,soft,12,'center',true)}
 txt('半径 R / km',R,B+37,soft,12,'right')
 let a=ctx;a.save();a.lineJoin='round'
 for(let j=1;j<curve.length;j++){
  const b=curve[j-1],c=curve[j]
  if(b.density>peak.density&&j%4===3)continue
  seg(x(b.R),y(b.M),x(c.R),y(c.M),b.density>peak.density?gold:mint,2.6)
 }
 let px=x(model.R),py=y(model.M)
 a.setLineDash([3,5]);seg(px,py,px,B,'#d0e4f89c');seg(L,py,px,py,'#d0e4f88f');a.setLineDash([])
 halo(px,py,20,mint,.55);ring(px,py,7,'#edffff94');dot(px,py,4,white)
 let ix=L+(R-L)*.28,iy=B-(B-T)*.29,r=Math.min((R-L)*.13,(B-T)*.188)*model.R/14
 if(!small){
  let radial=a.createRadialGradient(ix,iy,0,ix,iy,r)
  const pr=model.profile
  for(let i=0;i<=80;i++){
   const q=pr[Math.round((pr.length-1)*i/80)][1]/pr[0][1]
   radial.addColorStop(i/80,'rgb('+(40+213*q)+' '+(91+125*q*q)+' '+(165-63*q+110*q**5)+')')
  }
  halo(ix,iy,1.48*r,'#4884f1',.44);dot(ix,iy,r,radial);ring(ix,iy,r,'#9dccfa8f')
  for(let v of [.25,.5,.75])ring(ix,iy,r*v,'#ffffff30')
  seg(ix,iy,ix+r,iy,'#fcfefea8');dot(ix+r,iy,2,white)
  txt('密度剖面',ix,iy+r+15,soft,12,'center')
 }
 a.restore()
}

const text=put
const rhoConvert=7.42616e-5,solarRadius=2.95325008
const pages=[
 {
  id:'earth',name:'地面双钟',code:'NEAR EARTH',ref:'3 章第 1、5 节',title:'头顶和脚边的钟，一年能差多少？',
  data:{height:1.7,days:365},
  sliders:[['height','两只钟的高度差 h',.01,10,.01,2,'m'],['days','低处钟走过的时间',1,365,1,0,'天']],
  presets:[['33 厘米',{height:.33,days:365}],['1.70 米',{height:1.7,days:365}],['10 米',{height:10,days:365}]],
  math:'Δτ高 − Δτ低 ≈ Δτ低 × gh / c²',
  explain:'两只钟相对地面静止。取 g = 9.81 m/s²、c = 299 792 458 m/s，忽略高度范围内的重力变化。光脉冲从低处传到高处，接收频率低于发射频率。这里的纳秒数是弱场估算值。',draw:drawEarth
 },
 {
  id:'clock',name:'黑洞时钟',code:'SCHWARZSCHILD',ref:'8 章第 2 节',title:'黑洞质量加倍，悬停钟一定更慢吗？',
  data:{mass:10,radius:4},
  sliders:[['mass','黑洞质量 M',3,100,1,0,'M☉'],['radius','悬停半径 r / rₛ',1.01,18,.01,2,'']],
  presets:[['甲 · 10 M☉',{mass:10,radius:4}],['乙 · 20 M☉',{mass:20,radius:4}],['丙 · 20 M☉',{mass:20,radius:2}]],
  math:'dτ / dt = √(1 − rₛ / r)　　rₛ = 2GM / c²',
  explain:'黑洞无自旋、不带电。远方静止钟在无穷远处，悬停钟保持空间坐标不变。半径 r 是面积半径，半径为 r 的球面面积为 4πr²。悬停需要外力，靠近视界时所需的加速度会急剧增大。',draw:drawClock
 },
 {
  id:'light',name:'光线偏折',code:'NULL GEODESIC',ref:'8 章第 5 节',title:'一条光线能拐过 360 度吗？',
  data:{b:5.2},
  sliders:[['b','碰撞参数 b / rɢ',1,100,.001,3,'']],
  presets:[['5.19 · 捕获',{b:5.19}],['5.20 · 绕行',{b:5.20}],['8 · 掠过',{b:8}],['100 · 弱场',{b:100}]],
  math:'u″ + u = 3u²　　u = rɢ / r　　rɢ = GM / c²',
  explain:'从无穷远入射，初值为 u(0) = 0、u′(0) = rɢ / b。撇号表示对方位角求导。按 0.004 弧度的步长做四阶龙格–库塔积分。光线返回无穷远时，总偏折角等于累积方位角减去 π。弱场近似 α ≈ 4rɢ / b（弧度）仅在 b 远大于 rɢ 时可靠。',draw:drawRay
 },
 {
  id:'star',name:'中子星表面钟',code:'STELLAR STRUCTURE',ref:'11 章第 1、4 节',title:'如果把钟放到中子星表面呢？',
  data:{density:12,stiff:195},
  sliders:[['density','中心静质量密度',4,40,.1,1,'×10¹⁷ kg/m³'],['stiff','多方常数 K',110,340,1,0,'km²']],
  presets:[['低密度',{density:8,stiff:195}],['参考模型',{density:12,stiff:195}],['高密度',{density:20,stiff:195}]],
  math:'P = Kρ²　　ε = ρ + P　　Δτ表面 = Δt √(1 − 2GM / Rc²)',
  explain:'假定星体静态、球对称，内部为理想流体。采用 G = c = 1 的几何单位，从中心向外积分 TOV 方程，到压强为零时读出半径和引力质量。把两者代入外部史瓦西解即可计算表面钟的读数。此模型没有计入自转、振荡或黏滞阻尼。',draw:drawStar
 }
]

const active=Math.max(0,pages.findIndex(d=>d.id===key))
const params=pages.map(d=>({...d.data}))
const item=pages[active],data=params[active],next=pages[(active+1)%pages.length]
const channels=['earth','clock','ray','star']
const state=Scene10.values[channels[active]]
for(const [id,,min,max] of item.sliders){
 if(Number.isFinite(state[id]))data[id]=clamp(state[id],min,max)
}
const partner=[['scope/d6','比较运动光钟'],['gravity/clock','悬停钟与红移'],['gravity/ray','在透镜中追踪光线'],['star','查看同一颗中子星']]
const cv=lab('GR　/　0'+(active+1)+'　·　'+item.code,item.name,`
 <p class="question10">${item.title}</p>
 <div class="answer10" aria-live="polite"><small id="resultLabel"></small>
 <div id="value"><strong id="result"></strong> <span id="unit"></span></div><div id="aux"></div></div>
 ${item.sliders.map(([id,n,min,max,step,d,u])=>range(id,n,min,max,step,data[id],' '+u)).join('')}
 <div id="presets" class="presets10"></div>
 <div class="pair"><button id="grReset10">重置本页</button><a class="btn primary" href="#gr/${next.id}">${next.name} ${icon('next')}</a></div>
 <div id="values"></div><p id="hint"></p>
 <a class="link" id="grPartner" href="#${partner[active][0]}">${partner[active][1]} ↗</a>
 <details open><summary>计算依据</summary><p class="equation10">${item.math}</p><p>${item.explain}</p>
 <small>温伯格《引力论和宇宙论》第 ${item.ref}</small></details>`,
 `<div class="courseHead10"><span>0${active+1}　/　04</span><button class="primary" id="play" hidden>回放</button></div><p id="caption"></p>`)
cv.setAttribute('aria-describedby','caption')
const ctx=cv.getContext('2d');ctx2=ctx
let view={},curveKey,curve
let fraction=1,frame=0,playing=false,prevTime=0
function playbackLabel(){
 $('play').hidden=active!==1&&active!==2
 $('play').classList.toggle('playing',playing)
 text('play',playing?'暂停回放':fraction<1?'继续回放':active===1?'双钟计时':'沿光路回放')
}
function stopPlayback(reset){
 playing=false;cancelAnimationFrame(frame);prevTime=0
 if(reset)fraction=1
 playbackLabel()
}
function playbackTick(stamp){
 if(!playing)return
 if(prevTime)fraction=Math.min(1,fraction+Math.min(100,stamp-prevTime)/(active===1?6000:5200))
 prevTime=stamp
 paint()
 if(fraction<1)frame=requestAnimationFrame(playbackTick)
 else stopPlayback(true)
}
$('play').addEventListener('click',()=>{
 if(playing){stopPlayback(false);return}
 if(fraction===1)fraction=0
 playing=true;playbackLabel()
 frame=requestAnimationFrame(playbackTick)
})
function element(tag,cls,name){
 const e=document.createElement(tag);if(cls)e.className=cls;if(name)e.textContent=name;return e
}
function answer(label,result,unit,aux,values,hint,caption){
 text('resultLabel',label);text('result',result);text('unit',unit);text('aux',aux);text('hint',hint);text('caption',caption)
 $('value').classList.toggle('words',!unit)
 const rows=values.map(([l,r])=>{const div=element('div','line');div.append(element('span','',l),element('b','',r));return div})
 $('values').replaceChildren(...rows)
 cv.setAttribute('aria-label',pages[active].name+'。'+label+' '+result+' '+unit+'。'+aux+'。'+values.map(v=>v.join(' ')).join('，'))
}
function calculate(){
 const obj=params[active];view={...obj}
 if(active===0){
  const eps=9.81*obj.height/299792458**2,ns=obj.days*86400*1e9
  const fmt=v=>v===0?'0.00':v.toFixed(v<.01?5:v<.1?4:2)
  answer('高处钟多走的时间',fmt(eps*ns),'纳秒','两只钟的相对钟速差约为 '+eps.toExponential(3),
   [['直接计算 gh/c² × 时间',fmt(eps*ns)+' ns'],['先加 1 再减 1，随后乘时间',fmt(((1+eps)-1)*ns)+' ns']],
   eps+1===1?'先加 1 时，微小的钟速差被舍去了。这里的零来自浮点舍入。':'切换到 33 厘米，比较两种算法。它们在数学上等价，计算机却只能保留有限的有效数字。',
   '高度示意图。光脉冲由下向上传递，纳秒级时间差用数字表示，表针无法分辨。')
 }else if(active===1){
  const {mass,radius}=obj,rs=solarRadius*mass,f=Math.sqrt(1-1/radius)
  answer('远方过了 60 秒，悬停钟走过',(60*f).toFixed(2),'秒','与远方钟相比，少走了 '+(60*(1-f)).toFixed(2)+' 秒',
   [['史瓦西半径 rₛ',rs.toFixed(2)+' km'],['悬停半径 r',(rs*radius).toFixed(2)+' km'],['钟速比 dτ / dt',f.toFixed(5)]],
   '比较甲和乙，固定的是 r / rₛ。比较甲和丙，固定的是用千米表示的半径 r。',
   '初始画面显示远方钟走满 60 秒时的结果。点“双钟计时”以 10 倍速度回放。')
 }else if(active===2){
  let b=obj.b
  const ray=photon(b,.004,true);view.ray=ray
  const degrees=ray.delta*180/Math.PI,weak=4/b*180/Math.PI
  answer(ray.caught?'光线的结局':'总偏折角',ray.caught?'落入黑洞':degrees.toFixed(2),ray.caught?'':'度',
   ray.caught?'没有出射光线，散射角无定义。':degrees>=360?'累计偏折超过一整圈，保留全部绕行角度。':'光线掠过黑洞，重新飞向远处。',
   [['最近半径',ray.caught?'穿越视界':ray.closest.toFixed(3)+' rɢ'],['临界碰撞参数',Math.sqrt(27).toFixed(5)+' rɢ'],['弱场公式代入值',ray.caught?'不适用':weak.toFixed(2)+'°']],
   b<6?'临界值为 3√3 rɢ。试着在 5.19 和 5.20 之间切换，弱场公式在这里已不可靠。':'把碰撞参数增大到 100，比较数值积分和弱场估算。滑块可用方向键微调。',
   '光从左侧入射，沿水平虚线的方向射来。画面随 b 缩放，回放按轨迹采样顺序推进，不表示真实光速。')
 }else{
  const {stiff,density}=obj
  if(curveKey!==stiff){
   curveKey=stiff;curve=[]
   for(let i=0;i<=148;i++){
    const d=2*Math.exp(i/148*Math.log(45)),m=star(stiff,d*rhoConvert,.042)
    curve.push({M:m.M,R:m.R,density:d})
   }
  }
  const model=star(stiff,density*rhoConvert);view.model=model;view.curve=curve
  const {M,R,m,redshift}=model
  answer('远方过了 60 秒，表面钟走过',(60*Math.sqrt(1-2*m/R)).toFixed(2),'秒','同一颗星的表面引力红移 z = '+redshift.toFixed(4),
   [['引力质量 M',M.toFixed(3)+' M☉'],['星体半径 R',R.toFixed(2)+' km'],['紧致度 GM / Rc²',(m/R).toFixed(5)]],
   '只改变中心密度，白点会沿着同一条曲线移动。改变多方常数 K，整条曲线都会变化。',
   '白点标出当前星体。青色实线为峰值质量前的分支，金色虚线为峰值后的分支。')
 }
}
function paint(){
 if(cv.isConnected&&canvasStart(active))pages[active].draw(view)
}
function update(){
 stopPlayback(true)
 const page=pages[active],data=params[active]
 for(const [id,title,min,max,step,digits,unit] of page.sliders){
  const control=$(id),v=data[id];state[id]=v;setRange(id,v)
  control.value=String(v)
  control.style.setProperty('--fill',((v-min)*100/(max-min))+'%')
  const str=v.toFixed(digits)+(unit?' '+unit:'')
  control.setAttribute('aria-valuetext',str)
 }
 Array.from($('presets').children).forEach((el,i)=>{
  const on=Object.entries(page.presets[i][1]).every(([k,v])=>data[k]===v)
  el.setAttribute('aria-pressed',String(on))
 })
 calculate();paint()
}

for(const [id] of item.sliders)bind9(id,v=>{data[id]=v;update()})
for(const [title,values] of item.presets){
 const button=element('button','',title)
 button.onclick=()=>{Object.assign(data,values);update()}
 $('presets').append(button)
}
click('grReset10',()=>{Object.assign(data,item.data);update()})
on(window,'resize',paint)
keys=k=>{if(k===' '&&!$('play').hidden)$('play').click()}
const resize=new ResizeObserver(paint);resize.observe(cv)
clean.push(()=>{resize.disconnect();playing=false;cancelAnimationFrame(frame)})
update()
}
