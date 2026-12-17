export const FIRE_SECONDS=300;
export function ignite(state,inventory){if(state.remaining>0)return 'Fireplace already lit';if(!inventory.consume({firewood:1}))return 'Need 1 firewood';state.remaining=FIRE_SECONDS;return 'Fireplace lit';}
export function createFireplaces(T,root,inventory,camera){
 const fires=new Map(),ray=new T.Raycaster(),center=new T.Vector2(),light=new T.PointLight(0xffa34d,0,7,2);root.add(light);
 function target(){root.updateMatrixWorld(true);camera.updateMatrixWorld(true);ray.setFromCamera(center,camera);ray.far=2.5;for(const hit of ray.intersectObjects(root.children,true)){let o=hit.object,visible=true,hearth=null;while(o&&o!==root){if(!o.visible)visible=false;if(o.userData.fireplace)hearth=o;o=o.parent;}if(!visible)continue;return hearth?{hearth,distance:hit.distance}:null;}return null;}
 function stateFor(h){let s=fires.get(h);if(!s){const flame=new T.Group();for(const [radius,height,color,y] of [[.16,.38,0xff8122,.59],[.09,.24,0xffdf72,.53]]){const m=new T.Mesh(new T.ConeGeometry(radius,height,7),new T.MeshBasicMaterial({color}));m.position.y=y;flame.add(m);}flame.visible=false;h.add(flame);s={remaining:0,flame};fires.set(h,s);}return s;}
 function use(t){return ignite(stateFor(t.hearth),inventory);}
 function describe(t){const s=fires.get(t.hearth);return s?.remaining>0?'Fireplace · Lit ('+Math.ceil(s.remaining)+'s)':'Fireplace · Light fire (1 firewood) · '+inventory.count('firewood')+' available';}
 function step(dt,now){let nearest=Infinity;light.intensity=0;for(const [h,s] of fires){s.remaining=Math.max(0,s.remaining-dt);s.flame.visible=s.remaining>0;if(!s.flame.visible)continue;s.flame.scale.y=1+.12*Math.sin(now*.018);const p=h.getWorldPosition(new T.Vector3());p.y+=.65;const d=p.distanceToSquared(camera.position);if(d<nearest){nearest=d;light.position.copy(p);light.intensity=14+2*Math.sin(now*.018);}}}
 return {target,use,describe,step};
}
