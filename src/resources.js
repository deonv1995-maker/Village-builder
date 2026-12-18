import {createUnderstory} from './understory.js?v=performance38';
import {biomeAt} from './biomes.js?v=visual23';
import {createToolModel} from './tool-model.js?v=0.0.49';
import {woodBounds,stepWood} from './wood-physics.js?v=0.0.48';
import {meatVisuals} from './food-model.js?v=visual18';
import {buildingMaterial} from './building-materials.js?v=visual8';
import {waterAt} from './water.js?v=visual8';
import {heightAt} from './terrain.js?v=visual9';
import {ITEMS} from './items.js?v=0.0.50';
import {createTrees} from './trees.js?v=bark47';
import {createClayDeposits} from './excavation.js?v=visual16';
import {createShoots} from './shoots.js?v=visual23';
export function createResources(THREE,scene,worldSize){
 const root=new THREE.Group();scene.add(root);
 // Shared deterministic geometry variants; no changes to resource placement or yields.
 function rock(seed){const g=new THREE.IcosahedronGeometry(.24,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=.88+.18*Math.sin(x*31+y*19+z*23+seed*2.1)+.07*Math.sin(x*67-z*43+seed);p.setXYZ(i,x*f*(.8+.12*(seed%4)),Math.max(-.13,Math.min(.15+seed*.008,y*f)),z*f*(1.1-.04*seed));}g.computeVertexNormals();return g;}
 function twig(seed){const p=[],uv=[],points=Array.from({length:9},(_,i)=>{const t=i/8;return new THREE.Vector3((t-.5)*.65,.012*Math.sin(t*8+seed),.065*Math.sin(t*4+seed));});function tube(pts,r){const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),12,r,7,false),v=g.attributes.position,u=g.attributes.uv,idx=g.index;for(let i=0;i<idx.count;i++){const j=idx.getX(i);p.push(v.getX(j),v.getY(j),v.getZ(j));uv.push(u.getX(j),u.getY(j));}g.dispose();}tube(points,.024);const q=points[3+seed%3];tube([q.clone(),q.clone().add(new THREE.Vector3(.09,.025,.09)),q.clone().add(new THREE.Vector3(.19,.012,.15))],.012);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;}
 function logGeometry(){const g=new THREE.CylinderGeometry(.18,.20,1.05,14,5),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+.09*Math.sin(Math.atan2(z,x)*5+y*7);p.setXYZ(i,x*f,y,z*f);}g.computeVertexNormals();return g;}
 const variants={stone:Array.from({length:8},(_,i)=>rock(i)),stick:Array.from({length:8},(_,i)=>twig(i))};
 const food=meatVisuals(THREE);
 const geometries={plank:new THREE.BoxGeometry(.23,.065,1.25),firewood:new THREE.BoxGeometry(.16,.14,.46),meat:food.geometry,stone:new THREE.IcosahedronGeometry(.24,1),stick:new THREE.BoxGeometry(.65,.09,.12),grass:grassGeometry(THREE),log:logGeometry(),arrow:new THREE.BoxGeometry(.035,.035,.65)};
 const materials=Object.fromEntries(Object.values(ITEMS).filter(d=>geometries[d.id]).map(d=>[d.id,(['stone','stick','grass','log','plank','firewood'].includes(d.id)?buildingMaterial(THREE,({stone:'rock',stick:'bark',grass:'leaf',log:'bark',plank:'wood',firewood:'wood'})[d.id]):new THREE.MeshLambertMaterial({color:d.color}))]));
 materials.meat=food.raw;
 materials.arrow=materials.stick;
 materials.grass=materials.grass.clone();materials.grass.side=THREE.DoubleSide;const dryGrass=materials.grass.clone();dryGrass.color.setHex(0xb4a16a);const endWood=buildingMaterial(THREE,'wall');materials.log=[materials.log,endWood,endWood];
 function grassGeometry(T){const p=[],uv=[];for(let i=0;i<25;i++){const a=i*2.39996,x=Math.cos(a),z=Math.sin(a),h=.14+(i%9)*.035,w=.009+(i%4)*.003;const rows=[];for(let j=0;j<4;j++){const t=j/3,r=.035+.19*t*t,k=w*(1-t*.96);rows.push([[x*r-z*k,h*t-.24,z*r+x*k],[x*r+z*k,h*t-.24,z*r-x*k]]);}for(let j=0;j<3;j++){for(const [r,k] of [[j,0],[j,1],[j+1,0],[j,1],[j+1,1],[j+1,0]]){p.push(...rows[r][k]);uv.push(k,r/3);}}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;}
 function spawn(id,x,z,angle=0){
 const variant=Math.floor(Math.abs(Math.sin(x*17.3+z*31.7)*43758.5453)%1*8);const mesh=new THREE.Mesh(variants[id]?.[variant]||geometries[id],id==='grass'&&biomeAt(x,z).dry>.35?dryGrass:materials[id]);mesh.position.set(x,heightAt(x,z)+(id==='stone'?.14:id==='stick'?.055:id==='log'?.20:.24),z);mesh.rotation.y=angle;if(id==='log'){mesh.rotation.order='YXZ';mesh.rotation.z=Math.PI/2;}if(id==='grass')mesh.scale.set(.8+variant*.06,1,.8+variant*.06);if(id==='stick')mesh.scale.setScalar(.85+variant*.04);if(id==='stone')mesh.scale.set(.85+variant*.045,.65+variant*.025,.8+variant*.035);if(id==='meat'){mesh.scale.set(.17,.22,.15);mesh.rotation.x=Math.PI/2;}mesh.userData.itemId=id;root.add(mesh);return mesh;
 }
 const ids=['stone','stick','grass'];
 // Starter resources are close to the initial camera; remaining resources are spread across the plane.
 ids.forEach((id,i)=>spawn(id,(i-1)*.85,-2.2,i));
 let seed=12345;function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 for(let i=0;i<150;i++){const radius=i<60?18:worldSize/2-3;const x=(random()*2-1)*radius,z=(random()*2-1)*radius;if(Math.hypot(x,z)<3||waterAt(x,z))continue;const b=biomeAt(x,z),id=i<30?ids[i%3]:random()<.22+b.dry*.5?'stone':random()<.25+b.cover*.35?'stick':'grass';spawn(id,x,z,random()*Math.PI*2);}
 const trees=createTrees(THREE,root,worldSize,(x,z,angle)=>spawn('log',x,z,angle));
 createClayDeposits(THREE,root,worldSize);
 createShoots(THREE,root,worldSize);
 for(const obj of root.children)if(obj.userData.kind||obj.userData.quantity)obj.position.y+=heightAt(obj.position.x,obj.position.z);
 for(const obj of [...root.children])if(waterAt(obj.position.x,obj.position.z))root.remove(obj);
 createUnderstory(THREE,scene,root,worldSize);
 const natural=root.children.slice();
 const naturalSet=new Set(natural);
 function snapshot(){
  trees.finishFalls();
  const changed=[];
  natural.forEach((object,index)=>{
   const {kind,health,digsRemaining,harvested}=object.userData;
   if(object.parent!==root)changed.push({index,removed:true});
   else if(kind==='stump'||health<100||digsRemaining!==undefined||harvested){
    changed.push({index,kind,health,digsRemaining,harvested});
   }
  });
  const dropped=root.children.filter(o=>!naturalSet.has(o)&&o.userData.itemId).map(o=>({
   id:o.userData.itemId,tool:o.userData.toolInstance,quantity:o.userData.quantity,
   position:o.position.toArray(),rotation:o.rotation.toArray()
  }));
  return {changed,dropped};
 }
 function restore(saved){
  for(const row of saved?.changed??[]){
   const object=natural[row.index];
   if(!object)continue;
   if(row.removed||row.harvested){api.remove(object);continue;}
   if(row.kind==='stump'&&object.userData.kind==='tree')trees.makeStump(object);
   if(row.health!==undefined)object.userData.health=row.health;
   if(row.digsRemaining!==undefined)object.userData.digsRemaining=row.digsRemaining;
  }
  for(const row of saved?.dropped??[]){
   if(!row.position?.slice(0,3).every(Number.isFinite))continue;
   const [x,,z]=row.position;
   if(row.tool&&Object.hasOwn(ITEMS,row.tool.id))api.dropTool(row.tool,x,z);
   else if(Object.hasOwn(geometries,row.id))spawn(row.id,x,z);
   else continue;
   const object=root.children.at(-1);
   object.position.fromArray(row.position);
   if(row.rotation)object.rotation.fromArray(row.rotation);
   if(row.quantity)object.userData.quantity=row.quantity;
  }
 }
 function registerTool(item,g){g.userData={itemId:item.id,toolInstance:item,label:item.name+' '+item.durability+'/'+item.maxDurability};root.attach(g);}
 const falling=[];function spawnProcessed(id,p,count){for(let i=0;i<count;i++){const a=i*Math.PI*2/count+.4;spawn(id,p.x,p.z,a);const m=root.children[root.children.length-1];m.position.copy(p);m.position.x+=Math.cos(a)*.12;m.position.z+=Math.sin(a)*.12;m.position.y+=i*.12;m.castShadow=true;m.receiveShadow=true;falling.push({m,e:woodBounds(m),vx:Math.cos(a)*1.1,vz:Math.sin(a)*1.1,vy:.8});}}function step(dt,surface=heightAt,player){trees.step(dt);trees.updateVisuals(dt,player);for(let i=falling.length-1;i>=0;i--)if(falling[i].m.parent!==root)falling.splice(i,1);stepWood(falling,dt,surface);}const api={root,snapshot,restore,get falling(){return trees.falling;},registerTool,registerArrow(g){g.userData={itemId:'arrow'};root.attach(g);},spawnProcessed,dropTool(item,x,z){const g=new THREE.Group(),model=createToolModel(THREE,item.id);g.add(model);model.rotation.x=Math.PI/2;g.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(g);model.position.sub(bounds.getCenter(new THREE.Vector3()));model.position.y+=(bounds.max.y-bounds.min.y)/2;g.position.set(x,heightAt(x,z)+.025,z);registerTool(item,g);},spawnMeat(x,z,quantity){spawn('meat',x,z);const m=root.children[root.children.length-1];m.userData.quantity=quantity;m.userData.label='Raw meat';m.position.y=heightAt(x,z)+.085;},remove(mesh){if(mesh.userData.harvestedGeometry){mesh.geometry=mesh.userData.harvestedGeometry;delete mesh.userData.itemId;delete mesh.userData.quantity;delete mesh.userData.harvestedGeometry;mesh.userData.harvested=true;return;}root.remove(mesh);},shake:trees.shake,fell:trees.fell,step};return api;
}
