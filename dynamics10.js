'use strict'
// Unit-tested, renderer-independent models for the four introductory laboratories.
const Dynamics10=(()=>{
 const pi=Math.PI,tau=pi*2,R=8.314462618,deg=pi/180,g0=9.80665
 const gamma=b=>1/Math.sqrt(1-b*b)
 const cycle=(x,p)=>(x%p+p)%p
 function period(L,A,g=g0){
  let x=1,y=Math.cos(A/2)
  for(let i=0;i<10;i++)[x,y]=[(x+y)/2,Math.sqrt(x*y)]
  return tau*Math.sqrt(L/g)/x
 }
 function pendulum(L,A,damp=0,g=g0){
  const q=g/L,T=period(L,A,g),E0=g*L*(1-Math.cos(A))
  let a=A,v=0,t=0
  function state(){
   const U=g*L*(1-Math.cos(a)),K=(L*v)**2/2
   return {a,v,t,T,U,K,E:K+U,E0,speed:L*v,T0:tau/Math.sqrt(q),acc:-q*Math.sin(a)-damp*v}
  }
  function step(dt){
   const n=Math.max(Math.ceil(dt*600),1),h=dt/n,half=Math.exp(-damp*h/2)
   for(let j=0;j<n;j++){
    v=v*half-h*q*Math.sin(a)/2
    a+=h*v
    v=(v-h*q*Math.sin(a)/2)*half
   }
   t+=dt
   return state()
  }
  return {state,step}
 }
 function pair(A,k,L,t){
  const q=g0/L,s=Math.sqrt(q),d=Math.sqrt(q+2*k)
  const u=A*Math.cos(s*t)/2,v=A*Math.cos(d*t)/2
  const p=-A*s*Math.sin(s*t)/2,r=-A*d*Math.sin(d*t)/2
  const a=u+v,b=u-v,va=p+r,vb=p-r
  const E1=.5*L*L*(q*a*a+va*va),E2=.5*L*L*(q*b*b+vb*vb),Ec=.5*L*L*k*(b-a)**2
  return {s,d,a,b,va,vb,E1,E2,Ec,E:E1+E2+Ec,beat:k>0?tau/(d-s):Infinity}
 }
 // M in radians, a in AU, period in sidereal years, velocity in km/s.
 function orbit(e,a,mass,M){
  const n=tau*Math.sqrt(mass/a**3),eta=Math.sqrt(1-e*e)
  M=cycle(M,tau)
  let E=e<.8?M:pi,lo=0,hi=tau
  for(let j=0;j<52;j++){
   const f=E-e*Math.sin(E)-M
   if(Math.abs(f)<1e-13)break
   if(f<0)lo=E;else hi=E
   const u=E-f/(1-e*Math.cos(E))
   E=u>lo&&u<hi?u:(lo+hi)/2
  }
  const c=Math.cos(E),s=Math.sin(E),r=a*(1-e*c),b=a*eta
  const f=n*a/r*149597870.7/(365.2568983*86400)
  const vx=-a*f*s,vy=b*f*c
  return {x:a*(c-e),y:b*s,vx,vy,speed:Math.hypot(vx,vy),n,r,E,M,T:tau/n,area:pi*a*b/12}
 }
 // Uniform B along +z. Positive charges turn clockwise in the xy plane.
 function helix(B,v,pitch,q,t){
  const omega=q*B,u=v*Math.sin(pitch),vz=v*Math.cos(pitch)
  const r=u/Math.abs(omega),T=tau/Math.abs(omega),sgn=Math.sign(omega)
  const x=r*Math.cos(omega*t),y=-r*Math.sin(omega*t)
  const vx=omega*y,vy=-omega*x
  return {x,y,z:vz*t,vx,vy,vz,ax:omega*vy,ay:-omega*vx,r,T,pitch:vz*T,omega,sgn}
 }
 function induction(B,w,N,S,t){
  const angle=w*t,peak=N*S*B
  return {angle,flux:peak*Math.cos(angle),emf:peak*w*Math.sin(angle),peak,rms:peak*w/Math.SQRT2}
 }
 function field(ratio,phase,polarizer,angle){
  const x=Math.cos(angle),y=ratio*Math.cos(angle+phase)
  const u=Math.cos(polarizer),v=Math.sin(polarizer)
  return {x,y,bx:-y,by:x,projection:u*x+v*y,
   intensity:(u*u+ratio*ratio*v*v+2*u*ratio*v*Math.cos(phase))/(1+ratio*ratio),
   s3:2*ratio*Math.sin(phase)/(1+ratio*ratio)}
 }
 // V in litres, p in kPa. One mole with constant gamma.
 function carnot(Th,Tc,ratio,t,g=5/3){
  const stage=Math.floor(cycle(t,4)),f=cycle(t,1),k=Th/Tc,L=Math.log(ratio),ad=Math.log(k)/(g-1)
  const x=[f*L,L+ad*f,ad+L*(1-f),ad*(1-f)][stage]
  const T=[Th,Th*k**(-f),Tc,Tc*k**f][stage]
  const V=10*Math.exp(x),p=R*T/V,Qh=R*Th*L,Qc=R*Tc*L
  return {stage,f,V,p,T,Vmax:10*ratio*Math.exp(ad),eta:1-Tc/Th,Qh,Qc,W:Qh-Qc,
   S:R*(x+Math.log(T/Th)/(g-1))}
 }
 function occupation(kT,mu,e){
  const x=(e-mu)/kT,mb=Math.exp(-x)
  return {be:1/Math.expm1(x),fd:mb/(1+mb),mb}
 }
 const maxwell=(v,kT,m)=>Math.sqrt(2/pi)*(m/kT)**1.5*v*v*Math.exp(-m*v*v/(2*kT))
 // Identical smooth hard spheres. Reflecting walls, elastic binary impulses,
 // nearest-neighbour hash cells. Velocity units are sqrt(kT/m).
 function gas(kT,m,count=256,seed=2718){
  let salt=seed
  const rnd=()=>((salt=Math.imul(salt,1664525)+1013904223>>>0)+.5)/4294967296
  const normal=()=>Math.sqrt(-2*Math.log(rnd()))*Math.cos(tau*rnd())
  const n=Math.ceil(Math.cbrt(count)),sigma=Math.sqrt(kT/m),diam=.052,wall=diam/2,mesh=18
  const particles=[],cells=new Int32Array(mesh**3),next=new Int32Array(count)
  let collisions=0,t=0,bound=0
  for(let i=0;i<count;i++){
   const c=k=>(Math.floor(i/n**k)%n+.5+(rnd()-.5)*.51)/n
   particles.push([c(0),c(1),c(2),normal()*sigma,normal()*sigma,normal()*sigma])
  }
  for(const a of particles)bound+=a[3]**2+a[4]**2+a[5]**2
  const normalization=Math.sqrt(count*3*kT/(bound*m))
  for(const a of particles)for(let k=3;k<6;k++)a[k]*=normalization
  function tick(dt){
   cells.fill(-1)
   for(let i=0;i<count;i++){
    const a=particles[i]
    for(let k=0;k<3;k++){
     a[k]+=dt*a[k+3]
     if(a[k]<wall){a[k]=2*wall-a[k];a[k+3]=Math.abs(a[k+3])}
     if(a[k]>1-wall){a[k]=2*(1-wall)-a[k];a[k+3]=-Math.abs(a[k+3])}
    }
    const X=Math.floor(a[0]*mesh),Y=Math.floor(a[1]*mesh),Z=Math.floor(a[2]*mesh)
    for(let z=Math.max(0,Z-1);z<=Math.min(mesh-1,Z+1);z++)
    for(let y=Math.max(0,Y-1);y<=Math.min(mesh-1,Y+1);y++)
    for(let x=Math.max(0,X-1);x<=Math.min(mesh-1,X+1);x++)
    for(let j=cells[x+mesh*(y+mesh*z)];j>=0;j=next[j]){
     const b=particles[j],dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
     const d=dx*dx+dy*dy+dz*dz
     if(d>diam*diam||d<1e-16)continue
     const f=((a[3]-b[3])*dx+(a[4]-b[4])*dy+(a[5]-b[5])*dz)/d
     if(f<=0)continue
     const gap=.5*(diam/Math.sqrt(d)-1)
     for(let k=0;k<3;k++){
      const delta=b[k]-a[k],kick=delta*f
      a[k+3]-=kick;b[k+3]+=kick
      a[k]=Math.max(wall,Math.min(1-wall,a[k]-gap*delta))
      b[k]=Math.max(wall,Math.min(1-wall,b[k]+gap*delta))
     }
     collisions++
    }
    const key=X+mesh*(Y+mesh*Z)
    next[i]=cells[key];cells[key]=i
   }
  }
  function step(dt){
   let max=0
   for(const a of particles)max=Math.max(max,Math.hypot(a[3],a[4],a[5]))
   const n=Math.max(1,Math.ceil(dt*max/(diam*.23)))
   for(let j=0;j<n;j++)tick(dt/n)
   t+=dt
   return state()
  }
  function state(){
   const speeds=particles.map(a=>Math.hypot(a[3],a[4],a[5]))
   const rms=Math.sqrt(speeds.reduce((sum,v)=>sum+v*v,0)/count)
   return {particles,speeds,rms,energy:.5*m*rms*rms*count,t,collisions,vp:Math.SQRT2*sigma}
  }
  return {step,state}
 }
 function clocks(beta,L,t){
  const G=gamma(beta),half=G*L,f=cycle(t,2*half)
  return {G,half,t,proper:t/G,x:beta*f,y:Math.abs(f/half-1),rest:Math.abs(cycle(t,2*L)/L-1)}
 }
 function twins(beta,D,u){
  const G=gamma(beta),T=2*D/beta,x=2*D*Math.min(u,1-u),t=T*u,s=u<.5?1:-1
  return {x,t,proper:t/G,T,total:T/G,beta:s*beta,simultaneous:t-s*beta*x,
   received:t-x,jump:2*beta*D,G}
 }
 // Fraunhofer limit for identical uniformly illuminated apertures. phi is in degrees.
 function slitIntensity(u,D,phi,k,d,a){
  const x=.5*k*a*u,sinc=Math.abs(x)<1e-8?1:Math.sin(x)/x
  return sinc*sinc*(1+Math.sqrt(Math.max(0,1-D*D))*Math.cos(k*d*u+phi*deg))
 }
 function doppler(beta,lambda){
  const ratio=Math.sqrt((1+beta)/(1-beta))
  return {ratio,z:ratio-1,observed:lambda*ratio,frequency:1/ratio,G:gamma(beta)}
 }
 return {slitIntensity,period,pendulum,pair,orbit,helix,induction,field,carnot,occupation,maxwell,gas,clocks,twins,doppler,gamma,cycle,R,deg,g0}
})()
if(typeof module!=='undefined')module.exports=Dynamics10
