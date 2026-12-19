'use strict'
// Dirichlet well in the orthonormal sine basis. Time variable = t / T_rev,
// T_rev = h/E1. Energies are in units of E1; x and sigma in units of L.
const BoxLevels9=(()=>{
 const N=64,n2pi=Math.PI*2,pi=Math.PI
 const eig=(n)=>[[1,0,n]]
 const energy=(L,m)=>.3760301626/(m*L*L)
 function pair(n,m,ratio,phi){
   if(n===m)return eig(n)
   const a=Math.sqrt(1-ratio),b=Math.sqrt(ratio)
   return [[a,0,n],[b*Math.cos(phi),b*Math.sin(phi),m]]
 }
 function packet(center,k,sigma=.07,dim=N){
   let c=[],norm=0
   for(let n=1;n<=dim;n++){
    let x=0,y=0
    for(let j=1;j<768;j++){
      const u=j/768,s=Math.exp(-.25*((u-center)/sigma)**2)*Math.sin(pi*n*u)
      x+=s*Math.cos(k*u);y+=s*Math.sin(k*u)
    }
    c.push([x,y,n]);norm+=x*x+y*y
   }
   return c.map(([a,b,n])=>[a/Math.sqrt(norm),b/Math.sqrt(norm),n])
 }
 function flow(c,t){
   return c.map(([a,b,n])=>{
     const z=(t%1)*n*n*n2pi,co=Math.cos(z),si=Math.sin(z)
     return [a*co+b*si,b*co-a*si,n]
   })
 }
 function sample(c,u,L){
   let a=0,b=0,da=0,db=0
   if(u>0&&u<1){
    for(let i=0;i<c.length;i++){
      const n=c[i][2],w=n*pi,si=Math.sin(w*u),co=Math.cos(w*u)*w
      a+=c[i][0]*si;b+=c[i][1]*si
      da+=c[i][0]*co;db+=c[i][1]*co
    }
   }
   return [2*(a*a+b*b)/L,a*Math.sqrt(2/L),b*Math.sqrt(2/L),2*(a*db-b*da)/(L*L)]
 }
 function probability(c,low,high){
   function integral(u,k){return k?Math.sin(k*pi*u)/(pi*k):u}
   function I(k){return integral(high,k)-integral(low,k)}
   let value=0
   for(let j=0;j<c.length;j++)for(let k=0;k<=j;k++){
     const [a,b,n]=c[j],[x,y,m]=c[k]
     value+=(j===k?1:2)*(a*x+b*y)*(I(n-m)-I(n+m))
   }
   return Math.max(0,Math.min(1,value))
 }
 function dipole(n,m){
   if(n===m)return .5
   return (n+m)%2===0?0:-8*n*m/(pi*pi*(n*n-m*m)**2)
 }
 function stats(c){
   const P=new Float64Array(Math.max(N,...c.map(v=>v[2])))
   let norm=0,E=0,E2=0,X=0
   for(let i=0;i<c.length;i++){
     const [a,b,n]=c[i],p=a*a+b*b
     norm+=p;E+=p*n*n;E2+=p*n**4;P[n-1]=p
     for(let j=0;j<=i;j++){
       const [x,y,m]=c[j]
       X+=(j===i?1:2)*(a*x+b*y)*dipole(n,m)
     }
   }
   return {P,norm,E,spread:Math.sqrt(Math.max(0,E2-E*E)),X}
 }
 // Quench from the empty well to V = dE (x/L−1/2) and back.
 // Jacobi diagonalization is shared with the two-site Hamiltonian.
 function pulse(c,slope,t,diagonalize,dim=N){
   if(!slope)return flow(c,t)
   if(!t)return c.map(r=>r.slice())
   const H=Array.from({length:dim},(_,n)=>Float64Array.from({length:dim},(_,m)=>n===m?(n+1)**2:slope*dipole(n+1,m+1)))
   const {V,E}=diagonalize(H)
   const x=new Float64Array(dim),y=new Float64Array(dim)
   for(let j=0;j<dim;j++){
    let a=0,b=0
    for(let [r,z,n] of c){a+=r*V[n-1][j];b+=z*V[n-1][j]}
    const u=n2pi*E[j]*t,si=Math.sin(u),co=Math.cos(u)
    for(let k=0;k<dim;k++){
      x[k]+=V[k][j]*(a*co+b*si)
      y[k]+=V[k][j]*(b*co-a*si)
    }
   }
   return Array.from(x,(r,i)=>[r,y[i],i+1])
 }
 function measure(P,seed=Math.random()){
   let last=1
   for(let i=0;i<P.length;i++){
    if(P[i]>0)last=i+1
    seed-=P[i];if(seed<0)return i+1
   }
   return last
 }
 return {N,energy,eig,pair,packet,flow,sample,probability,stats,dipole,pulse,measure}
})()
if(typeof module!=='undefined')module.exports=BoxLevels9
