import {forms} from './rail-forms.js';
import {PHOTO_PRODUCTS} from './photo-studio.js';

const quiet=matchMedia('(prefers-reduced-motion: reduce)');
const pointer=matchMedia('(hover: hover) and (pointer: fine)');
const silhouette='M12 21.2C10.3 20.1 2 14.1 2 8.4 2 2.1 9.4.8 12 6 14.6.8 22 2.1 22 8.4 22 14.1 13.7 20.1 12 21.2Z';
export const heartDefs=`<svg class="heart-defs" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" width="0" height="0">
  <defs>
    <clipPath id="sk-bag"><path d="M5 8h14l1 13H4Z"/></clipPath>
    <clipPath id="sk-heart"><path d="${silhouette}"/></clipPath>
    <linearGradient id="sk-petal" x1=".2" y1="0" x2=".75" y2="1">
      <stop offset="0" stop-color="#ffabc6"/><stop offset=".42" stop-color="#ec477e"/><stop offset="1" stop-color="#a40f47"/>
    </linearGradient>
  </defs>
</svg>`;
// Short, curved rays match the four-point star on the detail lens.
const twinkle='M0 -7C.7 -1.9 1.6 -.8 5.8 0 1.6 .8 .7 1.9 0 7-.7 1.9-1.6 .8-5.8 0-1.6-.8-.7-1.9 0-7Z';
export const bag=`<svg class="liquid-bag" viewBox="0 0 24 24" aria-hidden="true">
 <g class="bag-shape">
 <g clip-path="url(#sk-bag)" stroke="none" fill="currentColor">
  <g class="bag-level">
   <path opacity=".45" d="M-24 1Q-18 5-12 1T0 1 12 1 24 1 36 1 48 1V28H-24Z"/>
   <path d="M-24 2Q-18 -2-12 2T0 2 12 2 24 2 36 2 48 2V28H-24Z"/>
  </g>
 </g>
 <path d="M5 8h14l1 13H4L5 8Z M9 9V6a3 3 0 016 0v3"/>
 </g>
 <g class="bag-sparks" fill="currentColor" stroke="none">
  <g transform="translate(-4 2)"><path class="spark-one" d="${twinkle}"/></g>
  <g transform="translate(26 4) scale(.73)"><path class="spark-two" d="${twinkle}"/></g>
  <g transform="translate(-1 20) scale(.48)"><path class="spark-three" d="${twinkle}"/></g>
 </g>
</svg>`;
export function fillBag(trigger){
 if(quiet.matches)return;
 const targets=[trigger,document.querySelector('.nav [data-action="cart"]')].filter(Boolean);
 for(const button of targets)button.classList.remove('bag-pop');
 // Restart the full sequence even on consecutive taps.
 void trigger.offsetWidth;
 for(const button of targets){
   button.classList.add('bag-pop');
   const level=button.querySelector('.bag-level');
   level.onanimationend=e=>{
     if(e.target===level)button.classList.remove('bag-pop');
   };
 }
}
export const heart=`<svg class="liquid" viewBox="0 0 24 24" aria-hidden="true">
 <g clip-path="url(#sk-heart)" stroke="none">
  <g class="tide">
   <path class="ripple backwave" d="M-24 3Q-18 7-12 3T0 3 12 3 24 3 36 3 48 3V34H-24Z" fill="#ff95b3"/>
   <path class="ripple" d="M-24 4Q-18 0-12 4T0 4 12 4 24 4 36 4 48 4V34H-24Z" fill="url(#sk-petal)"/>
  </g>
  <path class="glint" d="M5.4 8.6Q5.9 5.9 8.2 6" stroke="#ffebf5" fill="none" stroke-width="1.65"/>
 </g>
 <path class="rim" d="${silhouette}" fill="none"/>
 <g class="droplets" stroke="none" fill="#dc467b"><circle cx="1" cy="2" r="1.8"/><circle cx="18" cy="0" r="1.55"/><circle cx="25" cy="9" r="1.3"/><circle cx="0" cy="15" r="1.15"/></g>
</svg>`;

export function splash(button){
 if(!button||quiet.matches)return;
 button.classList.remove('splashed');
 void button.offsetWidth;
 button.classList.add('splashed');
 button.querySelector('.droplets')?.addEventListener('animationend',()=>button.classList.remove('splashed'),{once:true});
}

// Clip the same original images as the rail, without the hangers or a separate studio backdrop.
const sizes=[null,[750,999],[1024,1536],[1122,1402],[627,627],[512,768],[512,768],[1122,1402],[1122,1402],[512,768],[512,768],[512,768],[512,768],[512,768],[512,768],[512,768],[512,768],[512,768],[512,768],[512,768],[512,768],[512,768],[512,768]];
export function garment(p,placement='grid'){
 const [width,height]=sizes[p.id];
 const art=PHOTO_PRODUCTS[p.id];
 const src=art?art.root+(art.cover||art.angles[0][1]):p.image;
 const {box:[x,y,w,h],d}=forms[p.id];
 const alt=(p.name+' · '+p.color).replaceAll('&','&amp;').replaceAll('"','&quot;');
 const key=placement+'-piece-'+p.id;
 return `<svg class="garment" viewBox="${x-2} ${y-2} ${w+4} ${h+4}" role="img" aria-label="${alt}">
   <defs><clipPath id="${key}"><path d="${d}" clip-rule="evenodd" stroke="none"/></clipPath></defs>
   <image width="${width}" height="${height}" href="${src}" clip-path="url(#${key})" preserveAspectRatio="none"/>
 </svg>`;
}

export function installMotion(){
 const grid=document.getElementById('product-grid');
 if(!grid)return;
 const reveal=new IntersectionObserver(entries=>{
   for(const e of entries)if(e.isIntersecting){
     reveal.unobserve(e.target);
     if(quiet.matches)continue;
     e.target.animate([
      {opacity:.25,transform:'perspective(1000px) translateY(20px) rotateX(-5deg)'},
      {opacity:1,transform:'perspective(1000px) translateY(0) rotateX(0deg)'}
     ],{duration:540,delay:(e.target.offsetLeft%4)*24,easing:'cubic-bezier(.18,.8,.2,1)'});
   }
 },{threshold:.04});
 const watch=()=>grid.querySelectorAll('.product-card').forEach(el=>reveal.observe(el));
 watch();
 new MutationObserver(changes=>{
   changes.forEach(c=>c.removedNodes.forEach(n=>{if(n.nodeType===1)reveal.unobserve(n)}));
   watch();
 }).observe(grid,{childList:true});
 let current=null,tick=0;
 function reset(){
   cancelAnimationFrame(tick);
   current?.style.removeProperty('--pitch');current?.style.removeProperty('--yaw');
   current?.style.removeProperty('--shine');current=null;
 }
 document.addEventListener('pointermove',e=>{
   if(!pointer.matches||quiet.matches||e.pointerType==='touch')return;
   const card=e.target.closest('.product-photo,.looks-item');
   if(!card){if(current)reset();return}
   if(card!==current){reset();current=card}
   cancelAnimationFrame(tick);
   tick=requestAnimationFrame(()=>{
     const b=card.getBoundingClientRect();
     const u=(e.clientX-b.left)/b.width-.5,v=(e.clientY-b.top)/b.height-.5;
     card.style.setProperty('--pitch',(-v*11)+'deg');
     card.style.setProperty('--yaw',(u*15)+'deg');
     card.style.setProperty('--shine',((.5+u)*100)+'%');
   });
 },{passive:true});
 document.documentElement.addEventListener('pointerleave',reset);
 quiet.addEventListener('change',reset);
}
