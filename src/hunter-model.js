import {HOOKS} from './hunting.js?v=0.0.46';
// Hunter-specific geometry; shared building shell, materials and collision remain in construction.
export function furnishHunter(T,g,box,materials){
 const rack=new T.Group();rack.name='Drying rack';rack.userData.dryingRack=true;g.add(rack);rack.position.set(-1.35,0,-.95);
 for(const z of [-.85,.85]){box(rack,0,1.12,z,.12,1.84,.12,'wood');box(rack,0,.27,z,.62,.14,.16,'wood');}
 for(const y of [1.35,1.92])box(rack,0,y,0,.12,.12,1.85,'wood');
 const iron=new T.MeshLambertMaterial({color:0x57534b});
 for(const z of HOOKS){const hook=new T.Mesh(new T.TorusGeometry(.065,.012,5,10,Math.PI*1.5),iron);hook.rotation.y=Math.PI/2;hook.position.set(0,1.78,z);rack.add(hook);}
 const table=new T.Group();table.name='Crafting table';table.userData.huntingTable=true;table.position.set(1.15,0,-1.25);g.add(table);
 for(const x of [-.36,.36])for(const z of [-.55,.55])box(table,x,.52,z,.12,.64,.12,'wood');
 for(let i=0;i<4;i++)box(table,-.39+i*.26,.88,0,.25,.12,1.45,'wall');
 box(table,0,.38,0,.85,.09,1.3,'wood');
 const chest=new T.Group();chest.name='Storage chest';chest.position.set(1.2,0,.85);g.add(chest);
 box(chest,0,.48,0,.95,.56,.65,'wood');box(chest,0,.79,0,1,.12,.7,'wall');
 for(const x of [-.32,.32]){box(chest,x,.48,.334,.07,.56,.025,'stone');box(chest,x,.86,0,.07,.025,.7,'stone');}box(chest,0,.66,.35,.13,.16,.04,'stone');
 return g;
}
export function addHunterSkull(T,g){
 const skull=new T.Group();skull.name='Deer skull trophy';skull.position.set(0,2.94,2.55);g.add(skull);
 const bone=new T.MeshLambertMaterial({color:0xe1d5b8}),dark=new T.MeshLambertMaterial({color:0x332b24}),antler=new T.MeshLambertMaterial({color:0xa48b67});
 function shape(x,y,z,sx,sy,sz,mat){const m=new T.Mesh(new T.IcosahedronGeometry(1,0),mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);skull.add(m);}
 shape(0,0,.07,.19,.21,.11,bone);shape(0,-.19,.10,.105,.22,.10,bone);
 for(const side of [-1,1]){shape(side*.115,.015,.153,.065,.058,.035,dark);const branch=(a,b,r)=>{const v=new T.Vector3(...a),w=new T.Vector3(...b),d=w.clone().sub(v);const m=new T.Mesh(new T.CylinderGeometry(r*.55,r,d.length(),6),antler);m.position.copy(v.add(w).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());skull.add(m);};const p=(x,y,z)=>[side*x,y,z];branch(p(.13,.12,0),p(.28,.27,.02),.042);branch(p(.28,.27,.02),p(.43,.48,.03),.034);branch(p(.43,.48,.03),p(.49,.65,.02),.025);branch(p(.28,.27,.02),p(.25,.48,.06),.025);branch(p(.43,.48,.03),p(.62,.55,.04),.022);}
 shape(0,-.32,.17,.035,.06,.025,dark);
}
