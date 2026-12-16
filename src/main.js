import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
import {createInput} from './input.js';
import {createSettings} from './settings.js';
import {createJump} from './jump.js';
const settings=createSettings();
const jump=createJump();
const config={worldSize:200,eyeHeight:1.7,speed:4,lookSensitivity:0.003};
const scene=new THREE.Scene();scene.background=new THREE.Color(0xa9cde3);scene.fog=new THREE.Fog(0xa9cde3,65,140);
const camera=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,0.1,180);
camera.rotation.order='YXZ';camera.position.set(0,config.eyeHeight,0);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);document.body.prepend(renderer.domElement);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(config.worldSize,config.worldSize),new THREE.MeshBasicMaterial({color:0x829e65}));ground.rotation.x=-Math.PI/2;scene.add(ground);
const grid=new THREE.GridHelper(config.worldSize,100,0x637d4c,0x718b57);grid.position.y=0.005;scene.add(grid);
const input=createInput(renderer.domElement,(dx,dy)=>{camera.rotation.y-=dx*config.lookSensitivity*settings.multiplier;camera.rotation.x=THREE.MathUtils.clamp(camera.rotation.x-dy*config.lookSensitivity*settings.multiplier,-1.45,1.45);},()=>settings.open,()=>jump.request());
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
let last=performance.now();const forward=new THREE.Vector3(),right=new THREE.Vector3();
function frame(now){const dt=Math.min((now-last)/1000,0.05);last=now;const m=input.read();const yaw=camera.rotation.y;forward.set(-Math.sin(yaw),0,-Math.cos(yaw));right.set(Math.cos(yaw),0,-Math.sin(yaw));camera.position.addScaledVector(forward,m.y*config.speed*dt).addScaledVector(right,m.x*config.speed*dt);const limit=config.worldSize/2-1;camera.position.x=THREE.MathUtils.clamp(camera.position.x,-limit,limit);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-limit,limit);camera.position.y=config.eyeHeight+jump.step(settings.open?0:dt);renderer.render(scene,camera);requestAnimationFrame(frame);}
document.querySelector('#error').textContent='';requestAnimationFrame(frame);