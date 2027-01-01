import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Battle} from '../src/battle.js';
import {normalize} from '../src/rules.js';
import {enchantments} from '../src/enchantments.js';
import {enemyCards} from '../src/enemy-cards.js';
import {modifier} from '../src/enemy-runtime.js';
import {freshRun,currentDeck,validateDeck,pack,encounter,seeded,conclude} from '../src/run.js';
const read=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url)));
const cards=fs.readdirSync(new URL('../cards/',import.meta.url)).filter(n=>/^C\d+$/.test(n)).map(id=>normalize(read('cards/'+id+'/card.json'),read('cards/'+id+'/effects.json')));
const enemies=fs.readdirSync(new URL('../enemies/',import.meta.url)).filter(n=>/^E\d+$/.test(n)).map(id=>read('enemies/'+id+'/enemy.json'));
function battle(ids=['C003'],equipment=[],enemy='E003'){const b=new Battle(cards,ids,1,true,()=>0,{catalog:enemies,ids:[enemy],equipment});b.start();b.self.energy=20;return b}
function play(b,id,target=0){b.cooldown=0;const x=b.hand.find(x=>b.card(x).id===id);assert(x);assert(b.reserve(x,target))}
function next(b){b.cooldown=0;b.end()}
for(const ench of Object.keys(enchantments).filter(e=>e!=='none'))for(const card of ['C003','C004'])test('enchant '+ench+' '+card,()=>{let b=battle([{id:card,enchantment:ench},'C003','C004','C005']);Object.assign(b.self,{ether:10,hp:80,block:10});Object.assign(b.enemies[0],{block:20,rupture:8,ruptureCount:4,vibration:3,vibrationCount:2});play(b,card);for(const a of [b.self,...b.enemies])for(const k of ['hp','block','st','vibration','vibrationCount','burn','rupture','ruptureCount'])assert(Number.isFinite(a[k])&&a[k]>=0,k);assert(b.self.ether<=b.self.maxEther)})
for(const ec of enemyCards)test('equipment '+ec.id+' '+ec.name,()=>{let b=battle(['C003','C004','C043','C005'],[ec.id]);b.self.hp=70;b.self.vibration=5;b.self.vibrationCount=2;b.self.ether=5;if(ec.kind==='active'){assert(b.useEnemyCard(ec.id,{target:0,hand:[b.hand[0]]}));assert.equal(b.enemyEquipment[0].remaining,0)}if(b.phase==='play'&&b.hand.some(id=>b.card(id).id==='C003'))play(b,'C003');next(b);assert(Number.isFinite(b.self.hp));assert(Number.isFinite(b.self.energy))})
test('shieldbreaker separates shield bonus from HP',()=>{let b=battle([{id:'C005',enchantment:'shieldbreaker'}]);b.enemies[0].block=20;play(b,'C005');assert.equal(b.enemies[0].hp,9994);assert.equal(b.enemies[0].block,0);assert.equal(b.enemies[0].st,9994)})
test('fixed HP reduction does not affect stagger or statuses',()=>{let b=battle(['C003'],[],'E009'),e=b.enemies[0];e.block=0;play(b,'C003');assert.equal(e.hp,92);assert.equal(e.st,28);e.rupture=5;e.ruptureCount=1;b.rupture(e);assert.equal(e.hp,87);b.stagger(e,28);assert.equal(modifier(e,'hpReduction'),0)})
test('oblivion reduces same name every use',()=>{let b=battle([{id:'C005',enchantment:'oblivion'},'C005']);const [x,y]=b.hand;play(b,'C005');assert.equal(b.cost(x),2);assert.equal(b.cost(y),2);next(b);assert.equal(b.cost(x),2)})
test('compression single impact and sadism statuses',()=>{let b=battle([{id:'C104',enchantment:'compression'}]);play(b,'C104');assert.equal(b.enemies[0].hp,9961);assert.equal(b.enemies[0].burn,3);b=battle([{id:'C112',enchantment:'sadism'}]);play(b,'C112');assert.equal(b.self.vibration,6);assert.equal(b.self.vibrationCount,4);assert.equal(b.enemies[0].burn,4)})
test('sanguine bypasses shields without stagger',()=>{let b=battle([{id:'C003',enchantment:'sanguine'}]);b.self.block=40;play(b,'C003');assert.equal(b.self.hp,80);assert.equal(b.self.st,50);assert.equal(b.self.block,40);assert.equal(b.enemies[0].hp,9979)})
test('life absorption caps total healing at five',()=>{let b=battle(['C104'],['EC008']);b.self.hp=80;play(b,'C104');assert.equal(b.self.hp,85);b.heal(b.self,20);assert.equal(b.self.hp,85)})
test('run deterministic seed, deck validation and rewards',()=>{const r=freshRun('LANnet',42);assert.equal(validateDeck(currentDeck(r),cards),'');const e=encounter(r,'normal');assert.deepEqual(e,encounter(r,'normal'));assert.deepEqual(pack(cards,'火傷',seeded(90)),pack(cards,'火傷',seeded(90)));r.pending=e;conclude(r,{phase:'win',self:{hp:80},usage:{C003:3}});assert.equal(r.hp,80);assert.equal(r.wins,1);assert.equal(r.stats.cards.C003.uses,3);assert(r.rewards.pack)})
