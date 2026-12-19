const photos=[
 ['cliffs','宇宙悬崖','NGC 3324','7,600 光年','NIRCam','船底座星云的恒星育婴室。蓝色空腔下，高耸的尘埃边缘正在被年轻恒星的辐射雕刻。','放大山脊的轮廓，寻找细长的尘埃柱与喷流。最亮星点的尖刺来自望远镜衍射。','orbital'],
 ['crab','蟹状星云','MESSIER 1','6,500 光年','NIRCam + MIRI','1054 年那颗耀眼客星留下的遗迹。星云中心，一颗高速自转的中子星仍在给它供能。','顺着白色丝带向中心看。同步辐射来自高速电子在磁场中的运动，红橙色纤维勾出抛射物。','star'],
 ['deep','韦布首张深场','SMACS 0723','46 亿光年','NIRCam','前景星系团的引力弯曲了更远处的光。那些细长的弧线，记录着时空的几何。','距离指前景星系团的约略光行时间。寻找绕中心拉长的弧像。黑洞实验用孤立球对称天体展示另一种引力透镜。','gravity'],
 ['pillars','创生之柱','MESSIER 16','6,500 光年','NIRCam','鹰状星云里，致密的气体与尘埃延伸数光年。红色光点标出新生恒星的活动。','在支柱边缘寻找波浪形的红色结构，那是年轻恒星喷流与周围物质相互作用的线索。','orbital'],
 ['cart','车轮星系','CARTWHEEL','5 亿光年','NIRCam + MIRI','一次正面穿越改变了星系的结构。两道向外传播的环，点亮了新一轮恒星形成。','外环中的亮结是活跃的恒星形成区。试试在引力沙盒中让两颗大质量天体近距离交会。','sandbox'],
 ['quintet','斯蒂芬五重星系','HCG 92','2.9 亿光年','NIRCam + MIRI','四个遥远星系相互牵引，另一个星系恰好落在同一视线上。','左侧的 NGC 7320 只有约 4000 万光年远。其余四个星系间的潮汐尾揭示了相互作用。','sandbox'],
 ['ring','南环星云','NGC 3132','2,500 光年','NIRCam','一颗走向生命末期的恒星，逐层抛出了气体和尘埃。','放大中心双星附近的细节。行星状星云中的恒星残骸可以是白矮星，与大质量恒星坍缩形成的中子星不同。','star'],
 ['horse','马头星云','BARNARD 33','1,300 光年','NIRCam','近红外光勾勒出马头星云顶端的细丝，远处的星系透过稀薄尘埃显露出来。','这张照片只呈现马头顶部的一小段。明暗交界处是紫外辐射改变气体和尘埃性质的区域。','plane'],
 ['jupiter','木星','JUPITER','5.20 AU','NIRCam','在近红外波段，木星的高空薄雾和极区辉光显露出另一种面貌。','这里的距离是轨道半长轴。比较明暗云带与右下方的大红斑，再到太阳系中考察它的公转。','solar/5'],
 ['uranus','天王星','URANUS','19.2 AU','NIRCam','昏暗的冰巨星被一组极细的光环包围。它的自转轴几乎倒在公转平面里。','这里的距离是轨道半长轴。把照片放大，可以看到明亮极冠和微弱的环系。','solar/7'],
 ['orion','猎户座星云','MESSIER 42','1,350 光年','Hubble','恒星的紫外辐射照亮了周围气体。哈勃的观测留下了一片恒星形成区的局部肖像。','在明亮的电离气体与遮光的尘埃之间寻找细小结构。氢原子中的电子跃迁是理解星云发射谱的起点。','orbital']
]
const landmarks={
 cliffs:[.70,.485,3.2,'尘埃山脊'],crab:[.54,.50,3.2,'星云内区'],deep:[.52,.49,3.4,'寻找引力弧'],
 pillars:[.43,.36,2.65,'柱顶细节'],cart:[.56,.57,3.1,'外环与辐条'],quintet:[.54,.42,2.7,'星系交会'],
 ring:[.51,.52,3.8,'中心双星'],horse:[.43,.68,3.2,'尘埃轮廓'],jupiter:[.71,.635,3.5,'大红斑'],uranus:[.47,.53,2,'极冠与环'],orion:[.36,.61,2.55,'电离气体']
}
let galleryIndex=0
function photoIndex(key){return Math.max(0,photos.findIndex(p=>p[0]===key))}
function gallery(key){
 let current=key?photoIndex(key):galleryIndex,auto=false
 const count=photos.length
 page.innerHTML=`<section class="hero"><div class="heroBg" id="bg"></div><div class="veil"></div><div id="caption"></div>
 <div class="film"><div class="row"><span>观测影像 <small>／ NASA</small></span><div class="controls"><div id="num" class="counter"></div>${ib('prev','上一幅','prev')}${ib('slide','自动巡览','play')}${ib('next','下一幅','next')}</div></div>
 <div class="strip" id="strip">${photos.map(([k,t],i)=>`<button class="tile" data-i="${i}"><img src="${asset('media/'+k+'-sm.jpg')}" alt=""><span>${t}</span></button>`).join('')}</div></div></section>`
 function selectPhoto(i){
  galleryIndex=current=(i+count)%count
  const [k,name,code,d,cam,txt,_,dest]=photos[current],tel=k==='orion'?'HUBBLE':'JAMES WEBB'
  if(auto||key||current!==0)scoreFor('view',k)
  $('bg').style.backgroundImage=`url("${asset('media/'+k+'.jpg')}"),url("${asset('media/'+k+'-sm.jpg')}")`
  $('caption').innerHTML=`<article class="feature"><div class="eyebrow">${tel}　 /　${code}</div><h1>${name}</h1><p>${txt}</p>
  <div class="intro"><a class="btn primary" href="#view/${k}">放大观测 ${icon('target')}</a><a class="btn glass" href="#${dest}">进入${dest==='plane'?'二维双缝':routes[dest.split('/')[0]]} ${icon('next')}</a></div></article>
  <aside class="quick"><div>${dest.includes('/')?'轨道半长轴':'距离地球约'}</div><b>${d}</b><hr><div>${cam}</div><small>${credit[k].size} PX</small></aside>`
  $('num').innerHTML=`<b>${String(current+1).padStart(2,'0')}</b> / ${count}`
  let group=all('.tile');group.forEach((b,j)=>b.setAttribute('aria-pressed',j===current))
  let strip=$('strip'),a=group[current];strip.scrollTo({left:a.offsetLeft-strip.offsetLeft-(strip.clientWidth-a.offsetWidth)/2,behavior:'smooth'})
 }
 all('.tile').forEach((b,i)=>b.onclick=()=>selectPhoto(i))
 click('prev',()=>selectPhoto(current-1));click('next',()=>selectPhoto(current+1))
 click('slide',()=>{auto=!auto;$('slide').innerHTML=icon(auto?'pause':'play');$('slide').setAttribute('aria-pressed',auto)})
 let timer=setInterval(()=>{if(auto&&!document.hidden&&!$('pop').open)selectPhoto(current+1)},8500);clean.push(()=>clearInterval(timer))
 keys=k=>{if(k==='ArrowLeft')$('prev').click();if(k==='ArrowRight')$('next').click();if(k===' ')$('slide').click()}
 selectPhoto(current)
}
function view(key){
 let i=galleryIndex=photoIndex(key),[k,t,c,d,cam,a,desc,dest]=photos[i],m=credit[k]
 page.innerHTML=`<section class="view"><img id="photo" src="${asset('media/'+k+'.jpg')}" draggable="false" alt="${t}"><div class="floating">${btn('back','图廊','glass','prev')}<div class="controls">${ib('previous','上一幅','prev')}${ib('following','下一幅','next')}${btn('info','说明','glass')}</div></div>
 <article id="story" class="story glass"><div class="eyebrow">${c}　·　${cam}</div><h2>${t}</h2><p>${a}${desc}</p><div class="credit">${m.size} PX　·　${k==='orion'?'哈勃观测':'韦布红外合成'}<br>${m.credit}</div>
 <div class="pair"><a class="btn primary" href="#${dest}">${dest==='plane'?'二维双缝':routes[dest.split('/')[0]]} ${icon('next')}</a><a class="btn" href="${m.page}" target="_blank" rel="noopener">NASA 来源 ${icon('share')}</a></div></article>
 <div class="controls viewTools">${btn('land',landmarks[k][3],'glass','target')}${ib('out','缩小','minus')}<span id="zoom">100%</span>${ib('in','放大','plus')}${ib('zero','复位','reset')}</div></section>`
 const im=$('photo')
 let fTimer
 function smooth(){im.style.transition='transform .65s cubic-bezier(.18,.76,.2,1)';clearTimeout(fTimer);fTimer=setTimeout(()=>im.style.transition='',700)}
 function showStory(v){$('story').hidden=!v;$('info').setAttribute('aria-pressed',v)}
 showStory(im.clientWidth>870)
 click('land',()=>{
  let [u,v,f]=landmarks[k],w=im.clientWidth,h=im.clientHeight
  if(!im.naturalWidth)return
  let r=Math.min(w/im.naturalWidth,h/im.naturalHeight)
  z=f;x=(.5-u)*im.naturalWidth*r*f;y=(.5-v)*im.naturalHeight*r*f
  showStory(false);smooth();draw()
 })
 let z=1,x=0,y=0
 function draw(){
  x=clamp(x,-im.clientWidth*z*.49,im.clientWidth*z*.49);y=clamp(y,-im.clientHeight*z*.49,im.clientHeight*z*.49)
  im.style.transform=`translate(${x}px,${y}px) scale(${z})`;put('zoom',Math.round(z*100)+'%')
 }
 function zoom(f,u=im.clientWidth/2,v=im.clientHeight/2){
  let old=z;z=clamp(z*f,1,16);x+=(u-im.clientWidth/2-x)*(1-z/old);y+=(v-im.clientHeight/2-y)*(1-z/old);if(z===1)x=y=0;else showStory(false);draw()
 }
 click('info',()=>showStory($('story').hidden))
 click('back',()=>location.hash='archive')
 click('previous',()=>location.hash='view/'+photos[(i+photos.length-1)%photos.length][0])
 click('following',()=>location.hash='view/'+photos[(i+1)%photos.length][0])
 click('in',()=>{smooth();zoom(1.45)});click('out',()=>{smooth();zoom(1/1.45)});click('zero',()=>{smooth();zoom(.01)})
 let holder=im.parentElement
 gesture(holder,{move:(a,b)=>{if(z>1){x+=a;y+=b;draw()}},zoom})
 holder.onpointerdown=(f=>e=>{if(e.target===im||e.target===holder){im.style.transition='';f(e)}})(holder.onpointerdown)
 on(window,'resize',draw)
 holder.ondblclick=e=>{if(e.target===im)zoom(z>1?.01:2.5)}
 keys=k=>{if(k==='ArrowLeft')$('previous').click();if(k==='ArrowRight')$('following').click();if(k==='Escape')$('back').click();if(k==='+'||k==='=')zoom(1.3);if(k==='-')zoom(.77)}
}
