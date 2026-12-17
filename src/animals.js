import {buildingMaterial} from './building-materials.js?v=visual8';
import {waterAt} from './water.js?v=visual8';
import {heightAt} from './terrain.js?v=visual8';
export const RABBIT={health:1,meat:2,speed:1.2,fleeSpeed:3.5};
export function createAnimals(T,scene,size,resources,collision){
 const root=new T.Group();scene.add(root);const animals=[];let seed=712;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const geo=new T.SphereGeometry(1,12,8),mat=buildingMaterial(T,'fur'),tail=new T.MeshLambertMaterial({color:0xd9d0bf});
 function spawn(x,z){if(waterAt(x,z))return;const g=new T.Group();function part(x,y,z,a,b,c,m=mat){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(a,b,c);g.add(o);}part(0,.22,0,.19,.19,.32);part(0,.31,-.25,.14,.15,.16);for(const x of [-.075,.075])part(x,.52,-.27,.045,.20,.055);part(0,.22,.32,.09,.09,.09,tail);g.position.set(x,heightAt(x,z),z);root.add(g);animals.push({g,angle:random()*6.28,time:0});}
 for(let i=0;i<24;i++){const radius=i<8?18:size/2-5;spawn((random()*2-1)*radius,(random()*2-1)*radius);}
 function step(dt,player){if(!dt)return;for(const a of animals){const p=a.g.position,dx=p.x-player.x,dz=p.z-player.z,flee=Math.hypot(dx,dz)<5;a.time-=dt;if(flee)a.angle=Math.atan2(dx,dz);else if(a.time<=0){a.angle=random()*6.28;a.time=1+random()*4;}const speed=flee?RABBIT.fleeSpeed:RABBIT.speed;const oldX=p.x,oldZ=p.z;collision.move(p,Math.sin(a.angle)*speed*dt,Math.cos(a.angle)*speed*dt,.18,heightAt);if(waterAt(p.x,p.z)){p.x=oldX;p.z=oldZ;a.angle+=Math.PI;a.time=2;}const limit=size/2-2;p.x=Math.max(-limit,Math.min(limit,p.x));p.z=Math.max(-limit,Math.min(limit,p.z));if(Math.hypot(p.x-oldX,p.z-oldZ)<dt*.1)a.time=0;p.y=collision.surface(p.x,p.z,heightAt);a.g.rotation.y=a.angle+Math.PI;}}
 function hit(object){let g=object;while(g&&g.parent!==root)g=g.parent;const i=animals.findIndex(a=>a.g===g);if(i<0)return false;const p=g.position;resources.spawnMeat(p.x,p.z,RABBIT.meat);root.remove(g);animals.splice(i,1);return true;}
 return {root,step,hit};
}
