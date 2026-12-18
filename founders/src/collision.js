// Horizontal character collision against cached world-space solid bounds.
export function createCollision(THREE){
 const solids=[],surfaces=[];
 function addSurface(group){group.updateWorldMatrix(true,true);group.traverse(mesh=>{if(mesh.isMesh)surfaces.push(new THREE.Box3().setFromObject(mesh));});}
 function surface(x,z,ground){let y=ground(x,z);for(const b of surfaces)if(x>=b.min.x&&x<=b.max.x&&z>=b.min.z&&z<=b.max.z)y=Math.max(y,b.max.y);return y;}
 function boundsFor(group){group.updateWorldMatrix(true,true);const boxes=[];group.traverse(mesh=>{if(!mesh.isMesh)return;const b=new THREE.Box3().setFromObject(mesh);const base=group.parent.position.y;if(b.max.y>base+.21&&b.min.y<base+1.9)boxes.push(b);});return boxes;}
 function overlaps(x,z,b,r){const dx=x-Math.max(b.min.x,Math.min(x,b.max.x)),dz=z-Math.max(b.min.z,Math.min(z,b.max.z));return dx*dx+dz*dz<r*r;}
 function intersects(group,position,r=.28){return boundsFor(group).some(b=>overlaps(position.x,position.z,b,r));}
 function add(group){solids.push(...boundsFor(group));}
 function move(position,dx,dz,r=.28,ground=()=>0){const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.08));const sx=dx/steps,sz=dz/steps;function allowed(x,z){return surface(x,z,ground)-surface(position.x,position.z,ground)<=.26&&!solids.some(b=>overlaps(x,z,b,r));}for(let i=0;i<steps;i++){if(allowed(position.x+sx,position.z))position.x+=sx;if(allowed(position.x,position.z+sz))position.z+=sz;}}
 return {add,move,intersects,addSurface,surface};
}
