import * as T from 'three';
import {focal,stand,tiers} from './rail-art.js';

const basis=`
 varying vec3 nrm;
 varying vec3 local;
 void main(){
  local=position;
  nrm=normalize(normalMatrix*normal);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`;
const chrome=`
 varying vec3 nrm;
 varying vec3 local;
 uniform float opacity;
 void main(){
   vec3 n=normalize(nrm);
   float r=dot(n,normalize(vec3(-.39,.85,.25)));
   float s=atan(r,sqrt(max(.0001,1.-r*r)));
   vec3 color=mix(vec3(.42,.204,.133),vec3(.92,.69,.51),smoothstep(-.64,.75,s));
   color=mix(color,vec3(.21,.092,.064),.9*exp(-pow(abs((s-.11)/.18),2.)));
   color=mix(color,vec3(1.,.925,.83),.95*exp(-pow(abs((s-.50)/.14),2.)));
   color=mix(color,vec3(.99,.81,.69),.87*exp(-pow(abs((s+.43)/.13),2.)));
   color*=1.-.42*smoothstep(.83,1.32,s);
   color+=vec3(.19,.14,.09)*pow(max(0.,1.-abs(n.z)),3.);
   gl_FragColor=vec4(color,opacity);
 }`;
const wood=`
 varying vec3 nrm;
 varying vec3 local;
 uniform float opacity;
 void main(){
   vec3 n=normalize(nrm);
   float shine=max(0.,dot(n,normalize(vec3(-.35,.86,.32))));
   float grain=sin(980.*local.y+30.*sin(local.x*12.))*.015+.025*sin(111.*local.x+29.*local.y);
   vec3 c=mix(vec3(.19,.060,.078),vec3(.49,.195,.18),.29+.5*shine+grain);
   c+=vec3(.25,.19,.15)*pow(shine,4.);
   c*=.94+.11*cos(local.x*42.);
   gl_FragColor=vec4(c,opacity);
 }`;
const fabricVertex=`
 varying vec2 coord;
 varying float edge;
 uniform float moveAmt;
 uniform float lengthY;

 uniform float rise;
 void main(){
   coord=uv;
   vec3 pos=position;
   float k=clamp((.5*lengthY-pos.y)/lengthY,0.,1.);
   float across=(uv.x-.5)*2.;
   float arc=1.-across*across;
   pos.z=.004+rise*arc*(.39+.61*sin(k*3.141593))+.0022*sin(uv.x*32.+k*5.)*k;
   pos.x+=moveAmt*(k*k*k)*.012;
   pos.z+=.007*moveAmt*sin(uv.x*13.+k*4.)*k;
   edge=1.-.022*pow(abs(across),2.)+.004*sin(32.*uv.x+4.*k);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
 }`;
const fabricFragment=`
 uniform sampler2D photo;
 uniform float opacity;
 uniform float shade;
 varying vec2 coord;
 varying float edge;
 void main(){
   vec4 c=texture2D(photo,coord);
   if(c.a<.008)discard;
   gl_FragColor=vec4(c.rgb*edge*shade,c.a*opacity);
 }`;
const vec=(...a)=>new T.Vector3(...a);
function material(fragmentShader,extra={}){
 return new T.ShaderMaterial({uniforms:{opacity:{value:1},...extra},vertexShader:basis,fragmentShader,transparent:true,depthWrite:false});
}
function tube(points,radius,segments=28){
 return new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>vec(...a))),segments,radius,9,false);
}
function hangerSpan(w,style){
 const s=new T.Shape();
 const r=w/2;
 if(style==='clips'){
  s.moveTo(-r,-.093);s.lineTo(-r,-.116);s.lineTo(r,-.116);s.lineTo(r,-.093);
  s.lineTo(.037,-.093);s.lineTo(.022,-.073);s.lineTo(-.022,-.073);s.lineTo(-.037,-.093);s.closePath();
 }else{
  const end=style==='straps'||style==='set'?.119:.131;
  s.moveTo(-r,-end);
  s.quadraticCurveTo(-r,-end+.011,-r+.014,-end+.016);
  s.lineTo(-.031,-.079);s.quadraticCurveTo(-.018,-.062,0,-.064);
  s.quadraticCurveTo(.018,-.062,.031,-.079);s.lineTo(r-.014,-end+.016);
  s.quadraticCurveTo(r,-end+.011,r,-end);s.quadraticCurveTo(r,-end-.007,r-.01,-end-.008);
  s.lineTo(.024,-.097);s.quadraticCurveTo(0,-.091,-.024,-.097);s.lineTo(-r+.01,-end-.008);
  s.quadraticCurveTo(-r,-end-.007,-r,-end);
 }
 return new T.ExtrudeGeometry(s,{depth:.01,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.002,bevelThickness:.0028,curveSegments:8});
}
function mark(){
 const c=document.createElement('canvas');c.width=240;c.height=68;
 const g=c.getContext('2d');g.font='italic 47px Georgia,serif';g.fillStyle='#ffdebc';
 g.textAlign='center';g.fillText('K',120,50);
 return new T.CanvasTexture(c);
}
export function createRenderer(canvas,gl){
 const render=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true});
 render.setClearColor(0,0);
 const scene=new T.Scene();
 const camera=new T.PerspectiveCamera(2*Math.atan(.5/focal)*180/Math.PI,1,.04,35);
 camera.position.z=focal;
 const cable=new T.Mesh(new T.CylinderGeometry(1,1,1,32),material(chrome));
 const cap=new T.Mesh(new T.SphereGeometry(1,20,14),cable.material);
 const up=vec(0,1,0);
 scene.add(cable,cap);
 const hook=tube([[-.0195,-.005,-.009],[-.019,.003,-.008],[-.012,.012,-.006],[-.002,.014,0],[.009,.011,.005],[.016,.004,.009],[.016,-.008,.011],[.012,-.016,.011],[.001,-.026,.01],[0,-.038,.009],[0,-.069,.009]],.0026);
 const label=mark();
 const tip=new T.SphereGeometry(.0035,12,8),ferrule=new T.CylinderGeometry(.0057,.0066,.010,14);
 const groups=new Map();
 function model(p){
   const {art,texture}=p;
   const g=new T.Group(),body=new T.Group();
   const metal=material(chrome),velvet=material(wood);
   const logoMat=new T.MeshBasicMaterial({map:label,transparent:true,depthWrite:false});
   const faces=[];
   function attach(solid,finish,z,x=0,y=0,group=body,layer=2){
     const m=new T.Mesh(solid,finish);m.position.set(x,y,z);m.userData.layer=layer;group.add(m);faces.push(m);return m;
   }
   g.add(body);
   attach(hook,metal,0,0,0,g,1);
   attach(tip,metal,-.009,-.0195,-.005,g,1);
   attach(ferrule,metal,.008,0,-.061);
   if(art.style==='set'){
     attach(new T.CylinderGeometry(.004,.004,.196,10),metal,0,0,-.162);
     for(const [l,r,y] of tiers){
       const start=Math.min(l-.012,-.009),end=Math.max(r+.012,.009);
       attach(new T.BoxGeometry(end-start,.017,.011),velvet,.001,(start+end)/2,-y+.004);
       for(const x of [l,r])attach(new T.BoxGeometry(.012,.017,.015),metal,.005,x,-y+.005);
     }
   }else attach(hangerSpan(art.hangerWidth,art.style),velvet,-.006);
   if(!['halter','set'].includes(art.style))attach(new T.PlaneGeometry(.066,.0187),logoMat,.011,0,art.style==='clips'?-.094:-.08,body,3);
   if(art.style==='clips'){
     for(const sign of [-1,1]){
       const c=attach(new T.BoxGeometry(.022,.052,.013),metal,.027,sign*art.hangerWidth*.399,-.126,body,6);c.rotation.y=.22*sign;
       attach(new T.BoxGeometry(.026,.006,.016),metal,.028,sign*art.hangerWidth*.399,-.108,body,7);
     }
   }
   const {pad,sheet}=texture;
   const tex=new T.CanvasTexture(sheet);tex.anisotropy=Math.min(4,render.capabilities.getMaxAnisotropy());
   const cloth=new T.ShaderMaterial({
    vertexShader:fabricVertex,fragmentShader:fabricFragment,transparent:true,depthWrite:false,side:T.FrontSide,
    uniforms:{opacity:{value:1},photo:{value:tex},shade:{value:1},moveAmt:{value:0},lengthY:{value:art.height},rise:{value:Math.min(.048,art.width*.127)}}
   });
   attach(new T.PlaneGeometry(art.width+2*pad,art.height+2*pad,24,35),cloth,.01,0,-art.collar-art.height/2,body,5);
   scene.add(g);
   const object={g,body,faces,metal,velvet,logoMat,cloth};groups.set(art.id,object);return object;
 }
 function resize(w,h,px){
   camera.aspect=w/h;camera.updateProjectionMatrix();
   render.setPixelRatio(px);render.setSize(w,h,false);
 }
 function draw(space,list){
   const a=vec(...stand(space,-.228)),b=vec(...stand(space,space.step*(list.length+2+.05*(list.length+1)**2)));
   if(list.length<4)b.copy(vec(...stand(space,1.18)));
   const line=b.clone().sub(a);
   const radius=.007*space.scale;
   cable.position.copy(a).lerp(b,.5);
   cable.scale.set(radius,line.length(),radius);
   cable.quaternion.setFromUnitVectors(up,line.normalize());
   cap.position.copy(b);cap.scale.setScalar(radius*1.08);
   groups.forEach(p=>p.g.visible=false);
   for(let i=list.length-1;i>=0;i--){
     const obj=list[i],p=obj.pos;
     if(!obj.texture||p.alpha<.001)continue;
     const o=groups.get(obj.art.id)||model(obj);
     o.g.visible=true;
     o.g.position.set(p.x,p.y,-p.t*focal);
     o.g.scale.setScalar(p.s);
     o.body.rotation.set(-p.lift,p.angle,p.swing,'ZYX');
     const base=(list.length-i+1)*10;
     for(const f of o.faces)f.renderOrder=base+f.userData.layer;
     o.metal.uniforms.opacity.value=o.velvet.uniforms.opacity.value=o.cloth.uniforms.opacity.value=o.logoMat.opacity=p.alpha;
     o.cloth.uniforms.shade.value=.84+.16*Math.exp(-p.t*1.6);
     o.cloth.uniforms.moveAmt.value=p.swing*10;
   }
   render.render(scene,camera);
 }
 return {draw,resize};
}
