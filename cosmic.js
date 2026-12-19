function cosmic(id){
 const initZ=id!=null&&id!==""&&Number.isFinite(+id)?clamp(+id,0,1100):1090
 const cv=lab('ΛCDM  /  07','可观测宇宙',`
 ${range('skyzoom','红移 z',0,1100,0.0000001,initZ)}
 <div class="qPair">${btn('nearZ','z = 0.01')}${btn('deepZ','z = 3')}${btn('firstZ','z = 12')}${btn('cmbZ','宇宙微波背景')}</div>
 ${metrics({dc:'共动距离',look:'回望时间',ageZ:'发光时宇宙年龄',scaleZ:'a = 1/(1+z)',da9:'角直径距离',dl9:'光度距离'})}
 <details><summary>距离为什么有三种？</summary><p>共动距离 D꜀ 用今天的尺度衡量。在平直宇宙中，角直径距离 Dₐ = D꜀/(1+z) 把角度换成发光时的横向尺寸。光度距离 Dₗ = (1+z)D꜀ 把总光度换成接收的辐照度。</p><p>当红移很大时，角直径距离反而减小。比较 z = 3 与 z = 12 的两个结果。低红移附近，本动速度会影响由红移推算的距离。</p></details><p>平直宇宙模型 · 示意图</p><p>H₀ = 67.4 km/s/Mpc<br>Ωₘ = 0.315　Ωᵣ = 0.000092<br>ΩΛ = 1 − Ωₘ − Ωᵣ</p>
 <p>光传播时空间也在膨胀。圆环按今天的共动距离绘制，外圈为粒子视界。</p>
 <div class="qPair"><a class="btn" href="#atlas/quasars">类星体网</a><a class="btn" href="#view/deep">韦布首张深场</a><a class="btn" href="#atlas/galaxy">银河系</a><a class="btn" href="#solar">太阳系</a></div>`)
 let z=initZ
 const {horizon}=Cosmos9
 function draw(){
 const {a,D,age:t,look,angular,luminosity}=Cosmos9.event(z)
 put('da9',angular.toFixed(4)+' Gly');put('dl9',luminosity.toFixed(4)+' Gly')
 put('dc',D.toFixed(4)+' Gly');put('look',look.toFixed(4)+' Gyr');put('ageZ',t<.01?(t*1e6).toFixed(1)+' kyr':t.toFixed(4)+' Gyr');put('scaleZ',a.toPrecision(4))
 const {g,w,h}=canvas(cv),r=Math.min(w,h)*.39,u=r*D/horizon,rand=random(91)
 sky(g,w,h);g.translate(w/2,h/2)
 glow(g,0,0,r*1.3,'#265992',.45)
 for(let i=0;i<17000;i++){
 let q=rand()*TAU,d=r*Math.sqrt(rand()),f=Math.sin(q*9+7*d/r)+Math.cos(q*5-12*d/r)
 g.globalAlpha=d>u?.11:.44
 point(g,d*Math.cos(q),d*Math.sin(q),.25+rand()*(1+f*.45),f>0?'#ffd993':'#92cfff')
 }
 g.globalAlpha=1
 for(let [d,c] of [[r,'#96c4ff'],[u,'#ffd295']]){
 g.beginPath();g.arc(0,0,d,0,TAU);g.strokeStyle=c;g.stroke()}
 line(g,0,0,u,0,'#ffd295');glow(g,u,0,17,'#ffbb65');point(g,0,0,3,'white')
 label(g,'z = '+z+'   /   '+D.toFixed(3)+' Gly',0,-12,'white',15,'center')
 label(g,'ΛCDM   ·   '+horizon.toFixed(2)+' Gly',0,r+24,'#acd6ff',13,'center')
 }
 adjust('skyzoom',v=>{z=v;draw()})
 for(let [k,v] of Object.entries({nearZ:.01,deepZ:3,firstZ:12,cmbZ:1090}))click(k,()=>{setRange('skyzoom',v);z=v;draw()})
 on(window,'resize',draw);draw()
}
