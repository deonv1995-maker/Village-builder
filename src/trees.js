export const TREE={health:100,logs:3,toolType:'axe'};
export function createTrees(THREE,root,worldSize){
 const trunkGeo=new THREE.CylinderGeometry(.19,.28,3,7),leafGeo=new THREE.ConeGeometry(1.2,2.7,7),trunkMat=new THREE.MeshLambertMaterial({color:0x79502d}),leafMat=new THREE.MeshLambertMaterial({color:0x365e30});
 function spawn(x,z){const tree=new THREE.Group();tree.position.set(x,0,z);tree.userData={kind:'tree',health:TREE.health};const trunk=new THREE.Mesh(trunkGeo,trunkMat);trunk.position.y=1.5;const crown=new THREE.Mesh(leafGeo,leafMat);crown.position.y=3.1;tree.add(trunk,crown);root.add(tree);}
 spawn(2,-5);spawn(-4,-6);let seed=9876;function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 for(let i=0;i<55;i++){const radius=i<25?25:worldSize/2-4;const x=(random()*2-1)*radius,z=(random()*2-1)*radius;if(Math.hypot(x,z)>7)spawn(x,z);}
}
