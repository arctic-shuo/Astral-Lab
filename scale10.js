'use strict'
// Retain the original camera's astronomical knots, and extend its tangent
// below 1,200 km to a full log-metre axis. No jumps in value or slope.
const Scale10=(P=>{
 const edge=P.min,k0=P.logScale(edge),ly=1/P.km*1000
 const slope=(P.logScale(edge+1e-6)-k0)*1e6
 const meters=Math.log10(ly),min=edge+(-15-meters-k0)/slope
 const logScale=s=>s<edge?k0+(s-edge)*slope:P.logScale(s)
 const position=l=>l<k0?Math.max(min,edge+(l-k0)/slope):P.position(l)
 const at=m=>position(Math.log10(m)-meters)
 const format=m=>{
  m=Number(m.toPrecision(4))
  const [factor,unit]=[[1e3,'km'],[1,'m'],[1e-3,'mm'],[1e-6,'μm'],[1e-9,'nm'],[1e-12,'pm'],[0,'fm']].find(a=>m>=a[0])
  return Number((m/(factor||1e-15)).toPrecision(4))+' '+unit
 }
 const stops=[
  [1e-15,'质子','电荷半径约 0.84 fm。光晕表示有限尺度，不代表内部粒子的运动。','scope/m=7','不确定性原理'],
  [1.65e-10,'氢原子','按氢原子 1s 波函数的概率密度在三维空间采样。玻尔半径约为 52.9 pm。','orbital','氢原子电子云'],
  [6e-7,'可见光','参考波长 550 nm。波峰间距随视野变化，曲线表示一个时刻的电场。','scope/c3','电磁波偏振'],
  [.0003,'微粒','比较热运动的速度和方向。示意粒子的个数、大小与速度经过缩放。','scope/d5','气体速率分布'],
  [1,'地面尺度','地表附近，两个静止时钟的钟速差约为 gh/c²。改变高度差可观察计时差。','gr/earth','地面双钟'],
  [1.6e4,'中子星尺度','按当前多方模型的质量和半径绘制剖面。光环标出表面，密度由同一组 TOV 方程计算。','gr/star','中子星表面钟'],
  [1.2e6,'行星尺度','逐渐拉远可进入使用星历的太阳系。这里改变了参照物，示意图的位置与时间不表示真实航行。','atlas/true/earth','地球']
 ]
 const marks=stops.map(([m])=>Math.log10(m))
 const index=x=>marks.findIndex((a,i)=>i===marks.length-1||x<(a+marks[i+1])/2)
 function cloud(seed,n=5300){
  // r has gamma density 4 r² exp(-2r/a0) / a0³, angles are isotropic.
  const stars=[]
  for(let i=0;i<n;i++){
   const r=-.5*Math.log(Math.max(1e-32,seed()*seed()*seed())),q=seed()*Math.PI*2,c=2*seed()-1,u=r*Math.sqrt(1-c*c)
   stars.push([u*Math.cos(q),u*Math.sin(q),r*c])
  }
  return stars
 }
 function prepare(){
  const atom=cloud(random(2010)),state=Scene10.values.star
  const body=Astro.star(state.stiff??195,(state.density??12)*7.42616e-5)
  return function paint(g,w,h,log,yaw,tilt,roll,names){
   const X=w*(w>860?.46:.5),Y=h*(h>550?.45:.49),r=Math.min(w*(w>860?.235:.39),h*.275)
   const {cos,sin,PI}=Math,sea='#70e6da',gold='#ffd08a',cold='#81afff'
   g.save();g.fillStyle='#040d18';g.fillRect(0,0,w,h);g.translate(X,Y)
   glow(g,0,0,r*2.35,'#144169',.45)
   for(let j=1;j<=4;j++){g.beginPath();g.arc(0,0,r*j/3,0,TAU);g.strokeStyle='#7faed52d';g.lineWidth=.9;g.stroke()}
   for(let j=0;j<12;j++){const u=j*PI/6;line(g,0,0,1.33*r*cos(u),1.33*r*sin(u),'#80bded16')}
   const co=cos(yaw),si=sin(yaw),ct=cos(tilt),st=sin(tilt)
   const project=(x,y,z)=>[x*co+z*si,y*ct+(x*si-z*co)*st]
   function layer(i,alpha){
    if(alpha<.001)return
    g.save();g.rotate(roll)
    const scale=10**Math.max(-.34,Math.min(.27,(marks[i]-log)*.21)),R=r*scale
    g.globalAlpha=alpha
    const light=(x,y,d,c,a)=>{glow(g,x,y,d,c,a*alpha);g.globalAlpha=alpha}
    if(i===0){
     light(0,0,R*1.65,'#5279fc',.65);light(0,0,R,'#ffb35b',.6)
     const rnd=random(17)
     for(let j=0;j<2800;j++){const a=rnd()*TAU,d=R*.36*Math.sqrt(-Math.log(1-rnd()));point(g,d*cos(a),d*sin(a),.3+1.1*rnd(),j%4?'#ffcd7160':'#b9e8ff90')}
    }else if(i===1){
     light(0,0,R*1.4,'#5965ff',.53)
     const u=R*5.2917721e-11/1.65e-10
     for(const [x,y,z] of atom){
      const [px,py]=project(x,y,z),d=Math.hypot(x,y,z)
      point(g,px*u,py*u,Math.max(.63,r*.005),d<.72?'#d5fffbae':d<1.6?'#86def0ad':'#959dff80')
     }
     light(0,0,R*.13,'#fff5b4',.86);point(g,0,0,2.4,gold)
    }else if(i===2){
     // A constant wavelength, seen through the same compressed radius as the other layers.
     const n=2*stops[i][0]/(5.5e-7*scale)
     for(let j=0;j<14;j++){
      g.beginPath()
      for(let k=0;k<=300;k++){const a=k/150-1;g.lineTo(a*r,r*(.085*(j-7)+.33*sin(n*PI*a+1.1*yaw)))}
      g.strokeStyle=j===7?sea:'#96bffc44';g.lineWidth=j===7?2.3:1;g.stroke()
     }
    }else if(i===3){
     const rnd=random(843)
     for(let j=0;j<340;j++){
      const [x,y]=project((rnd()-.5)*R*1.68,(rnd()-.5)*R*1.4,(rnd()-.5)*R*1.35)
      const u=(rnd()-.5)*R*.15,v=(rnd()-.5)*R*.15
      line(g,x-u,y-v,x,y,'#b3d3f26e',1);point(g,x,y,r*.009,j%5?sea:gold)
     }
    }else if(i===4){
     const height=Scene10.values.earth.height??1.7
     const U=R*(.36+.36*Math.sqrt(height/1.7))
     line(g,0,-U,0,U,'#76aec577');g.setLineDash([4,5])
     for(const s of [-1,1])line(g,-R,s*U,R,s*U,'#92c6ef44')
     g.setLineDash([])
     for(const s of [-1,1]){
      const col=s<0?sea:gold,y=s*U
      light(0,y,R*.66,col,.27)
      for(let j=0;j<60;j++){const u=j*TAU/60,v=j%5?.276:.25;line(g,cos(u)*R*v,y+sin(u)*R*v,cos(u)*R*.29,y+sin(u)*R*.29,col)}
      line(g,0,y,.09*R,y-.17*R,col,2);line(g,0,y,-.15*R,y+.02*R,col,2)
     }
     label(g,'h = '+height+' m',14,4,'#eff8ff',13)
    }else if(i===5){
     const size=R*body.R*1000/stops[i][0]
     light(0,0,size*1.95,cold,.6)
     for(let j=body.profile.length-1;j>=0;j-=4){
      const [a,d]=body.profile[j]
      point(g,0,0,a/body.R*size,'hsl('+(223-46*d/body.profile[0][1])+' 78% '+(23+58*d/body.profile[0][1])+'%)')
     }
     g.beginPath();g.arc(0,0,size,0,TAU);g.strokeStyle='#def1ff';g.lineWidth=1.5;g.stroke()
     label(g,'R = '+body.R.toFixed(2)+' km',0,4,'#062b45',13,'center')
    }else{
     light(0,R*.46,R*1.9,cold,.6)
     g.beginPath();g.arc(0,2*R,2.45*R,0,TAU);g.fillStyle='#0b2338';g.fill()
     g.strokeStyle='#7adfff';g.shadowBlur=15;g.shadowColor='#65d6ff';g.lineWidth=2;g.stroke()
    }
    g.restore()
   }
   let i=marks.findIndex(v=>v>=log)
   if(i<=0)layer(i===0?0:marks.length-1,1)
   else{
    const v=P.smooth((log-marks[i-1])/(marks[i]-marks[i-1]))
    layer(i-1,1-v);layer(i,v)
   }
   if(names){
    const j=index(log)
    label(g,stops[j][1],0,-r*1.24,'#edf5ff',w<600?16:21,'center')
    label(g,format(10**log)+'   ·   '+T('教学示意'),0,r*1.28,'#96cbe8',12,'center')
   }
   g.restore()
  }
 }
 return {min,meters,logScale,position,format,at,prepare,index,stops,cloud}
})(typeof Plot9==='undefined'?require('./chart9.js'):Plot9)
if(typeof module!=='undefined')module.exports=Scale10
