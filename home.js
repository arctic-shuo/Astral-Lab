'use strict'
// Use the same destinations as the experiment index and image viewer.
const pathsHome=[
 ['solar','星海航线','让行星沿着轨道运行','solar-cover.webp','SOLAR'],
 ['gr/earth','广义相对论','从地面双钟到中子星表面','gr-cover.webp','RELATIVITY'],
 ['scope/c0','理论力学','观察摆的运动与相空间','pendulum-cover.webp','MECHANICS'],
 ['gravity/kn','黑洞与光线','跟随一束绕过黑洞的光','hole-cover.webp','GRAVITY'],
 ['atlas/orbits','宇宙尺度','从质子到宇宙网的连续尺度','galaxy-cover.webp','SCALE'],
 ['atlas/nebula','星云内部','气体怎样发光，尘埃怎样遮光？','nebula-cover.webp','NEBULA'],
 ['scope/exo','系外行星','用凌星与视向速度寻找行星','transit-cover.webp','PLANETS'],
 ['star','中子星结构','从一次脉冲推想恒星内部','pulsar-cover.webp','PULSAR'],
 ['orbital','氢原子电子云实验室','用节点辨认电子轨道','atom-cover.webp','ORBITAL'],
 ['quantum','波包与势场','让波包穿过一道势垒','wave-cover.webp','QUANTUM'],
 ['spin','斯特恩–盖拉赫实验','一个自旋，两个结果','spin-cover.webp','SPIN'],
 ['cosmic','可观测宇宙','宇宙微波背景','deep-cover.webp','COSMOS'],
 ['atlas/local','恒星与深空','从星图进入赫罗图与光谱','quintet-sm.jpg','SKY'],
 ['chronicle','物理史','从水星进动到量子纠缠','crab-sm.jpg','HISTORY'],
 ['gallery','深空图廊','韦布与哈勃的观测影像','horse-sm.jpg','GALLERY'],
 ['archive','深空影像库','按编号寻找望远镜拍下的天体','deep-sm.jpg','ARCHIVE']
]
let coverIndex10=0
function welcome(){
 const featured=['ring','cliffs','cart','pillars'].map(id=>photos.find(a=>a[0]===id))
 page.innerHTML=`<div class="expedition">
 <section class="cover">
  <img id="scene10" alt="" draggable="false" fetchpriority="high">
  <div class="coverText"><div class="eyebrow">ASTRAL LAB　/　X</div>
  <h1>光的旅程</h1><p>从氢原子到宇宙网，循着光探索不同尺度下的物理。</p>
  <div class="intro"><a class="btn primary" href="#solar">星海航线 ${icon('next')}</a><a class="btn glass" href="#scope">${icon('scope')} 物理观测台</a></div></div>
  <div class="slides10"><a class="coverInfo" id="coverInfo" aria-live="polite"></a>
   <div class="coverSwitch">${ib('coverBack','上一幅','prev')}<span id="coverCount" translate="no"></span>${ib('coverNext','下一幅','next')}</div>
  </div>
 </section>
 <section class="journeys"><div class="row"><h2>探索路线</h2><a class="link" href="#sources">说明和来源 ${icon('arrow')}</a></div>
 <div class="cards">${pathsHome.map(([route,title,line,file,key],i)=>`<a href="#${route}"><img src="${asset('media/'+file)}" alt="" loading="${i<4?'eager':'lazy'}"><span class="eyebrow">${String(i+1).padStart(2,'0')} / ${key}</span><section><h3>${title}</h3><p>${line}</p></section>${icon('arrow')}</a>`).join('')}</div>
 <div class="endCredits">NASA / ESA / CSA / STScI　 ·　 <a href="#sources">说明和来源 ↗</a></div></section></div>`
 const cover=page.querySelector('.cover'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let drag=null,revision=0
 function show(i){
  coverIndex10=(i+featured.length)%featured.length
  const [id,title,code,distance]=featured[coverIndex10]
  const image=$('scene10'),info=$('coverInfo')
  const source=asset('media/'+(id==='ring'?'welcome.webp':id+'.jpg'))
  if(image.src&&image.dataset.id!==id&&!reduce.matches){
   const rev=++revision
   // Keep the last photograph in view until its successor has decoded.
   cover.querySelector('.depart10')?.remove()
   const layer=image.cloneNode()
   layer.removeAttribute('id');layer.className='depart10'
   image.after(layer)
   const reveal=()=>{
    if(!image.isConnected||revision!==rev)return
    const a=layer.animate([{opacity:1},{opacity:0}],{duration:420,easing:'ease-out',fill:'forwards'})
    a.onfinish=()=>layer.remove()
   }
   image.src=source
   image.decode().then(reveal,reveal)
  }else image.src=source
  image.dataset.id=id
  info.href='#view/'+id;info.innerHTML=`<span>${code}　/　JWST</span><b>${title} ${icon('arrow')}</b><small>${distance}</small>`
  put('coverCount','0'+(coverIndex10+1)+' / 0'+featured.length)
 }
 // Horizontal gestures are confined to the image. Keep the vertical page scroll native.
 on(cover,'pointerdown',e=>{
  if(e.button!==0||!e.isPrimary||e.target.closest('button,a,.coverText'))return
  drag={x:e.clientX,y:e.clientY,id:e.pointerId}
  cover.setPointerCapture(e.pointerId)
 })
 on(cover,'pointermove',e=>{
  if(drag?.id!==e.pointerId||reduce.matches)return
  const dx=e.clientX-drag.x
  cover.classList.toggle('drag10',Math.abs(dx)>5)
  cover.style.setProperty('--shift10',clamp(dx*.25,-20,20)+'px')
 })
 function release(e){
  if(e.pointerId!==drag?.id)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  drag=null;cover.classList.remove('drag10');cover.style.removeProperty('--shift10')
  if(e.type==='pointerup'&&Math.abs(dx)>40&&Math.abs(dx)>1.4*Math.abs(dy))show(coverIndex10+Math.sign(-dx))
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])on(cover,type,release)
 click('coverBack',()=>show(coverIndex10-1))
 click('coverNext',()=>show(coverIndex10+1))
 keys=k=>{if(k==='ArrowLeft'||k==='ArrowRight')show(coverIndex10+(k==='ArrowLeft'?-1:1))}
 show(coverIndex10);lightCards10(page)
}
