import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {cardStyle,cardStyleControl,setCardStyle,initCardStyle,CARD_STYLE_KEY} from '../src/card-style.js';
import {cardView,handCardFace,detailMarkup} from '../src/presentation.js';
import {normalize} from '../src/rules.js';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const card=id=>normalize(JSON.parse(read('cards/'+id+'/card.json')),JSON.parse(read('cards/'+id+'/effects.json')));
test('default illustration, explicit prior pictogram preference persists; document switch is live',()=>{
 const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
 const previous=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{value:storage,configurable:true});
 try {
  let change,storageEvent;const select={value:''};
  const doc={documentElement:{dataset:{}},querySelectorAll:()=>[select],addEventListener:(name,cb)=>{if(name==='change')change=cb}};
  const win={addEventListener:(name,cb)=>{if(name==='storage')storageEvent=cb}};
  initCardStyle(doc,win);assert.equal(doc.documentElement.dataset.cardStyle,'art');assert.equal(select.value,'art');assert.match(cardStyleControl(),/value="art" selected/);
  change({target:{matches:()=>true,value:'pictogram'}});assert.equal(map.get(CARD_STYLE_KEY),'pictogram');assert.equal(select.value,'pictogram');assert.equal(doc.documentElement.dataset.cardStyle,'pictogram');
  initCardStyle(doc,win);assert.equal(select.value,'pictogram');assert.match(cardStyleControl(),/value="pictogram" selected/);
  setCardStyle('art',storage);storageEvent({key:CARD_STYLE_KEY});assert.equal(select.value,'art');
 } finally {if(previous)Object.defineProperty(globalThis,'localStorage',previous);else delete globalThis.localStorage}
});
test('all defined cards share antique surface and preserve classification, core, foil, asset fallback',()=>{
 const ids=fs.readdirSync(new URL('../cards/',import.meta.url)).filter(id=>/^C\d+$/.test(id));
 for(const id of ids){
  const c=card(id),v=cardView(c,{enchantment:'fatal'}),h=handCardFace(v);
  assert.match(h,/sot-antique-face/);assert(h.includes('data-card-kind="'+c.type+'"'),id);
  assert.match(h,/sot-enchanted/);assert.match(h,/sot-holo/);assert.match(h,/sot-desc/);assert(detailMarkup(v).includes('sot-antique-face'));
  if(c.tags.join(' ').includes('コア'))assert.match(h,/sot-core/);
 }
 assert.doesNotMatch(handCardFace({...cardView(card('C125')),artId:'C999999'}),/has-illustration/);
 const css=read('src/card-view.css');for(const kind of ['attack','defense','skill'])assert(css.includes('[data-card-kind="'+kind+'"]'));
 assert.match(css,/html:not\(\[data-card-style="pictogram"\]\) \.has-illustration::after/);
 assert.match(css,/\.sot-antique-face \.sot-desc\{[^}]*#f8edda[^}]*#282017/);
});
