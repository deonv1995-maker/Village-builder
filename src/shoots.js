import {biomeAt} from './biomes.js?v=visual23';
import {buildingMaterial} from './building-materials.js?v=visual8';
export const SHOOT=Object.freeze({itemId:'stick',quantity:5,label:'Woody shoot'});
export function createShoots(THREE,root,worldSize){
 const stem=new THREE.CylinderGeometry(.012,.025,.85,7),leaf=new THREE.BufferGeometry(),wood=buildingMaterial(THREE,'bark'),green=buildingMaterial(THREE,'leaf');
 leaf.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,.065,.025,.045,.14,.045,0,.065,.025,-.045,.065,.045,0],3));leaf.setAttribute('uv',new THREE.Float32BufferAttribute([0,.5,.5,1,1,.5,.5,0,.5,.5],2));leaf.setIndex([0,1,4,1,2,4,2,3,4,3,0,4]);leaf.computeVertexNormals();green.side=THREE.DoubleSide;
 function spawn(x,z){const group=new THREE.Group();group.position.set(x,0,z);group.userData={...SHOOT};for(let i=0;i<SHOOT.quantity;i++){const a=i*Math.PI*2/SHOOT.quantity;const branch=new THREE.Group();branch.rotation.y=a;branch.rotation.z=.18+i*.075;branch.scale.setScalar(.8+.2*Math.abs(Math.sin(x+z+i*2)));const m=new THREE.Mesh(stem,wood);m.position.y=.425;branch.add(m);for(let j=0;j<7;j++){const l=new THREE.Mesh(leaf,green);l.position.set(0,.24+j*.09,0);l.rotation.y=j*2.4+i;l.rotation.z=.25*Math.sin(j*3+i);l.scale.setScalar(.8+.4*Math.sin(j*1.3+i)**2);branch.add(l);}group.add(branch);}root.add(group);}
 const occupied=(x,z)=>root.children.some(o=>Math.hypot(o.position.x-x,o.position.z-z)<(o.userData.kind==='tree'?1.5:1));
 let seed=7319;function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 for(const [x,z] of [[-2,-3],[3,-4]])if(!occupied(x,z))spawn(x,z);
 for(let i=0;i<100;i++){const radius=i<16?22:worldSize/2-3;const x=(random()*2-1)*radius,z=(random()*2-1)*radius;if(Math.hypot(x,z)>3&&!occupied(x,z)&&random()<.12+biomeAt(x,z).cover*.65)spawn(x,z);}
}
