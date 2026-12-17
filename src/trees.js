import {buildingMaterial} from './building-materials.js?v=visual8';
export const TREE={health:100,logs:3,toolType:'axe',stumpHeight:.32,shakeDuration:.24,shakeAngle:.035,fallDuration:1.1};
export function createTrees(THREE,root,worldSize,spawnLog){
 const falling=[],shaking=new Map();
 const h=TREE.stumpHeight;
 const trunkGeo=new THREE.CylinderGeometry(.19,.27,3-h,12),leafGeo=new THREE.IcosahedronGeometry(1,1),trunkMat=buildingMaterial(THREE,'bark'),leafMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1});
 const branchGeo=new THREE.CylinderGeometry(.035,.095,1,7);
 const foliageGeo=new THREE.IcosahedronGeometry(1,1);
 const stumpGeo=new THREE.CylinderGeometry(.27,.28,h,9),cutMat=new THREE.MeshLambertMaterial({color:0xc5a06a}),ringMat=new THREE.MeshLambertMaterial({color:0x987345});
 const rings=[.09,.17,.23].map(radius=>new THREE.RingGeometry(radius-.008,radius,24));
 function spawn(x,z){
 const tree=new THREE.Group();tree.position.set(x,0,z);tree.userData={kind:'tree',health:TREE.health};
 const base=new THREE.Mesh(stumpGeo,trunkMat);base.position.y=h/2;
 const pivot=new THREE.Group();pivot.position.y=h;const trunk=new THREE.Mesh(trunkGeo,trunkMat);trunk.position.y=(3-h)/2;pivot.add(trunk);const phase=Math.sin(x*13.7+z*7.1)*6.28;
 const leaves=new THREE.InstancedMesh(foliageGeo,leafMat,25),dummy=new THREE.Object3D(),color=new THREE.Color();
 for(let i=0;i<5;i++){const a=phase+i*2.39996,dx=Math.cos(a),dz=Math.sin(a),start=new THREE.Vector3(0,1.65+i*.12,0),end=new THREE.Vector3(dx*.85,2.75+i*.10,dz*.85);const branch=new THREE.Mesh(branchGeo,trunkMat);branch.position.copy(start).add(end).multiplyScalar(.5);const dir=end.clone().sub(start);branch.scale.y=dir.length();branch.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());pivot.add(branch);
 for(let j=0;j<5;j++){const angle=a+j*2.4,k=i*5+j;dummy.position.set(end.x+Math.cos(angle)*.38,end.y+.25+(j%3)*.22,end.z+Math.sin(angle)*.38);dummy.scale.set(.48+(j%3)*.12,.48+(j%2)*.18,.55);dummy.rotation.set(j*.3,angle,i*.2);dummy.updateMatrix();leaves.setMatrixAt(k,dummy.matrix);color.setHSL(.24+(k%5)*.009,.35+(k%3)*.06,.24+(k%4)*.035);leaves.setColorAt(k,color);}}
 leaves.instanceMatrix.needsUpdate=true;leaves.instanceColor.needsUpdate=true;pivot.add(leaves);tree.add(base,pivot);tree.userData.pivot=pivot;root.add(tree);
 }
 spawn(2,-5);spawn(-4,-6);let seed=9876;function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 for(let i=0;i<55;i++){const radius=i<25?25:worldSize/2-4;const x=(random()*2-1)*radius,z=(random()*2-1)*radius;if(Math.hypot(x,z)>7)spawn(x,z);}
 function directionFrom(tree,player){const direction=new THREE.Vector3(tree.position.x-player.x,0,tree.position.z-player.z);if(direction.lengthSq()<.0001)direction.set(0,0,-1);return direction.normalize();}
 function axisFor(direction){return new THREE.Vector3(direction.z,0,-direction.x);}
 function shake(tree,player){if(tree.userData.falling)return;shaking.set(tree,{axis:axisFor(directionFrom(tree,player)),time:0});}
 function fell(tree,player){if(tree.userData.falling)return;shaking.delete(tree);tree.userData.falling=true;const direction=directionFrom(tree,player);falling.push({tree,direction,axis:axisFor(direction),time:0,initial:tree.userData.pivot.quaternion.clone()});}
 function step(dt){
 for(const [tree,s] of shaking){s.time+=dt;const t=Math.min(1,s.time/TREE.shakeDuration);tree.userData.pivot.quaternion.setFromAxisAngle(s.axis,TREE.shakeAngle*Math.sin(t*Math.PI*4)*(1-t));if(t===1)shaking.delete(tree);}
 for(let i=falling.length-1;i>=0;i--){const f=falling[i];f.time+=dt;const t=Math.min(1,f.time/TREE.fallDuration);const pivot=f.tree.userData.pivot;pivot.quaternion.setFromAxisAngle(f.axis,Math.PI/2*t*t+TREE.shakeAngle*Math.sin(t*12*Math.PI)*Math.max(0,1-t*5));if(t<1)continue;
 const {x,z}=f.tree.position;f.tree.remove(pivot);f.tree.userData={kind:'stump'};
 const cap=new THREE.Mesh(new THREE.CircleGeometry(.27,24),cutMat);cap.rotation.x=-Math.PI/2;cap.position.y=h+.002;f.tree.add(cap);
 for(const geometry of rings){const ring=new THREE.Mesh(geometry,ringMat);ring.rotation.x=-Math.PI/2;ring.position.y=h+.004;f.tree.add(ring);}
 const angle=Math.atan2(-f.direction.z,f.direction.x);for(let j=0;j<TREE.logs;j++){const distance=.65+j*1.1;const limit=worldSize/2-.8;spawnLog(Math.max(-limit,Math.min(limit,x+f.direction.x*distance)),Math.max(-limit,Math.min(limit,z+f.direction.z*distance)),angle);}falling.splice(i,1);}
 }
 return {shake,fell,step};
}
