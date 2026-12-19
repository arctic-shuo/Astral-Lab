'use strict'
// The geodesic transfer map only depends on the lens and the camera.
// An RGBA32F cache is optional. Disks, spectral views and time use a cheaper
// shading pass. The final pass adds a smooth optical halo from a mip pyramid.
function lensGPU9(cv){
 const gl=cv.getContext('webgl2',{antialias:false,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'})
 if(!gl)return null
 releaseOnExit(gl)
 const vs='void main(){vec2 a=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(a*2.-1.,0,1);}'
 const head=`
 uniform vec2 size;
 uniform float a,q,elev,zoom,edge,innerR,roll,t,quality,mode,exposure,T0,rate;
 layout(location=0) out vec4 color;
 `
 const rays=`
 vec2 accel(vec2 p,vec4 k){return vec2(p.x*(k.x+p.x*(k.y+p.x*k.z)),p.y*(k.w-2.*a*a*p.y*p.y));}
 vec4 outerHit=vec4(0.);
 vec4 ray(vec2 b){
   float sn=sin(elev),cs=cos(elev),x=b.x,y=b.y,l=-x*sn,C=y*y+(x*x-a*a)*cs*cs;
   float A=a*a-a*l,B=C+(l-a)*(l-a),D=a*a+q*q,F=a*a-C-l*l;
   vec4 k=vec4(2.*A-B,3.*B,2.*A*A-2.*B*D,F);
   float h=quality/max(2.2,length(b)),phi=0.;
   vec2 p=vec2(0.,cs),v=vec2(1.,y*sn);
   for(int j=0;j<940;j++){
    vec2 h1=accel(p,k),h2=accel(p+h*.5*v,k),h3=accel(p+h*.5*(v+h*.5*h1),k),h4=accel(p+h*(v+h*.5*h2),k);
    vec2 P=p+h*(v+h*(h1+h2+h3)/6.),V=v+h*(h1+2.*h2+2.*h3+h4)/6.;
    float u=(P.x+p.x)*.5,m=(P.y+p.y)*.5;
    float speed=sqrt(max(1e-10,C+l*l+a*a*m*m)),sinL=sin(h*speed)/speed;
    float dphi=atan(-l*sinL,(1.-p.y*p.y)*cos(h*speed)-p.y*v.y*sinL)-h*a*((1.+A*u*u)/max(.000001,1.-2.*u+D*u*u)-1.);
    if(innerR>0.&&(P.y>0.)!=(p.y>0.)){
      float f=p.y/(p.y-P.y),r=1./mix(p.x,P.x,f);
      vec2 vel=mix(v,V,f);
      if(r>=innerR&&r<=26.){
        float k0=sqrt(r-q*q),om=k0/(r*r+a*k0);
        float ut=(1.+a*k0/(r*r))/sqrt(max(.0000001,1.-3./r+(2.*q*q+2.*a*k0)/(r*r)));
        float g=1./(ut*(1.-om*l)),ft=g*ut*vel.y/r,fp=om*ft;
        float K1=-r*vel.x*(ft-a*fp),K2=-(l-a-vel.y/r*((r*r+a*a)*fp-a*ft)),gamma=-x-a*sn;
        float chi=atan(y*K1+gamma*K2,y*K2-gamma*K1);
        vec4 hit=vec4(r,phi+f*dphi,g,chi);
        if(r<18.||outerHit.x>0.)return hit;
        outerHit=hit;
      }
    }
    if(P.x>=edge)return vec4(0.);
    if(P.x<0.){
      float f=p.x/(p.x-P.x);
      return vec4(-1.,phi+dphi*f,mix(p.y,P.y,f),0.);
    }
    phi+=dphi;p=P;v=V;
   }
   return vec4(0.);
 }
 vec4 transfer(){
   vec2 v=(gl_FragCoord.xy-.5*size)*23./(zoom*min(size.x,size.y));
   float c=cos(roll),s=sin(roll);
   return ray(mat2(c,s,-s,c)*v);
 }`
 const shade=`
 float noiseSeed(vec3 p){
   vec3 q=fract(p*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);
   return fract((q.x+q.y)*q.z);
 }
 float gas(vec3 p){
   vec3 k=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   vec2 X=vec2(1.,0.);
   return mix(mix(mix(noiseSeed(k),noiseSeed(k+X.xyy),f.x),mix(noiseSeed(k+X.yxy),noiseSeed(k+X.xxy),f.x),f.y),
         mix(mix(noiseSeed(k+X.yyx),noiseSeed(k+X.xyx),f.x),mix(noiseSeed(k+X.yxx),noiseSeed(k+1.),f.x),f.y),f.z);
 }
 vec3 sky9(float phi,float m){
   float t0=sqrt(max(1.-m*m,0.));
   vec3 d=vec3(cos(phi)*t0,sin(phi)*t0,m);
   vec3 c=vec3(.012,.019,.035);
   float u=abs(dot(d,normalize(vec3(.21,.65,.82))));
   float r=gas(10.*d),g=gas(24.*d+33.),v=gas(65.*d);
   float f=exp(-6.3*u)*(.23+.93*r)*(.32+.8*g)*(.6+.57*v);
   c+=mix(vec3(.063,.105,.234),vec3(.16,.097,.082),r)*f;
   for(int j=0;j<4;j++){
     vec3 z=d*(52.+float(j)*72.);
     float seed=noiseSeed(floor(z));
     vec3 p=fract(z)-.5;
     float h=dot(p,p);
     vec3 hue=mix(vec3(.65,.78,1.),vec3(1.,.83,.61),noiseSeed(floor(z)+17.));
     float b=smoothstep(.915+float(j)*.007,1.,seed);
     c+=hue*b*(exp(-h*(138.-float(j)*21.))+.072*exp(-h*19.))*(1.35-.26*float(j));
   }
   return c;
 }
 vec3 shade9(vec4 tr){
   if(tr.x<-.5)return sky9(tr.y,tr.z);
   if(tr.x<.1)return vec3(.001,.002,.006);
   float r=tr.x,phi=tr.y,g=tr.z,chi=tr.w;
   float h=sqrt(r-q*q),omega=h/(r*r+a*h);
   float heat=pow(innerR/r,3.)*max(.0,1.-sqrt(innerR/r));
   float angle=phi-omega*t+log(r)*1.6;
   float u=cos(angle),v=sin(angle),rad=log(r);
   // Continuous periodic advection. Radial scales stay fixed as material orbits.
   vec3 p=vec3(10.2*rad,1.28*u,1.28*v);
   float A=gas(p),B=gas(3.2*p+8.5),C=gas(10.*p+vec3(5.8,2.9,16.7)),D=gas(27.*p);
   float f=.09+.63*A+.48*B+.36*C+.23*D;
   float detail=1.+.16*sin(202.*rad+3.*B+6.*u)*(.17+.83*A);
   float fade=1.-smoothstep(17.8,26.,r);
   float amp=heat*pow(g,4.)*f*f*detail*exposure*54.*fade*pow(rate/.01,.24);
   float observed=max(1.,g*T0*pow(heat,.25));
   float tone=clamp(.69+.16*log2(observed/100000.),.16,1.);
   vec3 hot=mix(vec3(1.,.151,.027),vec3(1.,.685,.376),smoothstep(.14,.82,tone));
   vec3 c=mix(hot,vec3(.59,.79,1.),smoothstep(.78,1.,tone));
   if(mode>.5&&mode<1.5)c=mix(vec3(1.,.069,.028),vec3(.063,.58,1.),smoothstep(.65,1.31,g));
   if(mode>1.5)c=.54+.46*cos(vec3(0.,2.094,4.189)+chi*2.);
   vec3 warm=pow(1.-exp(-amp*c),vec3(.53));
   return warm;
 }`
 const blendPass=`
 vec3 blendEdge(vec4 primary,vec4 front){
   if(front.x<=0.)return shade9(primary);
   float mixEdge=smoothstep(18.,26.,front.x);
   return mix(shade9(front),shade9(primary),mixEdge);
 }`
 const post=`
 uniform sampler2D surface;
 void main(){
  vec2 uv=gl_FragCoord.xy/size;
  vec3 a0=textureLod(surface,uv,0.).rgb;
  vec3 small=textureLod(surface,uv,2.5).rgb,big=textureLod(surface,uv,4.9).rgb;
  vec3 halo=textureLod(surface,uv,6.2).rgb;
  vec3 result=a0+max(small-.19,0.)*.092+max(big-.12,0.)*.129+max(halo-.12,0.)*.087;
  color=vec4(result,1.);
 }`

 const programs=[],targets=[]
 function program(src){
  let pg=gl.createProgram()
  for(let [kind,code] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,head+src]]){
    const sh=gl.createShader(kind);gl.shaderSource(sh,'#version 300 es\nprecision highp float;\nprecision highp sampler2D;\n'+code);gl.compileShader(sh)
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
    gl.attachShader(pg,sh);gl.deleteShader(sh)
  }
  gl.linkProgram(pg)
  if(!gl.getProgramParameter(pg,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pg))
  programs.push(pg)
  return pg
 }
 function attachment(fp){
   const f=gl.createFramebuffer(),tex=gl.createTexture(),tex2=fp?gl.createTexture():null
   let width=0,height=0
   targets.push({f,tex,tex2})
   gl.bindTexture(gl.TEXTURE_2D,tex)
   for(let k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,fp?gl.NEAREST:gl.LINEAR)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,fp?gl.NEAREST:gl.LINEAR_MIPMAP_LINEAR)
   return {tex,tex2,resize(w,h){
     if(width===w&&height===h)return
     width=w;height=h
     gl.bindTexture(gl.TEXTURE_2D,tex)
     gl.texImage2D(gl.TEXTURE_2D,0,fp?gl.RGBA32F:gl.RGBA8,w,h,0,gl.RGBA,fp?gl.FLOAT:gl.UNSIGNED_BYTE,null)
     gl.bindFramebuffer(gl.FRAMEBUFFER,f)
     gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0)
     if(fp){
       gl.bindTexture(gl.TEXTURE_2D,tex2)
       for(let k of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST)
       gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null)
       gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.TEXTURE_2D,tex2,0)
       gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1])
     }
     if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('render target')
   },f}
 }
 let transfer=null,paint,lookup=null
 if(gl.getExtension('EXT_color_buffer_float')){
   try{
    lookup=attachment(true);lookup.resize(16,16)
    transfer=program(rays+'layout(location=1) out vec4 secondary;void main(){color=transfer();secondary=outerHit;}')
    paint=program(shade+blendPass+'uniform sampler2D surface,face;void main(){ivec2 s=ivec2(gl_FragCoord.xy);color=vec4(blendEdge(texelFetch(surface,s,0),texelFetch(face,s,0)),1.);}')
   }catch{lookup=null}
 }
 if(!lookup)paint=program(rays+shade+blendPass+'void main(){vec4 r=transfer();color=vec4(blendEdge(r,outerHit),1.);}')
 const mapped=attachment(false),mix=program(post)
 clean.push(()=>{for(let pg of programs)gl.deleteProgram(pg);for(let {f,tex,tex2} of targets){gl.deleteFramebuffer(f);gl.deleteTexture(tex);if(tex2)gl.deleteTexture(tex2)}})
 let key='',traces=0
 function render(w,h,opt){
   if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
   gl.viewport(0,0,w,h);gl.disable(gl.BLEND);gl.activeTexture(gl.TEXTURE0)
   mapped.resize(w,h)
   function pass(pg,out,src){
     gl.useProgram(pg)
     gl.bindFramebuffer(gl.FRAMEBUFFER,out?out.f:null)
     gl.bindTexture(gl.TEXTURE_2D,src?src.tex:null)
     const un=k=>gl.getUniformLocation(pg,k)
     gl.uniform2f(un('size'),w,h)
     for(let [k,v] of Object.entries(opt))gl.uniform1f(un(k),v)
     if(src)gl.uniform1i(un('surface'),0)
     gl.activeTexture(gl.TEXTURE1)
     gl.bindTexture(gl.TEXTURE_2D,src?.tex2||null)
     if(src?.tex2)gl.uniform1i(un('face'),1)
     gl.activeTexture(gl.TEXTURE0)
     gl.drawArrays(gl.TRIANGLES,0,3)
   }
   if(lookup){
     const next=[w,h,opt.a,opt.q,opt.elev,opt.zoom,opt.edge,opt.innerR,opt.roll,opt.quality].join('|')
     if(next!==key){
       lookup.resize(w,h);pass(transfer,lookup,null)
       key=next;traces++
     }
   }else traces++
   pass(paint,mapped,lookup)
   gl.bindFramebuffer(gl.FRAMEBUFFER,null)
   gl.bindTexture(gl.TEXTURE_2D,mapped.tex)
   gl.generateMipmap(gl.TEXTURE_2D)
   pass(mix,null,mapped)
   cv.dataset.traces=traces;cv.dataset.cached=lookup?'1':'0'
 }
 render.cached=!!lookup
 return render
}
function lensCPU9(cv){
 const g=cv.getContext('2d')
 let id=0
 clean.push(()=>id++)
 return (w,h,o)=>{
  const token=++id
  cv.width=w;cv.height=h
  const frame=g.createImageData(w,h),pixels=frame.data
  let row=0
  function part(){
   if(token!==id)return
   let end=Math.min(row+7,h)
   for(;row<end;row++)for(let x=0;x<w;x++){
    let f=23/(o.zoom*Math.min(w,h)),xx=(x+.5-w*.5)*f,yy=(h*.5-row-.5)*f
    let b=KN9.trace(xx*Math.cos(o.roll)-yy*Math.sin(o.roll),yy*Math.cos(o.roll)+xx*Math.sin(o.roll),o.a,o.q,o.elev,o.innerR,o.quality)
    let col=[0,0,1]
    if(b.kind==='sky'){let u=Math.abs(b.m+.4*Math.sin(b.phi)),a=7+19*Math.exp(-u*7)
      const v=Math.sin(335*Math.cos(b.phi)+40*b.m)*Math.sin(332*b.m+37*Math.sin(b.phi))
      if(v>.992)a+=((v-.992)/.008)**2*165
      col=[a*.62,a*.78,a*1.2]}
    if(b.kind==='disk'){
     let lum=(o.innerR/b.r)**3*Math.max(0,1-Math.sqrt(o.innerR/b.r))*b.g**4*o.exposure*46*(o.rate/.01)**.24*(1-Math.min(1,Math.max(0,(b.r-18)/8)))*(.86+.2*Math.cos(9*b.phi+51*Math.log(b.r)))
     let hue=o.mode===2?[0,2.094,4.189].map(k=>.56+.44*Math.cos(k+2*b.chi)):o.mode===1?(b.g>1?[.09,.69,1]:[1,.09,.035]):[1,.43,.14]
     col=hue.map(k=>255*(1-Math.exp(-k*lum))**.54)
    }
    let i=4*(row*w+x);pixels[i]=col[0];pixels[i+1]=col[1];pixels[i+2]=col[2];pixels[i+3]=255
   }
   g.putImageData(frame,0,0)
   if(row<h)requestAnimationFrame(part)
   else cv.dataset.complete='1'
  }
  cv.dataset.complete='0';part()
 }
}


