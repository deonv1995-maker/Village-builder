// Visual-only hand rig. Tool transforms and gameplay remain owned by viewmodel.
export function createHand(T,side,skin,sleeve){
 const group=new T.Group(),sphere=new T.SphereGeometry(1,16,12),jointGeo=new T.CapsuleGeometry(1,1,4,10);
 const nailMat=new T.MeshStandardMaterial({color:0xb98770,roughness:.65}),cuffMat=new T.MeshStandardMaterial({color:0x554331,roughness:.95});
 function part(parent,geo,mat,x,y,z,sx,sy,sz){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m;}
 const fore=part(group,new T.CapsuleGeometry(.057,.27,5,14),sleeve,0,-.075,.12,1,1,1);fore.rotation.x=-.95;
 const wrist=part(group,sphere,skin,0,-.022,.018,.043,.052,.041);wrist.rotation.x=-.65;
 const palm=part(group,sphere,skin,0,.025,-.035,.048,.057,.031);palm.rotation.x=.22;
 part(group,sphere,skin,-side*.025,.015,-.045,.026,.039,.026);
 const cuff=part(group,new T.CylinderGeometry(.058,.062,.035,16),cuffMat,0,-.045,.057,1,1,1);cuff.rotation.x=-.95;
 const fingers=[];
 for(let i=0;i<4;i++){const length=[.064,.074,.069,.052][i],x=side*(i-1.5)*.022,r=[.012,.012,.011,.010][i];const base=new T.Group();base.position.set(x,.064,-.046);group.add(base);part(base,sphere,skin,0,0,0,r*1.12,r*1.05,r*1.12);part(base,jointGeo,skin,0,length*.18,0,r,length*.16,r);const middle=new T.Group();middle.position.y=length*.39;base.add(middle);part(middle,sphere,skin,0,length*.15,0,r*.92,length*.23,r*.92);const tip=new T.Group();tip.position.y=length*.32;middle.add(tip);part(tip,sphere,skin,0,length*.12,0,r*.83,length*.19,r*.83);part(tip,sphere,nailMat,0,length*.15,r*.75,r*.59,length*.095,.002);fingers.push({base,middle,tip});}
 const thumb=new T.Group();thumb.position.set(-side*.041,.012,-.039);group.add(thumb);part(thumb,sphere,skin,0,.019,0,.016,.029,.016);const thumbTip=new T.Group();thumbTip.position.y=.036;thumb.add(thumbTip);part(thumbTip,sphere,skin,0,.012,0,.013,.023,.013);part(thumbTip,sphere,nailMat,0,.018,.011,.008,.012,.002);
 function pose(grip,dt){const t=1-Math.exp(-Math.max(0,dt)*18);const blend=(o,key,v)=>o[key]+=(v-o[key])*t;for(let i=0;i<fingers.length;i++){const {base,middle,tip}=fingers[i];blend(base.rotation,'x',grip?1.05:1.30);blend(base.rotation,'z',side*(i-1.5)*.035);blend(middle.rotation,'x',grip?.95:1.30);blend(tip.rotation,'x',grip?.62:.85);}blend(thumb.rotation,'z',side*(grip?.78:.58));blend(thumb.rotation,'x',grip?.65:.95);blend(thumbTip.rotation,'x',.55);}
 pose(false,1);return {group,pose};
}
