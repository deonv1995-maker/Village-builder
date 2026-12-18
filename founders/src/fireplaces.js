import {ITEMS} from './items.js?v=0.0.48';
import {heightAt} from './terrain.js?v=visual9';
import {waterAt} from './water.js?v=visual14';
export const COOK_SECONDS=30;
export function cookAction(s,inventory){if(s.cook===0){if(!inventory.add(ITEMS.cookedMeat))return 'Inventory full';s.cook=null;return 'Collected cooked meat';}if(s.remaining<=0)return ignite(s,inventory);if(s.cook!==null)return 'Cooking · '+Math.ceil(s.cook)+'s';if(!inventory.consume({meat:1}))return 'Need raw meat';s.cook=COOK_SECONDS;return 'Meat placed on fire';}
export function tickFire(s,dt){if(s.cook!==null&&s.cook>0)s.cook=Math.max(0,s.cook-Math.min(dt,s.remaining));s.remaining=Math.max(0,s.remaining-dt);}
export const FIRE_SECONDS=300;
export function ignite(state,inventory){if(state.remaining>0)return 'Fireplace already lit';if(!inventory.consume({firewood:1}))return 'Need 1 firewood';state.remaining=FIRE_SECONDS;return 'Fireplace lit';}
export function createFireplaces(T,root,inventory,camera,scene,resources,collision){
 let ghost=null,valid=false;const hud=document.querySelector('#campfire-placement');const fires=new Map(),ray=new T.Raycaster(),center=new T.Vector2(),light=new T.PointLight(0xffa34d,0,7,2);root.add(light);
 function target(){root.updateMatrixWorld(true);camera.updateMatrixWorld(true);ray.setFromCamera(center,camera);ray.far=2.5;for(const hit of ray.intersectObjects(root.children,true)){let o=hit.object,visible=true,hearth=null;while(o&&o!==root){if(!o.visible)visible=false;if(o.userData.fireplace)hearth=o;o=o.parent;}if(!visible)continue;return hearth?{hearth,distance:hit.distance}:null;}return null;}
 function stateFor(h){let s=fires.get(h);if(!s){const flame=new T.Group();for(const [radius,height,color,y] of [[.16,.38,0xff8122,.59],[.09,.24,0xffdf72,.53]]){const m=new T.Mesh(new T.ConeGeometry(radius,height,7),new T.MeshBasicMaterial({color}));m.position.y=y;flame.add(m);}flame.visible=false;h.add(flame);const meat=new T.Mesh(new T.BoxGeometry(.22,.07,.15),new T.MeshLambertMaterial({color:0xa84b42}));meat.position.set(.15,.49,0);meat.visible=false;h.add(meat);s={remaining:0,flame,meat,cook:null};fires.set(h,s);}return s;}
 function use(t){return cookAction(stateFor(t.hearth),inventory);}
 function describe(t){const s=fires.get(t.hearth);return s?.cook===0?'Collect cooked meat':s?.remaining>0&&s.cook!==null?'Cooking · '+Math.ceil(s.cook)+'s':s?.remaining>0?'Cook raw meat · Tap':'Fireplace · Light fire (1 firewood) · '+inventory.count('firewood')+' available';}
 function step(dt,now){let nearest=Infinity;light.intensity=0;for(const [h,s] of fires){tickFire(s,dt);s.meat.visible=s.cook!==null;s.meat.material.color.setHex(s.cook===0?0x80502e:0xa84b42);s.flame.visible=s.remaining>0;if(!s.flame.visible)continue;s.flame.scale.y=1+.12*Math.sin(now*.018);const p=h.getWorldPosition(new T.Vector3());p.y+=.65;const d=p.distanceToSquared(camera.position);if(d<nearest){nearest=d;light.position.copy(p);light.intensity=14+2*Math.sin(now*.018);}}}
 function model(){const g=new T.Group();g.userData.fireplace=true;const stone=new T.MeshLambertMaterial({color:0x888b88}),wood=new T.MeshLambertMaterial({color:0x79502d});for(let i=0;i<9;i++){const a=i*Math.PI*2/9,m=new T.Mesh(new T.DodecahedronGeometry(.15,0),stone);m.position.set(Math.cos(a)*.35,.12,Math.sin(a)*.35);g.add(m);}for(let i=0;i<3;i++){const m=new T.Mesh(new T.CylinderGeometry(.065,.08,.65,7),wood);m.rotation.z=Math.PI/2;m.rotation.y=i*Math.PI/3;m.position.y=.17+i*.04;g.add(m);}return g;}
 function cancel(){if(ghost){scene.remove(ghost);ghost.geometry.dispose();ghost.material.dispose();}ghost=null;hud.hidden=true;}
 function begin(){cancel();if(!inventory.count('campfire'))return;ghost=new T.Mesh(new T.CylinderGeometry(.55,.55,.08,16),new T.MeshBasicMaterial({color:0x66dd88,transparent:true,opacity:.45}));scene.add(ghost);hud.hidden=false;}
 function update(paused){if(!ghost)return;ghost.visible=!paused;hud.hidden=paused;if(paused)return;const x=camera.position.x-Math.sin(camera.rotation.y)*2.5,z=camera.position.z-Math.cos(camera.rotation.y)*2.5,y=heightAt(x,z);ghost.position.set(x,y+.04,z);valid=Math.abs(x)<99&&Math.abs(z)<99;for(const dx of [-.5,0,.5])for(const dz of [-.5,0,.5])if(waterAt(x+dx,z+dz)||Math.abs(heightAt(x+dx,z+dz)-y)>.15)valid=false;const b=new T.Box3(new T.Vector3(x-.55,y-.2,z-.55),new T.Vector3(x+.55,y+2,z+.55));for(const o of [...root.children,...resources.root.children])if(b.intersectsBox(new T.Box3().setFromObject(o)))valid=false;ghost.material.color.setHex(valid?0x66dd88:0xff6666);hud.firstElementChild.textContent=valid?'Tap to place campfire':'Clear, dry, level ground required';}
 function addCampfire(position){const g=model();g.userData.campfire=true;g.position.fromArray(position);root.add(g);collision.add(g);return g;}
 function place(){update(false);if(!valid||!inventory.consume({campfire:1}))return;const {x,y,z}=ghost.position;addCampfire([x,y-.04,z]);cancel();}
 function indoor(){const result=[];root.traverse(o=>{if(o.userData.fireplace&&!o.userData.campfire)result.push(o);});return result;}
 function savedState(o){const s=fires.get(o);return s?{remaining:s.remaining,cook:s.cook}:null;}
 function apply(o,s){if(o&&s)Object.assign(stateFor(o),s);}
 function snapshot(){return {indoor:indoor().map(savedState),outdoor:root.children.filter(o=>o.userData.campfire).map(o=>({position:o.position.toArray(),state:savedState(o)}))};}
 function restore(saved){if(!saved)return;indoor().forEach((o,i)=>apply(o,saved.indoor[i]));for(const row of saved.outdoor)apply(addCampfire(row.position),row.state);}
 document.querySelector('#campfire-cancel').addEventListener('click',cancel);
 return {target,use,describe,step,begin,cancel,update,place,snapshot,restore,get placing(){return !!ghost;}};
}
