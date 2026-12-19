'use strict'
const languages=['zh','en','ja','ru','de']
function readSetting(k,fallback){try{return localStorage.getItem('astral:'+k)??fallback}catch{return fallback}}
function remember(k,v){try{localStorage.setItem('astral:'+k,v)}catch{}}
let lang=readSetting('locale','zh')
if(!languages.includes(lang))lang='zh'
const lexicon=new Map(words.map(row=>[row[0],row])),knownText=new WeakMap()
const hasCJK=/[\u3400-\u9fff]/
const matchesLexicon=new RegExp([...lexicon.keys()].filter(Boolean).sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g')
const translated=new Map()
// Separators that split a label into independently translatable parts. Anything left between them is one segment.
const splitAt=/(\s*[\u00b7\u30fb/\uff0f\u2197\u2192\u2190\uff5c|]\s*|\u3000+)/
function translateSegment(seg,n){
 if(!hasCJK.test(seg))return seg
 let mid=seg.trim(),term=lexicon.get(mid)
 if(term)return seg.replace(mid,()=>term[n])
 let out=seg.replace(matchesLexicon,m=>lexicon.get(m)[n])
 // A partial hit leaves Chinese beside the translation ("Static black hole \u00b7 \u504f\u6298\u4e0e\u5f15\u529b\u949f"). Prefer the original Chinese to a mix.
 if(out!==seg&&hasCJK.test(out)&&(lang==='en'||lang==='ru'||lang==='de'))return seg
 return out
}
function T(s){
 if(lang==='zh'||typeof s!=='string'||!hasCJK.test(s))return s
 // Dynamic telemetry strings must not accumulate for the lifetime of a tab.
 if(translated.size>=3600)translated.clear()
 let key=lang+'\u0000'+s,cached=translated.get(key)
 if(cached!==undefined)return cached
 let n=languages.indexOf(lang)
 // Try whole-string lookup first
 let mid=s.trim(),term=lexicon.get(mid)
 if(term){
  let out=s.replace(mid,()=>term[n])
  translated.set(key,out)
  return out
 }
 // Otherwise split and translate segments
 let out=s.split(splitAt).map(part=>splitAt.test(part)?part:translateSegment(part,n)).join('')
 translated.set(key,out)
 return out
}
function updateText(n,key,v){
 let saved=knownText.get(n)||{},pair=saved[key],raw=pair?.out===v?pair.raw:v
 if(!raw||!hasCJK.test(raw)){if(pair)delete saved[key];return}
 let out=T(raw)
 saved[key]={raw,out};knownText.set(n,saved)
 if(out!==v){if(key==='text')n.nodeValue=out;else n.setAttribute(key,out)}
}
const languageAttrs=['title','aria-label','alt','placeholder']
function translateNode(n){
 if(n.nodeType===3){if(!n.parentElement?.closest('script,style,[translate=no]'))updateText(n,'text',n.nodeValue);return}
 if(n.nodeType!==1||n.matches('script,style,[translate=no]'))return
 for(let attr of languageAttrs)if(n.hasAttribute(attr))updateText(n,attr,n.getAttribute(attr))
 for(let ch=n.firstChild;ch;ch=ch.nextSibling)translateNode(ch)
}
function tellFrame(){page.querySelector('iframe')?.contentWindow?.postMessage({astral:'locale',lang},'*')}
function applyLanguage(v){
 lang=languages.includes(v)?v:'zh';remember('locale',lang);$('language').value=lang
 document.documentElement.lang=lang==='zh'?'zh-CN':lang
 translateNode(document.body)
 document.title=T(Object.entries(routes).find(([p])=>document.querySelector('nav a.active')?.hash==='#'+p)?.[1]||'星穹')+' · Astral Lab X'
 tellFrame()
 dispatchEvent(new Event('languagechange'));dispatchEvent(new Event('resize'))
 document.querySelector('nav a.active')?.scrollIntoView({inline:'nearest',block:'nearest'})
}
$('language').onchange=e=>applyLanguage(e.target.value)
new MutationObserver(changes=>{
 for(const c of changes){
  if(c.type==='childList'){for(const n of c.addedNodes)if(n.isConnected)translateNode(n)}
  else if(c.type==='characterData')translateNode(c.target)
  else if(c.target.hasAttribute(c.attributeName))updateText(c.target,c.attributeName,c.target.getAttribute(c.attributeName))
 }
}).observe(document.body,{childList:true,subtree:true,characterData:true,attributeFilter:languageAttrs,attributes:true})
window.addEventListener('message',e=>{
 if(e.source!==page.querySelector('iframe')?.contentWindow||!e.data)return
 if(e.data.astral==='ready')tellFrame()
 if(e.data.astral==='toggle')toggleSong()
 if(e.data.astral==='gesture')resumeScore()
})
function syncNumeric(n){
 const r=$(n.id.slice(4))
 if(n.dataset.world)return
 if(!r)return
 if(n.value!==''&&Number.isFinite(n.valueAsNumber)){r.value=n.value;r.dispatchEvent(new Event('input',{bubbles:true}))}
 n.value=r.value
}
document.addEventListener('change',e=>{if(e.target.matches('.num'))syncNumeric(e.target)})
document.addEventListener('focusin',e=>{if(e.target.matches('.num'))e.target.select()})
document.addEventListener('keydown',e=>{
 if(!e.target.matches('.num'))return
 if(e.key==='Escape'){e.target.value=$(e.target.id.slice(4)).value;e.target.blur()}
 if(e.key==='Enter'){e.preventDefault();e.target.blur()}
})
