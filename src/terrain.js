import {createGroundMaterial} from './visuals.js?v=visual1';
import {carveWater,waterAt,shoreAt} from './water.js?v=0.0.38';
export function heightAt(x,z){
 const d=Math.hypot(x,z),t=Math.max(0,Math.min(1,(d-14)/20)),blend=t*t*(3-2*t);
 return carveWater(x,z,blend*(2.2*Math.sin(x*.047+z*.021)+1.6*Math.cos(z*.058-x*.018)+.55*Math.sin(x*.12-z*.09)));
}
export function footprint(x,z,w,d){let min=Infinity,max=-Infinity;for(let i=0;i<=Math.ceil(w);i++)for(let j=0;j<=Math.ceil(d);j++){const h=heightAt(x-w/2+w*i/Math.ceil(w),z-d/2+d*j/Math.ceil(d));min=Math.min(min,h);max=Math.max(max,h);}return {min,max,valid:max-min<=.15};}
export function createTerrain(THREE,scene,size){
 const geometry=new THREE.PlaneGeometry(size,size,size*2,size*2);geometry.rotateX(-Math.PI/2);const p=geometry.attributes.position,colors=[],color=new THREE.Color();
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,heightAt(x,z));const v=.5+.25*Math.sin(x*.23+z*.14)+.25*Math.cos(z*.31-x*.17);const shore=shoreAt(x,z),t=Math.max(0,Math.min(1,(shore+.35)/3.5)),blend=t*t*(3-2*t);color.setHSL(.105+(.23+v*.035-.105)*blend,.24+(.30+v*.12-.24)*blend,.29+(.30+v*.12-.29)*blend);colors.push(color.r,color.g,color.b);}
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();scene.add(new THREE.Mesh(geometry,createGroundMaterial(THREE)));
}
