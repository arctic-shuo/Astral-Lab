let bending=null
function rayTable(){
 if(bending)return bending
 const w=2048,h=512,map=new Float32Array(w*h)
 for(let i=0;i<w;i++){
  let b=Math.max(.001,52*(i/2047)**2),u=0,v=1/b,a=0
  for(let j=2;j<h;j++){
   const d=.0125
   for(let n=0;n<2;n++){
    let f=u*(3*u-1);v+=f*d*.5;let last=u;u+=v*d
    if(u<=0||u>=.5){a+=d*((u<=0?0:.5)-last)/(u-last);break}
    a+=d;v+=d*.5*u*(3*u-1)
   }
   map[j*w+i]=u
   if(u<=0||u>=.5)break
  }
  map[i]=a
 }
 return bending={w,h,map}
}
// Distant observer, Schwarzschild null rays, tabulated in impact angle and azimuth.
function rayCamera(cv){
 const gl=cv.getContext('webgl2',{antialias:false,alpha:false})
 if(!gl)return null
 releaseOnExit(gl)
 const vs=`#version 300 es
 out vec2 uv;
 void main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=v;gl_Position=vec4(v*2.-1.,0.,1.);}`
 const fs=`#version 300 es
 precision highp float;
 precision highp sampler2D;
 in vec2 uv;
 out vec4 result;
 uniform sampler2D lut,grain;
 uniform float exposure;
 float atlas(vec2 p){return textureLod(grain,p,0.).r;}
 float smoke(vec2 p){
  p.y+=.31*p.x;
  float eddy=atlas(vec2(p.x*.56,p.y*2.));
  vec2 r=p+vec2(.079,.024)*(eddy-.5);
  float a=atlas(r*vec2(1.6,3.));
  r.x+=.021*(a-.5);
  float b=atlas(r*vec2(4.7,4.));
  float h=atlas(r*vec2(13.,8.)+.22);
  float l=atlas(r*vec2(40.,15.));
  return .24*eddy+.42*a+.28*b+.18*h+.12*l-.12;
 }
 uniform vec2 size;
 uniform float angle,scale,clk,showDisk;
 const float PI=3.14159265;
 float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 float noise(vec2 p){
 vec2 i=floor(p),t=fract(p);t=t*t*(3.-2.*t);
 return mix(mix(hash(i),hash(i+vec2(1,0)),t.x),mix(hash(i+vec2(0,1)),hash(i+1.),t.x),t.y);}
 float field(float fx,float y){
  vec2 f=vec2(clamp(fx,0.,2046.99),y);ivec2 u=ivec2(f);vec2 v=fract(f);
  return mix(mix(texelFetch(lut,u,0).r,texelFetch(lut,u+ivec2(1,0),0).r,v.x),mix(texelFetch(lut,u+ivec2(0,1),0).r,texelFetch(lut,u+ivec2(1),0).r,v.x),v.y);}
 vec3 sky(vec3 ray){
  vec2 p=ray.xy/(.75+abs(ray.z))+.6*ray.z;
  float d=abs(ray.y+.22*ray.x+.09*ray.z+.02*noise(p*21.));
  vec3 c=vec3(.003,.005,.015)+vec3(.031,.052,.114)*(.2+noise(p*37.)+.44*noise(p*112.))*exp(-6.*d);
  for(int i=0;i<3;i++){
   vec2 q=p*(91.+float(i)*154.);float r=hash(floor(q));
   float dist=length(fract(q)-.5);
   c+=mix(vec3(.4,.64,1.),vec3(1.,.76,.45),hash(floor(q)*35.))*pow(r,110.)*(.8*exp(-27.*dist*dist)+.23*exp(-9.*dist*dist));
  }return c;}
 void main(){
  vec2 px=(uv-.5)*size/scale;
  float b=max(.0001,length(px)),si=sin(angle),co=cos(angle);vec2 q=px/b;
  vec3 n=vec3(0.,si,co),v=vec3(q.x,q.y*co,-q.y*si);
  float fx=sqrt(b/52.)*2047.;
  float phi=b<52.?field(fx,0.):PI+4./b;
  vec3 c=b<5.196152?vec3(.0002,.0004,.001):sky(cos(phi)*n+sin(phi)*v);
  float start=atan(si,-q.y*co);
  for(int j=3;j>=0;j--){
   float a=start+float(j)*PI;
   if(showDisk<.5||a>=phi||a>12.6||b>45.)continue;
   float u=field(fx,1.+a*40.);
   if(u<=0.)continue;
   float r=1./u;if(r<6.||r>30.)continue;
   vec3 P=n*cos(a)+v*sin(a);
   float phase=atan(P.z,P.x)/(2.*PI);
   // Two staggered shear cycles avoid unlimited winding of turbulent filaments.
   float orbital=pow(u,1.5)*2.22, f=fract(clk/18.);
   vec2 p=vec2(log(r)*1.78,phase+orbital*(18.*f-9.));
   vec2 p2=vec2(p.x+.43,phase+.47+orbital*(18.*fract(f+.5)-9.));
   float mixT=smoothstep(.16,.43,abs(f-.5));
   float w=mix(smoke(p),smoke(p2),mixT);
   float dop=sqrt(1.-3.*u)/max(.17,1.+co*q.x*b*pow(u,1.5));
   float mask=smoothstep(6.,6.85,r)*(1.-smoothstep(16.,30.,r));
   float heat=pow(6./r,2.72)*dop*dop*dop*mask;
   float e=exp((w-.48)*3.9);
   float t=heat*e*1.95;
   float temp=.90*pow(heat,.30)*(.8+.39*w);
   vec3 fire=mix(vec3(1.,.09,.026),vec3(1.,.38,.09),smoothstep(.1,.58,temp));
   fire=mix(fire,vec3(1.,.80,.51),smoothstep(.5,.92,temp));
   fire=mix(fire,vec3(.76,.88,1.),smoothstep(.88,1.24,temp));
   c=c*(1.-mask*(.68+.28*w))+fire*t+vec3(.35,.112,.036)*heat;
  }
  if(showDisk>.5){
   float d=abs(b-5.196152),beam=pow(1.-.46*co*q.x,2.);
   float width=max(.012,.6/scale);
   c+=vec3(1.,.55,.22)*(.129*exp(-d*2.7)+.029/width*exp(-d/width))*beam;
   c+=vec3(.14,.041,.014)*exp(-abs(px.y)*.68)*smoothstep(4.6,6.,b)*exp(-b*.063)*(1.-si)*beam;
  }
  c*=exposure;
  result=vec4(pow(max(vec3(0.),1.-exp(-c)),vec3(.75)),1.);
 }`
 const p=gl.createProgram()
 for(let [kind,code] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
  let sh=gl.createShader(kind);gl.shaderSource(sh,code);gl.compileShader(sh)
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
  gl.attachShader(p,sh);gl.deleteShader(sh)
 }
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
 gl.useProgram(p)
 const {w,h,map}=rayTable()
 let tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex)
 for(let k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.R32F,w,h,0,gl.RED,gl.FLOAT,map)
 const loc=k=>gl.getUniformLocation(p,k)
 const dust=gl.createTexture()
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,dust)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,1024,1024,0,gl.RED,gl.UNSIGNED_BYTE,turbulence())
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 gl.uniform1i(loc('grain'),1)
 clean.push(()=>{gl.deleteTexture(tex);gl.deleteTexture(dust);gl.deleteProgram(p)})
 return (angle,scale,clk,disk,exposure)=>{
  let W=cv.clientWidth,H=cv.clientHeight,r=Math.min(Math.max(1.45,devicePixelRatio),2.3,Math.sqrt(4400000/(W*H)))
  if(cv.width!==Math.round(W*r)||cv.height!==Math.round(H*r)){cv.width=Math.round(W*r);cv.height=Math.round(H*r)}
  gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(loc('size'),cv.width,cv.height)
  for(let [key,val] of Object.entries({angle:angle*Math.PI/180,scale:scale*r,clk,exposure,showDisk:disk?1:0}))gl.uniform1f(loc(key),val)
  gl.drawArrays(gl.TRIANGLES,0,3)
 }
}
function gravity(){
 const {ray:beam,clock:timing}=Scene10.values
 let b=beam.b??5.6,mass=timing.mass??10,radius=timing.radius??4,angle=12,zoom=1,exposure=1,mode=0,spin=true,disk=true,clock=0,t=0,dirty=true,ray
 const cv=lab('02　/　SCHWARZSCHILD','黑洞与光线',`
 ${seg('grMode',['黑洞成像','光线轨迹','引力钟'])}
 <p id="gTip"></p><div class="modelLinks10"><a href="#gr/light">光线偏折 ↗</a><a href="#gr/clock">黑洞时钟 ↗</a></div>
 <div id="camera">${range('angle','视线仰角',1,88,1,angle,'°')}${range('zm','相机放大',.45,3,.01,1,' ×')}${range('exposure','曝光',.2,3,.05,1,' ×')}
 <div class="pair">${btn('spin','暂停吸积盘')}${btn('disk','隐藏吸积盘')}</div></div>
 <div id="tracer" hidden>${range('impact','碰撞参数 b / r𝗀',1,100,.001,b)}
 <div class="pair">${btn('capture','落入')}${btn('near','临界附近')}${btn('fly','掠过')}</div>
 ${metrics({bend:'总偏折角',closeR:'最近半径'})}</div>
 ${range('mass','黑洞质量',3,100,1,mass,' M☉')}
 ${range('heightR','悬停半径 r / rₛ',1.01,18,.01,radius)}
 ${metrics({horizon:'事件视界 rₛ',shadow:'临界参数 b꜀',lapse:'钟速比 dτ/dt',z:'引力红移 z'})}
 <div class="pair">${btn('clockZero','双钟归零')}<a href="#view/deep" class="btn">观察引力弧</a></div>
 ${info('从轨迹到黑洞轮廓','无自旋 Schwarzschild 黑洞。r𝗀 = GM/c²，rₛ = 2r𝗀。以 u = r𝗀/r 表示，无质量粒子的轨道满足 u″ + u = 3u²。远处入射的临界碰撞参数是 3√3 r𝗀。低于它时光线被捕获。图中的光子球半径为 3r𝗀。')}
 ${info('如何理解成像','由数值测地线追踪视线与发光薄盘的多次交点。内缘取 6r𝗀，亮度含近似频移与艺术着色，背景星空为程序生成。动画时间做了缩放。长度按 r𝗀 归一化，改变质量会改变公里数。静止钟使用 √(1−rₛ/r)，靠近视界悬停需要极大加速度。')}`,
 `<div class="topInfo"><div class="eyebrow">SCHWARZSCHILD　 /　 a = 0</div><strong id="gTitle"></strong><small id="gSub"></small></div><div class="stageFoot"><small id="gFoot"></small>${ib('reset','还原参数','reset')}</div>`)
 const camera=document.createElement('canvas');cv.before(camera);camera.style.pointerEvents='none'
 let render=null;try{render=rayCamera(camera)}catch(e){console.warn(e.message)}
 let cpu=false
 if(!render){
  const soft=document.createElement('canvas');soft.style.pointerEvents='none';camera.replaceWith(soft)
  render=softCamera(soft);cpu=true;spin=false;put('spin','转动吸积盘')
 }

 function update(){
  dirty=true
  Object.assign(timing,{mass,radius});beam.b=b
  let rs=2.95325008*mass,f=Math.sqrt(1-1/radius)
  put('horizon',rs.toFixed(2)+' km');put('shadow',(Math.sqrt(27)*rs/2).toFixed(2)+' km')
  put('lapse',f.toFixed(5));put('z',(1/f-1).toFixed(4))
  put('gTitle',['光环与吸积盘','弯曲的光路','相隔两地的时钟'][mode])
  put('gSub',mass+' M☉　·　rₛ = '+rs.toFixed(2)+' km')
  if(mode===1){ray=Astro.photon(b,.004,true);put('bend',ray.caught?'捕获':(ray.delta*360/TAU).toFixed(2)+'°');put('closeR',ray.caught?'穿越视界':ray.closest.toFixed(3)+' r𝗀')}
 }
 function view(i){
  mode=i;$('camera').hidden=i!==0;$('tracer').hidden=i!==1;cv.previousElementSibling.hidden=i!==0
  put('gFoot',['上下拖动改变视角 · 滚轮缩放','纵向拖动改变入射位置','双钟按实际经过时间累计'][i])
  put('gTip',['吸积盘背面的光绕过黑洞，形成上方的弧。改变仰角，观察明暗的左右差异。','从左侧射入一束光。将 b 调到 5.196 附近，看它绕行或者落入视界。','比较远方参考钟与在固定半径悬停的时钟。半径越小，后者积累的固有时间越短。'][i])
  update()
 }
 choose('grMode',view)
 adjust('exposure',v=>{exposure=v;update()});adjust('mass',v=>{mass=v;update()});adjust('heightR',v=>{radius=v;update()});adjust('zm',v=>{zoom=v;update()});adjust('angle',v=>{angle=v;update()})
 adjust('impact',v=>{b=v;update()})
 function impact(v){b=+clamp(v,1,100).toFixed(3);setRange('impact',b);update()}
 click('capture',()=>impact(4.6));click('near',()=>impact(5.197));click('fly',()=>impact(8))
 click('spin',()=>{spin=!spin;put('spin',spin?'暂停吸积盘':'转动吸积盘')})
 click('disk',()=>{disk=!disk;put('disk',disk?'隐藏吸积盘':'显示吸积盘');dirty=true})
 let farT=0,nearT=0
 click('clockZero',()=>farT=nearT=0)
 click('reset',()=>{for(let [k,v] of Object.entries({mass:10,heightR:4,angle:12,exposure:1,zm:1,impact:5.6})){$(k).value=v;$(k).dispatchEvent(new Event('input'))}farT=nearT=0})
 gesture(cv,{move:(dx,dy)=>{if(mode===1)impact(b-dy*.027);else if(!mode){angle=clamp(angle+dy*.27,1,88);setRange('angle',angle);dirty=true}else{radius=clamp(radius-dy*.03,1.01,18);setRange('heightR',radius);update()}},zoom:f=>{zoom=clamp(zoom*f,.45,3);setRange('zm',zoom);dirty=true}})
 function paint(){
  let {g,w,h}=canvas(cv),x=w*.5,y=h*.535,d=Math.min(w,h)
  if(!mode&&render){render(angle,d*zoom/33,t,disk,exposure);return}
  sky(g,w,h)
  if(mode===1){
   const s=Math.min(w/Math.max(46,b*3.1),h/Math.max(55,b*3.35))
   for(let j=-24;j<=24;j+=3){line(g,x+j*s,y-22*s,x+j*s,y+22*s,'#86aabb21');line(g,x-24*s,y+j*s,x+24*s,y+j*s,'#86aabb21')}
   glow(g,x,y,9*s,'#ff8240',.8)
   point(g,x,y,s*2,'#000007');g.setLineDash([4,3]);g.beginPath();g.arc(x,y,s*3,0,TAU);g.strokeStyle='#ffdfab';g.stroke();g.setLineDash([])
   g.beginPath();for(let p of ray.points)g.lineTo(x+p[0]*s,y-p[1]*s)
   g.strokeStyle='#8ffdf9';g.shadowBlur=10;g.shadowColor='#71efea';g.lineWidth=2;g.stroke();g.shadowBlur=0
   label(g,'b = '+b.toFixed(3)+' r𝗀',25,y-b*s-11,'#83f4ec',14)
   label(g,'光子球 3r𝗀',x,y+5*s+8,'#ffdaa8',13,'center')
  }else{
   const f=Math.sqrt(1-1/radius)
   for(let j=0;j<2;j++){
    let a=j?nearT:farT,u=w*(.27+j*.46),r=d*.166,col=j?'#ffce8a':'#81dbe9'
    glow(g,u,y,r*1.5,col,.21)
    for(let i=0;i<60;i++){let c=Math.cos(TAU*i/60),s=Math.sin(TAU*i/60);line(g,u+c*r,y+s*r,u+c*r*(i%5?.95:.86),y+s*r*(i%5?.95:.86),col,i%5?1:2)}
    let z=TAU*a/60-Math.PI/2;line(g,u,y,u+Math.cos(z)*r*.8,y+Math.sin(z)*r*.8,col,2);point(g,u,y,4,col)
    label(g,j?'悬停钟 × '+f.toFixed(3):'远方钟 × 1.000',u,y-r-25,col,14,'center')
    label(g,a.toFixed(2)+' s',u,y+r+35,'#fff',w<520?17:24,'center')
   }
  }
 }
 if(cpu)note('已切换为本机 CPU 成像，可调节视角。')
 const focus=page.dataset.experiment
 $('grMode').children[focus==='ray'||Scene10.previous==='gr/light'?1:focus==='clock'||Scene10.previous==='gr/clock'?2:0].click()
 on(window,'resize',()=>dirty=true)
 animate(dt=>{farT+=dt;nearT+=dt*Math.sqrt(1-1/radius);if(spin)t+=dt;clock+=dt
 if(dirty||clock>(cpu?.16:.031)&&(mode===2||spin&&disk&&mode===0)){paint();dirty=false;clock=0}})
}

// CPU path uses the same ray table and impact parameters as the GPU.
function softCamera(cv){
 const {w:stride,map}=rayTable(),g=cv.getContext('2d')
 function sample(x,y){
  const i=x|0,j=y|0,n=j*stride+i,u=x-i,v=y-j
  return (1-v)*((1-u)*map[n]+u*map[n+1])+v*((1-u)*map[n+stride]+u*map[n+stride+1])
 }
 return (angle,s,t,disk,exposure)=>{
  let r=Math.min(2,Math.sqrt(1150000/(cv.clientWidth*cv.clientHeight)))
  const W=cv.width=Math.round(cv.clientWidth*r),H=cv.height=Math.round(cv.clientHeight*r)
  const im=g.createImageData(W,H),bytes=im.data,si=Math.sin(angle*TAU/360),co=Math.cos(angle*TAU/360)
  for(let j=0,k=0;j<H;j++)for(let i=0;i<W;i++,k+=4){
   const x=(i+.5-W*.5)/s/r,y=(H*.5-j-.5)/s/r,b=Math.max(.001,Math.sqrt(x*x+y*y)),u=x/b,v=y/b
   const fx=Math.min(2046.99,Math.sqrt(b/52)*2047)
   const p=sample(fx,0),capt=b<Math.sqrt(27)
   let R=capt?0:.003,G=capt?0:.006,B=capt?.0003:.019
   if(!capt){
    const a=u*Math.sin(p),d=si*Math.cos(p)+co*v*Math.sin(p)
    let q=Math.sin(Math.floor(a*930)*15443+Math.floor(d*930)*4763)*4678
    if(q-Math.floor(q)>.996){R+=.47;G+=.57;B+=.82}
   }
   if(disk&&b<38){
    const start=Math.atan2(si,-v*co)
    for(let n=3;n>=0;n--){
     const a=start+Math.PI*n;if(a>=p||a>12.6)continue
     let inv=sample(fx,1+a*40);if(inv<=0)continue
     let l=1/inv;if(l<6||l>30)continue
     let m=Math.sin(a),q=Math.atan2(co*Math.cos(a)-v*si*m,u*m)+t*13*Math.pow(inv,1.5)
     const h=Math.log(l)*1.78,o=q/TAU+h*.31,e=softGrain(h*.56,2*o),z=h+.079*(e-.5)
     let noise=.28*e+.47*softGrain(z*1.6,3*o)+.29*softGrain(z*4.7,4*o)+.2*softGrain(z*13,8*o)-.12
     let dop=Math.sqrt(1-3*inv)/(1+co*u*b*inv**1.5),f=clamp((l-6)*1.2)*clamp((30-l)/14)
     let h0=(6/l)**2.72*dop**3*f,c=h0*Math.exp((noise-.48)*3.9)*1.95
     R=R*(1-.85*f)+c+.35*h0;G=G*(1-.85*f)+c*(.19+.57*clamp(h0*1.7))+.11*h0;B=B*(1-.85*f)+c*(.026+.53*clamp(h0))+.036*h0
    }
    let e=Math.abs(b-5.196),halo=(.129*Math.exp(-e*2.7)+.8*Math.exp(-e*29))*(1-.46*co*u)**2
    R+=halo;G+=halo*.48;B+=halo*.16
   }
   R*=exposure;G*=exposure;B*=exposure
   bytes[k]=255*(1-Math.exp(-R))**.76;bytes[k+1]=255*(1-Math.exp(-G))**.76;bytes[k+2]=255*(1-Math.exp(-B))**.76;bytes[k+3]=255
  }
  g.putImageData(im,0,0)
 }
}

