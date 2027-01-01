// 0.4 combat additions. The original battle clock, effect queue and card data
// remain authoritative. No rendering or RNG calls occur in the preview helpers.
import {gainStatus,ki,ether} from './beta-combat.js';
import {addModifier,modifier} from './enemy-runtime.js';
import {effectAmount} from './enchantments.js';

export const ammoIds=['C207','C208','C209'];
export const ammoNames={'C207':'焼夷弾','C208':'震撃弾','C209':'貫通弾'};
export const isAmmo=id=>ammoIds.includes(id);
export const ammoHand=b=>b.hand.filter(id=>isAmmo(b.instances.get(id)?.cardId));
export const randomAmmo=b=>ammoIds[Math.min(2,Math.floor(b.rng()*3))];
export function generateAmmo(b,n,actor=b.self){
 if(actor===b.self){let count=0;for(let i=0;i<Math.min(30,n)&&b.instances.size<100;i++){const id=randomAmmo(b);if(b.cards.has(id)){b.hand.push(b.instance(id,true));count++}}if(count)b.note('弾丸 '+count+' 枚生成');return count}
 actor.ammo??=[];let count=0;for(let i=0;i<n&&actor.ammo.length<12;i++){actor.ammo.push(randomAmmo(b));count++}return count;
}
// Bullet spending is a discard: existing on-discard / equipment triggers run,
// but bullet effects attach to the firing attack, never to unrelated discards.
export function spendAmmo(b,ctx,n,require=false){
 const available=ammoHand(b);if(require&&available.length<n){ctx.misfire=true;b.note('弾丸不足：不発');return []}
 const selected=available.slice(0,n),types=selected.map(id=>b.instances.get(id).cardId);
 if(selected.length){b.ammoSpentTurn=true;b.discardBatch(selected,ctx.target,ctx);(ctx.ammo??=[]).push(...types);ctx.ammoSpent=(ctx.ammoSpent??0)+types.length;}
 return types
}
export function ammoForHit(ctx,h,total){
 const list=ctx.ammo??[];
 if(total===1)return list;
 if(list.length<=h)return [];
 // When an enchantment compresses the effective hit count, the last hit
 // carries the remaining bullets (one intrinsic activation per bullet).
 return h===total-1?list.slice(h):[list[h]];
}
export const ammoShield=types=>1+.5*types.filter(id=>id==='C209').length;
export function applyAmmo(b,types,t,ctx=null){
 if(!t?.hp)return;
 for(const id of types){
  const val=(op,n)=>ctx?effectAmount(op,n,ctx,'target'):n;
  if(id==='C207')b.applyBurn(t,val('burn',3));
  if(id==='C208'){// add exact count, without default-count duplication
   t.vibration=Math.min(9999,(t.vibration??0)+val('vibration',4));t.vibrationCount=Math.min(9999,(t.vibrationCount??0)+val('vibrationCount',1));
  }
 }
}
export function ammoOp(b,op,n,ctx){
 switch(op){
 case'ammoGenerate':generateAmmo(b,n);break;
 case'ammoConsume':spendAmmo(b,ctx,Math.max(0,n));break;
 case'ammoRequire':spendAmmo(b,ctx,Math.max(0,n),ctx.c.type==='attack');break;
 case'ammoAll':spendAmmo(b,ctx,ammoHand(b).length);if(!ctx.ammoSpent&&ctx.c.type==='attack')ctx.misfire=true;break;
 case'ammoPerHit':ctx.ammoPerHit=n;break;
 case'ammoIntrinsic':ctx.ammo=[ctx.c.id];break;
 case'basePowerBonus':ctx.basePowerBonus=(ctx.basePowerBonus??0)+n;break;
 case'shieldPct':ctx.shieldPct=(ctx.shieldPct??0)+n;break;
 default:return false;
 }return true
}
export function ammoPreview(b,c,id){
 const list=c.program.filter(t=>['onUse','beforeBase'].includes(t.trigger)).flatMap(t=>t.actions);
 const count=ammoHand(b).filter(x=>x!==id).length;
 const req=list.find(x=>x.op==='ammoRequire');
 const all=list.some(x=>x.op==='ammoAll');
 const per=list.find(x=>x.op==='ammoPerHit');
 const consume=list.find(x=>x.op==='ammoConsume');
 return {count,required:all?1:req?.amount??(per?c.hits*per.amount:0),misfire:c.type==='attack'&&(all&&!count||!!req&&count<req.amount||!!per&&count<per.amount),partial:!!per&&count<c.hits*per.amount,consume:consume?.amount??0}
}

const id=e=>e?.def?.id;
const statues=b=>b.enemies.filter(e=>id(e)==='E112');
const aliveTerminal=(b,n)=>b.alive().some(e=>id(e)===n);
const find=(list,name)=>list.find(a=>a.name===name);
const at=(list,n)=>list[(n-1)%list.length];
const debuffs=['burn','rupture','vibration','bluePigment','redPigment','spark'];
export function debuffTypes(a){return debuffs.filter(k=>(a[k]??0)>0).length+(a.mark?1:0)+(a.fox&&Object.values(a.fox).some(n=>n>0)?1:0)+(a.sombreActive?1:0)}
export function pigmentDamage(b,a,attacker,hp){
 if(!hp||!a.hp)return;
 if(a.bluePigment>0){const n=a.bluePigment--;b.stagger(a,n,attacker);b.note('青の顔料：混乱 '+n)}
 if(a.redPigment>0){const n=a.redPigment--;b.direct(a,n,'赤の顔料',attacker)}
}
export function randomDebuff(b,a,n){
 for(let j=0;j<n;j++){switch(Math.floor(b.rng()*5)){
 case 0:b.applyBurn(a,3);break;
 case 1:a.rupture=Math.min(9999,a.rupture+3);gainStatus(a,'ruptureCount',2);if(a.spark)b.applyBurn(a,1);break;
 case 2:a.vibration=Math.min(9999,a.vibration+5);gainStatus(a,'vibrationCount',2);break;
 case 3:gainStatus(a,'bluePigment',3);break;
 default:gainStatus(a,'redPigment',3);
 }}
}
export function absorbSombre(b,a,initial=false){
 if(!a.hp||(!initial&&!a.sombreActive))return;
 let n=0;
 for(const k of debuffs){n+=Math.max(0,a[k]??0);a[k]=0}
 // Absorb potency, not count, of two-part conditions. Other curses
 // contribute their remaining values; the resulting debuff is one kind.
 a.ruptureCount=a.vibrationCount=0;a.mod='none';
 if(a.mark){n++;delete a.mark}if(a.fox){n+=Object.values(a.fox).reduce((s,v)=>s+Math.max(0,v),0);delete a.fox}
 a.sombreActive=true;a.sombre=(a.sombre??0)+n;
 if(a.sombre>=20){const damage=a.sombre*2;a.sombre=0;a.sombreActive=false;b.stagger(a,damage);b.direct(a,damage,'アンピュルシオン・ソンブル');}
}
export function resolveSombre(b){for(const a of [b.self,...b.alive()])if(a.sombreActive)absorbSombre(b,a)}
export function expansionSpawn(b,e){
 if(['E026','E027'].includes(id(e)))e.maxEther=15;
 if(id(e)==='E027')e.ether=5;
 if(id(e)==='E109')e.completion=0;
 if(id(e)==='E110'){e.loading=0;e.ammo=[]}
 if(id(e)==='E111')e.cardRecords={};
 if(id(e)==='E036')e.ammo=[];
}
export function expansionStart(b){
 for(const e of [...b.alive()]){
  if(id(e)==='E109'&&!statues(b).length){b.spawnEnemy('E112');b.spawnEnemy('E112')}
  if(id(e)==='E111')for(const n of ['E113','E114','E115'])if(!b.enemies.some(x=>id(x)===n))b.spawnEnemy(n);
  expansionTurnStart(b,e,true)
 }
}
export function expansionTurnStart(b,e,initial=false){
 switch(id(e)){
 case'E109':for(const s of statues(b))if(!s.hp&&b.turn>=s.reviveTurn){Object.assign(s,{hp:s.maxHp,st:s.maxSt,stun:0,block:0,burn:0,rupture:0,ruptureCount:0,vibration:0,vibrationCount:0,mod:'none',bluePigment:0,redPigment:0,sombre:0,sombreActive:false,buffs:[]});b.note('未完成の彫像：再形成')}break;
 case'E110':e.block+=35;generateAmmo(b,3,e);break;
 case'E111':e.cardRecords={};break;
 case'E028':e.lifeHeal=0;break;
 case'E036':if(initial)generateAmmo(b,2,e);break;
 }
}
export function expansionDefeat(b,e){if(id(e)==='E112')e.reviveTurn=b.turn+3}
export function expansionStagger(e){if(['E026','E027'].includes(id(e)))e.ether=0;if(id(e)==='E025')e.lastTimeAction=null}
export function expansionTurnEnd(b,e){
 if(id(e)==='E027'){gainStatus(e,'vibration',e.ether);e.ether=0}
}
// Fixed per-turn action tables for the new bosses. The timer is still the
// existing real-time timer; multiple time actions in a long turn are allowed.
export function expansionPlan(b,e,end,list){
 const n=id(e),t=b.turn;
 if(n==='E109'){if(!end)return at(list,t);const count=statues(b).filter(s=>s.hp&&!s.stun).length;return (e.completion??0)+count>=6?find(list,'最後の筆致'):list[(t-1)%5]}
 if(n==='E110'){if(!end)return at(list,t);return (e.loading??0)+(e.block>0?1:0)>=3?find(list,'終戦宣告'):list[(t-1)%5]}
 if(n==='E111'){
  if(end){const i=(t-1)%4;return i===2&&!aliveTerminal(b,'E113')?find(list,'殺戮の知識'):i===1&&!aliveTerminal(b,'E115')?find(list,'思考の解体'):list[i]}
  const i=(t-1)%4;return i===1&&!aliveTerminal(b,'E114')?find(list,'完全なる証明'):list[i]
 }
 if(n==='E112'||['E113','E114','E115'].includes(n))return at(list,t);
 if(n==='E004'&&!end)return e.block<10?find(list,'構え直し'):list[1+(e.index++%2)];
 if(n==='E026'&&!end){if(e.ether>=10)return find(list,'アークブレード');return list[e.index++%2]}
 if(n==='E027'&&end)return e.vibration>=20?find(list,'臨界振動'):find(list,'機関冷却');
 if(n==='E029'&&!end&&b.self.spark&&list[e.index%list.length]?.name==='発火点'){e.index=(e.index+1)%list.length;return find(list,'耐熱装甲')}
 if(n==='E030'&&!end){if(e.link>=4)return find(list,'一斉攻撃');return list[e.index++%3]}
 if(n==='E031'){if(end)return e.mod==='crystal'&&e.vibration>=10?list[0]:list[1];if(e.vibration>=20&&e.mod!=='crystal')return list[2];return list[e.index++%2]}
 if(n==='E032'&&end)return t%3===0&&(e.repeats??0)<3?list[1]:list[0];
 if(n==='E034'&&end)return b.self.bluePigment>0&&b.self.redPigment>0?list[0]:list[1];
 return undefined
}
export const isChapterBoss=e=>['E109','E110','E111'].includes(id(e));
export const isChapterHelper=e=>['E112','E113','E114','E115'].includes(id(e));
export const fixedTurnPlan=e=>isChapterBoss(e)||isChapterHelper(e);
export function prepareEnd(b,e){
 if(id(e)==='E109')e.completion=Math.min(6,(e.completion??0)+statues(b).filter(s=>s.hp&&!s.stun).length);
 if(id(e)==='E110')e.loading=Math.min(3,(e.loading??0)+(e.block>0?1:0));
}
export function discardPenalty(b,e,n){
 if(e.discardTurn===b.turn)return;e.discardTurn=b.turn;
 const ids=[...b.hand];for(let i=0;i<n&&ids.length;i++){const at=Math.floor(b.rng()*ids.length);b.discard(ids.splice(at,1)[0],e)}
}
function lifeHeal(b,e,n){const available=Math.max(0,12-(e.lifeHeal??0));const before=e.hp;b.heal(e,Math.min(n,available));e.lifeHeal=(e.lifeHeal??0)+e.hp-before}
function spendEnemyResource(e,n){const v=Math.min(30,Math.max(0,e.vibration-1),n);if(e.ether+v<n)return false;e.vibration-=v;e.ether-=n-v;return true}
export function expansionBefore(b,e,a,meta){
 const n=id(e),name=a.name;
 if(n==='E004'&&a.kind==='attack'&&e.block>0)meta.fixed+=3;
 if(n==='E025'&&!b.inEndAction&&a.kind==='attack'&&e.lastTimeAction&&e.lastTimeAction!==name)meta.fixed+=4;
 if(n==='E026'){if(name==='充電')ether(e,5);if(name==='電弧斬撃')ether(e,2);if(name==='緊急給電')ether(e,5);if(name==='アークブレード'){if(e.ether<10)return {fallback:find(e.def.phases[0].actions,'充電')};ether(e,-10)}}
 if(n==='E027'){if(name==='エーテル精製')ether(e,5);if(name==='高圧放電'&&spendEnemyResource(e,5))meta.fixed+=8;if(name==='機関冷却')ether(e,3);if(name==='臨界振動'){if(e.vibration<20)return {fallback:find(e.def.phases[0].endActions,'機関冷却')};e.vibration-=20;b.burst(e);b.burst(b.self)}}
 if(n==='E028'&&name==='肉体再構成')lifeHeal(b,e,5);
 if(n==='E029'&&name==='発火点'&&b.self.spark)return {fallback:find(e.def.phases[0].actions,'耐熱装甲')};
 if(n==='E030'&&name==='一斉攻撃')e.link=Math.max(0,(e.link??0)-4);
 if(n==='E031'&&name==='晶殻破砕'){if(e.vibration<10||e.mod!=='crystal')return {fallback:e.def.phases[0].endActions[1]};e.vibration-=10}
 if(n==='E032'&&name==='ダ・カーポ'){b.heal(e,30);addModifier(e,'damageTaken',2,999999,b.turn);e.repeats=(e.repeats??0)+1}
 if(n==='E034'||n==='E109'){
  if(name==='パレット・クロマティック')meta.fixed+=2*(debuffTypes(b.self)-(b.self.sombreActive?1:0))+(b.self.sombreActive?5:0);
  if(name==='色彩の奔流')meta.fixed+=debuffTypes(b.self);
  if(name==='最後の筆致'){meta.fixed+=2*(debuffTypes(b.self)-(b.self.sombreActive?1:0))+(b.self.sombreActive?5:0);e.completion=0}
  if(name==='歪んだ輪郭')b.heal(e,10*statues(b).filter(s=>s.hp).length)
 }
 if(n==='E110'||n==='E036'){
  let spend=name==='制圧射撃'?2:name==='集中砲火'?6:name==='終戦宣告'?(e.ammo?.length??0):0;
  if(name==='終戦宣告')e.loading=0;
  if(spend||['制圧射撃','集中砲火','終戦宣告'].includes(name)){
   meta.ammo=name==='制圧射撃'&&(e.ammo?.length??0)<spend?[]:e.ammo?.splice(0,spend)??[];
   if(name==='集中砲火'||name==='終戦宣告')meta.hits=meta.ammo.length;
   else if(!meta.ammo.length)meta.hits=0;
  }
  if(name==='貫徹射撃')meta.shieldFactor=2;
 }
 if(n==='E111'||n==='E038'){
  if(n==='E111'&&a.kind==='attack'&&aliveTerminal(b,'E113'))meta.fixed+=2;
  if(name==='情報収集')meta.fixed+=2*b.hand.length;
  if(name==='解答')meta.fixed+=3*(e.cardRecords?Object.keys(e.cardRecords).length:b.cardsPlayedThisTurn);
  if(name==='分析')meta.analysis=true;
  if(e.analysisNext&&a.kind==='attack'){meta.fixed+=2;e.analysisNext=false}
 }
 return meta
}
export function expansionHit(b,e,a,r,meta,hit){
 const n=id(e),name=a.name;
 if(meta.ammo){const types=hit===0&&meta.hits===1?meta.ammo:meta.ammo.slice(hit,hit+1);applyAmmo(b,types,b.self)}
 if(n==='E024'&&name==='掠め取る'&&r.hp)discardPenalty(b,e,1);
 if(n==='E028')lifeHeal(b,e,3);
 if(n==='E029'&&name==='発火点'&&r.hp)b.self.spark=3;
 if(n==='E030'&&name==='戦術妨害'&&r.hp)discardPenalty(b,e,1);
 if((n==='E111'||n==='E038'||n==='E039')&&r.hp){
  if(name==='記憶の抹消')discardPenalty(b,e,1);
  if(name==='思考の解体')discardPenalty(b,e,2);
  if(name==='思考の阻害')b.nextEnergyPenalty=1;
 }
}
export function expansionAfter(b,e,a,meta){
 const n=id(e),name=a.name;
 if(n==='E025'&&!b.inEndAction)e.lastTimeAction=name;
 if(n==='E033'){const leader=b.alive().find(x=>id(x)==='E030');if(leader)leader.link=Math.min(4,(leader.link??0)+1)}
 if((n==='E034'||n==='E109')&&name==='暗色の衝動'&&b.self.bluePigment>0&&b.self.redPigment>0)absorbSombre(b,b.self,true);
 if(n==='E111'&&meta.analysis)e.analysisNext=true;
 resolveSombre(b)
}
export function expansionPlayerCard(b,c){
 for(const e of b.alive())if(id(e)==='E111'){e.cardRecords??={};e.cardRecords[c.name]=(e.cardRecords[c.name]??0)+1}
}
export function expansionDamageFactor(b,target,attacker,card){
 if(id(target)==='E111'&&attacker===b.self&&card)return 1-Math.min(30,Math.max(0,(target.cardRecords?.[card]??1)-1)*10)/100;
 return 1
}
export function expansionHpFactor(b,a,oldBlock){
 if(id(a)==='E024'&&b.turn<=3&&oldBlock===0)return .5;
 if(id(a)==='E111'&&aliveTerminal(b,'E114'))return .8;
 return 1
}
export function expansionDrawPenalty(b){return b.alive().some(e=>id(e)==='E111')&&aliveTerminal(b,'E115')?1:0}
export function specialStatus(a){
 const s=[];
 if(a.bluePigment)s.push('青の顔料 '+a.bluePigment);
 if(a.redPigment)s.push('赤の顔料 '+a.redPigment);
 if(a.sombreActive)s.push('アンピュルシオン・ソンブル '+a.sombre+'/20');
 if(a.completion!==undefined)s.push('完成度 '+a.completion+'/6');
 if(a.loading!==undefined)s.push('装填 '+a.loading+'/3');
 if(a.ammo)s.push('弾丸 '+a.ammo.map(x=>({C207:'赤',C208:'黄',C209:'白'}[x])).join('')+' ('+a.ammo.length+')');
 if(a.link!==undefined)s.push('連携 '+a.link+'/4');
 return s
}
