import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {terms,chapters,termById,linkTerms,searchTerms} from '../src/guide-data.js';
import {guideChapterMarkup,termMarkup,initGuide} from '../src/guide-ui.js';
import {enemyActor,legacyEnemies} from '../src/enemy-runtime.js';
import {bossTurnStart,hardStart} from '../src/beta-combat.js';
import {Battle} from '../src/battle.js';
import {normalize} from '../src/rules.js';
const def=JSON.parse(fs.readFileSync(new URL('../enemies/E101/enemy.json',import.meta.url)));
test('E101 carries at most 30 block with reduced gains from every assignment, other enemies unchanged',()=>{
 const e=enemyActor(def);assert.equal(e.blockLimit,30);
 e.block+=40;assert.equal(e.block,30);e.block-=17;assert.equal(e.block,13);e.block+=8;assert.equal(e.block,19);
 e.ki=40;bossTurnStart({},e);assert.equal(e.block,30);
 e.block=0;hardStart({self:{},hardships:{enemy:[4]},turn:1},e,true);assert.equal(e.block,30);
 const other=enemyActor(legacyEnemies[0]);other.block=90;assert.equal(other.block,90);
});
test('E101 defense caps actual block gain and reports the cap in passive text',()=>{
 const c=normalize({id:'C001',name:'試験',type:'attack',basePower:1,cost:0});
 const b=new Battle([c],['C001'],1,true,()=>0,{catalog:[def],ids:['E101']});
 const e=b.enemies[0];e.block+=40;e.block-=2;b.enemyHit(e,def.phases[0].actions.find(a=>a.name==='呼吸法'));
 assert.equal(e.block,30);assert.match(def.passiveText,/保有上限は30/);
});
test('all guide links refer to unique valid entries; all sections are rendered',()=>{
 assert.equal(new Set(terms.map(t=>t.id)).size,terms.length);
 assert.equal(chapters.length,8);
 for(const t of terms){assert.ok(t.description);for(const r of t.related)assert.ok(termById(r),r)}
 for(const c of chapters){assert.match(guideChapterMarkup(c.id),/<h2>/);for(const r of c.terms)assert.ok(termById(r),r)}
 assert.match(termMarkup('burst'),/混乱ダメージ/);
});
test('keyword linker prioritizes long terms, preserves and escapes text; index search works',()=>{
 const result=linkTerms('振動回数2・振動－ねじ巻き・<img> & リバース');
 assert.match(result,/data-term="vibcount">振動回数/);assert.match(result,/data-term="winding">振動－ねじ巻き/);
 assert.match(result,/&lt;img&gt; &amp;/);assert.match(result,/data-term="ench-reverse"/);
 assert.ok(searchTerms('鳴動').some(t=>t.id==='burst'));assert.ok(searchTerms('振動','状態・資源').length>3);
 assert.equal(searchTerms('xyz-invalid').length,0);
});
test('modal opens, navigates related terms, and restores through the close callback',()=>{
 const handlers={};let open=0,close=0,removed=0,dialog;
 const doc={body:{append(d){dialog=d}},activeElement:null,createElement(){return {innerHTML:'',setAttribute(){},addEventListener(){},showModal(){this.shown=true},remove(){removed++}}},addEventListener(k,fn){handlers[k]=fn}};
 initGuide({doc,onOpen:()=>open++,onClose:()=>close++});
 const click=(dataset,attr='')=>handlers.click({target:{closest(){return {dataset,hasAttribute:a=>a===attr}}},preventDefault(){},stopPropagation(){}});
 click({guidePage:'guide'});assert.equal(open,1);assert(dialog.shown);assert.match(dialog.innerHTML,/基本操作/);
 click({term:'vibration'});assert.match(dialog.innerHTML,/振動回数/);click({term:'burst'});assert.match(dialog.innerHTML,/混乱ダメージ/);
 click({},'data-guide-back');assert.match(dialog.innerHTML,/<h2>振動<\/h2>/);
 click({},'data-guide-close');assert.equal(removed,1);assert.equal(close,1);
});
