import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Battle} from '../src/battle.js';
import {FeedbackTimeline,emitFeedback,feedbackKinds} from '../src/feedback.js';
import {GameAudio,audioSettings,audioMarkup} from '../src/audio.js';
import {normalize,validate} from '../src/rules.js';
import {validateEnemy} from '../src/enemy-rules.js';
import {effects,motions} from '../src/sprites.js';
const read=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url)));
const cards=fs.readdirSync(new URL('../cards/',import.meta.url)).filter(x=>/^C\d+$/.test(x)).map(x=>normalize(read('cards/'+x+'/card.json'),read('cards/'+x+'/effects.json')));
const catalog=['E003','E018','E019'].map(x=>read('enemies/'+x+'/enemy.json'));
const make=(ids=['C001','C002','C003','C004','C005','C006','C007','C008','C009','C010'],equipment=[])=>new Battle(cards,ids,1,true,()=>0,{catalog,ids:['E003'],equipment});
test('hit, block, and status damage feedback reports actual deducts, without changing calculations',()=>{
 const b=make();b.start();b.feedback=[];const e=b.enemies[0];e.block=5;const hp=e.hp;
 const d=b.damage(e,9,true,'攻撃');
 assert.equal(d.hp,4);assert.equal(d.absorbed,5);assert.equal(e.hp,hp-4);
 b.direct(e,3,'火傷');b.direct(e,2,'破裂');e.vibration=5;e.vibrationCount=1;b.burst(e);
 const kind=b.feedback.map(x=>x.kind);assert.deepEqual(kind,['block','hit','burn','rupture','vibration']);
 assert.equal(feedbackKinds.burn.sound,undefined);assert.equal(feedbackKinds.rupture.sound,undefined);assert.equal(feedbackKinds.vibrationDamage.sound,undefined);assert.equal(feedbackKinds.vibration.sound,'vibration');
});
test('feedback timeline stages hits, starts cue once, and removes old feedback',()=>{
 const t=new FeedbackTimeline(),b=make();b.feedback=[];const e=b.enemies[0];
 emitFeedback(b,'hit',e,4);emitFeedback(b,'hit',e,5);emitFeedback(b,'burn',e,2);
 t.ingest(b.feedback,1000);assert.equal(b.feedback.length,0);
 const sounds=[];t.advance(1000,s=>sounds.push(s));assert.deepEqual(sounds,['hit']);assert.equal(t.visible('enemy-1',1000).length,1);
 t.advance(1105,s=>sounds.push(s));t.advance(1250,s=>sounds.push(s));assert.deepEqual(sounds,['hit','hit']);assert.equal(t.visible('enemy-1',1250).length,3);
 t.advance(2500,s=>sounds.push(s));assert.equal(t.events.length,0);
 for(let i=0;i<200;i++)emitFeedback(b,'hit',e,1);assert.equal(b.feedback.length,120);
});
test('actual multihit attack creates one feedback event per hit and remains synchronous',()=>{
 const c=cards.find(x=>x.id==='C032'),b=make([c.id]);b.start();b.feedback=[];const e=b.enemies[0],before=e.hp;
 assert(b.play(b.hand[0],0));const hits=b.feedback.filter(x=>x.kind==='hit');
 assert.equal(hits.length,c.hits);assert(hits.every(x=>x.amount>0));assert.equal(b.self.visualAction.hitCount,c.hits);assert.equal(before-e.hp,b.feedback.filter(x=>['hit','rupture'].includes(x.kind)).reduce((n,x)=>n+x.amount,0));
});
test('arc blade cannot accumulate in deck, be copied or generated again while it exists',()=>{
 const b=make(undefined,['EC017']);b.start();const all=()=>[...b.instances.values()].filter(x=>x.cardId==='C206');const blade=()=>b.hand.find(x=>b.instances.get(x)?.cardId==='C206');
 for(let i=0;i<15;i++){const id=blade();assert(id);b.discard(id,b.enemies[0]);assert(!b.instances.has(id));assert.equal(all().length,0);b.finishTurn();assert.equal(all().length,1)}
 const id=blade();b.run([{op:'create',target:'self',cardId:'C206',amount:5}],{id,c:b.card(id),target:b.enemies[0],enchantment:'none'});assert.equal(all().length,1);
 for(const x of b.hand)if(x!==id)b.changeCost(x,-100);b.run([{op:'copyHighest',target:'self',amount:1}],{id,c:b.card(id),target:b.enemies[0],enchantment:'none'});assert.equal(all().length,1);
 b.instances.get(id).enchantment='duplicate';b.self.energy=100;assert(b.play(id,0));assert.equal(all().length,0);b.finishTurn();assert.equal(all().length,1);
});
test('all shipped cards have explicit valid visuals and enemy editor metadata is bounded',()=>{
 for(const c of cards){assert(validate(c));assert.notEqual(c.visual.motion,'auto');assert(Object.hasOwn(motions,c.visual.motion));assert(Object.hasOwn(effects,c.visual.effect))}
 const e=structuredClone(catalog[1]);e.phases[0].actions[0].visual={effect:'vibration',duration:450};assert(validateEnemy(e));e.phases[0].actions[0].visual.duration=1001;assert.throws(()=>validateEnemy(e));e.phases[0].actions[0].visual={effect:'invalid',duration:450};assert.throws(()=>validateEnemy(e));
});
test('audio settings limits and audio controls, silent fallback without browser audio',()=>{
 assert.deepEqual(audioSettings({music:2,sfx:-1,muted:true}),{music:1,sfx:0,muted:true});
 const a=new GameAudio();a.unlock();a.sync('boss');a.play('hit');a.set('music',.3);a.set('muted',true);assert.match(audioMarkup(a.settings),/data-audio="muted" checked/);
 a.sync('menu',true);assert.equal(a.scene,'silent');
});
test('audio engine uses supplied tracks and pauses, without generating new music',()=>{
 const param=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(v){this.value=v}});
 const node=()=>({connect(){},disconnect(){},start(){},stop(){},frequency:param()});
 class StubAudioContext{constructor(){this.currentTime=1;this.state='running';this.sampleRate=8000;this.destination={}}createGain(){return {...node(),gain:param()}}createOscillator(){return node()}createBufferSource(){return node()}createBuffer(ch,n){return{getChannelData(){return new Float32Array(n)}}}}
 class StubAudio{constructor(){this.paused=true}pause(){this.paused=true}play(){this.paused=false;return Promise.resolve()}}
 globalThis.AudioContext=StubAudioContext;globalThis.Audio=StubAudio;
 try{const a=new GameAudio();a.unlock();a.sync('menu');assert.match(a.track.src,/Lobby/);assert(!a.track.paused);a.sync('boss');assert.match(a.track.src,/Nightfall/);assert.equal(a.musicVoices.size,0);a.play('hit');assert(a.sfxVoices.size>0);a.set('muted',true);a.sync('boss');assert(a.track.paused);a.set('muted',false);a.sync('battle');assert.match(a.track.src,/Shadow_Pulse/);a.sync('battle',true);assert(a.track.paused)}finally{delete globalThis.AudioContext;delete globalThis.Audio}
});
