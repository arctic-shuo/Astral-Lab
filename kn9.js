'use strict'
// G = c = M = 1, neutral photons. Separated Kerr-Newman equations in
// u = 1/r and m = cos(theta), with Mino time increasing towards the past.
function kn9Physics(){
 function metric(a,q){
  const d=1-a*a-q*q
  if(d< -1e-12)return null
  const plus=1+Math.sqrt(Math.max(0,d)),minus=1-Math.sqrt(Math.max(0,d))
  const energy=r=>{
   let h=Math.sqrt(r-q*q),v=r*r-3*r+2*q*q+2*a*h
   return v<=0?Infinity:(r*r-2*r+q*q+a*h)/(r*Math.sqrt(v))
  }
  let lo=plus+1e-5,hi=10
  for(let j=0;j<76;j++){let l=(lo*2+hi)/3,r=(lo+hi*2)/3;if(energy(l)>energy(r)||!isFinite(energy(l)))lo=l;else hi=r}
  return {plus,minus,isco:(lo+hi)/2}
 }
 function trace(x,y,a,q,angle,inner,precision=.062){
  let sn=Math.sin(angle),cs=Math.cos(angle),l=-x*sn,C=y*y+(x*x-a*a)*cs*cs
  const h=1/(1+Math.sqrt(Math.max(0,1-a*a-q*q))),A=a*a-a*l,B=C+(l-a)**2,D=a*a+q*q,F=a*a-C-l*l
  const step=precision/Math.max(2.2,Math.hypot(x,y))
  let u=0,v=1,m=cs,n=y*sn,phi=0,worst=0
  const ar=z=>z*(2*A-B+z*(3*B+z*(2*A*A-2*B*D)))
  const am=z=>z*(F-2*a*a*z*z)
  for(let k=0;k<1800;k++){
   let u0=u,m0=m,v0=v,n0=n,h2=step*.5
   let r1=ar(u),m1=am(m),r2=ar(u+h2*v),m2=am(m+h2*n),r3=ar(u+h2*(v+h2*r1)),m3=am(m+h2*(n+h2*m1))
   let r4=ar(u+step*(v+h2*r2)),m4=am(m+step*(n+h2*m2))
   u+=step*(v+step*(r1+r2+r3)/6);v+=step*(r1+2*r2+2*r3+r4)/6
   m+=step*(n+step*(m1+m2+m3)/6);n+=step*(m1+2*m2+2*m3+m4)/6
   let U=(u+u0)/2,M=(m+m0)/2
   // Transport the angular part along its local great circle. The atan2
   // increments include a pi jump at a polar crossing without dividing by sin²θ.
   let rate=Math.sqrt(Math.max(1e-14,C+l*l+a*a*M*M)),hL=step*rate,scale=Math.sin(hL)/rate
   let dp=Math.atan2(-l*scale,(1-m0*m0)*Math.cos(hL)-m0*n0*scale)-step*a*((1+A*U*U)/Math.max(1e-8,1-2*U+D*U*U)-1)
   worst=Math.max(worst,Math.abs(v*v-((1+A*u*u)**2-(1-2*u+D*u*u)*B*u*u)))
   if(inner>0&&(m0>0)!==(m>0)){
    let f=m0/(m0-m),r=1/(u0+f*(u-u0))
    if(r>=inner&&r<=26){
     const omega=Math.sqrt(r-q*q)/(r*r+a*Math.sqrt(r-q*q)),ut=(1+a*Math.sqrt(r-q*q)/r**2)/Math.sqrt(1-3/r+(2*q*q+2*a*Math.sqrt(r-q*q))/r**2),g=1/(ut*(1-omega*l))
     let dr=v0+f*(v-v0),dmu=n0+f*(n-n0),ft=g*ut*dmu/r,fphi=omega*ft
     let K1=-r*dr*(ft-a*fphi),K2=-(l-a-dmu/r*((r*r+a*a)*fphi-a*ft)),gamma=-x-a*sn
     let chi=Math.atan2(y*K1+gamma*K2,y*K2-gamma*K1)
     return {kind:'disk',r,phi:phi+dp*f,g,chi,omega,...polarization(g,r,dmu,chi),worst,steps:k+1}
    }
   }
   if(u<0){const f=u0/(u0-u);return {kind:'sky',phi:phi+dp*f,m:m0+f*(m-m0),worst,steps:k+1}}
   phi+=dp
   if(u>=h)return {kind:'capture',worst,steps:k+1}
  }
  return {kind:'critical',worst}
 }

 // Set R(r)=R'(r)=0 for a spherical photon orbit. Parameter x=r-1
 // avoids catastrophic cancellation near an extremal horizon.
 function critical(a,q,inc,N=380){
  if(!metric(a,q))return []
  const sn=Math.abs(Math.sin(inc)),d=Math.max(0,1-a*a-q*q)
  if(Math.abs(a)<1e-7){
    const r=(3+Math.sqrt(9-8*q*q))/2,b=r*r/Math.sqrt(r*r-2*r+q*q)
    return Array.from({length:N*2+1},(_,i)=>[b*Math.cos(Math.PI*i/N),b*Math.sin(Math.PI*i/N),r])
  }
  const root=(lo,hi,fn)=>{
    for(let k=0;k<82;k++){let x=(lo+hi)*.5;if(fn(x)>0)lo=x;else hi=x}
    return (lo+hi)*.5
  }
  const lambda=x=>(1+a*a-x*x+2*d+(d?2*d/x:0))/a
  const lens=x=>2*(1+x)*Math.sqrt(Math.max(0,1-(d?d/(x*x):0)))
  const horizon=Math.sqrt(d)
  if(sn<1e-6){
    const x=root(horizon,8,lambda),b=lens(x)
    return Array.from({length:N*2+1},(_,i)=>[b*Math.cos(Math.PI*i/N),b*Math.sin(Math.PI*i/N),1+x])
  }
  const center=x=>lambda(x)/sn-a*sn
  const middle=root(horizon,8,center)
  const lo=root(horizon,middle,x=>center(x)-lens(x)),hi=root(middle,8,x=>center(x)+lens(x))
  const top=[]
  for(let j=0;j<=N;j++){
    let x=lo+(hi-lo)*.5*(1-Math.cos(Math.PI*j/N))
    let xx=-lambda(x)/sn,yy=Math.sqrt(Math.max(0,lens(x)**2-center(x)**2))
    top.push([xx,yy,1+x])
  }
  return top.concat([...top].reverse().map(([x,y,r])=>[x,-y,r]))
 }
 function diskScale(mass,rate,inner){
   const c=299792458,GM=mass*1.32712440018e20,mp=1.67262192369e-27,sigmaT=6.6524587321e-29,sigma=5.670374419e-8
   const rg=GM/(c*c),edd=4*Math.PI*GM*mp*c/sigmaT,mdot=rate*edd/(.1*c*c)
   const T0=(3*GM*mdot/(8*Math.PI*sigma*(rg*inner)**3))**.25
   const temperature=r=>r<=inner?0:T0*((inner/r)**3*(1-Math.sqrt(inner/r)))**.25
   return {rg,edd,mdot,T0,Tmax:temperature(inner*49/36),temperature}
 }
 function polarization(g,r,dmu,chi){
   const mu=Math.min(1,Math.abs(g*dmu/r))
   // Chandrasekhar scattering atmosphere fit. Emission along a chosen
   // projected disk axis sets the zero of the educational Stokes plot.
   const degree=.1171*(1-mu)/(1+3.582*mu)
   return {mu,degree,Q:degree*Math.cos(2*chi),U:degree*Math.sin(2*chi)}
 }

 return {metric,trace,critical,diskScale,polarization}
}
const KN9=kn9Physics()
if(typeof module!=='undefined')module.exports=KN9
