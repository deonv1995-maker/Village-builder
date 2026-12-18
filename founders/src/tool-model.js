import {buildingMaterial} from './building-materials.js?v=visual8';
const cache=new WeakMap();
export function createToolModel(T,id,{held=false}={}){
 let models=cache.get(T);if(!models){models=new Map();cache.set(T,models);}if(models.has(id))return models.get(id).clone(true);
 const g=new T.Group(),metal=new T.MeshStandardMaterial({color:0x777c79,metalness:.25,roughness:.67}),wood=buildingMaterial(T,'wood'),stone=buildingMaterial(T,'rock'),rope=new T.MeshStandardMaterial({color:0x9b8056,roughness:1}),char=new T.MeshStandardMaterial({color:0x3b3027,roughness:1});
 function mesh(geo,mat,x=0,y=0,z=0){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m;}
 function shaft(length,r,center=.22,bend=.025){const geo=new T.CylinderGeometry(r*.75,r,length,8,6),p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),t=y/length+.5,f=1+.075*Math.sin(t*19+Math.atan2(z,x)*3);p.setXYZ(i,x*f+bend*Math.sin(t*Math.PI),y,z*f);}geo.computeVertexNormals();return mesh(geo,wood,0,center,-.04);}
 function wrap(x,y,z,r,count){const pts=Array.from({length:count*8+1},(_,i)=>{const a=i/8*Math.PI*2;return new T.Vector3(x+r*Math.cos(a),y+i/8*.008,z+r*Math.sin(a));});mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),count*8,.0035,4,false),rope);}
 function blade(outline,depth,mat,x,y,z){const s=new T.Shape();outline.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));s.closePath();const geo=new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.008,bevelThickness:.006});geo.translate(0,0,-depth/2);return mesh(geo,mat,x,y,z);}
 if(id==='axe'){shaft(.63,.027);blade([[-.17,-.075],[-.19,-.015],[-.17,.075],[-.08,.10],[.035,.05],[.045,-.035],[-.07,-.06]],.052,metal,0,.48,-.04);wrap(0,.405,-.04,.037,5);}
 else if(id==='knife'){shaft(.20,.023,.04,.005);blade([[-.035,0],[-.055,.11],[-.015,.25],[.04,.15],[.035,0]],.018,stone,0,.13,-.04);wrap(0,.11,-.04,.027,3);}
 else if(id==='shovel'){shaft(.62,.028);blade([[-.04,-.13],[-.10,-.035],[-.095,.065],[-.06,.13],[.025,.14],[.085,.09],[.10,-.02],[.04,-.13]],.025,metal,0,.53,-.04);wrap(0,.39,-.04,.035,4);}
 else if(id==='hammer'){shaft(.48,.029,.16);const h=mesh(new T.CylinderGeometry(.076,.088,.25,8,1),stone,-.025,.39,-.04);h.rotation.z=Math.PI/2;wrap(0,.32,-.04,.035,4);}
 else if(id==='spear'){shaft(1.4,.023,.22,.012);blade([[-.025,-.11],[-.033,-.04],[0,.14],[.029,-.035],[.021,-.11]],.018,stone,0,1.02,-.04);wrap(0,.91,-.04,.026,3);}
 else if(id==='torch'){shaft(.58,.03);mesh(new T.CylinderGeometry(.06,.04,.16,10),char,0,.49,-.04);wrap(0,.415,-.04,.048,5);}
 else if(id==='bow'){const pts=Array.from({length:25},(_,i)=>{const t=i/24;return new T.Vector3(Math.sin(t*Math.PI)*.23+.012*Math.sin(t*9), (t-.5)*.9+.13,-.12);});mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),24,.019,6,false),wood);mesh(new T.TubeGeometry(new T.LineCurve3(pts[0],pts[24]),1,.002,5,false),rope);wrap(.23,.065,-.12,.025,5);}
 models.set(id,g);return g.clone(true);
}
