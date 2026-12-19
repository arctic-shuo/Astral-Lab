// Approximate J2000 elements: a, e, period, mean longitude, longitude of perihelion, inclination, node.
const planets=[
 ['太阳','SUN','#ffba4b',695700,0,0,0,0,0,0,0,'核心的氢聚变为太阳供能。光子离开光球后，约 8 分 19 秒到达地球轨道。'],
 ['水星','MERCURY','#b5aaa2',2439.7,.387099,.205636,87.969,252.25,77.46,7.005,48.33,'水星每公转两周自转三周。近日点与远日点的日照强度相差超过一倍。'],
 ['金星','VENUS','#eed3a0',6051.8,.723336,.00678,224.701,181.98,131.60,3.395,76.68,'金星逆向自转。厚重的二氧化碳大气使地表温度高于水星。'],
 ['地球','EARTH','#5ab9ff',6371,1.000003,.016711,365.256,100.46,102.94,0,0,'地球轨道半长轴约为一个天文单位。地轴约 23.4° 的倾斜造成四季。'],
 ['火星','MARS','#f38455',3389.5,1.52371,.093394,686.98,-4.55,-23.94,1.85,49.56,'表面的氧化铁让这颗岩石行星呈现红色。奥林帕斯山是太阳系最大的火山之一。'],
 ['木星','JUPITER','#ecd1b5',69911,5.20289,.048386,4332.59,34.4,14.73,1.304,100.47,'木星的质量超过其余七颗行星质量的总和。云带之间的高速气流塑造出长寿命风暴。'],
 ['土星','SATURN','#f6d797',58232,9.53668,.053862,10759.22,49.95,92.60,2.486,113.66,'冰粒与岩屑组成明亮的环系，颗粒各自沿轨道运行。卡西尼号曾穿过行星与内环之间的空隙。'],
 ['天王星','URANUS','#9adcd9',25362,19.189,.047257,30688.5,313.24,170.95,.773,74.02,'自转轴几乎躺倒在轨道面上，极区可以经历持续数十个地球年的白昼与黑夜。'],
 ['海王星','NEPTUNE','#6d92ff',24622,30.0699,.00859,60182,304.88,44.96,1.77,131.78,'海王星的存在曾由天王星轨道的微小异常推算。旅行者 2 号于 1989 年飞掠这里。']
]
const missions=[
 [1957,'斯普特尼克 1 号',3,'首颗人造地球卫星，以无线电信号开启航天时代。'],
 [1961,'东方 1 号',3,'加加林完成首次载人绕地飞行。'],[1962,'水手 2 号',2,'首次成功飞掠另一颗行星，确认金星极其炎热。'],
 [1969,'阿波罗 11 号',3,'人类第一次在地球的天然卫星月球上行走。'],
 [1972,'先驱者 10 号',5,'首艘穿越主小行星带并近距离考察木星的探测器。'],
 [1973,'水手 10 号',1,'借金星引力改变轨道，成为首艘飞掠水星的探测器。'],
 [1976,'海盗 1 号着陆',4,'着陆器在克律塞平原拍摄火星地表并研究土壤。'],
 [1977,'旅行者 1 号',6,'飞掠木星和土星，2012 年越过日球层顶。'],
 [1977,'旅行者 2 号',8,'唯一近距离飞掠全部四颗巨行星的探测器。'],
 [1986,'旅行者 2 号飞掠',7,'近距离观测天王星、卫星和暗淡的环。'],
 [1990,'哈勃空间望远镜',3,'在近地轨道上进行紫外、可见光和近红外观测。'],
 [1997,'卡西尼–惠更斯',6,'研究土星环系、泰坦及土卫二的冰质喷流。'],
 [2004,'信使号',1,'2011 年成为第一艘环绕水星运行的探测器。'],
 [2006,'新视野号',5,'借助木星引力加速，2015 年飞掠冥王星。'],
 [2011,'朱诺号',5,'进入木星极轨道，研究深层结构、磁场和极光。'],
 [2018,'帕克太阳探测器',0,'通过金星多次引力辅助深入太阳外层大气。'],
 [2020,'天问一号',4,'2021 年完成火星环绕与着陆，祝融号开展巡视探测。'],
 [2021,'韦布空间望远镜',3,'在日地 L₂ 附近绕行，观测从太阳系到早期星系的红外辐射。'],
 [2024,'欧罗巴快船',5,'前往木星系统，计划通过多次飞掠研究木卫二的宜居条件。']
]
const maps=[]
let loadMap
function loadTextures(){
 if(loadMap)return loadMap
 loadMap=new Promise(resolve=>{
  const scr=document.createElement('script')
  scr.onload=()=>{globeTextures.forEach((v,i)=>{let m=new Image();m.onload=()=>{let cv=document.createElement('canvas');cv.width=m.width;cv.height=m.height;let g=cv.getContext('2d');g.drawImage(m,0,0);maps[i]={w:m.width,h:m.height,data:g.getImageData(0,0,m.width,m.height).data}};m.src=v});resolve()}
  if(typeof globeTextures!=='undefined'){scr.onload();return}scr.src=asset('maps.js');document.head.append(scr)
 })
 return loadMap
}
const spheres=new Map()
function globe(g,i,x,y,r,rot=0,large=false){
 if(r<.2||x<-r*3||y<-r*3||x>g.canvas.width+3*r||y>g.canvas.height+r*3)return
 let col=planets[i][2],map=maps[i]
 let N=large?Math.ceil(clamp(r*2.6,180,1280)/2)*2:128
 let key=i+'-'+(large?'L':'S'),cache=spheres.get(key)
 let phase=large?Math.round(rot*360)/360:0
 if(!cache||cache.N!==N||cache.map!==map||cache.phase!==phase){
  const cv=cache&&cache.N===N?cache.cv:document.createElement('canvas');cv.width=cv.height=N;let ctx=cv.getContext('2d'),im=ctx.createImageData(N,N)
  const a=im.data,R=N/2,base=[1,3,5].map(k=>parseInt(col.slice(k,k+2),16))
  for(let j=0;j<N;j++){
   let v=(j+.5-R)/R,l=Math.sqrt(1-v*v),sy=map?Math.floor((.5+Math.asin(v)/Math.PI)*map.h):0
   for(let ix=Math.max(0,Math.floor(R-R*l));ix<=Math.min(N-1,R+R*l);ix++){
    let u=(ix+.5-R)/R,p=1-u*u-v*v;if(p<0)continue
    let z=Math.sqrt(p),f=i===0?.89+.24*z:.115+.98*Math.sqrt(clamp(-.66*u-.25*v+.65*z))
    let k=(j*N+ix)*4,idx=0
    if(map){let lon=.5+Math.atan2(u,z)/TAU+phase;idx=4*(sy*map.w+Math.floor((lon-Math.floor(lon))*map.w))}
    let rim=Math.pow(1-z,3.5)
    for(let c=0;c<3;c++)a[k+c]=(map?map.data[idx+c]:base[c])*f+(i===3?[70,140,255][c]:base[c]*.36)*rim
    a[k+3]=Math.min(255,p*R*160)
   }
  }
  ctx.putImageData(im,0,0);cache={cv,N,map,phase};spheres.set(key,cache)
 }
 g.save();g.translate(x,y);g.rotate(i===6?-.36:i===7?1.3:i===3?-.4:0)
 if(i===0){glow(g,0,0,r*3.6,'#f85806',.5);glow(g,0,0,r*1.7,'#ffb744',.85)}
 else glow(g,0,0,r*1.23,col,.24)
 function rings(start){
  let rand=random(20)
  for(let j=0;j<130;j++){
   let k=1.2+j*.0086;if(k>1.93&&k<2.01)continue
   g.beginPath();g.ellipse(0,0,k*r,k*.245*r,0,start,start+Math.PI)
   g.strokeStyle=`rgba(232,213,183,${(.24+.53*rand())*(k<1.48?.6:1)})`;g.lineWidth=Math.max(.38,r*.009);g.stroke()
  }
 }
 if(i===6)rings(Math.PI)
 g.drawImage(cache.cv,-r,-r,2*r,2*r)
 if(i===6)rings(0)
 g.restore()
}
function orbit(i,d,E){
 if(!i)return [0,0,0,0]
 const [,,,R,a,e,T,L,peri,inc,node]=planets[i],deg=TAU/360
 if(E==null){let m=(d/T%1)*TAU+(L-peri)*deg;E=m;for(let j=0;j<7;j++)E-=(E-e*Math.sin(E)-m)/(1-e*Math.cos(E))}
 let r=a*(1-e*Math.cos(E)),v=Math.atan2(Math.sqrt(1-e*e)*Math.sin(E),Math.cos(E)-e)+(peri-node)*deg
 let X=r*Math.cos(v),Y=r*Math.sin(v),Z=Y*Math.sin(inc*deg),n=node*deg
 Y*=Math.cos(inc*deg)
 return [X*Math.cos(n)-Y*Math.sin(n),X*Math.sin(n)+Y*Math.cos(n),Z,r]
}
function solar(key){
 let active=planets[+key]?+key:3,mode=0,paused=true,dt=Date.now()/86400000-10957.5,rate=12,rot=.09,yaw=.1,pitch=.85,z=1,pan=[0,0],names=true,ref=[],idx=17,dirty=true
 const cv=lab('04　/　SOLAR SYSTEM','太阳系漫游',`
 ${seg('system',['轨道','等比','尺度','近观'],0)}
 ${select('planet',Object.fromEntries(planets.map(([n,e],i)=>[i,n+' · '+e])),active)}
 <p id="planetFact"></p>
 ${metrics({size:'平均半径',period:'公转周期',au:'当前日距',delay:'光行时间'})}
 <div class="pair">${btn('look','近观星体','primary')}${btn('label','隐藏标注')}</div>
 <a class="btn" id="real" hidden>望远镜影像 ↗</a><hr>
 <div class="row"><b>轨道时钟</b><input type="date" id="date" min="1800-01-01" max="2050-12-31"></div>
 ${range('rate','时间倍速',-150,150,1,rate,' 日/秒')}
 <div class="pair">${btn('play','开始公转','primary')}${btn('now','今天')}</div>
 <hr><div class="row"><b>航天任务档案</b><small>19 个节点</small></div>
 ${select('mission',Object.fromEntries(missions.map(([a,b],j)=>[j,a+' · '+b])),idx)}
 <p id="history"></p>
 <div class="pair">${btn('past','上一站')}${btn('future','下一站')}</div>
 ${info('比例与数据','轨道页分别缩放各椭圆的半长轴并夸大星体尺寸。等比页令日距和半径共用 AU 尺度，细小目标额外标有空心定位圈。尺度页按真实半径比排列。近观的自转仅用于观察表面。地球采用地表贴图，其余为程序示意。')}
 ${info('计算精度','基于 JPL 近似 J2000 轨道根数和平均周期推进平近点角，以牛顿迭代求解开普勒方程。没有摄动和长期根数变化，仅作教学。时间选择为 UTC。任务按发射或标志性事件年份编排，点击可切换相关天体。')}`,
 `<div class="topInfo"><div id="solCode" class="eyebrow"></div><strong id="solTitle"></strong><small id="solSub"></small></div><div class="stageFoot"><small id="solFoot"></small><div class="controls">${ib('minus','缩小','minus')}${ib('plus','放大','plus')}${ib('home','重置镜头','reset')}</div></div>`)
 loadTextures();const today=dt
 function home(){pan=[0,0];yaw=.1;pitch=.85;z=1;dirty=true}
 function view(i){mode=i;home();update()}
 choose('system',view)
 function update(){
  const [name,en,col,r,a,e,T]=planets[active]
  put('solCode',['KEPLER　/　示意间距','TRUE SCALE　/　等比轨道','RADIUS　/　等比例半径','SURFACE　/　模拟外观'][mode])
  put('solTitle',name+'　'+en)
  put('solSub',mode===0?'椭圆分轨显示 · 星体放大':mode===1?'定位圈用于标记小于像素的天体':mode===2?'缩放查看岩石行星':'横向拖动旋转球体')
  put('planetFact',planets[active][11]);put('size',r.toLocaleString()+' km');put('period',!T?'—':T>1000?(T/365.256).toFixed(2)+' 年':T.toFixed(2)+' 日')
  put('look',mode===3?'返回轨道':'近观星体')
  put('solFoot',['拖动旋转 · 右键或 Shift 平移 · 点选天体','跟随所选天体 · 滚轮缩放','星体间距示意 · 拖动平移','球面示意 · 滚轮缩放'][mode])
  $('planet').value=active;$('real').hidden=![5,7].includes(active);$('real').href='#view/'+(active===7?'uranus':'jupiter')
  put('history',missions[idx][3]);$('mission').value=idx;dirty=true
 }
 function selectPlanet(i){scoreFor('solar',i);active=i;pan=[0,0];update()}
 $('planet').onchange=e=>selectPlanet(+e.target.value)
 click('home',home);click('look',()=>$('system').children[mode===3?0:3].click())
 function mission(i){idx=(i+missions.length)%missions.length;selectPlanet(missions[idx][2]);$('system').children[3].click()}
 $('mission').onchange=e=>mission(+e.target.value)
 click('past',()=>mission(idx-1));click('future',()=>mission(idx+1))
 click('label',()=>{names=!names;put('label',names?'隐藏标注':'显示标注');dirty=true})
 const date=()=>new Date((dt+10957.5)*86400000).toISOString().slice(0,10)
 $('date').onchange=e=>{if(e.target.value&&e.target.validity.valid){dt=e.target.valueAsNumber/86400000-10957.5;dirty=true}}
 function play(v){paused=!v;put('play',paused?'开始公转':'暂停公转')}
 click('now',()=>{dt=today;play(false);dirty=true});click('play',()=>play(paused));adjust('rate',v=>rate=v)
 function zoom(f){z=clamp(z*f,.22,mode===1?160000:mode===2?220:6);dirty=true}
 click('minus',()=>zoom(.7));click('plus',()=>zoom(1.5))
 cv.dataset.right="1";cv.oncontextmenu=e=>e.preventDefault()
 gesture(cv,{move:(dx,dy,x,y,e)=>{if(mode===3)rot-=dx*.002;else if(mode===2||e.shiftKey||e.buttons===2){pan[0]+=dx;pan[1]+=dy}else{yaw+=dx*.008;pitch=clamp(pitch-dy*.008,.06,1.57)}dirty=true},zoom,
 tap:(x,y)=>{let q=ref.map(([u,v,r,i])=>[Math.hypot(u-x,v-y),i,r]).filter(([d,i,r])=>d<Math.max(r,20)).sort((a,b)=>a[0]-b[0])[0];if(q){if(active===q[1])$('look').click();else selectPlanet(q[1])}}})
 function paint(){
  const {g,w,h}=canvas(cv),D=Math.min(w,h),W=w/2+pan[0],H=h*.54+pan[1]
  sky(g,w,h);ref=[]
  let dist=orbit(active,dt)[3];put('au',dist.toFixed(3)+' AU');put('delay',(dist*499.005/60).toFixed(2)+' min')
  if(document.activeElement!==$('date'))$('date').value=date()
  if(mode===3){globe(g,active,W,H,D*(active===6?.19:.33)*z,rot,true);return}
  if(mode===2){
   const list=planets.map(p=>p[3]*D*.33/695700*z),sum=list.reduce((x,y)=>x+2*y,0)
   let left=w*.52-sum/2+pan[0]
   list.forEach((r,i)=>{let x=left+r;left+=2*r+5;globe(g,i,x,H,r,0,r>90);ref.push([x,H,r,i])
   if(names&&(r>12||i===active))label(g,planets[i][0],x,H+Math.min(r+24,h*.34),i===active?'#ffe2ae':'#c0d3ef',13,'center')})
   return
  }
  const base=D*.46*z,co=Math.cos(yaw),si=Math.sin(yaw),p=Math.sin(pitch),k=Math.cos(pitch)
  function project(i,E){
   let [x,y,z]=orbit(i,dt,E),f=mode===1?base/31:i?base*([0,.148,.233,.317,.4,.558,.694,.828,.985][i])/planets[i][4]:0
   return [(x*co-y*si)*f,-((x*si+y*co)*p+z*k)*f]
  }
  const [u,v]=mode===1?project(active):[0,0],cx=W-u,cy=H-v
  if(mode===0){
   const rand=random(212)
   for(let j=0;j<1700;j++){let b=rand()*TAU,r=base*(.45+.056*rand());point(g,W+r*Math.cos(b),H+r*Math.sin(b)*p,.53,'#eef4ff55')}
  }
  for(let i=1;i<=8;i++){
   g.beginPath()
   for(let j=0;j<=300;j++){let [x,y]=project(i,TAU*j/300);g.lineTo(cx+x,cy+y)}
   g.strokeStyle=active===i?'#ffdea6bc':'#a6bee14d';g.lineWidth=active===i?1.35:.85;g.stroke()
  }
  const labels=[];for(let i=0;i<=8;i++){
   let [x,y]=project(i);x+=cx;y+=cy
   let r=mode===1?planets[i][3]/149597870.7*base/31:Math.max(3,[28,5,7,8,6,18,15,11,10][i]*clamp(D/700,.59,1.5)*Math.sqrt(z))
   if(x< -r*4-40||x>w+4*r+40||y< -4*r-40||y>h+4*r+40)continue
   globe(g,i,x,y,r,0,r>90);ref.push([x,y,r,i])
   if(active===i||r<2){g.beginPath();g.arc(x,y,Math.max(r+7,5),0,TAU);g.strokeStyle=active===i?'#ffdfa3':'#bddaf1';g.lineWidth=1;g.stroke()}
   if(names&&(i===active||mode===0||i>4||z>5))labels.push([x,y,r,i])
  }
  const boxes=[]
  for(let [x,y,r,i] of labels.sort((a,b)=>(b[3]===active)-(a[3]===active))){
   let candidate=null
   for(let [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,-1],[1,-1],[-1,1],[0,1.8],[0,-1.8]]){
    let u=x+dx*(r+22),v=y+dy*(r+14)
    if(u<20||u>w-20||v<68||v>h-49||boxes.some(q=>Math.abs(u-q[0])<44&&Math.abs(v-q[1])<18))continue
    if(ref.some(([a,b,c])=>Math.hypot(Math.max(0,Math.abs(a-u)-16),Math.max(0,Math.abs(b-v)-7))<c+1))continue
    candidate=[u,v];break
   }
   if(!candidate)continue
   const [u,v]=candidate;boxes.push([u,v])
   if(Math.abs(u-x)>18||Math.abs(v-y)>r+25)line(g,x,y,u,v,'#9cb1ce66')
   g.shadowBlur=6;g.shadowColor='#000';label(g,planets[i][0],u,v+4,active===i?'#ffe2aa':'#d4dff0',w<500?11:13,'center');g.shadowBlur=0
  }
 }
 on(window,'resize',()=>dirty=true)
 let count=-1,t=0
 update();if(key==='scale')$('system').children[2].click();if(key&&key.startsWith('mission')&&missions[+key.slice(7)])mission(+key.slice(7));if(key&&planets[+key])$('system').children[3].click()
 animate(d=>{if(!paused){dt+=d*rate;if(dt>18625||dt< -73048){dt=today;play(false)}dirty=true}
  if(mode===3&&!paused)rot+=d/38
  t+=d;let n=maps.filter(Boolean).length;if(n!==count){dirty=true;count=n}if(dirty&&(paused||t>.032)){paint();dirty=false;t=0}})
}
