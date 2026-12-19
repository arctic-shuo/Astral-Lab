'use strict'
// One immutable index, reused both by the 3D scene and the transit laboratory.
// A catalog point is always a direction multiplied by a metric distance.
// No unmeasured galaxy is ever returned by a picking query.
let observatories9,nearbyObjects9
function systems9(){
 if(observatories9)return observatories9
 const hosts=new Map(),byName=new Map(),list=[]
 for(const row of exoData9){
   const [name,host,a,b,d]=row
   let sys=hosts.get(host)
   if(!sys){
     sys={kind:'exo',name:host,dist:d*Plot9.pc,ra:a,dec:b,p:Plot9.ra(a,b,d*Plot9.pc),members:[]}
     list.push(sys);hosts.set(host,sys)
   }
   sys.members.push(row);byName.set(name,row)
 }
 for(const sys of list)sys.members.sort((a,b)=>(a[7]||1e20)-(b[7]||1e20))
 return observatories9={hosts,byName,list}
}
function observed9(){
 if(nearbyObjects9)return nearbyObjects9
 const sys=systems9(),{ra,pc}=Plot9
 const lv=[],gc=[],ng=[],hygLocal=[],known=new Set(['NGC 4486','NGC 224','NGC 598'])
 const get=(kind,name,a,b,dist,r)=>({kind,name,ra:a,dec:b,dist,p:ra(a,b,dist),r})
 for(let row of nearGal9){
  const [name,a,b,d]=row
  const kind=row[9]==='GC'?'gc':'lv'
  if(kind==='lv')known.add(name)
  if(name==='LMC'||name==='SMC')continue
  ;(kind==='gc'?gc:lv).push(get(kind,name,a,b,d*1000*pc,row))
 }
 for(let r of ngc9){
   if(r[1]!=='G'||!(r[11]>=.003)||known.has(r[0]))continue
   const D=Cosmos9.length(r[11])
   ng.push(get('ng',r[0],r[2],r[3],D,r))
 }
 ng.sort((a,b)=>a.dist-b.dist)
 const cat=starsData()
 for(let i=1;i<hyg.n;i++){
   const q=cat.record(i)
   if(!(q.d>0&&q.d<1e5)||q.d>50&&q.mag>3.2)continue
   hygLocal.push(get('hyg',q.name,q.ra,q.dec,q.d*pc,q))
 }
 hygLocal.sort((a,b)=>a.dist-b.dist)
 return nearbyObjects9={exo:sys.list,lv,gc,ng,hyg:hygLocal}
}
function describe9(o){
 const {kind,name,ra,dec,dist,r}=o,fmt=Plot9.format
 const sky=Number.isFinite(ra)?'<p class="coords9">α '+ra.toFixed(4)+'°　δ '+dec.toFixed(4)+'°</p>':''
 let info='',go='',key='',caption=''
 if(kind==='exo'){
   key='NASA EXOPLANET ARCHIVE'
   caption='宿主系统'
   info='<p>已收录的行星　'+o.members.length+'</p>'
   go='<div class="companions9">'+o.members.map(u=>'<a href="#scope/exo/'+encodeURIComponent(u[0])+'">'+esc(u[0])+'　'+(u[7]?Number(u[7].toPrecision(5))+' d':'—')+' ↗</a>').join('')+'</div>'
 }else if(kind==='gc'||kind==='lv'){
   key='LVDB　 / 　'+(kind==='gc'?'GC':'LV')
   caption=kind==='gc'?'球状星团':'近邻星系'
   info='<p>'+r[3]+(r[4]!=null&&r[5]!=null?' (−'+r[4]+' / +'+r[5]+')':'')+' kpc</p>'
    +(r[6]!=null?'<p>绝对星等 Mᵥ　'+r[6]+'</p>':'')+(r[7]!=null?'<p>视向速度　'+r[7]+' km/s</p>':'')+'<small>'+esc(r[8]||'LVDB')+'</small>'
   go='<a href="#archive/'+(kind==='gc'?'starclusters':'galaxies')+'">观测影像库 ↗</a>'
 }else if(kind==='ng'){
   key='OpenNGC　 /　 ΛCDM'
   caption='红移估距'
   info='<p>z = '+r[11]+'　'+esc(r[4])+'</p><p>星系本动速度给低红移距离带来较大误差。这里直接使用星表红移，未做本动速度改正。</p>'
   go='<a href="#cosmic/'+r[11]+'">计算红移与距离 ↗</a>'
 }else if(kind==='hyg'){
   key='HYG　 /　 '+r.id;caption='恒星'
   info='<p>'+r.d.toFixed(3)+' pc　·　'+esc(r.con||'')+'</p><p>视星等　'+r.mag.toFixed(2)+'</p>'
   go='<a href="#atlas/local/'+encodeURIComponent(r.hip?'HIP '+r.hip:'HYG '+r.id)+'">在天球上查看 ↗</a>'
 }else if(kind==='planet'){
   key='JPL　 /　 DE421'
   caption='日心位置'
   const km=Math.hypot(...r.slice(0,3)),speed=Math.hypot(...r.slice(3))/86400
   info='<p>'+Number((km/Ephemeris9.au).toPrecision(7))+' AU</p><p>日心速度　'+speed.toFixed(3)+' km/s</p><p>单程光行时　'+(km/299792.458/60).toFixed(3)+' min</p><small>'+o.date+' TDB</small>'
   go='<a href="#solar/'+(o.id===10?'moon':o.id)+'/'+Math.min(2026,+o.date.slice(0,4))+'">天体图谱 ↗</a>'
 }else if(kind==='qso'){
   key='Gaia DR3　 /　 QSOC';caption='类星体候选'
   info='<p>z ≈ '+r[3].toFixed(4)+'</p><p>平直 ΛCDM 模型下的共动距离。</p>'
   go='<a href="#cosmic/'+r[3]+'">计算红移与距离 ↗</a>'
 }else{
   key='ASTRAL LAB　/　X';caption='航线定位'
   go=o.route?'<a href="#'+o.route+'">进一步探索 ↗</a>':''
 }
 return '<div class="eyebrow">'+key+'</div><h3>'+esc(name)+'</h3><strong>'+caption+'　·　'+fmt(dist)+'</strong>'+sky+info+go
}
// A separate pass for real catalogues. Icons are angular markers, never
// 1:1 representations of stars, clusters or galaxies.
function drawSurvey9(S){
 const {observations,plot,s,R,g,pick,w,h,names,annotate,visible}=S,{smooth}=Plot9
 const detail=[],counts={}
 function layer(key,a,b,c,f,diameter){
  const gain=smooth((s-a)*2.8)*smooth((b-s)*2.8)
  if(gain<.001||!visible[key])return
  const list=observations[key]
  const groups=[[[],[]],[[],[]],[[],[]],[[],[]]]
  let total=0
  for(let i=0;i<list.length;i++){
   const o=list[i],r=o.dist/R
   if(r>2.25)break
   if(r<.013)continue
   const [x,y,d]=plot(o.p)
   if(x<2||y<2||x>w-2||y>h-2||d<.2)continue
   const opacity=smooth((2.25-r)/.84)*smooth((r-.013)/.16)
   if(opacity<.018)continue
   const level=Math.min(3,Math.floor(4*opacity)),strong=f(o),k=strong?1:0
   groups[level][k].push(x,y)
   total++
   if(opacity*gain>.24)pick.push([x,y,o,diameter+3])
   if(names&&strong&&gain>.25&&opacity>.46&&r>.2)detail.push([o,x,y,c,gain*opacity])
  }
  counts[key]=total
  g.save();g.fillStyle=g.strokeStyle=c;g.lineWidth=.98
  for(let [i,grp] of groups.entries())for(let [k,buffer] of grp.entries()){
    if(!buffer.length)continue
    let r=diameter*(k?1.84:1)
    g.globalAlpha=gain*(.15+i*.27)*(k?.98:.76)
    const ring=(key==='exo'&&s<1.55)||(key==='gc'&&k)
    g.beginPath()
    for(let j=0;j<buffer.length;j+=2){
     let x=buffer[j],y=buffer[j+1]
     if(key==='gc'||key==='lv'){
       g.moveTo(x+r,y);g.lineTo(x,y-r);g.lineTo(x-r,y);g.lineTo(x,y+r);g.closePath()
     }else{g.moveTo(x+r,y);g.arc(x,y,r,0,TAU)}
    }
    if(ring)g.stroke();else g.fill()
  }
  g.restore()
 }
 layer('hyg',.49,2.06,'#bddeff',o=>o.r.mag<1.58||o.dist<12,1.05)
 layer('exo',.56,2.86,'#70ecd4',o=>s<1.45?o.members.length>2:['Kepler-22','Kepler-186','Kepler-90','Kepler-10','Kepler-452','Kepler-62','Kepler-16'].includes(o.name),s<1.4?2.25:s<1.55?2.25-(s-1.4)*7:1.2)
 layer('gc',1.99,3.89,'#9fdfed',o=>o.r[6]<-9.28,1.86)
 layer('lv',2.96,5.61,'#80e2d9',o=>o.r[6]!==null&&o.r[6]<(s<4.3?-13.2:-19.8),2.35)
 layer('ng',4.2,7.61,'#f0c188',o=>(o.r[10]!==null||o.r[6]>8)&&o.r[6]>5,1.09)
 return {counts,labels(){
  let limit=w<660?4:11
  for(let [o,x,y,c,opacity] of detail){
    if(o.name==='TRAPPIST-1'||o.name==='Proxima Cen'||o.name.startsWith('HYG ')||o.name.startsWith('HIP '))continue
    if(limit<=0)break
    if(annotate(o.name,x,y,3,c,opacity,false))limit--
  }
 }}
}
