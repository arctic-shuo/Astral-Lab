'use strict'
// The close-up is a sphere in the same catalogue frame. Surface meridians
// use a reference spin, pole directions are fixed near J2000. Light comes
// from the actual heliocentric state at the selected date.
const Surface9=(()=>{
 const km=Plot9.au/Ephemeris9.au
 const data=[
 ['太阳','sun',695700,'#ffd092',286.13,63.87,25.38,0],
 ['水星','mercury',2439.7,'#dfc6af',281.01,61.45,58.646,0],
 ['金星','venus_atmosphere',6051.8,'#eebc86',272.76,67.16,-243.025,0],
 ['地球','earth_daymap',6371,'#62c8ff',0,90,.99726968,280.46],
 ['火星','mars',3389.5,'#e58960',317.68,52.89,1.02595675,0],
 ['木星','jupiter',69911,'#f1d3b7',268.06,64.495,.41354,0],
 ['土星','saturn',58232,'#fece86',40.59,83.54,.44401,0],
 ['天王星','uranus',25362,'#93e6e5',257.31,-15.18,-.71833,0],
 ['海王星','neptune',24622,'#719aff',299.36,43.46,.67125,0],
 ['冥王星','pluto',1188.3,'#d6b192',132.99,-6.16,-6.38723,0],
 ['月球','moon',1737.4,'#c1d2df',269.995,66.54,27.321661,0]]
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
 const norm=a=>Math.hypot(...a)
 const unit=a=>{let L=norm(a);return a.map(u=>u/L)}
 function body(i,t,system,C){
   const [name,key,rad,col,alpha,delta,period,prime]=data[i]
   const world=Ephemeris9.project(system[i]),[x,y,d]=C.plot(world),r=rad*km*C.radius/C.R/d
   const ax=Plot9.ra(alpha,delta,1),a=alpha*Math.PI/180,b=delta*Math.PI/180
   let h=Plot9.gal(-Math.sin(a),Math.cos(a),0),v=Plot9.gal(-Math.sin(b)*Math.cos(a),-Math.sin(b)*Math.sin(a),Math.cos(b))
   let turn=prime/360+t/period-(i===3?.25:0)
   if(i===10){
    const toward=Ephemeris9.project(system[3]).map((z,j)=>z-world[j])
    turn=Math.atan2(dot(toward,v),dot(toward,h))/TAU
   }
   const sun=i===0?[0,0,1]:unit(world).map(u=>-u)
   const {M}=C,toView=a=>[dot(a,M.slice(0,3)),dot(a,M.slice(3,6)),dot(a,M.slice(6,9))]
   const star=toView(sun),f=i?(1+star[2])*.5:1
   return {x,y,r,d,name,key,col,world,i,rad,star,lit:f,polar:toView(ax),h:toView(h),v:toView(v),turn:turn%1}
 }
 function focusAngle(i,V,night=false){
   if(!i)return [.22,.79,0]
   let sun=unit(Ephemeris9.project(V[i])).map(t=>-t)
   let yaw=Math.atan2(sun[0],sun[2])+(night?Math.PI:.69),tilt=Math.asin(sun[1])*(night?-1:.91)
   let [x,y,z]=Plot9.ra(data[i][4],data[i][5],1),m=Plot9.basis(yaw,tilt,0)
   const r=Math.atan2(-(m[0]*x+m[1]*y+m[2]*z),m[3]*x+m[4]*y+m[5]*z)
   return [yaw,tilt,r]
 }
 return {data,km,body,focusAngle}
})()
