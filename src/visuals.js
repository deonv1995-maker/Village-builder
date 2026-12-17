// Rendering-only settings. No world geometry or simulation dependencies.
export function configureAtmosphere(THREE,scene){
 const sky=0xb8d1df;
 scene.background=new THREE.Color(sky);
 scene.fog=new THREE.Fog(sky,48,135);
 scene.add(new THREE.HemisphereLight(0xe2efff,0x807052,1.65));
 const sun=new THREE.DirectionalLight(0xffe2b3,2.1);
 sun.position.set(-35,55,25);
 scene.add(sun);
}
export function createGroundMaterial(THREE){
 // Deterministic periodic grayscale detail; vertex colors retain shoreline tint.
 const size=128,data=new Uint8Array(size*size*4);
 let seed=91823;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const a=x*Math.PI*2/size,b=y*Math.PI*2/size;
  const value=Math.round(218+12*Math.sin(7*a+3*b)+9*Math.cos(11*b-5*a)+((seed>>>24)/255-.5)*32);
  const i=(y*size+x)*4;
  data[i]=data[i+1]=data[i+2]=value;data[i+3]=255;
 }
 const map=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);
 map.wrapS=map.wrapT=THREE.RepeatWrapping;
 map.repeat.set(100,100);
 map.magFilter=THREE.LinearFilter;
 map.minFilter=THREE.LinearMipmapLinearFilter;
 map.generateMipmaps=true;
 map.needsUpdate=true;
 return new THREE.MeshLambertMaterial({vertexColors:true,map});
}
