// Rendering-only atmosphere; shared sun direction for lighting and sky.
import {biomeAt} from './biomes.js?v=visual23';
export const SUN_OFFSET=Object.freeze([-35,32,25]);
const THREE_CLAMP=(v,min,max)=>Math.max(min,Math.min(max,v));
export function configureAtmosphere(T,scene){
 const sky=0xc4d5df;
 scene.background=new T.Color(sky);scene.fog=new T.Fog(sky,30,110);
 // Local biome determines sightlines; smooth transitions avoid abrupt fog changes.
 let fogNear=30,fogFar=110;
 const ambient=new T.HemisphereLight(0xd8e9ff,0x88745a,1.65);scene.add(ambient);
 const sun=new T.DirectionalLight(0xffdfae,3.1);
 sun.position.set(...SUN_OFFSET);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
 Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:1,far:100});
 sun.shadow.normalBias=.025;sun.shadow.bias=-.00015;sun.shadow.camera.updateProjectionMatrix();scene.add(sun,sun.target);
 const dome=new T.Mesh(new T.SphereGeometry(145,32,20),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,fog:false,toneMapped:false,
 uniforms:{sunDir:{value:new T.Vector3(...SUN_OFFSET).normalize()},horizon:{value:new T.Color(sky)},zenith:{value:new T.Color(0x648eb6)}},
 vertexShader:'varying vec3 vDir; void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:'varying vec3 vDir; uniform vec3 sunDir; uniform vec3 horizon; uniform vec3 zenith; void main(){vec3 d=normalize(vDir);float h=pow(max(d.y,0.0),0.65);vec3 c=mix(horizon,zenith,h);float s=max(dot(d,sunDir),0.0);c+=vec3(0.23,0.14,0.06)*pow(s,12.0);c=mix(c,vec3(1.0,0.89,0.66),smoothstep(0.9993,0.9998,s));gl_FragColor=vec4(c,1.0);\n#include <colorspace_fragment>\n}'
 }));dome.frustumCulled=false;dome.renderOrder=-100;scene.add(dome);
 const daytime=new T.Color(sky),night=new T.Color(0x526785);
 const zenithDay=new T.Color(0x648eb6),zenithNight=new T.Color(0x263956);
 return {sun,update(position,hour=12){
 const light=THREE_CLAMP((Math.sin((hour-6)/24*Math.PI*2)+.15)*2.4,0,1);
 sun.intensity=.18+2.92*light;
 ambient.intensity=.62+1.03*light;
 scene.fog.color.copy(night).lerp(daytime,light);
 dome.material.uniforms.horizon.value.copy(scene.fog.color);
 dome.material.uniforms.zenith.value.copy(zenithNight).lerp(zenithDay,light);
 const biome=biomeAt(position.x,position.z);const cover=biome.cover;
 const targetFar=THREE_CLAMP(145-105*cover,40,145);
 const targetNear=THREE_CLAMP(targetFar*.27,12,38);
 fogFar+=(targetFar-fogFar)*.025;fogNear+=(targetNear-fogNear)*.025;
 scene.fog.near=fogNear;scene.fog.far=fogFar;
 dome.position.copy(position);const x=Math.round(position.x*16)/16,z=Math.round(position.z*16)/16;sun.target.position.set(x,0,z);sun.position.set(x+SUN_OFFSET[0],SUN_OFFSET[1],z+SUN_OFFSET[2]);}};
}
// Aperiodic world-scale color variation plus a fine stochastic surface map.
export function groundNoise(x,z){
 function hash(a,b){let n=Math.imul(a,374761393)+Math.imul(b,668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
 function noise(a,b){const i=Math.floor(a),j=Math.floor(b);let u=a-i,v=b-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const l=hash(i,j)*(1-u)+hash(i+1,j)*u,r=hash(i,j+1)*(1-u)+hash(i+1,j+1)*u;return l*(1-v)+r*v;}
 return .55*noise(x*.085,z*.085)+.30*noise(x*.31,z*.31)+.15*noise(x*1.1,z*1.1);
}
export function createGroundMaterial(T){
 const size=256,data=new Uint8Array(size*size*4),normal=new Uint8Array(data.length),h=new Float32Array(size*size);
 function hash(x,y,n){let k=Math.imul((x+n)%n,374761393)+Math.imul((y+n)%n,668265263)|0;k=Math.imul(k^(k>>>13),1274126177);return ((k^(k>>>16))>>>0)/4294967295;}
 function noise(x,y,n){const i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return (hash(i,j,n)*(1-a)+hash(i+1,j,n)*a)*(1-b)+(hash(i,j+1,n)*(1-a)+hash(i+1,j+1,n)*a)*b;}
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const u=x/size,v=y/size,k=y*size+x,i=k*4;const a=noise(u*16,v*16,16),b=noise(u*64,v*64,64),f=hash(x,y,size);h[k]=a*.45+b*.35+f*.2;const s=155+65*h[k];data[i]=s;data[i+1]=s;data[i+2]=s*.95;data[i+3]=255;}
 const at=(x,y)=>h[((y+size)%size)*size+(x+size)%size];
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const dx=(at(x-1,y)-at(x+1,y))*.8,dy=(at(x,y-1)-at(x,y+1))*.8,l=Math.hypot(dx,dy,1),i=(y*size+x)*4;normal[i]=128+127*dx/l;normal[i+1]=128+127*dy/l;normal[i+2]=128+127/l;normal[i+3]=255;}
 function tex(bytes){const t=new T.DataTexture(bytes,size,size,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(45,45);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;}
 const map=tex(data);map.colorSpace=T.SRGBColorSpace;return new T.MeshStandardMaterial({vertexColors:true,map,normalMap:tex(normal),roughness:1});
}
