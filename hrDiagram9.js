'use strict'
// HYG v4.0 compact catalog + the aligned photometry supplement (see dev/spectra10.py).
const HRDiagram9=(()=>{
 const pc=3.261563777, sun_absmag=4.83, sun_temp=5778
 const colors={O:'#869fff',B:'#93baff',A:'#c7dfff',F:'#edf3ff',G:'#fff0b3',K:'#ffb36b',M:'#ff7b5c',D:'#afeeff'}
 const bvToTemp=bv=>4600*(1/(.92*bv+1.7)+1/(.92*bv+.62))
 const magToLuminosity=M=>10**((sun_absmag-M)/2.5)
 const luminosityToMag=L=>sun_absmag-2.5*Math.log10(L)
 const wienPeak=temp=>2.897771955e6/temp
 function planck(nm,temp){
  const m=nm*1e-9
  return 1.191042972e-16/(m**5*Math.expm1(.01438776877/(m*temp)))
 }
 // Typical V magnitudes. These guide lines divide regions, not evolutionary tracks.
 const zeroAge=[[-.4,-6.5],[-.3,-4.1],[-.2,-1.1],[0,.65],[.3,2.7],[.58,4.4],[.65,4.83],[.85,5.9],[1.15,7.3],[1.4,9],[1.55,11.3],[1.9,14.4],[2.5,17],[3,18]]
 function mainSequenceMag(bv){
  let j=1
  while(j<zeroAge.length-1&&bv>zeroAge[j][0])j++
  const [a,b]=zeroAge[j-1],[c,d]=zeroAge[j]
  return b+(bv-a)*(d-b)/(c-a)
 }
 function classify(M,bv,spec){
  if(/^D[A-Z0-9]/i.test(spec)||(M>8&&bv<.8&&M>mainSequenceMag(bv)+4))return 'dwarf'
  if(/(?:III|II|I[a-b])(?!V)/.test(spec)||(bv>.35&&M<mainSequenceMag(bv)-2.4))return 'giant'
  return 'ms'
 }
 function decode(h,supplement){
  const decodeBytes=s=>Uint8Array.fromBase64?Uint8Array.fromBase64(s):Uint8Array.from(atob(s),c=>c.charCodeAt(0))
  const records=new DataView(decodeBytes(h.bytes).buffer)
  const photo=new DataView(decodeBytes(supplement.bytes).buffer)
  if(records.byteLength!==25*h.n||photo.byteLength!==4*h.n)throw Error('HYG record count mismatch')
  const stars=[]
  // The Sun at distance zero is shown only as a reference, outside the counts.
  for(let i=1;i<h.n;i++){
   const k=i*25,dist=records.getFloat32(k+8,true),ci=photo.getInt16(i*4,true)
   if(!(dist>0)||ci===-32768)continue
   const mag=records.getInt16(k+12,true)/100,bv=ci/1000
   const spec=supplement.spectra[photo.getUint16(i*4+2,true)]
   const hip=records.getUint32(k+16,true),id=records.getUint32(k+20,true)
   const name=h.names[i]||(hip?'HIP '+hip:'HYG '+id)
   const absmag=mag+5-5*Math.log10(dist),lum=magToLuminosity(absmag)
   const temp=bv>=-.4&&bv<=2?bvToTemp(bv):null
   stars.push({id,hip,name,mag,distLy:dist*pc,bv,absmag,spec,lum,temp,type:classify(absmag,bv,spec)})
  }
  return stars
 }
 const csvText=s=>'"'+String(s).replace(/"/g,'""')+'"'
 function csv(stars){
  return ['name,absmag_V,bv,temp_K_est,luminosity_V_solar,spectral_type,distance_ly,region,hyg_id,hip_id,vmag',
   ...stars.map(s=>[csvText(s.name),s.absmag.toFixed(4),s.bv.toFixed(3),s.temp?.toFixed(0)??'',s.lum.toPrecision(7),csvText(s.spec),s.distLy.toFixed(4),s.type,s.id,s.hip||'',s.mag].join(','))].join('\n')
 }
 return {decode,colors,pc,sun_absmag,sun_temp,bvToTemp,magToLuminosity,luminosityToMag,wienPeak,planck,mainSequenceMag,classify,csv}
})()
if(typeof module!=='undefined')module.exports=HRDiagram9
let hrCatalog10

function hrDiagram(){
 const H=HRDiagram9,modes=['HR 图','色-温关系','光度函数']
 const defaults={mode:0,colors:0,magLimit:9,distLimit:200,tempScale:1}
 const s={...defaults}
 let dead=false,dirty=true,sample=[],filtered=[],selected=null,hovered=null
 let zoom=1,panX=0,panY=0,lastPlot=null,hit=[],loadState='loading'
 const regions={ms:'showMS',giant:'showGiants',dwarf:'showDwarfs'}
 clean.push(()=>{dead=true})
 const cv=lab('HYG v4.0　/　STELLAR PHYSICS','赫罗图与恒星光谱',`
 <div class="paired10"><a id="skyHR10" class="link" href="#atlas/local">深空星图</a><span aria-current="page">赫罗图与恒星光谱</span></div>
 ${seg('viewMode',modes)}
 <p id="hrStatus" role="status">正在读取恒星星表…</p>
 ${metrics({starCount:'恒星数量',msCount:'主序带',giantCount:'巨星区',dwarfCount:'白矮星区'})}
 <div class="hrChecks">
  <label><input id="showMS" type="checkbox" checked> 主序带</label>
  <label><input id="showGiants" type="checkbox" checked> 巨星区</label>
  <label><input id="showDwarfs" type="checkbox" checked> 白矮星区</label>
 </div>
 ${range('magLimit','视星等上限',-2,12,.1,s.magLimit,' mag')}
 ${range('distLimit','距离上限',10,500,5,s.distLimit,' ly')}
 <div id="hrColor">${seg('colorMode',['光谱型','温度','距离'])}
 ${range('tempScale','光谱亮度',.3,2,.05,1,' ×')}</div>
 <div class="pair">${btn('resetView','复位视图')}${btn('exportData','导出数据','primary')}</div>
 <div id="hrStarInfo" hidden></div>
 <details open><summary>如何读图</summary>
 <p>横轴是 B−V 色指数，越靠右越红。绝对星等越小，位置越高。太阳只作参照，不计入样本。点击星点可查看理论黑体光谱。</p>
 <p>HYG v4.0 · David Nash / Astronomy Nexus · <a class="link" href="licenses/hyg.txt" target="_blank">CC BY-SA 4.0</a></p></details>
 ${info('主序星与恒星演化','主序星主要通过核心氢聚变发光。主序带、巨星区和白矮星区由光谱型和星等粗略划分，仅供教学。参考线不代表单颗恒星的演化轨迹。')}
 ${info('光谱型与温度','光谱型取自 HYG。温度按 Ballesteros 关系由 B−V 估算，限于 −0.4 至 2.0，超出时不绘制色温和黑体曲线。光谱曲线展示黑体近似，不包含吸收线。')}
 ${info('光度与绝对星等','Mᵥ = mᵥ + 5 − 5 log₁₀ d，d 以秒差距计。Lᵥ/Lᵥ☉ = 10^((4.83 − Mᵥ)/2.5)。直方图统计筛选后的 V 波段相对光度，未校正消光和样本完备性。')}
 `,`
 <div class="topInfo hrHeader"><div id="hrMode" class="eyebrow"></div><strong id="hrTitle"></strong> <small id="hrSub"></small></div>
 <div id="hrHover" hidden></div>
 <div id="hrSpectrum" hidden><button id="hrDismiss" aria-label="关闭">×</button><b id="hrObject"></b><small id="hrDescription"></small><canvas id="hrCurve"></canvas></div>
 <div class="stageFoot"><small id="hrFoot">拖动平移 · 双指缩放 · 点击查看光谱</small><div class="controls">${ib('hrLess','缩小','minus')}${ib('hrHome','复位缩放','reset')}${ib('hrMore','放大','plus')}</div></div>`)
 cv.tabIndex=0
 const hover=$('hrHover')
 function resetZoom(){zoom=1;panX=panY=0;dirty=true}
 function dismiss(){
  $('skyHR10').href='#atlas/local'
  selected=null;$('hrSpectrum').hidden=true;$('hrStarInfo').hidden=true;dirty=true
 }
 function clearHover(){hovered=null;hover.hidden=true}
 function filter(){
  clearHover()
  const counts={ms:0,giant:0,dwarf:0}
  const enabled=Object.fromEntries(Object.entries(regions).map(([k,id])=>[k,$(id).checked]))
  filtered=sample.filter(star=>{
   if(s.mode===1&&star.temp==null)return false
   counts[star.type]++
   return enabled[star.type]
  })
  if(selected&&!filtered.includes(selected))dismiss()
  put('starCount',filtered.length.toLocaleString('en-US'))
  for(const [k,id] of Object.entries(regions)){
   put(k+'Count',counts[k].toLocaleString('en-US'))
   $(id).parentNode.classList.toggle('muted',!enabled[k])
  }
  put('hrMode',['HERTZSPRUNG–RUSSELL','COLOR / TEMPERATURE','V-BAND LUMINOSITY'][s.mode])
  put('hrTitle',modes[s.mode])
  put('hrSub',filtered.length.toLocaleString('en-US')+' '+T('颗恒星'))
  if(loadState==='ready')put('hrStatus',filtered.length?T('已显示')+' '+filtered.length.toLocaleString('en-US')+' / '+sample.length.toLocaleString('en-US')+' '+T('颗恒星'):T('当前筛选没有恒星'))
  $('exportData').disabled=!filtered.length
  $('hrColor').hidden=s.mode===2
  $('hrFoot').hidden=s.mode===2
  for(const k of ['hrLess','hrMore','hrHome'])$(k).hidden=s.mode===2
  dirty=true
 }
 function update(){
  sample=(hrCatalog10||[]).filter(star=>star.mag<=s.magLimit&&star.distLy<=s.distLimit)
  filter()
 }
 function redraw(){dirty=true}
 choose('viewMode',i=>{s.mode=i;resetZoom();dismiss();filter()})
 choose('colorMode',i=>{s.colors=i;redraw()})
 for(const k of ['magLimit','distLimit'])bind9(k,v=>{s[k]=v;update()})
 bind9('tempScale',v=>{s.tempScale=v;redraw()})
 for(const id of Object.values(regions))$(id).onchange=filter
 click('resetView',()=>{
  Object.assign(s,defaults)
  for(const k of ['magLimit','distLimit','tempScale'])setRange(k,s[k])
  for(const k of ['viewMode','colorMode'])Array.from($(k).children).forEach((el,i)=>el.classList.toggle('on',i===0))
  for(const k of Object.values(regions))$(k).checked=true
  dismiss();resetZoom();update()
 })
 click('hrHome',resetZoom)
 click('hrLess',()=>magnify(1/1.5))
 click('hrMore',()=>magnify(1.5))
 click('hrDismiss',dismiss)
 click('exportData',()=>saveData('hr-diagram-data.csv',H.csv(filtered)))
 on(window,'resize',()=>{clearHover();redraw()})
 on(window,'languagechange',filter)
 function magnify(f,x,y){
  if(s.mode===2||!lastPlot)return
  const {left,top,w,h}=lastPlot,old=zoom
  zoom=clamp(zoom*f,1,16)
  const u=x==null?.5:clamp((x-left)/w,0,1),v=y==null?.5:clamp((y-top)/h,0,1)
  panX=clamp(u-(u-panX)*zoom/old,1-zoom,0)
  panY=clamp(v-(v-panY)*zoom/old,1-zoom,0)
  clearHover();dirty=true
 }
 function nearest(x,y,r=14){
  let found=null
  for(const p of hit){
   const d=(p.x-x)**2+(p.y-y)**2
   if(d<r*r){r=Math.sqrt(d);found=p}
  }
  return found
 }
 function describe(a){
  return [a.spec||'—',a.temp?Math.round(a.temp)+' K':'—',a.distLy.toFixed(1)+' ly'].join('  ·  ')
 }
 function selectStar(star){
  clearHover();selected=star
  $('skyHR10').href='#atlas/local'+(star.hip?'/HIP%20'+star.hip:'')
  put('hrObject',star.name);put('hrDescription',describe(star))
  $('hrSpectrum').hidden=false
  $('hrCurve').hidden=!star.temp
  $('hrStarInfo').hidden=false
  $('hrStarInfo').innerHTML='<b>'+esc(star.name)+'</b><br>'+esc(describe(star))+'<br>Mᵥ = '+star.absmag.toFixed(2)+'　·　B−V = '+star.bv.toFixed(3)+'<br>Lᵥ = '+Number(star.lum.toPrecision(4))+' Lᵥ☉'+(star.hip?'<br><a class="link" href="#atlas/local/HIP%20'+star.hip+'">星图定位 ↗</a>':'')
  dirty=true
 }
 gesture(cv,{
  start:clearHover,
  move(dx,dy){
   if(s.mode===2||!lastPlot)return
   panX=clamp(panX+dx/lastPlot.w,1-zoom,0)
   panY=clamp(panY+dy/lastPlot.h,1-zoom,0);dirty=true
  },
  tap(x,y){const p=nearest(x,y,18);if(p)selectStar(p.star);else dismiss()},
  zoom:magnify
 })
 on(cv,'pointerleave',clearHover)
 on(cv,'pointermove',ev=>{
  if(ev.buttons||ev.pointerType==='touch'||s.mode===2)return
  const p=nearest(ev.offsetX,ev.offsetY)
  if(!p){clearHover();return}
  if(hovered!==p.star){
   hovered=p.star;hover.hidden=false
   hover.innerHTML='<b>'+esc(hovered.name)+'</b><br>'+esc(describe(hovered))+'<br>Mᵥ '+hovered.absmag.toFixed(2)+'　·　B−V '+hovered.bv.toFixed(3)
  }
  hover.style.left=clamp(p.x+15,6,cv.clientWidth-hover.offsetWidth-6)+'px'
  hover.style.top=clamp(p.y+12,6,cv.clientHeight-hover.offsetHeight-6)+'px'
 })
 keys=k=>{
  if(k==='Escape')dismiss()
  if(k==='+'||k==='=')magnify(1.4)
  if(k==='-')magnify(1/1.4)
  if(k==='0')resetZoom()
  if((k==='ArrowLeft'||k==='ArrowRight')&&hit.length){
   const i=hit.findIndex(v=>v.star===selected)
   selectStar(hit[(i+(k==='ArrowRight'?1:-1)+hit.length)%hit.length].star)
  }
 }
 function drawSpectrum(star){
  if(!star?.temp)return
  const {g,w,h}=canvas($('hrCurve')),peak=H.wienPeak(star.temp)
  if(!(w&&h))return
  const lo=Math.min(250,peak*.5),hi=Math.max(900,peak*1.65)
  const X=nm=>4+(w-8)*(nm-lo)/(hi-lo)
  const max=H.planck(peak,star.temp),Y=nm=>h-20-H.planck(nm,star.temp)/max*(h-33)
  const grad=g.createLinearGradient(X(380),0,X(760),0)
  ;['#7751fa','#309aff','#62edb9','#ffdd57','#ff654f'].forEach((col,i)=>grad.addColorStop(i/4,col+'58'))
  g.fillStyle=grad;g.fillRect(X(380),10,X(760)-X(380),h-30)
  g.beginPath()
  for(let i=0;i<=200;i++){const nm=lo+(hi-lo)*i/200;g.lineTo(X(nm),Y(nm))}
  g.lineWidth=1.8;g.strokeStyle='#92f8e4';g.stroke()
  line(g,4,h-20,w-4,h-20,'#9cc6dc80')
  point(g,X(peak),Y(peak),3,'#ffd398')
  label(g,Math.round(peak)+' nm',X(peak),h-4,'#ffe0b0',11,'center')
  label(g,Math.round(lo),4,h-4,'#91a7bc',10)
  label(g,Math.round(hi),w-4,h-4,'#91a7bc',10,'right')
 }
 function draw(){
  const {g,w,h}=canvas(cv)
  if(!(w&&h))return
  const small=w<600||h<440
  const left=small?45:82,top=h<470?78:116,right=w-(small?22:47),bottom=h-(h<470?82:105)
  const W=right-left,B=bottom-top
  if(W<=0||B<=0)return
  lastPlot={left,top,w:W,h:B}
  const tick=small?10:12,dim='#acc1d4',grid='#96bbde26',aqua='#7be6d6'
  sky(g,w,h);g.fillStyle='#050d19d1';g.fillRect(0,0,w,h)
  g.fillStyle='#071426ac';g.fillRect(left,top,W,B)
  hit=[]
  function xtick(x,text){
   line(g,x,top,x,bottom,grid)
   label(g,text,x,bottom+tick+7,dim,tick,'center')
  }
  function ytick(y,text){
   line(g,left,y,right,y,grid)
   label(g,text,left-8,y+4,dim,tick,'right')
  }
  function axes(x,y){
   label(g,x,(left+right)/2,bottom+(small?34:47),dim,tick+1,'center')
   label(g,y,left,top-12,dim,tick+1)
  }
  if(s.mode===2){
   const bins=36,lo=-5,hi=7,hist=new Array(bins).fill(0)
   for(const a of filtered){
    const j=Math.floor((Math.log10(a.lum)-lo)/(hi-lo)*bins)
    hist[clamp(j,0,bins-1)]++
   }
   const maxExp=Math.max(1,Math.ceil(Math.log10(Math.max(...hist)+1)))
   const Y=n=>bottom-Math.log10(n+1)/Math.log10(1+10**maxExp)*B
   const X=k=>left+(k-lo)/(hi-lo)*W
   for(let j=lo+1;j<hi;j+=2)xtick(X(j),'10^'+j)
   ytick(bottom,'0')
   for(let j=0;j<=maxExp;j++)ytick(Math.max(top,Y(10**j)),10**j)
   axes('Lᵥ / Lᵥ☉',T('恒星数量')+' · log₁₀(N+1)')
   const fill=g.createLinearGradient(0,top,0,bottom)
   fill.addColorStop(0,'#86efda');fill.addColorStop(1,'#297b97')
   g.fillStyle=fill
   hist.forEach((v,i)=>{g.fillRect(left+W*i/bins+1,Y(v),W/bins-2,bottom-Y(v))})
   line(g,X(0),top,X(0),bottom,'#ffcb78db',1.4)
   label(g,T('太阳'),X(0),top-12,'#ffd28c',tick,'center')
   cv.dataset.bins=hist.join(',')
  }else{
   const isHR=s.mode===0
   const xmax=isHR&&filtered.some(a=>a.bv>2)?3:2
   const y0=isHR?-8:23000,y1=isHR?18:2000
   const X=bv=>left+W*(panX+zoom*(bv+.4)/(xmax+.4))
   const Y=v=>top+B*(panY+zoom*(v-y0)/(y1-y0))
   const step=(small?.4:.2)/2**Math.floor(Math.log2(zoom))
   const gap=(isHR?(small?4:2):(small?5000:2500))/2**Math.floor(Math.log2(zoom))
   for(let i=-Math.floor(.4/step+.001);i*step<=xmax+.00001;i++){
    const x=X(i*step)
    if(x>=left-.01&&x<=right+.01)xtick(x,Number((i*step).toFixed(3)))
   }
   for(let i=Math.ceil(Math.min(y0,y1)/gap);i*gap<=Math.max(y0,y1);i++){
    const y=Y(i*gap)
    if(y>=top-.01&&y<=bottom+.01)ytick(y,Number((i*gap).toFixed(2)))
   }
   axes('B − V  (mag)',isHR?T('绝对星等')+'  Mᵥ':T('温度')+'  (K)')
   g.save();g.beginPath();g.rect(left,top,W,B);g.clip()
   function guide(lo,hi,fn,color){
    g.beginPath()
    for(let i=0;i<=240;i++){
     const x=lo+(hi-lo)*i/240
     g.lineTo(X(x),Y(fn(x)))
    }
    g.strokeStyle=color;g.lineWidth=1.3;g.stroke()
   }
   g.setLineDash([6,5])
   if(!isHR)guide(-.4,2,H.bvToTemp,aqua)
   else{
    if($('showMS').checked)guide(-.4,xmax,H.mainSequenceMag,'#81f1df93')
    if($('showGiants').checked)guide(.65,1.9,bv=>1-4*(bv-.8),'#fbb0739c')
    if($('showDwarfs').checked)guide(-.35,.8,bv=>10+(bv+.3)*4,'#a2c6fc99')
   }
   g.setLineDash([])
   const alpha=clamp(43/Math.sqrt(Math.max(1,filtered.length)),.26,.91)
   const size=(small?1.18:1.75)*Math.min(1.7,Math.sqrt(zoom))
   for(const a of filtered){
    const x=X(a.bv),y=Y(isHR?a.absmag:a.temp)
    if(x<left||x>right||y<top||y>bottom)continue
    let color=H.colors[a.spec[0]]||'#a6b0bd'
    if(s.colors===1)color=a.temp?'hsl('+Math.round(12+215*clamp((a.temp-3400)/8500,0,1))+',90%,74%)':'#95a5b9'
    if(s.colors===2)color='hsl('+Math.round(170+a.distLy/s.distLimit*97)+',88%,73%)'
    g.globalAlpha=Math.min(.99,alpha*s.tempScale*(a.mag<4?1.5:1))
    point(g,x,y,size*(a.mag<4?1.52:1),color)
    hit.push({x,y,star:a})
   }
   g.globalAlpha=1
   const sunY=Y(isHR?H.sun_absmag:H.bvToTemp(.65)),sunX=X(.65)
   g.strokeStyle='#ffd38e';g.lineWidth=1.35;g.beginPath();g.arc(sunX,sunY,5,0,Math.PI*2);g.stroke()
   label(g,'☉',sunX+9,sunY-7,'#ffd694',15)
   const sel=selected&&hit.find(a=>a.star===selected)
   if(sel){g.strokeStyle=aqua;g.beginPath();g.arc(sel.x,sel.y,8,0,Math.PI*2);g.stroke()}
   g.restore()
   const colors=Object.entries(H.colors).slice(0,7)
   if(s.colors===0&&w>465){
    colors.forEach(([letter,color],i)=>{
     const x=right-(6-i)*31-14
     point(g,x-4,top-16,3.3,color);label(g,letter,x+3,top-12,color,11)
    })
   }else if(s.colors!==0){
    label(g,s.colors===1?'3 400 → 11 900 K':'0 → '+s.distLimit+' ly',right,top-12,dim,tick,'right')
   }
  }
  g.strokeStyle='#b8d7e044';g.lineWidth=1;g.strokeRect(left,top,W,B)
  cv.dataset.points=String(hit.length);cv.dataset.zoom=zoom.toFixed(3)
  if(!filtered.length)label(g,T(loadState==='ready'?'当前筛选没有恒星':loadState==='error'?'星表读取失败':'正在读取恒星星表…'),left+W/2,top+B/2,dim,14,'center')
  if(selected)drawSpectrum(selected)
 }
 filter()
 Promise.all(['hyg.js','spectra10.js'].map(loadScript)).then(()=>{
  if(dead)return
  hrCatalog10 ||= H.decode(window.hyg,window.hygSpectra10)
  loadState='ready';update()
  const hip=Number(location.hash.split('/')[2])
  if(Number.isInteger(hip)&&hip>0){
   const star=hrCatalog10.find(s=>s.hip===hip)
   if(!star)note('星表缺少有效距离或色指数')
   else if(star.distLy>500||star.mag>12)note('该恒星超出筛选范围')
   else{
    s.magLimit=Math.max(9,Math.ceil(star.mag*10)/10)
    s.distLimit=Math.max(200,Math.ceil(star.distLy/5)*5)
    setRange('distLimit',s.distLimit);setRange('magLimit',s.magLimit)
    update();selectStar(star)
   }
  }
 }).catch(e=>{
  if(dead)return
  loadState='error';dirty=true;put('hrStatus','星表读取失败');console.error(e)
 })
 animate(()=>{if(dirty){dirty=false;draw()}})
}
