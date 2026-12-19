'use strict'
// One-dimensional nonrelativistic dynamics. Units hbar=m=1.
const QWorld=(()=>{
const SQ=Math.sqrt,PI=Math.PI,eps=Number.EPSILON,dy=1/32
function V(s,x){
 const z=x-s.center,r=Math.abs(z),w=s.width,h=s.depth
 switch(s.type){
  case 'step':return z>=0?h:0
  case 'barrier':return r<=w/2?h:0
  case 'well':return r<=w/2?-h:0
  case 'double':return Math.abs(r-w/2)<.28?h:0
  case 'osc':return h*(z/w)**2
  case 'gauss':return h*Math.exp(-.5*(z/w)**2)
  case 'twin':return h*((z/w)**2-1)**2
  case 'coulomb':return -h/Math.hypot(1,z/w)
  case 'crystal':return r<9?h*(1+Math.cos(2*PI*z/w))/2:0
  case 'custom':return s.field?s.field.at(x):0
  default:return 0
 }
}
function erfc(x){
 const z=Math.abs(x),t=1/(1+.5*z)
 const q=t*Math.exp(-z*z-1.26551223+t*(1.00002368+t*(.37409196+t*(.09678418+t*(-.18628806+t*(.27886807+t*(-1.13520398+t*(1.48851587+t*(-.82215223+t*.17087277)))))))))
 return x===0?1:x<0?2-q:q
}
// Free and harmonic packets have exact Gaussian solutions on the real axis, including the phase.
class Gaussian{
 constructor(s){
  this.s={...s};this.t=0;this.dt=.003;this.norm=1;this.exact=true
  this.o=s.type==='osc'?SQ(2*s.depth)/s.width:0
  this.E=s.k**2/2+1/(8*s.sigma**2)+.5*this.o**2*((s.pos-s.center)**2+s.sigma**2)
  this.update()
 }
 update(){
  const {s,o,t}=this,u=o*t,c=Math.cos(u),sn=Math.sin(u),a=s.pos-s.center
  let ar=c,ai=(o?sn/o:t)/(2*s.sigma**2)
  this.std=s.sigma*Math.hypot(ar,ai)
  this.max=1/(SQ(2*PI)*this.std)
  this.mean=o?s.center+a*c+s.k*sn/o:s.pos+s.k*t
  this.p=o?-a*o*sn+s.k*c:s.k
  this.right=.5*erfc((s.center-this.mean)/(Math.SQRT2*this.std))
  const arg=Math.atan2(ai,ar)
  this.ph=(o?((this.mean-s.center)*this.p-a*s.k)/2:s.k*s.k*t/2)-.5*(arg+2*PI*Math.round((u-arg)/(2*PI)))
  this.quad=(-o*sn*ar+c*ai/(2*s.sigma**2))/(2*(ar*ar+ai*ai))
 }
 at(x){
  const q=x-this.mean,rel=q/this.std
  if(Math.abs(rel)>42)return [0,0,0]
  const g=SQ(this.max)*Math.exp(-.25*rel*rel),a=this.ph+q*(this.p+this.quad*q)
  return [g*Math.cos(a),g*Math.sin(a),g*g*(this.p+2*this.quad*q)]
 }
 step(n=1){this.t+=n*this.dt;this.update()}
}
class Harmonic{
 constructor(s,n){
  this.t=0;this.dt=.003;this.s={...s};this.n=n;this.exact=true
  this.o=SQ(2*s.depth)/s.width;this.E=this.o*(n+.5)
  this.mean=s.center;this.norm=1;this.right=.5;this.std=SQ((n+.5)/this.o)
  this.max=SQ(this.o/PI)
 }
 at(x){
  let y=(x-this.mean)*SQ(this.o)
  if(Math.abs(y)>40)return[0,0,0]
  let u=0,v=(this.o/PI)**.25*Math.exp(-y*y/2)
  for(let i=1;i<=this.n;i++){let next=SQ(2/i)*y*v-SQ((i-1)/i)*u;u=v;v=next}
  return [v*Math.cos(this.t*this.E),-v*Math.sin(this.t*this.E),0]
 }
 step(n=1){this.t+=n*this.dt}
}
// Exact matching of psi and its derivative. Integrate the outgoing (or decaying)
// solution backwards and scale it to unit incident amplitude on the left.
const scatterTypes=['free','step','barrier','well','double','crystal']
function transfer(r,v,L,E){
 const k2=2*(E-v),q=SQ(Math.abs(k2)),p=q*L,c=k2>0?Math.cos(p):Math.cosh(p),d=q===0?L:(k2>0?Math.sin(p):Math.sinh(p))/q
 const [a,b,x,y]=r
 return [c*a+d*x,c*b+d*y,c*x-k2*d*a,c*y-k2*d*b]
}
class Scattering{
 constructor(s){
  this.s={...s};this.t=0;this.dt=.003;this.continuum=true
  const w=s.width,h=s.depth,k=this.k=Math.max(.01,Math.abs(s.k)),E=this.E=.5*k*k
  const vr=this.vr=s.type==='step'?h:0
  this.q=SQ(2*Math.abs(E-vr))
  this.open=E>vr
  let r=[1,0,this.open?0:-this.q,this.open?this.q:0]
  const spans=[]
  switch(s.type){
   case 'crystal':for(let i=0;i<1152;i++)spans.push([-9+i/64,-9+(i+1)/64,V(s,s.center-9+(i+.5)/64)]);break
   case 'barrier':spans.push([-w/2,w/2,h]);break
   case 'well':spans.push([-w/2,w/2,-h]);break
   case 'double':if(w<=.56)spans.push([-w/2-.28,w/2+.28,h]);else spans.push([-w/2-.28,-w/2+.28,h],[-w/2+.28,w/2-.28,0],[w/2-.28,w/2+.28,h]);break
  }
  this.L=spans[0]?.[0]||0;this.R=spans[spans.length-1]?.[1]||0;this.spans=spans
  for(let i=spans.length-1;i>=0;i--){let entry=spans[i];entry[3]=r;r=transfer(r,entry[2],entry[0]-entry[1],E)}
  const [a,b,x,y]=r
  const u=.5*(a+y/k),v=.5*(b-x/k),m=u*u+v*v
  this.A=[u/m,-v/m]
  this.Tr=this.open?this.q/(k*m):0
  this.Re=((a-u)**2+(b-v)**2)/m
  this.r=r;this.max=(1+Math.sqrt(this.Re))**2
 }
 at(x){
  const z=x-this.s.center
  let r
  if(z<=this.L)r=transfer(this.r,0,z-this.L,this.E)
  else if(z>=this.R){
   const u=this.q*(z-this.R)
   r=this.open?[Math.cos(u),Math.sin(u)]:[Math.exp(-u),0]
  }else{
   let i=this.spans.length>4?Math.min(1151,Math.floor((z+9)*64)):this.spans.findIndex(p=>z<=p[1])
   let [l,b,v,p]=this.spans[i];r=transfer(p,v,z-b,this.E)
  }
  const [a,b]=this.A,xr=a*r[0]-b*r[1],xi=b*r[0]+a*r[1],p=this.t*this.E,c=Math.cos(p),d=Math.sin(p)
  return [xr*c+xi*d,xi*c-xr*d,this.k*this.Tr]
 }
 step(n=1){this.t+=n*this.dt}
}
// Sparse hand-drawn potential in laboratory coordinates. Interpolate between adjacent vertices.
class Field{
 constructor(){this.points=[]}
 lower(x){let a=0,b=this.points.length;while(a<b){let j=(a+b)>>1;if(this.points[j][0]<x)a=j+1;else b=j}return a}
 at(x){let i=this.lower(x),p=this.points[i],a=this.points[i-1];if(p&&p[0]===x)return p[1];if(!a||!p)return 0;return a[1]+(p[1]-a[1])*(x-a[0])/(p[0]-a[0])}
 line(a,y,b,z){
  if(a>b)return this.line(b,z,a,y)
  const left=a-dy,right=b+dy,l=this.at(left),r=this.at(right),start=this.lower(left)
  this.points.splice(start,this.lower(right)-start,...[[left,l],[a,y],...(a<b?[[b,z]]:[]),[right,r]])
 }
}


// Preserve spacing when extending the integration grid. Never renormalize away escaped flux.
class Adaptive{
 constructor(s,box,level=0){
  this.s={...s};this.t=0;this.dt=.003;this.box=box;this.n=level;this.added=0
  const L=box?s.box:Math.max(24,Math.ceil(s.sigma*10)),N=2*Math.round(L/dy)
  this.grid(N,box?s.center:s.pos,0)
  if(box)this.g.eigen(level)
  this.read()
 }
 grid(N,origin,pad){
  const s=this.s,old=this.g
  const g=new Astro.Wave(N,N*dy*.5,this.dt)
  for(let j=0;j<=N;j++)g.paint[j]=V(s,origin+g.x[j])
  const local={...s,type:'custom',pos:old||this.box?0:s.pos-origin,center:s.center-origin}
  g.reset(local)
  if(old){
   g.a.fill(0);g.b.fill(0)
   g.a.set(old.a,pad);g.b.set(old.b,pad)
   g.t=this.t;g.measure()
  }
  this.g=g;this.origin=origin
  this.lower=origin-g.L;this.upper=origin+g.L
 }
 read(){
  const g=this.g
  this.mean=this.origin+g.mean;this.right=g.right;this.norm=g.norm;this.E=g.E;this.max=g.max;this.std=g.std
 }
 grow(){
  const g=this.g,{N,a,b}=g
  let left=0,right=0
  for(let j=1;j<=192;j++){
   left+=a[j]*a[j]+b[j]*b[j]
   right+=a[N-j]*a[N-j]+b[N-j]*b[N-j]
  }
  let x=left>3.2e-12?768:0,y=right>3.2e-12?768:0
  if(!x&&!y)return
  if(N+x+y>98304){this.limited=true;return}
  this.grid(N+x+y,this.origin+(y-x)*dy/2,x)
  this.added++
 }
 step(n=1){
  if(this.box){this.t+=n*this.dt;return}
  while(n>0&&!this.limited){
   this.grow()
   if(this.limited)break
   const steps=Math.min(20,n);this.g.step(steps);this.t+=this.dt*steps;n-=steps
  }
  this.read()
 }
 at(x){
  const {g}=this,r=(x-this.origin+g.L)/g.dx
  if(r<0||r>g.N)return this.box?null:[0,0,0]
  const i=Math.max(0,Math.min(g.N-1,Math.floor(r))),f=r-i
  const a=g.a[i]*(1-f)+g.a[i+1]*f,b=g.b[i]*(1-f)+g.b[i+1]*f
  if(this.box)return [a*Math.cos(this.E*this.t),-a*Math.sin(this.E*this.t),0]
  const current=(g.a[i]*g.b[i+1]-g.b[i]*g.a[i+1])/g.dx
  return [a,b,current]
 }
}
function solve(s,mode,level){
 if(mode===2)return new Scattering(s)
 if(mode===1&&s.type==='osc')return new Harmonic(s,level)
 if(mode===0&&['free','osc'].includes(s.type))return new Gaussian(s)
 return new Adaptive(s,mode===1,level)
}
return {solve,V,Field,Gaussian,Harmonic,Adaptive,Scattering,scatterTypes}
})()
if(typeof module!=='undefined')module.exports=QWorld

