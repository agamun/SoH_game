import {enchantments} from './enchantments.js';
import {enemyCards} from './enemy-cards.js';
export const RUN_KEY='sot-beta-run-v2';
export const starter=['C001','C002','C003','C004','C005','C006','C007','C008','C009','C010'];
export const seeded=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
export const shuffled=(items,rng)=>{const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export const enchantKeys=Object.keys(enchantments).filter(x=>x!=='none');
export const isCore=c=>c.tags.some(t=>t.includes('コア'));
export function freshRun(name='LANnet',seed=Date.now()>>>0,cards=[],hard=false){
 const r={version:2,name:String(name).slice(0,40),seed,hp:100,gold:50,chapter:1,wins:0,node:0,serial:10,active:0,decks:[starter.map((_,i)=>i+1),starter.map((_,i)=>i+1)],owned:starter.map((id,i)=>({uid:i+1,id,enchantment:'none'})),equipment:[],enemyOwned:[],pending:null,rewards:null,room:null,edit:true,hard,hardships:{player:[],enemy:[]},hardSeen:[],hardOffer:null,stats:{battles:0,wins:0,cards:{},enemies:{}}};
 addOwned(r,pack(cards,null,seeded(seed^1829),5,r.owned,{noEnchant:true}));if(hard)offerHard(r);r.map=makeMap(r);return r
}
export function addOwned(r,items){for(const x of items)r.owned.push({...x,uid:++r.serial})}
export const currentDeck=r=>r.decks[r.active].map(uid=>r.owned.find(x=>x.uid===uid)).filter(Boolean);
export function saveRun(r){localStorage.setItem(RUN_KEY,JSON.stringify(r))}
export function loadRun(){try{const r=JSON.parse(localStorage.getItem(RUN_KEY));return r?.version===2&&Array.isArray(r.decks)?r:null}catch{return null}}
export function validateDeck(deck,cards){if(deck.length!==10)return 'デッキは10枚必要';if(deck.filter(x=>x.enchantment!=='none').length>3)return 'エンチャントは最大3枚';if(deck.some(x=>!x)||new Set(deck.filter(x=>x.uid).map(x=>x.uid)).size<deck.filter(x=>x.uid).length)return '同じ所持個体を重複編成できません';for(const x of deck){const c=cards.find(y=>y.id===x.id);if(!c||c.generatedOnly)return '使用できないカード';if(deck.filter(y=>cards.find(a=>a.id===y.id)?.name===c.name).length>c.copyLimit)return c.name+'：採用上限超過';if(!Object.hasOwn(enchantments,x.enchantment))return '不明なエンチャント'}return ''}
export const routes={
 gallery:{name:'画廊',boss:'E109',bossName:'完成されざる傑作',description:'顔料・状態異常。彫像を無力化して完成度の上昇を阻止。',normal:['E034','E035'],elite:['E028','E029','E031']},
 arsenal:{name:'兵器工廠',boss:'E110',bossName:'終戦を知らぬ者',description:'弾丸・火傷・烈火。ターン終了前に敵のブロックを削る。',normal:['E036','E037'],elite:['E023','E026','E027','E031']},
 archive:{name:'記録保管庫',boss:'E111',bossName:'全知を望んだ者',description:'手札・行動記録。記録端末を選択的に撃破する。',normal:['E038','E039'],elite:['E025','E030','E032']}
};
export function chooseRoute(r,key){if(r.chapter!==3||r.route||!Object.hasOwn(routes,key)||r.pending||r.room||r.rewards)return false;r.route=key;r.node=0;r.map=makeMap(r);return true}
export function makeMap(r){
 const rng=seeded(r.seed^Math.imul(r.chapter,929));
 const middle=shuffled([['normal','elite','shop'],['normal','elite','library'],['normal','elite','rest'],['normal','shop','library'],['normal','elite',rng()<.5?'shop':'library']],rng);
 return [['normal'],...middle,['rest'],['boss']]
}
export function encounter(r,type,node=r.node){
 const seed=(r.seed+Math.imul((r.chapter-1)*20+node+1,0x9e3779b9)+(type==='elite'?31:type==='boss'?53:0))>>>0,rng=seeded(seed),pick=xs=>xs[Math.floor(rng()*xs.length)];
 const route=routes[r.route],normal=r.chapter===1?['E001','E002','E018','E019']:['E002','E018','E019','E020','E021','E022'],elites=r.chapter===1?['E004','E009','E024','E025']:r.chapter===2?['E023','E026','E027','E028','E029','E030']:route?.elite??['E031','E032'];
 let ids;
 if(type==='boss')ids=[r.chapter===3?(route?.boss??'E109'):'E'+String(100+(r.chapter-1)*3+1+Math.floor(rng()*3))];
 else if(type==='elite'){ids=[pick(elites)];if(ids[0]==='E030')ids.push('E033','E033')}
 else if(r.chapter===3&&route)ids=[pick(route.normal),...Array.from({length:1+(rng()<.35?1:0)},()=>pick([...route.normal,...normal]))];
 else ids=Array.from({length:r.chapter===1?2:2+(rng()<.35?1:0)},()=>pick(normal));
 return {seed,ids,type,deckSlot:r.active}
}
export function scaledEnemy(e,chapter){if(!e||chapter!==3||!(/^E00[1249]$|^E01[89]$|^E02[0-9]$|^E030$|^E033$/.test(e.id)))return e;return {...e,hp:Math.floor(e.hp*1.2),phases:e.phases.map(p=>({...p,actions:p.actions.map(scaleAction),endActions:p.endActions.map(scaleAction)}))}}
const scaleAction=a=>a.kind==='attack'&&typeof a.power==='number'&&a.powerMode==='flat'?{...a,power:Math.floor(a.power*1.1)}:a;
export function pack(cards,concept,rng=Math.random,n=3,owned=[],opts={}){const pool=cards.filter(c=>!c.generatedOnly&&!isCore(c));const result=[];for(let i=0;i<n;i++){const en=!opts.noEnchant&&(opts.rare&&i===n-1||rng()<(opts.rare?.20:opts.single?.02:.03));const themed=rng()<.7;const allow=c=>(en||opts.single||[...owned,...result].filter(x=>x.id===c.id&&x.enchantment==='none').length<c.copyLimit)&&(!opts.distinct||!result.some(x=>x.id===c.id));let list=pool.filter(c=>allow(c)&&(!concept||(themed?c.tags.some(t=>t.includes(concept)):c.tags.includes('汎用'))));if(!list.length)list=pool.filter(c=>allow(c)&&(!concept||c.tags.includes('汎用')));if(!list.length&&opts.reward)list=pool.filter(allow);if(!list.length)break;const c=list[Math.floor(rng()*list.length)];result.push({id:c.id,enchantment:en?enchantKeys[Math.floor(rng()*enchantKeys.length)]:'none'})}return result}
// Each battle reward chooses one concept deterministically, independently of
// the player's active deck. Reloading a pending reward cannot reroll it.
export const rewardConcepts=['汎用','唯一','エーテル','振動','破裂','火傷','操作','要塞','弾丸'];
export function rewardConcept(seed){return rewardConcepts[Math.floor(seeded(seed^0x6a19b)()*rewardConcepts.length)]}
export function claimRewardPack(r,cards){if(!r.rewards?.pack)return null;const concept=rewardConcept(r.rewards.seed);const items=pack(cards,concept,seeded(r.rewards.seed^34891),3,r.owned,{reward:true});addOwned(r,items);r.gold+=(3-items.length)*10;r.rewards.pack=false;return {concept,items}}
export function offerHard(r){r.hardOffer=shuffled(Array.from({length:12},(_,i)=>i+1).filter(n=>!r.hardSeen.includes(n)),seeded(r.seed^r.chapter*9137)).slice(0,3)}
export function chooseHard(r,n){if(!r.hardOffer?.includes(n))return false;r.hardships.player.push(n);r.hardships.enemy.push(...r.hardOffer.filter(x=>x!==n));r.hardSeen.push(...r.hardOffer);r.hardOffer=null;if(n===5){r.enemyOwned.push(...shuffled(enemyCards.map(x=>x.id).filter(id=>!r.enemyOwned.includes(id)),seeded(r.seed^r.chapter*283)).slice(0,3));r.equipAllowed=true}return true}
export const drops={E001:['EC001'],E002:['EC006'],E004:['EC003','EC011','EC013'],E009:['EC016','EC015'],E018:['EC029'],E019:['EC030'],E020:['EC002'],E021:['EC005'],E022:['EC020'],E023:['EC024'],E024:['EC025','EC007'],E025:['EC004'],E026:['EC017','EC010'],E027:['EC019','EC009'],E028:['EC008'],E029:['EC022'],E030:['EC018','EC012'],E031:['EC023'],E032:['EC027'],E034:['EC022'],E035:['EC012'],E036:['EC032'],E037:['EC033'],E038:['EC018'],E039:['EC015'],E101:['EC031'],E102:['EC021'],E103:['EC026'],E104:['EC014'],E105:['EC028'],E106:['EC024']};
export const rewardForEnemy=id=>drops[id]??[];
function awardEnemy(r,id){if(!id||r.enemyOwned.includes(id))return false;r.enemyOwned.push(id);r.equipAllowed=true;r.newDrop=id;try{const codex=JSON.parse(localStorage.getItem('sot-codex')||'[]');localStorage.setItem('sot-codex',JSON.stringify([...new Set([...codex,id])]))}catch{}return true}
export function claimEnemyReward(r,id){if(!r.rewards?.enemy?.includes(id))return false;if(!awardEnemy(r,id))return false;r.rewards.enemy=[];return true}
export function conclude(r,b){if(!r.pending)return r;const pending=r.pending,won=b.phase==='win';r.stats.battles++;r.stats.wins+=+won;for(const [id,n] of Object.entries(b.usage??{})){const x=r.stats.cards[id]??={uses:0,wins:0,battles:0};x.uses+=n}for(const id of new Set(currentDeck(r).map(x=>x.id))){const x=r.stats.cards[id]??={uses:0,wins:0,battles:0};x.battles++;x.wins+=+won}for(const id of pending.ids){const x=r.stats.enemies[id]??={battles:0,wins:0};x.battles++;x.wins+=+won}r.hp=b.self.hp;r.pending=null;if(!won){r.dead=true;return r}r.wins++;
 const boss=pending.type==='boss',elite=pending.type==='elite',final=boss&&r.chapter===3;
 r.gold+=boss?(final?0:150):elite?([100,150,200][r.chapter-1]??200):([50,75,100][r.chapter-1]??100);
 const rng=seeded(pending.seed^0x5a5a5a5a),last=b.lastDefeated?.def?.id??pending.ids.at(-1);
 const candidates=rewardForEnemy(boss||elite?pending.ids[0]:last).filter(id=>!r.enemyOwned.includes(id));
 r.newDrop=null;
 if(final){r.finalBoss=pending.ids[0];try{const won=JSON.parse(localStorage.getItem('sot-boss-codex')||'[]');localStorage.setItem('sot-boss-codex',JSON.stringify([...new Set([...won,r.finalBoss])]))}catch{}r.completed=true;r.rewards=null;return r}
 if(boss&&candidates.length)awardEnemy(r,candidates[0]);
 if(!boss&&!elite&&candidates.length&&rng()<Math.min(1,.3*(b.lastKillEnchant==='allure'?2:1)))awardEnemy(r,candidates[Math.floor(rng()*candidates.length)]);
 if(elite&&!candidates.length)r.gold+=25;
 r.rewards={pack:!boss,core:boss,seed:pending.seed,enemy:elite?candidates:[]};
 if(boss){r.hp=100;r.edit=true;r.chapter++;r.node=0;if(r.chapter===3)r.route=null;r.map=makeMap(r);if(r.hard)offerHard(r)}else r.node++;return r
}
export const packNames={random:'黄昏の残片',rare:'黄昏の秘宝','汎用':'戦技の系譜','唯一':'孤高の証明','エーテル':'蒼穹の脈動','振動':'共鳴する鋼','破裂':'崩壊の予兆','火傷':'残火の追憶','操作':'忘却の代償','要塞':'不落の城壁','弾丸':'硝煙の残響'};
export function prepareRest(r){const x=r.room;if(x.services)return;x.services={heal:!!x.used,therapy:!!x.used,enemy:!!x.used};x.enemyOffers=shuffled(enemyCards.filter(e=>e.kind==='passive'&&!r.enemyOwned.includes(e.id)).map(e=>e.id),seeded(x.seed)).slice(0,3);delete x.offers;delete x.pick}
export function visit(r,kind,cards){r.room={kind,rerolls:0,used:false,seed:(r.seed^Math.imul(r.chapter*20+r.node,3389))>>>0};if(kind==='rest'){r.equipAllowed=true;r.edit=true;prepareRest(r)}if(kind==='shop')rerollShop(r,cards,true);if(kind==='library')rerollLibrary(r,true)}
export function restAction(r,action,value,cards){const x=r.room;if(x?.kind!=='rest')return false;prepareRest(r);if(x.services[action]||!Object.hasOwn(x.services,action))return false;if(action==='heal'){if(r.hp>=100)return false;r.hp=Math.min(100,r.hp+30)}else if(action==='therapy'){if(r.gold<75||r.hp>=100)return false;r.gold-=75;r.hp=Math.min(100,r.hp+40)}else if(action==='enemy'){if(r.gold<200||!x.enemyOffers.includes(value)||!awardEnemy(r,value))return false;r.gold-=200}x.services[action]=true;return true}
export function rerollShop(r,cards,init=false){const x=r.room;if(x?.kind!=='shop')return false;if(!init){if(r.gold<25)return false;r.gold-=25;x.rerolls++}const rng=seeded(x.seed+x.rerolls*1049);x.packs=[{kind:'random',cost:50,sold:false},...shuffled(rewardConcepts,rng).slice(0,3).map(concept=>({kind:'concept',concept,cost:100,sold:false}))];if(rng()<[.05,.10,.15][r.chapter-1])x.packs[1+Math.floor(rng()*3)]={kind:'rare',cost:300,sold:false};x.singles=shuffled(cards.filter(c=>!c.generatedOnly&&!isCore(c)&&r.owned.filter(y=>y.id===c.id&&y.enchantment==='none').length<c.copyLimit),rng).slice(0,5).map(c=>({id:c.id,enchantment:'none',sold:false}));return true}
export function buyPack(r,cards,index){const x=r.room,p=x?.packs?.[index];if(x?.kind!=='shop'||!p||p.sold||r.gold<p.cost)return null;const n=p.kind==='rare'?3:5,items=pack(cards,p.concept??null,seeded(x.seed+(x.purchases||0)*173+9371+x.rerolls*1049),n,r.owned,{rare:p.kind==='rare',noEnchant:p.kind!=='rare'});if(items.length!==n)return null;x.purchases=(x.purchases||0)+1;p.sold=true;r.gold-=p.cost;addOwned(r,items);return {items,name:packNames[p.concept??p.kind]}}
export function rerollLibrary(r,init=false){let x=r.room;if(x.used)return false;if(!init){const cost=15*(x.rerolls+1);if(r.gold<cost)return false;r.gold-=cost;x.rerolls++}x.offers=shuffled(enchantKeys,seeded(x.seed+x.rerolls*1049)).slice(0,3);x.pick=null;return true}
