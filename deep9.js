'use strict'
function deep9(id){
 if(id!=='local'&&id!=='nebula')return fly9(id)
 const sky=id==='local',gas=id==='nebula'
 page.className='sky9'
 page.innerHTML='<div class="mapFrame"></div><span class="status9" id="status9">星表加载中…</span>'
 const root=page.firstChild
 let dead=false
 clean.push(()=>dead=true)
 Promise.all((sky?['hyg.js','ngc9.js','plates.js']:gas?['gas.js']:[]).map(s=>loadScript(s))).then(()=>{
  if(dead)return
  const scene=flightLayer(id,root)
  if(sky&&location.hash.split('/')[2]){
    const q=root.querySelector('#starQ')
    try{q.value=decodeURIComponent(location.hash.split('/')[2]);q.oninput();root.querySelector('#starHits button')?.click()}catch{}
  }
  let x=0,y=0,force=true
  gesture(root,{move:(a,b)=>{x+=a;y+=b},tap:(a,b)=>scene.tap(a,b),zoom:f=>scene.zoom(f)})
  for(const key of ['onpointerdown','onwheel']){
   const fn=root[key];root[key]=e=>{if(!e.target.closest('aside'))fn(e)}
  }
  root.querySelector('aside').insertAdjacentHTML('afterbegin','<a href="#atlas/'+(sky?'near':'kepler')+'">‹ 返回航线</a><h2>'+(sky?'恒星观测':'三维星云')+'</h2>')
  on(window,'resize',()=>force=true)
  if(!sky)put('status9','拖动旋转 · 滚轮缩放')
  keys=k=>{if(k.toLowerCase()==='l'&&sky)root.querySelector('details').open=!root.querySelector('details').open}
  animate(dt=>{scene.render(dt,0,x,y,force);x=y=0;force=false})
 }).catch(e=>{put('status9','载入失败 · '+e.message);console.error(e)})
}
let chartList9
function skyTools9(root,redraw){
 const q=k=>root.querySelector('#'+k)
 function group(t){return ['G','GPair','GTrpl','GGroup'].includes(t)?1:['GCl','OCl','Cl+N','*Ass'].includes(t)?2:['PN','HII','Neb','RfN','EmN','SNR'].includes(t)?3:4}
 const catalog=chartList9||(chartList9=ngc9.map(([name,type,ra,dec,con,mag,major,minor,pa,names,m,z])=>{
  let alias=[names,con,type,m?'M'+m:'',z!=null?'z = '+z:''].filter(Boolean).join(' · ')
  return {name,con,alias,mag,ra,dec,major,minor,pa,mess:m,g:group(type),pos:direction(ra,dec),key:(name+alias).replace(/\s/g,'').toLowerCase()}
 }).sort((a,b)=>(b.major||0)-(a.major||0)))
 const paths=[['赤道网格',0],['黄道',0],['银道',1],['赤道',0],['星座缩写',1],['星座纹章',0],['OpenNGC 标记',1],['观测影像',1],['星座中心参考圈',0]]
 q('starQ').placeholder='M42 / NGC 1976 / IC 434 / HIP 32349'
 q('starQ').before(q('starQ').closest('aside').querySelector('details'))
 q('starQ').closest('details')?.removeAttribute('open')
 const panel=root.querySelector('.layers8')
 panel.insertAdjacentHTML('beforeend',paths.map(([name,b],i)=>'<label><input id="layer'+i+'" type="checkbox" '+(b?'checked':'')+'> '+name+'</label>').join('')+
 '<select id="types9"><option value="0">全部天体</option><option value="1">星系</option><option value="2">星团</option><option value="3">星云与遗迹</option><option value="4">其他</option></select><a href="#atlas/nebula">三维星云 ↗</a>')
 q('starQ').closest('aside').querySelector('details').before(q('starQ'),q('starHits'),q('picked'))
 let opts=paths.map(a=>a[1]),type=0
 paths.forEach((a,i)=>q('layer'+i).onchange=e=>{opts[i]=+e.target.checked;redraw()})
 q('types9').onchange=e=>{type=+e.target.value;redraw()}
 function lookup(v){
  let s=v.trim().toLowerCase().replace(/\s/g,'').replace(/^(ngc|ic)0+/,'$1')
  let exact=s.match(/^(?:ngc|ic)\d+$/)
  return catalog.filter(o=>exact?o.name.toLowerCase().replace(/\s/g,'')===s:o.key.includes(s)).slice(0,22)
 }
 const centers=celestial.lines.map(([key,lists])=>{
  let a=[0,0,0];for(let p of lists.flat())direction(...p).forEach((v,i)=>a[i]+=v)
  const d=Math.hypot(...a)||1;return [key,a.map(v=>v/d)]
 })
 function overlay(g,P,w,h,z,marker,active,labels,yaw,tilt){
  let n=0
  const stroke=(f,col)=>{
   g.strokeStyle=col;g.lineWidth=1;g.beginPath()
   let seen=false
   for(let i=0;i<=180;i++){
    let [x,y,b]=P(f(i*2));if(b<=0){seen=false;continue}
    if(seen)g.lineTo(x,y);else g.moveTo(x,y);seen=true
   }
   g.stroke()
  }
  if(opts[0]){
   for(let i=-75;i<=75;i+=15)stroke(t=>direction(t,i),'#91adc62a')
   for(let i=0;i<360;i+=15)stroke(t=>direction(i,t/2-90),'#91adc62a')
  }
  if(opts[3])stroke(t=>direction(t,0),'#ffcc7988')
  if(opts[1])stroke(t=>{let a=t*DEG;return [.917482*Math.sin(a),.397777*Math.sin(a),Math.cos(a)]},'#f6bb6a99')
  if(opts[2])stroke(t=>{let a=Math.cos(t*DEG),b=Math.sin(t*DEG);return [-.873437*a-.44483*b,-.483835*a+.746982*b,-.054876*a+.494109*b]},'#87d4ec80')
  for(let [key,pos] of centers){
   let [x,y,b]=P(pos);if(b<0||x<0||x>w||y<0||y>h)continue
   if(opts[4]&&labels)label(g,key,x,y,'#a3badaac',13,'center')
   if(opts[5]){
    let glyph={Ari:'♈',Tau:'♉',Gem:'♊',Cnc:'♋',Leo:'♌',Vir:'♍',Lib:'♎',Sco:'♏',Sgr:'♐',Cap:'♑',Aqr:'♒',Psc:'♓'}[key]
    if(glyph){g.globalAlpha=.33;label(g,glyph+'︎',x,y-13,'#ffd897',40,'center');g.globalAlpha=1}
   }
   if(opts[8]){g.strokeStyle='#d5b89042';g.beginPath();g.arc(x,y,22*z,0,TAU);g.stroke()}
  }
  if(opts[6]){
   for(let a of catalog){
    if(type&&type!==a.g)continue
    if(z<2.8&&!(a.major>6||a.mag!=null&&a.mag<9.8))continue
    let [x,y,d]=P(a.pos);if(d<=0||x<4||y<4||x>w-4||y>h-4)continue
    let r=clamp((a.major||3)*z*.028,3.6,21)
    g.save();g.translate(x,y);g.lineWidth=.9;g.strokeStyle=['','#f1cb9da8','#a8ebd5a6','#ddaef6b8','#b1cfff88'][a.g]
    g.beginPath()
    if(a.g===1){g.ellipse(0,0,r*1.5,r*.74,-.58,0,TAU)}
    else if(a.g===3)g.rect(-r,-r,r*2,r*2)
    else {if(a.g===2)g.setLineDash([2,2]);g.arc(0,0,r,0,TAU)}
    g.stroke();g.restore();n++
    marker(a,a.pos,'#e4d8c8',0,n<Math.min(180,25*z)&&!active)
   }
  }
  put('status9','RA '+(((yaw/DEG+(Math.cos(tilt)<0?180:0))%360+360)%360).toFixed(2)+'°　DEC '+(Math.asin(Math.sin(tilt))/DEG).toFixed(2)+'°　·　NGC/IC '+n)
 }
 function photo(a){
  if(!opts[7])return ''
  let keys=[a.m,a.mess?'M'+a.mess:null,/^(NGC|IC) /.test(a.name)?a.name:null].filter(Boolean)
  if(!keys.length)return ''
  const re=new RegExp('(?:^|[^a-z0-9])(?:'+keys.map(k=>k.replace(/\s+/g,'').replace(/^(NGC|IC|M)/,'$1\\s*')).join('|')+')(?![0-9])','i')
  let results=plates.filter(o=>re.test(o[2])).slice(0,3)
  return results.map(o=>'<a class="link" href="#archive/'+o[1]+'">↗ '+esc(o[2])+'</a>').join('')
 }
 return {lookup,overlay,photo}
}
