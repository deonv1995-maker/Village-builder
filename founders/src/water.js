// Shared deterministic water layout, independent of rendering.
export const WATER_BODIES=Object.freeze([
 {id:'river',kind:'channel',axis:'z',center:-36,amplitude:7,frequency:.045,width:4.5,level:-1.4,depth:1.25,bank:24},
 {id:'stream',kind:'channel',axis:'x',center:42,amplitude:5,frequency:.055,width:1.7,level:-1.4,depth:.45,bank:18},
 {id:'pond',kind:'basin',x:32,z:-28,rx:8,rz:6,level:-1.4,depth:.8,bank:20},
 {id:'dam',kind:'basin',x:58,z:12,rx:16,rz:12,level:-1.4,depth:1.4,bank:24}
]);
function shape(b,x,z){if(b.kind==='channel'){const along=b.axis==='z'?z:x,across=b.axis==='z'?x:z;return Math.abs(across-b.center-b.amplitude*Math.sin(along*b.frequency)-2*Math.sin(along*.093+1.2))/(b.width*(1+.17*Math.sin(along*.071)));}const dx=(x-b.x)/b.rx,dz=(z-b.z)/b.rz;return Math.hypot(dx,dz)/(1+.08*Math.sin(Math.atan2(dz,dx)*5));}
export function waterAt(x,z){let result=null;for(const b of WATER_BODIES){const q=shape(b,x,z);if(q<1&&(!result||b.level>result.level))result=b;}return result;}
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
function shoreDistance(b,x,z){return (shape(b,x,z)-1)*(b.kind==='channel'?b.width:Math.min(b.rx,b.rz));}
export function shoreAt(x,z){let distance=Infinity;for(const b of WATER_BODIES)distance=Math.min(distance,shoreDistance(b,x,z));return distance;}
export function carveWater(x,z,base){
 const wet=waterAt(x,z);if(wet){let depth=0;for(const b of WATER_BODIES)depth=Math.max(depth,b.depth*smooth(1-shape(b,x,z)));return wet.level-depth;}
 let influence=0,nearest=Infinity;for(const b of WATER_BODIES){const d=shoreDistance(b,x,z);if(d>=b.bank)continue;const a=1-smooth(d/b.bank);influence=Math.max(influence,a);nearest=Math.min(nearest,d);}
 if(!influence)return Math.max(base,WATER_BODIES[0].level+.35);const target=WATER_BODIES[0].level+.10*Math.min(nearest,6);const dryBase=Math.max(base,WATER_BODIES[0].level+.35);return target*influence+dryBase*(1-influence);
}
export function createWater(T,scene,size){const group=new T.Group();scene.add(group);const materials=new Map();const nsize=256,bytes=new Uint8Array(nsize*nsize*4),heights=new Float32Array(nsize*nsize);
 // Seeded periodic value noise: seamless tiles without regular parallel wave bands.
 function hash(x,y,n){x=((x%n)+n)%n;y=((y%n)+n)%n;let k=Math.imul(x+17,374761393)^Math.imul(y+29,668265263);k=Math.imul(k^(k>>>13),1274126177);return ((k^(k>>>16))>>>0)/4294967295;}
 function noise(x,y,n){const i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j);return (hash(i,j,n)*(1-u)+hash(i+1,j,n)*u)*(1-v)+(hash(i,j+1,n)*(1-u)+hash(i+1,j+1,n)*u)*v;}
 for(let y=0;y<nsize;y++)for(let x=0;x<nsize;x++){const u=x/nsize,v=y/nsize,warp=noise(u*5,v*5,5)-.5,warp2=noise(u*7+3,v*7,7)-.5;heights[y*nsize+x]=.45*noise(u*13+warp*2,v*13+warp2*2,13)+.30*noise(u*29+warp*4,v*29+warp2*4,29)+.16*noise(u*61,v*61,61)+.09*noise(u*103,v*103,103);}
 const at=(x,y)=>heights[((y+nsize)%nsize)*nsize+(x+nsize)%nsize];
 for(let y=0;y<nsize;y++)for(let x=0;x<nsize;x++){const dx=(at(x-1,y)-at(x+1,y))*1.1,dy=(at(x,y-1)-at(x,y+1))*1.1,l=Math.hypot(dx,dy,1),i=(y*nsize+x)*4;bytes[i]=128+127*dx/l;bytes[i+1]=128+127*dy/l;bytes[i+2]=128+127/l;bytes[i+3]=255;}
 const ripple=new T.DataTexture(bytes,nsize,nsize,T.RGBAFormat);ripple.wrapS=ripple.wrapT=T.RepeatWrapping;ripple.magFilter=T.LinearFilter;ripple.minFilter=T.LinearMipmapLinearFilter;ripple.generateMipmaps=true;ripple.needsUpdate=true;
 for(const b of WATER_BODIES){const vertices=[],indices=[];const n=200;for(let i=0;i<n;i++){const a=-size/2+i*size/n,c=a+size/n;if(b.kind==='channel'){const center=t=>b.center+b.amplitude*Math.sin(t*b.frequency)+2*Math.sin(t*.093+1.2);for(const [t,side] of [[a,-1],[a,0],[a,1],[c,-1],[c,0],[c,1]]){const across=center(t)+side*b.width*(1+.17*Math.sin(t*.071));vertices.push(b.axis==='z'?across:t,b.level-.015,b.axis==='z'?t:across);}const k=vertices.length/3-6;indices.push(k,k+1,k+3,k+1,k+4,k+3,k+1,k+2,k+4,k+2,k+5,k+4);}else break;}
 if(b.kind==='basin'){vertices.push(b.x,b.level-.015,b.z);for(let i=0;i<=96;i++){const a=i*Math.PI*2/96,f=1+.08*Math.sin(a*5);vertices.push(b.x+Math.cos(a)*b.rx*f,b.level-.015,b.z+Math.sin(a)*b.rz*f);if(i>0)indices.push(0,i,i+1);}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new T.Float32BufferAttribute(vertices.flatMap((v,i)=>i%3===0?[v/4,vertices[i+2]/4]:[]),2));g.setIndex(indices);g.computeVertexNormals();const colors=[],color=new T.Color(),edge=new T.Color(0x8b9b78),deep=new T.Color(b.kind==='channel'?0x326f79:0x396f69);for(let i=0;i<vertices.length;i+=3){const depth=smooth(1-shape(b,vertices[i],vertices[i+2]));color.copy(edge).lerp(deep,Math.min(1,depth*1.5));colors.push(color.r,color.g,color.b);}g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const map=ripple.clone();map.needsUpdate=true;map.repeat.set(b.axis==='z'?.95:.65,b.axis==='x'?.95:.65);
 const m=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,normalMap:map,normalScale:new T.Vector2(.65,.65),roughness:.38,metalness:.02,transparent:true,opacity:.72,side:T.DoubleSide,depthWrite:true});const mesh=new T.Mesh(g,m);group.add(mesh);materials.set(b,m);}
 let time=0;return {step(dt){time+=dt;for(const [b,m] of materials){const flow=b.kind==='channel'?.045:.009;m.normalMap.offset.set((time*(b.axis==='x'?flow:.007))%1,(time*(b.axis==='z'?flow:.012))%1);m.normalScale.setScalar(.65+.07*Math.sin(time*.43+(b.axis==='x'?2:0)));}}};}
