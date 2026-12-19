'use strict'
// The menu is shared by the atlas camera and the physical projection. In
// particular, 1:1 is a property of the chart, never another destination.
const AtlasBar10=(()=>{
 const ids=['sun','mercury','venus','earth','mars','jupiter','saturn','uranus','neptune','pluto','moon']
 const bodies={
  zh:'太阳 水星 金星 地球 火星 木星 土星 天王星 海王星 冥王星 月球',
  en:'Sun Mercury Venus Earth Mars Jupiter Saturn Uranus Neptune Pluto Moon',
  ja:'太陽 水星 金星 地球 火星 木星 土星 天王星 海王星 冥王星 月',
  de:'Sonne Merkur Venus Erde Mars Jupiter Saturn Uranus Neptun Pluto Mond',
  ru:'Солнце Меркурий Венера Земля Марс Юпитер Сатурн Уран Нептун Плутон Луна'
 }
 const labels={
  zh:['图谱全景','示意比例','等比观察','图谱比例','天体档案'],
  en:['Overview','Schematic','True scale','Atlas scale','Body archive'],
  ja:['全体図','模式図','等縮尺','星図の縮尺','天体資料'],
  de:['Übersicht','Schematisch','Maßstabsgetreu','Maßstab','Archiv'],
  ru:['Обзор','Схема','В масштабе','Масштаб карты','Архив']
 }
 function install(trigger,state,choose){
  const menu=document.createElement('div')
  menu.id='ratio10';menu.hidden=true;menu.translate=false
  menu.setAttribute('role','menu')
  trigger.setAttribute('aria-controls',menu.id)
  trigger.setAttribute('aria-haspopup','menu')
  trigger.setAttribute('aria-expanded','false')
  document.body.append(menu)
  const events=new AbortController()
  const listen=(o,k,f,c=false)=>o.addEventListener(k,f,{capture:c,signal:events.signal})
  function hint(){
   const text=labels[state().lang]||labels.en
   trigger.title=text[0]+' / '+text[2]
  }
  hint()
  function close(focus=false){
   menu.hidden=true;trigger.setAttribute('aria-expanded','false')
   if(focus)trigger.focus({preventScroll:true})
  }
  function layout(){
   if(menu.hidden)return
   const r=trigger.getBoundingClientRect()
   if(!r.width){close();return}
   menu.style.left=Math.max(8,Math.min(r.left-5,innerWidth-menu.offsetWidth-8))+'px'
   menu.style.top=Math.max(4,Math.min(r.bottom+11,innerHeight-menu.offsetHeight-6))+'px'
  }
  function open(last=false){
   const {body,lang,actual,archive}=state()
   const text=labels[lang]||labels.en
   const i=ids.includes(body)?ids.indexOf(body):3
   const name=(bodies[lang]||bodies.en).split(' ')[i]
   menu.setAttribute('aria-label',text[3])
   menu.replaceChildren()
   const rows=[['map',text[0],text[1]],['true',text[2],name+' · 1:1']]
   if(archive)rows.push(['archive',text[4],name])
   for(const [key,title,detail] of rows){
    const b=document.createElement('button'),info=document.createElement('small')
    b.type='button';b.dataset.ratio=key
    b.setAttribute('role',key==='archive'?'menuitem':'menuitemradio')
    if(key!=='archive')b.setAttribute('aria-checked',String(actual===(key==='true')))
    b.textContent=title;info.textContent=detail;b.append(info)
    b.onclick=()=>{close(true);choose(key,ids[i])}
    menu.append(b)
   }
   trigger.setAttribute('aria-expanded','true')
   menu.hidden=false;layout()
   ;(last?menu.lastElementChild:menu.firstElementChild).focus({preventScroll:true})
  }
  listen(trigger,'click',e=>{
   if(e.defaultPrevented||trigger.dataset.command==='map')return
   e.preventDefault();e.stopPropagation()
   if(menu.hidden)open();else close(true)
  },true)
  listen(trigger,'keydown',e=>{
   if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();e.stopPropagation();open(e.key==='ArrowUp')}
  })
  listen(document,'keydown',e=>{
   if(menu.hidden)return
   const nodes=Array.from(menu.children),i=nodes.indexOf(document.activeElement)
   e.stopPropagation()
   if(e.key==='Tab'){close(true);return}
   if(e.key==='Escape'){e.preventDefault();close(true);return}
   if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return
   e.preventDefault()
   nodes[e.key==='Home'?0:e.key==='End'?nodes.length-1:(i+(e.key==='ArrowUp'?-1:1)+nodes.length)%nodes.length].focus()
  },true)
  listen(document,'pointerdown',e=>{
   if(!menu.hidden&&!trigger.contains(e.target)&&!menu.contains(e.target))close()
  },true)
  listen(window,'blur',()=>close())
  listen(window,'languagechange',()=>{close();hint()})
  listen(window,'resize',layout)
  listen(trigger.closest('.vBar'),'scroll',layout)
  return {close,hint,destroy(){events.abort();menu.remove()}}
 }
 return {install,accepts:id=>ids.includes(id)}
})()
