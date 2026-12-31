import {automaticDescription,displayDescription,ops,triggers,types} from './rules.js';
import {conceptTags,conceptPrefix,esc} from './presentation.js';
// Effect filters follow the structured program (including conditional branches),
// not just the concept tags or manually edited description.
const groups={
 draw:['ドロー',['draw','drawSame','nextDraw','coreGuard']],
 energy:['エネルギー増減',['energy','coreTrick']],
 ether:['エーテル獲得・消費',['ether','consumeEther','coreEther']],
 vibration:['振動・鳴動',['vibration','vibrationCount','burst','modulate','transferVibration','hitVibration','consumeVibration','coreTuning']],
 rupture:['破裂',['rupture','ruptureCount','ruptureLock','foxCurse']],
 burn:['火傷',['burn','burnTrigger','fireCoat','distributeBurn','coreLantern']],
 discard:['手札を捨てる・捨てられた時',['discard','discardLow','discardLowest','discardHighest','discardAttackPower']],
 cost:['コスト変化',['cost','costAll','ownCost','coreTrick']],
 block:['ブロック獲得・強化',['block','multiplyBlock','turnBlockBonus','coreGuard']],
 heal:['HP回復',['heal','coreEther']],
 power:['威力・ダメージ補正',['power','attackPower','turnDamageBonus','hpDamagePct','damageScale','coreSword','coreEther','coreTuning','coreLantern','coreTrick','discardAttackPower','discardLow']],
 counter:['反撃',['counter','coreGuard']],
 create:['生成・複製',['create','nextTurnCard','copyHighest']],
 exhaust:['使い切り',[]]
};
export const effectFilters=Object.fromEntries(Object.entries(groups).map(([k,[name]])=>[k,name]));
export const conceptChoices=cards=>[...new Set(cards.flatMap(c=>conceptTags(c.tags)))];
const norm=s=>String(s??'').normalize('NFKC').toLowerCase();
function flatten(list){return list.flatMap(a=>a.op==='if'?[a,...flatten(a.then??[]),...flatten(a.else??[])]:[a])}
export function cardSearchEntry(c,names={}){
 const actions=c.program.flatMap(t=>flatten(t.actions)),keys=new Set(actions.map(a=>a.op)),hasOp=k=>groups[k][1].some(x=>keys.has(x));
 const effects=new Set(Object.keys(groups).filter(hasOp));
 if(c.draw>0)effects.add('draw');if(c.energy>0)effects.add('energy');if(c.type==='defense'&&c.basePower>0)effects.add('block');
 if(c.uniqueCostDelta)effects.add('cost');if(c.exhaust)effects.add('exhaust');
 if(c.program.some(t=>t.trigger==='onDiscard'))effects.add('discard');
 const text=norm([c.id,c.name,types[c.type],...conceptTags(c.tags),...actions.map(a=>ops[a.op]),...c.program.map(t=>triggers[t.trigger]),...Array.from(effects,k=>effectFilters[k]),automaticDescription(c,names),displayDescription(c,names),effects.has('draw')?'カードを引く':'',effects.has('energy')?'エネルギー回復':'',effects.has('vibration')?'振動爆発':'',c.exhaust?'消滅 使い切り':''].join(' '));
 return {card:c,concepts:conceptTags(c.tags),effects,text};
}
export function makeCardSearch(cards){const names=Object.fromEntries(cards.map(c=>[c.id,c.name]));return new Map(cards.map(c=>[c.id,cardSearchEntry(c,names)]))}
export function matchesCard(entry,{query='',concept='',effect=''}={}){
 if(!entry)return false;
 return (!concept||entry.concepts.includes(concept))&&(!effect||entry.effects.has(effect))&&norm(query).trim().split(/\s+/).filter(Boolean).every(word=>entry.text.includes(word));
}
export function filterPanel(cards,prefix){
 const options=(items,empty)=>'<option value="">'+empty+'</option>'+items.map(([v,t])=>'<option value="'+esc(v)+'">'+esc(t)+'</option>').join('');
 return '<section class="cardFilters" aria-label="カード検索"><label>カード検索 <input id="'+prefix+'Query" type="search" placeholder="名前・効果（例：ドロー）"></label><div class="filterRow"><select id="'+prefix+'Concept" aria-label="コンセプト">'+options(conceptChoices(cards).map(t=>[t,conceptPrefix([t])+' '+t]),'全コンセプト')+'</select><select id="'+prefix+'Effect" aria-label="効果">'+options(Object.entries(effectFilters),'全効果')+'</select></div><div id="'+prefix+'Count" class="filterCount" role="status"></div></section>';
}
export function readFilter(prefix){const get=s=>document.getElementById(prefix+s)?.value??'';return {query:get('Query'),concept:get('Concept'),effect:get('Effect')}}
export function clearFilter(prefix){for(const key of ['Query','Concept','Effect']){const el=document.getElementById(prefix+key);if(el)el.value=''}}
export function filterChoices(items,selected,index,criteria){return items.filter(x=>String(x.value)===String(selected)||matchesCard(index.get(x.cardId),criteria))}
export function updateFilteredOptions(slots,items,index,criteria,count){
 const found=items.filter(x=>matchesCard(index.get(x.cardId),criteria)).length;
 for(const slot of slots){const current=slot.value;const list=filterChoices(items,current,index,criteria);slot.innerHTML=list.map(x=>'<option value="'+esc(x.value)+'">'+esc(x.label)+(String(x.value)===String(current)&&!matchesCard(index.get(x.cardId),criteria)?'（選択中）':'')+'</option>').join('');slot.value=current}
 if(count)count.textContent=found+' / '+items.length+' 枚'+(found<items.length?' · 選択済みカードは保持':'');
}
