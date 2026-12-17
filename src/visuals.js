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
