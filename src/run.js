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
export function makeMap(r){const rng=seeded(r.seed^Math.imul(r.chapter,929));const middle=shuffled(['normal','elite','shop','library','normal'],rng);return [['normal'],...middle.map(x=>x==='normal'?['normal','elite']:x==='elite'?['elite','normal']:[x]),['rest'],['boss']]}
export function encounter(r,type){const seed=(r.seed+Math.imul((r.chapter-1)*20+r.node+1,0x9e3779b9)+(type==='elite'?31:type==='boss'?53:0))>>>0,rng=seeded(seed);const normal=r.chapter===1?['E001','E002','E018','E019']:['E002','E018','E019','E020','E021','E022'],elites=['E004','E009','E023'];
 const ids=type==='boss'?['E'+String(100+(r.chapter-1)*3+1+Math.floor(rng()*3))]:type==='elite'?[elites[Math.floor(rng()*elites.length)]]:Array.from({length:r.chapter===1?2:2+(rng()<.35?1:0)},()=>normal[Math.floor(rng()*normal.length)]);return {seed,ids,type,deckSlot:r.active}}
export function pack(cards,concept,rng=Math.random,n=3,owned=[],opts={}){const pool=cards.filter(c=>!c.generatedOnly&&!isCore(c));const result=[];for(let i=0;i<n;i++){const en=!opts.noEnchant&&(opts.rare&&i===n-1||rng()<(opts.single?.02:.03));const themed=rng()<.7;const allow=c=>(en||opts.single||[...owned,...result].filter(x=>x.id===c.id&&x.enchantment==='none').length<c.copyLimit)&&(!opts.distinct||!result.some(x=>x.id===c.id));let list=pool.filter(c=>allow(c)&&(!concept||(themed?c.tags.some(t=>t.includes(concept)):c.tags.includes('汎用'))));if(!list.length)list=pool.filter(c=>allow(c)&&(!concept||c.tags.includes('汎用')));if(!list.length&&opts.reward)list=pool.filter(allow);if(!list.length)break;const c=list[Math.floor(rng()*list.length)];result.push({id:c.id,enchantment:en?enchantKeys[Math.floor(rng()*enchantKeys.length)]:'none'})}return result}
// Each battle reward chooses one concept deterministically, independently of
// the player's active deck. Reloading a pending reward cannot reroll it.
export const rewardConcepts=['汎用','唯一','エーテル','振動','破裂','火傷','操作','要塞'];
export function rewardConcept(seed){return rewardConcepts[Math.floor(seeded(seed^0x6a19b)()*rewardConcepts.length)]}
export function claimRewardPack(r,cards){if(!r.rewards?.pack)return null;const concept=rewardConcept(r.rewards.seed);const items=pack(cards,concept,seeded(r.rewards.seed^34891),3,r.owned,{reward:true});addOwned(r,items);r.gold+=(3-items.length)*10;r.rewards.pack=false;return {concept,items}}
export function offerHard(r){r.hardOffer=shuffled(Array.from({length:12},(_,i)=>i+1).filter(n=>!r.hardSeen.includes(n)),seeded(r.seed^r.chapter*9137)).slice(0,3)}
export function chooseHard(r,n){if(!r.hardOffer?.includes(n))return false;r.hardships.player.push(n);r.hardships.enemy.push(...r.hardOffer.filter(x=>x!==n));r.hardSeen.push(...r.hardOffer);r.hardOffer=null;if(n===5){r.enemyOwned.push(...shuffled(enemyCards.map(x=>x.id).filter(id=>!r.enemyOwned.includes(id)),seeded(r.seed^r.chapter*283)).slice(0,3));r.equipAllowed=true}return true}
const drops={E001:'EC001',E002:'EC006',E004:'EC011',E009:'EC015',E018:'EC029',E019:'EC030',E020:'EC002',E021:'EC005',E022:'EC020',E023:'EC024',E101:'EC13',E102:'EC21',E103:'EC026',E104:'EC14',E105:'EC028',E106:'EC24'};
export function conclude(r,b){if(!r.pending)return r;const pending=r.pending,won=b.phase==='win';r.stats.battles++;r.stats.wins+=+won;for(const [id,n] of Object.entries(b.usage??{})){const x=r.stats.cards[id]??={uses:0,wins:0,battles:0};x.uses+=n}for(const id of new Set(currentDeck(r).map(x=>x.id))){const x=r.stats.cards[id]??={uses:0,wins:0,battles:0};x.battles++;x.wins+=+won}for(const id of pending.ids){const x=r.stats.enemies[id]??={battles:0,wins:0};x.battles++;x.wins+=+won}r.hp=b.self.hp;r.pending=null;if(!won){r.dead=true;return r}r.wins++;
 const boss=pending.type==='boss',elite=pending.type==='elite',final=boss&&r.chapter===2;
 r.gold+=boss?(final?0:150):elite?(r.chapter===1?100:150):(r.chapter===1?50:75);
 const rng=seeded(pending.seed^0x5a5a5a5a),last=b.lastDefeated?.def?.id??pending.ids.at(-1),raw=drops[last]??'EC001',id='EC'+raw.slice(2).padStart(3,'0');
 const rate=Math.min(1,(boss?1:elite?.5:.3)*(b.lastKillEnchant==='allure'?2:1));
 if(rng()<rate){if(final){try{const codex=JSON.parse(localStorage.getItem('sot-codex')||'[]');localStorage.setItem('sot-codex',JSON.stringify([...new Set([...codex,id])]))}catch{}r.finalDrop=id}else if(!r.enemyOwned.includes(id)){r.enemyOwned.push(id);r.equipAllowed=true;r.newDrop=id}}
 if(final){r.completed=true;r.rewards=null;return r}
 r.rewards={pack:!boss,core:boss,seed:pending.seed};if(boss){r.hp=100;r.edit=true;r.chapter++;r.node=0;r.map=makeMap(r);if(r.hard)offerHard(r)}else r.node++;return r
}
export function visit(r,kind,cards){r.room={kind,rerolls:0,used:false,seed:(r.seed^Math.imul(r.chapter*20+r.node,3389))>>>0};if(kind==='rest'){r.hp=Math.min(100,r.hp+30);r.equipAllowed=true;r.edit=true}if(kind==='shop')rerollShop(r,cards,true);if(kind==='library')rerollLibrary(r,true)}
export function rerollShop(r,cards,init=false){let x=r.room;if(!init){let cost=x.rerolls===0?0:25;if(r.gold<cost)return false;r.gold-=cost;x.rerolls++}x.singles=pack(cards,null,seeded(x.seed+x.rerolls*1049),5,r.owned,{single:true,distinct:true}).map(x=>({...x,sold:false}));return true}
export function rerollLibrary(r,init=false){let x=r.room;if(x.used)return false;if(!init){const cost=15*(x.rerolls+1);if(r.gold<cost)return false;r.gold-=cost;x.rerolls++}x.offers=shuffled(enchantKeys,seeded(x.seed+x.rerolls*1049)).slice(0,3);x.pick=null;return true}
