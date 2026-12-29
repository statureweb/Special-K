import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
export function createGarmentViewer(container,status,onError){
  const scene = new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(35,1,.01,100);
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.8));
  renderer.setClearColor(0x000000,0);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.13;
  container.appendChild(renderer.domElement);
  const control=new OrbitControls(camera,renderer.domElement);
  control.enableDamping=true;control.dampingFactor=.09;
  control.enablePan=false;control.minDistance=1.7;control.maxDistance=8;
  control.minPolarAngle=.15;control.maxPolarAngle=Math.PI-.15;
  scene.add(new THREE.HemisphereLight(0xfff4e2,0x736276,3.1));
  const key=new THREE.DirectionalLight(0xfff2e4,3.6);key.position.set(4,6,5);scene.add(key);
  const fill=new THREE.DirectionalLight(0xffe4d3,1.6);fill.position.set(-4,2,3);scene.add(fill);
  const rim=new THREE.DirectionalLight(0xffffff,2.2);rim.position.set(1,3,-4);scene.add(rim);
  const group=new THREE.Group();scene.add(group);
  const floor=new THREE.Mesh(new THREE.CircleGeometry(.85,72),new THREE.MeshBasicMaterial({color:0xbaa18d,transparent:true,opacity:.09}));floor.rotation.x=-Math.PI/2;floor.position.y=-.99;scene.add(floor);
  const loader=new GLTFLoader();
  let active=0,current=null,playing=true,frame=0;
  function resize(){let w=container.clientWidth,h=container.clientHeight;if(w<2||h<2)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
  const observer=new ResizeObserver(resize);observer.observe(container);resize();
  function reset(back=false){camera.position.set(back?.01:.06,.05,back?-3.6:3.6);control.target.set(0,0,0);control.update()}
  reset();
  function dispose(ob){ob.traverse(x=>{if(x.geometry)x.geometry.dispose();if(x.material){let m=Array.isArray(x.material)?x.material:[x.material];m.forEach(m=>m.dispose());}})}
  function load(file){const ticket=++active;status.textContent="Loading 3D garment…";if(current){group.remove(current);dispose(current);current=null;}loader.load('assets/'+file+'.glb',gltf=>{if(ticket!==active){dispose(gltf.scene);return;}current=gltf.scene;const box=new THREE.Box3().setFromObject(current);let size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());const factor=1.75/Math.max(size.x,size.y,size.z);current.scale.setScalar(factor);current.position.copy(center.multiplyScalar(-factor));group.add(current);reset();status.textContent="Interactive 3D prototype";},undefined,e=>{if(ticket===active){status.textContent="3D unavailable";onError?.(e);}});}
  function loop(){if(!playing)return;frame=requestAnimationFrame(loop);if(!document.hidden){control.update();renderer.render(scene,camera);}}
  loop();
  return {load,front:()=>reset(false),back:()=>reset(true),rotate:()=>{control.autoRotate=!control.autoRotate;return control.autoRotate},zoom:(n)=>{const v=camera.position.clone().sub(control.target).multiplyScalar(n);if(v.length()>control.minDistance&&v.length()<control.maxDistance){camera.position.copy(control.target).add(v);control.update();}},dispose:()=>{playing=false;cancelAnimationFrame(frame);observer.disconnect();renderer.dispose();control.dispose();if(current)dispose(current);}};
}
export function createTurntable(container,status){
  container.innerHTML='';
  const img=document.createElement('img');
  img.className='turntable-image';img.alt='Rotatable rendered 3D garment prototype';img.draggable=false;
  container.append(img);
  let model='corset',angle=0,scale=1,spinning=false,timer=null,drag=null,pointers=new Map(),pinch=0,cache=[];
  const src=(m,i)=>'assets/'+m+'/'+String((i+12)%12).padStart(2,'0')+'.webp';
  function frame(){img.src=src(model,angle);img.style.transform='scale('+scale+')';}
  function load(m){model=m;angle=0;scale=1;cache=Array.from({length:12},(_,i)=>{let a=new Image();a.src=src(m,i);return a});status.textContent='360° rendered mesh · fallback';frame()}
  function spin(){spinning=!spinning;if(spinning){timer=setInterval(()=>{angle=(angle+1)%12;frame()},220)}else{clearInterval(timer)}return spinning}
  function zoom(f){scale=Math.max(.75,Math.min(2.1,scale/f));frame()}
  function dist(){let [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
  container.addEventListener('pointerdown',e=>{container.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){pinch=dist();drag=null}else drag={x:e.clientX,angle};if(spinning)spin()});
  container.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){const n=dist();if(pinch)zoom(pinch/n);pinch=n}else if(drag){angle=((drag.angle+Math.round((e.clientX-drag.x)/23))%12+12)%12;frame()}});
  function up(e){pointers.delete(e.pointerId);drag=null;pinch=0}
  container.addEventListener('pointerup',up);container.addEventListener('pointercancel',up);
  container.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY>0?1.12:.89)},{passive:false});
  return {load,front:()=>{angle=0;frame()},back:()=>{angle=6;frame()},rotate:spin,zoom,dispose:()=>clearInterval(timer)};
}
