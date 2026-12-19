'use strict'
// One archived GFS field, addressable on the native quarter-degree grid.
const fields=[
 ['气象存档','Weather archive','気象資料','Архив погоды','Wetterarchiv'],
 ['近地风场','Surface wind','地上風','Приземный ветер','Bodenwind'],
 ['降水率','Precipitation rate','降水強度','Интенсивность осадков','Niederschlagsrate'],
 ['总云量','Cloud cover','全雲量','Облачность','Bewölkung'],
 ['经度','Longitude','経度','Долгота','Längengrad'],
 ['纬度','Latitude','緯度','Широта','Breitengrad'],
 ['来风方向','Wind from','風向','Направление, откуда дует ветер','Wind aus'],
 ['点击地球查询，或输入经纬度。西经和南纬用负数。','Tap the globe or enter coordinates. Use negative values for west and south.','地球をタップするか座標を入力。西経と南緯には負の値を使います。','Нажмите на глобус или введите координаты. Запад и юг задаются отрицательными числами.','Auf den Globus tippen oder Koordinaten eingeben. Westen und Süden sind negativ.'],
 ['读取本地数据…','Reading local data…','データを読み込み中…','Чтение данных…','Daten werden geladen…'],
 ['模型存档 · 最近网格点 · 0.25°','Model snapshot · nearest cell · 0.25°','モデル資料・最近傍格子点・0.25°','Архив модели · ближайший узел · 0,25°','Modellarchiv · nächster Gitterpunkt · 0,25°'],
 ['沿着发光的线条看地面以上 10 米的风向。线条移动经过加速，风速请看读数。风向从正北起顺时针计算，表示风从哪里吹来。','Follow the moving lines to see the wind at 10 m. Motion is accelerated. The bearing is measured clockwise from north and tells where the wind comes from.','地上10 mの風の流れを光の線で示します。動きは早送りです。風向は北から時計回りに測った、風が吹いてくる方角です。','Линии показывают ускоренное движение воздуха на высоте 10 м. Направление ветра отсчитывается по часовой стрелке от севера и указывает, откуда дует ветер.','Die Linien zeigen den Wind in 10 m Höhe im Zeitraffer. Die Windrichtung wird im Uhrzeigersinn ab Norden gemessen und gibt an, woher der Wind kommt.'],
 ['颜色代表该时刻的液态水当量降水率。若 1 mm/h 持续一小时，每平方米将收到约 1 升水。','The map shows instantaneous precipitation rate as liquid water equivalent. At a steady 1 mm/h, one square metre would collect a litre in one hour.','その時刻の降水強度を水に換算して表示。1 mm/hが1時間続くと1平方メートルに約1リットルの水が降ります。','Цвет показывает мгновенную интенсивность осадков в водном эквиваленте. При 1 мм/ч за час на квадратный метр выпадет литр воды.','Die Farbe zeigt die momentane Rate als Wasseräquivalent. Bei konstant 1 mm/h fällt in einer Stunde ein Liter pro Quadratmeter.'],
 ['云量是模型网格中被云覆盖的面积比例。试试在同一点切换降水率，看看厚重的云区是否都在下雨。','Cloud cover is the fraction of a model cell covered by clouds. Switch to precipitation at the same point to see whether a cloudy sky means rain.','雲量は格子内の雲に覆われた面積の割合。同じ地点で降水強度に切り替え、雲と雨を比べてみましょう。','Облачность — доля ячейки модели, покрытая облаками. Сравните с осадками в той же точке.','Der Wert gibt den bewölkten Anteil einer Gitterzelle an. Vergleiche ihn am selben Ort mit der Niederschlagsrate.'],
 ['检查 gfs.js 后重试','Check gfs.js and try again','gfs.jsを確認して再試行','Проверьте gfs.js','gfs.js prüfen und erneut versuchen'],
 ['最强风速','Fastest wind','最大風速','Максимум ветра','Stärkster Wind'],
 ['最强降水','Peak precipitation','最大降水強度','Максимум осадков','Stärkster Niederschlag']
]
const wxWord=i=>fields[i][l],weatherTab=6
const colors=[['#174477','#168aa9','#37dfcb','#fad16f','#ff8055','#ee5495'],['#051329','#36a2ee','#47e2ce','#eada68','#ff704b','#e44599'],['#193462','#507fa0','#8aafc9','#c4d3e7','#eef4fe','#ffffff']]
const ticks=[[0,5,10,15,20,30],[0,.1,1,3,10,30],[0,20,40,60,80,100]]
let wxData,wxLoading=false,wxFault=false,wxMap,wxTex,wxDrawn=-1,wxU=125,wxV=22,wxPeaks=[0,0],wxTime=0
const wxTrails=Array.from({length:1250},()=>[Math.random()*360-180,Math.random()*160-80,Math.random()])
function installWeather(payload){
 const a=atob(payload),bytes=new Uint8Array(a.length)
 for(let i=0;i<a.length;i++)bytes[i]=a.charCodeAt(i)
 wxData=new Uint16Array(bytes.buffer)
 if(wxData.length!==1440*721*4)throw Error('GFS shape')
 let speed=0
 for(let i=0;i<wxData.length;i+=4){
  let s=(wxData[i]-6000)**2+(wxData[i+1]-6000)**2
  if(s>speed){speed=s;wxPeaks[0]=i/4}
  if(wxData[i+2]>wxData[4*wxPeaks[1]+2])wxPeaks[1]=i/4
 }
 if(tab===weatherTab)weatherUI()
}
function wxBuild(){
 if(wxDrawn===n)return
 const ramp=colors[n].map(c=>[1,3,5].map(k=>parseInt(c.slice(k,k+2),16))),levels=ticks[n]
 if(!wxMap){wxMap=document.createElement('canvas');wxMap.width=1440;wxMap.height=721}
 const ctx=wxMap.getContext('2d'),im=ctx.createImageData(1440,721),buf=im.data
 for(let i=0;i<wxData.length;i+=4){
  const v=n===0?Math.sqrt((wxData[i]-6000)**2+(wxData[i+1]-6000)**2)/100:n===1?wxData[i+2]/1000:wxData[i+3]/10
  const j=(720-((i/5760)|0))*5760+i%5760
  let a=0
  while(a<4&&levels[a+1]<v)a++
  const t=Math.min(1,(v-levels[a])/(levels[a+1]-levels[a]))
  for(let k=0;k<3;k++)buf[j+k]=ramp[a][k]+(ramp[a+1][k]-ramp[a][k])*t
  buf[j+3]=n===0?177:n===1?Math.min(242,Math.sqrt(v)*510):v*2.19
 }
 ctx.putImageData(im,0,0)
 if(gl){
  gl.activeTexture(gl.TEXTURE1)
  gl.bindTexture(gl.TEXTURE_2D,wxTex)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,wxMap)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.activeTexture(gl.TEXTURE0)
 }
 wxDrawn=n;dirty=true
}
function weatherUI(){
 const box=$('detail'),hdr=`<div class="kicker">NOAA　/　GFS　·　0.25°</div><h1>${wxWord(n+1)} <small>${['m/s','mm/h','%'][n]}</small></h1><b class="wxDate">2026-10-03　09:00 UTC</b>`
 dirty=true
 if(!wxData){
  box.innerHTML=hdr+'<p>'+wxWord(wxFault?13:8)+'</p>'
  if(!wxLoading){
   wxLoading=true
   const s=document.createElement('script');s.src=window.plateUrl?.('gfs.js')||'gfs.js';s.onerror=()=>{wxFault=true;if(tab===6)weatherUI();wxLoading=false};document.head.append(s)
  }
  return
 }
 wxBuild()
 box.innerHTML=hdr+`<div class="wxLegend" style="background:linear-gradient(90deg,${colors[n].join(',')})"></div>
 <div class="wxTicks">${ticks[n].map(x=>'<span>'+x+'</span>').join('')}</div>
 <div class="wxFields"><label>${wxWord(4)} °<input type="number" id="wxU" step="0.25" min="-180" max="180"></label><label>${wxWord(5)} °<input type="number" id="wxV" step="0.25" min="-90" max="90"></label></div>
 <dl id="wxData"></dl>
 <div class="wxJump"><button>${wxWord(14)}</button><button>${wxWord(15)}</button></div>
 <p>${wxWord(7)}</p><small>${wxWord(9)}</small><p>${wxWord(10+n)}</p>
 <a href="../licenses/gfs.txt" rel="noopener" target="_blank">NOAA / NCEP · NSF Unidata ↗</a>`
 for(let key of ['wxU','wxV']){
  const e=$(key)
  e.onchange=()=>setWeather($('wxU').valueAsNumber,$('wxV').valueAsNumber,true)
  e.onkeydown=ev=>{if(ev.key==='Enter')e.blur()}
 }
 document.querySelectorAll('.wxJump button').forEach((el,k)=>el.onclick=()=>{
   const idx=wxPeaks[k]
   setWeather(idx%1440/4-180,Math.floor(idx/1440)/4-90,true)
   if(k!==n)pick(k)
 })
 setWeather(wxU,wxV)
 document.querySelector('aside').scrollTop=0
}
function wxIndex(u,v){return 4*(((Math.round((u+180)*4)%1440)+1440)%1440+clamp(Math.round((v+90)*4),0,720)*1440)}
function setWeather(u,v,move=false){
 wxU=Number.isFinite(u)?Math.round(clamp(u,-180,180)*4)/4:wxU
 wxV=Number.isFinite(v)?Math.round(clamp(v,-90,90)*4)/4:wxV
 if(move){goalLon=lon+((wxU-lon+540)%360+360)%360-180;goalLat=wxV}
 dirty=true
 if(!wxData||tab!==weatherTab)return
 $('wxU').value=wxU;$('wxV').value=wxV
 const i=wxIndex(wxU,wxV),a=(wxData[i]-6000)/100,b=(wxData[i+1]-6000)/100,speed=Math.hypot(a,b)
 const cols=[speed.toFixed(2)+' m/s',speed<.1?'—':(Math.round(Math.atan2(-a,-b)/rad)+360)%360+'°',(wxData[i+2]/1000).toFixed(3)+' mm/h',(wxData[i+3]/10).toFixed(1)+' %']
 $('wxData').innerHTML=cols.map((val,i)=>`<dt>${wxWord([1,6,2,3][i])}</dt><dd>${val}</dd>`).join('')
}
function wxClick(px,py){
 if(!gl){
  const v=lat+(y-py)/(W*zoom)*360
  if(Math.abs(v)<=90)setWeather((((px-x)/(W*zoom)*360+lon+540)%360+360)%360-180,v)
  return
 }
 const X=(px-x)/R,Y=(y-py)/R,h=lat*rad
 if(X*X+Y*Y>1)return
 const z=Math.sqrt(Math.max(0,1-X*X-Y*Y))
 const b=Math.asin(clamp(z*Math.sin(h)+Y*Math.cos(h),-1,1))/rad
 const a=lon+Math.atan2(X,z*Math.cos(h)-Y*Math.sin(h))/rad
 setWeather(((a+540)%360+360)%360-180,b)
}
function wxFrame(t){
 if(!wxData)return
 if(!gl)flatMap(wxMap)
 const dt=Math.max(0,Math.min(75,t-wxTime))/1000;wxTime=t
 if(n===0){
 G.save();G.lineWidth=1.15;G.lineCap='round'
 for(let j=0;j<(W<600?520:1250);j++){
  const p=wxTrails[j],idx=wxIndex(p[0],p[1])
  const du=(wxData[idx]-6000)*.01/Math.max(.23,Math.cos(p[1]*rad)),dv=(wxData[idx+1]-6000)*.01
  let [a,b,z]=project(p[0],p[1])
  if(z>.01){
   const [u,v,vz]=project(p[0]-du*.25,p[1]-dv*.25)
   if(vz>0&&Math.abs(a-u)<W/3){
    G.strokeStyle='rgba(221,255,255,'+(.9*Math.sin(Math.PI*p[2]))+')'
    G.beginPath();G.moveTo(a,b);G.lineTo(u,v);G.stroke()
   }
  }
  p[0]=(p[0]+dt*du*.56+540)%360-180;p[1]+=dt*dv*.56;p[2]+=dt*.21
  if(p[2]>=1||Math.abs(p[1])>87){p[0]=Math.random()*360-180;p[1]=Math.random()*164-82;p[2]=0}
 }
 G.restore()
 }
 const [a,b,z]=project(wxU,wxV)
 if(z>0){
  G.save();G.strokeStyle='#ffe2a1';G.lineWidth=1.5;G.shadowBlur=6;G.shadowColor='#050a15';G.beginPath();G.arc(a,b,9,0,Math.PI*2);G.stroke();spot(a,b,2.5,'#fff3c9');G.restore()
 }
}

