// Visual-only hand rig. Tool transforms and gameplay remain owned by viewmodel.
export function createHand(T,side,skin,sleeve){
 const group=new T.Group(),sphere=new T.SphereGeometry(1,10,8);
 const nailMat=new T.MeshLambertMaterial({color:0xb98770}),cuffMat=new T.MeshLambertMaterial({color:0x554331});
 function part(parent,geo,mat,x,y,z,sx,sy,sz){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m;}
 const fore=part(group,new T.CylinderGeometry(.047,.071,.31,9,1),sleeve,0,-.11,.12,1,1,1);fore.rotation.x=-.72;
 const wrist=part(group,sphere,skin,0,-.022,.018,.040,.045,.034);wrist.rotation.x=-.65;
 const palm=part(group,new T.BoxGeometry(.106,.119,.055),skin,0,.027,-.035,1,1,1);palm.rotation.x=.16;
 part(group,sphere,skin,-side*.038,.012,-.041,.018,.029,.025);
 const cuff=part(group,new T.CylinderGeometry(.055,.064,.045,9),cuffMat,0,-.052,.061,1,1,1);cuff.rotation.x=-.95;
 const fingers=[];
 for(let i=0;i<4;i++){
  const length=[.058,.074,.067,.051][i],x=side*(i-1.5)*.023,r=[.0125,.013,.012,.0105][i];
  const base=new T.Group();base.position.set(x,.078,-.042);group.add(base);
  const seg=(parent,h,top,bottom,y)=>part(parent,new T.CylinderGeometry(top,bottom,h,7,1),skin,0,y,0,1,1,1);
  seg(base,length*.52,r*.88,r,length*.22);
  const middle=new T.Group();middle.position.y=length*.43;base.add(middle);
  seg(middle,length*.43,r*.73,r*.89,length*.17);
  const tip=new T.Group();tip.position.y=length*.35;middle.add(tip);
  seg(tip,length*.30,r*.56,r*.75,length*.11);
  part(tip,sphere,skin,0,length*.26,0,r*.56,r*.56,r*.56);
  fingers.push({base,middle,tip});
 }
 const thumb=new T.Group();thumb.position.set(-side*.041,.012,-.039);group.add(thumb);part(thumb,new T.CylinderGeometry(.012,.018,.055,7),skin,0,.020,0,1,1,1);const thumbTip=new T.Group();thumbTip.position.y=.036;thumb.add(thumbTip);part(thumbTip,new T.CylinderGeometry(.010,.012,.034,7),skin,0,.013,0,1,1,1);
 function pose(grip,dt){const t=1-Math.exp(-Math.max(0,dt)*18);const blend=(o,key,v)=>o[key]+=(v-o[key])*t;for(let i=0;i<fingers.length;i++){const {base,middle,tip}=fingers[i];blend(base.rotation,'x',grip?1.18:.42);blend(base.rotation,'z',side*(i-1.5)*.035);blend(middle.rotation,'x',grip?1.12:.48);blend(tip.rotation,'x',grip?.70:.25);}blend(thumb.rotation,'z',side*(grip?.78:.42));blend(thumb.rotation,'x',grip?.65:.45);blend(thumbTip.rotation,'x',.55);}
 pose(false,1);return {group,pose};
}
