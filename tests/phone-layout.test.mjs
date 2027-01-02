import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {pageBounds,paginate,resetPhonePage,phoneLandscape,phonePortrait,PHONE_QUERY,PORTRAIT_QUERY} from '../src/phone-layout.js';

test('phone pages cover every card exactly once at compact hand sizes, including generated cards',()=>{
 for(const total of [0,1,5,6,10,33,108,100])for(const size of [3,4,5,6]){
  const {count}=pageBounds(total,size),seen=[];
  for(let i=0;i<count;i++){const x=pageBounds(total,size,i);assert.equal(x.page,i);assert(x.end-x.start<=size);for(let n=x.start;n<x.end;n++)seen.push(n)}
  assert.deepEqual(seen,Array.from({length:total},(_,i)=>i));
  assert.equal(pageBounds(total,size,999).page,count-1);
  assert.equal(pageBounds(total,size,-9).page,0);
 }
 assert.deepEqual(pageBounds(0,0),{count:1,page:0,start:0,end:0});
});
test('pager hides only the current non-page cards, allows navigation, and clamps when filtered',()=>{
 const previous=globalThis.document;
 const doc={createElement:tag=>new El(tag)};
 class El{
  constructor(tag){this.tagName=tag;this.ownerDocument=doc;this.children=[];this.dataset={};this.listeners={};this.classes=new Set();this.classList={toggle:(k,v)=>v?this.classes.add(k):this.classes.delete(k),contains:k=>this.classes.has(k)}}
  append(...xs){for(const x of xs){x.remove();x.parentElement=this;this.children.push(x)}}
  after(x){let parent=this.parentElement;x.remove();x.parentElement=parent;parent.children.splice(parent.children.indexOf(this)+1,0,x)}
  remove(){if(this.parentElement){this.parentElement.children=this.parentElement.children.filter(x=>x!==this);this.parentElement=null}}
  addEventListener(k,fn){this.listeners[k]=fn}
  querySelector(q){const key=q.match(/data-phone-pager="([^"]+)"/)?.[1];return this.children.find(x=>x.dataset.phonePager===key)}
  click(){if(!this.disabled)this.listeners.click?.({stopPropagation(){}})}
 }
 globalThis.document=doc;
 try {
  let root=new El('div'),cards=new El('div');root.append(cards);const items=Array.from({length:10},()=>new El('button'));cards.append(...items);
  resetPhonePage('test');paginate(cards,items,'test',4);let nav=root.children[1];
  const shown=()=>items.map((x,i)=>x.classList.contains('phone-off')?null:i).filter(x=>x!==null);
  assert.deepEqual(shown(),[0,1,2,3]);assert.equal(nav.children[0].disabled,true);nav.children[2].click();assert.deepEqual(shown(),[4,5,6,7]);nav.children[2].click();assert.deepEqual(shown(),[8,9]);assert.equal(nav.children[2].disabled,true);nav.children[0].click();assert.deepEqual(shown(),[4,5,6,7]);
  items.slice(2).forEach(x=>x.remove());paginate(cards,cards.children,'test',4);nav=root.children[1];assert(nav.hidden);assert(!items[0].classList.contains('phone-off'));assert(!items[1].classList.contains('phone-off'));assert.equal(root.children.length,2);
 } finally {globalThis.document=previous}
});
test('mobile-only behavior is gated by landscape/portrait media queries',()=>{
 const previous=globalThis.window;
 try{globalThis.window={matchMedia:q=>({matches:q===PHONE_QUERY})};assert(phoneLandscape());assert(!phonePortrait());globalThis.window={matchMedia:q=>({matches:q===PORTRAIT_QUERY})};assert(!phoneLandscape());assert(phonePortrait());globalThis.window={};assert(!phoneLandscape());assert(!phonePortrait())}finally {globalThis.window=previous}
});
test('phone stylesheet loaded after shared styles, and gameplay models stay separate from UI',()=>{
 const read=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
 for(const f of ['index.html','codex.html'])assert.match(read(f),/v03\.css"><link rel="stylesheet" href="\/src\/phone\.css">/);
 const css=read('src/phone.css');assert.match(css,/100dvh/);assert.match(css,/safe-area-inset-top/);assert.match(css,/grid-area:4\/1\/5\/3/);assert.match(css,/phone-off\{display:none!important\}/);
 assert.match(read('src/game.js'),/if\(!phonePortrait\(\)\)b\.tick/);
 assert.match(read('src/run-ui.js'),/preparePhoneRun\(app/);
 assert.match(read('src/pack-opening.js'),/data-pack-result/);
 assert.doesNotMatch(read('src/run.js'),/phone-layout/);assert.doesNotMatch(read('src/battle.js'),/phone-layout/);
});
