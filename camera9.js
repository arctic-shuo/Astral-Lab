'use strict'
// Every object, trail, survey marker, distance guide and label shares this frame.
function camera9(w,h,R,M,panX,panY,factor,origin=[0,0,0]){
 const radius=Math.min(w*(w<=860?.435:.349),h*(h<495?.36:.438))
 const center=[w*(.5+panX),h*(.481+panY)]
 function plot(q){
   const x=(q[0]-origin[0])/R,y=(q[1]-origin[1])/R,z=(q[2]-origin[2])/R,d=1-(x*M[6]+y*M[7]+z*M[8])*factor
   return [center[0]+radius*(x*M[0]+y*M[1]+z*M[2])/d,center[1]-radius*(x*M[3]+y*M[4]+z*M[5])/d,d]
 }
 return {M,R,w,h,plot,radius,center,factor,origin}
}
function projectPaths9(g,{plot},pts,c,width=1){
 g.save();g.strokeStyle=c;g.lineWidth=width;g.beginPath()
 let go=false
 for(let q of pts){let [x,y,d]=plot(q);if(d<.08){go=false;continue}
  if(go)g.lineTo(x,y);else g.moveTo(x,y)
  go=true
 }
 g.stroke();g.restore()
}
// Decorative distant background. It is never selectable and carries no data.
function backdrop9(cv){
 const rand=random(23846),g=cv.getContext('2d')
 const W=cv.width=2190,H=cv.height=1450
 // Synthesize a low-contrast inclined band in float space, then dither
 // once. Repeated alpha blending on an 8-bit surface produces scan lines.
 const seed=new Float32Array(65536)
 for(let i=0;i<seed.length;i++)seed[i]=rand()
 function noise(x,y){
   let i=Math.floor(x),j=Math.floor(y),u=Plot9.smooth(x-i),v=Plot9.smooth(y-j)
   let a=(i+256*j)&65535,b=(a+1)&65535,c=(a+256)&65535,d=(c+1)&65535
   return (seed[a]*(1-u)+seed[b]*u)*(1-v)+(seed[c]*(1-u)+seed[d]*u)*v
 }
 const tmp=document.createElement('canvas'),m=tmp.width=1000,n=tmp.height=670,ctx=tmp.getContext('2d'),img=ctx.createImageData(m,n)
 for(let j=0;j<n;j++)for(let i=0;i<m;i++){
    let x=i/m,y=j/n,z=(y+x*.68-.88)*2.6,amp=.55,t=0,u=x*5+48,v=z*4+19
    for(let k=0;k<6;k++){t+=amp*noise(u,v);amp*=.52;let b=u;u=1.8*b-.93*v;v=.93*b+1.8*v}
    const fade=1/(1+z*z*4),hue=noise(x*5,y*4),f=Math.max(0,(t-.31)*70)*fade+(rand()-.5)*2
    let p=(j*m+i)*4
    img.data[p]=f*(.47+.18*hue);img.data[p+1]=f*(.59+.2*hue);img.data[p+2]=f*(1.46-.37*hue);img.data[p+3]=255
 }
 ctx.putImageData(img,0,0);g.drawImage(tmp,0,0,W,H)
 for(let i=0;i<11800;i++){
  const x=rand()*W,y=rand()*H,k=rand()**14
  const c=['#b2d9ff','#92bfff','#ffe7c4','#d5e3ff'][i%4]
  if(k>.984)glow(g,x,y,6+.76*k,c,.14)
  g.globalAlpha=.18+k*.72;point(g,x,y,.39+rand()*.4+k*.88,c)
 }
 g.globalAlpha=1
}
function dust9(g,C,s,weight){
 if(s<1.92||s>3.82||weight<.01)return
 const {M,plot,R,radius}=C
 const [x,y,d]=plot([Plot9.GC,0,0])
 if(d<=.1)return
 const aa=52800*radius/(d*R)
 if(aa>4200)return
 // Low surface brightness disk and a warm central bar. The luminosity is
 // stylised. Rendering is affine here; the particle field uses perspective.
 g.save()
 g.translate(x,y)
 g.transform(M[0],-M[3],M[2],-M[5],0,0)
 g.globalCompositeOperation='screen'
 const t=weight*Plot9.smooth((s-2.08)*2.2)*Plot9.smooth((3.83-s)*2.4)
 glow(g,0,0,aa,'#6787ce',.32*t)
 glow(g,0,0,aa*.46,'#b6745f',.26*t)
 g.rotate(-.46);g.scale(1,.51)
 glow(g,0,0,aa*.52,'#ed9f66',.28*t)
 g.restore()
}
function labelPlan9(g,C,names,boxes){
 const {w,h}=C
 let used=boxes,font=w<=640?11:13
 return function annotate(n,x,y,r,c,alpha=1,primary=true){
   if(!names||alpha<.075||x<0||x>w||y<0||y>h)return false
   const text=T(n)
   g.font=(primary?'500 ':'')+font+'px "Segoe UI","Microsoft YaHei",sans-serif'
   let W=g.measureText(text).width+4
   const candidates=[[r+8,-9],[-r-W-8,-9],[r+7,18],[-r-W-7,18],[-W/2,-r-17],[-W/2,r+24],[r+16,-30],[-r-W-16,36]]
   for(const [a,b] of candidates.slice(0,primary?8:4)){
    const X=x+a,Y=y+b
    const B=[X-5,Y-font-3,X+W+3,Y+5]
    if(B[0]<9||B[1]<8||B[2]>w-8||B[3]>h-8||used.some(q=>!(q[2]<B[0]||q[0]>B[2]||q[3]<B[1]||q[1]>B[3])))continue
    g.save();g.globalAlpha=clamp(alpha)
    if(primary&&Math.abs(b)>15)line(g,x,y,clamp(x,X,X+W),Y-5,c+'9a',.85)
    g.fillStyle=c;g.textAlign='left';g.lineWidth=3.7;g.lineJoin='round'
    g.strokeStyle='#0c0b0a';g.strokeText(text,X,Y);g.fillText(text,X,Y)
    g.restore();used.push(B)
    return true
   }
   return false
 }
}
function navInstruments9(g,C,s,visible){
 const {M,center:[x,y],radius,R,w,h}=C
 if(!visible)return
 const D=R*clamp(104/radius,.1,.55)
 const unit=D<.004*Plot9.au?Plot9.km:D<.005?Plot9.au:D>1e9?1e9:D>1e6?1e6:D>1000?1000:1
 const z=D/unit,k=10**Math.floor(Math.log10(z)),q=(z/k<2?1:z/k<5?2:5)*k
 const extent=q*unit/R*radius
 g.save();g.font='11px Consolas,monospace';g.fillStyle='#e3cc9e'
 const left=w<861?18:Math.round(.032*w),Y=h-(w<861?104:42)
 if(h>430){
   g.fillText(Number(q.toPrecision(3))+' '+(unit===Plot9.km?'km':unit===Plot9.au?'AU':unit===1?'ly':unit===1000?'kly':unit===1e6?'Mly':'Gly'),left,Y-9)
   line(g,left,Y,left+extent,Y,'#c7b796',1.2)
   for(let dx of [0,extent*.5,extent])line(g,left+dx,Y-3,left+dx,Y+3,'#c7b796',1)
 }
 if(w>860&&h>487){
   g.translate(w-.084*w,h-79)
   let axis=s<.47?[[1,0,0],[0,1,0],[0,0,1]].map(Plot9.ecl):[[1,0,0],[0,1,0],[0,0,-1]]
   const tags=s<.47?['X','Y','N']:['ℓ 0°','N','ℓ 90°']
   for(let i=0;i<3;i++){
     const p=axis[i].map(x=>x/(s<.47?Plot9.au:1)),X=(p[0]*M[0]+p[1]*M[1]+p[2]*M[2])*36,Y=-(p[0]*M[3]+p[1]*M[4]+p[2]*M[5])*36
     const c=['#ffc792','#75e7df','#9ab6ee'][i]
     line(g,0,0,X,Y,c+'ac',1.1);point(g,X,Y,2.5,c)
     if(Math.hypot(X,Y)>10)label(g,tags[i],X*1.45,Y*1.4+3,c,11,'center')
   }
 }
 g.restore()
}
function alternate9(g,C,cloud,weights,alpha=1){
 const {w,h,plot,R}=C
 g.globalAlpha=alpha;g.fillStyle='#030711';g.fillRect(0,0,w,h);g.globalAlpha=1
 if(!cloud)return
 for(let i=0;i<cloud.sets.length;i++){
  const {pts,near}=cloud.sets[i],v=weights[i]
  if(v<.001)continue
  let step=7*Math.ceil(pts.length/7/21000)
  for(let k=0;k<pts.length;k+=step){
   let r=Math.hypot(pts[k]-C.origin[0],pts[k+1]-C.origin[1],pts[k+2]-C.origin[2])/R
   if(r>2.4||r<.0003)continue
   let [x,y,d]=plot(pts.subarray(k,k+3))
   if(d<.08||x<0||x>w||y<0||y>h)continue
   g.globalAlpha=(.24+.76*alpha)*v*clamp(pts[k+4]*1.8)*Plot9.smooth((2.4-r)/1.07)*Plot9.smooth(r/near)
   g.fillStyle=pts[k+3]>pts[k+5]?'#ffbc87':'#a4caff'
   let t=clamp(pts[k+6]/d,.7,2.4);g.fillRect(x,y,t,t)
  }
 }
 g.globalAlpha=1
}
