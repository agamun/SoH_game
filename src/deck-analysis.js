import {costDelta,effectAmount,transformCard} from './enchantments.js';
import {deckUnique} from './rules.js';
import {esc} from './presentation.js';

// Nominal gains from one use of each original deck card. Conditional figures
// count sources, not a speculative probability or guaranteed resource amount.
export function analyzeDeck(deck,cards){
 const defs=deck.map(x=>cards.find(c=>c.id===(typeof x==='string'?x:x.id))).filter(Boolean);
 const unique=deckUnique(defs),a={count:0,cost:0,distribution:{},energy:0,draw:0,nextDraw:0,conditionalEnergy:0,conditionalDraw:0,afterimage:0,preload:0};
 for(const entry of deck){
  const c=cards.find(c=>c.id===(typeof entry==='string'?entry:entry.id));if(!c)continue;
  const enchantment=entry.enchantment??'none',v=transformCard(c,enchantment),ctx={enchantment};
  const cost=Math.max(0,c.cost+costDelta(enchantment)+(unique?(c.uniqueCostDelta??0):0));
  a.count++;a.cost+=cost;a.distribution[cost]=(a.distribution[cost]??0)+1;
  let possibleEnergy=false,possibleDraw=false;
  const add=(op,n,conditional)=>{const key=op==='energy'?'energy':op==='nextDraw'?'nextDraw':'draw';if(conditional||typeof n!=='number'){if(key==='energy')possibleEnergy=true;else possibleDraw=true}else if(n>0)a[key]+=effectAmount(op,n,ctx,'self')};
  add('energy',c.energy??0,false);add('draw',c.draw??0,false);
  if(enchantment==='charge')a.draw+=3;
  if(enchantment==='yang')possibleEnergy=true;
  if(enchantment==='afterimage')a.afterimage++;
  if(enchantment==='preload')a.preload++;
  const walk=(actions,conditional=false)=>{
   for(const x of actions??[]){
    if(x.op==='if'){walk(x.then,true);walk(x.else,true);continue}
    if(['consumeEther','consumeVibration'].includes(x.op)){conditional=true;continue}
    if(x.op==='energy'&&x.target==='self'||x.op==='draw'||x.op==='nextDraw'){if(typeof x.amount!=='number'||x.amount>0)add(x.op,x.amount,conditional)}
    if(x.op==='drawSame')possibleDraw=true;
   }
  };
  for(const t of v.program??[])walk(t.actions,!['onUse','beforeBase','afterBase','afterUse'].includes(t.trigger));
  a.conditionalEnergy+=Number(possibleEnergy);a.conditionalDraw+=Number(possibleDraw);
 }
 return {...a,average:a.count?a.cost/a.count:0};
}
export function deckAnalysisMarkup(deck,cards){
 const a=analyzeDeck(deck,cards);
 return '<section class="deck-analysis" aria-label="デッキ分析"><div class="deck-metrics"><div><small>平均初期コスト</small><strong>'+a.average.toFixed(1)+'</strong><small>合計 '+a.cost+'</small></div><div><small>エネルギー回復</small><strong>+'+a.energy+'</strong><small>条件付き効果 '+a.conditionalEnergy+'枚</small></div><div><small>追加ドロー</small><strong>+'+a.draw+'枚</strong><small>次ターン +'+a.nextDraw+'枚 / 条件付き '+a.conditionalDraw+'枚</small></div></div><div class="cost-histogram" aria-label="コスト分布">'+Array.from({length:Math.max(5,...Object.keys(a.distribution).map(Number))+1},(_,i)=>'<div><span>'+ (a.distribution[i]??0)+'</span><i style="--bar:'+((a.distribution[i]??0)/Math.max(1,a.count)*100)+'%"></i><small>'+i+' EN</small></div>').join('')+'</div><small class="analysis-note">デッキ各カードを1回使用した場合の条件なし効果の合計（手札・資源上限、敵、生成カード、戦闘中の変動を除く）。条件付き効果は該当カード枚数。'+(a.afterimage?' アフターイメージ：開始ドロー −'+a.afterimage+'枚（最低1）。':'')+(a.preload?' プレリロード：初期手札 +'+a.preload+'枚（上限に依存）。':'')+'</small></section>';
}
