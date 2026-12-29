// Software projection for phones with hardware acceleration disabled.
import {projection,stand,tiers} from './rail-art.js';

function gold(g,x,y,X,Y){
 const k=g.createLinearGradient(x,y,X,Y);
 ['#6a3a29','#df9e7c','#ffecd2','#aa6149','#65301d','#ffd1aa','#9a604d'].forEach((c,i)=>k.addColorStop(i/6,c));return k;
}
function hanger(g,a){
 const r=a.hangerWidth*.5;
 const edge=a.style==='straps'||a.style==='set'?.117:.129;
 const tint=g.createLinearGradient(-r,0,r,0);
 ['#35151a','#854735','#49151d','#56241c','#8a4637','#391317'].forEach((c,i)=>tint.addColorStop(i/5,c));
 g.lineWidth=.0047;g.lineCap='round';g.strokeStyle=gold(g,-.022,0,.018,.004);
 g.beginPath();g.moveTo(-.019,.005);
 g.bezierCurveTo(-.022,-.024,.032,-.018,.012,.014);
 g.bezierCurveTo(-.005,.031,0,.019,0,.085);g.stroke();
 g.fillStyle=gold(g,-.005,0,.005,0);g.fillRect(-.005,.057,.01,.018);
 if(a.style==='set'){
    g.fillRect(-.004,.063,.008,.198);
    for(const [l,r,y] of tiers){
      const start=Math.min(l-.012,-.009),end=Math.max(r+.012,.009);
      g.fillStyle=tint;g.beginPath();g.roundRect(start,y-.012,end-start,.017,.006);g.fill();
      for(const x of [l,r]){
        g.fillStyle=gold(g,x-.006,0,x+.006,0);g.fillRect(x-.006,y-.013,.012,.016);
      }
    }
    return;
 }
 g.lineWidth=.0015;g.strokeStyle='#57241f';g.fillStyle=tint;
 g.beginPath();g.moveTo(-.03,.078);
 g.quadraticCurveTo(0,.05,.03,.078);
 if(a.style==='clips'){
    g.lineTo(.036,.093);g.lineTo(r,.093);g.lineTo(r,.115);g.lineTo(-r,.115);g.lineTo(-r,.093);g.lineTo(-.036,.093);
 }else{
    g.lineTo(r-.01,edge-.015);g.quadraticCurveTo(r+.009,edge+.006,r-.006,edge+.009);
    g.lineTo(.02,.097);g.quadraticCurveTo(0,.092,-.02,.097);g.lineTo(-r+.006,edge+.009);
    g.quadraticCurveTo(-r-.009,edge+.006,-r+.01,edge-.015);
 }
 g.closePath();g.fill();g.stroke();
 g.fillStyle='#ffd3ae';g.textAlign='center';g.save();g.scale(.001,.001);g.font='italic 15px Georgia,serif';g.fillText('K',0,86);g.restore();
}
export function software(canvas){
 const g=canvas.getContext('2d');
 function resize(w,h,px){canvas.width=Math.round(w*px);canvas.height=Math.round(h*px)}
 const levels=new WeakMap();
 function textureLevel(sheet,pixels){
  if(!levels.has(sheet))levels.set(sheet,[sheet]);
  const pile=levels.get(sheet);
  let src=sheet;
  for(let i=1;src.height>pixels*2&&i<=3;i++){
    if(!pile[i]){
      const small=document.createElement('canvas');
      small.width=Math.ceil(src.width/2);small.height=Math.ceil(src.height/2);
      small.getContext('2d').drawImage(src,0,0,small.width,small.height);
      pile.push(small);
    }
    src=pile[i];
  }
  return src;
 }
 function draw(space,list){
  let w=canvas.width,h=canvas.height;
  g.setTransform(h,0,0,h,0,0);g.clearRect(0,0,w/h,1);
  const project=t=>{const [x,y]=stand(space,t);return [space.ratio*.5+x/(1+t),.5-y/(1+t)]};
  const end=list.length<4?1.18:space.step*(list.length+2+.05*(list.length+1)**2);
  const a=project(-.228),b=project(end);
  const dir=Math.atan2(b[1]-a[1],b[0]-a[0]);
  const n=[Math.sin(dir)*.007*space.scale,-Math.cos(dir)*.007*space.scale];
  const color=['#673a27','#db9f86','#ffebdb','#c48060','#663221','#a96346','#ffdcb8','#915238'];
  const cross=(p,d,t)=>[p[0]+n[0]*d/(1+t),p[1]+n[1]*d/(1+t)];
  for(let i=0;i<color.length;i++){
   const down=i*.25-1,up=down+.29;
   g.fillStyle=color[i];g.beginPath();
   g.moveTo(...cross(a,down,-.228));g.lineTo(...cross(b,down,end));
   g.lineTo(...cross(b,up,end));g.lineTo(...cross(a,up,-.228));g.closePath();g.fill();
  }
  for(let j=list.length-1;j>=0;j--){
    const {art,texture,pos}=list[j];
    if(!texture||pos.alpha<.001)continue;
    const {pad,sheet}=texture;
    const loc=projection(space,pos);
    g.save();g.globalAlpha=pos.alpha;g.translate(loc.x*w/h,loc.y);g.scale(loc.scale*Math.cos(pos.angle),loc.scale);g.rotate(-pos.swing);
    hanger(g,art);
    g.drawImage(textureLevel(sheet,(art.height+2*pad)*loc.scale*h),-art.width/2-pad,art.collar-pad,art.width+2*pad,art.height+2*pad);
    if(art.style==='clips')for(let sign of [-1,1]){
      const x=sign*art.hangerWidth*.4;
      g.fillStyle=gold(g,x-.012,0,x+.012,0);
      g.fillRect(x-.012,.102,.024,.049);
    }
    g.restore();
  }
 }
 return {draw,resize};
}
