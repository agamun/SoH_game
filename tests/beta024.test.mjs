import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {bossTurnStart} from '../src/beta-combat.js';
import {bindCardDrag} from '../src/card-drag.js';
import {responseUrl,communityMarkup} from '../src/community.js';
test('残心 caps new block gain, not existing block or other bosses',()=>{
 for(const [ki,expected] of [[0,0],[3,6],[8,16],[15,30],[20,30],[40,30]]){
  const e={def:{id:'E101'},ki,block:17};bossTurnStart({},e);assert.equal(e.block,17+expected);
 }
 const e={def:{id:'E102'},ki:40,block:5};bossTurnStart({},e);assert.equal(e.block,5);
});
test('pointer drag follows pointer, validates drop, cancels, and never drops on a click',()=>{
 const handlers={},rootHandlers={},cls=()=>({add(){},remove(){},toggle(){}}),origin={classList:cls(),getBoundingClientRect:()=>({width:150}),querySelector:()=>({cloneNode:()=>({})})},dest={classList:cls()};
 const body={append(){}};let ghost,removed=0,drops=[];
 globalThis.window={addEventListener:(k,f)=>handlers[k]=f};
 globalThis.document={body,createElement:()=>ghost={classList:cls(),style:{},setAttribute(){},append(){},remove(){removed++}}};
 const root={addEventListener:(k,f)=>rootHandlers[k]=f};
 const drag=bindCardDrag(root,{source:()=>({el:origin,id:10}),target:e=>e.clientX>50?{el:dest,value:2}:null,drop:(s,t)=>drops.push([s.id,t.value])});
 const event=(x,y=10)=>({button:0,pointerId:1,isPrimary:true,clientX:x,clientY:y,preventDefault(){}});
 rootHandlers.pointerdown(event(10));handlers.pointerup(event(10));assert.equal(drops.length,0);
 rootHandlers.pointerdown(event(10));handlers.pointermove(event(80));assert(drag.active());assert.equal(ghost.style.left,'80px');handlers.pointerup(event(80));assert.deepEqual(drops,[[10,2]]);assert.equal(removed,1);assert(!drag.active());
 rootHandlers.pointerdown(event(10));handlers.pointermove(event(40));handlers.pointerup(event(40));assert.equal(drops.length,1);
 rootHandlers.pointerdown(event(10));handlers.pointermove(event(80));handlers.pointercancel(event(80));assert(!drag.active());assert.equal(drops.length,1);
 delete globalThis.window;delete globalThis.document;
});
test('published combined Google Form is used by both community links',()=>{
 const cfg=JSON.parse(fs.readFileSync(new URL('../src/community-config.json',import.meta.url)));
 assert.equal(cfg.cards,cfg.feedback);assert.equal(responseUrl(cfg.cards),cfg.cards);
 const markup=communityMarkup(cfg);assert.match(markup,/新カードのアイデア/);assert.doesNotMatch(markup,/受付準備中/);
});
