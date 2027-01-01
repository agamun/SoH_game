// Presentation only. Never reads or advances the battle RNG, never delays game actions.
export const feedbackKinds=Object.freeze({
 hit:{label:'',icon:'',sound:'hit'},block:{label:'防御',icon:'▣',sound:'block'},
 burn:{label:'火傷',icon:'♨'},rupture:{label:'破裂',icon:'✕'},
 vibrationDamage:{label:'破砕',icon:'≋'},pigment:{label:'顔料',icon:'♦'},sombre:{label:'暗色の衝動',icon:'◆'},blaze:{label:'烈火',icon:'♨'},vibration:{label:'鳴動',icon:'≋',sound:'vibration'},
 heal:{label:'回復',icon:'+',sound:'heal'},stagger:{label:'混乱',icon:'!',sound:'stagger'},
 guard:{label:'JUST GUARD',icon:'◇',sound:'guard'},gainBlock:{label:'ブロック',icon:'▣',sound:'block'},
 use:{sound:'use'},draw:{sound:'draw'},discard:{sound:'discard'},exhaust:{sound:'exhaust'}
});
export const actorKey=(battle,actor)=>actor===battle.self?'player':actor?'enemy-'+actor.uid:null;
export function emitFeedback(battle,kind,actor=null,amount=0){
 if(!Object.hasOwn(feedbackKinds,kind))return;
 const list=battle.feedback??=[];
 list.push({kind,target:actorKey(battle,actor),amount:Number.isFinite(amount)?Math.max(0,Math.floor(amount)):0});
 if(list.length>120)list.splice(0,list.length-120);
}
export function damageFeedback(battle,a,hp,absorbed,source=''){
 const kind=source==='火傷'||source==='滾る火花'?'burn':source==='破裂'||source==='裂傷'?'rupture':source==='破砕'?'vibrationDamage':source==='烈火'?'blaze':source==='赤の顔料'?'pigment':source==='アンピュルシオン・ソンブル'?'sombre':'hit';
 if(absorbed)emitFeedback(battle,'block',a,absorbed);
 if(hp)emitFeedback(battle,kind,a,hp);
}
// Timeline is per encounter. Each hit is displayed in succession, not combined into one total.
export class FeedbackTimeline{
 constructor(){this.events=[];this.nextId=0}
 reset(){this.events=[];this.nextId=0}
 ingest(list,now){
  const tails=new Map();
  for(const e of this.events)if(e.target&&e.start>=now-120)tails.set(e.target,Math.max(tails.get(e.target)??now,e.start+105));
  for(const e of list.splice(0)){
   if(!Object.hasOwn(feedbackKinds,e.kind))continue;
   const start=e.target?Math.min(now+750,tails.get(e.target)??now):now;
   if(e.target)tails.set(e.target,start+105);
   this.events.push({...e,id:++this.nextId,start,sounded:false});
  }
  if(this.events.length>180)this.events.splice(0,this.events.length-180);
 }
 advance(now,playSound){
  this.events=this.events.filter(e=>now-e.start<950);
  // Short audio cues per event. Limiting simultaneous sounds prevents clipping during cascades.
  let count=0;
  for(const e of this.events)if(!e.sounded&&e.start<=now){e.sounded=true;const sound=feedbackKinds[e.kind].sound;if(sound&&now-e.start<300&&count<5){playSound(sound);count++}}
 }
 visible(target,now){return this.events.filter(e=>e.target===target&&e.start<=now&&now-e.start<900).slice(-6).map(e=>({...e,age:now-e.start, ...feedbackKinds[e.kind]}))}
}
