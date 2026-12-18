// Seamless irregular flat flagstones: shared colour and relief from the same surface.
function stoneSites(){
 let seed=7721;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const sites=[];for(let y=0;y<9;y++)for(let x=0;x<8;x++)sites.push({x:(x+.15+rand()*.7)/8,y:(y+.15+rand()*.7)/9,tone:rand(),warm:rand()});return sites;
}
function fieldstone(u,v,noise,sites){
 const tau=2*Math.PI;
 const grain=Math.sin(tau*(u*23+v*17+.3*Math.sin(tau*v*11)))*.5+Math.sin(tau*(u*41-v*29))*.25;
 const warpX=.003*Math.sin(tau*(v*19+u*7))+.002*Math.sin(tau*(u*31-v*13));
 const warpY=.003*Math.sin(tau*(u*17-v*9))+.002*Math.sin(tau*(v*29+u*11));
 let first=Infinity,second=Infinity,site=null,other=null;
 for(const s of sites){let x=u+warpX-s.x,y=v+warpY-s.y;x-=Math.round(x);y-=Math.round(y);const d=x*x+y*y;if(d<first){second=first;other=site;first=d;site=s;}else if(d<second){second=d;other=s;}}
 let dx=site.x-other.x,dy=site.y-other.y;dx-=Math.round(dx);dy-=Math.round(dy);
 const edge=(second-first)/(2*Math.hypot(dx,dy));
 const t=Math.max(0,Math.min(1,(edge-.0025)/.007));const bevel=t*t*(3-2*t);
 const base=112+site.tone*65+grain*13+noise*20;
 const mortar=77+grain*9+noise*15;
 const stone=[base+site.warm*17,base+site.warm*5,base-9-site.warm*8];
 return {rgb:stone.map((c,i)=>mortar-[0,5,11][i]+(c-mortar+[0,5,11][i])*bevel),height:bevel*(.65+site.tone*.13+grain*.035)};
}
// Shared texture maps; material instances remain independently mutable for previews.
const cache=new WeakMap();
function maps(T){
 if(cache.has(T))return cache.get(T);
 const result={};
 for(const kind of ['wood','wall','stone','grass','bark','leaf','rock','soil','fur']){
  const size=kind==='stone'?512:256;
  const data=new Uint8Array(size*size*4);let seed=18371;
  const sites=kind==='stone'?stoneSites():null;
  const heights=new Float32Array(size*size);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const noise=(seed>>>24)/255-.5,u=x/size,v=y/size;
   let shade;
   if(kind==='stone'){
    const sample=fieldstone(u,v,noise,sites),rgb=sample.rgb;heights[y*size+x]=sample.height*.8+noise*.018;const i=(y*size+x)*4;data[i]=rgb[0];data[i+1]=rgb[1];data[i+2]=rgb[2];data[i+3]=255;continue;
   }else{
    const tau=2*Math.PI;
    const a=Math.sin(tau*(u*7+v*3)),b=Math.sin(tau*(u*19-v*11)),fine=Math.sin(tau*(u*47+v*37));
    const grain=Math.sin(tau*(u*24+.65*Math.sin(tau*v*2)+.28*b));
    const ridge=Math.pow(Math.abs(grain),5);
    if(kind==='wood')shade=195+grain*24+a*18+noise*22-35*ridge;
    else if(kind==='bark')shade=155+grain*35+a*22+noise*30-55*ridge;
    else if(kind==='grass')shade=195+Math.sin(tau*(u*53+.3*b))*28+a*15+noise*24-25*Math.pow(Math.abs(Math.sin(tau*v*5)),12);
    else if(kind==='leaf')shade=190+a*22+b*18+fine*12+noise*28;
    else if(kind==='rock')shade=190+a*25+b*18+fine*14+noise*35;
    else if(kind==='fur')shade=195+grain*15+b*13+noise*28;
    else shade=190+a*19+b*14+fine*12+noise*36;
   }
   heights[y*size+x]=shade/255*(kind==='bark'?.85:kind==='rock'?.65:.45);
   const i=(y*size+x)*4;data[i]=data[i+1]=data[i+2]=Math.max(0,Math.min(255,shade));data[i+3]=255;
  }
  const map=new T.DataTexture(data,size,size,T.RGBAFormat);
  map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true;map.colorSpace=T.SRGBColorSpace;
  const normalData=new Uint8Array(size*size*4),at=(x,y)=>heights[((y+size)%size)*size+(x+size)%size];
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){const dx=(at(x-1,y)-at(x+1,y))*5,dy=(at(x,y-1)-at(x,y+1))*5,len=Math.hypot(dx,dy,1),i=(y*size+x)*4;normalData[i]=128+127*dx/len;normalData[i+1]=128+127*dy/len;normalData[i+2]=128+127/len;normalData[i+3]=255;}
  const normal=new T.DataTexture(normalData,size,size,T.RGBAFormat);normal.wrapS=normal.wrapT=T.RepeatWrapping;normal.magFilter=T.LinearFilter;normal.minFilter=T.LinearMipmapLinearFilter;normal.generateMipmaps=true;normal.needsUpdate=true;result[kind]={map,normal};
 }
 cache.set(T,result);return result;
}
const colors={stone:0xffffff,wood:0x805d3e,wall:0xb18b5d,grass:0xc4a66a,cloth:0xc9bda1,fire:0x4b4038,bark:0x79583b,leaf:0x52763b,rock:0xaaa49a,soil:0x997451,fur:0x88705b};
export function buildingMaterial(T,id){
 const tex=maps(T)[id];return new T.MeshStandardMaterial({color:colors[id],map:tex?.map??null,normalMap:tex?.normal??null,roughness:.92,metalness:0});
}

// UVs measured in metres, independently for each box face. Geometry bounds unchanged.
export function stoneBoxGeometry(T,w,h,d){const g=new T.BoxGeometry(w,h,d),p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);let u,v;if(Math.abs(n.getX(i))>.5){u=z;v=y;}else if(Math.abs(n.getY(i))>.5){u=x;v=-z;}else{u=x;v=y;}uv.setXY(i,u/3,v/3);}return g;}
