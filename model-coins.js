import * as THREE from "./three/three.module.js";
import {GLTFLoader} from "./three/GLTFLoader.js";
// 先把 Blender 模型各角度渲染為透明影格，允許同時顯示大量金幣。
try {
  const model = (await new GLTFLoader().loadAsync("./coin.glb")).scene;
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const centered = new THREE.Group();
  centered.add(model); model.position.sub(center);
  const face = new THREE.Group();
  face.add(centered);
  const longest=Math.max(size.x,size.y,size.z);
  centered.scale.setScalar(1/longest);
  if(size.x <= size.y && size.x <= size.z) centered.rotation.y=Math.PI/2;
  else if(size.y <= size.x && size.y <= size.z) centered.rotation.x=Math.PI/2;
  model.traverse(o=>{if(o.isMesh) o.material = new THREE.MeshStandardMaterial({color:0xffc32f,metalness:0.52,roughness:0.33,emissive:0x986000,emissiveIntensity:0.15});});
  const scene=new THREE.Scene();scene.add(face);
  scene.add(new THREE.AmbientLight(0xffe2a3,2.0));
  const key=new THREE.DirectionalLight(0xfffbef,3.2);key.position.set(-2,3,5);scene.add(key);
  const rim=new THREE.DirectionalLight(0xffa52b,2.8);rim.position.set(4,1,-2);scene.add(rim);
  const fill=new THREE.DirectionalLight(0xffedbe,1);fill.position.set(-2,-3,-4);scene.add(fill);
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
  renderer.setSize(144,144);renderer.setClearColor(0,0);renderer.outputColorSpace=THREE.SRGBColorSpace;
  const cam=new THREE.OrthographicCamera(-.65,.65,.65,-.65,.1,20);cam.position.z=4;
  const frames=[];
  for(let i=0;i<48;i++){
    face.rotation.y=i/48*Math.PI*2;face.rotation.x=.16;
    renderer.render(scene,cam);
    const c=document.createElement("canvas");c.width=c.height=144;
    c.getContext("2d").drawImage(renderer.domElement,0,0);
    frames.push(c);
  }
  window.coinModelFrames=frames;
  renderer.dispose();
} catch(error) { console.warn("金幣 3D 模型暫時無法顯示，使用備用動畫。",error); }
