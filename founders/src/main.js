import {createSurvival} from './survival.js';
import {createSettlement} from './settlement.js';
import {createCampaignUI} from './campaign-ui.js';
import {createSaveSlot} from './save.js';
import {createVillagerView} from './villagers.js';
import {itemIcon} from './ui-icons.js?v=0.0.50';
import {createHunting} from './hunting.js?v=visual18';
import {configureAtmosphere} from './visuals.js?v=visual27';
import {createBuildingActions} from './building-actions.js?v=0.0.46';
import {createFireplaces} from './fireplaces.js?v=0.0.48';
import {ITEMS} from './items.js?v=0.0.50';
import {createWater,waterAt} from './water.js?v=visual14';
import {createAnimals} from './animals.js?v=0.0.50';
import {createProjectiles} from './projectiles.js?v=0.0.49';
import {createTerrain,heightAt} from './terrain.js?v=ground36';
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
import {createInput} from './input.js?v=0.0.29';
import {createSettings} from './settings.js?v=0.0.10';
import {createJump} from './jump.js?v=0.0.6';
import {createStance} from './stance.js?v=0.0.6';
import {createInventory} from './inventory.js?v=0.0.49';
import {createInventoryUI} from './inventory-ui.js?v=0.0.50';
import {createFunctionsUI} from './functions-ui.js?v=0.0.50';
import {createResources} from './resources.js?v=bark47';
import {createInteraction} from './interaction.js?v=visual26';
import {createCrafting} from './crafting.js?v=0.0.49';
import {createEquipment} from './equipment.js?v=0.0.49';
import {createViewmodel} from './viewmodel.js?v=hands35';
import {createConstruction} from './construction.js?v=founders2';
import {seedDeveloperInventory} from './dev-inventory.js?v=0.0.50';
import {createCollision} from './collision.js?v=0.0.31';
const collision=createCollision(THREE);
const settings=createSettings();
const sandbox=new URLSearchParams(location.search).get('sandbox')==='1';
const slot=createSaveSlot(sandbox),saved=slot.load();
const inventory=createInventory(24,saved?.inventory);
if(!saved){
 if(sandbox)seedDeveloperInventory(inventory);
 else for(const [id,quantity] of Object.entries({stone:8,stick:10,log:10,grass:8,berry:6,firewood:3}))inventory.add(ITEMS[id],quantity);
}
const crafting=createCrafting(inventory),equipment=createEquipment(inventory);
const functionsUI=createFunctionsUI(inventory,crafting,equipment,id=>{fireplaces.cancel();construction.begin(id);},(hand='right')=>{const item=equipment.drop(hand);if(item){const d=camera.getWorldDirection(new THREE.Vector3());resources.dropTool(item,THREE.MathUtils.clamp(camera.position.x+d.x*1.2,-99,99),THREE.MathUtils.clamp(camera.position.z+d.z*1.2,-99,99));}},()=>{construction.cancel();fireplaces.begin();});
const toolStatus=document.querySelector('#tool-status');let lastToolLabel='';
const inventoryUI=createInventoryUI(inventory);
const gameMenuOpen=()=>settings.open||inventoryUI.open||functionsUI.open||buildingActions.open;
const isPaused=()=>gameMenuOpen()||journal.open;
const jump=createJump();
const config={worldSize:200,eyeHeight:1.7,speed:4,lookSensitivity:0.003};
const stance=createStance({standingHeight:config.eyeHeight});
const scene=new THREE.Scene();const atmosphere=configureAtmosphere(THREE,scene);
const camera=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,0.1,180);
camera.rotation.order='YXZ';camera.position.set(0,config.eyeHeight,0);
const testParams=new URLSearchParams(location.search);const shadowsEnabled=(testParams.get('shadows')??(/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)?'off':'on'))!=='off';const foliageEnabled=testParams.get('foliage')!=='off';const mobileRender=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);const qualityMode=['baseline','sharp','aa'].includes(testParams.get('quality'))?testParams.get('quality'):'baseline';const renderer=new THREE.WebGLRenderer({antialias:qualityMode==='aa'||(!mobileRender&&qualityMode!=='baseline')});renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;renderer.shadowMap.enabled=shadowsEnabled;renderer.info.autoReset=false;renderer.shadowMap.type=THREE.PCFSoftShadowMap;const renderPixelRatio=Math.min(devicePixelRatio,mobileRender?(qualityMode==='sharp'?1.25:1):1.5);renderer.setPixelRatio(renderPixelRatio);renderer.setSize(innerWidth,innerHeight);document.body.prepend(renderer.domElement);
createTerrain(THREE,scene,config.worldSize);const grassEnabled=testParams.get('grass')!=='off';const groundTufts=scene.getObjectByName('v36-ground-tufts');if(groundTufts)groundTufts.visible=grassEnabled;const water=createWater(THREE,scene,config.worldSize);

const torchLight=new THREE.PointLight(0xffa34d,0,9,2);camera.add(torchLight);torchLight.position.set(-.35,-.05,-.45);scene.add(camera);
const resources=createResources(THREE,scene,config.worldSize);
resources.root.traverse(m=>{if(m.isMesh&&!m.material.transparent){const isVegetation=m.isInstancedMesh||m.parent?.userData?.kind==='tree'||m.parent?.parent?.userData?.kind==='tree';m.castShadow=!isVegetation;m.receiveShadow=!isVegetation;}});
// Diagnostic-only toggle: hide vegetation meshes without modifying world generation or collisions.
const hiddenFoliage=[];
if(!foliageEnabled){const understory=scene.getObjectByName('understory');if(understory)understory.visible=false;}if(!foliageEnabled)resources.root.traverse(object=>{
 const kind=object.userData?.kind||object.parent?.userData?.kind||object.parent?.parent?.userData?.kind;
 if(object.isMesh&&(kind==='tree'||object.isInstancedMesh)){
  hiddenFoliage.push(object);object.visible=false;
 }
});
const viewmodel=createViewmodel(THREE,renderer,camera);
const construction=createConstruction(THREE,scene,camera,resources,inventory,equipment,config.worldSize,()=>viewmodel.build(),collision);
const hunting=createHunting(THREE,inventory);
const buildingActions=createBuildingActions(THREE,construction.root,camera,inventory,equipment,()=>viewmodel.chop(),resources,hunting);
const fireplaces=createFireplaces(THREE,construction.root,inventory,camera,scene,resources,collision);
const animals=createAnimals(THREE,scene,config.worldSize,resources,collision);
const projectiles=createProjectiles(THREE,scene,camera,animals,construction,resources,inventory,equipment);
const interaction=createInteraction(THREE,scene,camera,resources,inventory,equipment,{onChop:()=>viewmodel.chop(),onDig:()=>viewmodel.dig(),onShoot:()=>viewmodel.shoot(),construction,projectiles,fireplaces,buildingActions,animals});
resources.restore(saved?.resources);
construction.restore(saved?.buildings??[]);
fireplaces.restore(saved?.fires);
hunting.restore(construction.root,saved?.racks);
for(const id of saved?.equipped??[])if(id)equipment.equip(id);
if(saved){
 const {x,z,yaw,pitch}=saved.player;
 if([x,z,yaw,pitch].every(Number.isFinite)){
  camera.position.set(THREE.MathUtils.clamp(x,-99,99),config.eyeHeight,THREE.MathUtils.clamp(z,-99,99));
  camera.rotation.set(pitch,yaw,0,'YXZ');
 }
}
const settlement=createSettlement(saved?.settlement,inventory,()=>construction.buildings);
const nearWater=()=>{
 const {x,z}=camera.position;
 return waterAt(x,z)||waterAt(x+1.5,z)||waterAt(x-1.5,z)||waterAt(x,z+1.5)||waterAt(x,z-1.5);
};
const survival=createSurvival(inventory,nearWater,saved?.survival,settlement.dawn,()=>{camera.position.x=0;camera.position.z=0;});
const villagers=createVillagerView(THREE,scene,collision,heightAt,waterAt);
const canRest=()=>construction.buildings.some(({definition,complete,house})=>complete&&definition.id==='house'&&
 Math.hypot(camera.position.x-house.position.x,camera.position.z-house.position.z)<7);
function save(){
 const stored=slot.write({
  inventory:inventory.save(),
  equipped:[equipment.active?.instanceId,equipment.offhand?.instanceId],
  player:{x:camera.position.x,z:camera.position.z,yaw:camera.rotation.y,pitch:camera.rotation.x},
  survival:survival.state,settlement:settlement.state,
  buildings:construction.snapshot(),resources:resources.snapshot(),
  fires:fireplaces.snapshot(),racks:hunting.snapshot(construction.root)
 });
 if(!stored)document.querySelector('#survival-notice').textContent='Browser storage is unavailable. Progress cannot be saved.';
}
const journal=createCampaignUI(settlement,survival,inventory,save,()=>!gameMenuOpen(),canRest,construction.buildingHelp);
document.querySelector('#open-pack').addEventListener('click',()=>{if(!isPaused())inventoryUI.show();});
document.querySelector('#open-tools').addEventListener('click',()=>{if(!isPaused())functionsUI.show();});
const controls=document.querySelector('#campaign-controls');
const act=()=>interaction.collect();
addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{if(document.hidden)save();});
const input=createInput(renderer.domElement,(dx,dy)=>{camera.rotation.y-=dx*config.lookSensitivity*settings.horizontalMultiplier;camera.rotation.x=THREE.MathUtils.clamp(camera.rotation.x-dy*config.lookSensitivity*settings.verticalMultiplier,-1.45,1.45);},isPaused,()=>{if(!stance.crouched)jump.request();},()=>{if(jump.grounded){stance.toggle();const status=document.querySelector('#stance-status');if(status)status.textContent=stance.crouched?'CROUCHED':'STANDING';}},()=>inventoryUI.show(),()=>functionsUI.show(),act);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
const perfHud=document.createElement('div');perfHud.id='perf-hud';perfHud.style.cssText='position:fixed;top:48px;left:10px;z-index:5;background:#15251bd9;color:#e4f2df;padding:5px 8px;border-radius:5px;font:12px monospace;pointer-events:none;text-shadow:0 1px #000';perfHud.textContent='V47 measuring';if(testParams.get('debug')==='1')document.body.append(perfHud);let perfFrames=0,perfStart=performance.now(),perfWorst=0,perfUpdateMs=0,perfRenderMs=0,perfSamples=0;let sinceSave=0;let lastTargetUpdate=-Infinity;let last=performance.now();const forward=new THREE.Vector3(),right=new THREE.Vector3();
function frame(now){perfFrames++;perfWorst=Math.max(perfWorst,now-last);if(now-perfStart>=1500){const elapsed=now-perfStart;perfHud.textContent='V47 '+Math.round(perfFrames*1000/elapsed)+' FPS | max '+Math.round(perfWorst)+'ms | CPU '+Math.round(perfUpdateMs/Math.max(1,perfSamples))+'+'+Math.round(perfRenderMs/Math.max(1,perfSamples))+'ms | calls '+renderer.info.render.calls+' | tris '+renderer.info.render.triangles+' | G'+(grassEnabled?'1':'0')+' S'+(shadowsEnabled?'1':'0')+' F'+(foliageEnabled?'1':'0')+' Q:'+qualityMode+' DPR:'+renderPixelRatio.toFixed(2);perfUpdateMs=0;perfRenderMs=0;perfSamples=0;perfFrames=0;perfWorst=0;perfStart=now;}const updateStart=performance.now();const dt=Math.min((now-last)/1000,0.05);last=now;const paused=isPaused();survival.step(dt,paused);controls.hidden=paused;const m=input.read();const yaw=camera.rotation.y;forward.set(-Math.sin(yaw),0,-Math.cos(yaw));right.set(Math.cos(yaw),0,-Math.sin(yaw));const distance=config.speed*stance.speedMultiplier*dt*(waterAt(camera.position.x,camera.position.z)?.55:1);collision.move(camera.position,(forward.x*m.y+right.x*m.x)*distance,(forward.z*m.y+right.z*m.x)*distance,.28,heightAt);const limit=config.worldSize/2-1;camera.position.x=THREE.MathUtils.clamp(camera.position.x,-limit,limit);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-limit,limit);camera.position.y=collision.surface(camera.position.x,camera.position.z,heightAt)+stance.step(isPaused()?0:dt)+jump.step(isPaused()?0:dt);const tool=equipment.active;let offhand=equipment.offhand;if(offhand?.toolType==='torch'&&!isPaused()){equipment.wear(dt*offhand.maxDurability/ITEMS.torch.burnSeconds,'left');offhand=equipment.offhand;}torchLight.intensity=offhand?.toolType==='torch'?18+2*Math.sin(now*.018):0;const toolLabel=(tool?tool.name+' '+Math.ceil(tool.durability)+'/'+tool.maxDurability:'Bare hands')+(tool?.toolType==='bow'?' · '+inventory.count('arrow')+' arrows':'')+(offhand?' · Torch '+Math.ceil(offhand.durability)+'/'+offhand.maxDurability:'');if(toolLabel!==lastToolLabel){lastToolLabel=toolLabel;toolStatus.replaceChildren(itemIcon(tool?.id||'hands'),document.createTextNode(toolLabel));}water.step(isPaused()?0:dt);resources.step(isPaused()?0:dt,(x,z)=>collision.surface(x,z,heightAt),camera.position);animals.step(isPaused()?0:dt,camera.position);projectiles.step(isPaused()?0:dt);construction.update(isPaused());fireplaces.step(isPaused()?0:dt,now);fireplaces.update(isPaused());hunting.step(isPaused()?0:dt);if(now-lastTargetUpdate>=80){interaction.update(isPaused());lastTargetUpdate=now;}villagers.step(paused?0:dt,settlement.state.villagers,construction.buildings,survival.state.hour);atmosphere.update(camera.position,survival.state.hour);sinceSave+=dt;if(sinceSave>=8&&!resources.falling){sinceSave=0;save();}const renderStart=performance.now();renderer.info.reset();renderer.render(scene,camera);viewmodel.render(dt,Math.hypot(m.x,m.y),tool,isPaused(),offhand);perfUpdateMs+=renderStart-updateStart;perfRenderMs+=performance.now()-renderStart;perfSamples++;requestAnimationFrame(frame);}
document.querySelector('#error').textContent='';requestAnimationFrame(frame);