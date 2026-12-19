'use strict'
const scripts=new Map()
function loadScript(src){
 if(!scripts.has(src))scripts.set(src,new Promise((ok,fail)=>{
  const s=document.createElement('script');s.src=asset(src);s.onload=ok;s.onerror=()=>{scripts.delete(src);fail(Error(src))};document.head.append(s)
 }))
 return scripts.get(src)
}
const esc=str=>String(str).replace(/[<>&"']/g,x=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'})[x])
const plateTypes={all:'全部',nebulae:'星云',galaxies:'星系',cosmology:'宇宙学',starclusters:'星团',stars:'恒星'}
const plateCredit=(a)=>`<div class="by"><span translate="no">${esc(a[5])}</span> · <a href="https://esahubble.org/images/${a[1]}/" target="_blank" rel="noopener">ESA/Hubble ↗</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a> · WebP</div>`
let shelf={filter:'all',query:'',p:0,scroll:0},seenSlides=[]
async function archive(id){
 page.innerHTML='<div class="initial">ESA / HUBBLE</div>'
 const sentinel=page.firstChild
 try{await loadScript('plates.js')}catch{if(sentinel.isConnected)note('请完整解压网站文件。');return}
 if(!sentinel.isConnected)return
 if(id&&plates.some(a=>a[1]===id))return inspectPlate(id)
 if(id&&Object.prototype.hasOwnProperty.call(plateTypes,id))shelf={filter:id,query:'',p:0,scroll:0}
 const per=24
 page.innerHTML=`<article class="library"><div class="shelfTop"><div><div class="eyebrow">ESA / HUBBLE　 •　 ${plates.length.toLocaleString('en-US')}　 /　 WEBP</div><h1>深空影像库</h1></div>
 <input id="libraryQ" type="search" placeholder="天体英文名、编号、年份…" aria-label="搜索"></div>
 ${feature7()}<div class="tabs">${Object.entries(plateTypes).map(([k,v])=>`<button data-type="${k}">${v} <small>${k==='all'?plates.length:plates.filter(t=>t[0]===k).length}</small></button>`).join('')}</div>
 <div class="row paged"><a class="link" href="#sources">说明和来源 ↗</a><div class="controls">${ib('backList','上一页','prev')}<input class="pageNo" type="number" min="1" id="pno" aria-label="页码"><span id="of"></span>${ib('forwardList','下一页','next')}</div></div>
 <div id="tiles"></div><div class="controls paged">${btn('backList2','上一页')}${btn('forwardList2','下一页')}</div></article>`
 const lib=page.firstChild
 clean.push(()=>{shelf.scroll=lib.scrollTop})
 function show(){
  const q=shelf.query.trim().toLowerCase().replace(/[\s-]+/g,'')
  seenSlides=plates.filter(a=>(shelf.filter==='all'||shelf.filter===a[0])&&(!q||[a[1],a[2],a[5],a[6],a[7],T(plateTypes[a[0]]),plateTypes[a[0]]].join(' ').toLowerCase().replace(/[\s-]+/g,'').includes(q)))
  const last=Math.max(0,Math.ceil(seenSlides.length/per)-1)
  shelf.p=clamp(shelf.p,0,last)
  for(let b of all('.tabs button'))b.classList.toggle('on',b.dataset.type===shelf.filter)
  $('pno').max=last+1;$('pno').value=shelf.p+1;put('of','/ '+(last+1))
  for(let x of ['','2']){$('backList'+x).disabled=shelf.p===0;$('forwardList'+x).disabled=shelf.p===last}
  $('tiles').innerHTML=seenSlides.slice(shelf.p*per,(shelf.p+1)*per).map(a=>`<article class="plateTile"><a href="#archive/${a[1]}"><div><img decoding="async" loading="lazy" src="${asset('archive/'+a[1]+'-sm.webp')}" alt="${esc(a[2])}"></div><span>${plateTypes[a[0]]}　 /　 ${a[6].slice(-4)}</span><h3 translate="no">${esc(a[2])}</h3></a>${plateCredit(a)}</article>`).join('')||'<p>换一个名称试试。</p>'
  lib.scrollTop=0
 }
 for(let b of all('.tabs button'))b.onclick=()=>{shelf.filter=b.dataset.type;shelf.p=0;show()}
 for(let x of ['','2']){click('backList'+x,()=>{shelf.p--;show()});click('forwardList'+x,()=>{shelf.p++;show()})}
 $('pno').onchange=e=>{shelf.p=Math.round(+e.target.value)-1;show()};$('pno').onkeydown=e=>{if(e.key==='Enter')e.target.blur()}
 $('libraryQ').value=shelf.query;$('libraryQ').oninput=e=>{shelf.query=e.target.value;shelf.p=0;show()}
 const restore=shelf.scroll;show();lib.scrollTop=restore
}
function inspectPlate(id){
 let list=seenSlides.some(a=>a[1]===id)?seenSlides:plates,idx=list.findIndex(a=>a[1]===id),a=list[idx]
 page.innerHTML=`<div class="viewer"><section id="photoPane"><img draggable="false" id="plate" src="${asset('archive/'+id+'.webp')}" alt="${esc(a[2])}"><div class="controls">${ib('imgLess','缩小','minus')}${ib('imgFit','复位','reset')}${ib('imgMore','放大','plus')}</div></section>
 <aside><div class="cap"><a class="link" href="#archive">← 影像库</a><span>${idx+1} / ${list.length}</span></div>
 <div class="eyebrow">${plateTypes[a[0]]}　/　${a[1]}</div><h2 translate="no">${esc(a[2])}</h2>
 <p>${esc(a[7])}　 ${esc(a[6])}</p><p>${a[3]} × ${a[4]}　→　${a[8]} × ${a[9]} px</p>
 ${plateCredit(a)}<div class="pair">${btn('imgBack','上一幅')}${btn('imgNext','下一幅','primary')}</div>
 <a class="link" href="#atlas/${({nebulae:'nebula',galaxies:'galaxy',cosmology:'cosmos'})[a[0]]||'local'}">宇宙漫游 ↗</a></aside></div>`
 let z=1,dx=0,dy=0,img=$('plate')
 function update(f=1,x=0,y=0){let nz=clamp(z*f,1,16),w=img.offsetWidth,h=img.offsetHeight
  dx=clamp(x+(dx-x)*nz/z,-w*(nz-1)/2,w*(nz-1)/2);dy=clamp(y+(dy-y)*nz/z,-h*(nz-1)/2,h*(nz-1)/2)
  z=nz;img.style.transform=`translate(${dx}px,${dy}px) scale(${z})`}
 gesture($('photoPane'),{move:(x,y)=>{dx+=x;dy+=y;update()},zoom:(f,x,y)=>update(f,x-img.offsetWidth/2,y-img.offsetHeight/2)})
 click('imgFit',()=>update(1/z));click('imgLess',()=>update(.7));click('imgMore',()=>update(1.45))
 function change(step){let i=(idx+step+list.length)%list.length;shelf.p=Math.floor(i/24);shelf.scroll=0;location.replace('#archive/'+list[i][1])}
 click('imgBack',()=>change(-1));click('imgNext',()=>change(1))
 keys=k=>{if(k==='ArrowLeft'||k==='ArrowRight')change(k==='ArrowLeft'?-1:1);if(k==='Escape')location.hash='archive'}
}
