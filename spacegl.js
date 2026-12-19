'use strict'
// Camera basis: right, up, toward viewer. Orthographic views share a projection with labels.
function skyBasis(yaw,tilt){
 const s=Math.sin(yaw),c=Math.cos(yaw),a=Math.sin(tilt),b=Math.cos(tilt)
 return [c,0,-s,-a*s,b,-a*c,b*s,a,b*c]
}
const rawBytes=b=>{let s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a}
function starRenderer(cv,values,volume){
 const gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'})
 if(!gl)return null
 releaseOnExit(gl)
 const prog=(vs,fs)=>{
  let p=gl.createProgram()
  for(let [k,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
   const s=gl.createShader(k);gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+src);gl.compileShader(s)
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
   gl.attachShader(p,s);gl.deleteShader(s)
  }
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
  clean.push(()=>gl.deleteProgram(p))
  return p
 }
 const p=prog(`
 layout(location=0) in vec3 pos;
 layout(location=1) in vec3 rgb;
 layout(location=2) in float radius;
 uniform mat3 rot;
 uniform vec2 aspect;
 uniform float unit,zoom,hemisphere;
 out vec3 hue;
 out float kind;
 void main(){
  vec3 q=pos*rot;
  float z=radius<0.?1.:zoom;
  gl_Position=vec4(q.xy*aspect*z,0.,1.);
  if(hemisphere>.5&&q.z<0.)gl_Position.x=3.;
  float size=abs(radius)*unit*clamp(pow(z,.48),.47,4.);
  gl_PointSize=clamp(size,1.,146.);
  hue=rgb*min(1.,size*size);
  kind=abs(radius);
 }`,`
 in vec3 hue;
 in float kind;
 out vec4 col;
 void main(){
  vec2 q=gl_PointCoord*2.-1.;
  float d=dot(q,q);
  if(d>=1.)discard;
  float a=exp(-d*(kind>7.?5.:3.4));
  col=vec4(hue*a,1.);
 }`)
 let vbo=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,values,gl.STATIC_DRAW)
 for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?1:3,gl.FLOAT,false,28,12*i)}
 clean.push(()=>gl.deleteBuffer(vbo))
 let gasProgram
 if(volume){
  gasProgram=prog(`out vec2 uv; void main(){vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=q*2.-1.;gl_Position=vec4(uv,0.,1.);}`,`
   precision highp sampler3D;
   uniform sampler3D medium;
   uniform vec2 aspect;
   uniform mat3 rot;
   uniform float zoom,depth,scale,detail,shape;
   in vec2 uv;
   out vec4 col;
   float cloud(vec3 p){return texture(medium,p).r;}
   float hash21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
   vec3 starfield(vec2 p){
    vec3 light=vec3(0.);
    vec2 grid=p*vec2(150.,94.),cell=floor(grid),f=fract(grid);
    float seed=hash21(cell),sx=hash21(cell+vec2(13.7,4.1)),sy=hash21(cell+vec2(3.2,17.3));
    float d=length((f-vec2(sx,sy))*vec2(150.,94.));
    float pin=1.-smoothstep(.15,.72,d);
    float hot=smoothstep(.982,.999,seed)*pin;
    float tint=hash21(cell+vec2(29.,5.));
    light+=hot*mix(vec3(.48,.68,1.2),vec3(1.2,.72,.44),tint)*(.32+1.5*hash21(cell+vec2(7.)));
    vec2 fine=p*vec2(360.,230.),c2=floor(fine),f2=fract(fine);
    float s2=hash21(c2),d2=length((f2-vec2(hash21(c2+vec2(4.)),hash21(c2+vec2(9.))))*vec2(360.,230.));
    light+=(1.-smoothstep(0.,.22,d2))*smoothstep(.994,.9998,s2)*vec3(.45,.63,.84)*.55;
    return light;
   }
   void main(){
    vec2 xy=uv/aspect/zoom;
    float t=1.46-dot(xy,xy);
    if(t<=0.){col=vec4(vec3(.007,.014,.035)+starfield(uv*.5+.5),1.);return;}
    float span=sqrt(t);
    float dt=2.*span/detail;
    float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    vec3 ray=rot[2],x=rot*vec3(xy,span-dt*jitter),L=vec3(.0);
    float trans=1.;
    for(int i=0;i<78;i++){
     if(float(i)>=detail||trans<.012)break;
     vec3 b=x*vec3(.94,1.1,1.32);
     float r=length(b);
     float v=cloud(.51*b+.31);
     vec3 q=b*.96+.23*(v-.5);
     float n=.59*v+.27*cloud(q*1.7)+.14*cloud(q*5.11);
     float d=r+.39*(n-.5);
     float shell=exp(-17.*(d-.63)*(d-.63));
     float u=b.x,w=b.y,z=b.z;
     float rad=length(b.xz);
     float noise=n-.5;
     if(shape>.5&&shape<1.5){
      // Bipolar outflows, dense equatorial waist
      shell=exp(-120.*pow(abs(rad-.105-.38*abs(w)+.15*noise),2.))*(1.-smoothstep(.64,.92,abs(w)));
      shell+=.64*exp(-62.*(w*w+pow(abs(rad-.41),2.)));
     }else if(shape>1.5&&shape<2.5){
      // Irradiated columns, lit on the upper surface
      float P=8.;
      for(int j=-1;j<=1;j++){
       float k=float(j),top=.58-.18*abs(k)+.13*k;
       vec3 o=b-vec3(k*.42+w*.12,.0,k*.15);
       o.y=max(0.,o.y-top);
       P=min(P,length(o)+w*.077);
      }
      shell=1.3*(1.-smoothstep(.1,.22,P+.20*noise))*(1.-smoothstep(.6,1.,-w));
      d=.47+w*.26+noise*.6;
     }else if(shape>2.5&&shape<3.5){
      // Shock front and filaments
      float e=length(b*vec3(.87,1.12,1.22))+.43*noise;
      shell=exp(-110.*(e-.7)*(e-.7))+.38*exp(-32.*(e-.47)*(e-.47));
      shell*=.57+1.16*smoothstep(.43,.76,cloud(q*4.));
      d=e+.18*sin(u*6.);
     }else if(shape>3.5&&shape<4.5){
      // Inclined toroidal gas
      float R=length(b.xy);
      d=length(vec2(R-.54+.16*noise,z*.82))+.33;
      shell=1.25*exp(-30.*(d-.45)*(d-.45));
     }else if(shape>4.5){
      float face=w+.21*sin(4.*u)+.13*cos(8.*z)+.26*noise;
      shell=(.38+exp(-28.*face*face))*(1.-smoothstep(.6,.99,r));
      d=.48-face*.59;
     }
     float gas=smoothstep(.32,.78,n)*shell;
     float dust=smoothstep(.60,.84,n)*shell;
     float rim=exp(-53.*(d-.53)*(d-.53));
     vec3 c=mix(vec3(.04,.27,.66),vec3(.05,1.08,1.21),smoothstep(.24,.52,d));
     c=mix(c,vec3(1.74,.54,.19),smoothstep(.49,.69,d));
     c=mix(c,vec3(.47,.014,.065),smoothstep(.71,1.,d));
     if(shape>2.5&&shape<3.5)c=mix(vec3(.21,.72,1.56),vec3(1.6,.37,.13),smoothstep(.49,.75,d));
     if(shape>4.5)c=mix(vec3(.07,.47,1.25),vec3(1.39,.45,.16),smoothstep(.39,.6,d));
     c+=vec3(.53,.29,.12)*rim;
     c*=.085+.95*gas*(1.+1.55*smoothstep(.58,.72,n));
     vec3 emit=c*gas*scale*6.6+vec3(.07,.2,.43)*exp(-r*r*7.)*(.22+v);
     L+=trans*emit*dt;
     trans*=exp(-dt*depth*(gas*.7+dust*27.));
     x-=dt*ray;
    }
    col=vec4(.007+vec3(.0,.007,.028)+starfield(uv*.5+.5)+pow(1.-exp(-L),vec3(.84)),1.);
   }`)
  let tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_3D,tex)
  gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
  gl.texImage3D(gl.TEXTURE_3D,0,gl.R8,128,128,128,0,gl.RED,gl.UNSIGNED_BYTE,rawBytes(window.gas))
  clean.push(()=>gl.deleteTexture(tex))
 }
 return (rot,w,h,r,z,hemisphere,moving,density,bright,shape=0)=>{
  const k=Math.min(2,Math.max(1.25,devicePixelRatio),Math.sqrt((volume?(moving?360000:2050000):3000000)/w/h))
  if(cv.width!==Math.ceil(w*k)||cv.height!==Math.ceil(h*k)){cv.width=Math.ceil(w*k);cv.height=Math.ceil(h*k)}
  gl.viewport(0,0,cv.width,cv.height)
  function set(pr,obj){
   gl.useProgram(pr)
   gl.uniform2f(gl.getUniformLocation(pr,'aspect'),r*2/w,r*2/h)
   gl.uniformMatrix3fv(gl.getUniformLocation(pr,'rot'),false,rot)
   for(let key in obj)gl.uniform1f(gl.getUniformLocation(pr,key),obj[key])
  }
  gl.disable(gl.BLEND);gl.clearColor(.007,.014,.035,1);gl.clear(gl.COLOR_BUFFER_BIT)
  if(gasProgram){set(gasProgram,{zoom:z,depth:density,scale:bright,detail:moving?36:76,shape});gl.drawArrays(gl.TRIANGLES,0,3)}
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
  set(p,{zoom:z,unit:k*Math.min(1.2,Math.max(.65,r/345)),hemisphere:+hemisphere})
  gl.drawArrays(gl.POINTS,0,values.length/7)
 }
}
function flare(g,x,y,r,col='#ffe9bc',rays=6){
 if(r<=0)return
 g.save();g.globalCompositeOperation='lighter'
 glow(g,x,y,r*10,col,.10);glow(g,x,y,r*4,col,.26);glow(g,x,y,r*1.7,col,.68)
 g.translate(x,y);g.rotate(.2)
 for(let j=0;j<rays;j++){
  let length=r*(j%3===0?12:7),s=g.createLinearGradient(0,0,length,0)
  s.addColorStop(0,col);s.addColorStop(.22,col+'57');s.addColorStop(1,col+'00')
  g.beginPath();g.moveTo(0,-r*.17);g.lineTo(length,0);g.lineTo(0,r*.17);g.closePath();g.fillStyle=s;g.fill();g.rotate(TAU/rays)
 }
 point(g,0,0,r*.61,'#fff');g.restore()
}

