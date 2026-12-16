import {ITEMS} from './items.js?v=0.0.13';
export function createInteraction(THREE,scene,camera,resources,inventory,{range=2.5}={}){
 const ray=new THREE.Raycaster();ray.far=range;
 const center=new THREE.Vector2(0,0),cross=document.querySelector('#cross'),prompt=document.querySelector('#interaction-prompt');
 const outline=new THREE.BoxHelper(new THREE.Object3D(),0xffe36a);outline.visible=false;scene.add(outline);
 let target=null;
 function update(paused=false){
 target=null;
 if(!paused){camera.updateMatrixWorld(true);resources.root.updateMatrixWorld(true);ray.setFromCamera(center,camera);target=ray.intersectObjects(resources.root.children,false)[0]?.object??null;}
 outline.visible=!!target;cross.classList.toggle('targeted',!!target);
 if(target){outline.setFromObject(target);prompt.textContent=ITEMS[target.userData.itemId].name+' · Tap to collect';}else prompt.textContent='';
 }
 function collect(){update();if(!target)return;const item=ITEMS[target.userData.itemId];if(!inventory.add(item)){prompt.textContent='Inventory full';return;}resources.remove(target);update();}
 return {update,collect};
}
