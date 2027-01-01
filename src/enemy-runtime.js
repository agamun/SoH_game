import {expansionPlan,randomDebuff,generateAmmo} from './expansion.js';
import {bossPlan,gainStatus} from './beta-combat.js';
import {newEnemy,newAction} from './enemy-rules.js';
const lim=(n,l=0,h=999999)=>Math.min(h,Math.max(l,Math.floor(Number.isFinite(n)?n:0)));
export const legacyEnemies=[{...newEnemy(),id:'E001',name:'シャドウ',hp:25,stagger:15,phases:[{name:'通常',threshold:100,mode:'fixed',actions:[{...newAction(),power:12,period:14}],endActions:[{...newAction(),power:12,period:14}]}]},{...newEnemy(),id:'E002',name:'重装構成員',hp:45,stagger:25,block:10,phases:[{name:'通常',threshold:100,mode:'fixed',actions:[{...newAction(),power:8,period:18}],endActions:[{...newAction(),power:8,period:18}]}]}];
export function enemyActor(def){const a={name:def.name,hp:def.hp,maxHp:def.hp,st:def.stagger,maxSt:def.stagger,block:def.block,burn:0,rupture:0,ruptureCount:0,vibration:0,vibrationCount:0,mod:'none',stun:0,def,phaseIndex:0,highestThreshold:0,index:0,endIndex:0,plan:null,t:0,period:0,attack:0,absorbed:0,buffs:[]};if(def.blockLimit!==undefined||def.blockGainPct!==undefined){a.blockLimit=def.blockLimit??999999;a.blockGainPct=def.blockGainPct??100;let block=lim(a.block,0,a.blockLimit);Object.defineProperty(a,'block',{enumerable:true,get(){return block},set(value){const gain=value-block;block=lim(gain>0?block+Math.floor(gain*a.blockGainPct/100):value,0,a.blockLimit)}})}return a}
function value(b,e,v,ctx={}){
 if(typeof v==='number')return v;
 if(v?.stat){const who=v.target==='self'?e:v.target==='player'?b.self:ctx.attacker??b.self;switch(v.stat){case'hpPct':return who.maxHp?Math.floor(who.hp/who.maxHp*100):0;case'turn':return b.turn;case'allyCount':return b.alive().filter(a=>a!==e).length;case'phase':return e.phaseIndex+1;case'absorbed':return e.absorbed;case'hitIndex':return ctx.hitIndex??0;case'damage':return ctx.damage??0;default:return who[v.stat]??0}}
 const l=value(b,e,v?.left,ctx);if(v?.math==='floor')return Math.floor(l);const r=value(b,e,v?.right,ctx);return lim(v?.math==='+'?l+r:v?.math==='-'?l-r:v?.math==='*'?l*r:r?l/r:0,-999999,999999)
}
export function enemyCondition(b,e,c,ctx={}){if(!c)return true;if(c.logic)return c.logic==='and'?c.items.every(v=>enemyCondition(b,e,v,ctx)):c.items.some(v=>enemyCondition(b,e,v,ctx));const l=value(b,e,c.left,ctx),r=value(b,e,c.right,ctx);return c.cmp==='=='?l===r:c.cmp==='!='?l!==r:c.cmp==='>='?l>=r:c.cmp==='<='?l<=r:c.cmp==='>'?l>r:l<r}
export function powerOf(b,e,a){const n=value(b,e,a.power);return a.powerMode==='percent'?Math.floor(b.self.maxHp*n/100):n}
export function updatePhase(b,e){let selected=e.highestThreshold;for(let i=selected+1;i<e.def.phases.length;i++)if(e.hp*100/e.maxHp<=e.def.phases[i].threshold)selected=i;if(selected!==e.highestThreshold){e.highestThreshold=selected;e.phaseIndex=selected;e.index=e.endIndex=0;b.note(e.name+'：'+e.def.phases[selected].name)}}
export function planEnemy(b,e,end=false){updatePhase(b,e);const p=e.def.phases[e.phaseIndex],list=end?p.endActions:p.actions;const cursor=end?'endIndex':'index';let a=expansionPlan(b,e,end,list);if(a!==undefined){}else if(/^E10[1-6]$/.test(e.def.id)){a=bossPlan(b,e,end,list)}else if(p.mode==='random'){const eligible=list.filter(x=>enemyCondition(b,e,x.condition));a=eligible.length?eligible[Math.floor(b.rng()*eligible.length)]:null;}else if(p.mode==='priority')a=list.find(x=>enemyCondition(b,e,x.condition))??null;else for(let j=0;j<list.length;j++){const i=(e[cursor]+j)%list.length;if(enemyCondition(b,e,list[i].condition)){a=list[i];e[cursor]=(i+1)%list.length;break}}
 if(end)return a;
 e.plan=a;e.period=a?.period??14;e.t=e.period;e.attack=a?.kind==='attack'?powerOf(b,e,a):0;return a
}
export function modifier(a,key){return (a.buffs??[]).filter(x=>x.key===key).reduce((n,x)=>n+x.amount,0)}
export function addModifier(a,key,amount,duration,turn){(a.buffs??=[]).push({key,amount,expires:turn+duration-1});}
export function enemyPassive(b,e,event,ctx={}){if(!e?.def)return;const key=e.uid+':'+event;b.passiveStack??=new Set();if(b.passiveStack.has(key)||b.budget<=0)return;b.passiveStack.add(key);try{for(const p of e.def.passives)if(p.trigger===event)enemyEffects(b,e,p.effects,ctx)}finally{b.passiveStack.delete(key)}}
function targets(b,e,t,ctx){const friends=b.alive().filter(a=>a!==e);return t==='self'?[e]:t==='player'?[b.self]:t==='attacker'?[ctx.attacker??b.self]:t==='allies'?friends:t==='randomAlly'&&friends.length?[friends[Math.floor(b.rng()*friends.length)]]:[]}
export function enemyEffects(b,e,effects,ctx={}){
 for(const x of effects){if(--b.budget<0)return;if(x.op==='if'){enemyEffects(b,e,enemyCondition(b,e,x.condition,ctx)?x.then:x.else,ctx);continue}
  const n=value(b,e,x.amount??0,ctx);if(x.op==='phase'){e.phaseIndex=lim(n-1,0,e.def.phases.length-1);e.index=e.endIndex=0;continue}
  if(x.op==='summon'){for(let i=0;i<lim(n,0,8)&&b.alive().length<8&&b.enemies.length<64;i++)b.spawnEnemy(x.enemyId);continue}
  if(x.op==='absorb'){for(const a of targets(b,e,x.target,ctx)){if(a===e||a===b.self||!a.hp)continue;e.absorbed++;a.hp=0;for(const s of ['burn','rupture','ruptureCount','vibration','vibrationCount'])e[s]+=a[s];e.hp=Math.min(e.maxHp,e.hp+healAmount(e,Math.max(0,n)))}continue}
  for(const a of targets(b,e,x.target,ctx)){
   if(x.op==='revive'){a.hp=Math.max(1,Math.min(a.maxHp,n||a.maxHp));continue}if(!a.hp)continue;
   switch(x.op){case'damage':b.damage(a,n,false,e.name,e);break;case'block':a.block=lim(a.block+n);break;case'heal':a.hp=Math.min(a.maxHp,a.hp+healAmount(a,Math.max(0,n)));break;case'hpLoss':a.hp=Math.max(0,a.hp-Math.max(0,n));if(!a.hp)enemyPassive(b,a,'onDefeat',{attacker:e});break;
   case'bluePigment':case'redPigment':gainStatus(a,x.op,n);break;case'randomDebuff':randomDebuff(b,a,n);break;case'ammoGenerate':generateAmmo(b,n,a);break;case'burn':b.applyBurn(a,n);break;case'rupture':case'ruptureCount':case'vibration':case'vibrationCount':if(['rupture','vibration'].includes(x.op)&&effects.some(y=>y.op===x.op+'Count'&&y.target===x.target))a[x.op]=lim(a[x.op]+n,0,9999);else gainStatus(a,x.op,n);if(x.op==='rupture'&&a.spark&&n>0)b.applyBurn(a,1);if(x.op==='ruptureCount'&&!a.ruptureCount)a.rupture=0;if(x.op==='vibrationCount'&&!a.vibrationCount){a.vibration=0;a.mod='none'}break;
   case'burst':for(let j=0;j<lim(n,0,30)&&a.hp;j++)b.burst(a);break;case'modulate':if(a.vibrationCount)a.mod=x.mode;break;
   case'energy':if(a===b.self)a.energy=lim(a.energy+n,0,999);break;case'draw':if(a===b.self)b.draw(n);break;case'discardRandom':if(a===b.self){for(let j=0;j<lim(n,0,30)&&b.hand.length;j++)b.discard(b.hand[Math.floor(b.rng()*b.hand.length)],e);}break;
   case'hpReduction':{const source=e.uid+':'+(x.source??'armor');a.buffs=(a.buffs??[]).filter(y=>y.source!==source);a.buffs.push({key:'hpReduction',amount:n,expires:b.turn+x.duration-1,source,untilStagger:x.untilStagger!==false});break}case'damageBonus':case'damageTaken':case'damageTakenPct':case'damageDealtPct':addModifier(a,x.op,n,x.duration,b.turn);break}
  }
 }
}
export function healAmount(a,n){return a.burn?Math.floor(n*(100-(a.def?.fireHealReduction??0))/100):n}
