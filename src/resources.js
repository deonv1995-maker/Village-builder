import {meatVisuals} from './food-model.js?v=visual18';
import {buildingMaterial} from './building-materials.js?v=visual8';
import {waterAt} from './water.js?v=visual8';
import {heightAt} from './terrain.js?v=visual9';
import {ITEMS} from './items.js?v=0.0.47';
import {createTrees} from './trees.js?v=visual17';
import {createClayDeposits} from './excavation.js?v=visual16';
import {createShoots} from './shoots.js?v=visual16';
export function createResources(THREE,scene,worldSize){
 const root=new THREE.Group();scene.add(root);
 // Shared deterministic geometry variants; no changes to resource placement or yields.
 function rock(seed){const g=new THREE.IcosahedronGeometry(.24,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=.88+.18*Math.sin(x*31+y*19+z*23+seed*2.1)+.07*Math.sin(x*67-z*43+seed);p.setXYZ(i,x*f,Math.max(-.13,y*f),z*f);}g.computeVertexNormals();return g;}
 function twig(seed){const points=Array.from({length:7},(_,i)=>{const t=i/6;return new THREE.Vector3((t-.5)*.65,.012*Math.sin(t*8+seed),.065*Math.sin(t*4+seed));});const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),12,.028,7,false),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);p.setXYZ(i,x,y*(.8+.2*Math.sin(x*17+seed)),z);}g.computeVertexNormals();return g;}
 const variants={stone:Array.from({length:8},(_,i)=>rock(i)),stick:Array.from({length:8},(_,i)=>twig(i))};
 const food=meatVisuals(THREE);
 const geometries={plank:new THREE.BoxGeometry(.23,.065,1.25),firewood:new THREE.BoxGeometry(.16,.14,.46),meat:food.geometry,stone:new THREE.IcosahedronGeometry(.24,1),stick:new THREE.BoxGeometry(.65,.09,.12),grass:grassGeometry(THREE),log:new THREE.CylinderGeometry(.18,.20,1.05,9)};
 const materials=Object.fromEntries(Object.values(ITEMS).filter(d=>geometries[d.id]).map(d=>[d.id,(['stone','stick','grass','log','plank','firewood'].includes(d.id)?buildingMaterial(THREE,({stone:'rock',stick:'bark',grass:'leaf',log:'bark',plank:'wood',firewood:'wood'})[d.id]):new THREE.MeshLambertMaterial({color:d.color}))]));
 materials.meat=food.raw;
 materials.grass.side=THREE.DoubleSide;
 function grassGeometry(T){const p=[],uv=[];for(let i=0;i<19;i++){const a=i*2.39996,x=Math.cos(a),z=Math.sin(a),h=.18+(i%7)*.045,w=.013+(i%3)*.004;const base=[x*.045,-.24,z*.045],tip=[x*.16,h-.24,z*.16];p.push(base[0]-z*w,base[1],base[2]+x*w,base[0]+z*w,base[1],base[2]-x*w,...tip);uv.push(0,0,1,0,.5,1);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;}
 function spawn(id,x,z,angle=0){
 const variant=Math.floor(Math.abs(Math.sin(x*17.3+z*31.7)*43758.5453)%1*8);const mesh=new THREE.Mesh(variants[id]?.[variant]||geometries[id],materials[id]);mesh.position.set(x,heightAt(x,z)+(id==='stone'?.14:id==='stick'?.055:id==='log'?.20:.24),z);mesh.rotation.y=angle;if(id==='log'){mesh.rotation.order='YXZ';mesh.rotation.z=Math.PI/2;}if(id==='stone')mesh.scale.set(.85+variant*.045,.65+variant*.025,.8+variant*.035);if(id==='meat'){mesh.scale.set(.17,.22,.15);mesh.rotation.x=Math.PI/2;}mesh.userData.itemId=id;root.add(mesh);
 }
 const ids=['stone','stick','grass'];
 // Starter resources are close to the initial camera; remaining resources are spread across the plane.
 ids.forEach((id,i)=>spawn(id,(i-1)*.85,-2.2,i));
 let seed=12345;function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 for(let i=0;i<150;i++){const radius=i<60?18:worldSize/2-3;const x=(random()*2-1)*radius,z=(random()*2-1)*radius;if(Math.hypot(x,z)<3)continue;spawn(ids[i%ids.length],x,z,random()*Math.PI*2);}
 const trees=createTrees(THREE,root,worldSize,(x,z,angle)=>spawn('log',x,z,angle));
 createClayDeposits(THREE,root,worldSize);
 createShoots(THREE,root,worldSize);
 for(const obj of root.children)if(obj.userData.kind||obj.userData.quantity)obj.position.y+=heightAt(obj.position.x,obj.position.z);
 for(const obj of [...root.children])if(waterAt(obj.position.x,obj.position.z))root.remove(obj);
 function registerTool(item,g){g.userData={itemId:item.id,toolInstance:item,label:item.name+' '+item.durability+'/'+item.maxDurability};root.attach(g);}
 const falling=[];function spawnProcessed(id,p,count){for(let i=0;i<count;i++){const a=i*Math.PI*2/count+.4;spawn(id,p.x,p.z,a);const m=root.children[root.children.length-1];m.position.copy(p);falling.push({m,vx:Math.cos(a)*1.1,vz:Math.sin(a)*1.1,vy:.8});}}function step(dt,surface=heightAt){trees.step(dt);for(let i=falling.length-1;i>=0;i--){const f=falling[i];if(f.m.parent!==root){falling.splice(i,1);continue;}f.vy-=9.81*dt;f.m.position.x+=f.vx*dt;f.m.position.z+=f.vz*dt;f.m.position.y+=f.vy*dt;f.m.rotation.x+=dt*3;const h=surface(f.m.position.x,f.m.position.z)+(f.m.userData.itemId==='plank'?.035:.08);if(f.m.position.y<=h){f.m.position.y=h;f.m.rotation.x=0;falling.splice(i,1);}}}return {root,registerTool,registerArrow(g){g.userData={itemId:'arrow'};root.attach(g);},spawnProcessed,dropTool(item,x,z){const g=new THREE.Group();const wood=new THREE.MeshLambertMaterial({color:0x79502d});if(item.id==='bow'){const points=Array.from({length:13},(_,i)=>{const y=(i/12-.5)*.9;return new THREE.Vector3(Math.sin(i/12*Math.PI)*.23,y,0);});g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),12,.022,5,false),wood));g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([points[0],points[12]]),new THREE.LineBasicMaterial({color:0xd1c3a2})));g.rotation.x=Math.PI/2;g.position.set(x,heightAt(x,z)+.12,z);registerTool(item,g);return;}const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,item.id==='spear'?1.4:.65,6),wood);g.add(shaft);if(item.id==='spear'){const tip=new THREE.Mesh(new THREE.ConeGeometry(.045,.22,6),wood);tip.position.y=.8;g.add(tip);}else if(item.id==='torch'){const head=new THREE.Mesh(new THREE.CylinderGeometry(.065,.045,.16,8),new THREE.MeshLambertMaterial({color:0x49392b}));head.position.y=.32;g.add(head);}else{const head=new THREE.Mesh(new THREE.BoxGeometry(.25,.15,.12),new THREE.MeshLambertMaterial({color:item.id==='axe'?0x888b88:0x79502d}));head.position.y=.28;g.add(head);}g.rotation.z=Math.PI/2;g.position.set(x,heightAt(x,z)+.12,z);registerTool(item,g);},spawnMeat(x,z,quantity){spawn('meat',x,z);const m=root.children[root.children.length-1];m.userData.quantity=quantity;m.userData.label='Raw meat';m.position.y=heightAt(x,z)+.085;},remove(mesh){root.remove(mesh);},shake:trees.shake,fell:trees.fell,step};
}
