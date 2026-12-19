// Periodic turbulence atlas. The y coordinate closes after exactly one revolution.
let diskAtlas=null
function turbulence(){
 if(diskAtlas)return diskAtlas
 const N=1024,rand=random(31912),buf=new Float32Array(N*N)
 for(let i=0;i<8;i++){
  const nx=8<<i,ny=4<<i,field=Float32Array.from({length:nx*ny},rand),a=.64**i*.397
  for(let y=0;y<N;y++){
   let Y=y*ny/N,q=Y|0,t=Y-q
   t=t*t*(3-2*t)
   const j=q*nx,k=((q+1)&(ny-1))*nx
   for(let x=0;x<N;x++){
    const X=x*nx/N,b=X|0,c=(b+1)&(nx-1)
    let s=X-b;s=s*s*(3-2*s)
    buf[y*N+x]+=a*((1-t)*(field[j+b]*(1-s)+field[j+c]*s)+t*(field[k+b]*(1-s)+field[k+c]*s))
   }
  }
 }
 const tex=Uint8Array.from(buf,v=>clamp((v-.54)*1.48+.5)*255)
 return diskAtlas=tex
}
function softGrain(x,y){
 const map=turbulence()
 x=(x-Math.floor(x))*1024;y=(y-Math.floor(y))*1024
 let i=x|0,j=y|0,k=(i+1)%1024,a=j*1024,b=((j+1)%1024)*1024
 x-=i;y-=j
 return ((1-y)*(map[a+i]*(1-x)+map[a+k]*x)+y*(map[b+i]*(1-x)+map[b+k]*x))/255
}

