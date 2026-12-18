import {buildingMaterial} from './building-materials.js?v=visual8';
import {ITEMS} from './items.js?v=0.0.18';
export const DIG_TARGETS=Object.freeze({
 clay:Object.freeze({name:'Clay deposit',steps:5,reward:'clay',eachDig:true,toolType:'shovel'}),
 stump:Object.freeze({name:'Tree stump',steps:3,reward:'log',eachDig:false,toolType:'shovel'})
});
export function createClayDeposits(THREE,root,worldSize){
 const geometry=new THREE.CylinderGeometry(.72,.86,.13,17,2),material=buildingMaterial(THREE,'soil');const p=geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=.88+.12*Math.sin(x*13+z*9);p.setXYZ(i,x*f,y+.018*Math.sin(x*21+z*17),z*f);}geometry.computeVertexNormals();material.color.setHex(0xa57558);
 function spawn(x,z){const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,.065,z);mesh.userData={kind:'clay'};root.add(mesh);}
 spawn(4,-3);spawn(-5,-3);let seed=4157;function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 for(let i=0;i<35;i++){const radius=i<15?20:worldSize/2-3;const x=(random()*2-1)*radius,z=(random()*2-1)*radius;if(Math.hypot(x,z)>6)spawn(x,z);}
}
export function dig(target,inventory){
 const def=DIG_TARGETS[target.userData.kind];if(!def)return {ok:false};
 const remaining=target.userData.digsRemaining??def.steps;if(remaining<=0)return {ok:false};
 const reward=def.eachDig||remaining===1?ITEMS[def.reward]:null;
 if(reward&&!inventory.add(reward))return {ok:false,full:true};
 target.userData.digsRemaining=remaining-1;
 return {ok:true,done:remaining===1,reward};
}
