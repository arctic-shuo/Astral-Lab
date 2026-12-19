// All solvers are independent from the page and tested in Node.
'use strict'
const Astro=(()=>{
const TAU=2*Math.PI,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
class Wave{
 constructor(N=1536,L=24,dt=.003){
  this.N=N;this.L=L;this.dx=2*L/N;this.dt=dt
  for(const k of ['a','b','v','x','rr','ri','ur','ui','br','bi','paint'])this[k]=new Float64Array(N+1)
  for(let i=0;i<=N;i++)this.x[i]=this.dx*i-L
 }
 reset({pos,k,sigma,center,depth,width,type}){
  const {N,dx,dt,x,a,b,v,paint,rr,ri,ur,ui}=this
  this.t=0;this.c=center
  let norm=0
  for(let i=0;i<=N;i++){
   const z=x[i]-center,r=Math.abs(z),h=depth,w=width
   switch(type){
    case 'free':v[i]=0;break
    case 'step':v[i]=z>=0?h:0;break
    case 'barrier':v[i]=r<=w/2?h:0;break
    case 'well':v[i]=r<=w/2?-h:0;break
    case 'double':v[i]=Math.abs(r-w/2)<.28?h:0;break
    case 'osc':v[i]=h*(z/w)**2;break
    case 'gauss':v[i]=h*Math.exp(-.5*(z/w)**2);break
    case 'twin':v[i]=h*((z/w)**2-1)**2;break
    case 'coulomb':v[i]=-h/Math.sqrt(1+(z/w)**2);break
    case 'crystal':v[i]=r<9?h*(1+Math.cos(TAU*z/w))/2:0;break
    case 'custom':v[i]=paint[i];break
   }
   let q=x[i]-pos,g=i&&i<N?Math.exp(-.25*(q/sigma)**2):0
   a[i]=g*Math.cos(q*k);b[i]=g*Math.sin(q*k);norm+=g*g*dx
  }
  norm=Math.sqrt(norm)
  for(let i=0;i<=N;i++){a[i]/=norm;b[i]/=norm}
  // (I+i dt H/2) psi_new = (I-i dt H/2) psi_old. Dirichlet endpoints.
  const off=this.off=-dt/(4*dx*dx)
  for(let i=1;i<N;i++){
   const re=1+off*ui[i-1],im=dt*(1/dx**2+v[i])*.5-off*ur[i-1],d=re*re+im*im
   rr[i]=re/d;ri[i]=-im/d;ur[i]=-off*ri[i];ui[i]=off*rr[i]
  }
  this.measure()
 }
 // Select a real eigenvector of the finite-box Hamiltonian by a Sturm count
 // followed by shifted inverse iteration (same dx and boundaries as propagation).
 eigen(level){
  const {dx,N,a,b,v}=this,off=-.5/(dx*dx),c=off*off
  const d=v.map(x=>x-2*off),p=new Float64Array(N+1),rhs=p.slice()
  let lo=Math.min(...v)-1,hi=Math.max(...v)-4*off+1
  function pivot(x){return Math.abs(x)<1e-14?(x<0?-1:1)*1e-14:x}
  for(let j=0;j<68;j++){
   let e=(lo+hi)/2,t=0,count=0
   for(let i=1;i<N;i++){
    t=pivot(d[i]-e-(i===1?0:c/t));if(t<0)count++
   }
   if(count<=level)lo=e;else hi=e
  }
  let e=(lo+hi)/2+2e-10
  b.fill(0);a.fill(0)
  for(let i=1;i<N;i++)a[i]=Math.sin((level+1)*i*Math.PI/N)+.015*Math.cos(.31*i)
  for(let j=0;j<5;j++){
   for(let i=1;i<N;i++){
    const q=i===1?0:off/p[i-1]
    p[i]=pivot(d[i]-e-q*off);rhs[i]=a[i]-q*rhs[i-1]
   }
   let sum=0
   for(let i=N-1;i>=1;i--){a[i]=(rhs[i]-off*a[i+1])/p[i];sum+=a[i]*a[i]*dx}
   for(let i=1;i<N;i++)a[i]/=Math.sqrt(sum)
  }
  let first=a.find(x=>Math.abs(x)>1e-5)
  if(first<0)for(let i=1;i<N;i++)a[i]*=-1
  this.measure()
  return this.E
 }
 step(n=1){
  const {N,dt,a,b,rr,ri,ur,ui,br,bi,off}=this
  // Solve for psi_new + psi_old with RHS 2 psi_old.
  for(let l=0;l<n;l++){
   for(let i=1;i<N;i++){
    let p=2*a[i]+off*bi[i-1],q=2*b[i]-off*br[i-1]
    br[i]=p*rr[i]-q*ri[i];bi[i]=p*ri[i]+q*rr[i]
   }
   let A=0,B=0
   for(let i=N-1;i>0;i--){
    let r=br[i]-ur[i]*A+ui[i]*B
    B=bi[i]-ur[i]*B-ui[i]*A;A=r
    a[i]=A-a[i];b[i]=B-b[i]
   }
  }
  this.t+=dt*n;this.measure()
 }
 measure(){
  const {N,x,dx,a,b,v,c}=this
  let norm=0,m=0,m2=0,right=0,E=0,max=0
  for(let i=1;i<=N;i++){
   let p=(a[i]**2+b[i]**2)*dx
   norm+=p;m+=p*x[i];m2+=p*x[i]**2;max=Math.max(max,p/dx)
   if(x[i]>c)right+=p;else if(x[i]===c)right+=.5*p
   E+=((a[i]-a[i-1])**2+(b[i]-b[i-1])**2)/(2*dx)+p*v[i]
  }
  Object.assign(this,{norm,mean:m,std:Math.sqrt(Math.max(0,m2-m*m)),right,E,max})
 }
}
// Static cold fluid. G=c=1, length in km, P=K rho^2, epsilon=rho+P.
// Use h=ln(1+2 K rho) to avoid the numerical zero-pressure tail.
function star(K,rhoc,dr=.024){
 let h=Math.log1p(2*K*rhoc),r=.0001,m=4*Math.PI*r**3*(rhoc+K*rhoc**2)/3
 const profile=[[0,rhoc,0]]
 function slope(x,u,y){
  const d=Math.max(0,Math.expm1(y)/(2*K)),p=K*d*d
  return [4*Math.PI*x*x*(d+p),-(u+4*Math.PI*x*x*x*p)/(x*(x-2*u))]
 }
 for(let i=0;h>0&&i<6000;i++){
  let a=slope(r,m,h),b=slope(r+dr/2,m+a[0]*dr/2,h+a[1]*dr/2),
      c=slope(r+dr/2,m+b[0]*dr/2,h+b[1]*dr/2),d=slope(r+dr,m+c[0]*dr,h+c[1]*dr)
  let dh=dr*(a[1]+2*b[1]+2*c[1]+d[1])/6,dm=dr*(a[0]+2*b[0]+2*c[0]+d[0])/6
  let f=dh< -h?-h/dh:1
  m+=f*dm;r+=f*dr;h=f<1?0:h+dh
  profile.push([r,Math.expm1(h)/(2*K),m])
 }
 return {R:r,m,M:m/1.47662504,redshift:1/Math.sqrt(1-2*m/r)-1,profile}
}
// Null ray from infinity. u=GM/(rc²), impact parameter in GM/c².
function photon(b,step=.012,trace=false){
 let u=0,v=1/b,p=0,points=[],max=0,caught=false
 const f=x=>3*x*x-x
 for(let i=0;i<Math.ceil(40/step);i++){
  if(trace&&u>.0005)points.push([-Math.cos(p)/u,Math.sin(p)/u])
  const a=f(u),w=v+a*step/2,c=f(u+v*step/2),z=v+c*step/2,d=f(u+w*step/2),e=v+d*step,g=f(u+z*step)
  const du=step*(v+2*w+2*z+e)/6
  v+=step*(a+2*c+2*d+g)/6
  max=Math.max(u,max)
  if(u+du<=0){p+=step*(-u/du);break}
  if(u+du>=.5){p+=step*((.5-u)/du);caught=true;break}
  u+=du;p+=step
 }
 return {p,points,caught,delta:caught?null:p-Math.PI,closest:caught?2:1/max}
}
// Velocity Verlet in AU, days, solar masses.
const mu=.000295912208286
function advance(bodies,h,n=1){
 function kick(){
  for(let i=0;i<bodies.length;i++)for(let j=0;j<i;j++){
   const a=bodies[i],b=bodies[j],x=b.x-a.x,y=b.y-a.y
   const f=mu*h*.5/Math.pow(x*x+y*y+1e-6,1.5)
   a.u+=f*b.m*x;a.v+=f*b.m*y;b.u-=f*a.m*x;b.v-=f*a.m*y
  }
 }
 for(let i=0;i<n;i++){kick();for(let b of bodies){b.x+=b.u*h;b.y+=b.v*h}kick()}
}
return {Wave,star,photon,mu,advance,clamp,TAU}
})()
if(typeof module!=='undefined')module.exports=Astro
