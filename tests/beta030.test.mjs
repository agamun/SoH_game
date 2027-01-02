import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Battle} from '../src/battle.js';
import {normalize} from '../src/rules.js';
import {enemyActor} from '../src/enemy-runtime.js';
import {bossTurnStart} from '../src/beta-combat.js';
import {attackLabel,validateEnemy} from '../src/enemy-rules.js';
import {enemyActionLabel,enemyDetailMarkup} from '../src/beta-ui.js';
import {cardStyle,setCardStyle,cardStyleControl,CARD_STYLE_KEY} from '../src/card-style.js';
import {cardView,artworkMarkup} from '../src/presentation.js';
import {vectorActorMarkup} from '../src/vector-actors.js';
const read=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url)));
const enemy=id=>read('enemies/'+id+'/enemy.json');
const sniper=enemy('E023'),sword=enemy('E101');
const card=id=>normalize(read('cards/'+id+'/card.json'),read('cards/'+id+'/effects.json'));
function battle(def){const b=new Battle([card('C001')],['C001'],1,true,()=>0,{catalog:[def],ids:[def.id]});b.start();b.guardEnabled=false;b.self.hp=100;b.self.st=50;return b}
for(const [kind,actions] of [['timed',sniper.phases[0].actions],['end',sniper.phases[0].endActions]]){
 const a=actions[0];
 for(let block=0;block<=5;block++)test('sniper '+kind+' block '+block,()=>{
  const b=battle(sniper);b.self.block=block;b.enemyHit(b.enemies[0],a);
  assert.equal(b.self.hp,100-Math.max(0,4-block)*5);assert.equal(b.self.block,Math.max(0,block-4));
 });
 test('sniper '+kind+' JG',()=>{const b=battle(sniper);b.guardEnabled=true;b.self.block=4;const e=b.enemies[0];b.enemyHit(e,a);assert.equal(b.self.hp,100);assert.equal(b.self.block,0);assert.equal(b.guard,true);assert(e.hp<e.maxHp)});
}
test('new enemy stats are valid and forecast communicates HP-only coefficient',()=>{
 assert(validateEnemy(sniper));assert(validateEnemy(sword));assert.match(attackLabel(sniper.phases[0].actions[0]),/4 × 1.*HP \+400%/);
 const b=battle(sniper),e=b.enemies[0];assert.match(enemyDetailMarkup(e,b.endPlan),/HP \+400%/);
 const invalid=structuredClone(sniper);invalid.phases[0].actions[0].hpDamagePct=9999;assert.throws(()=>validateEnemy(invalid));
 const invalid2=structuredClone(sword);invalid2.blockGainPct=-1;assert.throws(()=>validateEnemy(invalid2));
});
test('swordsman all block gains floor to 75%, cap 30, reductions unchanged',()=>{
 const e=enemyActor(sword);e.block+=5;assert.equal(e.block,3);e.block+=10;assert.equal(e.block,10);e.block+=20;assert.equal(e.block,25);e.block+=20;assert.equal(e.block,30);e.block-=9;assert.equal(e.block,21);e.block=Math.floor(e.block/2);assert.equal(e.block,10);e.block=0;e.ki=40;bossTurnStart({},e);assert.equal(e.block,22);bossTurnStart({},e);assert.equal(e.block,30);assert.equal(sword.hp,300);
 assert.match(enemyActionLabel(e,sword.phases[0].actions[0]),/盾 3/);
 const other=enemyActor(sniper);other.block+=50;assert.equal(other.block,50);
});
test('swordsman ordinary defense actually uses reduced gain',()=>{
 const b=battle(sword),e=b.enemies[0];e.block=0;b.enemyHit(e,e.def.phases[0].actions[0]);assert.equal(e.block,3);
});
test('art switch is persisted, validated and does not alter card rules',()=>{
 function memory(){const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}}
 const s=memory();assert.equal(cardStyle(s),'art');assert.equal(setCardStyle('pictogram',s),'pictogram');assert.equal(s.getItem(CARD_STYLE_KEY),'pictogram');assert.equal(cardStyle(s),'pictogram');assert.equal(cardStyle(memory()),'art');assert.equal(setCardStyle('bogus',s),'art');assert.equal(cardStyle(s),'art');
 assert.match(cardStyleControl(),/イラスト.*ピクトグラム/);
 const h=artworkMarkup(cardView(card('C001')));assert.match(h,/has-illustration/);assert.match(h,/--card-art:url\(\/assets\/cards\/C001.webp\)/);assert.match(h,/card-pictogram/);
 const missing=artworkMarkup({...cardView(card('C125')),artId:'C999999'});assert.doesNotMatch(missing,/has-illustration|--card-art/);assert.match(missing,/card-pictogram/);
});
test('every enemy and player have original inline vector art for each pose',()=>{
 const ids=fs.readdirSync(new URL('../enemies/',import.meta.url)).filter(x=>/^E\d+$/.test(x));const seen=new Set();
 for(const id of [...ids,'player']){const e={def:{id},hp:10};for(const kind of ['idle','attack','defense','hit','stagger','death']){const s=vectorActorMarkup(e,{kind},id==='player');assert.match(s,/<svg.*viewBox="0 0 240 220"/);assert.doesNotMatch(s,/<image|undefined|NaN|http(?!:\/\/www.w3.org)/);if(kind==='idle'){assert(!seen.has(s),id+' duplicate idle art');seen.add(s)}}}
});
