import {biomeAt} from './biomes.js?v=visual23';
import {waterAt} from './water.js?v=visual8';
import {buildingMaterial} from './building-materials.js?v=visual8';
export const TREE={health:100,logs:3,toolType:'axe',stumpHeight:.32,shakeDuration:.24,shakeAngle:.035,fallDuration:1.1};
export function createTrees(THREE,root,worldSize,spawnLog){
 const falling=[],shaking=new Map(),crowns=[];let detailTimer=0,windTime=0;
 const h=TREE.stumpHeight;
 const trunkGeo=new THREE.CylinderGeometry(.105,.27,3-h,12,8),trunkMat=buildingMaterial(THREE,'bark'),leafMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,side:THREE.DoubleSide});const tp=trunkGeo.attributes.position;for(let i=0;i<tp.count;i++){const x=tp.getX(i),y=tp.getY(i),z=tp.getZ(i),t=(y+(3-h)/2)/(3-h),f=1+.12*Math.sin(Math.atan2(z,x)*5+t*4);tp.setXYZ(i,x*f+.12*t*t,y,z*f+.08*Math.sin(t*3));}trunkGeo.computeVertexNormals();
 const birchMat=trunkMat.clone();birchMat.color.setHex(0xc5b9a0);const branchGeo=new THREE.CylinderGeometry(.035,.095,1,7);
 // V44: rounded, faceted canopy volumes replace thin, noisy leaf cards.
 // Shared 20-face geometry keeps silhouettes readable without alpha transparency.
 const foliageGeo=new THREE.IcosahedronGeometry(1,0);
 const mediumGeo=foliageGeo,farGeo=foliageGeo;
 // V46.2: compact, gently irregular tapered root collar. Avoid sharp radial lobes.
 const stumpGeo=new THREE.BufferGeometry(),collarVertices=[],collarUVs=[],collarIndices=[];
 const segments=16,collarRings=[[0,.40],[.07,.385],[.17,.345],[h,.285]];
 for(let j=0;j<collarRings.length;j++){
  const [y,r]=collarRings[j];
  for(let i=0;i<=segments;i++){
   const a=i*Math.PI*2/segments;
   // Small broad undulations create a natural silhouette without pointed root spikes.
   const radius=r*(1+.035*Math.cos(3*a)+.025*Math.sin(5*a));
   collarVertices.push(Math.cos(a)*radius,y,Math.sin(a)*radius);
   // Cylindrical UVs: use the exact same bark colour and normal textures as the trunk.
   collarUVs.push(i/segments,y/h);
  }
 }
 for(let j=0;j<collarRings.length-1;j++)for(let i=0;i<segments;i++){
  const a=j*(segments+1)+i,b=a+1,c=(j+1)*(segments+1)+i,d=c+1;
  collarIndices.push(a,c,b,b,c,d);
 }
 stumpGeo.setAttribute('position',new THREE.Float32BufferAttribute(collarVertices,3));
 stumpGeo.setAttribute('uv',new THREE.Float32BufferAttribute(collarUVs,2));
 stumpGeo.setIndex(collarIndices);stumpGeo.computeVertexNormals();
 // Seam-aware tangent space for bark normal mapping; prevent flat dark untextured bases.
 const cutMat=new THREE.MeshLambertMaterial({color:0xc5a06a}),ringMat=new THREE.MeshLambertMaterial({color:0x987345});
 const rings=[.09,.17,.23].map(radius=>new THREE.RingGeometry(radius-.008,radius,24));
 function spawn(x,z){
 const b=biomeAt(x,z),roll=Math.abs(Math.sin(x*19.7+z*37.1)*43758.5453)%1,species=b.river>.55?'willow':roll<.30?'pine':roll<.58?'birch':'oak',size=.68+roll*1.05;
 const tree=new THREE.Group();tree.position.set(x,0,z);tree.userData={kind:'tree',health:TREE.health,species};tree.scale.set(size*(species==='pine'?.72:1),size*(species==='pine'?1.35:1),size*(species==='pine'?.72:1));
 const bark=species==='birch'?birchMat:trunkMat;const base=new THREE.Mesh(stumpGeo,bark);
 const pivot=new THREE.Group();pivot.position.y=h;const trunk=new THREE.Mesh(trunkGeo,bark);trunk.position.y=(3-h)/2-.12; // extend trunk into matching collar, with no exposed join
 pivot.add(trunk);const phase=Math.sin(x*13.7+z*7.1)*6.28;
 const spread=1.12+.38*Math.abs(Math.sin(phase*1.7)),low=species==='pine'?.15:.38*Math.abs(Math.cos(phase));
 const leaves=new THREE.InstancedMesh(foliageGeo,leafMat,21),branches=new THREE.InstancedMesh(branchGeo,bark,7),dummy=new THREE.Object3D(),color=new THREE.Color();
 for(let i=0;i<7;i++){const a=phase+i*2.39996,dx=Math.cos(a),dz=Math.sin(a),start=new THREE.Vector3(0,1.65+i*.12,0),end=new THREE.Vector3(dx*(.65+.35*Math.abs(Math.sin(phase+i)))*(species==='pine'?1.35-i*.15:species==='willow'?1.45:1),2.35+i*.14,dz*(.65+.35*Math.abs(Math.sin(phase+i)))*(species==='pine'?1.35-i*.15:species==='willow'?1.45:1));const dir=end.clone().sub(start);dummy.position.copy(start).add(end).multiplyScalar(.5);dummy.scale.set(1,dir.length(),1);dummy.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());dummy.updateMatrix();branches.setMatrixAt(i,dummy.matrix);dummy.scale.set(1,1,1);dummy.rotation.set(0,0,0);
 for(let j=0;j<3;j++){const angle=a+j*2.4,k=i*3+j,r=.18+.42*Math.abs(Math.sin(phase+k*2.1));dummy.position.set(end.x+Math.cos(angle)*r*spread,end.y+.12+(j%5)*.17-low*Math.sin(j*2.4+phase),end.z+Math.sin(angle)*r*spread);dummy.scale.set((.70+(j%3)*.14)*(species==='pine'?1.0:1.55),.60+(j%2)*.20,(species==='pine'?.85:1.28));dummy.rotation.set(j*.3,angle,i*.2);dummy.updateMatrix();leaves.setMatrixAt(k,dummy.matrix);color.setHSL((species==='pine'?.29:species==='birch'?.20:species==='willow'?.25:.23)+(k%5)*.009,.35+(k%3)*.06,.24+(k%4)*.035);leaves.setColorAt(k,color);}}
 leaves.instanceMatrix.needsUpdate=true;leaves.instanceColor.needsUpdate=true;branches.instanceMatrix.needsUpdate=true;pivot.add(leaves,branches);tree.add(base,pivot);pivot.scale.set(.88+.24*Math.abs(Math.sin(phase)),.85+.32*Math.abs(Math.cos(phase)),.88+.24*Math.abs(Math.sin(phase)));base.scale.x=pivot.scale.x;base.scale.z=pivot.scale.z; // match trunk base footprint without changing stump height
 tree.userData.pivot=pivot;crowns.push({tree,leaves,phase,level:0});root.add(tree);
 }
 spawn(2,-5);spawn(-4,-6);let seed=9876;function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 // Fixed-seed forest pockets: clustered canopy without filling clearings or changing the map.
 const treePositions=[...root.children].filter(o=>o.userData.kind==='tree').map(o=>({x:o.position.x,z:o.position.z}));
 function tryTree(x,z){const b=biomeAt(x,z),dense=b.cover>.62;const spacing=dense?1.85:3.4;
 if(Math.abs(x)>worldSize/2-4||Math.abs(z)>worldSize/2-4||Math.hypot(x,z)<7||waterAt(x,z)||b.cover<.37||treePositions.some(p=>Math.hypot(p.x-x,p.z-z)<spacing))return false;
 spawn(x,z);treePositions.push({x,z});return true;}
 // First grow irregular groves from biome-selected centres, then scatter a few edge trees.
 for(let grove=0;grove<125&&treePositions.length<310;grove++){const cx=(random()*2-1)*(worldSize/2-10),cz=(random()*2-1)*(worldSize/2-10),b=biomeAt(cx,cz);
 if(b.cover<.56||waterAt(cx,cz))continue;
 const count=5+Math.floor(random()*10),radius=4+random()*8;
 for(let j=0;j<count&&treePositions.length<310;j++){const angle=random()*Math.PI*2,r=radius*Math.sqrt(random());tryTree(cx+Math.cos(angle)*r,cz+Math.sin(angle)*r);}}
 for(let i=0;i<900&&treePositions.length<310;i++){const x=(random()*2-1)*(worldSize/2-4),z=(random()*2-1)*(worldSize/2-4);if(random()<biomeAt(x,z).cover*.34)tryTree(x,z);}
 function directionFrom(tree,player){const direction=new THREE.Vector3(tree.position.x-player.x,0,tree.position.z-player.z);if(direction.lengthSq()<.0001)direction.set(0,0,-1);return direction.normalize();}
 function axisFor(direction){return new THREE.Vector3(direction.z,0,-direction.x);}
 function shake(tree,player){if(tree.userData.falling)return;shaking.set(tree,{axis:axisFor(directionFrom(tree,player)),time:0});}
 function fell(tree,player){if(tree.userData.falling)return;shaking.delete(tree);tree.userData.falling=true;const direction=directionFrom(tree,player);falling.push({tree,direction,axis:axisFor(direction),time:0,initial:tree.userData.pivot.quaternion.clone()});}
 // V42: spatially partition static trees so distance tests skip entire remote cells.
 const chunkSize=24, chunks=new Map();
 for(const c of crowns){const x=Math.floor(c.tree.position.x/chunkSize),z=Math.floor(c.tree.position.z/chunkSize),key=x+','+z;let chunk=chunks.get(key);if(!chunk){chunk={x,z,trees:[]};chunks.set(key,chunk);}chunk.trees.push(c);}
 function updateVisuals(dt,player){
  if(!player)return;windTime+=dt;detailTimer-=dt;
  if(detailTimer>0)return;detailTimer=.25;
  const maxDistance=92, maxDistanceSq=maxDistance*maxDistance;
  for(const chunk of chunks.values()){
   const minX=chunk.x*chunkSize,maxX=minX+chunkSize,minZ=chunk.z*chunkSize,maxZ=minZ+chunkSize;
   const dx=Math.max(minX-player.x,0,player.x-maxX),dz=Math.max(minZ-player.z,0,player.z-maxZ);
   const chunkNear=dx*dx+dz*dz<maxDistanceSq;
   for(const c of chunk.trees){
    if(c.tree.parent!==root||c.tree.userData.kind!=='tree')continue;
    const d2=chunkNear?(c.tree.position.x-player.x)**2+(c.tree.position.z-player.z)**2:Infinity;
    // Keep falling trees active and visible until the existing harvesting animation completes.
    const visible=d2<maxDistanceSq||!!c.tree.userData.falling;
    if(c.tree.visible!==visible)c.tree.visible=visible;
    if(!visible)continue;
    const d=Math.sqrt(d2),level=d<25?0:d<52?1:2;
    if(level!==c.level){c.level=level;c.leaves.geometry=[foliageGeo,mediumGeo,farGeo][level];}
    c.leaves.castShadow=d<24;
    if(d<30&&!c.tree.userData.falling)c.leaves.rotation.z=.012*Math.sin(windTime*1.4+c.phase);
   }
  }
 }
 function makeStump(tree){
  tree.remove(tree.userData.pivot);
  tree.userData={kind:'stump'};
  const cap=new THREE.Mesh(new THREE.CircleGeometry(.27,24),cutMat);
  cap.rotation.x=-Math.PI/2;
  cap.position.y=h+.002;
  tree.add(cap);
  for(const geometry of rings){
   const ring=new THREE.Mesh(geometry,ringMat);
   ring.rotation.x=-Math.PI/2;
   ring.position.y=h+.004;
   tree.add(ring);
  }
 }
 function finishFalls(){if(falling.length)step(TREE.fallDuration);}
 function step(dt){
 for(const [tree,s] of shaking){s.time+=dt;const t=Math.min(1,s.time/TREE.shakeDuration);tree.userData.pivot.quaternion.setFromAxisAngle(s.axis,TREE.shakeAngle*Math.sin(t*Math.PI*4)*(1-t));if(t===1)shaking.delete(tree);}
 for(let i=falling.length-1;i>=0;i--){const f=falling[i];f.time+=dt;const t=Math.min(1,f.time/TREE.fallDuration);const pivot=f.tree.userData.pivot;pivot.quaternion.setFromAxisAngle(f.axis,Math.PI/2*t*t+TREE.shakeAngle*Math.sin(t*12*Math.PI)*Math.max(0,1-t*5));if(t<1)continue;
 const {x,z}=f.tree.position;makeStump(f.tree);
 const angle=Math.atan2(-f.direction.z,f.direction.x);for(let j=0;j<TREE.logs;j++){const distance=.65+j*1.1;const limit=worldSize/2-.8;spawnLog(Math.max(-limit,Math.min(limit,x+f.direction.x*distance)),Math.max(-limit,Math.min(limit,z+f.direction.z*distance)),angle);}falling.splice(i,1);}
 }
 return {shake,fell,step,updateVisuals,makeStump,finishFalls,get falling(){return falling.length>0;}};
}
