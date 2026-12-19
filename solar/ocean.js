'use strict'
const $=id=>document.getElementById(id),d=seaData,C=$('lines'),G=C.getContext('2d'),E=$('earth'),B=$('voyage')
const codes=['zh','en','ja','ru','de'],V=d.vocab,groups=[d.CURRENTS,d.OCEANS,d.WIND_SYSTEMS,d.SPECIES,d.DIVE_SITES,d.DEPTH_ZONES,[0,1,2]],modes=[2,1,3,4,5,6,100]
const oceanPos=[[-155,5],[-33,17],[77,-22],[12,-64],[42,82]]
let l=0,tab=0,n=0,lon=145,lat=17,goalLon=134,goalLat=29,zoom=1,W,H,R,x,y,depth=90,hot=[],drag=null,keys=new Map,dirty=true
const rad=Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const post=astral=>parent.postMessage({astral},'*'),w=i=>i===100?wxWord(0):V[i][l],translate=en=>d[codes[l]]?.[en]||en,bilingual=t=>l?translate(t.en):t['zh-CN']
const html=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const record=()=>groups[tab][n]
function title(o,i){return tab===6?wxWord(i+1):tab===5?w(22+i):tab===2?bilingual(o.name):l?translate(o.name_en):o.name_cn}
function center(p,i){
 if(tab===0)return p.path[Math.floor((p.path.length-1)*.5)]
 if(tab===1)return oceanPos[i]
 if(tab===2)return [i>=6?[69,128,136][i-6]:-24,p.lat]
 return [p.lon,p.lat]
}
function drawUI(move=true){
 document.documentElement.lang=codes[l]
 $('back').textContent='← '+w(0);$('hint').textContent=w(29)
 $('tabs').innerHTML=modes.map((k,i)=>`<button aria-pressed="${i===tab}">${w(k)}</button>`).join('')
 $('select').innerHTML=groups[tab].map((p,i)=>`<option value="${i}" ${i===n?'selected':''}>${html(title(p,i))}</option>`).join('')
 $('zoom').hidden=tab===5;$('zoom').style.display=tab===5?'none':'flex';$('hint').hidden=tab===5
 for(let id of ['in','out','zoomRange','zoomValue'])$(id).setAttribute('aria-label',w(28))
 $('select').setAttribute('aria-label',w(modes[tab]))
 if(tab===6){$('hint').textContent=wxWord(9);weatherUI();return}
 const p=record(),r=[],row=(idx,v)=>r.push(`<dt>${w(idx)}</dt><dd>${html(v)}</dd>`)
 let body='',sub=l?p.name_en:p.name_en,book=tab===0?'currents':tab===1?'earth':tab===2?'sky':'ecology'
 if(tab!==5&&move){
  let [u,v]=center(p,n)
  goalLon=lon+((u-lon+540)%360+360)%360-180;goalLat=v
  if(reduce){lon=goalLon;lat=goalLat}
 }
 if(tab===0){
  sub=w(p.kind==='WARM'?17:18)+'　·　'+p.name_en
  row(13,p.speed);row(12,p.temperature);row(11,p.salinity);row(15,p.depth)
  body=l?translate(p.words[1]):p.words[0]
 }else if(tab===1){
  row(8,p.areaMkm2+' × 10⁶ km²');row(9,p.meanDepth+' m');row(10,p.maxDepth+' m');row(11,p.salinity)
  body=l?p.name_en+' / '+p.surfaceTemp:p.etymology+'。'+p.deepestPoint
 }else if(tab===2){
  body=bilingual(p.description);sub=bilingual(p.zone)+' · '+bilingual(p.character)
 }else if(tab===3||tab===4){
  sub=tab===3?p.sci:p.country
  row(16,(p.lat>0?'N ':'S ')+Math.abs(p.lat)+'° · '+(p.lon>0?'E ':'W ')+Math.abs(p.lon)+'°')
  row(12,p.tempC);row(15,p.depth)
  if(tab===3)row(14,p.length)
  body=l?(tab===3?p.group+' · '+p.current:p.name_en+' · '+p.visibility):p.note
 }else{
  sub=p.from+' – '+p.to+' m'
  row(12,p.temp)
  body=l?w(21):p.light+' · '+p.life
 }
 const reading=d.READING[book].map(s=>`<details><summary>${html(bilingual(s.title))}</summary>${s.paragraphs.map(t=>'<p>'+html(bilingual(t))+'</p>').join('')}</details>`).join('')
 $('detail').innerHTML=`<div class="kicker">${String(n+1).padStart(2,'0')}　/　${groups[tab].length}　　 ${w(modes[tab])}</div>
 <h1>${html(title(p,n))}</h1><small>${html(sub)}</small>
 ${tab===5?`<div id="depthSelector"><input type="range" min="0" max="11000" value="${depth}"><input type="number" min="0" max="11000" value="${depth}"> m</div><div id="bar"></div>`:''}
 ${r.length?'<dl>'+r.join('')+'</dl>':''}<p>${html(body)}</p>
 <small>${w(tab===4?30:tab===5?21:20)}</small>
 <p class="kicker">${w(19)}</p>${reading}`
 document.querySelector('aside').scrollTo(0,0)
 if(tab===5){
  document.querySelectorAll('#depthSelector input').forEach((el,i)=>{el.setAttribute('aria-label',w(15));el[i?'onchange':'oninput']=()=>setDepth(el.valueAsNumber);el.onkeydown=e=>{if(e.key==='Enter')el.blur()}})
  pressure()
 }
 dirty=true
}
function pressure(){
 const bar=(101325+1025*9.80665*depth)/100000
 $('bar').textContent=w(7)+'　'+bar.toFixed(2)+' bar'
 document.querySelectorAll('#depthSelector input').forEach(el=>el.value=depth)
}
function setDepth(v){
 depth=Number.isFinite(v)?clamp(Math.round(v),0,11000):depth
 const i=d.DEPTH_ZONES.findLastIndex(t=>t.from<=depth)
 if(n!==i){
 n=i;$('select').value=n
 const p=record()
 $('detail').querySelector('h1').textContent=title(p,n)
 $('detail').querySelector('small').textContent=p.from+' – '+p.to+' m'
 $('detail').querySelector('dd').textContent=p.temp
 $('detail').querySelector('p').textContent=l?w(21):p.light+' · '+p.life
 $('detail').querySelector('.kicker').textContent=String(n+1).padStart(2,'0')+' / 5   '+w(6)
 }pressure()
}
function pick(i){
 n=(i+groups[tab].length)%groups[tab].length
 if(tab===5)depth=Math.round((record().from+record().to)/2)
 drawUI()
}
$('tabs').onclick=e=>{const i=[...$('tabs').children].indexOf(e.target);if(i<0)return;tab=i;pick(0);if(i===6)setWeather(wxU,wxV,true);document.querySelector('#tabs button[aria-pressed="true"]').scrollIntoView({block:'nearest',inline:'nearest'})}
$('select').onchange=e=>pick(+e.target.value)
$('prev').onclick=()=>pick(n-1);$('next').onclick=()=>pick(n+1)
$('back').onclick=()=>post('returnEarth')
function scale(v){zoom=clamp(Math.round(v)||100,65,295)/100;$('zoomRange').value=$('zoomValue').value=Math.round(zoom*100);dirty=true}
$('in').onclick=()=>scale(zoom*100+20);$('out').onclick=()=>scale(zoom*100-20);$('zoomRange').oninput=e=>scale(+e.target.value);$('zoomValue').onchange=e=>scale(+e.target.value);$('zoomValue').onkeydown=e=>{if(e.key==='Enter')e.target.blur()}
B.onwheel=e=>{e.preventDefault();if(tab===5)setDepth(depth+e.deltaY*1.6);else scale(zoom*100-e.deltaY*.11)}
C.onpointerdown=e=>{C.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,lon,lat,depth]}
C.onpointermove=e=>{
 if(!drag)return
 if(tab===5){setDepth(drag[4]+(e.clientY-drag[1])/H*11000);return}
 const perPx=gl?66/R:360/(W*zoom);goalLon=lon=drag[2]-(e.clientX-drag[0])*perPx;goalLat=lat=clamp(drag[3]+(e.clientY-drag[1])*perPx,-88,88);dirty=true
}
C.onpointerup=e=>{
 if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<6){
  if(tab===6){wxClick(e.offsetX,e.offsetY);drag=null;return}
  const t=hot.reduce((acc,[x,y,k])=>{const dist=Math.hypot(x-e.offsetX,y-e.offsetY);return dist<acc[0]?[dist,k]:acc},[19,-1])
  if(t[1]>=0)pick(t[1])
 }
 drag=null
}
C.onpointercancel=()=>drag=null
addEventListener('message',e=>{if(e.source===parent&&e.data?.astral==='locale'){l=Math.max(0,codes.indexOf(e.data.lang));drawUI(false)}})
addEventListener('pointerdown',()=>post('gesture'),true)
addEventListener('keydown',e=>{if(e.target.matches('select,input'))return;if(e.key==='Escape')post('returnEarth');if(e.key.toLowerCase()==='m')post('toggle');if(e.key==='ArrowRight')pick(n+1);if(e.key==='ArrowLeft')pick(n-1)})
l=Math.max(0,codes.indexOf(new URLSearchParams(location.search).get('lang')));drawUI();post('ready')

const gl=E.getContext('webgl2',{alpha:true,preserveDrawingBuffer:true,antialias:false})
let program,activeMap=false,backdrop
if(gl){
 addEventListener('pagehide',ev=>{if(!ev.persisted)gl.getExtension('WEBGL_lose_context')?.loseContext()},{once:true})
 const shader=(type,src)=>{
  let s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s
 }
 program=gl.createProgram()
 gl.attachShader(program,shader(gl.VERTEX_SHADER,'void main(){vec2 t=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(2.*t-1.,0.,1.);}'))
 gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`
 uniform vec2 a,screen;
 uniform float r;
 uniform sampler2D m,wx;uniform bool overlay;
 out vec4 frag;
 void main(){
  vec2 xy=(gl_FragCoord.xy-screen*.5)/r;
  float dst=length(xy);
  vec3 sky=vec3(.145,.55,.9);
  if(dst>1.){float h=exp(-29.*(dst-1.))*.39+exp(-200.*(dst-1.))*.42;frag=vec4(sky*h,h);return;}
  float z=sqrt(max(0.,1.-dst*dst)),la=asin(clamp(z*sin(a.y)+xy.y*cos(a.y),-1.,1.));
  float lo=a.x+atan(xy.x,z*cos(a.y)-xy.y*sin(a.y));
  vec2 uv=vec2(.5+lo/6.2831853,.5-la/3.14159265);
  vec3 alb=textureLod(m,uv,max(0.,log2(4096./(6.283*r)+.08))).rgb;
  float water=smoothstep(.022,.115,alb.b-alb.r);
  vec3 N=vec3(xy,z),L=normalize(vec3(-.63,.61,.82));float lum=dot(N,L);
  vec3 col=mix(alb*vec3(.84,.95,1.),vec3(.008,.073,.144)+alb*vec3(.28,.42,.75),water*.7);
  col*=.28+.85*pow(max(0.,lum),.58);
  col+=sky*pow(1.-z,3.4)*(.25+.62*smoothstep(-.38,.3,lum));
  col+=vec3(.47,.68,.8)*pow(max(0.,dot(normalize(L+vec3(0.,0.,1.)),N)),50.)*water*.27;
  if(overlay){
   vec4 weather=texture(wx,vec2(uv.x+.5/1440.,(uv.y*720.+.5)/721.));
   col=mix(col*vec3(.66,.8,.84),weather.rgb,weather.a*(.69+.31*z));
  }
  frag=vec4(col,1.);
 }`))
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 gl.uniform1i(gl.getUniformLocation(program,'wx'),1)
 gl.activeTexture(gl.TEXTURE1);wxTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,wxTex)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 gl.activeTexture(gl.TEXTURE0)
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
}
loadPlate('planets/earth_daymap-4k.jpg').then(async src=>{
 backdrop=new Image();backdrop.src=src;await backdrop.decode()
 if(gl){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,backdrop);gl.generateMipmap(gl.TEXTURE_2D)}
 activeMap=true;dirty=true
})
function resize(){
 const ratio=Math.min(2,devicePixelRatio||1)
 W=B.clientWidth;H=B.clientHeight;x=W*.5;y=H*.5
 for(const el of [C,E]){el.width=Math.round(W*ratio);el.height=Math.round(H*ratio)}
 G.setTransform(ratio,0,0,ratio,0,0);dirty=true
}
new ResizeObserver(resize).observe(B);resize()
function flatMap(image){
 const span=zoom*W
 const shift=((lon+540)%360+360)%360-180
 for(let i=-1;i<=1;i++)G.drawImage(image,x-span/2-(shift/360)*span+i*span,y+(lat-90)*span/360,span,span/2)
}
function project(u,v){
 if(!gl){
  return [x+((((u-lon+540)%360+360)%360)/360-.5)*W*zoom,y-(v-lat)/360*W*zoom,1]
 }
 let a=(u-lon)*rad,b=v*rad,h=lat*rad
 let U=Math.cos(b)*Math.sin(a),V=Math.sin(b)*Math.cos(h)-Math.cos(b)*Math.cos(a)*Math.sin(h),z=Math.sin(b)*Math.sin(h)+Math.cos(b)*Math.cos(a)*Math.cos(h)
 return [x+R*U,y-R*V,z]
}
function plot(path,color,width=1){
 G.beginPath();G.strokeStyle=color;G.lineWidth=width;let prior=false,last
 for(let p of path){
  let [X,Y,z]=project(p[0],p[1]);if(z<0){prior=false;continue}
  if(prior&&Math.abs(X-last)<W*.55)G.lineTo(X,Y);else G.moveTo(X,Y)
  prior=true;last=X
 }
 G.stroke()
}
const dots=(a,b,f)=>Array.from({length:b-a+1},(_,i)=>f(i+a))
const moving=d.CURRENTS.map(p=>p.path.slice(1).flatMap(([u,v],i)=>{
 const [oldU,oldV]=p.path[i],du=((u-oldU+540)%360)-180
 return dots(0,31,j=>[oldU+du*j/32,oldV+(v-oldV)*j/32])
}))
function spot(x,y,r,c){G.fillStyle=c;G.beginPath();G.arc(x,y,r,0,Math.PI*2);G.fill()}
function draw(t){
 R=.433*Math.min(W,H)*zoom
 if(dirty&&gl&&activeMap){
  gl.uniform1i(gl.getUniformLocation(program,'overlay'),tab===6&&wxData?1:0)
  gl.viewport(0,0,E.width,E.height)
  gl.uniform2f(gl.getUniformLocation(program,'a'),lon*rad,lat*rad)
  gl.uniform2f(gl.getUniformLocation(program,'screen'),E.width,E.height)
  gl.uniform1f(gl.getUniformLocation(program,'r'),R*C.width/W);gl.drawArrays(gl.TRIANGLES,0,3)
 }
 if(!gl&&activeMap){
  flatMap(backdrop)
 }
 for(let k=-150;k<=180;k+=30)plot(dots(-90,90,j=>[k,j]),'#c2e1fa23')
 for(let k=-75;k<=75;k+=15)plot(dots(-180,180,j=>[j,k]),k===0?'#c2e1fa48':'#c2e1fa23')
 if(tab===0||tab===1){
  moving.forEach((path,i)=>{
   const chosen=tab===0&&i===n,c=d.CURRENTS[i].kind==='WARM'?'#ffad73':'#79e9ff'
   plot(path,c+(chosen?'ee':'7a'),chosen?2.2:1.3)
   for(let j=0;j<path.length;j+=19){
    let [px,py,pz]=project(...path[(j+Math.floor(t/35))%path.length])
    if(pz>0)spot(px,py,chosen?2.1:1.3,chosen?'#ffffff':c)
   }
  })
 }
 if(tab===2){
  const p=record(),bounds=n>=6?[[52,95],[102,156],[112,159]][n-6]:[-180,180]
  for(let u=bounds[0];u<bounds[1];u+=12){
   for(let j=0;j<5;j++){
    const v=p.south+(p.north-p.south)*(.11+j*.19),q=(t*.005)%12+u,dir=[2,3,6,7].includes(n)?1:-1
    plot(dots(0,6,h=>[q*dir*(n>=6?1/dir:1)+h*dir,v+.3*h*(p.lat>0?1:-1)*dir]),'#88fff0b0',1.5)
   }
  }
 }
 if(tab===6){wxFrame(t);return}
 groups[tab].forEach((p,i)=>{
  let [px,py,pz]=project(...center(p,i))
  if(pz<.025)return
  hot.push([px,py,i])
  const selected=i===n
  if(selected||tab>=3){
   spot(px,py,selected?14:7,'#68fff533');spot(px,py,selected?5:3.5,'#ffda9d')
  }
  if(!selected)return
  let caption=title(p,i);G.font='500 14px Segoe UI,Microsoft YaHei,sans-serif'
  let width=Math.min(G.measureText(caption).width+26,W-18),ox=clamp(px-width/2,8,W-width-8),oy=clamp(py-54,8,H-48)
  G.fillStyle='#020b14e6';G.beginPath();G.roundRect(ox,oy,width,32,9);G.fill()
  G.fillStyle='#fdf7dd';G.textAlign='center';G.fillText(caption,ox+width/2,oy+21,width-16)
 })
}
function below(t){
 const sun=Math.exp(-depth/165)
 let g=G.createLinearGradient(0,0,0,H)
 g.addColorStop(0,'rgb(6,'+(20+150*sun)+','+(40+165*sun)+')');g.addColorStop(1,'#00050b')
 G.fillStyle=g;G.fillRect(0,0,W,H)
 for(let i=0;i<24;i++){
  G.fillStyle='rgba(90,220,255,'+sun*(.01+.026*Math.cos(i*.6+t*.0007))+')'
  G.beginPath();G.moveTo(i*W/24,0);G.lineTo((i+1)*W/24,0);G.lineTo((i-4)*W/24,H);G.fill()
 }
 for(let i=0;i<480;i++){
  let k=(i*97%499)/499,u=((i*59.524+t*.004*k)%W),v=((i*75.2+t*.016*k+depth*.15)%(H+4))
  spot(u,v,.28+1.15*k,'rgba(120,225,242,'+(.18+.45*k)+')')
 }
 G.textAlign='center';G.fillStyle='#d6f9ff';G.font='400 '+Math.min(84,W*.139)+'px Georgia';G.fillText(depth+' m',x,y)
 G.font='15px Segoe UI,Microsoft YaHei';G.fillText(w(22+n),x,y+42)
 for(let i=0;i<=11;i++){
  let py=.1*H+.8*H*i/11;G.fillStyle='#91c7ce';G.fillRect(16,py,14,1)
 }
 spot(23,.1*H+.8*H*depth/11000,5,'#ffe5ac')
}
let prior=0
function loop(t){
 requestAnimationFrame(loop)
 if(t-prior<32)return
 prior=t
 if(Math.abs(lon-goalLon)+Math.abs(lat-goalLat)>.003){
  lon+=(goalLon-lon)*.14;lat+=(goalLat-lat)*.14;dirty=true
 }
 if(!dirty&&(reduce||[3,4].includes(tab)||(tab===6&&n!==0)))return
 E.hidden=tab===5;G.clearRect(0,0,W,H);hot=[]
 if(tab===5)below(reduce?0:t);else draw(reduce?0:t)
 dirty=false
}
requestAnimationFrame(loop)
