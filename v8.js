'use strict'
// Common navigation for the host page. The parent shell owns navigation across scenes.
function guide8(){
 const contents=[
 ['界面与操作','<p>点星海航线里的「图谱」展开比例选择。「图谱全景」与「等比观察」共用太阳系。默认观察地球，选过天体后会记住目标。天体档案里也可以直接进入等比观察。点「观察夜面」查看地球灯光，点「地月距离」比较地球和月球的大小与间距。手机上点「详情」切换天体、日期和速度。</p><p>上排可以筛选对象、选择天体、切换实时位置和视图。单击天体查看资料，左键拖动自由旋转，Shift 加左键平移，滚轮或双指缩放。按 Ctrl + K 打开图谱索引，Esc 关闭。窄屏下打开「更多」查看索引和纪事。</p><p>点「轨道」展开轨道平面，点「按年份」查看对应年份的位置。「尺度」切换到距离刻度，再点一次回到时间轴。点「彗星」跟踪五颗彗星。沿尺度轴可以进入内太阳系，也能从微观世界漫游至可观测宇宙。在测量视图中拖动旋转，Shift 加拖动滚转。左右方向键调整尺度，空格暂停或继续。</p><p>在深空里搜索 M42、IC 434 或 HIP 32349。按 L 开合图层。全站按 / 搜索，按 M 开关音乐，按 ? 重看指南。</p>'],
 ['探索路线','<p><a href="#solar/intro">观看太阳系序章</a>　<a href="#atlas/comets/halley">追踪哈雷彗星</a>　<a href="#atlas/true/saturn">等比观察土星</a></p><p><a href="#atlas/orbits">从太阳出发</a> → <a href="#atlas/near">太阳近邻</a> → <a href="#atlas/galaxy">银河系</a> → <a href="#gravity/kn">追踪银心附近的光</a></p><p><a href="#atlas/quasars">选择类星体候选</a> → <a href="#cosmic">从红移推算距离</a> → <a href="#view/deep">对照韦布深场</a></p><p><a href="#quantum/box">一维无限深势阱</a> → <a href="#quantum/twin">单粒子双势阱</a> → <a href="#scope/bosons">相互作用的玻色子</a>。改变排斥强度，比较右阱占据分布。</p><p><a href="#scope">全部物理实验</a>　<a href="#chronicle">物理史</a>　<a href="#archive">影像库</a></p>'],
 ['观测与模型','<p>航线以太阳为坐标原点。数值表示当前视野的参考半径，标记与天体大小为便于辨认而放大。HYG 提供近邻方向和距离；开普勒视场只绘制近似范围。银心距太阳约 8.2 kpc。</p><p>OpenNGC 提供深空方向。远距离的星系分布、纤维网、星云气体和背景光壳均为教学模拟；金色点为 Gaia DR3 类星体候选样本，距离由红移估计。可单独关闭模拟结构。</p><p>黑洞成像在几何单位下追踪零测地线，质量决定公里和秒的换算。调节自旋和电荷可改变视界、盘内缘与光路。吸积盘颜色和星空为示意。</p><a href="#sources">数据、方程与许可 ↗</a>'],
 ['硬件适配','<p>建议在桌面版 Edge 或 Chrome 打开。黑洞首帧以较低分辨率预览，停止拖动后自动精绘。WebGL 2 无法使用时，黑洞切换 CPU 静帧，航线减少显示点数。<a href="#orbitlab/3">兼容轨道视图 ↗</a></p><p>内存较少时请完整解压部署包后打开 index.html。不要从压缩包中单独复制入口文件。浏览器可能要求先点击才能播放音乐。</p>']
 ]
 modal('探索指南与硬件适配','<div class="eyebrow">ASTRAL LAB　 /　 X</div>'+contents.map(([title,v],i)=>'<details '+(i?'':'open')+'><summary>0'+(i+1)+'　'+title+'</summary>'+v+'</details>').join(''))
 for(let a of all('#inside a'))a.onclick=()=>$('pop').close()
}
document.addEventListener('keydown',e=>{
 if(e.key==='?'&&!e.target.matches('input,select,textarea')&&!$('pop').open)guide8()
})
window.addEventListener('message',e=>{
 if(e.source!==$('solarFrame')?.contentWindow)return
 if(e.data?.astral==='guide9'&&!$('pop').open)guide8()
})
