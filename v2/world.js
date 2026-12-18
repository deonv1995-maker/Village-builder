export const CONFIG=Object.freeze({chunk:24,radius:3,segments:24,seed:7241,speed:4,eye:1.7});
export function hash(x,z,s=CONFIG.seed){let n=Math.imul(x,374761393)^Math.imul(z,668265263)^s;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
export const river=x=>18+8*Math.sin(x*.045)+3*Math.sin(x*.11);
export function height(x,z){const d=Math.abs(z-river(x)),t=Math.min(1,Math.max(0,(d-3)/12)),s=t*t*(3-2*t);return -1.1+s*(1.8+1.1*Math.sin(x*.045+z*.031)+.65*Math.cos(z*.08-x*.02))-.65*Math.max(0,1-d/3);}
const villageClearings=[[12,-12,5,4.5],[21,-11,4.5,4],[11,-23,5,3.5],[23,-23,5.5,5],[32,-15,6,5]];
export function trees(cx,cz){const out=[];for(let i=0;i<36;i++){const x=cx*24+hash(cx*37+i,cz)*24,z=cz*24+hash(cx,cz*37+i,19)*24;const cover=.5+.3*Math.sin(x*.045)+.2*Math.cos(z*.055);if(villageClearings.some(([vx,vz,w,d])=>Math.abs(x-vx)<w/2+2&&Math.abs(z-vz)<d/2+2)||Math.hypot(x,z)<7||Math.abs(z-river(x))<6||hash(cx*41+i,cz,42)>cover||out.some(p=>Math.hypot(p.x-x,p.z-z)<2.5))continue;out.push({x,z,size:.75+hash(i,cx+cz,8)*.8,type:hash(i,cx-cz,9)>.7?1:0});}return out;}
