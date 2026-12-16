export function createViewmodel(THREE,renderer,camera){
 const scene=new THREE.Scene(),view=new THREE.PerspectiveCamera(camera.fov,camera.aspect,.01,10);
 scene.add(new THREE.HemisphereLight(0xffffff,0x777777,2));const light=new THREE.DirectionalLight(0xffffff,1.5);light.position.set(2,4,3);scene.add(light);
 const skin=new THREE.MeshLambertMaterial({color:0xc58e65}),sleeve=new THREE.MeshLambertMaterial({color:0x655746}),wood=new THREE.MeshLambertMaterial({color:0x79502d}),stone=new THREE.MeshLambertMaterial({color:0x8d9290}),binding=new THREE.MeshLambertMaterial({color:0x49392b});
 function mesh(parent,geometry,material,x,y,z){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m;}
 function arm(side){const g=new THREE.Group();g.position.set(side*.29,-.32,-.52);scene.add(g);const fore=mesh(g,new THREE.CapsuleGeometry(.065,.27,3,6),sleeve,0,-.07,.10);fore.rotation.x=-.95;mesh(g,new THREE.BoxGeometry(.115,.13,.14),skin,0,.025,-.04);return g;}
 const left=arm(-1),right=arm(1),axe=new THREE.Group();right.add(axe);
 mesh(axe,new THREE.CylinderGeometry(.026,.033,.63,7),wood,0,.22,-.04);
 const head=mesh(axe,new THREE.DodecahedronGeometry(.15,0),stone,.065,.48,-.04);head.scale.set(1.35,.75,.45);
 mesh(axe,new THREE.CylinderGeometry(.042,.042,.09,8),binding,0,.43,-.04);
 axe.rotation.z=-.24;let swing=1,phase=0;
 return {chop(){swing=0;},render(dt,movement,tool,paused){view.aspect=camera.aspect;view.fov=camera.fov;view.updateProjectionMatrix();if(!paused){phase+=dt*9*Math.min(1,movement);swing=Math.min(1,swing+dt/.30);}const bob=Math.sin(phase)*.012*Math.min(1,movement);left.position.y=-.32+bob;right.position.y=-.32-bob;right.rotation.x=-Math.sin(swing*Math.PI)*1.1;right.rotation.z=Math.sin(swing*Math.PI)*-.24;axe.visible=tool?.toolType==='axe';const auto=renderer.autoClear;renderer.autoClear=false;renderer.clearDepth();renderer.render(scene,view);renderer.autoClear=auto;}};
}
