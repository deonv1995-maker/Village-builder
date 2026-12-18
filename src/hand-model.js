// Visual-only hand rig. Tool transforms and gameplay remain owned by viewmodel.
export function createHand(T,side,skin,sleeve){
 const group=new T.Group(),sphere=new T.SphereGeometry(1,12,9),jointGeo=new T.CapsuleGeometry(1,1,3,8);
 const nailMat=new T.MeshLambertMaterial({color:0xb98770}),cuffMat=new T.MeshLambertMaterial({color:0x554331});
 function part(parent,geo,mat,x,y,z,sx,sy,sz){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m;}
 const fore=part(group,new T.CylinderGeometry(.047,.071,.31,9,1),sleeve,0,-.11,.12,1,1,1);fore.rotation.x=-.72;
 const wrist=part(group,sphere,skin,0,-.022,.018,.040,.045,.034);wrist.rotation.x=-.65;
 const palm=part(group,sphere,skin,0,.025,-.035,.054,.064,.028);palm.rotation.x=.22;
 part(group,sphere,skin,-side*.030,.015,-.044,.023,.036,.025);
 const cuff=part(group,new T.CylinderGeometry(.055,.064,.045,9),cuffMat,0,-.052,.061,1,1,1);cuff.rotation.x=-.95;
 const fingers=[];
 for(let i=0;i<4;i++){const length=[.058,.073,.067,.050][i],x=side*(i-1.5)*.022,r=[.012,.012,.011,.010][i];const base=new T.Group();base.position.set(x,.064,-.046);group.add(base);part(base,new T.CapsuleGeometry(r,length*.25,2,6),skin,0,length*.16,0,1,1,1);const middle=new T.Group();middle.position.y=length*.39;base.add(middle);part(middle,new T.CapsuleGeometry(r*.90,length*.25,2,6),skin,0,length*.15,0,1,1,1);const tip=new T.Group();tip.position.y=length*.32;middle.add(tip);part(tip,new T.CapsuleGeometry(r*.78,length*.12,2,6),skin,0,length*.12,0,1,1,1);fingers.push({base,middle,tip});}
 const thumb=new T.Group();thumb.position.set(-side*.041,.012,-.039);group.add(thumb);part(thumb,sphere,skin,0,.019,0,.016,.029,.016);const thumbTip=new T.Group();thumbTip.position.y=.036;thumb.add(thumbTip);part(thumbTip,sphere,skin,0,.012,0,.013,.023,.013);
 function pose(grip,dt){const t=1-Math.exp(-Math.max(0,dt)*18);const blend=(o,key,v)=>o[key]+=(v-o[key])*t;for(let i=0;i<fingers.length;i++){const {base,middle,tip}=fingers[i];blend(base.rotation,'x',grip?1.18:.42);blend(base.rotation,'z',side*(i-1.5)*.035);blend(middle.rotation,'x',grip?1.12:.48);blend(tip.rotation,'x',grip?.70:.25);}blend(thumb.rotation,'z',side*(grip?.78:.42));blend(thumb.rotation,'x',grip?.65:.45);blend(thumbTip.rotation,'x',.55);}
 pose(false,1);return {group,pose};
}
