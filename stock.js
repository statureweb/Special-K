// The catalogue's public availability is read from inventory.json.
// The base product size is retained solely to migrate baskets from older versions.
export const SIZES=Object.freeze(['XS','S','M','L','XL','XXL']);
const bow='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 9.5C6 4 2 4 2 8c0 3.7 4.5 4 8 2.5M14 9.5C18 4 22 4 22 8c0 3.7-4.5 4-8 2.5M10.5 12.5l-4 7 4-2 1.5 2.8M13.5 12.5l4 7-4-2-1.5 2.8"/><rect x="10" y="8.5" width="4" height="4.5" rx="1.5"/></svg>';
export async function loadInventory(products){
 let catalogue;
 try{
   const response=await fetch(new URL('./inventory.json',import.meta.url),{cache:'no-cache'});
   if(!response.ok)throw new Error('Stock indisponible');
   catalogue=await response.json();
   if(catalogue.version!==1||!catalogue.products||Array.isArray(catalogue.products))throw new Error('Catalogue invalide');
 }catch(error){console.warn('Stock à confirmer',error);}
 for(const p of products){
   const row=catalogue?.products?.[p.id];
   p.legacySize=p.size; p.originalDesc=p.desc;
   p.stockKnown=Boolean(row&&Array.isArray(row.availableSizes)&&row.availableSizes.every(s=>SIZES.includes(s)));
   p.availableSizes=p.stockKnown?SIZES.filter(s=>row.availableSizes.includes(s)):[];
   if(row){
      if(typeof row.name==='string'&&row.name.trim()&&row.name.length<=100)p.name=row.name;
      if(Number.isSafeInteger(row.price)&&row.price>0)p.price=row.price;
      if(typeof row.description==='string'&&row.description.length<=600)p.desc=row.description;
   }
 }
}
export function isAvailable(p,size){return Boolean(p?.stockKnown&&p.availableSizes.includes(size))}
export function stockLabel(p){return !p.stockKnown?'Stock à confirmer':p.availableSizes.length?'En stock':'Épuisé'}
export function stockBadge(p){
 return '<span class="stock-badge '+(!p.stockKnown?'stock-unknown':p.availableSizes.length?'stock-in':'stock-out')+'">'+bow+'<span>'+stockLabel(p)+'</span></span>';
}
export function sizeChoices(p,selected,{small=false}={}){
 return '<div class="size-choices'+(small?' size-choices-compact':'')+'" data-size-group="'+p.id+'" role="group" aria-label="Tailles '+(small?'disponibles':'du vêtement')+'">'+SIZES.map(size=>{
   const available=isAvailable(p,size);
   return '<button type="button" class="size-chip" data-select-size="'+size+'" data-size-product="'+p.id+'" aria-label="Taille '+size+' · '+(!p.stockKnown?'à confirmer':available?'disponible':'indisponible')+'" aria-pressed="'+(available&&size===selected)+'" '+(available?'':'disabled')+'>'+size+'</button>';
 }).join('')+'</div>';
}
