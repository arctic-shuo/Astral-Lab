'use strict'
// Distances for the navigator are heliocentric light years. Unit vectors use
// the Galactic centre, north and west, a right-handed frame. No recentering at sector boundaries.
const Plot9=(()=>{
 const pc=3.261563777,au=1/63241.077,rad=Math.PI/180
 const gal=(x,y,z)=>[-.05487556*x-.87343709*y-.48383502*z,-.86766615*x-.19807637*y+.45598378*z,-.49410943*x+.44482963*y-.74698224*z]
 function ra(a,d,r){let p=Math.cos(d*rad)*r;return gal(p*Math.cos(a*rad),p*Math.sin(a*rad),r*Math.sin(d*rad))}
 function ecl(q){const [x,y,z]=q;return gal(x*au,(y*.91748206-z*.39777716)*au,(y*.39777716+z*.91748206)*au)}
 const GC=8200*pc
 const stops=[
 ['orbits','太阳系',42*au,'42 AU','图谱为阅读而压缩了轨道间距。切换到等比，可用同一把尺比较行星大小与距离。','solar/atlas','行星与任务'],
 ['near','太阳近邻',50,'50 ly','蓝白星点按 HYG 的方向和距离定位。青色圆环标出已知系外行星的宿主系统，点选可查看参数。','atlas/local','恒星天球'],
 ['kepler','开普勒视场',3500,'3.5 kly','视锥朝向天鹅座与天琴座之间。沿锥面寻找青色星点，查看开普勒发现的行星和凌星光变。','scope/exo/Kepler-22%20b','系外行星与凌星'],
 ['galaxy','银河系全貌',81000,'81 kly','太阳保持在原点。银心位于银经 0° 方向，距太阳约 8.2 kpc。旋臂与核球是粒子模型。','gravity/kn','人马座 A*'],
 ['group','本星系群',3700000,'3.7 Mly','银河系与仙女座相距约 254 万光年。青色星点来自 LVDB，点选可读出星系的距离与观测误差。','sandbox','引力沙盒'],
 ['virgo','室女超星系团',85000000,'85 Mly','从本星系群到室女座星系团，光需要传播约 5400 万年。LVDB 近距星系与 OpenNGC 红移点叠加显示。','gravity/kn/m87','M87* 视界'],
 ['laniakea','拉尼亚凯亚',520000000,'520 Mly','拉尼亚凯亚按本动速度场划分。琥珀色星点用 OpenNGC 红移估距，蓝色丝状结构为示意，不能用来测量速度。','scope/m=1','引力与轨道'],
 ['cosmos','宇宙纤维网',3500000000,'3.5 Gly','星系沿纤维汇聚，留下尺度巨大的空洞。蓝色丝状结构采用统计模型，金色星点按红移估距。','view/deep','观测深场'],
 ['quasars','深度类星体网',24000000000,'24 Gly','类星体由活跃星系核供能。远处天体采用共动距离。蓝色底图为结构示意。点金色星标查看 Gaia DR3 候选体与估算距离。','cosmic','红移与距离'],
 ['edge','可观测宇宙',48000000000,'48 Gly','按本站参数，粒子视界半径约为 '+(Cosmos9.horizon*10).toFixed(1)+' 亿光年。球面标示光能抵达我们的范围，不代表物质的尽头。','cosmic','宇宙膨胀']
 ]
 const marks=stops.map(s=>Math.log10(s[2]))
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
 // Shape-preserving Hermite interpolation in log distance. Node derivatives
 // agree exactly, including at the two ends of the inner solar segment.
 const km=au/149597870.7,min=-1.96,knots=[min,-.62,...marks.map((_,j)=>j)],logs=[Math.log10(1200*km),Math.log10(.15*au),...marks]
 const slopes=logs.slice(1).map((v,i)=>(v-logs[i])/(knots[i+1]-knots[i]))
 const speed=logs.map((_,i)=>i===0?slopes[0]:i===logs.length-1?slopes[i-1]:2/(1/slopes[i-1]+1/slopes[i]))
 function logScale(t){
   t=Math.max(min,Math.min(9,t))
   let j=t<-.62?0:t<0?1:Math.min(10,2+Math.floor(t))
   const h=knots[j+1]-knots[j],u=(t-knots[j])/h,v=1-u
   return logs[j]*(1+2*u)*v*v+logs[j+1]*(1+2*v)*u*u+h*u*v*(speed[j]*v-speed[j+1]*u)
 }
 function scale(t){return 10**logScale(t)}
 function position(log){
   if(log<=logs[0])return min
   if(log>=logs.at(-1))return 9
   let lo=min,hi=9
   for(let k=0;k<43;k++){let m=(lo+hi)*.5;if(logScale(m)<log)lo=m;else hi=m}
   return (lo+hi)*.5
 }
 const scaleAt=d=>position(Math.log10(d))
 function format(d){return d<.006*au?Math.round(d/km).toLocaleString('en-US')+' km':d<.005?(d/au).toPrecision(3)+' AU':d>1e9?(d/1e9).toPrecision(3)+' Gly':d>1e6?(d/1e6).toPrecision(3)+' Mly':d>1e3?(d/1e3).toPrecision(3)+' kly':d.toPrecision(3)+' ly'}
 const landmarks=[
 ['太阳',[0,0,0],-1,3.4,'solar/0'],['银心 · Sgr A*',[GC,0,0],2.4,3.7,'gravity/kn'],
 ['比邻星',ra(217.3934657,-62.6761821,1.30119*pc),.45,1.23,'scope/exo/Proxima%20Cen%20b'],['天狼星',ra(101.287,-16.716,8.6),.63,1.43,'atlas/local'],
 ['TRAPPIST-1',ra(346.622,-5.041,40.66),.8,1.59,'scope/exo/TRAPPIST-1%20e'],['织女星',ra(279.234,38.784,25.04),.8,1.48,'atlas/local'],
 ['开普勒视场',ra(290.6667,44.5,2650),1.54,2.44,'atlas/local'],['猎户座大星云',ra(83.82,-5.39,1344),1.6,2.45,'view/orion'],
 ['蟹状星云',ra(83.63,22.014,6500),2.08,2.85,'view/crab'],['银河系',[GC,0,0],3.7,5.55,'atlas/galaxy'],
 ['M31 仙女座',ra(10.6847,41.269,2.54e6),3.69,4.72,'atlas/local'],['M33 三角座',ra(23.462,30.66,2.73e6),3.78,4.47,'archive/galaxies'],
 ['大麦哲伦云',ra(80.89,-69.76,163000),3.05,3.82,'archive/galaxies'],['小麦哲伦云',ra(13.186,-72.83,200000),3.12,3.91,'archive/galaxies'],
 ['M87 · 室女座',ra(187.706,12.391,54e6),4.68,5.88,'gravity/kn/m87'],['天炉座星系团',ra(54.62,-35.45,62e6),4.68,5.67,'archive/galaxies'],
 ['本星系群',[0,0,0],5.55,6.66,'atlas/group'],['巨引源方向',ra(243,-60,215e6),5.32,6.56,'atlas/laniakea'],
 ['后发座星系团',ra(194.95,27.98,320e6),5.6,6.69,'archive/galaxies'],['拉尼亚凯亚',[0,0,0],6.72,7.6,'atlas/laniakea'],
 ['3C 273 · z 0.158',ra(187.278,2.052,Cosmos9.length(.158)),6.84,7.7,'cosmic/0.158'],['3C 48 · z 0.367',ra(24.422,33.16,Cosmos9.length(.367)),7.08,7.91,'cosmic/0.367'],
 ['J1342+0928 · z 7.54',ra(205.533,9.477,Cosmos9.length(7.54)),8.03,9.2,'cosmic/7.54'],['我们的位置',[0,0,0],7.8,9.2,'atlas/orbits']]
 function basis(yaw,tilt,roll){let M=skyBasis(yaw,tilt),s=Math.sin(roll),c=Math.cos(roll);return M.map((q,i)=>i<3?q*c+M[i+3]*s:i<6?q*c-M[i-3]*s:q)}
 return {pc,au,km,gal,ra,ecl,GC,stops,marks,smooth,min,scale,logScale,position,scaleAt,format,landmarks,basis}
})()
