import {heightAt} from './terrain.js?v=visual8';
import {waterAt} from './water.js?v=visual8';
import {addNameplate} from './building-actions.js?v=0.0.46';
import {foundationPlan,addFoundation} from './foundation.js?v=visual8';
import {BUILDINGS,currentStage,sectionVisible} from './building-definitions.js?v=0.0.45';
import {createHouseModel} from './house-model.js?v=visual15';
import {ITEMS} from './items.js?v=0.0.46';
export function createConstruction(THREE,scene,camera,resources,inventory,equipment,worldSize,onBuild,collision){
 const model=createHouseModel(THREE),root=new THREE.Group();scene.add(root);const houses=[],ray=new THREE.Raycaster(),center=new THREE.Vector2(),bounds=new THREE.Box3(),objectBounds=new THREE.Box3();let plan=null,ghost=null,valid=false,last=-Infinity,foundation=null,previewBase=null,previewKey='';
 const hud=document.querySelector('#placement'),label=document.querySelector('#placement-label');
 function cancel(){if(ghost){scene.remove(ghost);ghost.traverse(o=>{if(o.geometry){o.geometry.dispose();o.material.dispose();}});}ghost=null;plan=null;previewBase=null;previewKey='';hud.hidden=true;}
 function begin(id){cancel();plan=BUILDINGS[id];if(!plan)return;ghost=new THREE.Group();const mat=new THREE.MeshBasicMaterial({color:0x66dd88,transparent:true,opacity:.35,depthWrite:false});const floor=new THREE.Mesh(new THREE.BoxGeometry(plan.width,.08,plan.depth),mat);floor.position.y=.04;ghost.add(floor);const edges=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(plan.width,3.7,plan.depth)),new THREE.LineBasicMaterial({color:0x66dd88}));edges.position.y=1.85;ghost.add(edges);scene.add(ghost);hud.hidden=false;}
 function syncVisibility(){const hammer=equipment.active?.toolType==='hammer';for(const state of houses){const stage=currentStage(state.sections);for(const s of state.sections)s.group.visible=sectionVisible(s,stage,hammer);}}
 function update(paused){syncVisibility();if(!plan)return;ghost.visible=!paused;hud.hidden=paused;if(paused)return;const yaw=camera.rotation.y;ghost.position.set(Math.round(camera.position.x-Math.sin(yaw)*5),0,Math.round(camera.position.z-Math.cos(yaw)*5));ghost.rotation.y=Math.round(yaw/(Math.PI/2))*Math.PI/2;const key=[ghost.position.x,ghost.position.z,ghost.rotation.y].join(',');if(key!==previewKey){previewKey=key;foundation=foundationPlan(ghost.position.x,ghost.position.z,ghost.rotation.y,plan.width,plan.depth);if(previewBase){ghost.remove(previewBase);const materials=new Set();previewBase.traverse(m=>{if(m.isMesh){m.geometry.dispose();materials.add(m.material);}});materials.forEach(m=>m.dispose());}previewBase=new THREE.Group();addFoundation(THREE,previewBase,foundation,plan.width,plan.depth);previewBase.traverse(m=>{if(m.isMesh){m.material.transparent=true;m.material.opacity=.35;m.material.depthWrite=false;}});ghost.add(previewBase);if(plan.id==='woodcutting'){const marker=new THREE.Mesh(new THREE.BoxGeometry(1,.65,1),new THREE.MeshBasicMaterial({color:0x66dd88,transparent:true,opacity:.35}));marker.position.set(-1.4,.325,3.7);previewBase.add(marker);}}ghost.position.y=foundation.base;ghost.updateMatrixWorld(true);bounds.setFromObject(ghost);const work=ghost.localToWorld(new THREE.Vector3(-1.4,0,3.7));if(plan.id==='woodcutting'){bounds.expandByPoint(new THREE.Vector3(work.x-.5,heightAt(work.x,work.z),work.z-.5));bounds.expandByPoint(new THREE.Vector3(work.x+.5,heightAt(work.x,work.z)+1.2,work.z+.5));}valid=foundation.valid&&(plan.id!=='woodcutting'||!waterAt(work.x,work.z))&&bounds.min.x>-worldSize/2&&bounds.max.x<worldSize/2&&bounds.min.z>-worldSize/2&&bounds.max.z<worldSize/2&&!bounds.containsPoint(camera.position);
 if(valid){
  const overlaps=(minX,maxX,minZ,maxZ)=>bounds.min.x<maxX&&bounds.max.x>minX&&bounds.min.z<maxZ&&bounds.max.z>minZ;
  // Check trunks and deposits near ground level. Canopies and loose pickups can overhang a site.
  const blocked=resources.root.children.some(obj=>{
   const {kind}=obj.userData;
   const radius=kind==='tree'?.48:kind==='stump'?.32:kind==='clay'?.85:0;
   const {x,z}=obj.position;
   return radius>0&&overlaps(x-radius,x+radius,z-radius,z+radius);
  });
  valid=!blocked&&root.children.every(obj=>{
   if(!obj.isGroup)return true;
   objectBounds.setFromObject(obj);
   return !overlaps(objectBounds.min.x,objectBounds.max.x,objectBounds.min.z,objectBounds.max.z);
  });
 }
 ghost.traverse(m=>{if(m.material)m.material.color.setHex(valid?0x66dd88:0xff6666);});label.textContent=valid?'Tap right to place '+plan.name:!foundation.valid?'Water or entrance too steep':'Clear the building area';}
 function createSite(definition,x,z,yaw){
  const base=foundationPlan(x,z,yaw,definition.width,definition.depth);
  const house=new THREE.Group();
  house.position.set(x,base.base,z);
  house.rotation.y=yaw;
  const state={definition,house,sections:[],complete:false};
  for(const def of definition.sections){
   const group=model.section(def.id,definition.id);
   if(def.id==='floor')addFoundation(THREE,group,base,definition.width,definition.depth);
   model.preview(group);
   const section={def,group,state,built:false};
   group.userData.section=section;
   house.add(group);
   state.sections.push(section);
  }
  root.add(house);
  house.updateMatrixWorld(true);
  houses.push(state);
  return state;
 }
 function place(){
  if(!plan)return false;
  update(false);
  if(!valid)return true;
  createSite(plan,ghost.position.x,ghost.position.z,ghost.rotation.y);
  syncVisibility();
  cancel();
  return true;
 }
 function furnitureFor(state){
  const furniture=model.furnish(state.definition.id);
  state.house.add(furniture);
  state.house.updateMatrixWorld(true);
  furniture.traverse(o=>{
   if(o.userData.choppingBlock){
    const p=o.getWorldPosition(new THREE.Vector3());
    o.position.y=heightAt(p.x,p.z)-state.house.position.y;
   }
  });
  return furniture;
 }
 function solidify(section){
  section.built=true;
  model.solid(section.group);
  if(section.def.id==='floor')collision.addSurface(section.group);
  else collision.add(section.group);
 }
 function complete(state,furniture){
  state.complete=true;
  state.house.add(furniture);
  state.house.updateMatrixWorld(true);
  furniture.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  collision.add(furniture);
  addNameplate(THREE,state);
 }
 function snapshot(){
  return houses.map(({definition,house,sections,name})=>({
   type:definition.id,x:house.position.x,z:house.position.z,yaw:house.rotation.y,
   built:sections.filter(section=>section.built).map(section=>section.def.id),name
  }));
 }
 function restore(saved){
  for(const entry of saved){
   if(!Object.hasOwn(BUILDINGS,entry.type)||!Array.isArray(entry.built))continue;
   if(![entry.x,entry.z,entry.yaw].every(Number.isFinite))continue;
   const state=createSite(BUILDINGS[entry.type],entry.x,entry.z,entry.yaw);
   for(const section of state.sections)if(entry.built.includes(section.def.id))solidify(section);
   if(state.sections.every(section=>section.built)){
    complete(state,furnitureFor(state));
    if(entry.name)state.rename(entry.name);
   }
  }
  syncVisibility();
 }
 function target(){syncVisibility();if(equipment.active?.toolType!=='hammer')return null;camera.updateMatrixWorld(true);root.updateMatrixWorld(true);ray.far=2.5;ray.setFromCamera(center,camera);for(const hit of ray.intersectObjects(root.children,true)){let obj=hit.object;while(obj&&!obj.userData.section)obj=obj.parent;const s=obj?.userData.section;if(!s)return null;if(!s.group.visible)continue;if(s.built)return null;const ready=s.def.stage===currentStage(s.state.sections);if(!ready)continue;return {section:s,distance:hit.distance,ready};}return null;}
 function nearbySite(){
  let closest=null, distance=5.5;
  for(const state of houses){
   if(state.complete)continue;
   const length=Math.hypot(camera.position.x-state.house.position.x,camera.position.z-state.house.position.z);
   if(length<distance){closest=state;distance=length;}
  }
  return closest;
 }
 function buildingHelp(){
  const state=nearbySite();
  if(!state)return null;
  const stage=currentStage(state.sections);
  const section=state.sections.find(s=>!s.built&&s.def.stage===stage);
  return {label:state.definition.name+' · '+section.def.name,
   materials:Object.entries(section.def.costs).map(([id,n])=>ITEMS[id].name+' '+inventory.count(id)+'/'+n).join(' · '),
   work:()=>build({section})};
 }
 function describe(t){return t.section.def.name+' · '+(!t.ready?'Build earlier stages first':equipment.active?.toolType!=='hammer'?'Equip hammer':Object.entries(t.section.def.costs).map(([id,n])=>ITEMS[id].name+' '+inventory.count(id)+'/'+n).join(' · '));}
 function build(t){
  const section=t.section,state=section.state;
  if(section.built||section.def.stage!==currentStage(state.sections))return 'Build earlier stages first';
  const tool=equipment.active;
  if(tool?.toolType!=='hammer')return 'Equip a wooden hammer';
  if(performance.now()-last<300)return '';
  if(Object.entries(section.def.costs).some(([id,n])=>inventory.count(id)<n))return 'Not enough materials';
  const finishing=state.sections.every(s=>s===section||s.built);
  const furniture=finishing?furnitureFor(state):null;
  const blocked=(section.def.id!=='floor'&&collision.intersects(section.group,camera.position))||
   (furniture&&collision.intersects(furniture,camera.position));
  if(furniture)state.house.remove(furniture);
  if(blocked)return 'Move clear of construction';
  if(!inventory.consume(section.def.costs))return 'Not enough materials';
  last=performance.now();
  solidify(section);
  onBuild();
  if(furniture)complete(state,furniture);
  let message=state.complete?state.definition.name+' complete':section.def.name+' built';
  if(equipment.wear(ITEMS[tool.id].wear))message+=' · Hammer broke';
  syncVisibility();
  return message;
 }
 document.querySelector('#placement-cancel').addEventListener('click',cancel);
 return {begin,cancel,update,place,target,describe,build,snapshot,restore,buildingHelp,get buildings(){return houses;},get placing(){return !!plan;},root};
}
