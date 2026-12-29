import {piece,layout,prepare,place,hitTest,projection} from './rail-art.js';
import {inspectionMarkup,createInspection} from './rail-viewer.js';
import {software} from './rail-canvas.js';
import {PHOTO_PRODUCTS} from './photo-studio.js';
import {stockBadge,sizeChoices} from './stock.js';

const order=[13,12,15,18,14,17,19,22,21,20,4,16,10,11,9,6,5,8,7,2,3,1];
const blurbs=[
  null,
  "Trois bodies à fines bretelles, en bordeaux, chocolat et noir.",
  "Une taille haute, de fines rayures et des fentes sur les côtés.",
  "De fines rayures blanches sur une maille bleu marine extensible.",
  "Un décolleté en cœur, des coutures dessinées et un dos lacé.",
  "Un t-shirt gris près du corps, imprimé de rose.",
  "Un t-shirt blanc à manches courtes et au graphisme noir affirmé.",
  "Un col rond et un message blanc sur deux lignes.",
  "Un col rond et un message noir sur deux lignes.",
  "Un haut court en résille imprimée avec des passe-pouces.",
  "Des volants légers, un dos nu et des liens à nouer dans la nuque.",
  "Une mousseline imprimée aux épaules dénudées et aux manches bouffantes.",
  "Un col froncé et un dos nu en V souligné par une torsade.",
  "Des nuances de rose et de framboise sur une coupe légèrement évasée.",
  "Des fleurs tropicales et une encolure asymétrique.",
  "Un décolleté plongeant et un drapé rehaussé de touches dorées.",
  "Une dentelle florale noire traverse ce caraco crème.",
  "Un imprimé léopard, un col drapé et des volants en cascade.",
  "Des rayures bordeaux et ivoire sur une jupe évasée en maille.",
  "Une robe courte fleurie au bas asymétrique et volanté.",
  "Un drapé froncé, une épaule dénudée et des jeux de transparence.",
  "Des rayures colorées et une encolure ronde bordée de rouge.",
  "Des bretelles croisées et de la dentelle bordeaux sur fond moka."
];
const svg=path=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+path+'</svg>';
const bow='<svg class="ribbon" viewBox="0 0 56 42" aria-hidden="true"><path d="M26.5 15C18 5 5-1 3 9c-2 11 12 13 23 8M30 15C39 4 53 0 53 10c0 9-13 13-23 7M7 17c2-6 11-4 19 0m4 0c7-3 18-6 20 0M26 18C18 27 24 33 7 38l4-5-6-.4c12-2 10-9 21-15m4 0C42 24 36 29 51 32l-6 1 4 5c-18-5-10-11-19-20M26 14q2-2 4 0v5h-4Z"/></svg>';
const arrow=svg('<path d="M3 12h18m-6-6 6 6-6 6"/>');
const grid=svg('<rect x="3" y="3" width="7" height="7" rx=".7"/><rect x="14" y="3" width="7" height="7" rx=".7"/><rect x="3" y="14" width="7" height="7" rx=".7"/><rect x="14" y="14" width="7" height="7" rx=".7"/>');
const swipe=svg('<path d="M1 12h22m-4-4 4 4-4 4M5 8l-4 4 4 4"/>');
const countText=i=>String(i).padStart(2,'0');
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const mod=(n,m)=>((n%m)+m)%m;
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const compact=matchMedia('(max-width:820px),(min-width:560px) and (max-width:1024px) and (max-height:540px)');

export function railMarkup(ic){
 return `<section class="salon" id="rail" aria-label="Collection sur portant">
  <div class="rail-stage">
   <div class="rail-ground"></div>
   <canvas id="rack" tabindex="0" role="group" aria-roledescription="Portant interactif" aria-label="Parcourir les tenues" aria-describedby="rail-help"></canvas>
   <div class="rail-progress"><span class="digit-now">01</span>
     <input type="range" min="1" max="22" step="1" value="1" aria-label="Position de la pièce">
     <span class="digit-end">22</span>
   </div>
   <p class="rail-hint">${swipe}<span>Faire défiler</span></p>
   <p class="rail-sr" id="rail-help">Faites glisser ou utilisez les flèches du clavier pour changer de pièce. Appuyez sur Entrée pour afficher les détails.</p>
  </div>
  <div class="rail-info">
   <div class="rail-type">${bow}<span></span></div>
   <div class="rail-caption" aria-live="polite" aria-atomic="true"><div class="rail-title"><h1 class="rail-name"></h1></div><p class="rail-price"></p></div>
   <p class="rail-blurb"></p>
   <div class="rail-spec"><span class="rail-swatch"></span><span class="rail-colour"></span><span class="rail-stock"></span></div>
   <div class="rail-sizes"></div>
   <div class="rail-cta"><button class="rail-view" type="button" aria-expanded="false" aria-controls="rail-closer">${ic('rotate')} Voir à 360°</button>
    <button class="rail-add" type="button" aria-label="Ajouter au panier">${ic('bag')}<span class="bag-label">Ajouter au panier</span></button>
    <button class="rail-heart" type="button" aria-label="Ajouter aux favoris">${ic('heart')}</button>
   </div>
   <button class="rail-more" type="button">Fiche produit</button>
  </div>
  ${inspectionMarkup(ic)}
  <div class="rail-pager" aria-label="Parcourir le portant">
   <button type="button" class="rail-prev" aria-label="Pièce précédente">${arrow}</button>
   <span class="rail-page"><span class="digit-now">01</span><span class="rail-dash"></span><span class="digit-end">22</span></span>
   <button type="button" class="rail-next" aria-label="Pièce suivante">${arrow}</button>
  </div>
  <a href="#collection" class="rail-grid">${grid}<span>Voir la collection</span></a>
 </section>`;
}

export function initRail({item,cash,isFavorite,escapeHTML,syncBagButton,chosen}){
 const root=document.querySelector('#rail');
 const el=s=>root.querySelector(s),all=s=>root.querySelectorAll(s);
 const stage=el('.rail-stage'),slider=el('input'),view=el('.rail-view'),back=el('.rail-back'),panel=el('.rail-closer');
 let canvas=el('#rack'),renderer;
 let subset=order.slice(),goal=0,pos=0,vel=0,focus=0,details=false,tilt=0,aim=0;
 let motion=null,width=0,height=0,last=0,frame=0,entries=[],space,visible=true,down=null,hot=null;
 const resources=new Map(),ctx=document.createElement('canvas').getContext('2d');
 let current=()=>item(subset[mod(goal,subset.length)]);
 const rootImg=id=>{const study=PHOTO_PRODUCTS[id];return study?study.root+(study.cover||study.angles[0][1]):item(id).image};
 function request(){if(!frame&&visible&&renderer)frame=requestAnimationFrame(draw)}
 function load(id){
  if(resources.has(id))return resources.get(id);
  const data={art:piece(id),texture:null,hover:0};
  resources.set(id,data);
  const img=new Image();img.decoding='async';img.fetchPriority=id===13?'high':'auto';
  img.onload=()=>{data.texture=prepare(data.art,img);request()};
  img.onerror=()=>{if(id===current().id)root.classList.add('unavailable')};
  img.src=rootImg(id);return data;
 }
 function resize(){
  width=stage.clientWidth;height=stage.clientHeight;
  if(!renderer||!width||!height)return;
  renderer.resize(width,height,Math.min(devicePixelRatio||1,2,Math.sqrt(3900000/(width*height))));
  request();
 }
 function draw(now){
  frame=0;
  if(!width||!height||!visible)return;
  const dt=clamp((now-last)/1000,.008,.18);
  last=now;
  const smooth=(v,target,speed)=>v+(target-v)*(reduced.matches?1:1-Math.exp(-dt*speed));
  const old=pos;
  if(!down?.dragging){
    if(motion&&!reduced.matches){
     const elapsed=clamp((now-motion.start)/motion.duration,0,1);
     const factor=elapsed*elapsed*(3-2*elapsed);
     pos=motion.from+(goal-motion.from)*factor;
     if(elapsed===1){pos=goal;motion=null}
    }else pos=goal;
  }
  vel=smooth(vel,(pos-old)/Math.max(.008,dt),14);
  if(Math.abs(vel)<.006||reduced.matches)vel=0;
  focus=smooth(focus,details?1:0,9);
  if(Math.abs(focus-Number(details))<.001)focus=Number(details);
  tilt=smooth(tilt,aim,7);
  space=layout(width,height,compact.matches,focus);
  // Centre the selected piece in the left column even on tall tablet screens.
  if(!compact.matches&&focus){
    const widthLimit=.268*space.ratio/load(current().id).art.width;
    space.scale+=focus*(Math.min(space.scale,widthLimit)-space.scale);
    space.x0+=focus*(Math.min(.191,space.x0)-space.x0);
  }
  const first=Math.floor(pos);
  entries=[];
  let changing=false;
  for(let j=0;j<subset.length;j++){
    const slot=first+j,id=subset[mod(slot,subset.length)],r=load(id);
    const over=slot===hot&&!details&&!down?1:0;
    r.hover=smooth(r.hover,over,14);
    if(Math.abs(r.hover-over)>.003)changing=true;
    const position=place(space,slot-pos,r.hover,vel,tilt,slot===goal);
    entries.push({slot,art:r.art,texture:r.texture,pos:position});
  }
  const selected=entries.find(e=>e.slot===goal)||entries[0];
  const loc=projection(space,selected.pos);
  const ground=el('.rail-ground');
  ground.style.left=100*loc.x+'%';
  ground.style.width=(selected.art.width+.13)*height*loc.scale+'px';
  ground.style.opacity=String((.38+(selected.art.height-.5)*1.6)*selected.pos.alpha);
  renderer.draw(space,entries);
  if(selected.texture)root.classList.add('rail-ready');
  if(changing||(!down?.dragging&&pos!==goal)||focus!==Number(details)||vel!==0||Math.abs(tilt-aim)>.001)request();
 }
 function syncFav(){
   const button=el('.rail-heart'),p=current();
   if(button.dataset.fav!==String(p.id))button.classList.remove('splashed');
   button.dataset.fav=p.id;
   button.setAttribute('aria-pressed',String(isFavorite(p.id)));
   button.setAttribute('aria-label',isFavorite(p.id)?'Retirer des favoris':'Ajouter aux favoris');
 }
 const inspector=createInspection(panel);
 const linkFor=id=>'#rail/'+(PHOTO_PRODUCTS[id]?.root.split('/')[1]||'amara');
 function gallery(p){
   inspector.show(p);
   if(location.hash!==linkFor(p.id))history.replaceState(null,'',linkFor(p.id));
 }
 function refresh(){
   const p=current(),n=mod(goal,subset.length)+1;
   const words=p.name.split(' ');
   const end=words.splice(p.id===1?3:1).join(' ');
   el('.rail-name').innerHTML=escapeHTML(words.join(' '))+' <em>'+escapeHTML(end)+'</em>';
   el('.rail-price').textContent=cash(p.price);
   el('.rail-blurb').textContent=p.desc!==p.originalDesc&&p.originalDesc?p.desc:blurbs[p.id];
   el('.rail-type span').textContent=p.cat;
   el('.rail-colour').textContent=p.color;
   el('.rail-swatch').style.background=p.color==='Multicolore'?'linear-gradient(120deg,#fb9856 10%,#ce4875 45%,#62aaaf 92%)':p.swatch;
   el('.rail-stock').innerHTML=stockBadge(p);
   el('.rail-sizes').innerHTML=sizeChoices(p,chosen(p));
   all('.digit-now').forEach(t=>t.textContent=countText(n));
   all('.digit-end').forEach(t=>t.textContent=countText(subset.length));
   slider.max=subset.length;slider.value=n;
   slider.setAttribute('aria-valuetext',n+' sur '+subset.length+', '+p.name+', '+p.color);
   slider.style.setProperty('--at',100*(n-1)/Math.max(subset.length-1,1)+'%');
   canvas.setAttribute('aria-label',p.name+', '+p.color+' sur le portant');
   const add=el('.rail-add');
   if(add.dataset.add!==String(p.id))add.classList.remove('bag-pop');
   add.dataset.add=p.id;
   syncBagButton(add);
   el('.rail-more').dataset.detail=p.id;
   root.classList.toggle('rail-single',subset.length===1);
   root.classList.toggle('rail-set',p.id===1);
   root.classList.toggle('long-mobile-name',p.name.length>16);
   root.classList.toggle('long-title',words.join(' ').length>10);
   if(details)gallery(p);
   syncFav();request();
 }
 function select(to){
   if(subset.length<=1)return;
   hot=null;goal=Math.round(to);
   if(Math.abs(pos-goal)>3.2)pos=goal-Math.sign(goal-pos)*1.1;
   motion=(details||reduced.matches||goal===pos)?null:{start:performance.now(),duration:Math.min(680,390+Math.abs(pos-goal)*90),from:pos};
   if(details){pos=goal;vel=0}
   refresh();
 }
 const pager=el('.rail-pager'),page=el('.rail-page'),before=el('.rail-prev'),after=el('.rail-next');
 function placePager(){
   if(compact.matches&&details){
     el('.look-top').insertBefore(page,back);
     el('.rail-title').prepend(before);
     el('.rail-title').append(after);
     el('.rail-info').append(el('.look-credit'));
   }else{
     pager.append(before,page,after);
     el('.look').append(el('.look-credit'));
   }
 }
 function expand(open,fromLink=false){
   if(details===open)return;
   details=open;hot=null;aim=0;motion=null;pos=goal;last=performance.now();
   panel.inert=!open;canvas.tabIndex=open&&compact.matches?-1:0;root.classList.toggle('inspect',open);
   placePager();
   view.setAttribute('aria-expanded',String(open));
   if(open)gallery(current());
   else{
     inspector.close();
     if(location.hash.startsWith('#rail/'))history.replaceState(null,'',location.pathname+location.search);
   }
   request();
   if(!fromLink)(open?back:view).focus({preventScroll:true});
   if(compact.matches&&window.scrollY>0&&root.getBoundingClientRect().bottom>innerHeight*.25)window.scrollTo({top:0,behavior:'instant'});
 }
 function filter(category){
   const match=category==='All'?order.slice():order.filter(id=>item(id).cat===category);
   if(!match.length)return;
   expand(false);subset=match;motion=null;pos=goal=vel=0;hot=null;
   document.querySelectorAll('[data-rail-cat]').forEach(link=>link.classList.toggle('chosen',link.dataset.railCat===category));
   refresh();
 }
 const next=()=>select(goal+1),prev=()=>select(goal-1);
 el('.rail-next').onclick=next;el('.rail-prev').onclick=prev;
 view.onclick=()=>expand(true);back.onclick=()=>expand(false);
 slider.addEventListener('input',()=>select(goal-mod(goal,subset.length)+Number(slider.value)-1));
 document.addEventListener('keydown',e=>{
    if(document.body.style.overflow==='hidden'||e.metaKey||e.ctrlKey||e.altKey||e.target.closest('input,select,textarea,[contenteditable]'))return;
    if(!visible||root.getBoundingClientRect().bottom<innerHeight*.38)return;
    if(e.key==='Escape'&&details){e.preventDefault();expand(false);return}
    if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();e.key==='ArrowLeft'?prev():next()}
    if(e.target===canvas){
      if(['Enter',' '].includes(e.key)){e.preventDefault();expand(!details)}
      if(['Home','End'].includes(e.key)){e.preventDefault();select(e.key==='Home'?0:subset.length-1)}
    }
 });
 const hit=e=>{
    if(!space)return;
    const rect=canvas.getBoundingClientRect();
    return hitTest(entries,space,(e.clientX-rect.left)/width,(e.clientY-rect.top)/height,ctx);
 };
 function bind(){
  canvas.addEventListener('pointerdown',e=>{
   if(e.button!==0||down)return;
   down={x:e.clientX,y:e.clientY,id:e.pointerId,start:pos,slot:hit(e),time:e.timeStamp,dragging:false};
   canvas.setPointerCapture(e.pointerId);
   hot=null;aim=0;request();
  });
  canvas.addEventListener('pointermove',e=>{
   if(!down){
     if(e.pointerType==='touch')return;
     aim=reduced.matches?0:clamp(e.offsetX/width-.32,-.4,.5);
     hot=hit(e);canvas.style.cursor=hot==null?'grab':'pointer';request();return;
   }
   if(e.pointerId!==down.id)return;
   const dx=down.x-e.clientX;
   if(!down.dragging&&Math.abs(dx)>7&&Math.abs(dx)>Math.abs(e.clientY-down.y)&&subset.length>1)down.dragging=true;
   if(!down.dragging)return;
   motion=null;
   canvas.style.cursor='grabbing';
   if(!details){
    pos=down.start+dx/clamp(width*.139,106,215);
    if(Math.round(pos)!==goal){goal=Math.round(pos);refresh()}
    request();
   }
  });
  const release=(e,cancel)=>{
   if(!down||down.id!==e.pointerId)return;
   const state=down;down=null;
   canvas.style.cursor='grab';hot=null;
   if(cancel){select(goal);return}
   if(state.dragging){
     const dx=state.x-e.clientX,rate=dx/Math.max(50,e.timeStamp-state.time);
     let n=details?Math.round(state.start)+Math.sign(dx):Math.round(pos+clamp(rate*.19,-.65,.65));
     if(n===Math.round(state.start)&&Math.abs(dx)>26)n+=Math.sign(dx);
     select(n);
   }else if(Math.hypot(e.clientX-state.x,e.clientY-state.y)<10&&state.slot!==undefined){
    if(state.slot===goal)expand(!details);
    else{select(state.slot);expand(true)}
   }
   request();
  };
  canvas.addEventListener('pointerup',e=>release(e,false));
  canvas.addEventListener('pointercancel',e=>release(e,true));
  canvas.addEventListener('pointerleave',()=>{aim=0;hot=null;request()});
  let wheelLast=0,accum=0;
  canvas.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey||subset.length<2||details||Math.abs(root.getBoundingClientRect().top)>100)return;
    const lateral=Math.abs(e.deltaX)>Math.abs(e.deltaY),d=lateral?e.deltaX:e.deltaY;
    if(!lateral&&(compact.matches||d>0&&mod(goal,subset.length)===subset.length-1||d<0&&mod(goal,subset.length)===0))return;
    e.preventDefault();
    if(e.timeStamp-wheelLast<265)return;
    accum+=d*(e.deltaMode?26:1);
    if(Math.abs(accum)>30){select(goal+Math.sign(accum));accum=0;wheelLast=e.timeStamp}
  },{passive:false});
 }
 function fallback(){
   const node=canvas.cloneNode(false);canvas.replaceWith(node);canvas=node;renderer=software(node);node.setAttribute("data-renderer","software");bind();resize();
 }
 async function start(){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
  if(!gl){fallback();return}
  try{
    const {createRenderer}=await import('./rail-gl.js');
    renderer=createRenderer(canvas,gl);bind();
    canvas.addEventListener('webglcontextlost',fallback,{once:true});
    resize();
  }catch(error){console.warn('Using software rendering for this rail.',error);fallback()}
 }
 new ResizeObserver(resize).observe(stage);
 compact.addEventListener('change',()=>{placePager();canvas.tabIndex=details&&compact.matches?-1:0;resize()});
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)request()},{rootMargin:'120px'}).observe(root);
 function inspect(id,fromLink=false){
   id=Number(id);
   if(!order.includes(id))return;
   if(!subset.includes(id))filter('All');
   goal=pos=subset.indexOf(id);vel=0;motion=null;
   refresh();expand(true,fromLink);
   if(window.scrollY>0)window.scrollTo({top:0,behavior:fromLink||reduced.matches?'instant':'smooth'});
   if(!fromLink)back.focus({preventScroll:true});
 }
 // Keep previously shared product links working after consolidating the two viewers.
 function openLook(){
   const key=location.hash.replace(/^#studio\//,'#rail/');
   const id=key==='#studio'?current().id:order.find(n=>linkFor(n)===key);
   if(!id)return false;
   inspect(id,true);return true;
 }
 window.addEventListener('hashchange',openLook);
 if(!openLook())refresh();
 // On a phone deep link, give the viewer priority, then warm the rail from
 // the selected hanger outward while the shopper is inspecting the garment.
 if(!details||!compact.matches)order.forEach(load);
 else if(!navigator.connection?.saveData){
   const idle=window.requestIdleCallback?.bind(window);
   const startAt=order.indexOf(current().id);
   let n=0;
   const warm=()=>{
     if(!details||n>=order.length)return;
     load(order[(startAt+n++)%order.length]);
     if(idle)idle(warm,{timeout:260});else setTimeout(warm,80);
   };
   setTimeout(warm,550);
 }
 start();
 return {filter,syncFav,inspect};
}
