import {buildingMaterial,stoneBoxGeometry} from './building-materials.js?v=visual8';
import {furnishHunter,addHunterSkull} from './hunter-model.js?v=visual12';
export function createHouseModel(THREE){
 const materials=Object.fromEntries(['stone','wood','wall','grass','cloth','fire','bark'].map(id=>[id,buildingMaterial(THREE,id)]));
 const ghost=new THREE.MeshBasicMaterial({color:0x65c9ef,transparent:true,opacity:.28,depthWrite:false});
 const cube=new THREE.BoxGeometry(1,1,1);
 // Reusable bounded variations: chipped corners, bowed faces and uneven grain silhouettes.
 function weatheredGeometry(seed,amount){const g=new THREE.BoxGeometry(1,1,1,4,4,4),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const n=.5+.5*Math.sin(x*17+y*11+z*23+seed*2.71);const edge=Math.max(0,(Math.abs(x)+Math.abs(y)+Math.abs(z)-.85));const f=1-amount*(.25+.75*n)*edge;p.setXYZ(i,x*f,y*f,z*f);}g.computeVertexNormals();return g;}
 const timber=Array.from({length:8},(_,i)=>weatheredGeometry(i,.14));
 const boards=Array.from({length:8},(_,i)=>weatheredGeometry(i+11,.075));
 const thatchGeo=Array.from({length:8},(_,i)=>weatheredGeometry(i+23,.16));
 const variants={wood:timber,wall:boards,grass:thatchGeo};
 const shades={};for(const id of ['wood','wall','grass'])shades[id]=Array.from({length:5},(_,i)=>{const m=materials[id].clone();m.color.multiplyScalar(.83+i*.065);return m;});
 function hash(x,y,z){return Math.abs(Math.sin(x*17.13+y*31.71+z*57.91)*43758.5453)%1;}
 function thatch(group,x,y,z,w,h,d,rx,rz){const roof=new THREE.Group();roof.position.set(x,y,z);roof.rotation.set(rx,0,rz);group.add(roof);box(roof,0,0,0,w,h*.65,d,'grass');const rows=9;for(let i=0;i<rows;i++){const u=(i+.5)/rows-.5;for(let j=0;j<5;j++){const v=(j+.5)/5-.5,r=hash(i,j,rz);const strip=box(roof,u*w,h*(.30+r*.12),v*d,w/rows*1.12,h*(.36+r*.18),d/5*(1.02+r*.06),'grass');strip.rotation.y=(r-.5)*.035;}}return roof;}
 function joint(g,x,y,z,axis){const peg=new THREE.Mesh(new THREE.CylinderGeometry(.028,.032,.045,7),materials.wood);peg.position.set(x,y,z);if(axis==='z')peg.rotation.x=Math.PI/2;else peg.rotation.z=Math.PI/2;g.add(peg);}
 function braces(g,z,y){for(const side of [-1,1]){box(g,side*1.63,y-.25,z,.13,.65,.13,'wood',side*.65);joint(g,side*1.84,y-.48,z+.095,'z');}}
 function chestDetail(g,x,y,z){for(const side of [-1,1]){box(g,x+side*.32,y,z+.326,.065,.53,.018,'fire');box(g,x+side*.32,y+.33,z,.065,.018,.65,'fire');}for(let i=0;i<3;i++)box(g,x,y-.18+i*.16,z+.326,.91,.012,.018,'fire');}

 function box(group,x,y,z,w,h,d,mat,rotation=0){const r=hash(x,y,z),geo=variants[mat]?.[Math.floor(r*8)]||cube;const m=new THREE.Mesh(mat==='stone'?stoneBoxGeometry(THREE,w,h,d):geo,shades[mat]?.[Math.floor(r*5)]||materials[mat]);m.position.set(x,y,z);if(mat!=='stone')m.scale.set(w,h,d);m.rotation.z=rotation;group.add(m);return m;}
 function section(id,type){const g=new THREE.Group();if(type==='woodcutting'&&id==='frame'){for(const x of [-1.9,1.9])for(const z of [-2.4,0])box(g,x,z===0?1.55:1.15,z,.2,z===0?2.7:1.9,.2,'wood');for(const z of [-2.4,0])box(g,0,z===0?2.9:2.1,z,4,.2,.2,'wood');braces(g,0,2.9);braces(g,-2.4,2.1);return g;}if(type==='woodcutting'&&id==='back'){for(let i=0;i<6;i++)box(g,0,.35+i*.29,-2.4,3.8,.28,.16,'wall');return g;}if(type==='woodcutting'&&id.startsWith('roof')){const side=id==='roofLeft'?-1:1;thatch(g,side*1.05,2.55,-1.2,2.15,.2,2.9,-Math.atan(.8/2.4),0);return g;}
 if(id==='floor')box(g,0,.10,0,4,.2,5,'stone');
 if(id==='frame'){for(const x of [-1.9,1.9])for(const z of [-2.4,2.4])box(g,x,1.4,z,.18,2.4,.18,'wood');for(const x of [-1.9,1.9])box(g,x,2.6,0,.18,.18,5,'wood');for(const z of [-2.4,2.4])box(g,0,2.6,z,4,.18,.18,'wood');box(g,0,3.65,0,.16,.16,5,'wood');braces(g,-2.4,2.6);braces(g,2.4,2.6);}
 if(id==='left'||id==='right'){const x=id==='left'?-1.9:1.9;for(let i=0;i<8;i++)box(g,x,.35+i*.29,0,.16,.285,4.8,'wall');}
 if(id==='back'||id==='front'){const z=id==='back'?-2.4:2.4;for(let i=0;i<8;i++){const y=.35+i*.29;if(id==='front'&&i<7){for(const x of [-1.25,1.25])box(g,x,y,z,1.3,.28,.16,'wall');}else box(g,0,y,z,3.8,.28,.16,'wall');}
 for(let i=0;i<4;i++)box(g,0,2.65+i*.25,z,3.6-i*.85,.25,.16,'wall');}
 if(id==='roofLeft'||id==='roofRight'){const side=id==='roofLeft'?-1:1;thatch(g,side*1.05,3.12,0,2.45,.16,5.4,0,-side*Math.atan(.5));for(const z of [-2.45,0,2.45])box(g,side*1.05,3.02,z,2.4,.13,.13,'wood',-side*Math.atan(.5));}
 return g;}
 function preview(group){group.traverse(m=>{if(m.isMesh){m.userData.solidMaterial=m.material;m.material=ghost;m.castShadow=false;m.receiveShadow=false;}});}
 function solid(group){group.traverse(m=>{if(m.isMesh&&m.userData.solidMaterial){m.material=m.userData.solidMaterial;m.castShadow=true;m.receiveShadow=true;}});}
 function furnish(id){const g=new THREE.Group();if(id==='hunter'){furnishHunter(THREE,g,box,materials);addHunterSkull(THREE,g);return g;}if(id==='woodcutting'){const block=new THREE.Group();block.userData.choppingBlock=true;g.add(block);block.position.set(-1.4,0,3.7);const stump=new THREE.Mesh(new THREE.CylinderGeometry(.39,.46,.65,16),materials.bark);stump.position.y=.325;block.add(stump);const top=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.04,10),materials.wall);top.position.y=.65;block.add(top);for(let i=0;i<3;i++)for(let j=0;j<2;j++){const log=new THREE.Mesh(new THREE.CylinderGeometry(.12,.14,1.15,12),[materials.bark,materials.wall,materials.wall]);log.rotation.z=Math.PI/2;log.position.set(1.1,.34+j*.25,-2.05+i*.28);g.add(log);}box(g,-1.15,.48,-1.65,.95,.56,.65,'wood');box(g,-1.15,.79,-1.65,1,.12,.7,'wall');box(g,-1.15,.66,-1.30,.13,.16,.04,'fire');chestDetail(g,-1.15,.48,-1.65);const horse=new THREE.Group();horse.userData.plankStation=true;horse.position.set(.65,.2,1.25);g.add(horse);for(const z of [-.65,.65]){for(const side of [-1,1])box(horse,side*.19,.42,z,.12,.85,.13,'wood',side*.48);box(horse,0,.42,z,.65,.12,.13,'wood');}box(horse,0,.32,0,.13,.13,1.4,'wood');return g;}for(const x of [-1.25,1.25]){box(g,x,.36,-1.15,.8,.32,1.9,'wood');box(g,x,.57,-1.15,.74,.14,1.8,'cloth');box(g,x,.67,-1.83,.68,.12,.35,'cloth');}box(g,1.2,.48,1.65,.9,.56,.55,'wood');box(g,1.2,.79,1.65,.94,.1,.59,'wall');chestDetail(g,1.2,.48,1.60);const hearth=new THREE.Group();hearth.position.set(-1.25,0,1.65);g.add(hearth);hearth.userData.fireplace=true;box(hearth,0,.29,0,.85,.18,.85,'stone');for(let i=0;i<8;i++){const a=i*Math.PI/4;box(hearth,Math.cos(a)*.33,.43,Math.sin(a)*.33,.22,.22,.22,'stone');}box(hearth,0,.34,0,.35,.12,.35,'fire');return g;}
 return {section,preview,solid,furnish};
}
