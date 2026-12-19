'use strict'
// Stable seeds and fixed metric coordinates. Each population has its own
// limiting magnitude and fade interval. No scale transition reseeds the sky.
function field9(){
 const {ra,GC,landmarks,pc}=Plot9,rd=random(948624),normal=()=>rd()+rd()+rd()+rd()-2
 const sets=[]
 function add(start,end,layer='model',near=.06,tag=''){
   const buf=[]
   sets.push({start,end,buf,layer,near,tag})
   return (x,y,z,r,g,b,s)=>buf.push(x,y,z,r,g,b,s)
 }
 // Split close and distant objects to limit overdraw. Small bodies and
 // cloud densities are statistical sketches, not measured orbits.
 let push=add(-.69,.14,'model',.1)
 for(let j=0;j<19500;j++){
   let r=2.11+rd()*1.18
   if(Math.abs(r-2.50)<.032||Math.abs(r-2.82)<.02||Math.abs(r-2.96)<.018)continue
   let a=rd()*TAU,z=normal()*.10,k=.5+rd()**6
   push(...Plot9.ecl([r*Math.cos(a),r*Math.sin(a),z*r]),k*.24,k*.205,k*.176,1.18)
 }
 push=add(-.57,.36,'model',.15)
 for(let j=0;j<27000;j++){
  let r=30+20*rd(),a=rd()*TAU,z=normal()*.109,l=.27+.9*rd()**4
  push(...Plot9.ecl([r*Math.cos(a),r*Math.sin(a),z*r]),l*.28,l*.53,l*.81,1.28)
 }
 push=add(-.34,.54,'model',.18)
 for(let j=0;j<13500;j++){
   let z=rd()*2-1,b=rd()*TAU,r=Math.sqrt(1-z*z),d=120*(.952+.097*rd())
   push(...Plot9.ecl([d*r*Math.cos(b),d*r*Math.sin(b),d*z]),.13,.34,.43,1.24)
 }
 push=add(.05,1.2,'model',.08)
 for(let j=0;j<62500;j++){
  let r=1650*62**rd(),z=(rd()*2-1)*(.35+.65*Plot9.smooth(r/12000)),t=rd()*TAU,f=Math.sqrt(1-z*z),a=.26+rd()**5
  push(...Plot9.ecl([r*f*Math.cos(t),r*f*Math.sin(t),r*z]),.4*a,.62*a,.94*a,rd()**3*1.84+.94)
 }
 push=add(.34,2.96,'hyg',.038,'stars')
 const cat=starsData(),colors=cat.pts
 let valid=0
 for(let i=1;i<hyg.n;i++){
   const star=cat.record(i)
   if(!(star.d>0&&star.d<1e5))continue
   const p=ra(star.ra,star.dec,star.d*pc),c=clamp((10-star.mag)/7,.16,1.22)*clamp((121/star.d)**.37,.19,1.5)
   let k=colors&&colors[i*7+3]&&colors[i*7+5]?clamp((colors[i*7+3]/colors[i*7+5]-.42)/1.72):clamp(.23+(star.mag-4)*.032)
   push(...p,(.55+.61*k)*c,(.81+.03*k)*c,(1.25-.71*k)*c,Math.min(4.5,1.85*c+.82));valid++
 }
 // A barred disk with a thick population, logarithmic star-forming arms,
 // knots and inter-arm dust lanes. Not an observational reconstruction.
 function galaxy(pos,R,n,tilt,angle=0){
  const [x,y,z]=pos,cp=Math.cos(tilt),sp=Math.sin(tilt),ca=Math.cos(angle),sa=Math.sin(angle)
  for(let j=0;j<n;j++){
   const f=rd(),bar=f<.087,bulge=f>=.087&&f<.185,arm=f>.47
   let r=bulge?.22*rd()**.84:arm?.109+.96*rd()**1.17:rd()**.75
   const lane=Math.floor(rd()*4),u=lane*Math.PI/2+Math.log((r+.106)*2.72)*4.44+.077*Math.sin(r*20+lane)+.048*Math.cos(r*31-lane)
   const da=normal()*(.175+.032/r)
   const a=arm?u+da:TAU*rd()
   let xx=r*Math.cos(a),zz=r*Math.sin(a)
   if(bar){let p=.258*normal(),q=.064*normal();xx=p*.892+q*.452;zz=q*.892-p*.452;r=Math.hypot(xx,zz)}
   let yy=(bar?.038:bulge?.092:arm?.015+.019*r:.048)*normal()+.04*r*r*Math.sin(a*2)
   const haze=rd()<.091,spark=rd()>.9957,hot=clamp((r-.081)*3.73),pink=arm&&rd()<.066,cluster=arm?1+.33*Math.cos(75*r+lane)+.24*Math.cos(117*r-lane):1
   const dust=arm?.4+.6*Plot9.smooth(Math.abs(da+.138)*9):1
   const b=(bulge?.41:bar?.51:1)*(spark?1.13:haze?.0102:.146)*(.32+rd()*.68)*(1-r*.70)*cluster*dust
   let aa=xx*ca-zz*sa,bb=xx*sa+zz*ca
   push(x+aa*R,y+R*(yy*cp-bb*sp),z+R*(yy*sp+bb*cp),b*(pink?1.84:1.24-hot*.64),b*(pink?.51:.88-hot*.059),b*(pink?.91:.57+hot*.92),haze?6+rd()*18:spark?3.35:.8+rd()*1.5)
  }
 }
 push=add(1.75,3.95,'model',.07,'milky');galaxy([GC,0,0],52800,279000,0)
 push=add(2.87,4.78,'model',.031,'satellites')
 for(let [k,r,t,a] of [[10,101000,.93,.3],[11,30000,.5,.43],[12,18000,-.49,.8],[13,11000,-.68,.2]])galaxy(landmarks[k][1],r,k===10?40000:11300,t,a)
 // Draw only excess density for the extended volume. Catalogued local
 // galaxies and redshift estimates are overlaid in a separate picking pass.
 function cluster(p,r,n){
   for(let i=0;i<n;i++){let scale=r*(.035+rd()**2),b=(.12+rd()**3)*.52;push(...p.map(x=>x+normal()*scale),b,b*.86,b*.75,rd()>.976?3.5:1.5)}
 }
 push=add(3.72,5.98,'model',.1,'clusters')
 for(let [i,size,n] of [[14,11e6,3000],[15,8e6,1050],[18,21e6,2400],[17,47e6,1900]])cluster(landmarks[i][1],size,n)
 for(let i=0;i<35;i++)cluster([normal()*87e6,normal()*24e6,normal()*77e6],4e6,47)
 for(let [R,s,e,N] of [[520e6,4.76,6.91,150],[4e9,5.77,8.1,235],[28e9,6.92,9.65,510]]){
  push=add(s,e,'model',.096,'web')
  let pts=Array.from({length:N},()=>[normal()*R,normal()*R*(s<5?.27:.81),normal()*R]).filter(x=>Math.hypot(...x)<Cosmos9.horizon*.99e9)
  for(let [i,p] of pts.entries()){
   const dist=q=>Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])
   let near=pts.slice().sort((a,b)=>dist(a)-dist(b)).slice(1,5)
   cluster(p,R*.039,77)
   for(let q of near)if(q[0]>p[0]){
    let bend=[normal(),normal(),normal()]
    for(let j=0;j<188;j++){
     let t=rd(),width=.003+.033*rd()**3,x=p.map((v,k)=>v+(q[k]-v)*t+R*(normal()*width+bend[k]*.24*t*(1-t)))
     if(Math.hypot(...x)>Cosmos9.horizon*1e9)continue
     let hue=rd()**2,l=.18+rd()*.51,soft=rd()<.086
     if(soft)l*=.047
     push(...x,l*(.32+hue*.68),l*(.63-hue*.13),l*(1.14-hue*.47),soft?5+rd()*10:.71+rd()**2*2)
    }
   }
  }
 }
 push=add(8.08,10.5,'model',.085,'edge')
 for(let j=0;j<68000;j++){
  const z=rd()*2-1,v=rd()*TAU,q=Math.sqrt(1-z*z),R=Cosmos9.horizon*1e9
  const col=.43+.21*Math.sin(17*v+Math.sin(z*42))+.17*Math.cos(z*19-v*9),b=.42+.21*rd()
  push(R*q*Math.cos(v),R*z,R*q*Math.sin(v),b*col*.85,b*.34,b*(.82-col*.57),1.12+rd())
 }
 return {valid,sets:sets.map(({buf,...u})=>({...u,pts:new Float32Array(buf)}))}
}
function project9(cv,sets){
 const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'})
 if(!gl)return null
 releaseOnExit(gl)
 const pg=gl.createProgram()
 for(let [kind,src] of [[gl.VERTEX_SHADER,`
 layout(location=0) in vec3 pos;
 layout(location=1) in vec3 color;
 layout(location=2) in float sz;
 uniform mat3 frame;
 uniform vec3 origin;
 uniform vec2 extent,offset;
 uniform float invR,weight,pix,nearCut,factor;
 out vec3 rgb;
 void main(){
   vec3 q=((pos-origin)*invR)*frame;
   float r=length(q);
   float d=1.-q.z*factor;
   float w=weight*(1.-smoothstep(1.33,2.4,r))*smoothstep(.0003,nearCut,r);
   if(d<.08||w<.0002){gl_Position=vec4(3.,0.,0.,1.);rgb=vec3(0.);gl_PointSize=1.;return;}
   gl_Position=vec4(q.xy*extent+d*offset,0.,d);
   float size=sz*pix*clamp(1.04/d,.65,2.5);
   gl_PointSize=clamp(size,1.1,70.);
   rgb=color*w*min(1.,size*size);
 }`],[gl.FRAGMENT_SHADER,`
 in vec3 rgb;
 out vec4 outputColor;
 void main(){vec2 p=gl_PointCoord*2.-1.;float q=dot(p,p);
 float a=max(0.,exp(-q*3.8)-.02);outputColor=vec4(rgb*a,0.);}`]]){
  let sh=gl.createShader(kind);gl.shaderSource(sh,'#version 300 es\nprecision highp float;\n'+src);gl.compileShader(sh)
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh))
  gl.attachShader(pg,sh);gl.deleteShader(sh)
 }
 gl.linkProgram(pg)
 if(!gl.getProgramParameter(pg,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pg))
 const uniforms=Object.fromEntries(['frame','origin','extent','offset','invR','pix','weight','nearCut','factor'].map(k=>[k,gl.getUniformLocation(pg,k)]))
 const buffers=sets.map(({pts})=>{let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,pts,gl.STATIC_DRAW);return b})
 clean.push(()=>{for(let b of buffers)gl.deleteBuffer(b);gl.deleteProgram(pg)})
 return (w,h,R,M,radius,weights,center=[w*.5,h*.5],perspective=.195,origin=[0,0,0])=>{
  const dpi=Math.min(2,Math.max(1.32,devicePixelRatio),Math.sqrt(4100000/(w*h)))
  let W=Math.round(w*dpi),H=Math.round(h*dpi)
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  gl.viewport(0,0,W,H);gl.clearColor(.011,.021,.048,1);gl.clear(gl.COLOR_BUFFER_BIT)
  gl.useProgram(pg);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE_MINUS_DST_COLOR,gl.ONE)
  gl.uniform3fv(uniforms.origin,origin);gl.uniformMatrix3fv(uniforms.frame,false,M);gl.uniform2f(uniforms.extent,2*radius/w,2*radius/h)
  gl.uniform2f(uniforms.offset,center[0]*2/w-1,1-center[1]*2/h)
  gl.uniform1f(uniforms.invR,1/R);gl.uniform1f(uniforms.pix,dpi*1.12);gl.uniform1f(uniforms.factor,perspective)
  weights.forEach((v,j)=>{
   if(v<.0001)return
   gl.uniform1f(uniforms.weight,v);gl.uniform1f(uniforms.nearCut,sets[j].near)
   gl.bindBuffer(gl.ARRAY_BUFFER,buffers[j])
   for(let k=0;k<3;k++){gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,k===2?1:3,gl.FLOAT,false,28,12*k)}
   gl.drawArrays(gl.POINTS,0,sets[j].pts.length/7)
  })
 }
}
