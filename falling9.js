'use strict'
// Past light cone of a freely falling observer with unit Killing energy.
// Painleve-Gullstrand tetrad. beta is measured from the inward radial direction.
function lightCone9(r,precision=.026){
 const pi=Math.PI,v=Math.sqrt(2/r),bc=3*Math.sqrt(3)
 const a=bc/r
 // r sin beta = bc (1 - v cos beta). At r=3 the two roots coalesce.
 const critical=Math.asin(Math.min(1,a/Math.hypot(1,a*v)))-Math.atan(a*v)
 const edge=r>=3?critical:pi-2*Math.atan(a*v)-critical
 function ray(beta){
  if(beta<=edge)return NaN
  const E=1-v*Math.cos(beta),l=r*Math.sin(beta)
  if(E<=0)return NaN
  if(beta>=pi-1e-9)return 0
  let u=1/r,d=(Math.cos(beta)-v)/l,angle=0
  const F=x=>3*x*x-x
  for(let j=0;j<4000;j++){
   let k=precision/Math.sqrt(Math.max(1,u)),a=F(u),b=F(u+d*k*.5),c=F(u+(d+a*k*.5)*k*.5),e=F(u+k*(d+k*.5*b))
   let U=u+k*(d+k*(a+b+c)/6)
   d+=k*(a+2*b+2*c+e)/6
   if(U<=0)return angle+k*u/(u-U)
   if(U>1e7)return NaN
   u=U;angle+=k
  }
  return NaN
 }
 return {edge,v,ray,shift:beta=>1/(1-v*Math.cos(beta))}
}
if(typeof module!=='undefined')module.exports=lightCone9
function cabin9(){
 const random9=random(993),pi=Math.PI,stars=Array.from({length:3400},(_,i)=>{
  const u=random9()*TAU,z=i<1800?random9()*2-1:(random9()+random9()-1)*.25
  const q=Math.sqrt(1-z*z),x=q*Math.cos(u),y=q*Math.sin(u)
  const v=(x+z)/Math.SQRT2,w=(z-x)/Math.SQRT2
  return [Math.acos(clamp(w,-1,1)),Math.atan2(y,v),.25+random9()**6*1.8,i<1800]
 })
 let prev=-1,mapping=[],edge=0
 function build(r){
  prev=r
  const L=lightCone9(r)
  edge=L.edge;mapping=[]
  for(let j=0;j<=330;j++){
   let b=edge+(pi-edge)*((j+.22)/330.22)**2.05,t=L.ray(b)
   if(Number.isFinite(t))mapping.push([t,b])
  }
 }
 function inverse(a){
  if(mapping.length<2||mapping[0][0]<a)return NaN
  let l=0,h=mapping.length-1
  while(h-l>1){let m=(l+h)>>1;if(mapping[m][0]>a)l=m;else h=m}
  const [A,u]=mapping[l],[B,v]=mapping[h]
  return u+(v-u)*(A-a)/(A-B)
 }
 return (g,w,h,r,angle)=>{
  if(r<.0001){label(g,'抵达经典奇点',w/2,h/2,'#fff1cb',21,'center');return}
  if(r!==prev)build(r)
  const R=Math.min(w,h)*.44,x=w/2,y=h*.51,L=lightCone9(r),K=R/(pi*.69)
  g.save();g.fillStyle='#02040b';g.fillRect(0,0,w,h)
  for(let branch=1;branch>=0;branch--){
   for(let [a,b,m,k] of stars){
    let beta=inverse(branch?TAU-a:a)
    if(!isFinite(beta))continue
    const s=angle+b+(branch?pi:0),q=beta*K,X=x+q*Math.cos(s),Y=y+q*Math.sin(s)
    if(X<0||Y<0||X>w||Y>h)continue
    let shift=L.shift(beta),brightness=clamp((.5+m*.34)*shift**1.5,.16,1)*(branch?.69:1)
    g.globalAlpha=brightness
    const col=shift>1.33?'#9ecbff':shift<.85?'#ffba87':k?'#e6f2ff':'#97acde'
    if(!branch&&m>1.9&&shift>.84)flare(g,X,Y,m*.94,col)
    else point(g,X,Y,clamp(m*(branch?.69:1),.4,2.4),col)
   }
  }
  g.globalAlpha=1
  point(g,x,y,K*edge,'#000004')
  g.strokeStyle='#8dc5ff6e';g.lineWidth=1;g.beginPath();g.arc(x,y,K*edge,0,TAU);g.stroke()
  label(g,'r = '+r.toFixed(3)+' r_g　·　α = '+(edge*180/pi).toFixed(2)+'°',w*.5,h*.075,'#fff2ca',14,'center')
  label(g,r<2?'视界以内 · 仍可见外部光线':'自由落体 · 望向黑洞',w*.5,h*.93,'#9bc2dc',13,'center')
  g.restore()
 }
}
