// Periodic irregular fieldstone cells, with warped edges and rounded mortar relief.
function stoneSites(){
 let seed=7721;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 return Array.from({length:100},(_,i)=>({x:(i%10+.12+.76*rand())/10,y:(Math.floor(i/10)+.12+.76*rand())/10,tone:rand(),warm:rand()}));
}
function fieldstone(u,v,noise,sites){
 const tau=Math.PI*2;
 const x=u+.012*Math.sin(tau*(v*7+u*3))+.008*Math.cos(tau*(v*13-u*5));
 const y=v+.014*Math.sin(tau*(u*6-v*4));
 let first=Infinity,second=Infinity,site=null,dx0=0,dy0=0;
 for(const s of sites){let dx=x-s.x,dy=y-s.y;dx-=Math.round(dx);dy-=Math.round(dy);const d=dx*dx+dy*dy;if(d<first){second=first;first=d;site=s;dx0=dx;dy0=dy;}else if(d<second)second=d;}
 const edge=(Math.sqrt(second)-Math.sqrt(first));
 const relief=Math.max(0,Math.min(1,(edge-.003)/.016));
 const grain=noise*22+7*Math.sin(tau*(u*31+v*17));
 const light=Math.max(-18,Math.min(18,(-dx0-dy0)*230))*(1-relief*.65);
 const base=154+site.tone*72+grain+light;
 const mortar=89+noise*15;
 const mix=(a,b)=>Math.max(0,Math.min(255,a+(b-a)*relief));
 return [mix(mortar,base+site.warm*13),mix(mortar-3,base),mix(mortar-7,base-8-site.warm*13)];
}
// Shared texture maps; material instances remain independently mutable for previews.
const cache=new WeakMap();
function maps(T){
 if(cache.has(T))return cache.get(T);
 const result={};
 for(const kind of ['wood','wall','stone','grass']){
  const size=kind==='stone'?512:128;
  const data=new Uint8Array(size*size*4);let seed=18371;
  const sites=kind==='stone'?stoneSites():null;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const noise=(seed>>>24)/255-.5,u=x/size,v=y/size;
   let shade;
   if(kind==='stone'){
    const rgb=fieldstone(u,v,noise,sites);const i=(y*size+x)*4;data[i]=rgb[0];data[i+1]=rgb[1];data[i+2]=rgb[2];data[i+3]=255;continue;
   }else if(kind==='grass'){
    const strand=Math.sin(2*Math.PI*(u*37+.16*Math.sin(v*2*Math.PI*3)));
    shade=205+strand*24+noise*34-25*Math.pow(Math.cos(v*2*Math.PI*4),12);
   }else{
    const grain=Math.sin(2*Math.PI*(v*19+.28*Math.sin(u*2*Math.PI*2)));
    shade=215+grain*18+noise*24-32*Math.pow(Math.cos(v*2*Math.PI*3),18);
    if(kind==='wood')shade=220+grain*20+noise*28;
   }
   const i=(y*size+x)*4;data[i]=data[i+1]=data[i+2]=Math.max(0,Math.min(255,shade));data[i+3]=255;
  }
  const map=new T.DataTexture(data,size,size,T.RGBAFormat);
  map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true;result[kind]=map;
 }
 cache.set(T,result);return result;
}
const colors={stone:0xc0b8aa,wood:0x805d3e,wall:0xb18b5d,grass:0xc4a66a,cloth:0xc9bda1,fire:0x4b4038};
export function buildingMaterial(T,id){
 return new T.MeshLambertMaterial({color:colors[id],map:maps(T)[id]??null});
}
