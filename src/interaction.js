import {ITEMS} from './items.js?v=0.0.14';
import {TREE} from './trees.js?v=0.0.14';
export function createInteraction(THREE,scene,camera,resources,inventory,equipment,{range=2.5}={}){
 const ray=new THREE.Raycaster();ray.far=range;
 const center=new THREE.Vector2(0,0),cross=document.querySelector('#cross'),prompt=document.querySelector('#interaction-prompt'),notice=document.querySelector('#action-notice');
 const outline=new THREE.BoxHelper(new THREE.Object3D(),0xffe36a);outline.visible=false;scene.add(outline);
 let target=null,noticeUntil=0,lastChop=-Infinity;
 function notify(message){notice.textContent=message;noticeUntil=performance.now()+1800;}
 function update(paused=false){
 target=null;if(performance.now()>noticeUntil)notice.textContent='';
 if(!paused){camera.updateMatrixWorld(true);resources.root.updateMatrixWorld(true);ray.setFromCamera(center,camera);target=ray.intersectObjects(resources.root.children,true)[0]?.object??null;while(target&&target.parent!==resources.root)target=target.parent;}
 outline.visible=!!target;cross.classList.toggle('targeted',!!target);
 if(target){outline.setFromObject(target);prompt.textContent=target.userData.kind==='tree'?'Tree '+target.userData.health+'/'+TREE.health+' · '+(equipment.active?.toolType===TREE.toolType?'Tap to chop':'Equip an axe'):ITEMS[target.userData.itemId].name+' · Tap to collect';}else prompt.textContent='';
 }
 function collect(){update();if(!target)return;
 if(target.userData.kind==='tree'){
 const tool=equipment.active;if(tool?.toolType!==TREE.toolType){notify('Equip a stone axe first');return;}if(performance.now()-lastChop<300)return;
 const def=ITEMS[tool.id],health=Math.max(0,target.userData.health-def.damage);
 if(health===0&&!inventory.add(ITEMS.log,TREE.logs)){notify('Inventory full');return;}
 lastChop=performance.now();target.userData.health=health;if(!health){resources.remove(target);notify('Tree felled · +'+TREE.logs+' logs');}else notify('Chopped tree');
 if(equipment.wear(def.wear))notify(health?'Stone axe broke':'Tree felled · axe broke');update();return;
 }
 const item=ITEMS[target.userData.itemId];if(!inventory.add(item)){notify('Inventory full');return;}resources.remove(target);update();}
 return {update,collect};
}
