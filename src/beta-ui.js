import {esc,handCardFace,cardView} from './presentation.js';
import {attackLabel} from './enemy-rules.js';
import {costDelta,transformCard} from './enchantments.js';
export function forecastModel(e){
 const t=Math.max(0,Number(e.t)||0),period=Math.max(.001,Number(e.period)||t||1),attack=e.plan?.kind==='attack',stun=e.stun>0;
 return {seconds:t,remaining:Math.min(100,t/period*100),urgent:!!(e.hp&&attack&&!stun&&t<=3),attack,stun};
}
// Read-only preview: do not call bossBefore, which consumes ki.
export function swordWarning(e){
 if(e.def?.id!=='E101'||!e.hp||e.stun>0)return '';
 if(['皐月一閃','殺気一閃'].includes(e.plan?.name))return 'planned';
 return (e.ki??0)>=30?'charged':'';
}
export function enemyActionLabel(e,a){
 if(['終戦宣告','集中砲火'].includes(a?.name))return '威力 '+a.power+' × '+Math.min(a.name==='集中砲火'?6:12,e?.ammo?.length??0)+'（現在の弾丸）';
 if(a?.kind==='defense'&&typeof a.power==='number'&&(e?.def?.blockGainPct??100)!==100)return '盾 '+Math.floor(a.power*e.def.blockGainPct/100)+'（獲得補正込み）';
 return attackLabel(a);
}
export function forecastLabel(e){
 if(e.finaleReduction&&e.plan?.name==='フィナーレ')return Math.max(0,e.plan.power-e.finaleReduction)+'% × '+e.plan.hits;
 if(e.def?.id==='E101'&&['皐月一閃','殺気一閃'].includes(e.plan?.name))return '威力 '+(e.plan.power+(e.ki??0))+' × '+e.plan.hits+'（練気込み）';
 return enemyActionLabel(e,e.plan);
}
export function forecastMarkup(e,i){
 const m=forecastModel(e);
 const label=forecastLabel(e),warning=swordWarning(e);
 return '<button class="forecast '+(m.urgent?'forecast-urgent ':'')+(m.attack?'forecast-attack':'forecast-action')+(warning?' forecast-sword forecast-sword-'+warning:'')+'" data-info="'+i+'" aria-haspopup="dialog" aria-label="'+esc(e.name??'敵')+'の行動・能力の詳細">'+(warning?'<span class="sword-warning">'+(warning==='planned'?'⚠ 一閃・強力な攻撃':'⚠ 練気30以上・一閃に注意')+'</span>':'')+'<span class="forecast-heading"><span class="forecast-name">'+esc(e.plan?.name??'待機')+' · '+esc(label)+(e.bellFlip?' · 反転':'')+'</span><span class="forecast-detail">ⓘ 詳細</span></span><span class="forecast-clock"><span>'+(m.stun?'混乱中':m.attack?'攻撃まで':'行動まで')+'</span><strong>'+(m.stun?e.stun.toFixed(1):m.seconds.toFixed(1))+' 秒</strong></span><span class="forecast-track"><i style="width:'+m.remaining+'%"></i></span></button>';
}
export function deckCard(c,entry={},unique=false,names={}){
 const enchantment=entry.enchantment??'none',v=transformCard(c,enchantment);
 return handCardFace(cardView(v,{names,enchantment,cost:Math.max(0,c.cost+costDelta(enchantment)+(unique?(c.uniqueCostDelta??0):0)),unique}));
}
export function pocketMarkup(items,slot){
 return '<div class="leather-pockets" aria-label="装備エネミーカード3枠">'+Array.from({length:3},(_,i)=>'<div class="leather-pocket">'+(items[i]?slot(items[i],i):'<span class="pocket-empty">空き</span>')+'<span class="pocket-seam" aria-hidden="true"></span></div>').join('')+'</div>';
}

export function enemyDetailMarkup(e,end=null){
 const m=forecastModel(e),phase=e.def.phases[e.phaseIndex]?.name??'通常';
 const label=forecastLabel(e),warning=swordWarning(e);
 return '<aside class="enemy-detail" role="dialog" aria-modal="true" aria-label="'+esc(e.name)+'の詳細"><div class="enemy-detail-head"><h2>'+esc(e.name)+'</h2><button data-action="close" class="primary">閉じる</button></div><div class="enemy-detail-stats"><div><small>HP</small><strong>'+e.hp+' / '+e.maxHp+'</strong></div><div><small>混乱耐性</small><strong>'+e.st+' / '+e.maxSt+'</strong></div><div><small>ブロック</small><strong>'+e.block+(e.blockLimit?' / '+e.blockLimit:'')+'</strong></div></div><section><h3>現在の行動予告</h3><p>'+esc(phase)+'：'+esc(e.plan?.name??'待機')+' · '+esc(label)+(e.bellFlip?' · 反転':'')+'</p><p>'+(m.stun?'混乱 '+e.stun.toFixed(1)+' 秒':m.seconds.toFixed(1)+' 秒後に行動')+'</p>'+(warning?'<p class="sword-warning">'+(warning==='planned'?'一閃の表示威力は現在の練気込み。ブロックや補正適用前の値です。':'現在の行動後、一閃が選択される可能性があります。')+'</p>':'')+'</section>'+(end?'<section><h3>ターン終了時行動</h3><p>'+esc(end.name)+' · '+esc(enemyActionLabel(e,end))+'</p></section>':'')+'<section><h3>固有パッシブ</h3><p>'+esc(e.def.passiveText||'なし')+'</p><p>'+esc(e.def.immune?'混乱無効。':'混乱中は通常行動をスキップ。')+'</p></section><small>詳細を開いている間、戦闘時間は停止します。</small></aside>';
}
