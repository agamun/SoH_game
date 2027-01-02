import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {toggleFullscreen,screenButton,initScreenMode} from '../src/screen-mode.js';
test('fullscreen enters, locks landscape if available, and exits',async()=>{
 let locked=0;
 const doc={fullscreenElement:null,documentElement:{async requestFullscreen(){doc.fullscreenElement=this}},async exitFullscreen(){this.fullscreenElement=null}};
 const screen={orientation:{async lock(mode){assert.equal(mode,'landscape');locked++}}};
 assert.equal(await toggleFullscreen(doc,screen),true);
 assert.equal(doc.fullscreenElement,doc.documentElement);assert.equal(locked,1);
 assert.equal(await toggleFullscreen(doc,screen,{enterOnly:true}),true);assert.equal(locked,1);
 assert.equal(await toggleFullscreen(doc,screen),true);assert.equal(doc.fullscreenElement,null);
});
test('unsupported fullscreen is a nonfatal fallback; orientation rejection does not exit',async()=>{
 assert.equal(await toggleFullscreen({documentElement:{}},{}),false);
 const doc={fullscreenElement:null,documentElement:{async requestFullscreen(){doc.fullscreenElement=this}}};
 assert.equal(await toggleFullscreen(doc,{orientation:{async lock(){throw Error('unsupported')}}}),true);
 assert.ok(doc.fullscreenElement);
});
test('legacy prefixed fullscreen supports entry and exit',async()=>{
 const doc={webkitFullscreenElement:null,documentElement:{webkitRequestFullscreen(){doc.webkitFullscreenElement=this}},webkitExitFullscreen(){this.webkitFullscreenElement=null}};
 assert.equal(await toggleFullscreen(doc,{}),true);
 assert.equal(await toggleFullscreen(doc,{}),true);
 assert.equal(doc.webkitFullscreenElement,null);
});
test('screen controller updates mode and attempts mobile fullscreen once',async()=>{
 const handlers={};let requests=0,exits=0;
 const doc={fullscreenElement:null,documentElement:{dataset:{},async requestFullscreen(){requests++;doc.fullscreenElement=this;handlers.fullscreenchange()}},async exitFullscreen(){exits++;this.fullscreenElement=null;handlers.fullscreenchange()},addEventListener(k,fn){handlers[k]=fn}};
 const win={screen:{},matchMedia:()=>({matches:true})};
 initScreenMode(doc,win);
 assert.equal(doc.documentElement.dataset.fullscreen,'off');
 const click=s=>handlers.click({target:{closest:q=>q.includes(s)?{}:null}});
 click('data-action');await new Promise(r=>setImmediate(r));
 assert.equal(requests,1);assert.equal(doc.documentElement.dataset.fullscreen,'on');
 click('screen-toggle');await new Promise(r=>setImmediate(r));
 assert.equal(exits,1);assert.equal(doc.documentElement.dataset.fullscreen,'off');
 click('data-action');await new Promise(r=>setImmediate(r));assert.equal(requests,1);
 assert.match(screenButton(),/data-screen-toggle/);
});
test('public pages load responsive css before 0.3 design overrides and the deck pool is not a battle aside',()=>{
 const read=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
 for(const f of ['index.html','codex.html','community.html']){
  assert.match(read(f),/viewport-fit=cover/);assert.match(read(f),/responsive\.css"><link rel="stylesheet" href="\/src\/v03\.css">(?:<link rel="stylesheet" href="\/src\/phone\.css">)?<\/head>/);
 }
 const ui=read('src/run-ui.js'),css=read('src/responsive.css');
 assert.match(ui,/<section class="pool-side"/);assert.doesNotMatch(ui,/<aside class="pool-side"/);
 assert.match(ui,/deck-mode/);assert.match(ui,/deck-analysis-fold/);assert.match(ui,/deckScroll/);
 assert.match(css,/100dvh/);assert.match(css,/min-height:0;max-height:none;margin:0;padding:4px;overflow:auto/);
 assert.match(css,/touch-action:pan-y/);assert.match(css,/touch-action:pan-x/);
});
