export const CONFIG=Object.freeze({chunk:24,radius:3,segments:24,seed:7241,speed:4,eye:1.7});
export function hash(x,z,s=CONFIG.seed){let n=Math.imul(x,374761393)^Math.imul(z,668265263)^s;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
export const river=x=>18+8*Math.sin(x*.045)+3*Math.sin(x*.11);
export function height(x,z){const d=Math.abs(z-river(x)),t=Math.min(1,Math.max(0,(d-3)/12)),s=t*t*(3-2*t);return -1.1+s*(1.8+1.1*Math.sin(x*.045+z*.031)+.65*Math.cos(z*.08-x*.02))-.65*Math.max(0,1-d/3);}
export const villageSites=Object.freeze([{type:'house',x:12,z:-12,w:5,d:4.5,rot:Math.PI},{type:'woodcutting',x:21,z:-11,w:4.5,d:4,rot:Math.PI},{type:'hunter',x:11,z:-23,w:5,d:3.5,rot:0},{type:'workshop',x:23,z:-23,w:5.5,d:5,rot:0},{type:'storage',x:32,z:-15,w:6,d:5,rot:-Math.PI/2}]);
export const paths=[[[0,0],[5,-7],[8,-17],[18,-17],[28,-17]],[[12,-12],[12,-17],[11,-23]],[[21,-11],[21,-17],[23,-23]],[[28,-17],[32,-15]]];
export function pathDistance(x,z){let best=Infinity;for(const p of paths)for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[c,d]=p[i],dx=c-a,dz=d-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));best=Math.min(best,Math.hypot(x-a-t*dx,z-b-t*dz));}return best;}
const villageClearings=villageSites.map(s=>[s.x,s.z,s.w,s.d]);
export function trees(cx,cz){const out=[];for(let i=0;i<36;i++){const x=cx*24+hash(cx*37+i,cz)*24,z=cz*24+hash(cx,cz*37+i,19)*24;const cover=.5+.3*Math.sin(x*.045)+.2*Math.cos(z*.055);if(pathDistance(x,z)<2.3||villageClearings.some(([vx,vz,w,d])=>Math.abs(x-vx)<w/2+2&&Math.abs(z-vz)<d/2+2)||Math.hypot(x,z)<7||Math.abs(z-river(x))<6||hash(cx*41+i,cz,42)>cover||out.some(p=>Math.hypot(p.x-x,p.z-z)<2.5))continue;out.push({x,z,size:.75+hash(i,cx+cz,8)*.8,type:hash(i,cx-cz,9)>.7?1:0});}return out;}
