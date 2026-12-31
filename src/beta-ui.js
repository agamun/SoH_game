import {esc,handCardFace,cardView} from './presentation.js';
import {attackLabel} from './enemy-rules.js';
import {costDelta,transformCard} from './enchantments.js';
export function forecastModel(e){
 const t=Math.max(0,Number(e.t)||0),period=Math.max(.001,Number(e.period)||t||1),attack=e.plan?.kind==='attack',stun=e.stun>0;
 return {seconds:t,remaining:Math.min(100,t/period*100),urgent:!!(e.hp&&attack&&!stun&&t<=3),attack,stun};
}
export function forecastMarkup(e,i){
 const m=forecastModel(e);
 const label=e.finaleReduction&&e.plan?.name==='フィナーレ'?Math.max(0,e.plan.power-e.finaleReduction)+'% × '+e.plan.hits:attackLabel(e.plan);
 return '<button class="forecast '+(m.urgent?'forecast-urgent ':'')+(m.attack?'forecast-attack':'forecast-action')+'" data-info="'+i+'"><span class="forecast-name">'+esc(e.plan?.name??'待機')+' · '+esc(label)+(e.bellFlip?' · 反転':'')+'</span><span class="forecast-clock"><span>'+(m.stun?'混乱中':m.attack?'攻撃まで':'行動まで')+'</span><strong>'+(m.stun?e.stun.toFixed(1):m.seconds.toFixed(1))+' 秒</strong></span><span class="forecast-track"><i style="width:'+m.remaining+'%"></i></span></button>';
}
export function deckCard(c,entry={},unique=false,names={}){
 const enchantment=entry.enchantment??'none',v=transformCard(c,enchantment);
 return handCardFace(cardView(v,{names,enchantment,cost:Math.max(0,c.cost+costDelta(enchantment)+(unique?(c.uniqueCostDelta??0):0)),unique}));
}
export function pocketMarkup(items,slot){
 return '<div class="leather-pockets" aria-label="装備エネミーカード3枠">'+Array.from({length:3},(_,i)=>'<div class="leather-pocket">'+(items[i]?slot(items[i],i):'<span class="pocket-empty">空き</span>')+'<span class="pocket-seam" aria-hidden="true"></span></div>').join('')+'</div>';
}
