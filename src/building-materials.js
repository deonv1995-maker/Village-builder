// Independent rounded pebbles on earth, with periodic edge wrapping.
function stoneSites(){
 let seed=7721;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const sites=[];
 for(let i=0;i<2400&&sites.length<190;i++){
  const x=rand(),y=rand(),a=.014+rand()*.028,b=a*(.55+rand()*.4),angle=rand()*Math.PI*2;
  if(sites.some(s=>{let dx=x-s.x,dy=y-s.y;dx-=Math.round(dx);dy-=Math.round(dy);return Math.hypot(dx,dy)<(a+s.a)*.87;}))continue;
  sites.push({x,y,a,b,c:Math.cos(angle),s:Math.sin(angle),tone:rand(),warm:rand(),phase:rand()*6.28});
 }
 return sites;
}
function fieldstone(u,v,noise,sites){
 let rgb=[104+noise*25,87+noise*22,66+noise*20],best=0;
 for(const s of sites){
  let dx=u-s.x,dy=v-s.y;dx-=Math.round(dx);dy-=Math.round(dy);
  if(Math.abs(dx)>s.a*1.12||Math.abs(dy)>s.a*1.12)continue;
  const x=(dx*s.c+dy*s.s)/s.a,y=(-dx*s.s+dy*s.c)/s.b;
  const angle=Math.atan2(y,x),r=Math.hypot(x,y)/(1+.055*Math.sin(angle*3+s.phase)+.035*Math.cos(angle*5+s.phase));
  if(r>1.13)continue;
  if(r>=1){if(best===0){const shadow=.70+.30*(r-1)/.13;rgb=rgb.map(c=>c*shadow);}continue;}
  const h=Math.sqrt(Math.max(0,1-r*r));if(h<best)continue;best=h;
  const light=35*h-24*(x+y)*.5,base=125+s.tone*75+light+noise*19;
  const alpha=Math.min(1,(1-r)*35);
  const stone=[base+s.warm*14,base,base-7-s.warm*12];
  rgb=stone.map((c,i)=>Math.max(0,Math.min(255,rgb[i]+(c-rgb[i])*alpha)));
 }
 return rgb;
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
