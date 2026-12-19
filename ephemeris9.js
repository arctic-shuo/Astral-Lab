'use strict'
const Ephemeris9=(()=>{
 const au=149597870.7,J2000=Date.UTC(2000,0,1,12),dayMS=86400000
 const date=days=>new Date(J2000+days*dayMS).toISOString().slice(0,10)
 const days=d=>(Date.parse(d+'T00:00:00Z')-J2000)/dayMS
 const lo=days('1957-01-01'),hi=days('2050-12-31')+1-1e-7
 const cache=new Map()
 function segment(i){
   if(cache.has(i))return cache.get(i)
   const [base,d,n,length,str]=window.de421set[i],bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(str):Uint8Array.from(atob(str),c=>c.charCodeAt(0))
   const info={base,d,n,length,buf:new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)}
   cache.set(i,info)
   return info
 }
 // Clenshaw and its derivative, in kilometres and kilometres per day.
 function state(i,t){
   if(!(t>=lo&&t<=hi))throw RangeError('DE421 subset 1957–2050')
   let {base,d,n,length,buf}=segment(i),index=Math.floor((t-base)/d)
   if(index<0||index>=length)throw RangeError('missing coefficient record')
   let off=index*(2+3*n)*8,mid=buf.getFloat64(off,true)/86400,span=buf.getFloat64(off+8,true)/86400
   let u=(t-mid)/span,s=[0,0,0,0,0,0]
   for(let a=0;a<3;a++){
     let x=0,y=0,v=0,w=0,k=off+16+8*n*a
     for(let j=n-1;j>=1;j--){
       let b=2*u*x-y+buf.getFloat64(k+8*j,true),q=2*x+2*u*v-w
       y=x;x=b;w=v;v=q
     }
     s[a]=u*x-y+buf.getFloat64(k,true)
     s[a+3]=(x+u*v-w)/span
   }
   return s
 }
 function system(t){
   const sun=state(10,t)
   const result=[sun.map(()=>0)]
   for(let i=1;i<=9;i++)result.push(state(i,t).map((v,k)=>v-sun[k]))
   const emb=result[3]
   result[3]=state(399,t).map((v,k)=>v+emb[k])
   result[10]=state(301,t).map((v,k)=>v+emb[k])
   return result
 }
 function project(s){return Plot9.gal(s[0],s[1],s[2]).map(x=>x/au*Plot9.au)}
 const norm=a=>Math.hypot(...a),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 const mu=[0,.000000166,.000002448,.0000030035,.0000003227,.00095479,.00028589,.00004366,.00005151,6.56e-9]
 // The traced conic is tangent to the ephemeris state; the markers themselves
 // always use the full interpolated ephemeris, including non-Keplerian effects.
 function conic(s,i,N=224){
   let r=s.slice(0,3).map(x=>x/au),v=s.slice(3).map(x=>x/au)
   const H=cross(r,v),V=cross(v,H),GM=.0002959122082855911*(1+mu[i])
   const D=norm(r),h=norm(H),e=V.map((x,j)=>x/GM-r[j]/D),E=norm(e)
   let A=e.map(a=>a/E),B=cross(H,A).map(x=>x/h)
   const p=h*h/GM,pts=[]
   for(let k=0;k<=N;k++){
     const q=2*Math.PI*k/N,C=Math.cos(q),S=Math.sin(q)
     const xyz=A.map((a,j)=>(a*C+B[j]*S)*p/(1+E*C)*au)
     pts.push(project(xyz))
   }
   return pts
 }
 return {au,days,date,lo,hi,state,system,project,conic}
})()
if(typeof module!=='undefined')module.exports=Ephemeris9
