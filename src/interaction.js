import {ITEMS} from './items.js?v=0.0.41';
import {TREE} from './trees.js?v=0.0.16';
import {DIG_TARGETS,dig} from './excavation.js?v=0.0.18';
export function createInteraction(THREE,scene,camera,resources,inventory,equipment,{range=2.5,onChop=()=>{},onDig=()=>{},construction,projectiles,fireplaces}={}){
 const ray=new THREE.Raycaster();ray.far=range;
 const center=new THREE.Vector2(0,0),cross=document.querySelector('#cross'),prompt=document.querySelector('#interaction-prompt'),notice=document.querySelector('#action-notice'),healthBar=document.querySelector('#tree-health'),healthFill=healthBar.firstElementChild;
 const outline=new THREE.BoxHelper(new THREE.Object3D(),0xffe36a);outline.visible=false;scene.add(outline);
 let target=null,fireTarget=null,buildTarget=null,noticeUntil=0,lastChop=-Infinity;
 function notify(message){notice.textContent=message;noticeUntil=performance.now()+1800;}
 function update(paused=false){
 target=null;fireTarget=null;buildTarget=null;if(performance.now()>noticeUntil)notice.textContent='';
 if(!paused&&!construction?.placing){camera.updateMatrixWorld(true);resources.root.updateMatrixWorld(true);ray.setFromCamera(center,camera);const hit=ray.intersectObjects(resources.root.children,true)[0];buildTarget=construction?.target();fireTarget=fireplaces?.target();if(fireTarget&&(!hit||fireTarget.distance<hit.distance)&&(!buildTarget||fireTarget.distance<buildTarget.distance)){healthBar.hidden=true;outline.visible=true;outline.setFromObject(fireTarget.hearth);cross.classList.add('targeted');prompt.textContent=fireplaces.describe(fireTarget);return;}fireTarget=null;if(buildTarget&&(!hit||buildTarget.distance<hit.distance)){target=null;}else{buildTarget=null;target=hit?.object??null;}while(target&&target.parent!==resources.root)target=target.parent;if(target&&(target.userData.falling||(!target.userData.itemId&&target.userData.kind!=='tree'&&!DIG_TARGETS[target.userData.kind])))target=null;}
 if(buildTarget){healthBar.hidden=true;outline.visible=true;outline.setFromObject(buildTarget.section.group);cross.classList.add('targeted');prompt.textContent=construction.describe(buildTarget);return;}
 const excavation=DIG_TARGETS[target?.userData.kind];const tree=target?.userData.kind==='tree';healthBar.hidden=!tree&&!excavation;if(!healthBar.hidden)healthFill.style.width=(tree?target.userData.health/TREE.health:(target.userData.digsRemaining??excavation.steps)/excavation.steps)*100+'%';outline.visible=!!target;cross.classList.toggle('targeted',!!target);
 if(target){outline.setFromObject(target);prompt.textContent=target.userData.kind==='tree'?'Tree '+target.userData.health+'/'+TREE.health+' · '+(equipment.active?.toolType===TREE.toolType?'Tap to chop':'Equip an axe'):excavation?excavation.name+' '+(target.userData.digsRemaining??excavation.steps)+'/'+excavation.steps+' · '+(equipment.active?.toolType===excavation.toolType?'Tap to dig':'Equip a shovel'):(target.userData.label??ITEMS[target.userData.itemId].name)+(target.userData.quantity>1?' · '+target.userData.quantity+' '+ITEMS[target.userData.itemId].name.toLowerCase():'')+' · Tap to collect';}else prompt.textContent=equipment.active?.toolType==='spear'?'Tap to throw spear':'';
 }
 function collect(){if(construction?.placing){construction.place();return;}update();if(fireTarget){notify(fireplaces.use(fireTarget));update();return;}if(target?.userData.toolInstance){const item=target.userData.toolInstance;if(!inventory.restore(item)){notify('Inventory full');return;}resources.remove(target);notify('Recovered '+item.name);update();return;}if(equipment.active?.toolType==='spear'&&!target?.userData.itemId){if(projectiles.throwSpear())notify('Spear thrown');return;}if(buildTarget){const message=construction.build(buildTarget);if(message)notify(message);update();return;}if(!target)return;
 if(target.userData.kind==='tree'){
 const tool=equipment.active;if(tool?.toolType!==TREE.toolType){notify('Equip a stone axe first');return;}if(performance.now()-lastChop<300)return;
 const def=ITEMS[tool.id],health=Math.max(0,target.userData.health-def.damage);
 lastChop=performance.now();onChop();target.userData.health=health;if(!health){resources.fell(target,camera.position);notify('Tree falling');}else {resources.shake(target,camera.position);notify('Chopped tree');}
 if(equipment.wear(def.wear))notify(health?'Stone axe broke':'Tree felled · axe broke');update();return;
 }
 const excavation=DIG_TARGETS[target.userData.kind];if(excavation){const tool=equipment.active;if(tool?.toolType!==excavation.toolType){notify('Equip a wooden shovel first');return;}if(performance.now()-lastChop<300)return;const result=dig(target,inventory);if(!result.ok){if(result.full)notify('Inventory full');return;}lastChop=performance.now();onDig();if(result.done)resources.remove(target);notify(result.reward?'Collected '+result.reward.name: 'Digging stump');if(equipment.wear(ITEMS[tool.id].wear))notify('Wooden shovel broke');update();return;}
 const item=ITEMS[target.userData.itemId];const quantity=target.userData.quantity??1;if(!inventory.add(item,quantity)){notify('Inventory full');return;}resources.remove(target);if(quantity>1)notify('Collected '+quantity+' '+item.name.toLowerCase()+(item.id==='meat'?'':'s'));update();}
 return {update,collect};
}
