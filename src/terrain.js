import {biomeAt} from './biomes.js?v=visual23';
import {createGroundMaterial,groundNoise} from './visuals.js?v=visual9';
import {carveWater,waterAt,shoreAt} from './water.js?v=visual8';
export function heightAt(x,z){
 const d=Math.hypot(x,z),t=Math.max(0,Math.min(1,(d-14)/20)),blend=t*t*(3-2*t);
 return carveWater(x,z,blend*(2.2*Math.sin(x*.047+z*.021)+1.6*Math.cos(z*.058-x*.018)+.55*Math.sin(x*.12-z*.09)));
}
export function footprint(x,z,w,d){let min=Infinity,max=-Infinity;for(let i=0;i<=Math.ceil(w);i++)for(let j=0;j<=Math.ceil(d);j++){const h=heightAt(x-w/2+w*i/Math.ceil(w),z-d/2+d*j/Math.ceil(d));min=Math.min(min,h);max=Math.max(max,h);}return {min,max,valid:max-min<=.15};}
export function createTerrain(THREE,scene,size){
 const geometry=new THREE.PlaneGeometry(size,size,size*2,size*2);geometry.rotateX(-Math.PI/2);const p=geometry.attributes.position,colors=[],color=new THREE.Color();
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,heightAt(x,z));const v=groundNoise(x,z);const shore=shoreAt(x,z),t=Math.max(0,Math.min(1,(shore+.35)/3.5)),blend=t*t*(3-2*t);const b=biomeAt(x,z),patch=Math.max(0,Math.min(1,b.green+(v-.5)*.38))*blend;color.setHSL(.075+.17*patch,.19+.30*patch,.30+.12*v-.10*b.cover+.08*b.dry);colors.push(color.r,color.g,color.b);}
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();const mesh=new THREE.Mesh(geometry,createGroundMaterial(THREE));mesh.receiveShadow=true;scene.add(mesh);
}
