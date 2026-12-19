function orbital(id){
 page.innerHTML='<iframe allow="fullscreen" title="氢原子电子云实验室" ></iframe>'
 const e=page.querySelector('iframe')
 openAstralFrame(e,'orbital.html','?lang='+lang,(id&&/^v=2&[a-zA-Z0-9_.=&-]+$/.test(id)?'#'+id:'')) 
}
$('nav').innerHTML=Object.entries({solar:'星海航线',scope:routes.scope,archive:routes.archive,chronicle:routes.chronicle}).map(([k,t])=>`<a href="#${k}">${icon(k)}<span>${t}</span></a>`).join('')
function route(){
 clearTimeout(timer);$('note').hidden=true
 for(let f of clean)f();clean=[];keys=null
 let [r,id]=location.hash.slice(1).split('/')
 // Older shared links used the bare experiment names.
 if(r==='rv'||r==='hr'){
   const hash='#scope/'+location.hash.slice(1)
   try{history.replaceState(history.state,'',hash)}catch{location.replace(hash);return}
   id=r;r='scope'
 }
 if(r==='orbitlab'&&id==='scale'){r='atlas';id='orbits'}
 if(r==='gr'&&!['earth','clock','light','star'].includes(id))id='earth'
 if(r==='scope'&&id&&id.includes('=')&&!(+new URLSearchParams(id).get('m')>=1)){
   Scene10.legacy(new URLSearchParams(id))
   r='atlas';id='orbits'
 }
 page.scrollTop=0;page.scrollLeft=0;page.dataset.route=r;page.dataset.experiment=id||''
 if(!Object.prototype.hasOwnProperty.call(routes,r)&&!['view','plane','sources','home','orbitlab','earthlab'].includes(r))r='home'
 let tab=['orbitlab','earthlab'].includes(r)?'solar':r==='sources'?'gallery':r==='view'?'gallery':r==='plane'?'quantum':r
 if([...labKeys,'plane'].includes(r))tab='scope'
 if(Scene10.mount(r,id))tab='solar';else if(r==='gr')tab='scope'
 document.body.classList.toggle('home',r==='gallery'||r==='home')
 if(tab==='gallery')tab='archive';page.className=r
 const mark=document.querySelector('header .logo')
 if(r==='home')mark.setAttribute('aria-current','page');else mark.removeAttribute('aria-current')
 for(let a of all('#nav a')){
  const active=a.hash==='#'+tab
  a.classList.toggle('active',active)
  if(active){a.setAttribute('aria-current','page');a.scrollIntoView({inline:'nearest',block:'nearest'})}
  else a.removeAttribute('aria-current')
 }
 document.title=T(routes[tab]||'星穹')+' · Astral Lab X';scoreFor(r,id)
 $('pop').close();$('player').hidden=true
 if(r==='gr'){page.className='learning9 course10';return relativity10(id)}
 if(r==="scope"&&!id)return labIndex9()
 if(r==="scope"&&/^(bosons|fall|c[0-7]|d[0-6]|rv|hr)$/.test(id))page.className="learning9"
 if(r==="scope"&&id==="exo"){page.className="learning9";return exoplanet9()}
 if(r==="scope"&&id==="rv"){page.className="learning9";return rv9()}
 if(r==="scope"&&id==="hr"){page.className="learning9";return hrDiagram()}
 if(r==="scope"&&id==="bosons")return bosons9()
 if(r==="scope"&&/^c[0-7]$/.test(id))return lesson9(+id[1])
 if(r==="scope"&&/^d[0-6]$/.test(id))return exp9(id[1])

 if(r==="scope"&&id==="fall")return fall9()
 if(r==="gravity"&&id==="kn"){hole9();return}
 ;({home:welcome,chronicle,scope,atlas:k=>["local","nebula"].includes(k)?deep9(k):fly9(k),cosmic,archive,gallery,view,sources,solar:solarStation,orbitlab:solar,earthlab:earthStation,gravity,orbital,quantum,spin,plane,star:neutron,sandbox})[r](id)
 if(r==='orbitlab'||r==='cosmic'){
 const a=document.createElement('a');a.className='flightReturn btn';a.href=r==='cosmic'?'#atlas/cosmos':'#solar';a.textContent='‹ '+T('星海航线');page.append(a)
 }
}
window.addEventListener('hashchange',route)
click('find',()=>{
 const list=[['atlas/true/earth/night','地球夜景','夜面 · 城市灯光'],['solar/atlas','太阳系图谱','时间轴'],['solar/atlas/2026/orbit','展开轨道','太阳系图谱'],...comets.map((c,i)=>['atlas/comets/'+cometIds10[i],CometLayer10.name[i],c[0]]),['atlas/true','等比观察','太阳系'],...catalog9.flatMap(([name,t,f,rows])=>rows.map(([u,title])=>[u,title,name])),["atlas/micro","微观世界","宇宙尺度"],...Scale10.stops.slice(0,-1).map(([m,n])=>["scope/m=0&s="+Math.log10(m),n,"宇宙尺度"]),...Plot9.stops.map(a=>["atlas/"+a[0],a[1],a[3]]),...demos9.map((a,i)=>["scope/d"+i,a[0],"物理观测台"]),["gravity/kn","克尔–纽曼黑洞","广义相对论"],...events7.map((a,i)=>["chronicle/"+i,a[2]+" · "+a[3],a[0]]),...Object.entries(chapters).map(([k,v])=>["atlas/"+k,v[0],"宇宙漫游"]),['plane','双缝干涉 · 二维波包','量子势场'],...Object.entries(routes).map(([k,t])=>[k,t,'实验与图廊']),...photos.map(([k,t,c])=>['view/'+k,t,c]),...planets.map(([t,en],i)=>['solar/'+i,t,en]),...Object.entries(potentials).map(([k,t])=>['quantum/'+k,t,'量子势场']),...missions.map(([y,t],i)=>['solar/mission'+i,t,String(y)])]
 modal('探索星穹','<input type="search" id="search" placeholder="搜索天体、实验、势场、任务…" aria-label="搜索内容"><div class="hits"></div>')
  const field=$('search')
 loadScript('exodata9.js').then(()=>{
   if(!field.isConnected)return
   for(const row of exoData9)list.push(['scope/exo/'+encodeURIComponent(row[0]),esc(row[0]),'NASA · '+Number((row[4]*Plot9.pc).toPrecision(4))+' ly'])
   update()
 }).catch(()=>{})
 loadScript('plates.js').then(()=>{
 if(!field.isConnected)return
 for(const a of plates)list.push(['archive/'+a[1],esc(a[2]),esc(a[1])])
 update()
 }).catch(()=>{})
 function update(){
  const v=field.value.toLowerCase().trim()
  document.querySelector('.hits').innerHTML=list.filter(a=>!v||a.join(' ').toLowerCase().includes(v)||(lang!=='zh'&&T(a.join(' ')).toLowerCase().includes(v))).slice(0,180).filter((a,i,m)=>m.findIndex(b=>b[0]===a[0])===i).slice(0,80).map(([p,t,n])=>`<a href="#${p}">${t}<span>${n}　↗</span></a>`).join('')||'<p>换一个名称试试。</p>'
  for(let a of all('.hits a'))a.onclick=()=>$('pop').close()
 }
 $('search').oninput=update;update();$('search').focus()
 $('search').onkeydown=e=>{if(e.key==='Enter'){let a=document.querySelector('.hits a');if(a)a.click()}}
})
click('about',()=>modal('星穹 · Astral Lab',`<p>从望远镜拍下的星云，走进描述它的物理方程。选择图廊里的照片放大观测，或从顶部直接进入任一实验。</p>
<h3>推荐探索路线</h3><p><a href="#atlas/micro">微观尺度</a> → <a href="#orbital">氢原子电子云</a><br><a href="#gr/earth">地面双钟</a> → <a href="#gr/clock">黑洞时钟</a> → <a href="#gr/light">光线偏折</a> → <a href="#gr/star">中子星表面钟</a><br><a href="#view/crab">蟹状星云</a> → <a href="#star">脉冲星与恒星结构</a><br><a href="#view/deep">引力弧</a> → <a href="#gravity">追踪黑洞旁的光线</a><br><a href="#quantum/barrier">量子隧穿</a> → <a href="#orbital">氢原子的定态</a></p>
<h3>操作</h3><p>M 控制音乐，F 切换全屏，/ 搜索。图廊中使用方向键换图，空格播放巡览。点击实验导航左侧的学科名称可以切换实验。轨道和沙盒支持滚轮缩放，在手机上，可点实验名两侧的箭头切换，也可以点左侧的四格图标打开实验目录。全站共用语言与音乐设置。</p>
<h3>图像、数据与声音</h3><p>图廊采用 NASA Science 发布的韦布红外合成图和哈勃观测图，部分图像经等比例缩小、JPEG 编码。首页照片为铺满屏幕而裁切，点击放大可看完整构图。每张照片的说明区保留原页链接与署名。红外波段的配色用于表示波长。NASA 及其合作方未参与本项目。</p>
<p>轨道和天体资料参考 <a target="_blank" rel="noopener" href="https://ssd.jpl.nasa.gov/planets/approx_pos.html">JPL 轨道近似计算</a>、<a href="https://science.nasa.gov/solar-system/" target="_blank" rel="noopener">NASA Solar System</a>。<a href="https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg" target="_blank" rel="noopener">地球表面贴图</a>用于兼容轨道视图。图谱、尺度与等比视图使用本地的太阳系纹理和示意云层，详见来源页。</p>
<p>原创配乐《余晖》《上帝》《自由》《命运》由合成器生成。音乐按钮旁的下拉菜单可选本地音频。选择的文件仅在当前设备播放。</p><p><a href="#sources">查看全部照片署名与科学参考资料 ↗</a></p>`))
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||$('pop').open||e.target.matches('input,select,textarea'))return
 if(e.target.matches('button,a')&&[' ','Enter'].includes(e.key))return
 const k=e.key
 if(k==='/'&&!e.repeat){e.preventDefault();$('find').click()}
 else if(k.toLowerCase()==='m'&&!e.repeat)toggleSong()
 else if(k.toLowerCase()==='f'&&!e.repeat)$('full').click()
 else if(keys)keys(k)
})
route();applyLanguage(lang)
function sources(){
 page.innerHTML=`<article class="sources"><div class="eyebrow">ASTRAL LAB　 /　 SOURCES</div><h1>观测档案与计算说明</h1><p>点击照片查看完整构图，点击来源可在联网时查阅发布页。发布机构保留相应署名。本站未获 NASA 或相关机构背书。</p>
 <section class="catalog">${photos.map(([k,name,c,d,cam])=>`<article>
 <a href="#view/${k}"><img loading="lazy" src="${asset('media/'+k+'-sm.jpg')}" alt="${name}"></a><div><h3>${name}　<small>${cam}</small></h3>
 <div class="credit">${credit[k].size} PX　·　${credit[k].credit}</div><a class="link" rel="noopener" target="_blank" href="${credit[k].page}">NASA Science ↗</a></div></article>`).join('')}</section>
 <h2>数据与许可</h2>
 <p>任务编年覆盖 1957 至 2026 年。天体和轨道经过缩放，按年模式用于观察相对位置。卫星目录采用 2026 年 9 月 24 日的快照，不能用作实时定位。日语、俄语和德语包含机器辅助译文，引用请核对原文。</p>
 <p><a class="link" href="licenses/nasa-archive.txt" target="_blank">NASA · 71</a>　<a class="link" href="licenses/nasa-planets.txt" target="_blank">NASA · 10</a>　<a class="link" href="licenses/gfs.txt" target="_blank">NOAA GFS · 2026-10-03</a>　<a class="link" href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noopener">Solar System Scope</a>　<a class="link" href="https://celestrak.org/" target="_blank" rel="noopener">CelesTrak</a>　<a class="link" href="licenses/libraries.txt" target="_blank">JS</a>　<a class="link" href="licenses/fiber.txt" target="_blank">R3F</a>　<a class="link" href="licenses/plex.txt" target="_blank">IBM Plex</a>　<a class="link" href="licenses/inter.txt" target="_blank">Inter</a></p>
 <p><a class="link" href="#archive">深空影像库</a> · <a class="link" href="https://esahubble.org/copyright/" target="_blank" rel="noopener">ESA/Hubble</a> · <a class="link" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a> · WebP</p>
 <p>星图数据经过筛选和重新编码。<a class="link" href="https://github.com/astronexus/HYG-Database" target="_blank" rel="noopener">HYG v4.0 · David Nash / Astronomy Nexus</a> · <a href="licenses/hyg.txt" class="link" target="_blank">CC BY-SA 4.0</a> · <a href="hyg.js" download class="link">hyg.js ↓</a> · <a href="spectra10.js" download class="link">HYG B−V / 光谱型 ↓</a><br>
 <a href="https://github.com/ofrohn/d3-celestial" class="link" target="_blank" rel="noopener">d3-celestial · Olaf Frohn</a> · <a href="licenses/sky.txt" target="_blank" class="link">BSD</a></p>
 <p>太阳系与海洋图谱改编自 <a target="_blank" class="link" href="https://github.com/sanyanla/planet/tree/de4588d4644b00824d241a974d97f3ccad3e5d74" rel="noopener">Solar System Atlas</a> · <a class="link" href="licenses/atlas.txt" target="_blank">MIT</a> · <a class="link" href="licenses/credits.txt" target="_blank">Credits</a></p>
 <p><a class="link" href="https://github.com/mattiaverga/OpenNGC" target="_blank" rel="noopener">OpenNGC · Mattia Verga 等</a> · <a href="licenses/openngc.txt">CC BY-SA 4.0 与修改说明</a></p><p>Gaia DR3 · ESA / DPAC，类星体候选体与估算红移。<a class="link" href="licenses/gaia9.txt" target="_blank">查询表达式与署名</a> · <a href="https://doi.org/10.1051/0004-6361/202243940" target="_blank" rel="noopener">Gaia Collaboration 2023</a></p><h2>模型与假设</h2>
 <p><a class="link" href="#atlas/micro">微观世界</a>与天文漫游使用同一条尺度轴。微观段连续改变参考半径，不同层更换参照物，图形采用压缩比例。只有标有 1:1 的近行星视图将天体半径与距离按同一比例绘制。氢原子云按 1s 态概率密度取样。</p>
 <p><a class="link" href="#gr/earth">广义相对论四讲</a>改编自本项目的《星穹 · 广义相对论》。近地双钟使用弱场近似，黑洞实验使用史瓦西解。钟面、光路回放和时间压缩便于比较，数值结果见参数区。各实验列出计算假设和温伯格《引力论和宇宙论》的相关章节。</p>
 <p><a class="link" href="#scope/c0">基础物理实验</a>涵盖非线性振动、开普勒轨道、电磁感应、分子碰撞、卡诺循环及相对论。参数区可展开公式与适用条件。可参考 <a class="link" href="https://openstax.org/details/books/university-physics-volume-1" rel="noopener" target="_blank">OpenStax University Physics</a> 各卷。</p>
 <p><a class="link" href="#scope/hr">赫罗图与恒星光谱</a>使用 HYG v4.0 的距离、V 星等、B−V 及光谱型。以有效距离换算绝对星等，不作星际消光修正。温度使用 <a class="link" href="https://doi.org/10.1209/0295-5075/97/34008" target="_blank" rel="noopener">Ballesteros (2012)</a> 的经验关系。光度为 V 波段相对值，分区与黑体光谱仅供教学。</p>
 <p><a class="link" href="#scope/rv">视向速度曲线</a>与<a class="link" href="#scope/exo">系外行星与凌星</a>使用同一份 <a class="link" href="licenses/exoplanets.txt" target="_blank">NASA Exoplanet Archive</a> 参数快照。轨道相位与近星点幅角为示意值，导出的曲线由模型计算。</p>
 <p>量子势场采用无量纲非相对论薛定谔方程，初态为高斯波包，一维波包采用解析解或动态扩域，有限盒定态采用硬壁近似。二维波包的截线显示瞬时密度。氢原子使用固定质子近似，参考 <a class="link" href="https://openstax.org/books/university-physics-volume-3/pages/8-1-the-hydrogen-atom" target="_blank" rel="noopener">OpenStax 大学物理</a>。</p>
 <p><a href="#solar/atlas">图谱</a>的时间轴和<a href="#atlas/orbits">尺度轴</a>共用太阳系，轨道和天体大小经过压缩。点「轨道」可以改变相机角度。在「图谱」菜单选择<a href="#atlas/true">等比观察</a>，可用同一比例尺比较天体的大小与距离。等比和内太阳系测量用 JPL DE421 星历插值得到 1957 至 2050 年的位置，轨道线取瞬时密切椭圆。地形经度、云层及自转为示意。<a href="#atlas/true/earth/night">地球夜灯</a>参考本地夜景图，灯光分布固定，亮度随日照而变，不还原历史年份的城市。</p>
 <p><a href="#atlas/comets">五颗彗星</a>采用图谱提供的固定根数和周期，历元为 J2000。近日点为二体模型估计，彗尾只示意反太阳方向。1900 至 2150 年间超出星历范围的行星位置改用<a href="https://ssd.jpl.nasa.gov/planets/approx_pos.html" target="_blank" rel="noopener">近似开普勒根数</a>与平均周期。任务编年只覆盖 1957 至 2026 年。沙盒使用带软化的牛顿引力和速度 Verlet 法。</p>
 <p>黑洞采用 Schwarzschild 静态真空度规与零测地线。薄盘是不透明度、频移与纹理的近似可视化。中子星采用 TOV 方程及 Γ = 2 多方模型。参考 <a class="link" href="https://doi.org/10.1103/PhysRev.55.374" rel="noopener" target="_blank">Oppenheimer &amp; Volkoff (1939)</a>。这里的结果不能用来推断特定核物质参数。</p>
 <p>网站原创器乐《余晖》时长 112 秒。图廊署名请随图片一起保留。涉及转载或商业使用请核对 <a class="link" href="https://www.nasa.gov/nasa-brand-center/images-and-media/" target="_blank" rel="noopener">NASA 影像与媒体说明</a>及每张图片的第三方权利。</p>
 <a class="btn" href="#gallery">回到深空图廊</a></article>`
}



