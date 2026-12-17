import {buildingMaterial} from './building-materials.js?v=visual4';
import {waterAt} from './water.js?v=0.0.38';
import {heightAt,footprint} from './terrain.js?v=0.0.38';
export const FLOOR=.2, RISE=.24, TREAD=.34, WIDTH=1.2;
export function foundationPlan(x,z,yaw,w,d){
 const c=Math.round(Math.cos(yaw)),s=Math.round(Math.sin(yaw)),rotated=Math.abs(s)===1;
 const ground=footprint(x,z,rotated?d:w,rotated?w:d),base=ground.max+.03,top=base+FLOOR;
 const at=(u,v)=>heightAt(x+c*u+s*v,z-s*u+c*v);
 const dry=(u,v)=>!waterAt(x+c*u+s*v,z-s*u+c*v);let dryFootprint=true;for(let u=-w/2;u<=w/2;u+=.5)for(let v=-d/2;v<=d/2;v+=.5)if(!dry(u,v))dryFootprint=false;let stairs=null;
 for(let n=1;n<=16;n++){const end=d/2+n*TREAD,landing=at(0,end+.18),rise=(top-landing)/(n+1);if(rise<0||rise>RISE)continue;
 const steps=Array.from({length:n},(_,i)=>({z:d/2+(i+.5)*TREAD,top:top-rise*(i+1)}));
 if([-WIDTH/2,0,WIDTH/2].every(u=>dry(u,end+.18))&&steps.every(q=>[-WIDTH/2,0,WIDTH/2].every(u=>dry(u,q.z)))&&steps.every(q=>[-WIDTH/2,0,WIDTH/2].every(u=>at(u,q.z)<=q.top+.025))&&[-WIDTH/2,WIDTH/2].every(u=>Math.abs(at(u,end+.18)-landing)<=RISE)){stairs=steps;break;}}
 return {base,bottom:ground.min-.12,top,stairs,valid:dryFootprint&&stairs!==null&&base-ground.min<=3};
}
export function addFoundation(THREE,group,plan,w,d){
 const geo=new THREE.BoxGeometry(1,1,1),mat=buildingMaterial(THREE,'stone');
 function box(x,y,z,a,b,c){const mesh=new THREE.Mesh(geo,mat);mesh.position.set(x,y,z);mesh.scale.set(a,b,c);group.add(mesh);}
 const bottom=plan.bottom-plan.base;box(0,bottom/2,0,w,-bottom,d);
 for(const step of plan.stairs??[]){const top=step.top-plan.base;const low=Math.min(bottom,top-.3);box(0,(top+low)/2,step.z,WIDTH,top-low,TREAD);}
}
