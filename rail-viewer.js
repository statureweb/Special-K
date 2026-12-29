import {PHOTO_PRODUCTS, ANGLES} from './photo-studio.js';

const mod=(i,n)=>(i%n+n)%n;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const play='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.8 19 12 7 19.2Z" fill="currentColor"/></svg>';
const pause='<svg viewBox="0 0 24 24" aria-hidden="true"><path stroke-width="3.3" d="M8 5v14m8-14v14"/></svg>';
const arrow='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';
const camera='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5h3l1.8-3h6.4l1.8 3h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-10a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="4"/></svg>';
const spin='<span>360°</span><svg viewBox="0 0 40 15" aria-hidden="true"><path d="M9 2C-5 4 .5 11 20 11S45 4 31 2m-1 5 2 5 5-1"/></svg>';
const anglesFR=["Face","Avant droit","Profil droit","Dos droit","Dos","Dos gauche","Profil gauche","Avant gauche"];
const shortTitles=[null,["Décolleté","Réglage","Maille","Couture"],["Taille haute","Couture dos","Fente","Maille rayée"],["Taille haute","Couture dos","Fente","Maille rayée"],["Bonnet","Laçage","Couture"],["Motif rose","Col au dos","Manche","Maille chinée"],["Imprimé","Col au dos","Manche","Ourlet"],["Imprimé","Col au dos","Manche","Ourlet"],["Imprimé","Col au dos","Manche","Ourlet"],["Motif Miami","Motif au dos","Résille","Poignet"],["Encolure","Liens au dos","Volants","Ourlet"],["Col froncé","Nœud au dos","Poignet","Mousseline"],["Col froncé","Dos en V","Drapé","Ourlet"],["Col froncé","Dos en V","Attaches","Ourlet"],["Encolure","Fleurs","Drapé","Ourlet"],["Détails dorés","Nœud au dos","Drapé","Ourlet"],["Décolleté","Bretelles","Dentelle","Fleurs"],["Col drapé","Bretelles","Fronces","Ourlet"],["Col montant","Dos","Rayures","Maille"],["Encolure","Dos","Fleurs","Volant"],["Encolure","Dos drapé","Fronces","Ourlet"],["Bretelles","Col au dos","Rayures","Ourlet"],["Décolleté","Bretelles","Fronces","Dentelle"]];
const amara={
  root:'assets/amara/',
  angles:ANGLES.map(([title])=>[title,'turn.webp']),
  details:[['Ensemble'],...shortTitles[1].map(title=>[title,'details.webp'])]
};
const amaraCentre=[228,663,1114,1559,228,661,1100,1548];
const ringPoint=n=>[125+111*Math.sin(n*Math.PI/4),18+13*Math.cos(n*Math.PI/4)];
const beads=ANGLES.map((_,i)=>{
 const [x,y]=ringPoint(i);
 return '<circle cx="'+x+'" cy="'+y+'" r="1.65"/>';
}).join('');

export function inspectionMarkup(ic){
 return `<div class="rail-closer" id="rail-closer" role="region" aria-label="Aperçu de la pièce" inert>
    <div class="look-top">
      <button type="button" class="look-source" aria-pressed="false">${camera} Photos</button>
      <button type="button" class="rail-back">${ic('close')} Retour</button>
    </div>
    <div class="look" data-mode="turn">
      <div class="look-stage" tabindex="0" role="group" aria-roledescription="Aperçu interactif du vêtement" aria-describedby="look-help">
        <div class="look-pictures" aria-hidden="true"></div>
        <div class="look-ellipse" aria-hidden="true">
          <svg viewBox="0 0 250 36"><ellipse cx="125" cy="18" rx="111" ry="13"/>${beads}
            <path class="look-gem" d="M0-5 5 0 0 5-5 0Z"/>
          </svg>
        </div>
        <div class="look-wait" hidden aria-hidden="true"></div>
      </div>
      <span id="look-help" class="rail-sr"></span>
      <div class="look-guide">
        <button type="button" class="look-left" aria-label="Angle précédent">${arrow}</button>
        <div class="look-caption">
          <button class="look-play" type="button" aria-label="Lancer la rotation à 360°" title="Lancer la rotation à 360°">${play}</button>
          <span class="look-label"></span>
          <button class="look-zoom" hidden type="button" aria-label="Agrandir le détail"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7.25"/><path d="m15.6 15.6 5 5M7 10h6m-3-3v6"/></svg></button>
        </div>
        <button type="button" class="look-right" aria-label="Angle suivant">${arrow}</button>
      </div>
      <div class="look-strip" role="group" aria-label="Vue à 360° et gros plans">
        <button type="button" aria-label="Vue à 360°" title="Vue à 360°" class="look-spin">${spin}</button>
        <div class="look-lenses"></div>
      </div>
      <p class="look-credit"></p>
      <span class="rail-sr look-live" role="status" aria-live="polite" aria-atomic="true"></span>
    </div>
  </div>`;
}

// Keep photographic data in the catalogue. Use clipping coordinates at presentation
// time so that open areas reveal the real page at any screen size or colour theme.
function artwork(photo,id,mode,i,contours){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 let w=photo.naturalWidth,h=photo.naturalHeight;
 if(mode==='lens'){
   canvas.width=canvas.height=Math.min(820,w);
   if(id===1){
     const cell=w/2;
     ctx.drawImage(photo,(i%2)*cell+2,Math.floor(i/2)*cell+2,cell-4,cell-4,0,0,canvas.width,canvas.height);
   }else{
     const fastener=id===13&&i===2;
     const ratio=canvas.width/(Math.min(w,h)-4)*(fastener?1.66:1);
     ctx.translate(canvas.width/2,canvas.height/2);
     ctx.scale(ratio,ratio);ctx.translate(-w/2,fastener?-h*.275:-h/2);
     ctx.clip(new Path2D(contours.detailShapes[id][i]),'evenodd');
     ctx.drawImage(photo,0,0);
   }
 }else if(mode==='original'){
   canvas.width=w;canvas.height=h;
   ctx.drawImage(photo,0,0);
 }else if(id===1&&mode==='turn'){
   canvas.width=310;canvas.height=428;
   ctx.drawImage(photo,amaraCentre[i]-155,i<4?6:451,310,428,0,0,310,428);
 }else{
   const list=contours.turns[id];
   const {box:[x,y,width,height],d}=list[i];
   const maxWidth=Math.max(...list.map(p=>p.box[2]/p.box[3]));
   canvas.height=Math.min(1180,height+4);
   canvas.width=Math.ceil(maxWidth*(canvas.height-4))+4;
   const scale=(canvas.height-4)/height;
   ctx.translate(canvas.width/2,canvas.height/2);
   ctx.scale(scale,scale);ctx.translate(-x-width/2,-y-height/2);
   ctx.clip(new Path2D(d),'evenodd');
   ctx.drawImage(photo,0,0);
 }
 return canvas;
}

function pictures(p,study){
 const images=new Map();
 const contours=p.id===1?null:import('./turn-paths.js');
 const masks=p.id===1?null:import('./loupe-paths.js');
 function get(path,priority){
   if(!images.has(path)){
     const img=new Image();
     img.fetchPriority=priority;img.decoding='async';
     const ready=new Promise((resolve,reject)=>{
       img.onload=()=>resolve(img);
       img.onerror=()=>reject(new Error('Image unavailable'));
     });
     img.src=path;
     images.set(path,ready);
     ready.catch(()=>images.delete(path));
   }
   return images.get(path);
 }
 // This cache is scoped to just the selected piece, including rapid rail changes.
 const frames=new Map();
 return function frame(mode,i,priority='auto'){
   const key=mode+i;
   if(!frames.has(key)){
     const path=mode==='original'?(p.dakar?.[i]||p.image):study.root+(mode==='turn'?study.angles[i][1]:study.details[i+1][1]);
     const draw=Promise.all([get(path,priority),mode==='turn'?contours:mode==='lens'?masks:null])
       .then(([img,paths])=>artwork(img,p.id,mode,i,paths));
     frames.set(key,draw);
     draw.catch(()=>frames.delete(key));
   }
   return frames.get(key);
 };
}

export function createInspection(panel){
 const el=s=>panel.querySelector('.look'+s);
 const box=el(''),stage=el('-stage'),picturesEl=el('-pictures'),lenses=el('-lenses');
 const spinBtn=el('-spin'),source=el('-source'),zoomBtn=el('-zoom'),playBtn=el('-play');
 const left=el('-left'),right=el('-right'),label=el('-label'),credit=el('-credit'),live=el('-live');
 const help=panel.querySelector('#look-help'),spinner=el('-wait');
 let active=null,mode='turn',angle=1,detail=0,photo=0,job=0,sequence=0,frame=null;
 let turnTimer=0,pendingTimer=0,warmTimer=0,drag=null,zoomed=false;
 let currentFrame=null,previousMode='turn',shots=[],failed=false,pan=[.5,.5];
 const studio=()=>PHOTO_PRODUCTS[active.id]||amara;
 const title=i=>shortTitles[active.id]?.[i]||shots[i][0];
 const pressed=(el,value)=>el.setAttribute('aria-pressed',String(value));
 const description=(el,value)=>{el.setAttribute('aria-label',value);el.title=value};
 const buttons=()=>Array.from(lenses.children);
 function stop(){
   if(!turnTimer)return;
   clearInterval(turnTimer);turnTimer=0;
   playBtn.innerHTML=play;
   description(playBtn,'Lancer la rotation à 360°');
   if(mode==='turn')label.textContent=zoomed?'Déplacer':'Faire pivoter';
 }
 function playPause(){
   if(turnTimer){stop();return}
   if(mode!=='turn')return;
   playBtn.innerHTML=pause;
   description(playBtn,'Suspendre la rotation');
   turnTimer=setInterval(()=>{if(!stage.hasAttribute('aria-busy'))step(1,true)},820);
   step(1,true);
 }
 function zoom(value,fx=.5,fy=.5){
   const changed=zoomed!==value;
   zoomed=value;pan=[fx,fy];
   box.classList.toggle('magnified',value);
   stage.style.setProperty('--pan-x',100*fx+'%');
   stage.style.setProperty('--pan-y',100*fy+'%');
   if(changed&&mode==='turn')label.textContent=zoomed?'Déplacer':'Faire pivoter';
   description(zoomBtn,zoomed?'Voir en entier':'Agrandir la photo');
   zoomBtn.querySelector('path').setAttribute('d','m15.6 15.6 5 5M7 10h6'+(zoomed?'':'m-3-3v6'));
   pressed(zoomBtn,value);
 }
 function update(){
   const turn=mode==='turn',isPhoto=mode==='original';
   const count=active.dakar?.length||1;
   const photoLabel=count>1?'Photo '+(photo+1)+' / '+count:'Photo du modèle';
   const name=turn?anglesFR[angle]:isPhoto?photoLabel:shots[detail][0];
   box.dataset.mode=mode;
   const [x,y]=ringPoint(angle);
   el('-gem').setAttribute('transform','translate('+x+' '+y+')');
   pressed(spinBtn,turn);pressed(source,isPhoto);
   buttons().forEach((b,i)=>pressed(b,!turn&&!isPhoto&&i===detail));
   playBtn.hidden=!turn;zoomBtn.hidden=false;
   left.hidden=right.hidden=isPhoto&&count===1;
   description(left,turn?'Angle précédent':isPhoto?'Photo précédente':'Détail précédent');
   description(right,turn?'Angle suivant':isPhoto?'Photo suivante':'Détail suivant');
   label.textContent=turn?(turnTimer?name:zoomed?'Déplacer':'Faire pivoter'):isPhoto?photoLabel:title(detail);
   stage.setAttribute('aria-label',active.name+' · '+active.color+' · '+(turn?'Vue à 360°, ':'')+name);
   help.textContent=turn?zoomed?'Faites glisser pour déplacer la vue. Utilisez les flèches pour changer d’angle. Touchez pour dézoomer.':'Faites glisser ou utilisez les flèches du clavier pour tourner. Agrandissez la photo ou choisissez un détail ci-dessous.':
     'Touchez pour zoomer, puis faites glisser pour déplacer la vue. Appuyez sur 0 pour revenir à la vue à 360°.'+(isPhoto?(count>1?' Balayez ou utilisez les flèches pour changer de photo.':''):' Balayez ou utilisez les flèches pour changer de détail.');
   credit.textContent=isPhoto?(active.dakar?'Collection Dakar · Visuel de présentation':'Photo du fournisseur'):active.id===1?'Body bordeaux du lot de 3 · Visuel indicatif':'Coupe et détails indicatifs';
   if(!turnTimer)live.textContent=name;
 }
 function display(art,immediate){
   const prior=currentFrame,old=prior?.dataset.type;
   if(prior?.firstChild===art)return;
   const layer=document.createElement('div');
   layer.className='look-layer';layer.dataset.type=mode;
   layer.append(art);
   const swapping=old!==mode;
   const time=reduce.matches||immediate?0:mode==='turn'&&!swapping?(drag?58:145):320;
   if(prior&&time){
     picturesEl.replaceChildren(prior,layer);
     const options={duration:time,easing:'cubic-bezier(.21,.65,.2,1)',fill:'both'};
     const origin=swapping&&mode==='lens'?['50% 25%','50% 20%','65% 53%','50% 80%'][detail]:'50% 50%';
     prior.getAnimations().forEach(a=>a.cancel());
     prior.style.transformOrigin=origin;
     const scale=swapping?(mode==='turn'?0.88:1.09):1;
     const opacity=mode==='turn'&&!swapping ? .96 : 1;
     const leave=prior.animate([{opacity},{opacity:0,transform:'scale('+scale+')'}],options);
     leave.onfinish=()=>prior.remove();
     layer.animate([{opacity:0,transform:'scale('+(swapping?(mode==='turn'?1.03:.84):mode==='lens' ? .94 : 1)+')'},{opacity:1,transform:'scale(1)'}],options);
   }else{
     picturesEl.replaceChildren(layer);
     if(!prior&&mode==='turn'&&!reduce.matches){
       layer.animate([
         {opacity:.52,transform:'perspective(930px) translate3d(3%,1%,-65px) rotateY(-13deg)'},
         {opacity:1,transform:'perspective(930px) translate3d(0,0,0) rotateY(0deg)'}
       ],{duration:410,easing:'cubic-bezier(.16,.72,.24,1)'});
     }
   }
   currentFrame=layer;
 }
 async function render(immediate=false){
   const ticket=++job;
   stage.setAttribute('aria-busy','true');
   clearTimeout(pendingTimer);spinner.hidden=true;
   pendingTimer=setTimeout(()=>{spinner.hidden=false},210);
   const index=mode==='turn'?angle:mode==='lens'?detail:photo;
   failed=false;
   try{
     const art=await frame(mode,index,'high');
     if(ticket!==job||!active)return;
     update();display(art,immediate);
   }catch{
     if(ticket!==job||!active)return;
     stop();failed=true;update();label.textContent='Réessayer';
     live.textContent='Impossible de charger la photo. Touchez pour réessayer.';
   }finally{
     if(ticket===job){stage.removeAttribute('aria-busy');clearTimeout(pendingTimer);spinner.hidden=true}
   }
 }
 function choose(to,i=detail){
   if(to==='original'&&mode!=='original')previousMode=mode;
   stop();zoom(false);mode=to;detail=i;render();
 }
 function step(dir,auto=false){
   if(!auto)stop();
   if(mode!=='turn')zoom(false);
   if(mode==='turn')angle=mod(angle+dir,8);
   else if(mode==='original'&&active.dakar?.length>1)photo=mod(photo+dir,active.dakar.length);
   else if(mode==='lens')detail=mod(detail+dir,shots.length);
   else return;
   render();
 }
 function show(p){
   if(p.id===active?.id)return;
   const serial=++sequence;
   active=p;stop();zoom(false);
   mode='turn';previousMode='turn';detail=0;photo=0;angle=1;drag=null;
   const study=studio();
   frame=pictures(p,study);
   shots=study.details.slice(1).map(([,file],i)=>[shortTitles[p.id][i],file]);stage.classList.remove('turning');
   box.classList.toggle('long-piece',p.cat==='Robes'||p.cat==='Bas'||p.id===1);
   lenses.replaceChildren();
   shots.forEach(([name],i)=>{
     const b=document.createElement('button');
     b.type='button';b.className='look-thumb';
     description(b,'Gros plan · '+name);
     b.onclick=()=>choose('lens',i);
     lenses.append(b);
   });
   
   currentFrame=null;picturesEl.replaceChildren();
   update();render(true);
   clearTimeout(warmTimer);
   warmTimer=setTimeout(()=>{
     if(serial!==sequence)return;
     for(const i of [0,2,3,7,4,6,5])frame('turn',i,'low').catch(()=>{});
     buttons().forEach((btn,i)=>frame('lens',i).then(img=>{
       if(serial!==sequence)return;
       const thumb=document.createElement('canvas');
       thumb.width=thumb.height=140;
       const ctx=thumb.getContext('2d');
       const crop=img.width*.85;
       ctx.drawImage(img,(img.width-crop)/2,(img.height-crop)/2,crop,crop,0,0,140,140);
       btn.append(thumb);
     }).catch(()=>{btn.textContent=String(i+1)}));
   },85);
 }
 function close(){
   sequence++;job++;stop();
   clearTimeout(warmTimer);clearTimeout(pendingTimer);
   active=frame=currentFrame=drag=null;
   picturesEl.replaceChildren();lenses.replaceChildren();spinner.hidden=true;
   stage.removeAttribute('aria-busy');
 }
 playBtn.onclick=playPause;
 spinBtn.onclick=()=>{if(mode==='turn')angle=0;choose('turn')};
 zoomBtn.onclick=()=>{stop();zoom(!zoomed);update()};
 source.onclick=()=>choose(mode==='original'?previousMode:'original');
 left.onclick=()=>step(-1);right.onclick=()=>step(1);
 const clamp=n=>Math.min(1,Math.max(0,n));
 const point=e=>{
   const rect=(currentFrame||stage).getBoundingClientRect();
   return [clamp((e.clientX-rect.left)/rect.width),clamp((e.clientY-rect.top)/rect.height)];
 };
 stage.addEventListener('pointerdown',e=>{
   if(e.button!==0||!e.isPrimary||drag)return;
   stop();
   stage.setPointerCapture(e.pointerId);
   const [x,y]=point(e);
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,fx:x,fy:y,pan,start:angle,moved:false};
 });
 stage.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(Math.hypot(dx,dy)>6)drag.moved=true;
   if(!drag.moved)return;
   if(zoomed&&currentFrame){
     const r=currentFrame.getBoundingClientRect();
     zoom(true,clamp(drag.pan[0]-dx/(r.width*.85)),clamp(drag.pan[1]-dy/(r.height*.85)));
     return;
   }
   if(mode!=='turn'||Math.abs(dx)<Math.abs(dy))return;
   stage.classList.add('turning');
   const next=mod(drag.start-Math.round(dx/Math.max(28,Math.min(54,stage.clientWidth*.105))),8);
   if(angle!==next){angle=next;render()}
 });
 function release(e,cancel=false){
   if(!drag||e.pointerId!==drag.id)return;
   const {x,y,moved,fx,fy}=drag;
   drag=null;stage.classList.remove('turning');
   if(cancel)return;
   const dx=e.clientX-x,dy=e.clientY-y;
   if(moved||Math.hypot(dx,dy)>8){
     if(!zoomed&&mode!=='turn'&&Math.abs(dx)>Math.max(23,Math.abs(dy)))step(dx<0?1:-1);
   }else if(failed)render();
   else if(zoomed){zoom(false);update()}
   else if(mode==='turn')step(fx<.42?-1:1);
   else zoom(!zoomed,zoomed ? .5 : fx,zoomed ? .5 : fy);
 }
 stage.addEventListener('pointerup',e=>release(e));
 stage.addEventListener('pointercancel',e=>release(e,true));
 stage.addEventListener('lostpointercapture',e=>release(e,true));
 panel.addEventListener('keydown',e=>{
   if(!active||e.altKey||e.metaKey||e.ctrlKey||e.target.closest('.rail-back'))return;
   if(e.key==='ArrowLeft'||e.key==='ArrowRight')step(e.key==='ArrowLeft'?-1:1);
   else if(e.key==='0'||(e.key==='Escape'&&mode!=='turn'&&!zoomed))choose('turn');
   else if(e.key==='Escape'&&zoomed){zoom(false);update()}
   else if(e.target===stage&&(e.key==='Enter'||e.key===' ')){
     if(failed)render();else if(mode==='turn')playPause();else zoom(!zoomed);
   }else return;
   e.stopPropagation();e.preventDefault();
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)stop()}).observe(panel);
 return {show,close};
}
