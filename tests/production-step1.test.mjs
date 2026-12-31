import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Battle} from '../src/battle.js';
import {normalize} from '../src/rules.js';
import {validateEnemy} from '../src/enemy-rules.js';
import {planEnemy} from '../src/enemy-runtime.js';
const read=x=>JSON.parse(fs.readFileSync(new URL('../'+x,import.meta.url)));
const cards=fs.readdirSync(new URL('../cards/',import.meta.url)).filter(x=>/^C\d+$/.test(x)).map(x=>normalize(read('cards/'+x+'/card.json'),read('cards/'+x+'/effects.json')));
const catalog=['E003','E018','E019'].map(x=>read('enemies/'+x+'/enemy.json'));
const make=(equipment=[],id='E003',rng=()=>0)=>new Battle(cards,['C001','C002','C003','C004','C005','C006','C007','C008','C009','C010'],1,true,rng,{catalog,ids:[id],equipment});
test('パルヴァライズ once per battle: recover trash and lose all block',()=>{const b=make(['EC029']);b.start();const id=b.hand[0];b.discard(id,b.enemies[0]);b.self.block=30;assert(b.trash.includes(id));assert(b.useEnemyCard('EC029'));assert.equal(b.self.block,0);assert(b.hand.includes(id));assert(!b.used.has(id));assert.equal(b.trash.length,0);assert(!b.useEnemyCard('EC029'));});
test('大富豪 once per turn and resets',()=>{const b=make(['EC030']);b.start();b.discard(b.hand[0],b.enemies[0]);b.discard(b.hand[0],b.enemies[0]);b.finishTurn();assert.equal(b.self.energy,6);b.finishTurn();assert.equal(b.self.energy,5);});
test('random enemies validate and commit action',()=>{for(const e of catalog.slice(1))assert(validateEnemy(e));const b=make([],'E018',()=>.999);const e=b.enemies[0];assert.equal(e.plan.name,'手札崩し');const n=b.hand.length;b.enemyHit(e,e.plan);assert.equal(b.hand.length,n-1);b.rng=()=>0;planEnemy(b,e);assert.equal(e.plan.name,'奇襲');});

test('Arc Blade never accumulates across turns and regenerates after discard',()=>{
 const b=make(['EC017']);b.start();
 const blades=()=>b.hand.filter(id=>b.instances.get(id)?.cardId==='C206');
 const original=blades()[0];assert.equal(blades().length,1);
 b.enemies[0].hp=9999;b.self.hp=9999;b.self.maxHp=9999;
 for(let i=0;i<8;i++){b.finishTurn();assert.deepEqual(blades(),[original]);}
 b.discard(original,b.enemies[0]);assert.equal(blades().length,0);
 b.finishTurn();assert.equal(blades().length,1);assert.notEqual(blades()[0],original);
});
