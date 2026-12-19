'use strict'
const $=id=>document.getElementById(id),all=q=>[...document.querySelectorAll(q)],{TAU,clamp}=Astro
const page=$('page'), put=(id,v)=>{let e=$(id);if(e&&e.textContent!==String(v))e.textContent=v}
const routes={gr:'广义相对论课程',chronicle:"物理史",scope:"物理观测台",atlas:'宇宙漫游',cosmic:'宇宙视界',archive:'影像库',gallery:'深空图廊',solar:'太阳系',sandbox:'引力沙盒',quantum:'量子势场',spin:'自旋实验室',orbital:'电子云',gravity:'广义相对论',star:'中子星'}
const paths={find:'M18 18l4 4 M19 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',full:'M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6',about:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 11v6 M12 7v.5',next:'M6 12h13m-6-6 6 6-6 6',prev:'M18 12H5m6-6-6 6 6 6',play:'M6 3v18l14-9Z',pause:'M8 4v16M16 4v16',cross:'M5 5l14 14M5 19 19 5',reset:'M4 4v6h6 M4 10a8.5 8.5 0 1 1 2 8',target:'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0M2 12h5m10 0h5M12 2v5m0 10v5',share:'M9 15 21 3M12 3h9v9M6 6H3v15h15v-4',plus:'M4 12h16M12 4v16',minus:'M4 12h16'}
Object.assign(paths,{
 home:'M3 11 12 3 21 11 M5 10v10h5v-6h4v6h5V10',
 solar:'M17 7a7 7 0 1 1-10 10A7 7 0 0 1 17 7 M6 12c-3 2-5 5-4 6 1 2 7 0 12-3s9-7 8-9c-1-1-3-1-5 0',
 scope:'M9 3h6 M10 3v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3 M7 14q2-1 5 0t5 0',
 archive:'M3 4h18v16H3z M3 16l5-5 5 5 3-3 5 5 M17 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
 chronicle:'M3 4v5h5 M3 9a9 9 0 1 1 1 8 M12 7v5l4 2',
 arrow:'M5 19 19 5 M6 5h13v13'
})
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`
const btn=(id,label,cl='',ic='')=>`<button id="${id}" class="${cl}">${ic?icon(ic):''}${label}</button>`
const ib=(id,label,ic)=>`<button id="${id}" class="circle" aria-label="${label}" title="${label}">${icon(ic)}</button>`
const select=(id,entries,key)=>`<select class="wide" id="${id}" aria-label="${id}">${Object.entries(entries).map(([k,v])=>`<option value="${k}" ${String(key)===k?'selected':''}>${v}</option>`).join('')}</select>`
const range=(id,label,min,max,step,v,unit='')=>`<div class="range" id="wrap_${id}"><div class="row"><label for="${id}">${label}</label><span class="val"><input class="num" type="number" aria-label="${label}" id="num_${id}" value="${v}" min="${min}" max="${max}" step="${step}">${unit}</span></div><input id="${id}" type="range" data-unit="${unit}" min="${min}" max="${max}" value="${v}" step="${step}"></div>`
const metrics=obj=>`<div class="metrics">${Object.entries(obj).map(([k,v])=>`<div><span>${v}</span><b id="${k}">—</b></div>`).join('')}</div>`
const info=(title,txt)=>`<details><summary>${title}</summary><p>${txt}</p></details>`
const seg=(id,items,i=0)=>`<div id="${id}" class="seg">${items.map((v,j)=>`<button class="${i===j?'on':''}">${v}</button>`).join('')}</div>`
function choose(id,cb){[...$(id).children].forEach((b,i)=>b.onclick=()=>{for(let e of $(id).children)e.classList.toggle('on',b===e);cb(i)})}
function tintRange10(e){
 if(!e.matches('input[type="range"]')||!e.closest('.range'))return
 const value=(e.valueAsNumber-Number(e.min))/(Number(e.max)-Number(e.min))
 e.style.setProperty('--pos',(Number.isFinite(value)?clamp(value)*100:0)+'%')
}
document.addEventListener('input',e=>tintRange10(e.target),true)
new MutationObserver(changes=>{
 for(const m of changes){
  for(const n of m.addedNodes)if(n.nodeType===1){
   tintRange10(n)
   n.querySelectorAll('.range input[type="range"]').forEach(tintRange10)
  }
 }
}).observe(page,{subtree:true,childList:true})
function setRange(id,v){let e=$(id);e.value=v;tintRange10(e);if($('num_'+id)&&document.activeElement!==$('num_'+id))$('num_'+id).value=e.value}
function adjust(id,fn){$(id).oninput=e=>{setRange(id,e.target.value);fn(+e.target.value)}}
function click(id,fn){$(id).onclick=fn}
function modal(t,h){put('title',t);$('inside').innerHTML=h;$('pop').showModal();$('pop').scrollTop=0}
let timer
function note(t){clearTimeout(timer);put('note',t);$('note').hidden=false;timer=setTimeout(()=>$('note').hidden=true,3200)}
function lab(code,name,controls,overlay=''){
 page.innerHTML=`<div class="lab"><section class="stage" id="stage"><canvas id="cv" aria-label="${name}"></canvas>${overlay}</section><aside class="rail" id="rail"><div class="eyebrow">${code}</div><h2>${name}</h2>${controls}</aside></div>`
 return $('cv')
}
function canvas(cv,cap=2.25){
 let w=cv.clientWidth,h=cv.clientHeight,r=Math.min(Math.max(devicePixelRatio,1.35),cap),W=Math.max(1,Math.round(w*r)),H=Math.max(1,Math.round(h*r))
 if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
 const g=cv.getContext('2d');g.setTransform(W/w,0,0,H/h,0,0);g.clearRect(0,0,w,h);return {g,w,h}
}
function point(g,x,y,r,c){g.beginPath();g.arc(x,y,Math.max(0,r),0,TAU);g.fillStyle=c;g.fill()}
function glow(g,x,y,r,c,a=1){
 g.save();g.globalAlpha=a;let p=g.createRadialGradient(x,y,0,x,y,r)
 p.addColorStop(0,c);p.addColorStop(.3,c+'70');p.addColorStop(1,c+'00');point(g,x,y,r,p);g.restore()
}
function line(g,x,y,u,v,c,width=1){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=width;g.strokeStyle=c;g.stroke()}
function label(g,s,x,y,c='#a2b8d1',size=12,align='left'){g.font=size+'px "Segoe UI","Microsoft YaHei",sans-serif';g.textAlign=align;g.fillStyle=c;g.fillText(T(String(s)),x,y)}
function random(seed){return ()=>{seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296}}
let spaceBg
function sky(g,w,h){
 if(!spaceBg){spaceBg=document.createElement('canvas');spaceBg.width=2048;spaceBg.height=1400;let d=spaceBg.getContext('2d'),rand=random(73)
 d.fillStyle='#030610';d.fillRect(0,0,2048,1400)
 for(let i=0;i<260;i++){let x=rand()*2048,y=1200-x*.6+(rand()+rand()-1)*450;glow(d,x,y,rand()*280+100,['#423061','#15487d','#214687'][i%3],.035)}
 for(let i=0;i<6300;i++){let x=rand()*2048,y=rand()*1400,a=rand()**4;d.globalAlpha=.18+.78*a;point(d,x,y,.38+1.12*a,['#91baff','#fff5e1','#e0e9ff'][i%3]);if(a>.945)glow(d,x,y,6,'#a0c5ff',.4)}
 }
 g.drawImage(spaceBg,0,0,w,h)
}
let clean=[],keys=null
// Release the drawing context after listeners, animation and GPU resources are cleaned up.
function releaseOnExit(gl){
 const release=gl.getExtension('WEBGL_lose_context')
 if(release)clean.push(()=>queueMicrotask(()=>{if(!gl.isContextLost())release.loseContext()}))
}
function on(target,k,fn,opts){target.addEventListener(k,fn,opts);clean.push(()=>target.removeEventListener(k,fn,opts))}
function animate(fn){
 let id,last=0
 function tick(t){if(!document.hidden)fn(last?Math.min(.065,(t-last)/1000):0,t/1000);last=t;id=requestAnimationFrame(tick)}
 id=requestAnimationFrame(tick);clean.push(()=>cancelAnimationFrame(id))
}
function gesture(el,{start,move,end,tap,zoom}){
 let pts=new Map(),down,len=0
 const pos=e=>{let b=el.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]}
 function pinch(){const [[a,b],[x,y]]=[...pts.values()];return Math.max(1,Math.hypot(a-x,b-y))}
 el.onpointerdown=e=>{if(e.button>0&&!(e.button===2&&el.dataset.right))return;let p=pos(e);pts.set(e.pointerId,p);el.setPointerCapture(e.pointerId);if(pts.size>1){down=null;len=pinch();return}
 down=[...p];if(start)start(...p,e)}
 el.onpointermove=e=>{
  if(!pts.has(e.pointerId))return
  let p=pos(e),old=pts.get(e.pointerId);pts.set(e.pointerId,p)
  if(pts.size>1){let d=pinch();if(zoom)zoom(d/len,...p);len=d;return}
  if(down&&move)move(p[0]-old[0],p[1]-old[1],...p,e)
 }
 el.onpointercancel=el.onpointerup=e=>{let p=pos(e);pts.delete(e.pointerId)
  if(e.type==='pointerup'&&tap&&down&&Math.hypot(down[0]-p[0],down[1]-p[1])<6)tap(...p,e)
  if(end)end(...p);down=null}
 if(zoom)el.onwheel=e=>{e.preventDefault();zoom(Math.exp(clamp(-.0015*e.deltaY,-.5,.5)),...pos(e))}
}
function saveData(filename,s){
 const a=document.createElement('a');a.download=filename;a.href=URL.createObjectURL(new Blob([s],{type:'text/csv;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
for(const k of ['find','full','about'])$(k).innerHTML=icon(k)
click('close',()=>$('pop').close());$('pop').onclick=e=>{if(e.target===$('pop')&&e.clientX<$('pop').getBoundingClientRect().left)$('pop').close()}
click('full',async()=>{try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();else await document.exitFullscreen()}catch{note('此浏览器限制全屏，可在系统浏览器中打开。')}})
const files=typeof EMBED==='undefined'?{}:EMBED
const asset=path=>files[path]||path

function openAstralFrame(frame,path,query='',hash=''){
 if(window.astralPack)frame.srcdoc=window.astralPack.html(path,query,hash)
 else frame.src=path+query+hash
}

