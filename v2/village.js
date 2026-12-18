import {height} from './world.js';
// Alpha 2 architectural style study: one detailed house, not a repeated placeholder kit.
export const villageSites=Object.freeze([{type:'house',x:12,z:-12,w:5,d:4.5,h:3.2,rot:.12}]);
export function createVillage(T,scene){
 const root=new T.Group();
 const mat=(c)=>new T.MeshLambertMaterial({color:c,flatShading:true});
 const m={stone:mat(0x898477),mortar:mat(0x645e52),plaster:mat(0xb8a382),wood:mat(0x66472f),trim:mat(0x9a7349),roof:mat(0x9b8050),thatch:mat(0xbba16a),shadow:mat(0x34291f),door:mat(0x59402d),glass:mat(0x4c6661),iron:mat(0x302c28)};
 const box=(g,w,h,d,x,y,z,material,rz=0)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),material);o.position.set(x,y,z);o.rotation.z=rz;g.add(o);return o;};
 const beam=(g,a,b,r,material)=>{const d=new T.Vector3().subVectors(b,a),o=new T.Mesh(new T.CylinderGeometry(r*.83,r,d.length(),6),material);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());g.add(o);return o;};
 const seed=(i)=>{const n=Math.sin(i*127.1+21.7)*43758.5453;return n-Math.floor(n);};
 const g=new T.Group(),site=villageSites[0];g.position.set(site.x,height(site.x,site.z),site.z);g.rotation.y=site.rot;root.add(g);
 const w=5,d=4.5,eave=3.05,ridge=4.55;
 // Individually varied stones form a visible uneven footing.
 box(g,w+.35,.3,d+.35,0,.08,0,m.stone);
 for(let side of [-1,1])for(let i=0;i<13;i++){const x=-w/2+(i+.5)*w/13,h=.27+.13*seed(i+side*30);box(g,w/13-.025,h,.22,x,.26,side*(d/2+.1),i%3?m.stone:m.mortar);}
 for(let side of [-1,1])for(let i=0;i<11;i++){const z=-d/2+(i+.5)*d/11;box(g,.22,.28+.11*seed(i+50),d/11-.03,side*(w/2+.1),.28,z,i%4?m.stone:m.mortar);}
 // Walls are inset behind substantial posts, with framed timber sections.
 box(g,w-.2,eave-.45,d-.2,0,(eave-.45)/2+.35,0,m.plaster);
 for(const x of [-w/2,w/2])for(const z of [-d/2,d/2])beam(g,new T.Vector3(x,.35,z),new T.Vector3(x+.045,eave,z+.025),.17,m.wood);
 for(const z of [-d/2,d/2]){beam(g,new T.Vector3(-w/2,eave,z),new T.Vector3(w/2,eave,z),.15,m.wood);beam(g,new T.Vector3(-w/2,1.45,z),new T.Vector3(w/2,1.45,z),.09,m.trim);}
 for(const x of [-w/2,w/2])beam(g,new T.Vector3(x,eave,-d/2),new T.Vector3(x,eave,d/2),.15,m.wood);
 // Deep door surround and inset dark doorway on front wall.
 box(g,1.18,2.02,.15,0,1.34,-d/2-.12,m.shadow);
 box(g,.94,1.83,.07,0,1.3,-d/2-.22,m.door);
 for(const x of [-.57,.57])box(g,.13,2.1,.24,x,1.37,-d/2-.25,m.trim);
 box(g,1.36,.17,.27,0,2.43,-d/2-.25,m.wood);
 for(let i=0;i<4;i++)box(g,.045,1.68,.075,-.35+i*.23,1.3,-d/2-.27,m.trim);
 box(g,.09,.13,.09,.3,1.24,-d/2-.32,m.iron);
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
 // Pitched roof has thickness, end caps, layered shingles and timber rafters.
 const roofHalf=w/2+.65,roofFront=d/2+.62;
 for(const side of [-1,1]){
 const verts=[0,ridge,-roofFront,side*roofHalf,eave,-roofFront,side*roofHalf,eave,roofFront,0,ridge,roofFront];
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();
 g.add(new T.Mesh(geo,new T.MeshLambertMaterial({color:0x887048,side:T.DoubleSide,flatShading:true})));
 for(let row=0;row<9;row++)for(let col=0;col<12;col++){
 const u=(row+.5)/9, v=(col+.5)/12;
 const xx=side*roofHalf*u,zz=-roofFront+2*roofFront*v;
 const yy=ridge+(eave-ridge)*u+.026;
 const tile=box(g,roofHalf/9+.055,.055,2*roofFront/12+.055,xx,yy,zz,(row+col)%5===0?m.thatch:m.roof);
 tile.rotation.z=side*Math.atan2(eave-ridge,roofHalf);
 }
 for(const z of [-roofFront,roofFront])beam(g,new T.Vector3(0,ridge,z),new T.Vector3(side*roofHalf,eave,z),.11,m.wood);
 }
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
 box(g,.68,1.75,.66,1.35,4.15,.55,m.stone);
 box(g,.85,.18,.83,1.35,5.03,.55,m.mortar);
 box(g,1.75,.22,.85,0,.23,-d/2-.68,m.stone);
 scene.add(root);return {root,sites:villageSites};
}
