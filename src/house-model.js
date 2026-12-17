export function createHouseModel(THREE){
 const materials=Object.fromEntries(Object.entries({stone:0x888b88,wood:0x79502d,wall:0xa98151,grass:0xb5a36b,cloth:0xc9bda1,fire:0x4b4038}).map(([id,color])=>[id,new THREE.MeshLambertMaterial({color})]));
 const ghost=new THREE.MeshBasicMaterial({color:0x65c9ef,transparent:true,opacity:.28,depthWrite:false});
 const cube=new THREE.BoxGeometry(1,1,1);
 function box(group,x,y,z,w,h,d,mat,rotation=0){const m=new THREE.Mesh(cube,materials[mat]);m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.z=rotation;group.add(m);return m;}
 function section(id,type){const g=new THREE.Group();if(type==='woodcutting'&&id==='frame'){for(const x of [-1.9,1.9])for(const z of [-2.4,2.4])box(g,x,z>0?1.55:1.15,z,.2,z>0?2.7:1.9,.2,'wood');for(const z of [-2.4,2.4])box(g,0,z>0?2.9:2.1,z,4,.2,.2,'wood');return g;}if(type==='woodcutting'&&id==='back'){for(let i=0;i<6;i++)box(g,0,.35+i*.29,-2.4,3.8,.28,.16,'wall');return g;}if(type==='woodcutting'&&id.startsWith('roof')){const side=id==='roofLeft'?-1:1;const roof=box(g,side*1.05,2.55,0,2.15,.2,5.6,'grass');roof.rotation.x=-Math.atan(.8/4.8);return g;}
 if(id==='floor')box(g,0,.10,0,4,.2,5,'stone');
 if(id==='frame'){for(const x of [-1.9,1.9])for(const z of [-2.4,2.4])box(g,x,1.4,z,.18,2.4,.18,'wood');for(const x of [-1.9,1.9])box(g,x,2.6,0,.18,.18,5,'wood');for(const z of [-2.4,2.4])box(g,0,2.6,z,4,.18,.18,'wood');box(g,0,3.65,0,.16,.16,5,'wood');}
 if(id==='left'||id==='right'){const x=id==='left'?-1.9:1.9;for(let i=0;i<8;i++)box(g,x,.35+i*.29,0,.16,.28,4.8,'wall');}
 if(id==='back'||id==='front'){const z=id==='back'?-2.4:2.4;for(let i=0;i<8;i++){const y=.35+i*.29;if(id==='front'&&i<7){for(const x of [-1.25,1.25])box(g,x,y,z,1.3,.28,.16,'wall');}else box(g,0,y,z,3.8,.28,.16,'wall');}
 for(let i=0;i<4;i++)box(g,0,2.65+i*.25,z,3.6-i*.85,.25,.16,'wall');}
 if(id==='roofLeft'||id==='roofRight'){const side=id==='roofLeft'?-1:1;box(g,side*1.05,3.12,0,2.45,.16,5.4,'grass',-side*Math.atan(.5));for(const z of [-2.45,0,2.45])box(g,side*1.05,3.02,z,2.4,.13,.13,'wood',-side*Math.atan(.5));}
 return g;}
 function preview(group){group.traverse(m=>{if(m.isMesh){m.userData.solidMaterial=m.material;m.material=ghost;}});}
 function solid(group){group.traverse(m=>{if(m.isMesh&&m.userData.solidMaterial)m.material=m.userData.solidMaterial;});}
 function furnish(id){const g=new THREE.Group();if(id==='woodcutting'){const block=new THREE.Group();block.userData.choppingBlock=true;g.add(block);block.position.set(-1.4,0,3.7);const stump=new THREE.Mesh(new THREE.CylinderGeometry(.39,.46,.65,10),materials.wood);stump.position.y=.325;block.add(stump);const top=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.04,10),materials.wall);top.position.y=.65;block.add(top);for(let i=0;i<3;i++)for(let j=0;j<2;j++)box(g,1.2,.35+j*.22,-1.7+i*.25,1,.22,.22,'wood');return g;}for(const x of [-1.25,1.25]){box(g,x,.36,-1.15,.8,.32,1.9,'wood');box(g,x,.57,-1.15,.74,.14,1.8,'cloth');box(g,x,.67,-1.83,.68,.12,.35,'cloth');}box(g,1.2,.48,1.65,.9,.56,.55,'wood');box(g,1.2,.79,1.65,.94,.1,.59,'wall');const hearth=new THREE.Group();hearth.position.set(-1.25,0,1.65);g.add(hearth);hearth.userData.fireplace=true;box(hearth,0,.29,0,.85,.18,.85,'stone');for(let i=0;i<8;i++){const a=i*Math.PI/4;box(hearth,Math.cos(a)*.33,.43,Math.sin(a)*.33,.22,.22,.22,'stone');}box(hearth,0,.34,0,.35,.12,.35,'fire');return g;}
 return {section,preview,solid,furnish};
}
