import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {bossBefore,bossPlan,bossStagger} from '../src/beta-combat.js';
import {forecastMarkup,forecastLabel,swordWarning,enemyDetailMarkup} from '../src/beta-ui.js';
const def=JSON.parse(fs.readFileSync(new URL('../enemies/E101/enemy.json',import.meta.url)));
const actions=def.phases[0].actions;
const action=name=>actions.find(a=>a.name===name);
test('E101 HP, stagger, breathing and ki recovery balance',()=>{
 assert.equal(def.hp,300);assert.equal(def.stagger,70);
 let healed=0;const e={def,ki:7};bossBefore({heal:(a,n)=>{assert.equal(a,e);healed+=n}},e,action('呼吸法'));
 assert.equal(healed,5);assert.equal(e.ki,9);bossStagger({},e);assert.equal(e.ki,4);
});
test('一閃 base power, selection, consumption and live preview agree',()=>{
 for(const ki of [30,35,40])for(const [hp,name,power,rest] of [[151,'皐月一閃',15,10],[150,'殺気一閃',20,0]]){
  const e={def,name:def.name,hp,ki,plan:null,t:10,period:14,stun:0,phaseIndex:0,maxHp:300,st:70,maxSt:70,block:0};
  e.plan=bossPlan({rng:()=>0},e,false,actions);
  assert.equal(e.plan.name,name);assert.equal(e.plan.power,power);
  assert.equal(swordWarning(e),'planned');assert.match(forecastLabel(e),new RegExp('威力 '+(power+ki)+' × 1'));
  assert.match(forecastMarkup(e,0),/forecast-sword-planned/);assert.match(enemyDetailMarkup(e),/練気込み/);
  assert.equal(e.ki,ki);
  const meta=bossBefore({},e,e.plan);assert.equal(meta.power+meta.fixed,ki+power);assert.equal(e.ki,rest);
 }
});
test('一閃 warning distinguishes charge, ordinary attacks and stun',()=>{
 const e={def,hp:200,ki:30,t:8,period:14,plan:action('閃')};
 assert.equal(swordWarning(e),'charged');assert.match(forecastMarkup(e,0),/forecast-sword-charged/);
 assert.equal(swordWarning({...e,ki:29}),'');assert.equal(swordWarning({...e,stun:2}),'');assert.equal(swordWarning({...e,hp:0}),'');assert.equal(swordWarning({...e,def:{id:'E102'}}),'');
});
