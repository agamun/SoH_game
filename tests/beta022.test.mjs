import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {normalize} from '../src/rules.js';
import {freshRun,conclude,encounter,rewardConcept,rewardConcepts,claimRewardPack,currentDeck} from '../src/run.js';
import {analyzeDeck,deckAnalysisMarkup} from '../src/deck-analysis.js';
import {forecastModel,forecastMarkup,pocketMarkup,deckCard} from '../src/beta-ui.js';
import {canEditDeck,initRunUI} from '../src/run-ui.js';
import {Battle} from '../src/battle.js';
const read=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url)));
const cards=fs.readdirSync(new URL('../cards/',import.meta.url)).filter(n=>/^C\d+$/.test(n)).map(id=>normalize(read('cards/'+id+'/card.json'),read('cards/'+id+'/effects.json')));
const enemies=fs.readdirSync(new URL('../enemies/',import.meta.url)).filter(n=>/^E\d+$/.test(n)).map(id=>read('enemies/'+id+'/enemy.json'));
const C=name=>cards.find(c=>c.name===name);
test('random concept reward is deterministic, grants 3 once, no user input',()=>{
 const r=freshRun('test',123456,cards);r.pending=encounter(r,'normal');conclude(r,{phase:'win',self:{hp:90},usage:{}});const copy=structuredClone(r),before=r.owned.length;
 assert(rewardConcepts.includes(rewardConcept(r.rewards.seed)));assert.equal(rewardConcept(r.rewards.seed),rewardConcept(copy.rewards.seed));
 const result=claimRewardPack(r,cards);assert.equal(result.items.length,3);assert.equal(r.owned.length,before+3);assert.deepEqual(result,claimRewardPack(copy,cards));assert.equal(claimRewardPack(r,cards),null);
 assert.equal(new Set(Array.from({length:100},(_,i)=>rewardConcept(i))).size,9);
});
test('resource analysis separates conditional gains, base gains and enchantment costs',()=>{
 const c1=C('暗剣術'),c2=C('エネルギー変換');const a=analyzeDeck([{id:c1.id,enchantment:'charge'},{id:c2.id,enchantment:'fairdeal'}],cards);
 assert.equal(a.cost,c1.cost+Math.max(0,c2.cost-1));assert.equal(a.draw,4);assert.equal(a.energy,0);assert.equal(a.conditionalEnergy,1);
 assert.match(deckAnalysisMarkup([{id:c1.id,enchantment:'none'}],cards),/平均初期コスト/);
 assert.match(deckCard(c1,{enchantment:'charge'}),/sot-enchanted/);
});
test('telegraph and three pockets, tutorial time freeze',()=>{
 const e={hp:20,t:2.5,period:10,stun:0,plan:{name:'斬撃',kind:'attack',power:3,hits:1}};
 assert.deepEqual(forecastModel(e),{seconds:2.5,remaining:25,urgent:true,attack:true,stun:false});assert.match(forecastMarkup(e,0),/2.5 秒/);
 assert.equal(forecastModel({...e,stun:2}).urgent,false);assert.equal((pocketMarkup([],()=>0).match(/class="leather-pocket"/g)||[]).length,3);
 const b=new Battle(cards,['C001','C004','C006','C003','C002','C005','C007','C008','C009','C010'],2,true);b.start();const time=b.enemies[0].t;b.tick(.2,true);assert.equal(b.enemies[0].t,time);b.tick(.2);assert(b.enemies[0].t<time);
});
test('map and all facilities are editable, preparation remains locked',()=>{
 const r=freshRun('test',88,cards);assert(canEditDeck(r));for(const kind of ['shop','library','rest'])assert(canEditDeck({...r,room:{kind}}));
 assert(canEditDeck({...r,rewards:{pack:true}}));assert(!canEditDeck({...r,pending:{seed:1}}));
});
test('reward UI has no player concept selector and visual deck replacement persists',()=>{
 const r=freshRun('test',100,cards);r.pending=encounter(r,'normal');conclude(r,{phase:'win',self:{hp:90},usage:{}});let saved=JSON.stringify(r);
 globalThis.localStorage={getItem:()=>saved,setItem:(k,v)=>{saved=v}};
 const app={innerHTML:'',addEventListener(){}};
 const ui=initRunUI(app,cards,enemies,()=>{},()=>{});ui.render();assert.match(app.innerHTML,/報酬コンセプト/);assert.doesNotMatch(app.innerHTML,/packConcept/);ui.click('rewardpack');assert.equal(JSON.parse(saved).rewards.pack,false);
 ui.click('deckToggle');assert.match(app.innerHTML,/visual-deck-grid/);assert.match(app.innerHTML,/sot-hand-face/);
 const state=JSON.parse(saved),before=state.decks[0].slice(),uid=before[1];ui.click('pick:'+uid);ui.click('slot:0');assert.deepEqual(JSON.parse(saved).decks[0].slice(0,2),[before[1],before[0]]);
});
