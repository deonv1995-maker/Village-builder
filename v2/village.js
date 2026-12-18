import {height,villageSites,paths,pathDistance,hash} from './world.js';
// Alpha 8: clear entrance circulation, roof-profile gables, functional annex furnishings and shared collision footprints.
export function createVillage(T,scene){
 const root=new T.Group(), buildings=[],doors=[];
 const materials=new Map();const mat=(c)=>{if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c,flatShading:true}));return materials.get(c);};
 const m={stone:mat(0x898477),mortar:mat(0x645e52),plaster:mat(0xe0cba5),wood:mat(0x795035),trim:mat(0xa77b4d),roof:mat(0xc49a43),thatch:mat(0xe0b95e),shadow:mat(0x34291f),door:mat(0x59402d),glass:mat(0x4c6661),iron:mat(0x302c28)};
 const box=(g,w,h,d,x,y,z,material,rz=0)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),material);o.position.set(x,y,z);o.rotation.z=rz;g.add(o);return o;};
 const beam=(g,a,b,r,material)=>{const d=new T.Vector3().subVectors(b,a),o=new T.Mesh(new T.CylinderGeometry(r*.83,r,d.length(),6),material);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());g.add(o);return o;};
 const seed=(i)=>{const n=Math.sin(i*127.1+21.7)*43758.5453;return n-Math.floor(n);};
 for(const site of villageSites){const g=new T.Group();g.position.set(site.x,height(site.x,site.z),site.z);g.rotation.y=site.rot;root.add(g);
 const profiles={house:[2.85,5.65,.7,0],woodcutting:[2.55,3.65,.95,1],hunter:[2.65,4.25,.85,2],workshop:[3.15,4.65,1.05,3],storage:[3.65,6.15,.45,4]};
 const [eave,ridge,overhang,style]=profiles[site.type],w=5,d=4.5,open=false;g.scale.set(site.w/w,1,site.d/d);
 const wallMat=style===1||style===4?m.wood:style===2?m.trim:m.plaster;
 const plankMats=[mat(0x896443),mat(0xa47b50),mat(0x96704b),mat(0xb08a60)];
 // Individually varied stones form a visible uneven footing.
 box(g,w+.35,.3,d+.35,0,.08,0,m.stone);
 for(let side of [-1,1])for(let i=0;i<13;i++){const x=-w/2+(i+.5)*w/13,h=.27+.13*seed(i+side*30);box(g,w/13-.025,h,.22,x,.26,side*(d/2+.1),i%3?m.stone:m.mortar);}
 for(let side of (style===0||style===1||style===3?[1]:[-1,1]))for(let i=0;i<11;i++){const z=-d/2+(i+.5)*d/11;box(g,.22,.28+.11*seed(i+50),d/11-.03,side*(w/2+.1),.28,z,i%4?m.stone:m.mortar);}
 // Walls are inset behind substantial posts, with framed timber sections.
 const walls=[], furniture=[]; const floor=.35, wallH=eave-floor;
 const solid=(ww,hh,dd,x,y,z,material=wallMat)=>{box(g,ww,hh,dd,x,y,z,material);walls.push({x,z,w:ww,d:dd});};
 if(style===0){solid(.18,wallH,1.5,-2.4,floor+wallH/2,-1.5);solid(.18,wallH,.7,-2.4,floor+wallH/2,1.9);}else if(style===1||style===3){solid(.18,wallH,1.65,-2.4,floor+wallH/2,1.42);for(const z of [-2.05,-.65])solid(.19,wallH,.19,-2.4,floor+wallH/2,z,m.wood);}else solid(.18,wallH,d,-2.4,floor+wallH/2,0);
 solid(.18,wallH,d,2.4,floor+wallH/2,0);
 solid(w,wallH,.18,0,floor+wallH/2,d/2-.1);
 const opening=style===4?2.5:1.35;for(const side of [-1,1])solid((w-opening)/2,wallH,.18,side*(w+opening)/4,floor+wallH/2,-d/2+.1);
 box(g,opening,eave-2.35,.18,0,(eave+2.35)/2,-d/2+.1,wallMat);
 box(g,w-.22,.12,d-.22,0,.29,0,m.trim);
 for(let i=0;i<18;i++){const x=-2.375+(i+.5)*4.75/18;for(let j=0;j<3;j++)box(g,4.75/18-.012,.035,1.4,x,.36,-1.4+j*1.4,plankMats[(i+j*3)%4]);}
 for(const z of [-1.65,0,1.65]){beam(g,new T.Vector3(-2.35,eave-.12,z),new T.Vector3(2.35,eave-.12,z),.115,m.wood);for(const side of [-1,1])beam(g,new T.Vector3(side*2.35,eave-.12,z),new T.Vector3(0,ridge-.25,z),.09,m.trim);}
 for(const side of (style===0||style===1||style===3?[1]:[-1,1])){box(g,.09,.18,4.1,side*2.28,.48,0,m.wood);for(const z of [-1.5,0,1.5])box(g,.13,eave-.45,.13,side*2.25,(eave+.35)/2,z,m.trim);}
 for(const x of (style===4?[]:[-1.58,1.58])){box(g,.84,.78,.07,x,1.9,-2.03,m.glass);box(g,.96,.1,.22,x,1.46,-1.99,m.trim);for(const dx of [-.45,.45])box(g,.1,.9,.1,x+dx,1.9,-2.01,m.wood);box(g,.07,.8,.1,x,1.9,-2,m.trim);}
 if(style===1||style===2||style===4)for(const side of (style===1?[1]:[-1,1]))for(let j=0;j<12;j++)box(g,.045,.045,4.5,side*2.49,.45+j*(eave-.5)/12,0,m.trim);
 buildings.push({g,w,d,walls,furniture,floor});
 for(const x of [-w/2,w/2])for(const z of [-d/2,d/2])beam(g,new T.Vector3(x,.35,z),new T.Vector3(x+.045,eave,z+.025),.17,m.wood);
 for(const z of [-d/2,d/2]){beam(g,new T.Vector3(-w/2,eave,z),new T.Vector3(w/2,eave,z),.15,m.wood);if(z>0)beam(g,new T.Vector3(-w/2,1.45,z),new T.Vector3(w/2,1.45,z),.09,m.trim);}
 for(const x of [-w/2,w/2])beam(g,new T.Vector3(x,eave,-d/2),new T.Vector3(x,eave,d/2),.15,m.wood);
 if(!open){
 // Deep door surround and inset dark doorway on front wall.
 const leaves=style===4?2:1,leafWidth=(opening-.07)/leaves;
 for(let i=0;i<leaves;i++){const sign=i===0?1:-1,hinge=new T.Group();hinge.position.set(sign*(-opening/2+.035),.35,-d/2+.06);hinge.userData.moving=true;g.add(hinge);
 box(hinge,leafWidth,1.96,.12,sign*leafWidth/2,.98,0,m.door);
 for(let j=1;j<6;j++)box(hinge,.035,1.9,.15,sign*leafWidth*j/6,.98,0,m.trim);
 for(const y of [.35,1.55])box(hinge,leafWidth-.12,.09,.17,sign*leafWidth/2,y,0,m.iron);
 box(hinge,.09,.12,.22,sign*(leafWidth-.14),1,0,m.iron);
 doors.push({hinge,g,angle:0,target:0,sign,width:leafWidth});}
 for(const x of [-opening/2-.05,opening/2+.05])box(g,.13,2.1,.24,x,1.37,-d/2-.02,m.trim);
 box(g,opening+.21,.17,.27,0,2.43,-d/2-.02,m.wood);
 // Windows are recessed, with frames, mullions, sills and shutters.
 for(const x of (style===4?[]:[-1.58,1.58])){
 box(g,.98,1.05,.12,x,1.9,-d/2-.12,m.shadow);
 box(g,.7,.77,.055,x,1.9,-d/2-.21,m.glass);
 for(const dx of [-.42,.42])box(g,.11,1.08,.16,x+dx,1.9,-d/2-.23,m.trim);
 for(const dy of [-.47,.47])box(g,1,.11,.16,x,1.9+dy,-d/2-.23,m.trim);
 box(g,.09,.82,.1,x,1.9,-d/2-.27,m.wood);
 box(g,.78,.09,.1,x,1.9,-d/2-.27,m.wood);
 box(g,1.25,.13,.36,x,1.33,-d/2-.29,m.stone);
 box(g,.3,.93,.12,x- .66,1.9,-d/2-.22,m.wood);
 box(g,.3,.93,.12,x+ .66,1.9,-d/2-.22,m.wood);
 }
 }
 // Pitched roof has thickness, end caps, layered shingles and timber rafters.
 const roofHalf=w/2+overhang,roofFront=d/2+(style===2?1.05:.62);
 // Thick, staggered thatch courses follow a curved roof profile. Batch by material.
 const roofY=u=>style===4?ridge-(ridge-eave)*(u<.55?u*.30/.55:.30+(u-.55)*.70/.45):ridge-(ridge-eave)*(u+(style===0?.16:.08)*Math.sin(Math.PI*u));
 const roofBatches=[[],[],[]], roofMats=style===3?[mat(0x965b42),mat(0xb97950),mat(0x794832)]:style===2?[mat(0x82764a),mat(0xa49760),mat(0x70633e)]:[m.roof,m.thatch,mat(0xb58b39)];
 for(const side of [-1,1]){const p=[],idx=[];for(let i=0;i<=8;i++){const u=i/8;for(const z of [-roofFront,roofFront])p.push(side*roofHalf*u,roofY(u)-.07,z);}for(let i=0;i<8;i++){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2);}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(idx);geo.computeVertexNormals();g.add(new T.Mesh(geo,new T.MeshLambertMaterial({color:0x785b35,side:T.DoubleSide})));}
 for(const side of [-1,1]){
 for(let row=0;row<7;row++)for(let col=0;col<10;col++){
 const u=(row+.5)/7,z=-roofFront+(col+.5)*2*roofFront/10, r=seed(row*31+col+side*91);
 const o=new T.Object3D();o.position.set(side*roofHalf*u,roofY(u)+.08+r*.045,z+(r-.5)*.07);
 o.rotation.z=side*Math.atan2(roofY(u+.01)-roofY(u-.01),roofHalf*.02);
 o.scale.set(Math.hypot(roofHalf/7,(ridge-eave)/7)+.11,.22+r*.09,2*roofFront/10+.045);o.updateMatrix();
 roofBatches[r>.78?1:r<.15?2:0].push(o.matrix.clone());
 }
 for(const z of [-roofFront,roofFront])for(let i=0;i<5;i++)beam(g,new T.Vector3(side*roofHalf*i/5,roofY(i/5),z),new T.Vector3(side*roofHalf*(i+1)/5,roofY((i+1)/5),z),.12,m.wood);
 }
 for(let i=0;i<3;i++){const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),roofMats[i],roofBatches[i].length);roofBatches[i].forEach((v,j)=>mesh.setMatrixAt(j,v));g.add(mesh);}
 // Timber bracing on every elevation, not just the entrance.
 for(const x of [-w/2,w/2]){
 for(const z of (x<0&&(style===0||style===1||style===3)?[]:[-1.15,1.15])){beam(g,new T.Vector3(x,.45,z-.95),new T.Vector3(x,eave-.12,z+.75),.095,m.wood);beam(g,new T.Vector3(x,.4,z),new T.Vector3(x,eave,z),.10,m.wood);}
 if(!(x<0&&(style===0||style===1||style===3)))box(g,.15,.16,d, x,1.25,0,m.trim);
 }
 for(const z of [d/2+.12])for(const side of [-1,1])beam(g,new T.Vector3(side*2.35,.45,z),new T.Vector3(side*.7,1.25,z),.09,m.wood);
 // Asymmetric sheltered entry with golden lean-to and exposed supports.
 if(style===0){for(const x of [-1.18,1.18])beam(g,new T.Vector3(x,.2,-3.35),new T.Vector3(x,2.25,-3.35),.105,m.wood);
 const porch=box(g,style===1||style===3?4.8:style===2?3.3:2.35,.22,style===2?2.1:1.65,0,2.48,-2.95,roofMats[1]);porch.rotation.x=-.30;
 box(g,2.05,.17,1.15,0,.18,-2.95,m.stone);
 for(const x of [-1.18,1.18])beam(g,new T.Vector3(x,1.65,-3.35),new T.Vector3(x,2.3,-2.45),.075,m.trim);}
 beam(g,new T.Vector3(0,ridge+.06,-roofFront),new T.Vector3(0,ridge+.06,roofFront),.13,m.trim);
 // Gable infill and decorative diagonal bracing.
 for(const z of [-d/2-.015,d/2+.015]){
 const verts=[],indices=[];for(let i=0;i<=16;i++){const x=-w/2+w*i/16;verts.push(x,eave,z,x,roofY(Math.abs(x)/roofHalf)-.07,z);if(i<16){const k=i*2;indices.push(k,k+1,k+2,k+1,k+3,k+2);}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals();
 g.add(new T.Mesh(geo,new T.MeshLambertMaterial({color:0xa68a65,side:T.DoubleSide})));
 beam(g,new T.Vector3(-w/2,eave,z-.02),new T.Vector3(0,ridge-.12,z-.02),.09,m.wood);
 beam(g,new T.Vector3(w/2,eave,z-.02),new T.Vector3(0,ridge-.12,z-.02),.09,m.wood);
 }
 // Off-centre masonry chimney and a small timber entrance step.
 if(style===0||style===3){box(g,.68,ridge-2,.66,1.35,(ridge+2)/2,.55,m.stone);box(g,.85,.18,.83,1.35,ridge+.1,.55,m.mortar);}
 box(g,style===4?2.8:1.75,.22,.85,0,.23,style===2?-4.55:-d/2-.68,m.stone);
 // Irregular faceted stone skirt and a small woodpile lend the house a lived-in silhouette.
 const rockGeo=new T.DodecahedronGeometry(1,0);
 for(const side of (style===0||style===1||style===3?[1]:[-1,1]))for(let i=0;i<12;i++){const o=new T.Mesh(rockGeo,i%4===0?m.mortar:m.stone);o.position.set(side*2.55,.22,-2.1+i*.38);o.scale.set(.24,.23+seed(i)*.09,.25);o.rotation.y=i*2.4;g.add(o);}
 if(style===0)for(let i=0;i<7;i++){const x=1.75+(i%3)*.24,y=.19+Math.floor(i/3)*.24;beam(g,new T.Vector3(x,y,-2.65),new T.Vector3(x,y,-3.05),.12,m.wood);}
 // Cross-wing and open work bays are real geometry, not facade decoration.
 const annex=(x,z,ww,dd,hh,material)=>{box(g,ww,.3,dd,x,.15,z,m.stone);box(g,ww,.1,dd,x,.31,z,m.trim);for(let i=0;i<Math.ceil(ww/.25);i++){const n=Math.ceil(ww/.25);box(g,ww/n-.012,.035,dd-.04,x-ww/2+(i+.5)*ww/n,.36,z,plankMats[i%4]);}buildings.push({g,w:ww,d:dd,cx:x,cz:z,walls:[],furniture:[],floor:.35});};
 if(style===0){annex(-3.45,.65,2.1,2.8,2.5,m.plaster);solid(.18,2.15,2.8,-4.5,1.425,.65);for(const z of [-.75,2.05])solid(2.1,2.15,.18,-3.45,1.425,z);for(const side of [-1,1]){const roof=box(g,2.5,.24,1.85,-3.45,3.05,.65+side*.72,m.thatch);roof.rotation.x=side*.65;}for(const z of [-.75,2.05])box(g,2.1,.18,.18,-3.45,2.5,z,m.wood);}
 if(style===1||style===3){annex(-3.55,0,2.1,4.3,2.5,m.wood);const canopy=box(g,2.8,.24,4.7,-3.65,eave-.15,0,roofMats[0]);canopy.rotation.z=.22;for(const z of [-2,0,2])solid(.2,eave-.5,.2,-4.55,(eave+.2)/2,z,m.wood);if(style===3){solid(1.25,.85,1.2,-3.6,.78,1.2,m.stone);box(g,.85,.15,.85,-3.6,1.3,1.2,m.iron);box(g,.65,2.3,.65,-4.1,2.25,1.6,m.stone);}}
 if(style===2){annex(0,-3.25,4.6,1.9,2.4,m.wood);for(const x of [-2.15,2.15]){solid(.16,2.2,.16,x,1.4,-4.05,m.wood);box(g,.12,.12,1.7,x,1.05,-3.25,m.trim);}const canopy=box(g,4.9,.23,2.4,0,2.55,-3.25,roofMats[1]);canopy.rotation.x=-.18;}
 if(style===4){box(g,4.55,.2,1.7,0,2.85,1.25,m.trim);for(const x of [-2.05,2.05])solid(.18,2.5,.18,x,1.6,.5,m.wood);for(let i=0;i<5;i++)box(g,.55,.45,.55,-1.6+i*.8,3.18,1.45,m.wood);}
 // Distinct external details without altering the walkable footprint.
 if(style===0){box(g,1.45,.23,.7,-1.45,1.15,-2.65,m.trim);for(let i=0;i<5;i++){const o=new T.Mesh(new T.IcosahedronGeometry(.15,0),mat(i%2?0xc94c54:0xe5bc43));o.position.set(-1.95+i*.24,1.39,-2.65);g.add(o);}}
 if(style===4){box(g,1.55,1.05,.14,0,eave+.4,-2.28,m.wood);for(const x of [-.72,.72])box(g,.12,1.1,.2,x,eave+.4,-2.38,m.trim);box(g,.13,1.1,.2,0,eave+.4,-2.38,m.trim);beam(g,new T.Vector3(-.65,eave,-2.4),new T.Vector3(.65,eave+.85,-2.4),.065,m.trim);}
 if(style===3){for(const x of [-2.15,2.15])box(g,.38,1.9,.4,x,1.25,-2.38,m.stone);}
 // Profession-specific props; static showcase, not interactive production.
 const log=(x,y,z,len=.9,r=.15)=>beam(g,new T.Vector3(x,y,z-len/2),new T.Vector3(x,y,z+len/2),r,m.wood);
 const chest=(x,z)=>{furniture.push({x,z,w:.92,d:.62});box(g,.85,.55,.55,x,.65,z,m.wood);box(g,.92,.13,.62,x,.98,z,m.trim);for(const dx of [-.28,.28])box(g,.07,.65,.58,x+dx,.7,z,m.iron);};
 const table=(x,z)=>{furniture.push({x,z,w:1.4,d:.75});box(g,1.4,.13,.75,x,1.05,z,m.trim);for(const dx of [-.55,.55])for(const dz of [-.25,.25])box(g,.12,.65,.12,x+dx,.67,z+dz,m.wood);};
 if(site.type==='house'){for(const x of [-3.45,1.65]){furniture.push({x,z:.85,w:.9,d:1.75});box(g,.9,.27,1.75,x,.53,.85,m.wood);box(g,.83,.17,1.6,x,.75,.85,mat(0xc7b68a));box(g,.72,.15,.4,x,.88,1.4,mat(0xe9dfc8));box(g,.84,.08,.95,x,.87,.55,mat(0x8b5140));}chest(-1.65,-1.65);table(1.5,-.85);furniture.push({x:0,z:1.85,w:1.2,d:.75});box(g,1.05,.85,.55,0,.78,1.85,m.stone);box(g,.65,.45,.06,0,.66,1.54,m.shadow);box(g,1.2,.15,.75,0,1.25,1.85,m.stone);box(g,.7,1.4,.5,0,1.95,1.9,m.stone);}
 if(site.type==='woodcutting'){for(let i=0;i<12;i++)log(1.3+(i%3)*.31,.55+Math.floor(i/3)*.28,1.1,1.6);chest(-1.4,1.4);const stump=new T.Mesh(new T.CylinderGeometry(.39,.48,.65,9),m.wood);stump.position.set(-3.55,.68,-1.45);g.add(stump);box(g,.7,.06,.7,-3.55,1.02,-1.45,m.trim);furniture.push({x:-3.55,z:-1.45,w:.9,d:.9},{x:1.6,z:1.1,w:1.05,d:1.6},{x:.9,z:0,w:.9,d:1.65});for(const z of [-.5,.5])for(const side of [-1,1])beam(g,new T.Vector3(.9+side*.4,.15,z),new T.Vector3(.9-side*.22,.85,z),.08,m.wood);log(.9,.94,0,1.65,.2);}
 if(site.type==='hunter'){furniture.push({x:0,z:1.65,w:2.35,d:.35});table(1.55,.85);chest(-1.6,.9);for(const x of [-1.1,1.1])box(g,.12,1.8,.12,x,1,1.65,m.wood);box(g,2.35,.12,.12,0,1.85,1.65,m.wood);for(let i=0;i<4;i++)box(g,.22,.38,.08,-.75+i*.5,1.53,1.65,mat(0xa35b48));const bone=mat(0xe7d7b4);box(g,.3,.4,.16,0,2.85,-2.32,bone);for(const side of [-1,1]){beam(g,new T.Vector3(side*.12,2.98,-2.4),new T.Vector3(side*.48,3.38,-2.4),.045,bone);beam(g,new T.Vector3(side*.32,3.2,-2.4),new T.Vector3(side*.58,3.25,-2.4),.035,bone);}}
 if(site.type==='workshop'){table(1.35,.8);chest(-1.4,1.2);box(g,.55,.18,.3,1.35,1.22,.8,m.iron);box(g,.22,.25,.22,1.35,1.08,.8,m.iron);for(let i=0;i<5;i++)box(g,.13,.07,.55,.8+i*.23,1.15,1.15,m.trim);}
 if(site.type==='storage'){for(let i=0;i<4;i++){const o=new T.Mesh(new T.CylinderGeometry(.32,.38,.75,10),m.trim);o.position.set(-1.8+i*.85,.735,1.3);furniture.push({x:o.position.x,z:1.3,w:.78,d:.78});g.add(o);for(const y of [.48,.93]){const ring=new T.Mesh(new T.CylinderGeometry(.39,.39,.07,10),m.iron);ring.position.set(o.position.x,y,1.3);g.add(ring);}}chest(1.65,1.95);}
 // Shared interior finishing, with profession-specific contents.
 const shelf=(x,z)=>{furniture.push({x,z,w:1.15,d:.42});for(const dx of [-.53,.53])box(g,.1,1.55,.42,x+dx,1.12,z,m.wood);for(const y of [.55,1.05,1.55])box(g,1.15,.09,.43,x,y,z,m.trim);};
 const crate=(x,y,z)=>{box(g,.48,.43,.44,x,y,z,m.trim);for(const dx of [-.19,.19])box(g,.07,.46,.47,x+dx,y,z,m.wood);};
 const pot=(x,y,z)=>{const o=new T.Mesh(new T.CylinderGeometry(.12,.18,.25,9),mat(0xa46a46));o.position.set(x,y,z);g.add(o);};
 if(style===0){box(g,1.12,.025,1.6,0,.395,-.45,mat(0x944c3d));for(const x of [-.48,.48])box(g,.065,.028,1.6,x,.4,-.45,mat(0xd3b16e));pot(1.35,1.24,-.85);pot(1.7,1.24,-.85);for(const x of [-3.45,1.65])box(g,.9,.55,.1,x,.82,1.7,m.wood);}
 if(style===1){for(const x of [-1.9,-.9])box(g,.12,1.3,.12,x,1,1.85,m.wood);for(const y of [.65,1.15])box(g,1.2,.12,.45,-1.4,y,1.85,m.trim);for(let i=0;i<4;i++)log(-1.8+i*.23,1.35,1.8,.48,.09);}
 if(style===2){const hide=mat(0x986b46);for(const x of [-1.5,-.85]){const o=new T.Mesh(new T.DodecahedronGeometry(1,0),hide);o.scale.set(.28,.55,.06);o.position.set(x,1.75,2.05);g.add(o);}pot(1.45,1.24,.85);}
 if(style===3){shelf(-1.55,-.65);for(let i=0;i<2;i++)crate(-1.82+i*.54,.81,-.65);for(let i=0;i<4;i++){box(g,.045,.48,.05,-1.95+i*.23,1.8,2.04,m.trim);box(g,.17,.09,.1,-1.95+i*.23,2.03,2.04,m.iron);}}
 if(style===4){shelf(-1.65,-.65);for(let i=0;i<2;i++)crate(-1.92+i*.54,.81,-.65);for(const x of [1.45,1.95]){crate(x,.58,-.7);crate(x,1.02,-.7);furniture.push({x,z:-.7,w:.48,d:.44});}for(const x of [-.6,0,.6]){const o=new T.Mesh(new T.DodecahedronGeometry(1,0),mat(0xb6a07a));o.scale.set(.25,.38,.24);o.position.set(x,.73,1.85);g.add(o);furniture.push({x,z:1.85,w:.5,d:.48});}}
 }
 // Batch all static architecture by material to avoid hundreds of draw calls per house.
 root.updateMatrixWorld(true);const batches=new Map(),remove=[];
 root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.parent?.userData.moving)return;const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();geo.applyMatrix4(o.matrixWorld);let b=batches.get(o.material);if(!b){b={p:[],n:[]};batches.set(o.material,b);}for(const v of geo.attributes.position.array)b.p.push(v);for(const v of geo.attributes.normal.array)b.n.push(v);geo.dispose();remove.push(o);});
 for(const o of remove){o.removeFromParent();}for(const [material,b] of batches){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3));geo.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));root.add(new T.Mesh(geo,material));}
 // Terrain-following paths and deterministic, instanced garden foliage.
 const pp=[],pi=[];for(const path of paths)for(let j=1;j<path.length;j++){const [a,b]=path[j-1],[c,d]=path[j],dx=c-a,dz=d-b,len=Math.hypot(dx,dz),n=Math.ceil(len/.35),base=pp.length/3;for(let i=0;i<=n;i++){const t=i/n,x=a+dx*t,z=b+dz*t,w=.95+.13*Math.sin(x*2+z);for(const side of [-1,1]){const xx=x-side*dz/len*w,zz=z+side*dx/len*w;pp.push(xx,height(xx,zz)+.045,zz);}}for(let i=0;i<n;i++){const k=base+i*2;pi.push(k,k+1,k+2,k+1,k+3,k+2);}}
 const pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(pp,3));pg.setIndex(pi);pg.computeVertexNormals();root.add(new T.Mesh(pg,new T.MeshLambertMaterial({color:0xc6a16d,side:T.DoubleSide})));
 const groups=[[],[],[],[],[],[]], colors=[0x58883c,0x7eaa48,0xc73748,0xf4c94f,0xd18ad9,0xfff1d4],dummy=new T.Object3D();
 function plant(k,x,y,z,sx,sy,sz){dummy.position.set(x,y,z);dummy.rotation.set(0,hash(Math.floor(x*100),Math.floor(z*100))*6.28,0);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();groups[k].push(dummy.matrix.clone());}
 for(let i=0;i<650;i++){const x=3+hash(i,91)*33,z=-27+hash(i,92)*23;if(pathDistance(x,z)<1.35||villageSites.some(s=>Math.abs(x-s.x)<s.w/2+1.8&&Math.abs(z-s.z)<s.d/2+2.1))continue;const y=height(x,z);if(i%9===0){for(let j=0;j<5;j++){const a=j*2.4;plant(j%2,x+Math.cos(a)*.22,y+.29,z+Math.sin(a)*.22,.34,.38,.34);plant(2,x+Math.cos(a)*.36,y+.42,z+Math.sin(a)*.36,.065,.065,.065);}}else{plant(i%2,x,y+.10,z,.12,.19,.12);if(i%3===0){plant(0,x,y+.19,z,.025,.18,.025);plant(3+Math.floor(hash(i,93)*3),x,y+.36,z,.09,.045,.09);}}}
 for(let i=0;i<groups.length;i++){const mesh=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),mat(colors[i]),groups[i].length);groups[i].forEach((v,j)=>mesh.setMatrixAt(j,v));root.add(mesh);}
 scene.add(root);
 const point=new T.Vector3(), ray=new T.Raycaster(),center=new T.Vector2();
 function blocked(x,z){for(const b of buildings){b.g.worldToLocal(point.set(x,b.g.position.y,z));const r=.25/Math.min(b.g.scale.x,b.g.scale.z);for(const w of [...b.walls,...b.furniture])if(Math.abs(point.x-w.x)<w.w/2+r&&Math.abs(point.z-w.z)<w.d/2+r)return true;}for(const door of doors){door.hinge.worldToLocal(point.set(x,door.g.position.y,z));if(point.x*door.sign>-.25&&point.x*door.sign<door.width+.25&&Math.abs(point.z)<.32)return true;}return false;}
 function surface(x,z){let y=height(x,z);for(const b of buildings){b.g.worldToLocal(point.set(x,b.g.position.y,z));if(Math.abs(point.x-(b.cx||0))<b.w/2+.05&&Math.abs(point.z-(b.cz||0))<b.d/2+.05)y=Math.max(y,b.g.position.y+b.floor*b.g.scale.y);}return y;}
 function target(camera){ray.setFromCamera(center,camera);ray.far=2.7;const hits=ray.intersectObjects(root.children,true);if(!hits.length)return null;let o=hits[0].object;while(o){const d=doors.find(d=>d.hinge===o);if(d)return d;o=o.parent;}return null;}
 function use(camera){const d=target(camera);if(d){const open=!d.target;for(const leaf of doors.filter(v=>v.g===d.g))leaf.target=open?leaf.sign*Math.PI/2:0;}}
 function step(dt,x,z){for(const d of doors){const old=d.angle;d.angle+=Math.sign(d.target-d.angle)*Math.min(Math.abs(d.target-d.angle),dt*2.8);d.hinge.rotation.y=d.angle;d.hinge.updateWorldMatrix(true,false);d.hinge.worldToLocal(point.set(x,d.g.position.y,z));if(point.x*d.sign>-.25&&point.x*d.sign<d.width+.25&&Math.abs(point.z)<.32){d.angle=old;d.hinge.rotation.y=old;d.hinge.updateWorldMatrix(true,false);}}}
 return {root,sites:villageSites,blocked,surface,target,use,step};
}
