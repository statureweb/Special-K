import {forms} from './rail-forms.js';

// Heights are fractions of a shop window. Widths come from the traced product outlines.
const heights=[0,.60,.63,.63,.58,.53,.53,.53,.53,.59,.62,.57,.728,.744,.717,.732,.56,.717,.628,.667,.635,.724,.682];
// A single three-tier hanger carries the three colours of the Amara set.
export const tiers=[[.024,.192,.099],[-.082,.088,.179],[-.189,-.019,.260]];
const strap=new Set([4,16,17,21,22]);
const bottoms=new Set([2,3]);
const halter=new Set([10,11,12,13,15,18,19]);
export function piece(id){
 const {box,d}=forms[id],height=heights[id],width=height*box[2]/box[3];
 const style=bottoms.has(id)?'clips':strap.has(id)?'straps':halter.has(id)?'halter':id===1?'set':'top';
 const hangerWidth=style==='clips'?width*.83:style==='straps'?width*.95:style==='set'?width*.84:style==='halter'?Math.min(.24,width*.87):width*.69;
 const custom={1:.099,4:.114,5:.096,6:.096,7:.097,8:.097,9:.094,10:.082,14:.081,16:.089,17:.102,20:.082,21:.096,22:.113};
 const collar=custom[id]??(style==='clips'?.129:style==='halter'?.081:.104);
 return {id,box,path:new Path2D(d),width,height,hangerWidth,style,collar};
}

// Prepare antialiased texture coordinates from the original, unmodified catalog images.
export function prepare(piece,image){
 const [left,top,width,height]=piece.box;
 const pad=Math.ceil(height*.099);
 const ratio=Math.min(1,920/height);
 const sheet=document.createElement('canvas');
 sheet.width=Math.round((width+2*pad)*ratio);sheet.height=Math.round((height+2*pad)*ratio);
 const c=sheet.getContext('2d');
 c.scale(ratio,ratio);c.translate(pad-left,pad-top);
 c.save();
 c.fillStyle='#441525';
 c.shadowColor='rgba(57,16,26,0.36)';c.shadowBlur=height*ratio*.036;
 c.shadowOffsetX=height*ratio*.027;c.shadowOffsetY=height*ratio*.019;
 c.fill(piece.path,'evenodd');
 c.shadowColor='rgba(43,10,15,.36)';c.shadowBlur=height*ratio*.009;
 c.shadowOffsetX=height*ratio*.008;c.shadowOffsetY=height*ratio*.006;
 c.fill(piece.path,'evenodd');c.restore();
 c.clip(piece.path,'evenodd');
 c.imageSmoothingQuality='high';c.drawImage(image,0,0);
 return {sheet,pad:pad/height*piece.height};
}

export function layout(width,height,compact,focus){
 const ratio=width/height;
 const portrait=compact;
 const sx=portrait?.294:Math.max(.186,Math.min(.244,.343/ratio));
 const x0=sx+(portrait?.205:-.008)*focus;
 const xInf=(portrait?1.014:.687)+(portrait?-.30:-.347)*focus;
 const lead=portrait?.088:.079;
 const drop=(portrait?.722:.661)-lead-.099*focus;
 const step=portrait?.126:Math.min(.187,Math.max(.123,.101*ratio));
 const scale=Math.min(1,portrait?ratio*1.17:ratio*.86);
 return {x0,xInf,lead,drop,ratio,step,scale,portrait,focus};
}

// Each object is attached to the same line in camera space. A unit of depth equals the focal distance.
export function place(space,distance,hover,velocity,tilt,primary){
 const {step,x0,xInf,lead,drop,ratio,scale,focus,portrait}=space;
 const d=Math.max(0,distance);
 const away=Math.min(1,Math.max(0,-distance));
 const t=step*(d+.05*d*d)+Math.min(d,1)*focus*2.95;
 const fade=(1-Math.min(1,Math.max(0,(away-.45)*3.1)))*(primary?1:1-Math.min(1,focus*1.42));
 const active=Math.max(0,1-Math.abs(distance));
 const pull=hover*(1-active)*.046;
 const x=(x0-.5+(xInf-.5)*t)*ratio + (active*tilt*.006) - away*ratio*.56;
 const y=.5-lead-(lead+drop-.5)*t+away*.047;
 const angle=-(Math.min(1,d)*.255+tilt*.035)+hover*.19;
 const swing=Math.min(.094,Math.max(-.094,velocity*.013))*Math.exp(-.23*d)+pull*.64+away*-.14;
 return {t,x,y,s:scale*(1+pull),angle,swing,alpha:Math.max(0,fade),active,lift:pull*.45,ratio};
}
export const focal=1.38;
export function projection(space,pos){
 const k=1/(1+pos.t);
 return {x:.5+pos.x*k/space.ratio,y:.5-pos.y*k,scale:pos.s*k};
}
export function stand(space,t){
 return [(space.x0-.5+(space.xInf-.5)*t)*space.ratio,.5-space.lead-(space.lead+space.drop-.5)*t,-focal*t];
}
export function hitTest(items,space,u,v,ctx){
 let nearest;
 for(const p of items){
  if(!p.pos||p.pos.alpha<.24)continue;
  const point=projection(space,p.pos),data=p.art;
  const dx=(u-point.x)*space.ratio/point.scale,dy=(v-point.y)/point.scale;
  const a=p.pos.swing,rx=dx*Math.cos(a)-dy*Math.sin(a),ry=dy*Math.cos(a)+dx*Math.sin(a);
  const [bx,by,bw,bh]=data.box;
  const imgX=bx+bw*(.5+rx/(data.width*Math.cos(p.pos.angle)));
  const imgY=by+bh*((ry-data.collar+p.pos.lift)/data.height);
  if(ctx.isPointInPath(data.path,imgX,imgY,'evenodd')||Math.abs(dx)<data.hangerWidth*.38&&dy>-.02&&dy<data.collar)return p.slot;
  if(Math.abs(dx)<data.width*.54&&dy>0&&dy<data.height+data.collar&&nearest===undefined)nearest=p.slot;
 }
 return nearest;
}
