// Shared deterministic water layout, independent of rendering.
export const WATER_BODIES=Object.freeze([
 {id:'river',kind:'channel',axis:'z',center:-36,amplitude:7,frequency:.045,width:4.5,level:-1.4,depth:1.25,bank:4},
 {id:'stream',kind:'channel',axis:'x',center:42,amplitude:5,frequency:.055,width:1.7,level:-1.4,depth:.45,bank:3},
 {id:'pond',kind:'basin',x:32,z:-28,rx:8,rz:6,level:-.6,depth:.8,bank:4},
 {id:'dam',kind:'basin',x:58,z:12,rx:16,rz:12,level:-.8,depth:1.4,bank:5}
]);
function shape(b,x,z){if(b.kind==='channel'){const along=b.axis==='z'?z:x,across=b.axis==='z'?x:z;return Math.abs(across-b.center-b.amplitude*Math.sin(along*b.frequency))/b.width;}const dx=(x-b.x)/b.rx,dz=(z-b.z)/b.rz;return Math.hypot(dx,dz)/(1+.08*Math.sin(Math.atan2(dz,dx)*5));}
export function waterAt(x,z){let result=null;for(const b of WATER_BODIES){const q=shape(b,x,z);if(q<1&&(!result||b.level>result.level))result=b;}return result;}
export function carveWater(x,z,base){let result=base;for(const b of WATER_BODIES){const q=shape(b,x,z),scale=b.kind==='channel'?b.width:Math.min(b.rx,b.rz),edge=1+b.bank/scale;if(q>=edge)continue;const bed=b.level-b.depth*Math.max(0,1-q*q);if(q<=1)result=bed;else{const t=(q-1)/(edge-1),smooth=t*t*(3-2*t);result=b.level+(Math.max(base,b.level+.65)-b.level)*smooth;}}const wet=waterAt(x,z);if(wet){const q=shape(wet,x,z);return wet.level-wet.depth*Math.max(0,1-q*q);}return result;}
export function createWater(T,scene,size){const group=new T.Group();scene.add(group);const materials=new Map();for(const b of WATER_BODIES){const vertices=[],indices=[];const n=200;for(let i=0;i<n;i++){const a=-size/2+i*size/n,c=a+size/n;if(b.kind==='channel'){const center=t=>b.center+b.amplitude*Math.sin(t*b.frequency);for(const [t,side] of [[a,-1],[a,1],[c,-1],[c,1]]){const across=center(t)+side*b.width;vertices.push(b.axis==='z'?across:t,b.level-.015,b.axis==='z'?t:across);}const k=vertices.length/3-4;indices.push(k,k+1,k+2,k+1,k+3,k+2);}else break;}
 if(b.kind==='basin'){vertices.push(b.x,b.level-.015,b.z);for(let i=0;i<=96;i++){const a=i*Math.PI*2/96,f=1+.08*Math.sin(a*5);vertices.push(b.x+Math.cos(a)*b.rx*f,b.level-.015,b.z+Math.sin(a)*b.rz*f);if(i>0)indices.push(0,i,i+1);}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();const m=new T.MeshBasicMaterial({color:b.kind==='channel'?0x397e99:0x397b86,transparent:true,opacity:.78,side:T.DoubleSide,depthWrite:true});const mesh=new T.Mesh(g,m);group.add(mesh);materials.set(b,m);}
 let time=0;return {step(dt){time+=dt;for(const [b,m] of materials)m.opacity=.78+.025*Math.sin(time*1.3+(b.kind==='channel'?0:1));}};}
