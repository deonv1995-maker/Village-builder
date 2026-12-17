import {buildingMaterial} from './building-materials.js?v=visual8';
export const SHOOT=Object.freeze({itemId:'stick',quantity:5,label:'Woody shoot'});
export function createShoots(THREE,root,worldSize){
 const stem=new THREE.CylinderGeometry(.018,.035,.85,5),leaf=new THREE.SphereGeometry(.13,5,3),wood=buildingMaterial(THREE,'bark'),green=buildingMaterial(THREE,'leaf');
 function spawn(x,z){const group=new THREE.Group();group.position.set(x,0,z);group.userData={...SHOOT};for(let i=0;i<SHOOT.quantity;i++){const a=i*Math.PI*2/SHOOT.quantity;const branch=new THREE.Group();branch.rotation.y=a;branch.rotation.z=.28+i*.035;const m=new THREE.Mesh(stem,wood);m.position.y=.425;branch.add(m);for(const y of [.48,.76]){const l=new THREE.Mesh(leaf,green);l.position.set(.07,y,0);l.scale.set(1.3,.45,.8);branch.add(l);}group.add(branch);}root.add(group);}
 const occupied=(x,z)=>root.children.some(o=>Math.hypot(o.position.x-x,o.position.z-z)<(o.userData.kind==='tree'?1.5:1));
 let seed=7319;function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 for(const [x,z] of [[-2,-3],[3,-4]])if(!occupied(x,z))spawn(x,z);
 for(let i=0;i<32;i++){const radius=i<16?22:worldSize/2-3;const x=(random()*2-1)*radius,z=(random()*2-1)*radius;if(Math.hypot(x,z)>3&&!occupied(x,z))spawn(x,z);}
}
