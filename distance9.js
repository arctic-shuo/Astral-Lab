'use strict'
// Planck-like, flat Friedmann model. Distances are comoving. All times are
// measured in Gyr, so a light path uses Gly. x=sqrt(a) regularises a=0.
const Cosmos9=(()=>{
 const H=67.4,M=.315,R=.000092,L=1-M-R,hubble=3.0856775814913673e19/(365.25*86400*1e9*H)
 function integrate(a,b,steps=384){
   const l=Math.sqrt(a),d=(Math.sqrt(b)-l)/steps
   let D=0,t=0
   for(let j=0;j<=steps;j++){
     const x=l+d*j,k=x*x,f=(j===0||j===steps?1:j%2?4:2)*2*x/Math.sqrt(R+M*k+L*k**4)
     D+=f;t+=k*f
   }
   return [D*d*hubble/3,t*d*hubble/3]
 }
 const [horizon,age]=integrate(0,1,2048)
 function event(z){
   const a=1/(1+z),[D,look]=integrate(a,1)
   return {a,D,look,age:integrate(0,a)[1],angular:a*D,luminosity:D/a}
 }
 const length=z=>integrate(1/(1+z),1,z<.5?16:256)[0]*1e9
 function redshift(distance){
   if(distance>=horizon*1e9)return Infinity
   let lo=0,hi=1
   for(let j=0;j<46;j++){
     const a=(lo+hi)/2
     if(integrate(a,1)[0]*1e9>distance)lo=a;else hi=a
   }
   return 2/(lo+hi)-1
 }
 return {H,M,R,L,hubble,horizon,age,event,length,redshift,integrate}
})()
if(typeof module!=='undefined')module.exports=Cosmos9
