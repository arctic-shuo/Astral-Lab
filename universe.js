'use strict'
const DEG=Math.PI/180
function direction(ra,dec,d=1){
 const a=ra*DEG,b=dec*DEG
 return [Math.sin(a)*Math.cos(b)*d,Math.sin(b)*d,Math.cos(a)*Math.cos(b)*d]
}
let catalogView
function starsData(){
 if(catalogView)return catalogView
 const v=new DataView(rawBytes(hyg.bytes).buffer),pts=new Float32Array(7*hyg.n),bright=[],pick=[]
 function record(i){
  let k=i*25,hip=v.getUint32(k+16,true),id=v.getUint32(k+20,true),ra=v.getFloat32(k,true),dec=v.getFloat32(k+4,true),d=v.getFloat32(k+8,true)
  return {name:hyg.names[i]||(hip?'HIP '+hip:'HYG '+id),hip,id,mag:v.getInt16(k+12,true)/100,con:hyg.constellations[v.getUint8(k+24)],ra,dec,d,pos:direction(ra,dec)}
 }
 for(let i=1;i<hyg.n;i++){
  const k=i*25,mag=v.getInt16(k+12,true)/100,color=clamp((v.getInt16(k+14,true)/100+.12)*.69),b=clamp(1.5-mag*.136,.06,1.4)
  pts.set(direction(v.getFloat32(k,true),v.getFloat32(k+4,true)),i*7)
  pts[i*7+3]=(.53+.62*color)*b;pts[i*7+4]=(.77+.05*color)*b;pts[i*7+5]=(1.18-.71*color)*b;pts[i*7+6]=clamp(5.8-.49*mag,.58,7)
  if(mag<2.45)bright.push(record(i))
 }
 bright.sort((a,b)=>a.mag-b.mag)
 function find(q){
  q=q.trim().toLowerCase()
  const named=Object.entries(hyg.names).filter(([i,t])=>+i&&t.toLowerCase().includes(q)).slice(0,24).map(([i])=>record(+i))
  let num=q.match(/^(hip|hyg)?\s*(\d+)$/)
  if(num)for(let i=1;i<hyg.n;i++){
   let k=i*25
   if((num[1]!=='hyg'&&v.getUint32(k+16,true)===+num[2]&&+num[2])||(num[1]!=='hip'&&v.getUint32(k+20,true)===+num[2]))named.push(record(i))
   if(named.length>=30)break
  }
  return named
 }
 return catalogView={pts,bright,record,find}
}
function buildCloud(mode){
 if(mode==='local')return {values:starsData().pts,lights:[]}
 const buf=new Float32Array(7*430000),lights=[]
 let n=0
 const push=(x,y,z,r,g,b,size)=>{buf[n++]=x;buf[n++]=y;buf[n++]=z;buf[n++]=r;buf[n++]=g;buf[n++]=b;buf[n++]=size}
 // Layer specification adapted from Solar System Atlas StarField.tsx (MIT).
 for(let [cnt,R,inner,min,max,bright,seed] of [[11000,1250,980,.5,1.5,.34,20260920],[2200,820,620,.7,2.4,.6,778899],[220,520,380,1.4,3.4,1,314159]]){
  let rd=random(seed)
  for(let i=0;i<cnt;i++){
   let t=rd()*TAU,y=rd()*2-1,w=Math.sqrt(1-y*y),d=2.8*(inner+rd()*(R-inner))/R,s=min+(max-min)*rd(),l=bright*(.34+.66*rd())
   let x=d*w*Math.sin(t),z=d*w*Math.cos(t)
   push(x,d*y,z,l*(.54+rd()*.6),l*.82,l,-s)
   if(s>2.94)lights.push([[x,d*y,z],s*.78])
  }
 }
 let rd=random(7701),norm=()=>rd()+rd()+rd()+rd()-2
 function spiral(cx,cy,cz,radius,angle,count,tilt){
  const sn=Math.sin(tilt),cs=Math.cos(tilt)
  for(let i=0;i<count;i++){
   const v=rd(),core=v<.137,arm=v>.43,base=core?.15*Math.pow(rd(),.62):Math.pow(rd(),.76)*1.17
   const r=base*(1+.042*norm())
   const u=arm?Math.floor(rd()*4)*TAU/4+4.2*Math.log(.27+r)+.23*norm()+.115*Math.sin(23*r)+.054*Math.cos(67*r):rd()*TAU
   const x=r*Math.cos(u),z=r*Math.sin(u),y=norm()*(core?.109:.028+.032*r)
   const a=x*Math.cos(angle)-z*Math.sin(angle),c=x*Math.sin(angle)+z*Math.cos(angle)
   const X=cx+a*radius,Y=cy+(y*cs-c*sn)*radius,Z=cz+(c*cs+y*sn)*radius
   const hot=rd(),mist=hot>.86,amt=(.23+.77*rd())*(1-.48*base)*(mist?.011:hot<.001?.91:.263)
   const tint=clamp((r-.11)*2.2),size=(mist?10+rd()*24:hot<.001?4:.68+rd()*1.32)*Math.pow(radius,.32)
   const rose=arm&&rd()<.047
   push(X,Y,Z,amt*(rose?2.1:1.13-tint*.47),amt*(rose?.46:.79-tint*.078),amt*(rose?.8:.43+tint*.91),size)
   if(hot<.00014&&arm)lights.push([[X,Y,Z],(1.4+rd()*1.66)*Math.sqrt(radius)])
  }
 }
 if(mode==='galaxy')spiral(0,0,0,1,0,360000,0)
 if(mode==='group'){
  for(let [i,[name,x,y,z,size]] of neighbors.entries())spiral(x,y,z,size,rd()*TAU,i<2?72000:i===2?23000:4900,rd()*1.8-.7)
 }
 if(mode==='cosmos'){
  let vertices=Array.from({length:203},()=>[norm()*1.57,norm()*.86,norm()*1.44])
  const d2=(p,q)=>p.reduce((a,x,i)=>a+(x-q[i])**2,0)
  for(let [j,x] of vertices.entries()){
   const color=rd()
   if(j<26)lights.push([x,2.7])
   for(let i=0;i<380;i++){
    let t=.073*rd()**2
    push(x[0]+t*norm(),x[1]+t*norm(),x[2]+t*norm(),.16,.123,.1,rd()*2)
   }
   for(const b of vertices.slice().sort((a,b)=>d2(x,a)-d2(x,b)).slice(1,5)){
    const bend=[norm()*.08,norm()*.08,norm()*.08]
    for(let i=0;i<331;i++){
     let t=rd(),q=t*(1-t)*4,s=.01+rd()**3*.064
     let a=x.map((v,k)=>v+(b[k]-v)*t+bend[k]*q+s*norm())
     const haze=i%11===0,f=haze?.045:.57
     push(...a,(.126+.18*color)*f,(.223-.046*color)*f,.42*f,haze?10:1.4)
    }
   }
  }
 }
 if(mode==='nebula'){
  for(let i=0;i<3800;i++){
   let p=[norm(),norm(),norm()],s=rd()**3
   push(...p,s*.78,s*.89,s,1.2+1.7*s)
   if(i%191===0)lights.push([p,rd()*3.6+1.4])
  }
 }
 if(mode==='orbits'){
  for(let i=0;i<37000;i++){
   let r=i<10200?2.18+rd()*1.11:31+rd()*18,d=compressAU(r),a=rd()*TAU
   push(d*Math.cos(a),norm()*d*(i<10200?.067:.11),d*Math.sin(a),.24,.24,.28,.6+rd()*.88)
  }
 }
 return {values:buf.slice(0,n),lights}
}
const compressAU=r=>Math.log(1+2*r)/4.53
const orbitalPoint=([x,y,z,r])=>{let k=compressAU(r)/(r||1);return [x*k,z*k,y*k]}
const neighbors=[['银河系',-.55,.04,.15,.24],['仙女座星系',.56,.08,-.3,.29],['三角座星系',.55,-.37,.06,.14],['大麦哲伦云',-.41,-.33,.15,.051],['小麦哲伦云',-.7,-.32,.07,.037],['M32',.31,.12,-.03,.037],['M110',.76,.37,-.15,.041],['NGC 185',.28,.54,.69,.024],['NGC 147',-.09,.62,.59,.029],['IC 1613',-.11,-.64,.69,.028]]

