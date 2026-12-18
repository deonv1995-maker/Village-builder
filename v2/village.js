import {height,villageSites,paths,pathDistance,hash} from './world.js';
// Alpha 3: rustic storybook medieval architecture; layered golden thatch, cream plaster, irregular timber. Keep world rendering unchanged.
export function createVillage(T,scene){
 const root=new T.Group(), buildings=[],doors=[];
 const mat=(c)=>new T.MeshLambertMaterial({color:c,flatShading:true});
 const m={stone:mat(0x898477),mortar:mat(0x645e52),plaster:mat(0xe0cba5),wood:mat(0x795035),trim:mat(0xa77b4d),roof:mat(0xc49a43),thatch:mat(0xe0b95e),shadow:mat(0x34291f),door:mat(0x59402d),glass:mat(0x4c6661),iron:mat(0x302c28)};
 const box=(g,w,h,d,x,y,z,material,rz=0)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),material);o.position.set(x,y,z);o.rotation.z=rz;g.add(o);return o;};
 const beam=(g,a,b,r,material)=>{const d=new T.Vector3().subVectors(b,a),o=new T.Mesh(new T.CylinderGeometry(r*.83,r,d.length(),6),material);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());g.add(o);return o;};
 const seed=(i)=>{const n=Math.sin(i*127.1+21.7)*43758.5453;return n-Math.floor(n);};
 for(const site of villageSites){const g=new T.Group();g.position.set(site.x,height(site.x,site.z),site.z);g.rotation.y=site.rot;root.add(g);
 const w=5,d=4.5,eave=2.65,ridge=5.15; const open=false; g.scale.set(site.w/w,site.type==='storage'?.85:1,site.d/d);
 // Individually varied stones form a visible uneven footing.
 box(g,w+.35,.3,d+.35,0,.08,0,m.stone);
 for(let side of [-1,1])for(let i=0;i<13;i++){const x=-w/2+(i+.5)*w/13,h=.27+.13*seed(i+side*30);box(g,w/13-.025,h,.22,x,.26,side*(d/2+.1),i%3?m.stone:m.mortar);}
 for(let side of [-1,1])for(let i=0;i<11;i++){const z=-d/2+(i+.5)*d/11;box(g,.22,.28+.11*seed(i+50),d/11-.03,side*(w/2+.1),.28,z,i%4?m.stone:m.mortar);}
 // Walls are inset behind substantial posts, with framed timber sections.
 const walls=[], furniture=[]; const floor=.35, wallH=eave-floor;
 const solid=(ww,hh,dd,x,y,z,material=m.plaster)=>{box(g,ww,hh,dd,x,y,z,material);walls.push({x,z,w:ww,d:dd});};
 solid(.18,wallH,d,-w/2+.1,floor+wallH/2,0);solid(.18,wallH,d,w/2-.1,floor+wallH/2,0);
 solid(w,wallH,.18,0,floor+wallH/2,d/2-.1);
 const opening=1.35;for(const side of [-1,1])solid((w-opening)/2,wallH,.18,side*(w+opening)/4,floor+wallH/2,-d/2+.1);
 box(g,opening,eave-2.35,.18,0,(eave+2.35)/2,-d/2+.1,m.plaster);
 box(g,w-.22,.12,d-.22,0,.29,0,m.trim);
 for(let i=0;i<9;i++)box(g,w-.25,.025,.035,0,.36,-1.9+i*.46,m.wood);
 buildings.push({g,w,d,walls,furniture,floor});
 for(const x of [-w/2,w/2])for(const z of [-d/2,d/2])beam(g,new T.Vector3(x,.35,z),new T.Vector3(x+.045,eave,z+.025),.17,m.wood);
 for(const z of [-d/2,d/2]){beam(g,new T.Vector3(-w/2,eave,z),new T.Vector3(w/2,eave,z),.15,m.wood);if(z>0)beam(g,new T.Vector3(-w/2,1.45,z),new T.Vector3(w/2,1.45,z),.09,m.trim);}
 for(const x of [-w/2,w/2])beam(g,new T.Vector3(x,eave,-d/2),new T.Vector3(x,eave,d/2),.15,m.wood);
 if(!open){
 // Deep door surround and inset dark doorway on front wall.
 const hinge=new T.Group();hinge.position.set(-.65,.35,-d/2+.06);hinge.userData.moving=true;g.add(hinge);
 box(hinge,1.28,1.96,.12,.64,.98,0,m.door);
 for(let i=0;i<5;i++)box(hinge,.035,1.9,.15,.12+i*.24,.98,0,m.trim);
 for(const y of [.35,1.55])box(hinge,1.16,.09,.17,.64,y,0,m.iron);
 box(hinge,.09,.12,.22,1.12,1,0,m.iron);
 doors.push({hinge,g,angle:0,target:0});
 for(const x of [-.72,.72])box(g,.13,2.1,.24,x,1.37,-d/2-.02,m.trim);
 box(g,1.56,.17,.27,0,2.43,-d/2-.02,m.wood);
 // Windows are recessed, with frames, mullions, sills and shutters.
 for(const x of [-1.58,1.58]){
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
 const roofHalf=w/2+.65,roofFront=d/2+.62;
 // Thick, staggered thatch courses follow a curved roof profile. Batch by material.
 const roofY=u=>ridge-(ridge-eave)*(u+.12*Math.sin(Math.PI*u));
 const roofBatches=[[],[],[]], roofMats=[m.roof,m.thatch,mat(0xb58b39)];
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
 for(const z of [-1.15,1.15]){beam(g,new T.Vector3(x,.45,z-.95),new T.Vector3(x,eave-.12,z+.75),.095,m.wood);beam(g,new T.Vector3(x,.4,z),new T.Vector3(x,eave,z),.10,m.wood);}
 box(g,.15,.16,d, x,1.25,0,m.trim);
 }
 for(const z of [d/2+.12])for(const side of [-1,1])beam(g,new T.Vector3(side*2.35,.45,z),new T.Vector3(side*.7,1.25,z),.09,m.wood);
 // Asymmetric sheltered entry with golden lean-to and exposed supports.
 for(const x of [-.95,.95])beam(g,new T.Vector3(x,.2,-3.35),new T.Vector3(x,2.25,-3.35),.105,m.wood);
 const porch=box(g,2.35,.22,1.65,0,2.48,-2.95,m.thatch);porch.rotation.x=-.30;
 box(g,2.05,.17,1.15,0,.18,-2.95,m.stone);
 for(const x of [-.95,.95])beam(g,new T.Vector3(x,1.65,-3.35),new T.Vector3(x,2.3,-2.45),.075,m.trim);
 beam(g,new T.Vector3(0,ridge+.06,-roofFront),new T.Vector3(0,ridge+.06,roofFront),.13,m.trim);
 // Gable infill and decorative diagonal bracing.
 for(const z of [-d/2-.015,d/2+.015]){
 const verts=[-w/2,eave,z,w/2,eave,z,0,ridge-.12,z];
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex([0,1,2]);geo.computeVertexNormals();
 g.add(new T.Mesh(geo,new T.MeshLambertMaterial({color:0xa68a65,side:T.DoubleSide})));
 beam(g,new T.Vector3(-w/2,eave,z-.02),new T.Vector3(0,ridge-.12,z-.02),.09,m.wood);
 beam(g,new T.Vector3(w/2,eave,z-.02),new T.Vector3(0,ridge-.12,z-.02),.09,m.wood);
 }
 // Off-centre masonry chimney and a small timber entrance step.
 if(site.type==='house'||site.type==='workshop'){box(g,.68,1.75,.66,1.35,4.15,.55,m.stone);
 box(g,.85,.18,.83,1.35,5.03,.55,m.mortar);}
 box(g,1.75,.22,.85,0,.23,-d/2-.68,m.stone);
 // Irregular faceted stone skirt and a small woodpile lend the house a lived-in silhouette.
 const rockGeo=new T.DodecahedronGeometry(1,0);
 for(const side of [-1,1])for(let i=0;i<12;i++){const o=new T.Mesh(rockGeo,i%4===0?m.mortar:m.stone);o.position.set(side*2.55,.22,-2.1+i*.38);o.scale.set(.24,.23+seed(i)*.09,.25);o.rotation.y=i*2.4;g.add(o);}
 for(let i=0;i<7;i++){const x=1.75+(i%3)*.24,y=.19+Math.floor(i/3)*.24;beam(g,new T.Vector3(x,y,-2.65),new T.Vector3(x,y,-3.05),.12,m.wood);}
 // Profession-specific props; static showcase, not interactive production.
 const log=(x,y,z,len=.9,r=.15)=>beam(g,new T.Vector3(x,y,z-len/2),new T.Vector3(x,y,z+len/2),r,m.wood);
 const chest=(x,z)=>{furniture.push({x,z,w:.92,d:.62});box(g,.85,.55,.55,x,.65,z,m.wood);box(g,.92,.13,.62,x,.98,z,m.trim);for(const dx of [-.28,.28])box(g,.07,.65,.58,x+dx,.7,z,m.iron);};
 const table=(x,z)=>{furniture.push({x,z,w:1.4,d:.75});box(g,1.4,.13,.75,x,1.05,z,m.trim);for(const dx of [-.55,.55])for(const dz of [-.25,.25])box(g,.12,.65,.12,x+dx,.67,z+dz,m.wood);};
 if(site.type==='house'){for(const x of [-1.65,1.65]){furniture.push({x,z:.85,w:.9,d:1.75});box(g,.9,.27,1.75,x,.53,.85,m.wood);box(g,.83,.17,1.6,x,.75,.85,mat(0xc7b68a));box(g,.72,.15,.4,x,.88,1.4,mat(0xe9dfc8));box(g,.84,.08,.95,x,.87,.55,mat(0x8b5140));}chest(-1.6,-.85);table(1.5,-.85);box(g,1.05,.85,.55,0,.78,1.85,m.stone);box(g,.65,.45,.06,0,.66,1.54,m.shadow);box(g,1.2,.15,.75,0,1.25,1.85,m.stone);box(g,.7,1.4,.5,0,1.95,1.9,m.stone);}
 if(site.type==='woodcutting'){for(let i=0;i<12;i++)log(1.3+(i%3)*.31,.55+Math.floor(i/3)*.28,1.1,1.6);chest(-1.4,1.4);const stump=new T.Mesh(new T.CylinderGeometry(.39,.48,.65,9),m.wood);stump.position.set(-1.6,.35,-3.65);g.add(stump);box(g,.7,.06,.7,-1.6,.69,-3.65,m.trim);for(const z of [-.5,.5])for(const side of [-1,1])beam(g,new T.Vector3(.9+side*.4,.15,z),new T.Vector3(.9-side*.22,.85,z),.08,m.wood);log(.9,.94,0,1.65,.2);}
 if(site.type==='hunter'){table(1.55,.85);chest(-1.6,.9);for(const x of [-1.1,1.1])box(g,.12,1.8,.12,x,1,1.65,m.wood);box(g,2.35,.12,.12,0,1.85,1.65,m.wood);for(let i=0;i<4;i++)box(g,.22,.38,.08,-.75+i*.5,1.53,1.65,mat(0xa35b48));const bone=mat(0xe7d7b4);box(g,.3,.4,.16,0,2.85,-2.32,bone);for(const side of [-1,1]){beam(g,new T.Vector3(side*.12,2.98,-2.4),new T.Vector3(side*.48,3.38,-2.4),.045,bone);beam(g,new T.Vector3(side*.32,3.2,-2.4),new T.Vector3(side*.58,3.25,-2.4),.035,bone);}}
 if(site.type==='workshop'){table(0,-1.1);chest(-1.4,1.2);box(g,.55,.18,.3,0,1.22,-1.1,m.iron);box(g,.22,.25,.22,0,1.08,-1.1,m.iron);for(let i=0;i<5;i++)box(g,.13,.07,.55,-.55+i*.23,1.15,-.65,m.trim);}
 if(site.type==='storage'){for(let i=0;i<4;i++){const o=new T.Mesh(new T.CylinderGeometry(.32,.38,.75,10),m.trim);o.position.set(-1.8+i*.48,.45,1.3);g.add(o);for(const y of [.2,.65]){const ring=new T.Mesh(new T.CylinderGeometry(.39,.39,.07,10),m.iron);ring.position.set(o.position.x,y,1.3);g.add(ring);}}chest(1.5,1.3);}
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
 function blocked(x,z){for(const b of buildings){b.g.worldToLocal(point.set(x,b.g.position.y,z));const r=.25/Math.min(b.g.scale.x,b.g.scale.z);for(const w of [...b.walls,...b.furniture])if(Math.abs(point.x-w.x)<w.w/2+r&&Math.abs(point.z-w.z)<w.d/2+r)return true;}for(const door of doors){door.hinge.worldToLocal(point.set(x,door.g.position.y,z));if(point.x>-.25&&point.x<1.53&&Math.abs(point.z)<.32)return true;}return false;}
 function surface(x,z){let y=height(x,z);for(const b of buildings){b.g.worldToLocal(point.set(x,b.g.position.y,z));if(Math.abs(point.x)<b.w/2+.05&&Math.abs(point.z)<b.d/2+.05)y=Math.max(y,b.g.position.y+b.floor*b.g.scale.y);}return y;}
 function target(camera){ray.setFromCamera(center,camera);ray.far=2.7;const hits=ray.intersectObjects(root.children,true);if(!hits.length)return null;let o=hits[0].object;while(o){const d=doors.find(d=>d.hinge===o);if(d)return d;o=o.parent;}return null;}
 function use(camera){const d=target(camera);if(d)d.target=d.target?0:Math.PI/2;}
 function step(dt,x,z){for(const d of doors){const old=d.angle;d.angle+=Math.sign(d.target-d.angle)*Math.min(Math.abs(d.target-d.angle),dt*2.8);d.hinge.rotation.y=d.angle;d.hinge.updateWorldMatrix(true,false);d.hinge.worldToLocal(point.set(x,d.g.position.y,z));if(point.x>-.25&&point.x<1.53&&Math.abs(point.z)<.32){d.angle=old;d.hinge.rotation.y=old;d.hinge.updateWorldMatrix(true,false);}}}
 return {root,sites:villageSites,blocked,surface,target,use,step};
}
