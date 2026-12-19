// Adapted from Solar System Atlas, MIT. See licenses/atlas.txt
const comets=[["1P/HALLEY",17.834,0.96714,162.26,58.42,111.33,66.38,75.32],["67P/CHURYUMOV-GERASIMENKO",3.463,0.641,7.04,50.14,12.78,220.3,6.44],["2P/ENCKE",2.2151,0.8483,11.78,334.57,186.55,140.6,3.3],["C/1995 O1 HALE-BOPP",186.0,0.9951,89.43,282.47,130.59,0.391,2534.0],["81P/WILD 2",3.449,0.538,3.24,136.1,41.79,305.2,6.41]]
// Modified Kepler solver: normalize M, bracket roots, safeguard Newton. peri = argument of perihelion.
function eccentricAnomaly(M,e){
 const m=Math.atan2(Math.sin(M),Math.cos(M))
 let lo=-Math.PI,hi=Math.PI,E=e>.8?m+.85*e*Math.sign(m):m
 for(let i=0;i<46;i++){
  const f=E-e*Math.sin(E)-m
  if(Math.abs(f)<1e-13)break
  if(f>0)hi=E;else lo=E
  let next=E-f/(1-e*Math.cos(E))
  E=lo<next&&next<hi?next:(lo+hi)/2
 }
 return E
}
function cometPosition(c,year,E){
 const [,a,e,inc,node,peri,m0,T]=c,deg=Math.PI/180
 if(E==null)E=eccentricAnomaly(m0*deg+(year-2000)/T*2*Math.PI,e)
 const nu=2*Math.atan2(Math.sqrt(1+e)*Math.sin(E/2),Math.sqrt(1-e)*Math.cos(E/2))
 const r=a*(1-e*Math.cos(E)),u=nu+peri*deg,n=node*deg
 let x=r*Math.cos(u),y=r*Math.sin(u)*Math.cos(inc*deg)
 return [x*Math.cos(n)-y*Math.sin(n),x*Math.sin(n)+y*Math.cos(n),r*Math.sin(u)*Math.sin(inc*deg),r]
}
