export const TREE={health:100,logs:3,toolType:'axe'};
export function createTrees(THREE,root,worldSize,spawnLog){
 const falling=[];
 const trunkGeo=new THREE.CylinderGeometry(.19,.28,3,7),leafGeo=new THREE.ConeGeometry(1.2,2.7,7),trunkMat=new THREE.MeshLambertMaterial({color:0x79502d}),leafMat=new THREE.MeshLambertMaterial({color:0x365e30});
 function spawn(x,z){const tree=new THREE.Group();tree.position.set(x,0,z);tree.userData={kind:'tree',health:TREE.health};const trunk=new THREE.Mesh(trunkGeo,trunkMat);trunk.position.y=1.5;const crown=new THREE.Mesh(leafGeo,leafMat);crown.position.y=3.1;tree.add(trunk,crown);root.add(tree);}
 spawn(2,-5);spawn(-4,-6);let seed=9876;function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 for(let i=0;i<55;i++){const radius=i<25?25:worldSize/2-4;const x=(random()*2-1)*radius,z=(random()*2-1)*radius;if(Math.hypot(x,z)>7)spawn(x,z);}
 function fell(tree,player){if(tree.userData.falling)return;tree.userData.falling=true;const dx=tree.position.x-player.x,dz=tree.position.z-player.z;const direction=new THREE.Vector3(dx,0,dz);if(direction.lengthSq()<.0001)direction.set(0,0,-1);direction.normalize();const axis=new THREE.Vector3(direction.z,0,-direction.x);falling.push({tree,direction,axis,time:0});}
 function step(dt){for(let i=falling.length-1;i>=0;i--){const f=falling[i];f.time+=dt;const t=Math.min(1,f.time/1.1);f.tree.quaternion.setFromAxisAngle(f.axis,Math.PI/2*t*t);if(t<1)continue;const {x,z}=f.tree.position;root.remove(f.tree);const angle=Math.atan2(-f.direction.z,f.direction.x);for(let j=0;j<TREE.logs;j++){const distance=.65+j*1.1;const limit=worldSize/2-.8;spawnLog(Math.max(-limit,Math.min(limit,x+f.direction.x*distance)),Math.max(-limit,Math.min(limit,z+f.direction.z*distance)),angle);}falling.splice(i,1);}}
 return {fell,step};
}
