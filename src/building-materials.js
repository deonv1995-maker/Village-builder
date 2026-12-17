// Shared texture maps; material instances remain independently mutable for previews.
const cache=new WeakMap();
function maps(T){
 if(cache.has(T))return cache.get(T);
 const result={},size=128;
 for(const kind of ['wood','wall','stone','grass']){
  const data=new Uint8Array(size*size*4);let seed=18371;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const noise=(seed>>>24)/255-.5,u=x/size,v=y/size;
   let shade;
   if(kind==='stone'){
    const row=Math.floor(v*4),a=((u*4+(row%2)*.5)%1),b=(v*4)%1;
    const edge=Math.min(a,1-a,b,1-b);
    shade=edge<.035?95:205+18*Math.sin(row*8+Math.floor(u*4+(row%2)*.5)*3)+noise*42;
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
const colors={stone:0x99958b,wood:0x805d3e,wall:0xb18b5d,grass:0xc4a66a,cloth:0xc9bda1,fire:0x4b4038};
export function buildingMaterial(T,id){
 return new T.MeshLambertMaterial({color:colors[id],map:maps(T)[id]??null});
}
