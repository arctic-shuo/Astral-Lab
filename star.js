function neutron(){
 const cv=lab('03　/　NEUTRON STAR','中子星结构',`
 ${seg('smode',['磁极','内部剖面','质量–半径'])}
 <p id="sHint"></p>
 <div class="modelLinks10"><a href="#gr/star">计算表面钟 ↗</a></div>
 ${range('density','中心静质量密度',4,40,.1,12,' ×10¹⁷ kg/m³')}
 ${range('stiff','多方常数 K',110,340,1,195,' km²')}
 ${metrics({nsM:'引力质量',nsR:'星体半径',nsC:'紧致度 GM/Rc²',nsZ:'表面红移 z'})}
 <p id="branch"></p><div id="mag">
 ${range('freq','自转频率 ν',1,716,1,30,' Hz')}
 ${range('tilt','磁轴倾角',0,90,1,32,'°')}
 ${range('incl','视线与转轴夹角',1,90,1,46,'°')}
 <div class="row"><small>相对脉冲强度</small><span id="period" class="value"></span></div>
 <canvas class="figure" id="pulse"></canvas>
 ${range('ell','赤道椭率 ε',0,10,.1,1,' ×10⁻⁶')}${range('kpc','源距',.1,50,.1,1,' kpc')}
 ${metrics({strain:'h₀',gwfreq:'引力波频率'})}
 <p>引力波 · 慢放示意</p><canvas class="figure" id="gw"></canvas>
 <p>h₀ = 16π²GIεν²/(c⁴D)　·　I ≈ 0.35 MR²</p><p>三轴转子近似。椭率独立设定，波形按峰值缩放。</p></div>
 <div class="pair">${btn('spause','暂停自转')}${btn('sreset','恢复默认')}</div>
 <div class="pair">${btn('nsCsv','导出结构')}<a class="btn" href="#view/crab">蟹状星云</a></div>
 ${info('结构是怎样计算的','静态球对称完美流体，G = c = 1。采用教学用 Γ = 2 相对论多方状态方程 P = Kρ²、ε = ρ + P。从中心积分 dm/dr = 4πr²ε 和 dP/dr = −(ε+P)(m+4πr³P)/[r(r−2m)]，到压力降为零。没有使用观测拟合或特定核物质表。')}
 ${info('磁场与转动的近似','真空偶极磁力线和双高斯波束仅作示意，脉冲曲线按视线与两磁极夹角计算。为便于观察，自转采用慢放。静态 TOV 解不含旋转、磁力、辐射传输或 r 模不稳定性的修正。')}`,
 `<div class="topInfo"><div class="eyebrow" id="sCode"></div><strong id="nsLabel"></strong><small id="nsSub"></small></div><div class="stageFoot"><small id="sfoot">拖动改变视线 · 双指缩放</small>${ib('sHome','复位缩放','reset')}</div>`)
 const params={density:12,stiff:195,freq:30,tilt:32,incl:46,ell:1,kpc:1},s={...params}
 Object.assign(s,Scene10.values.star)
 for(const k of ['density','stiff'])setRange(k,s[k])
 let mode=0,model,curve=[],turn=0,paused=false,zoom=1,dirty=true,max,prevK=0
 const rad=TAU/360,convert=7.42616e-5
 function update(){
  Object.assign(Scene10.values.star,{density:s.density,stiff:s.stiff})
  if(prevK!==s.stiff){
   prevK=s.stiff;curve=[]
   for(let j=0;j<=118;j++){
    let density=2*Math.exp(j/118*Math.log(45)),{M,R}=Astro.star(s.stiff,density*convert,.042)
    curve.push({density,M,R})
   }
   max=curve.reduce((a,b)=>a.M>b.M?a:b)
  }
  model=Astro.star(s.stiff,s.density*convert)
  const {R,M,m,redshift}=model
  put('nsM',M.toFixed(3)+' M☉');put('nsR',R.toFixed(2)+' km');put('nsC',(m/R).toFixed(4));put('nsZ',redshift.toFixed(3))
  put('period',(1000/s.freq).toFixed(2)+' ms')
  put('branch','该序列的峰值质量约 '+max.M.toFixed(2)+' M☉。'+(s.density>max.density?'当前在峰值后的不稳定支。':'当前在峰值前的分支。'))
  put('sCode',['PULSAR　/　慢放示意','RADIAL PROFILE　/　静态解','TOV　/　Γ = 2'][mode])
  put('nsLabel',M.toFixed(2)+' M☉　·　'+R.toFixed(2)+' km')
  put('nsSub',mode===0?'磁轴 '+s.tilt+'°　/　'+s.freq+' Hz':'K = '+s.stiff+' km²')
  put('sHint',['倾斜的磁极扫过视线时，远处会看到周期性脉冲。试着让视线夹角接近磁轴倾角。','颜色代表局部静质量密度占中心值的比例。拖动白色标记，读取该半径的密度和包围质量。','固定 K，改变中心密度，一颗星对应曲线上的一个点。点击曲线可以选取模型。'][mode])
  put('sfoot',['拖动改变视线 · 双指缩放','横向拖动读取星体内部','实线为峰值前 · 虚线为峰值后'][mode])
  $('mag').hidden=mode!==0;$('spause').hidden=mode!==0;dirty=true
 }
 choose('smode',i=>{mode=i;update()})
 for(let k in s)adjust(k,v=>{s[k]=v;update()})
 click('sreset',()=>{Object.assign(s,params);for(let k in s)setRange(k,s[k]);zoom=1;turn=0;update()})
 click('sHome',()=>{zoom=1;dirty=true});click('spause',()=>{paused=!paused;put('spause',paused?'继续自转':'暂停自转')})
 click('nsCsv',()=>saveData('TOV-K'+s.stiff+'-rho'+s.density+'.csv','r_km,rho_kg_m3,M_solar\n'+model.profile.map(([x,y,m])=>[x,y/convert*1e17,m/1.47662504].join(',')).join('\n')))
 let probe=.55,closest=null
 function inspect(x,y){
  if(mode===1){probe=clamp((x/cv.clientWidth-.11)/.81);dirty=true}
  if(mode===2&&closest){s.density=clamp(+closest(x,y).toFixed(1),4,40);setRange('density',s.density);update()}
 }
 gesture(cv,{start:inspect,move:(dx,dy,x,y)=>{if(mode===0){s.incl=clamp(s.incl+Math.round(dy*.6),1,90);turn+=dx*.012;setRange('incl',s.incl);update()}else inspect(x,y)},zoom:f=>{zoom=clamp(zoom*f,.5,2.6);dirty=true}})
 function pulse(){
  const {g,w,h}=canvas($('pulse')),A=s.tilt*rad,B=s.incl*rad
  const signal=t=>{let theta=Math.acos(clamp(Math.sin(A)*Math.sin(B)*Math.cos(t)+Math.cos(A)*Math.cos(B),-1,1));return Math.exp(-.5*(theta/.27)**2)+Math.exp(-.5*((Math.PI-theta)/.27)**2)}
  for(let j=0;j<5;j++)line(g,5+j*(w-10)/4,8,5+j*(w-10)/4,h-26,'#93c4fa22')
  g.beginPath()
  for(let j=0;j<w-10;j++)g.lineTo(5+j,h-26-(h-36)*signal(j/(w-10)*TAU*2))
  g.strokeStyle='#89e6ff';g.lineWidth=1.8;g.stroke();let x=5+(turn/(2*TAU)%1+1)%1*(w-10)
  line(g,x,8,x,h-24,'#ffcd94');point(g,x,h-26-(h-36)*signal(turn),3.5,'#ffdeb5')
  label(g,'0',5,h-7);label(g,(2000/s.freq).toFixed(2)+' ms',w-5,h-7,'#acc5da',12,'right')
 }
 const crust=document.createElement('canvas');crust.width=crust.height=750
 const cg=crust.getContext('2d'),rand=random(677)
 for(let k=0;k<23000;k++){
  const u=rand()*750,v=rand()*750
  cg.globalAlpha=rand()*.3;point(cg,u,v,rand()*3+.4,k%2?'#2c67ba':'#ffffff')
 }
 function draw(){
  const {g,w,h}=canvas(cv),d=Math.min(w,h),X=w/2,Y=h*.535
  sky(g,w,h)
  if(mode===2){
   const L=55,B=h*.85,H=h*.61,W=w-90
   let x=r=>L+W*(r-4)/21,y=m=>B-H*m/2.3
   for(let i=5;i<=25;i+=w<500?5:2){line(g,x(i),B,x(i),B-H,'#9bc2ff22');label(g,i,x(i),B+18,'#bdc9e4',12,'center')}
   for(let j=0;j<=2.1;j+=.5){line(g,L,y(j),L+W,y(j),'#9bc2ff32');label(g,j.toFixed(1),L-10,y(j)+4,'#bdc9e4',12,'right')}
   label(g,'质量 M / M☉',L,B-H-10);label(g,'半径 R / km',L+W,B+39,'#bdc9e4',12,'right')
   for(let i=1;i<curve.length;i++){
    let a=curve[i-1],b=curve[i]
    if(a.density>=max.density&&i%3===0)continue
    line(g,x(a.R),y(a.M),x(b.R),y(b.M),a.density<max.density?'#7debe6':'#edab7e',2.5)
   }
   g.setLineDash([]);point(g,x(max.R),y(max.M),4,'#edab7e');label(g,'峰值 '+max.M.toFixed(2),x(max.R),y(max.M)-12,'#fbce94',13,'center')
   let a=x(model.R),b=y(model.M);glow(g,a,b,23,'#80efff');point(g,a,b,5,'white')
   closest=(u,v)=>curve.filter(p=>p.density>=4&&p.density<=40).map(p=>[Math.hypot(x(p.R)-u,y(p.M)-v),p.density]).sort((a,b)=>a[0]-b[0])[0][1]
   return
  }
  if(mode===1){
   const {R,profile}=model,r=d*.237,y=h*.451
   const col=g.createRadialGradient(X,y,0,X,y,r)
   for(let i=0;i<=80;i++){
    const a=profile[Math.round((profile.length-1)*i/80)],q=a[1]/profile[0][1]
    col.addColorStop(i/80,`rgb(${40+213*q} ${91+125*q*q} ${165-63*q+110*q**5})`)
   }
   glow(g,X,y,r*1.32,'#5d8dfe');point(g,X,y,r,col)
   let idx=Math.round(probe*(profile.length-1)),a=profile[idx],cx=X+r*probe
   line(g,X,y,X+r,y,'#fff9');g.beginPath();g.arc(X,y,r*probe,0,TAU);g.strokeStyle='#fff9';g.stroke();point(g,cx,y,5,'#fff')
   let left=w*.11,width=.81*w
   g.beginPath();for(let [x,rho] of profile)g.lineTo(left+width*x/R,h*.878-h*.13*rho/profile[0][1])
   g.strokeStyle='#9ae6ff';g.lineWidth=2;g.stroke()
   let xx=left+width*probe;line(g,xx,h*.75,xx,h*.88,'#ffdb95')
   label(g,'r = '+a[0].toFixed(2)+' km   M(r) = '+(a[2]/1.476625).toFixed(3)+' M☉',X,h*.71,'#fff',14,'center')
   label(g,'ρ = '+(a[1]/convert).toFixed(2)+' ×10¹⁷ kg/m³',X,h*.745,'#b9dcff',13,'center');return
  }
  pulse()
  {
   const I=.35*model.M*1.98847e30*(model.R*1000)**2
   const amp=16*Math.PI**2*6.6743e-11*I*s.ell*1e-6*s.freq**2/(299792458**4*s.kpc*3.08568e19)
   put('strain',amp.toExponential(3));put('gwfreq',2*s.freq+' Hz')
   const {g:c,w:a,h:b}=canvas($('gw')),mu=Math.cos(s.incl*rad)
   for(let j=0;j<2;j++){
    const color=j?'#7ccdfc':'#f7bc88',y=b*(.25+j*.5)
    label(c,j?'h×':'h+',0,y,color)
    line(c,25,y,a,y,'#ffffff25')
    c.beginPath()
    for(let i=25;i<a;i++){
     const ph=2*turn-(a-i)*TAU*4/(a-25)
     c.lineTo(i,y-(amp?b*.19:0)*(j?mu*Math.sin(ph):(1+mu*mu)*.5*Math.cos(ph)))
    }
    c.strokeStyle=color;c.stroke()
   }
   if(amp)for(let j=0;j<5;j++){
    const t=(turn/Math.PI+j)%5/5
    g.save();g.globalAlpha=.45*(1-t);g.beginPath();g.ellipse(X,Y,d*(.15+t*.5),d*(.15+t*.5)*.55,-.24,0,TAU);g.strokeStyle='#ffbe90';g.stroke();g.restore()
   }
  }
  let r=d*.148*zoom*model.R/12.5
  const az=s.incl*rad,al=s.tilt*rad,dx=Math.sin(al)*Math.sin(turn),dy=-(Math.cos(al)*Math.sin(az)-Math.sin(al)*Math.cos(turn)*Math.cos(az)),dz=Math.cos(al)*Math.cos(az)+Math.sin(al)*Math.cos(turn)*Math.sin(az)
  g.save();g.translate(X,Y);g.rotate(Math.atan2(dy,dx)+Math.PI/2)
  const proj=Math.hypot(dx,dy)
  g.globalCompositeOperation='lighter'
  for(let i=0;i<27;i++){
   const a=i*TAU/27
   for(let k of [1.55,2.3,3.5]){
    g.beginPath()
    for(let j=0;j<=94;j++){
     let b=j*Math.PI/94,l=k*Math.sin(b)**2*r,v=l*Math.sin(b)
     if(l<r*.96)continue
     g.lineTo(v*Math.cos(a),-proj*l*Math.cos(b)+v*Math.sin(a)*dz)
    }
    g.strokeStyle='rgba(84,167,255,'+(.22/k)+')';g.lineWidth=1.1;g.stroke()
   }
  }
  function beam(sign){
   g.save();g.scale(1,sign);let end=r*(1+4.2*proj)
   const grad=g.createLinearGradient(0,-.6*r*proj,0,-end)
   grad.addColorStop(0,'#b5eaff');grad.addColorStop(.22,'#579cffaa');grad.addColorStop(1,'#2670e000')
   for(let f of [.25,.58,1,1.38]){g.beginPath();g.moveTo(-.11*r,-r*.84*proj);g.lineTo(-f*r*.47,-end);g.lineTo(f*r*.47,-end);g.lineTo(.11*r,-r*.84*proj);g.fillStyle=grad;g.globalAlpha=.45;g.fill()}
   g.restore()
  }
  beam(dz>=0?-1:1);glow(g,0,0,2.4*r,'#307fff',.86)
  g.globalCompositeOperation='source-over'
  const grad=g.createRadialGradient(-r*.29,-r*.43,0,0,0,r)
  ;['#f8fcff','#bce0ff','#578de7','#162952','#9acaff'].forEach((c,i)=>grad.addColorStop([0,.4,.76,.96,1][i],c))
  point(g,0,0,r,grad)
  g.save();g.clip();g.rotate(turn);g.globalAlpha=.76;g.drawImage(crust,-r,-r,r*2,r*2);g.restore()
  g.globalCompositeOperation='lighter';beam(dz>=0?1:-1)
  glow(g,0,(dz>=0?-1:1)*r*.96*proj,r*.4,'#91deff')
  g.restore()
 }
 update();on(window,'resize',()=>dirty=true)
 animate(dt=>{if(!paused&&!mode){turn+=dt*TAU*(.08+.055*Math.sqrt(s.freq));dirty=true}if(dirty){draw();dirty=false}})
}
