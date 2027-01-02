import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Battle} from '../src/battle.js';
import {normalize} from '../src/rules.js';
import {makeSpriteMap,pathFor,poseFor,pulse} from '../src/sprites.js';
const json=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url)));
const list=json('assets/sprites/enemy-map.json').enemies,map=makeSpriteMap(list);
test('sprite manifest isolates battle IDs, has exactly 47 distinct design IDs, and references real assets',()=>{
 assert.equal(list.length,47);assert.equal(new Set(list.map(x=>x.assetId)).size,47);
 assert.equal(map.get('E001'),'mob_shadow');assert.equal(map.get('E002'),'mob_heavy');assert.equal(map.size,41);
 for(const e of list.filter(x=>x.available))for(const pose of ['idle','attack']){
  const p=new URL('../assets/sprites/enemies/'+e.assetId+'/'+pose+'.webp',import.meta.url);
  assert.ok(fs.existsSync(p));assert.ok(fs.statSync(p).size>1000)
 }
 for(const e of list.filter(x=>!x.available))assert.equal(e.gameEnemyId,null);
 assert.equal(makeSpriteMap([{assetId:'../../bad',gameEnemyId:'E001'}]).size,0)
});
test('pose timer is visual-only, fallback for unmapped enemy, attack marker returns to idle',()=>{
 const actor={hp:25,def:{id:'E001'}};
 const ready=poseFor(actor,100,'ready');assert.match(pathFor(actor,ready,map),/mob_shadow\/idle.webp$/);
 pulse(actor,'attack');assert.equal(poseFor(actor,200,'play').kind,'attack');
 assert.match(pathFor(actor,poseFor(actor,450,'play'),map),/mob_shadow\/attack.webp$/);
 assert.equal(poseFor(actor,681,'play').kind,'idle');
 assert.equal(pathFor({def:{id:'E003'}},{kind:'idle'},map),null);
});
test('real card and enemy action set presentation state without modifying damage rules',()=>{
 const c=normalize(json('cards/C001/card.json'),json('cards/C001/effects.json'));
 const b=new Battle([c],['C001'],1,true,()=>0);b.start();
 assert.equal(b.play(b.hand[0],0),true);assert.equal(b.self.visualAction.kind,'attack');
 const e=b.enemies[0];b.enemyHit(e,e.plan);
 assert.equal(e.visualAction.kind,'attack');assert.equal(b.self.visualAction.kind,'hit');
});
test('nine beta bosses use their own unique idle and attack sprite pairs',()=>{
 const ids=['boss_swordsman','boss_markmaker','boss_electrothorn','boss_fiora','boss_sinful_womb','boss_wax_phoenix','enemy_e109','enemy_e110','enemy_e111'];
 const contents=new Set();
 for(const [i,id] of ids.entries()){
  const actor={hp:1,def:{id:'E'+(i<6?101+i:103+i)}};
  assert.equal(map.get(actor.def.id),id);
  for(const kind of ['idle','attack']){
   const p=pathFor(actor,{kind},map);
   assert.equal(p,'/assets/sprites/enemies/'+id+'/'+kind+'.webp');
   const bytes=fs.readFileSync(new URL('..'+p,import.meta.url));
   assert.equal(bytes.subarray(0,4).toString(),'RIFF');
   assert.equal(bytes.subarray(8,12).toString(),'WEBP');
   const signature=bytes.toString('base64');assert.ok(!contents.has(signature));contents.add(signature);
  }
 }
 assert.equal(list.filter(e=>e.kind==='boss').length,9);
});
test('new cards have eight distinct dedicated WebP images',()=>{
 const contents=new Set();
 for(let i=117;i<=124;i++){
  const bytes=fs.readFileSync(new URL('../assets/cards/C'+i+'.webp',import.meta.url));
  assert.equal(bytes.subarray(8,12).toString(),'WEBP');
  const signature=bytes.toString('base64');assert.ok(!contents.has(signature));contents.add(signature);
 }
 // New art must not be a copy of existing art.
 for(const file of fs.readdirSync(new URL('../assets/cards/',import.meta.url))){
  if(!/^C\d+\.webp$/.test(file)||/^C(?:117|118|119|120|121|122|123|124)\.webp$/.test(file))continue;
  const bytes=fs.readFileSync(new URL('../assets/cards/'+file,import.meta.url));
  assert.ok(!contents.has(bytes.toString('base64')),file);
 }
});

test('every production enemy has two unique illustration assets; six development-only enemies retain fallback',()=>{
 const debug=new Set(['E003','E005','E006','E007','E008','E010']);
 const files=fs.readdirSync(new URL('../enemies/',import.meta.url)).filter(x=>/^E\d+$/.test(x));
 const signatures=new Set();
 for(const id of files){
  if(debug.has(id)){assert.equal(map.has(id),false,id);continue}
  assert.ok(map.has(id),id);
  for(const kind of ['idle','attack']){
   const p=pathFor({def:{id}},{kind},map);
   const bytes=fs.readFileSync(new URL('..'+p,import.meta.url));
   assert.equal(bytes.subarray(8,12).toString(),'WEBP');
   const sig=bytes.toString('base64');assert.ok(!signatures.has(sig),id+' '+kind);signatures.add(sig);
  }
 }
 assert.equal(signatures.size,82);
});
