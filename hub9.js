'use strict'
const catalog9=[
 ['多粒子系统','如何用外场改变占据概率？','H |ψ⟩ = iℏ ∂ₜ |ψ⟩',[
  ['scope/bosons','双阱中的玻色子'],['scope/d0','拉比振荡'],['scope/d1','热浴跃迁'],['scope/d2','伊辛自旋晶格']],'多体态空间随粒子数指数增长。交互模型采用有限格点和截断基组，适合观察占据数、隧穿与驱动响应，不代表无限体系的相变。'],
 ['理论力学','从守恒量预言轨道与振动。','d/dt (∂L/∂q̇) = ∂L/∂q',[
  ['scope/c0','单摆与相空间'],['scope/d3','耦合摆'],['scope/c1','开普勒第二定律'],['sandbox','引力沙盒']],'用拉格朗日方程从广义坐标导出运动方程。数值轨道受积分步长与初值影响，牛顿引力模型不包含辐射反作用或广义相对论修正。'],
 ['电动力学','追踪电磁场与带电粒子。','∇ × E = −∂B/∂t',[
  ['scope/d4','回旋运动'],['scope/c2','法拉第感应'],['scope/c3','电磁波偏振']],'场模型遵守麦克斯韦方程的经典形式。粒子运动按洛伦兹力计算。可视化的场线只是采样表达，不能视为真实存在的细线。'],
 ['统计热力学','微观运动怎样决定宏观量？','S = kᵦ ln Ω',[
  ['scope/d5','麦克斯韦速率分布'],['scope/c4','卡诺循环'],['scope/c5','量子统计分布']],'热力学模块区分微观态、宏观状态和热库。理想气体与平衡分布使用相应近似，有限粒子动画的涨落不会自动等于热力学极限。'],
 ['狭义相对论','比较不同世界线上的钟。','dτ = dt √(1 − β²)',[
  ['scope/d6','光钟与时间膨胀'],['scope/c6','双生子与世界线'],['scope/c7','多普勒效应']],'洛伦兹变换保持闵可夫斯基时空间隔。时间膨胀与多普勒效应分别展示，观者、光源和符号约定会影响频移的正负。'],
 ['广义相对论','让时空曲率改变光的轨迹。','Gμν = 8πG Tμν / c⁴',[
  ['gr/earth','地面双钟'],['gr/clock','黑洞时钟'],['scope/m=2','引力钟与红移'],['gr/light','光线偏折'],['gravity','光线与引力透镜'],['gr/star','中子星表面钟'],['scope/fall','径向自由落体'],['scope/m=1','测地线与进动'],['scope/m=3','克尔几何'],['gravity/kn','旋转黑洞与偏振'],['scope/m=4','双黑洞并合']],'真空黑洞视图使用解析度规和测地线。并合波形与吸积盘渲染属于分层模型，近似和参数区间需以各实验页的公式说明为准。'],
 ['量子力学','改变边界条件，观察波函数。','Ĥψ = Eψ',[
  ['quantum','量子势场'],['spin','自旋实验室'],['orbital','氢原子电子云'],['plane','二维波包'],['scope/m=5','相位与隧穿'],['scope/m=6','双缝与退相干'],['scope/m=7','不确定性原理'],['scope/m=8','纠缠与贝尔检验']],'波函数演化基于薛定谔方程；自旋测量以二能级态表达。无限深势阱的能级离散来自狄利克雷边界条件，位置概率是 |ψ|²。'],
 ['天体物理','从恒星内部到宇宙膨胀。','1 + z = λₒ / λₑ',[
  ['scope/hr','赫罗图与恒星光谱'],['scope/exo','系外行星与凌星'],['scope/rv','视向速度曲线'],['star','中子星'],['atlas/orbits','宇宙尺度'],['atlas/nebula','三维星云'],['cosmic','宇宙膨胀']],'恒星与中子星计算依赖状态方程及平衡假设；宇宙学尺度与红移使用 ΛCDM 参数化。观测图像、几何示意和模拟数值在各页明确区分。']
]
// Both directories use the same pairs as the observation panels. The sky map
// is a second way into the star view, not an additional physics experiment.
function directoryLinks10(rows,group=null,active=''){
 const chooser=group!==null
 const link=(url,text,title=text,paired=false)=>{
  const other=paired&&url==='atlas/local'
  const attributes=(other?' data-map-link':'')+(chooser?' data-group="'+group+'"':'')+
    (url===active?' aria-current="page"':'')+(paired?' title="'+title+'" aria-label="'+title+'"':'')
  return '<a href="#'+url+'"'+attributes+'>'+text+(paired?'':chooser?icon('arrow'):'<span>↗</span>')+'</a>'
 }
 const pair=(label,first,last)=>'<div class="pairIndex10" role="group" aria-label="'+label+'"><b>'+label+'</b><div>'+first+last+'</div></div>'
 const items=new Map(rows)
 return rows.map(([url,title])=>{
  if(url==='scope/hr')return pair('恒星观测',link('atlas/local','深空星图','深空星图',true),link(url,'赫罗图与光谱',title,true))
  if(url==='scope/exo'&&items.has('scope/rv'))return pair('系外行星',link(url,'凌星光变',title,true),link('scope/rv','视向速度',items.get('scope/rv'),true))
  if(url==='scope/rv'&&items.has('scope/exo'))return ''
  return link(url,title)
 }).join('')
}
function labIndex9(){
 page.className='academy9'
 page.innerHTML='<div class="wrap9"><section class="header9"><div><div class="eyebrow">ASTRAL LAB　 /　 X</div><h1>物理观测台</h1><p>改变一个参数，观察一次实验。再用方程解释你看见的现象。</p></div><div class="count10"><strong>'+catalog9.reduce((n,a)=>n+a[3].length,0)+'</strong><span>个实验</span></div></section><div class="subject9">'+['全部',...catalog9.map(a=>a[0])].map((s,i)=>'<button data-subject="'+(i-1)+'">'+s+'</button>').join('')+'</div><div class="shelves9">'+catalog9.map(([name,subtitle,formula,links,boundary],i)=>'<section class="shelf9" data-shelf="'+i+'"><div class="sig9"><img alt="" src="'+asset('media/subject-'+i+'.webp')+'"><span>0'+(i+1)+'</span><b>'+formula+'</b></div><h2>'+name+'</h2><p>'+subtitle+'</p><details class="modelNote9"><summary>模型背景与适用范围</summary><p>'+boundary+'</p></details><div>'+directoryLinks10(links)+'</div></section>').join('')+'</div><a href="#sources" class="link">计算说明与数据来源 ↗</a></div>'
 const blocks=all('.shelf9'),filters=all('.subject9 button')
 function pick(i){
  for(let [j,b] of blocks.entries())b.hidden=i!==-1&&i!==j
  for(let [j,b] of filters.entries()){
   b.classList.toggle('on',j===i+1)
   b.setAttribute('aria-pressed',j===i+1?'true':'false')
  }
  page.classList.toggle('filtered9',i!==-1)
 }
 filters.forEach(b=>b.onclick=()=>pick(+b.dataset.subject))
 pick(-1);lightCards10(page)
}
