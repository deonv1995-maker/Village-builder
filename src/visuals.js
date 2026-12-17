// Rendering-only settings. No world geometry or simulation dependencies.
export function configureAtmosphere(THREE,scene){
 const sky=0xb8d1df;
 scene.background=new THREE.Color(sky);
 scene.fog=new THREE.Fog(sky,48,135);
 scene.add(new THREE.HemisphereLight(0xe2efff,0x807052,1.15));
 const sun=new THREE.DirectionalLight(0xffe2b3,2.5);
 sun.position.set(-35,55,25);
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:1,far:110});sun.shadow.normalBias=.035;sun.shadow.bias=-.0002;sun.shadow.camera.updateProjectionMatrix();scene.add(sun,sun.target);return sun;
}
// Aperiodic world-scale color variation plus a fine stochastic surface map.
export function groundNoise(x,z){
 function hash(a,b){let n=Math.imul(a,374761393)+Math.imul(b,668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
 function noise(a,b){const i=Math.floor(a),j=Math.floor(b);let u=a-i,v=b-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const l=hash(i,j)*(1-u)+hash(i+1,j)*u,r=hash(i,j+1)*(1-u)+hash(i+1,j+1)*u;return l*(1-v)+r*v;}
 return .55*noise(x*.085,z*.085)+.30*noise(x*.31,z*.31)+.15*noise(x*1.1,z*1.1);
}
export function createGroundMaterial(THREE){
 const size=256,data=new Uint8Array(size*size*4);let seed=91823;
 for(let i=0;i<data.length;i+=4){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const value=190+(seed>>>24)*.25;
  data[i]=data[i+1]=data[i+2]=value;data[i+3]=255;
 }
 const map=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);
 map.wrapS=map.wrapT=THREE.RepeatWrapping;
 map.repeat.set(40,40);
 map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearMipmapLinearFilter;
 map.generateMipmaps=true;map.needsUpdate=true;
 return new THREE.MeshLambertMaterial({vertexColors:true,map});
}
