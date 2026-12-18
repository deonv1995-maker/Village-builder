import {height} from './world.js';
const SITES=Object.freeze([{type:'house',x:12,z:-12,w:5,d:4.5,h:3.2,rot:.12},{type:'house',x:21,z:-11,w:4.5,d:4,h:3,rot:-.13},{type:'woodshed',x:11,z:-23,w:5,d:3.5,h:2.6,rot:-.12},{type:'storage',x:23,z:-23,w:5.5,d:5,h:3.3,rot:.1},{type:'workshop',x:32,z:-15,w:6,d:5,h:3.1,rot:-.08}]);
export const villageSites=SITES;
export function createVillage(T,scene){
 const root=new T.Group(),mats={stone:new T.MeshLambertMaterial({color:0x8a8778,flatShading:true}),wood:new T.MeshLambertMaterial({color:0x77573e,flatShading:true}),light:new T.MeshLambertMaterial({color:0xb79a72,flatShading:true}),roof:new T.MeshLambertMaterial({color:0x8d7550,flatShading:true,side:T.DoubleSide}),dark:new T.MeshLambertMaterial({color:0x3c3026,flatShading:true}),door:new T.MeshLambertMaterial({color:0x63472f,flatShading:true})};
 function block(g,w,h,d,x,y,z,mat){const o=new T.Mesh(new T.BoxGeometry(w,h,d),mat);o.position.set(x,y,z);g.add(o);return o;}
 for(const site of SITES){const g=new T.Group();g.position.set(site.x,height(site.x,site.z),site.z);g.rotation.y=site.rot;root.add(g);const {w,d,h,type}=site;
 block(g,w+.45,.55,d+.45,0,.03,0,mats.stone);
 if(type!=='woodshed'){block(g,w,h-1,d,0,(h-1)/2+.3,0,mats.light);for(const x of [-w/2,w/2])for(const z of [-d/2,d/2])block(g,.25,h-.4,.25,x,(h-.4)/2+.2,z,mats.wood);
 block(g,1.15,1.9,.09,0,1.25,-d/2-.06,mats.door);
 for(const x of [-w*.29,w*.29])block(g,.7,.7,.08,x,1.8,-d/2-.08,mats.dark);
 }else{for(const x of [-w/2,w/2])for(const z of [-d/2,d/2])block(g,.3,h,.3,x,h/2,z,mats.wood);for(let i=0;i<5;i++)block(g,.2,.2,d-.4,-w/2+i*w/4,.6,0,mats.wood);}
 const roofY=h+.25,rise=type==='woodshed'?.9:1.4;
 for(const side of [-1,1]){const a=new T.Vector3(0,roofY+rise,0),b=new T.Vector3(side*(w/2+.5),roofY,-(d/2+.5)),c=new T.Vector3(side*(w/2+.5),roofY,d/2+.5);const a2=new T.Vector3(0,roofY+rise,-d/2-.5),a3=new T.Vector3(0,roofY+rise,d/2+.5);const vertices=new Float32Array([...a2.toArray(),...b.toArray(),...c.toArray(),...a3.toArray()]);const geom=new T.BufferGeometry();geom.setAttribute('position',new T.BufferAttribute(vertices,3));geom.setIndex([0,1,2,0,2,3]);geom.computeVertexNormals();g.add(new T.Mesh(geom,mats.roof));}
 for(const z of [-d/2-.45,d/2+.45])block(g,w+1,.13,.16,0,roofY,z,mats.wood);
 }
 scene.add(root);return {root,sites:SITES};
}
