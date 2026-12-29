import {railMarkup,initRail} from './rail.js';
import {garment,installMotion,heart,heartDefs,splash,bag,fillBag} from './rose.js';
import {PHOTO_PRODUCTS} from './photo-studio.js';
import {loadInventory,isAvailable,stockLabel,stockBadge,sizeChoices,SIZES} from './stock.js';
const P=window.PRODUCTS,theme=document.body.dataset.theme, boutique=theme==='boutique', $=s=>document.querySelector(s);
await loadInventory(P);
const chosenSizes=new Map(P.map(p=>[p.id,p.availableSizes[0]||'']));
const chosen=p=>chosenSizes.get(p.id)||'';
const variantKey=(id,size)=>Number(id)+':'+size;
const parseVariant=key=>{const [id,size]=String(key).split(':');const p=item(id);return {p,size:size||p?.legacySize||''}};
const cash=n=>new Intl.NumberFormat('fr-FR').format(n).replace(/\u202f/g,' ')+' FCFA';
const icons={bag:'<path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 9V6a3 3 0 016 0v3"/>',search:'<circle cx="10.8" cy="10.8" r="6.5"/><path d="m16 16 4 4"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',cube:'<path d="m12 3 9 5-9 5-9-5 9-5ZM3 8v9l9 5 9-5V8M12 13v9"/>',truck:'<path d="M3 5h12v12H3zM15 10h4l3 4v3h-7M6 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm13 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"/>',shield:'<path d="m12 3 8 3v6c0 4-3.5 7.3-8 9-4.5-1.7-8-5-8-9V6l8-3Z"/><path d="m8.5 12 2.5 2.5 5-5"/>',rotate:'<path d="M20 7v5h-5M4 17v-5h5M20 12a8 8 0 0 0-13.7-5.7M4 12a8 8 0 0 0 13.7 5.7"/>',check:'<path d="m5 12 5 5L19 7"/>',arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'};
// Bootstrap Icons v1.11.3, see vendor/bootstrap-icons-LICENSE.txt
const whatsapp='<svg class="whatsapp-icon" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" stroke="none" d="M13.601 2.326A7.85 7.85 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.9 7.9 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.9 7.9 0 0 0 13.6 2.326zM7.994 14.521a6.6 6.6 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.56 6.56 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592m3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.73.73 0 0 0-.529.247c-.182.198-.691.677-.691 1.654s.71 1.916.81 2.049c.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232"/></svg>';
const ic=n=>n==='bag'?bag:n==='heart'?heart:'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[n]+'</svg>';
let rail;
let cart={},fav=[],selected='All',sort='featured',limit=boutique?12:8,searchText='',toastTimer,oldFocus=null;
const cartKey='special-k-cart',favoriteKey='special-k-favorites';
const featured=[4,13,12,...(boutique?[7,8,3,14,2]:[14,7,8,3,2]),15,17,18,19,20,21,22,16,10,9,11,6,5,1];
const item=i=>P.find(x=>x.id===Number(i));
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function readSaved(key,initial){
 try{return JSON.parse(localStorage.getItem(key))??initial}catch{return initial}
}
function savedFavorites(){
 const values=readSaved(favoriteKey,[]);
 return Array.isArray(values)?[...new Set(values.filter(id=>Number.isInteger(id)&&item(id)))]:[];
}
function savedCart(){
 const values=readSaved(cartKey,{});
 const result={};
 if(!values||typeof values!=='object'||Array.isArray(values))return result;
 for(const [key,n] of Object.entries(values)){const {p,size}=parseVariant(key);if(p&&SIZES.includes(size)&&Number.isInteger(n)&&n>0){const k=variantKey(p.id,size);result[k]=(result[k]||0)+n}}
 return result;
}
function persist(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
cart=savedCart();fav=savedFavorites();
window.addEventListener('storage',e=>{
 const inDrawer=$('#drawer.open #drawer-title')?.textContent;
 if(e.key===favoriteKey||e.key===null){
   fav=savedFavorites();syncHearts();
   if(inDrawer==='Mes favoris')renderFavorites();
 }
 if(e.key===cartKey||e.key===null){
   cart=savedCart();updateCount();
   if(inDrawer==='Mon panier')renderCart();
 }
});
function nav(){
 return ['All','Robes','Hauts','Bas','Bodys'].map(category=>'<a href="#rail" data-rail-cat="'+category+'" class="'+(category==='All'?'chosen':'')+'">'+(category==='All'?'Tout voir':category)+'</a>').join('');
}
function productLabel(id){
 const p=item(id);
 const label=p.name.replace(/^The /,'');
 return P.some(other=>other.id!==p.id&&other.name===p.name)?label+' · '+p.color:label;
}
function previewImage(p){return '<span class="drawer-image" aria-hidden="true">'+garment(p,'panel')+'</span>'}
function initial(){
 const mark='SPECIAL <em>K</em>';
 $('#app').innerHTML=`${heartDefs}
 <header class="nav"><button class="iconbtn mobile-menu" aria-label="Ouvrir le menu" data-action="menu">${ic('menu')}</button><a class="wordmark" href="#" aria-label="Accueil Special K" data-rail-cat="All">${mark}</a><nav class="navlinks" aria-label="Navigation principale">${nav()}</nav><div class="nav-actions"><button class="iconbtn" data-action="search" aria-label="Rechercher dans la collection">${ic('search')}</button><button class="iconbtn fav-nav" data-action="favorites" aria-label="Voir mes favoris">${ic('heart')}</button><button class="iconbtn" data-action="cart" aria-label="Ouvrir le panier">${ic('bag')}<span class="count" id="bag-count">0</span></button><button class="btn small whatsapp" data-action="contact">${whatsapp} Contact</button></div></header>
 <main>
 ${railMarkup(ic)}
 <section id="collection" class="section"><div class="section-title"><div><p class="inline-kicker">La collection</p><h2>${boutique?'Pièces <em>phares</em>':'Vos <em>coups de cœur.</em>'}</h2></div><button class="linkbtn" data-action="all">Voir les ${P.length} pièces</button></div><div class="category-row" id="categories"></div><div class="collection-bar"><span class="collection-meta" id="collection-meta"></span><select class="sort" id="sort" aria-label="Trier la collection"><option value="featured">Sélection</option><option value="price-asc">Prix croissant</option><option value="price-desc">Prix décroissant</option><option value="name">Nom de A à Z</option></select></div><div class="product-grid" id="product-grid"></div><div class="all-row" id="all-row"></div></section>
 <section class="looks" id="edit"><div class="edit-copy"><p class="inline-kicker">La sélection Special K</p><h2>L’art de <em>s’habiller.</em></h2><p>Trois tenues pour une soirée à Dakar.</p><button class="btn" data-action="campaign">Voir la sélection</button></div><div class="looks-right" id="look-pieces"></div></section>
 <section class="values"><div class="value">${ic('truck')}<span>Boutique à Dakar</span></div><div class="value">${whatsapp}<span>Commande WhatsApp</span></div><div class="value">${ic('shield')}<span>Vérifiez votre taille</span></div></section>
 </main>
 <footer class="footer">
  <div class="foot-brand"><a class="wordmark" href="#" aria-label="Accueil Special K">${mark}</a><span>Dakar, Sénégal</span></div>
  <div class="foot-group"><h3><span>Explorer</span><button aria-controls="explore-links" aria-expanded="false">Explorer ${ic('plus')}</button></h3>
   <div class="footlinks" id="explore-links"><a href="#collection" data-cat="All">Nouveautés</a><a href="#collection" data-cat="Robes">Robes</a><a href="#collection" data-cat="Hauts">Hauts</a><a href="#edit">La sélection Special K</a></div>
  </div>
  <div class="foot-group"><h3><span>Special K</span><button aria-controls="shop-links" aria-expanded="false">Special K ${ic('plus')}</button></h3>
   <div class="footlinks" id="shop-links"><button data-action="contact">Contact et commandes</button><a href="index.html">Version éditoriale</a><a href="boutique.html">Version boutique</a></div>
  </div>
  <div class="credit"><span>Aperçu · Prix, disponibilité et livraison à confirmer.</span><span>Création <strong>STATURE</strong></span></div>
 </footer>
 <div class="overlay" id="overlay"></div>
 <aside class="mobile-navigation" id="mobile-navigation" inert><div class="close"><a class="wordmark" href="#" data-rail-cat="All">${mark}</a><button class="iconbtn" data-action="close" aria-label="Fermer le menu">${ic('close')}</button></div>${nav()}<a href="#collection" data-action="favorites">Mes favoris</a></aside>
 <aside class="drawer" id="drawer" inert aria-label="Panneau de la boutique"><div class="drawer-head"><h2 id="drawer-title"></h2><button class="iconbtn" data-action="close" aria-label="Fermer le panneau">${ic('close')}</button></div><div class="drawer-body" id="drawer-body"></div><div class="drawer-footer" id="drawer-footer"></div></aside>
 <section class="dialog" id="dialog" inert role="dialog" aria-modal="true" aria-label="Fiche produit"><button class="iconbtn dialog-close" data-action="close" aria-label="Fermer la fiche">${ic('close')}</button><div id="dialog-content"></div></section>
 <div class="toast" id="toast" role="status"></div>`;
 for(const toggle of document.querySelectorAll('.foot-group h3 button')){
  toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'));
 }
 renderCollection();renderLooks();updateCount();syncHearts();installMotion();
 rail=initRail({item,cash,isFavorite:id=>fav.includes(id),escapeHTML,syncBagButton,chosen});
 document.addEventListener('click',handleClick);
 $('#sort').addEventListener('change',e=>{sort=e.target.value;renderCollection()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#overlay').classList.contains('open'))closePanels();if(e.key==='Tab'&&$('#overlay').classList.contains('open')){let root=document.querySelector('.drawer.open,.dialog.open,.mobile-navigation.open');let controls=root?[...root.querySelectorAll('button:not([disabled]),a[href],input,select,textarea')].filter(x=>x.offsetWidth||x.offsetHeight):[];if(controls.length){if(e.shiftKey&&document.activeElement===controls[0]){e.preventDefault();controls.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===controls.at(-1)){e.preventDefault();controls[0].focus()}}}});
}
function productCard(p){
 const saved=fav.includes(p.id);
 const label=escapeHTML(productLabel(p.id));
 return `<article class="product-card">
  <div class="product-stage">
   <button class="product-photo" data-detail="${p.id}" aria-label="Voir ${label}">${garment(p)}</button>
   <button class="fav" data-fav="${p.id}" aria-label="${saved?'Retirer des favoris':'Ajouter aux favoris'}" aria-pressed="${saved}">${ic('heart')}</button>
   <button data-model="${p.id}" class="model-quick" aria-label="Voir ${label} à 360°">${ic('rotate')} 360°</button>
  </div>
  <div class="product-info">
    <button class="product-name" data-detail="${p.id}">${escapeHTML(p.name)}</button>
    <div class="product-sub"><span class="swatch" style="--color:${p.swatch}"></span>${escapeHTML(p.color)}</div>
    ${stockBadge(p)}
    ${sizeChoices(p,chosen(p),{small:true})}
    <div class="product-line"><strong class="price">${cash(p.price)}</strong><button class="add" data-add="${p.id}" aria-label="Ajouter ${label} au panier">${ic('bag')}<span>Ajouter au panier</span></button></div>
  </div>
 </article>`;
}
function renderCollection(){
 const cats=['All','Robes','Hauts','Bas','Bodys'];
 if(selected==='Edit')cats.push('Edit');
 $('#categories').innerHTML=cats.map(c=>'<button class="category-chip '+(selected===c?'active':'')+'" aria-pressed="'+(selected===c)+'" data-filter="'+c+'">'+(c==='All'?'Tout<span> voir</span>':c==='Edit'?'Sélection':c)+'</button>').join('');
 let products=selected==='Edit'?editIds.map(item):featured.map(item).filter(p=>selected==='All'||p.cat===selected);
 if(sort==='price-asc')products.sort((a,b)=>a.price-b.price);
 if(sort==='price-desc')products.sort((a,b)=>b.price-a.price);
 if(sort==='name')products.sort((a,b)=>a.name.localeCompare(b.name,'fr'));
 $('#collection-meta').textContent=products.length+(products.length===1?' pièce':' pièces');
 $('#product-grid').innerHTML=products.slice(0,limit).map(productCard).join('')||'<div class="empty">Aucune pièce à afficher.</div>';
 syncBagButtons($('#product-grid'));
 $('#all-row').innerHTML=products.length>limit?'<button class="btn outline" data-action="more">Voir les '+products.length+' pièces</button>':'';
}
const editIds=boutique?[4,6,13]:[4,12,13];
function renderLooks(){
 $('#look-pieces').innerHTML=editIds.map(id=>{
   let p=item(id);
   return '<button class="looks-item" data-detail="'+id+'"><img src="'+(p.dakar?.[0]||p.image)+'" alt="'+escapeHTML(p.name)+' · Tenue à Dakar" loading="lazy"><span class="looks-label">'+escapeHTML(p.name.replace('The ',''))+' '+ic('plus')+'</span></button>';
 }).join('');
}
function syncBagButton(button){
 const id=Number(button.dataset.add),p=item(id);
 if(!p)return;
 const size=chosen(p),available=isAvailable(p,size),qty=cart[variantKey(id,size)]||0;
 button.disabled=!available;
 if(!available){const unavailable=stockLabel(p);button.querySelector('span').textContent=unavailable;button.setAttribute('aria-label',unavailable);button.title=unavailable;setBagState(button,0);return;}
 const name=productLabel(id);
 const small=button.matches('.small,.product-line .add');
 const text=qty?(small?'Au panier':qty+' au panier'):(small?'Ajouter':'Ajouter au panier');
 const description=(qty?qty+' au panier. Ajouter un exemplaire de '+name:'Ajouter '+name+' au panier')+' · Taille '+size;
 button.querySelector('span').textContent=text;
 button.setAttribute('aria-label',description);
 button.title=description;
 setBagState(button,qty);
}
function setBagState(button,qty){
 button.classList.toggle('in-bag',qty>0);
 if(!qty)button.classList.remove('bag-pop');
 button.dataset.quantity=String(qty);
}
function syncBagButtons(root){
 root.querySelectorAll('button[data-add]').forEach(syncBagButton);
}
function updateCount(){
 const count=Object.values(cart).reduce((a,b)=>a+Number(b||0),0);
 $('#bag-count').textContent=count;
 const header=$('.nav [data-action="cart"]');
 setBagState(header,count);
 header.setAttribute('aria-label',count?'Ouvrir le panier ('+count+')':'Ouvrir le panier');
 syncBagButtons(document);
}
function toast(message,origin){
 const note=$('#toast');
 clearTimeout(toastTimer);
 note.textContent=message;
 const label=origin?.querySelector('.bag-label');
 note.classList.toggle('inline-bag',Boolean(label));

 note.classList.toggle('above-bag',Boolean(!label&&origin&&origin.getBoundingClientRect().bottom>innerHeight-115));
 note.classList.add('show');
 toastTimer=setTimeout(()=>note.classList.remove('show'),2300);
}
function add(id,origin){const p=item(id);if(!p)return false;const size=chosen(p);if(!isAvailable(p,size)){toast('Cette taille est indisponible');return false}const key=variantKey(p.id,size);cart[key]=(cart[key]||0)+1;persist(cartKey,cart);updateCount();toast(p.name+' · Taille '+size+' · Ajout au panier',origin);if($('#drawer').classList.contains('open')&&$('#drawer-title').textContent==='Mon panier')renderCart();return true}
function syncHearts(){
 const nav=$('.fav-nav');
 nav.dataset.full=String(fav.length>0);
 nav.setAttribute('aria-label',fav.length?'Voir mes favoris ('+fav.length+')':'Voir mes favoris');
 document.querySelectorAll('button[data-fav]:not(.remove)').forEach(b=>{
   const saved=fav.includes(Number(b.dataset.fav));
   b.setAttribute('aria-pressed',String(saved));
   const action=saved?'Retirer des favoris':'Ajouter aux favoris';
   b.setAttribute('aria-label',action);
   const label=b.querySelector('span');
   if(label)label.textContent=action;
 });
}
function toggleFav(id,trigger){
 id=Number(id);
 const save=!fav.includes(id);
 fav=save?[...fav,id]:fav.filter(x=>x!==id);
 persist(favoriteKey,fav);syncHearts();
 if(save){splash(trigger);splash($('.fav-nav'))}
 else{trigger.classList.remove('splashed');$('.fav-nav').classList.remove('splashed')}
 if($('#drawer-title').textContent==='Mes favoris'&&$('#drawer').classList.contains('open'))renderFavorites();
 toast(save?'Ajouté aux favoris':'Retiré des favoris');
}
function openPanel(el){if(!$('#overlay').classList.contains('open'))oldFocus=document.activeElement;closePanels(false);$('#overlay').classList.add('open');el.classList.add('open');el.inert=false;document.body.style.overflow='hidden';setTimeout(()=>el.querySelector('input,button,a')?.focus(),30)}
function closePanels(restore=true){for(let el of [$('#drawer'),$('#dialog'),$('#mobile-navigation')]){el.classList.remove('open');el.inert=true}$('#overlay').classList.remove('open');document.body.style.overflow='';if(restore&&oldFocus&&document.contains(oldFocus))oldFocus.focus()}
function productImages(p){
 const g=PHOTO_PRODUCTS[p.id];
 const photos=p.dakar || (g?g.sources.map(([,src])=>g.root+src):[p.image]);
 const label=escapeHTML(productLabel(p.id));
 return `<div class="detail-gallery">
   <div class="detail-img"><img id="active-shot" src="${photos[0]}" alt="${label} · Photo du modèle"></div>
   ${photos.length>1?`<div class="detail-views" role="group" aria-label="Photos du modèle">
    ${photos.map((src,i)=>`<button type="button" data-shot aria-label="Photo ${i+1}" aria-pressed="${i===0}"><img src="${src}" alt="${label} · Photo ${i+1}" loading="lazy"></button>`).join('')}
   </div>`:''}
  </div>`;
}
function switchShot(button){
 const image=button.querySelector('img'), active=$('#active-shot');
 active.src=image.src;
 active.alt=image.alt;
 for(const b of button.parentElement.children)b.setAttribute('aria-pressed',String(b===button));
}
function openDetail(id){
 const p=item(id),saved=fav.includes(p.id);
 $('#dialog-content').innerHTML=`<div class="detail-layout">
 ${productImages(p)}
 <div class="detail-info"><p class="inline-kicker">Special K · ${p.cat}</p>
 <h2>${escapeHTML(p.name)}</h2>
 <div class="price">${cash(p.price)}</div><p>${escapeHTML(p.desc)}</p>
 <div class="product-sub"><span class="swatch" style="--color:${p.swatch}"></span>${escapeHTML(p.color)} ${stockBadge(p)}</div>
 <div class="detail-sizes"><span class="size-label">Taille</span>${sizeChoices(p,chosen(p))}</div>
 <button class="btn" data-add="${p.id}">${ic('bag')}<span>Ajouter au panier</span></button>
 <button class="btn outline" data-model="${p.id}">${ic('rotate')} Voir à 360°</button>
 <button class="btn soft" data-fav="${p.id}" aria-pressed="${saved}">${ic('heart')} <span>${saved?'Retirer des favoris':'Ajouter aux favoris'}</span></button>
 <p class="detail-note">${p.dakar?'Visuels de présentation de la collection Dakar.':'Photos du fournisseur.'} Vérifiez le prix, la disponibilité et la taille avant de commander.</p>
 </div></div>`;
 syncBagButtons($('#dialog'));
 $('#dialog').scrollTop=0;openPanel($('#dialog'))
}
function openDrawer(title){$('#drawer-title').textContent=title;$('#drawer-footer').innerHTML='';openPanel($('#drawer'))}
function cartRows(){return Object.entries(cart).map(([key,n])=>({...parseVariant(key),key,n})).filter(r=>r.p&&r.n>0)}
function renderCart(){
 const rows=cartRows(),total=rows.reduce((s,{p,n})=>s+p.price*n,0);
 const blocked=rows.some(({p,size})=>!isAvailable(p,size));
 $('#drawer-body').innerHTML=rows.length?rows.map(({p,size,key,n})=>{const unavailable=!isAvailable(p,size);return '<div class="cart-line"><button class="saved-image" data-model="'+p.id+'" aria-label="Voir '+escapeHTML(p.name)+' à 360°">'+previewImage(p)+'</button><div><h3>'+escapeHTML(p.name)+'</h3><p>'+escapeHTML(p.color)+' · '+size+'</p>'+(unavailable?'<p class="cart-stock-warning">Taille indisponible · Retirez cet article</p>':'')+'<div class="qty"><button data-qty="'+key+',-1" aria-label="Réduire la quantité">−</button><span>'+n+'</span><button data-qty="'+key+',1" aria-label="Augmenter la quantité" '+(unavailable?'disabled':'')+'>+</button></div><button class="remove" data-remove="'+key+'">Retirer</button></div><strong class="price" style="font-size:14px">'+cash(p.price*n)+'</strong></div>'}).join(''):'<div class="empty">Votre panier est vide.<p>Découvrez la collection et enregistrez vos coups de cœur.</p><button class="btn" data-action="continue">Voir la collection</button></div>';
 $('#drawer-footer').innerHTML=rows.length?'<div class="cart-total"><span>Sous-total estimé</span><span>'+cash(total)+'</span></div><p>Hors livraison. Prix indicatif.</p>'+(blocked?'<p class="cart-stock-warning">Retirez les tailles indisponibles pour commander.</p>':'')+'<button class="btn" data-action="share" '+(blocked?'disabled':'')+'>'+whatsapp+' Partager sur WhatsApp</button><button class="btn outline" data-action="copy" '+(blocked?'disabled':'')+'>'+ic('copy')+' Copier la commande</button><p>Le numéro de la boutique reste à renseigner. Choisissez le destinataire du message dans WhatsApp.</p>':'';
}
function renderFavorites(){$('#drawer-body').innerHTML=fav.length?'<div class="search-results">'+fav.map(id=>{let p=item(id);return '<div class="cart-line"><button class="saved-image" data-model="'+p.id+'" aria-label="Voir '+escapeHTML(p.name)+' à 360°">'+previewImage(p)+'</button><div><h3>'+escapeHTML(p.name)+'</h3><p>'+cash(p.price)+' · '+escapeHTML(p.color)+'</p>'+stockBadge(p)+'<button class="remove" data-fav="'+id+'">Retirer</button></div><button class="btn small" data-add="'+id+'">'+ic('bag')+'<span>Ajouter</span></button></div>'}).join('')+'</div>':'<div class="empty">Aucun favori pour le moment.<p>Touchez le cœur sur une pièce pour la retrouver ici.</p></div>';syncBagButtons($('#drawer-body'))}
const normalizeSearch=s=>s.toLocaleLowerCase('fr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[-’]/g,' ');
function renderSearch(){let hits=featured.map(item).filter(p=>normalizeSearch([p.name,p.color,p.cat,p.desc].join(' ')).includes(normalizeSearch(searchText.trim())));$('#search-results').innerHTML=hits.length?hits.map(p=>'<button class="search-item" data-detail="'+p.id+'">'+previewImage(p)+'<div><strong>'+escapeHTML(p.name)+'</strong><span>'+escapeHTML(p.color)+' · '+cash(p.price)+'</span>'+stockBadge(p)+'</div></button>').join(''):'<div class="empty">Aucune pièce ne correspond à votre recherche.</div>'}
function orderText(){const rows=cartRows();if(rows.some(({p,size})=>!isAvailable(p,size)))return null;const total=rows.reduce((s,{p,n})=>s+p.price*n,0);return 'Bonjour Special K ! Je souhaite commander les articles suivants\n'+rows.map(({p,size,n})=>n+' × '+p.name+' ('+p.color+', '+size+') — '+cash(p.price*n)).join('\n')+'\nSous-total estimé : '+cash(total)+'\nPouvez-vous me confirmer la disponibilité, le prix total et les modalités de livraison ?'}
async function copyOrder(){const text=orderText();if(!text)return;try{await navigator.clipboard.writeText(text);toast('Commande copiée')}catch(e){const ta=document.createElement('textarea');ta.value=text;document.body.append(ta);ta.select();document.execCommand('copy');ta.remove();toast('Commande copiée')}}
function handleClick(e){
 const t=e.target.closest('button,a');if(e.target===$('#overlay')){closePanels();return}if(!t)return;
 if(t.dataset.railCat){
  e.preventDefault();closePanels(false);
  selected=t.dataset.railCat;limit=boutique?12:8;
  rail.filter(selected);renderCollection();
  if(location.hash)history.replaceState(null,'',location.pathname+location.search);
  window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  return
 }
 if(t.dataset.filter){selected=t.dataset.filter;limit=22;rail.filter(selected==='Edit'?'All':selected);renderCollection();return}
 if(t.dataset.cat){selected=t.dataset.cat;limit=22;rail.filter(selected);renderCollection();closePanels(false);return}
 if(t.dataset.detail){openDetail(Number(t.dataset.detail));return}
 if(t.dataset.selectSize){const p=item(t.dataset.sizeProduct),size=t.dataset.selectSize;if(isAvailable(p,size)){chosenSizes.set(p.id,size);document.querySelectorAll('[data-size-group="'+p.id+'"] button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.selectSize===size)));syncBagButtons(document)}return}
 if(t.dataset.add){if(add(t.dataset.add,t))fillBag(t);return}
 if(t.dataset.fav){toggleFav(t.dataset.fav,t);return}
 if(t.hasAttribute('data-shot')){switchShot(t);return}
 if(t.dataset.model){
   const id=Number(t.dataset.model);
   closePanels(false);
   if(selected!=='All'&&selected!=='Edit'&&selected!==item(id).cat){
     selected='All';rail.filter('All');renderCollection();
   }
   rail.inspect(id);
   return
 }
 if(t.dataset.qty){const [key,delta]=t.dataset.qty.split(',');const n=Number(delta),{p,size}=parseVariant(key);if(!p||(n>0&&!isAvailable(p,size)))return;cart[key]=Math.max(0,(cart[key]||0)+n);if(!cart[key])delete cart[key];persist(cartKey,cart);updateCount();renderCart();return}
 if(t.dataset.remove){delete cart[t.dataset.remove];persist(cartKey,cart);updateCount();renderCart();return}
 switch(t.dataset.action){
 case'menu':openPanel($('#mobile-navigation'));break;
 case'close':closePanels();break;
 case'cart':openDrawer('Mon panier');renderCart();break;
 case'favorites':e.preventDefault();openDrawer('Mes favoris');renderFavorites();break;
 case'search':openDrawer('Trouver une pièce');$('#drawer-body').innerHTML='<div class="searchbox">'+ic('search')+'<input id="search-input" placeholder="Robe, rose, corset…" aria-label="Rechercher une pièce" autocomplete="off"></div><div id="search-results" class="search-results"></div>';searchText='';renderSearch();$('#search-input').addEventListener('input',e=>{searchText=e.target.value;renderSearch()});setTimeout(()=>$('#search-input')?.focus(),50);break;
 case'all':selected='All';rail.filter('All');limit=22;renderCollection();$('#collection').scrollIntoView({behavior:'auto'});break;
 case'more':limit=22;renderCollection();break;
 case'campaign':selected='Edit';limit=22;rail.filter('All');renderCollection();$('#collection').scrollIntoView({behavior:'auto'});break;
 case'continue':closePanels(false);$('#collection').scrollIntoView({behavior:'auto'});break;
 case'share':{const text=orderText();if(text)window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank','noopener,noreferrer');break;}
 case'copy':copyOrder();break;
 case'contact':openDrawer('Contacter Special K');$('#drawer-body').innerHTML='<p>Parcourez la collection, ajoutez vos coups de cœur au panier et préparez votre commande.</p><p>Le numéro WhatsApp de la boutique et les modalités de livraison et de paiement restent à préciser.</p><button class="btn" data-action="cart">Ouvrir mon panier</button>';break;
 }
}
initial();
