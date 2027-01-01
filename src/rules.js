export const triggers={onUse:'使用時（基本処理前）',beforeBase:'基本処理直前',afterBase:'基本処理直後（ドロー・エネルギー獲得前）',onAttack:'攻撃前（1ヒット毎）',onHit:'命中時（1ヒット毎）',onDamage:'HPダメージ時',afterUse:'使用後',onDiscard:'捨てられた時',onKill:'撃破時'};
export const targets={self:'自分',target:'攻撃対象',all:'生存している敵全体',random:'ランダムな敵1体'};
export const stats={hp:'現在HP',maxHp:'最大HP',block:'ブロック',st:'混乱耐性',energy:'エネルギー',ether:'エーテル',burn:'火傷',rupture:'破裂威力',ruptureCount:'破裂回数',vibration:'振動威力',vibrationCount:'振動回数',hand:'手札枚数',deck:'山札枚数',baseCost:'基礎コスト',basePower:'基礎威力',currentCost:'現在コスト',damage:'直前のHPダメージ',killed:'撃破数',turn:'ターン',unique:'唯一（成立=1）',handBefore:'使用直前の手札枚数',discardCost:'直前に捨てた基礎コスト合計',hitIndex:'現在のヒット番号',hitTotal:'総ヒット数',flag1:'このカードの条件フラグ1',flag2:'このカードの条件フラグ2',discarded:'このターンに捨てた枚数',aliveEnemies:'生存敵数'};
export const ops={nextDraw:'次ターンの追加ドロー',costAll:'全カードの使用までコスト補正',ownCost:'自身の戦闘中コスト補正',multiplyBlock:'現在のブロック倍率 (%)',turnBlockBonus:'ターン中ブロック値補正',counter:'ターン中ブロックが残る時反撃',copyHighest:'最高基礎コストの手札を複製',damageScale:'固定ダメージ増減の倍率 (%)',coreSword:'信念：使用済みデッキカード参照',coreEther:'エーテルドライバー',coreTuning:'太古の音叉',coreLantern:'ランタン',coreTrick:'トリックスター',coreGuard:'ジャストガード',hpReduction:'HPダメージ固定減少',damage:'HPダメージ（ブロック可）',normalAttack:'追加攻撃（通常攻撃）',attackPower:'攻撃威力増減',block:'ブロック獲得',heal:'HP回復',draw:'ドロー',energy:'エネルギー増減',ether:'エーテル増減',consumeEther:'エーテル消費（不足時この分岐を中断）',burn:'火傷付与',rupture:'破裂威力付与',ruptureCount:'破裂回数付与',vibration:'振動威力付与',vibrationCount:'振動回数付与',burst:'鳴動',modulate:'振動変調',transferVibration:'自分の振動を対象へ移す',discard:'手札を捨てる（左から）',discardLow:'最低基礎コストから捨て、合計コストを威力に加算',discardLowest:'最低基礎コストから捨てる',discardAttackPower:'捨てたカードの攻撃威力増減',discardHighest:'最高基礎コストから捨てる',turnDamageBonus:'このターンのダメージ量増減',hpDamagePct:'このカードのHPダメージ割合増減 (%)',drawSame:'山札の同名カードを引く',foxCurse:'裂傷・幻惑・破断を付与',create:'カードを手札に生成',power:'このカードの威力増減',cost:'手札の現在コスト増減',nextTurnCard:'次のターン開始時に山札へ生成',consumeVibration:'振動威力消費（不足で中断）',shieldDamage:'ブロックのみへのダメージ',burnTrigger:'火傷を即時発動',flag1:'条件フラグ1を設定',flag2:'条件フラグ2を設定',ruptureLock:'このターン破裂回数を消耗しない',hitVibration:'このターン命中時に振動威力を追加',fireCoat:'このターンブロック残存中に攻撃者へ火傷',distributeBurn:'敵全体に火傷を均等分配',if:'もし条件が成立したら'};
Object.assign(ops,{ammoGenerate:'弾丸をランダム生成',ammoConsume:'弾丸を優先消費',ammoRequire:'必要な弾丸を消費（不足時不発）',ammoAll:'全弾丸を消費（0枚なら不発）',ammoPerHit:'各攻撃で弾丸を消費',ammoIntrinsic:'弾丸の固有効果',basePowerBonus:'このカードの基礎威力増加',shieldPct:'ブロックダメージ補正 (%)',staggerDamage:'追加混乱ダメージ'});
Object.assign(stats,{ammoSpent:'このカードが消費した弾丸数',debuffTypes:'状態異常の種類数'});
export const mods={blaze:'烈火',none:'通常',break:'破砕',crystal:'結晶',dissonance:'不協和',winding:'ねじ巻き'};
export const compares={'==':'＝','!=':'≠','>=':'≧','<=':'≦','>':'＞','<':'＜'};
export const types={attack:'攻撃',defense:'防御',skill:'特殊'};
export const icons={attack:'⚔',defense:'◇',skill:'✦'};
const own=(x,k)=>Object.hasOwn(x,k);
export function normalize(raw,program=null){
 const legacy=!own(raw,'basePower'), type=raw.type??(raw.attack?'attack':'defense');
 const c={schemaVersion:2,visual:raw.visual??{motion:'auto',effect:'auto',duration:480},id:raw.id,artId:raw.artId??'',name:raw.name,cost:raw.cost??0,basePower:legacy?(type==='attack'?raw.attack??0:type==='defense'?raw.block??0:0):raw.basePower,hits:legacy?(type==='attack'?raw.hits??1:1):raw.hits??1,draw:raw.draw??0,energy:raw.energy??0,type,target:raw.target??(type==='attack'||raw.attack?'target':'self'),copyLimit:raw.copyLimit??3,uniqueCostDelta:raw.uniqueCostDelta??0,tags:raw.tags??[],exhaust:!!raw.exhaust,generatedOnly:!!raw.generatedOnly,flavor:raw.flavor??'',description:raw.description??'',descriptionMode:raw.descriptionMode??(raw.description?'manual':'auto'),descriptionSignature:raw.descriptionSignature??'',program:structuredClone(program??raw.program??[])};
 if(program===null&&!raw.program){for(const e of raw.effects??[]){if(e.type==='burn')c.program.push({trigger:'afterUse',actions:[{op:'burn',target:'target',amount:e.amount}]});else if(e.type==='soloBonus')c.program.push({trigger:'onUse',actions:[{op:'if',condition:{left:{stat:'handBefore',target:'self'},cmp:'==',right:1},then:[{op:'power',target:'self',amount:e.amount}],else:[]}]});else throw Error(c.id+': 未対応の旧効果 '+e.type);}}
 if(legacy){
   if(type!=='attack'){
     const migrate=a=>{for(const b of a){if(b.op==='power')b.op='attackPower';if(b.op==='if'){migrate(b.then);migrate(b.else)}}};
     c.program.forEach(t=>migrate(t.actions));
     if(raw.attack>0)c.program.unshift({trigger:'beforeBase',actions:[{op:'normalAttack',amount:raw.attack,hits:raw.hits??1,target:c.target}]});
   }
   if(type!=='defense'&&raw.block>0)c.program.unshift({trigger:'afterBase',actions:[{op:'block',target:'self',amount:raw.block}]});
 }
 if(c.descriptionMode==='manual'&&!c.descriptionSignature&&legacy)c.descriptionSignature=descriptionSignature(c);
 return c;
}
export const newCard=()=>normalize({id:'C057',name:'新カード',cost:1,basePower:10,hits:1,type:'attack',target:'target'});
export function setCardType(c,type){
 if(!Object.hasOwn(types,type))throw Error('種類が不正');
 if(c.type===type)return c;
 c.type=type;c.target=type==='attack'?'target':'self';
 if(type==='skill')c.hits=1;
 if(type==='skill')c.basePower=0;
 return c;
}
export function basicPowerText(c){return c.type==='attack'?c.basePower+'×'+c.hits+' 攻撃':c.type==='defense'?'ブロック '+c.basePower+(c.hits>1?'×'+c.hits:''):'特殊'}
export function validate(c,program=c.program){
 const fail=m=>{throw Error(m)},integer=(x,min,max,label)=>{if(!Number.isInteger(x)||x<min||x>max)fail(label+' は '+min+'〜'+max+' の整数')},str=(x,max,label)=>{if(typeof x!=='string'||x.length>max)fail(label+' が不正')};
 if(c.visual!==undefined){const v=c.visual;if(!v||!['auto','slash','overhead','iai','thrust','punch','grapple','sword_guard','gauntlet_guard','ready'].includes(v.motion)||!['auto','none','slash','impact','fire','ether','shield','vibration','rupture','core'].includes(v.effect)||!Number.isInteger(v.duration)||v.duration<100||v.duration>1000)fail('演出設定が不正');}if(!/^C[0-9]{3,6}$/.test(c.id))fail('IDは C + 3〜6桁の数字');if(c.artId!==undefined&&c.artId!==''&&!/^C[0-9]{3,6}$/.test(c.artId))fail('画像IDが不正');str(c.name,80,'名前');if(!c.name.trim())fail('名前を入力');
 for(const k of ['cost','basePower','draw','energy'])integer(c[k],0,999,k);
 integer(c.hits,1,30,'ヒット数');integer(c.copyLimit,1,99,'採用上限');integer(c.uniqueCostDelta,-99,99,'唯一コスト補正');if(!Object.hasOwn(types,c.type))fail('種類');if(c.type==='skill'&&c.basePower!==0)fail('特殊カードの基礎威力は0');if(c.type==='skill'&&c.hits!==1)fail('特殊の基本回数は1');if(own(c,'attack')||own(c,'block'))fail('旧式の攻撃・ブロック項目は新形式に変換してください');if(!Object.hasOwn(targets,c.target))fail('対象');if(!Array.isArray(c.tags)||c.tags.length>20||c.tags.some(t=>typeof t!=='string'||t.length>30))fail('タグ');str(c.flavor,1000,'フレーバー');str(c.description,10000,'説明');if(!['auto','manual'].includes(c.descriptionMode))fail('説明文モード');str(c.descriptionSignature,128,'説明確認情報');if(typeof c.exhaust!=='boolean'||typeof c.generatedOnly!=='boolean')fail('フラグ');
 let n=0;const expr=(e,d=0)=>{if(d>6)fail('数式が深すぎる');if(typeof e==='number'){integer(e,-9999,9999,'数値');return}if(!e||typeof e!=='object')fail('数式');if(e.stat){if(!Object.hasOwn(stats,e.stat)||!['self','target'].includes(e.target))fail('参照値');return}if(!['+','-','*','/','floor'].includes(e.math))fail('演算');expr(e.left,d+1);if(e.math!=='floor')expr(e.right,d+1)};
 const cond=(v,d=0)=>{if(d>6||!v)fail('条件');if(v.logic){if(!['and','or'].includes(v.logic)||!Array.isArray(v.items)||v.items.length<2||v.items.length>8)fail('AND/OR');v.items.forEach(x=>cond(x,d+1));return}if(!Object.hasOwn(compares,v.cmp))fail('比較');expr(v.left);expr(v.right)};
 const actions=(a,d=0,trigger='')=>{if(!Array.isArray(a)||d>6)fail('効果ブロックの深さ');for(const b of a){if(++n>200)fail('効果は200ブロックまで');if(!b||!Object.hasOwn(ops,b.op))fail('未知の効果');if(b.op==='if'){cond(b.condition);actions(b.then,d+1,trigger);actions(b.else,d+1,trigger);continue}if(trigger==='onDiscard'&&['discard','discardLow','discardLowest','discardHighest'].includes(b.op))fail('捨てられた時にさらに捨てる効果は禁止');if(!Object.hasOwn(targets,b.target))fail('効果対象');if(b.op==='modulate'){if(!Object.hasOwn(mods,b.mode))fail('振動変調');continue}if(b.op==='normalAttack'){if(trigger!=='beforeBase')fail('追加攻撃は基本処理直前トリガーで使用');integer(b.hits,1,30,'追加攻撃のヒット数')}if(['create','nextTurnCard'].includes(b.op)&&!/^C[0-9]{3,6}$/.test(b.cardId))fail('生成カードID');if(b.op==='transferVibration')continue;expr(b.amount)}};
 if(!Array.isArray(program)||program.length>30)fail('トリガー数');for(const t of program){if(!t||!Object.hasOwn(triggers,t.trigger))fail('トリガー');actions(t.actions,0,t.trigger)}return true;
}
export function expression(e){if(typeof e==='number')return ''+e;if(e.stat)return (targets[e.target]??'')+'の'+stats[e.stat];if(e.math==='floor')return '切り捨て('+expression(e.left)+')';return '('+expression(e.left)+' '+e.math+' '+expression(e.right)+')'}
export function conditionText(c){return c.logic?c.items.map(conditionText).join(c.logic==='and'?' かつ ':' または '):expression(c.left)+' '+compares[c.cmp]+' '+expression(c.right)}
export function describe(program){const f=(a,depth=0)=>a.flatMap(b=>b.op==='if'?['　'.repeat(depth)+'もし '+conditionText(b.condition),...f(b.then,depth+1),...(b.else.length?['　'.repeat(depth)+'それ以外',...f(b.else,depth+1)]:[])]:['　'.repeat(depth)+targets[b.target]+'：'+ops[b.op]+(b.op==='modulate'?' '+mods[b.mode]:b.op==='transferVibration'?'':(b.op==='create'?' '+b.cardId:'')+' '+expression(b.amount))]);return program.flatMap(t=>[triggers[t.trigger],...f(t.actions)]).join('\n')}

// Player-facing wording is separate from the executable AST.
const eventLabel={onUse:'使用時（基本処理前）',beforeBase:'基本処理直前',onAttack:'攻撃前（1ヒットごと）',onHit:'命中時（1ヒットごと）',onDamage:'HPダメージ時',onKill:'撃破時',afterBase:'基本処理直後',afterUse:'使用後',onDiscard:'捨てられた時'};
const cmpText={'==':'と等しい','!=':'と等しくない','>=':'以上','<=':'以下','>':'より大きい','<':'未満'};
function naturalExpr(e){
 if(typeof e==='number')return Number.isFinite(e)?String(e):'［未入力］';
 if(!e||typeof e!=='object')return '［未入力］';
 if(e.stat)return (e.target==='target'?'対象の':'')+(stats[e.stat]??e.stat);
 if(e.math==='floor')return '切り捨て（'+naturalExpr(e.left)+'）';
 return '（'+naturalExpr(e.left)+({'*':'×','/':'÷','-':'−','+':'＋'}[e.math]??e.math)+naturalExpr(e.right)+'）';
}
export function naturalCondition(c){
 if(!c)return '［未入力］';
 if(c.logic)return '（'+c.items.map(naturalCondition).join(c.logic==='and'?'、かつ':'、または')+'）';
 const right=naturalExpr(c.right);return naturalExpr(c.left)+'が'+right+(cmpText[c.cmp]??c.cmp);
}
const whom={self:'自分',target:'対象',all:'生存している敵全体',random:'ランダムな敵1体'};
function change(n,expr,positive,negative){return typeof n==='number'?(n>=0?positive(String(n)):negative(String(-n))):expr+'だけ増減する。'}
function effectSentence(b,names){
 const a=naturalExpr(b.amount),p=whom[b.target]??'対象',self=b.target==='self';
 const s=self?'':p+'の';
 switch(b.op){
 case 'ammoGenerate':return 'ランダムな弾丸を'+a+'枚生成する。';
 case 'ammoConsume':return '弾丸を最大'+a+'枚消費する。';
 case 'ammoRequire':return '弾丸'+a+'枚を消費する。不足時は不発。';
 case 'ammoAll':return '手札の弾丸をすべて消費する。0枚なら不発。';
 case 'ammoPerHit':return '攻撃ごとに弾丸'+a+'枚を消費。不足した攻撃は不発。';
 case 'ammoIntrinsic':return 'この弾丸の固有効果を適用する。';
 case 'basePowerBonus':return 'このカードの基礎威力+'+a+'。';
 case 'shieldPct':return 'ブロックへのダメージ+'+a+'%。';
 case 'staggerDamage':return p+'に追加混乱ダメージ'+a+'。';
 case 'nextDraw':return '次のターンに'+a+'枚追加ドローする。';
 case 'costAll':return '全カードのコストを使用するまで'+a+'変化させる。';
 case 'ownCost':return '戦闘中、このカードのコストを'+a+'変化させる。';
 case 'multiplyBlock':return '現在のブロックを'+a+'%にする。';
 case 'turnBlockBonus':return 'このターン、獲得ブロック値+'+a+'。';
 case 'counter':return 'このターン、ブロック残存時に'+a+'ダメージで反撃する。';
 case 'copyHighest':return '手札の最高基礎コストのカードをエンチャント込みで複製する。';
 case 'damageScale':return 'このカードの固定ダメージ増減の影響を'+a+'%にする。';
 case 'coreSword':return '戦闘中に使用済みの元デッキのカード1枚につきダメージ量+1。';
 case 'coreEther':return 'エーテル上限20。このターン、消費エーテル分回復し、消費するカードのダメージ量+5。';
 case 'coreTuning':return '対象に振動威力10。このターン振動を破砕に変調し、振動関連カードのダメージ+2。';
 case 'coreLantern':return 'ターン開始時、手札の攻撃カード1枚を燃やす（命中時火傷3）。このカードが手札にある間、敵への火傷付与量分成長（最大+40）。威力44到達時、命中で火傷7追加。';
 case 'coreTrick':return 'このターン、コスト+1・威力+3。HPダメージ15ごと高コスト手札2枚のコスト−1（最大3回）。5枚捨てるごとエネルギー1、撃破で最高コスト手札1枚を0。';
 case 'coreGuard':return 'ジャストガードを有効化。以後、基本威力を±2の範囲で予告攻撃に調整。成功時反撃・次ターン追加ドロー2・最初のカード無料。';
 case 'hpReduction':return 'このターン、対象のHPダメージを'+a+'固定減少。';
 case 'normalAttack':return p+'に'+a+'の通常攻撃を'+b.hits+'回行う。';
 case 'damage':return p+'に'+a+'のHPダメージを与える（ブロック可能）。';
 case 'block':return typeof b.amount==='number'?change(b.amount,a,n=>(self?'':p+'が')+'ブロックを'+n+'獲得する。',n=>s+'ブロックを'+n+'減少させる。'):s+'ブロックを'+a+'だけ増減する。';
 case 'heal':return typeof b.amount==='number'?change(b.amount,a,n=>s+'HPを'+n+'回復する。',n=>s+'HPを'+n+'減少させる。'):s+'HPを'+a+'だけ増減する。';
 case 'draw':return 'カードを'+a+'枚引く。';
 case 'discard':return '手札を左から'+a+'枚捨てる。';
 case 'discardLow':return '基礎コストが低い手札から'+a+'枚捨て、その合計基礎コスト分、このカードの攻撃威力を増加させる。';
 case 'discardLowest':return '基礎コストが最も低い手札から'+a+'枚捨てる。';
 case 'discardAttackPower':return 'このカードを捨てた攻撃の威力を'+a+'増加させる。';
 case 'discardHighest':return '基礎コストが最も高い手札から'+a+'枚捨てる。';
 case 'turnDamageBonus':return 'このターンの間、ダメージ量'+(typeof b.amount==='number'&&b.amount>=0?'+':'')+a+'。';
 case 'hpDamagePct':return 'このカードのHPダメージ量を'+a+'%増加させる（ブロックには影響しない）。';
 case 'drawSame':return '山札から同名の未使用カードを最大'+a+'枚引く。';
 case 'foxCurse':return p+'に裂傷3・幻惑5・破断3を付与する（再付与でリセット）。';
 case 'create':return '「'+(names[b.cardId]??b.cardId)+'」を'+a+'枚手札に生成する。';
 case 'nextTurnCard':return '次のターン開始時、通常ドロー前に「'+(names[b.cardId]??b.cardId)+'」を'+a+'枚山札の最後尾に追加する。';
 case 'consumeVibration':return '自分の振動威力を'+a+'消費する（不足時はこの分岐を中断）。';
 case 'shieldDamage':return p+'のブロックを'+a+'減少させる。余剰はHP・混乱耐性に通さない。';
 case 'burnTrigger':return p+'の火傷を'+a+'回発動する。';
 case 'ruptureLock':return 'このターン、敵の破裂回数を消耗しない。';
 case 'hitVibration':return 'このターン、攻撃命中時に対象へ振動威力'+a+'を付与する。';
 case 'fireCoat':return 'このターン、ブロックが残っている間、攻撃者へ火傷'+a+'を付与する。';
 case 'distributeBurn':return '火傷'+a+'を生存敵に均等に分配する（余りは主対象を優先）。';
 case 'flag1':case 'flag2':return '条件フラグ'+b.op.at(-1)+'を'+a+'に設定する。';
 case 'energy':case 'ether':{const name=b.op==='energy'?'エネルギー':'エーテル';return typeof b.amount==='number'?change(b.amount,a,n=>name+'を'+n+'獲得する。',n=>name+'を'+n+'失う。'):name+'を'+a+'だけ増減する。'}
 case 'consumeEther':return 'エーテルを'+a+'消費する（不足時はこの分岐の残りの効果を中断）。';
 case 'power':case 'attackPower':case 'cost':{const name=b.op==='cost'?'手札の現在コスト':b.op==='attackPower'?'このカードの攻撃威力':'このカードの威力';return typeof b.amount==='number'?change(b.amount,a,n=>name+'を'+n+'増加させる。',n=>name+'を'+n+'減少させる。'):name+'を'+a+'だけ増減する。'}
 case 'burn':case 'rupture':case 'ruptureCount':case 'vibration':case 'vibrationCount':{const name=stats[b.op];return typeof b.amount==='number'?change(b.amount,a,n=>p+'に'+name+'を'+n+'付与する。',n=>p+'の'+name+'を'+n+'減少させる。'):p+'の'+name+'を'+a+'だけ増減する。'}
 case 'burst':return p+'に'+a+'回鳴動を起こす。';
 case 'modulate':return p+'の振動を'+(b.mode==='none'?'通常の振動':'振動－'+mods[b.mode])+'に変調する。';
 case 'transferVibration':return '自分の振動を'+p+'に移す。';
 default:return '［未対応の効果：'+b.op+'］';
 }
}
export function automaticDescription(c,names={}){
 const lines=[],indent=d=>'　'.repeat(d);
 function actions(list,d=0){for(const b of list){if(b.op==='if'){
   lines.push(indent(d)+'もし'+naturalCondition(b.condition)+'なら：');
   if(!b.then.length)lines.push(indent(d+1)+'何もしない。');else actions(b.then,d+1);
   if(b.else.length){lines.push(indent(d)+'それ以外：');actions(b.else,d+1)}
 }else lines.push(indent(d)+effectSentence(b,names));}}
 if(c.uniqueCostDelta)lines.push('唯一なら現在コスト'+(c.uniqueCostDelta>0?'+':'')+c.uniqueCostDelta+'。');
 // Each event runs as a group; display in chronological order, not the workspace's cross-event order.
 for(const trigger of ['onUse','beforeBase','onAttack','onHit','onDamage','onKill','afterBase','baseExtras','afterUse','onDiscard']){
  if(trigger==='baseExtras'){if(c.energy)lines.push('エネルギーを'+c.energy+'獲得する。');if(c.draw)lines.push('カードを'+c.draw+'枚引く。');continue}
  const groups=c.program.filter(t=>t.trigger===trigger&&t.actions.length);
  if(groups.length){lines.push('【'+eventLabel[trigger]+'】');for(const g of groups)actions(g.actions)}
 }
 return lines.join('\n');
}
export function descriptionSignature(c){
 // Stable fingerprint of performance-affecting fields, independent of description text/name.
 const raw=JSON.stringify([c.type,c.basePower,c.hits,c.cost,c.uniqueCostDelta,c.target,c.draw,c.energy,c.exhaust,c.program]);
 let h=2166136261;for(let i=0;i<raw.length;i++)h=Math.imul(h^raw.charCodeAt(i),16777619);
 return 'v2-'+(h>>>0).toString(16);
}
export function descriptionStale(c){return c.descriptionMode==='manual'&&c.descriptionSignature!==descriptionSignature(c)}
export function displayDescription(c,names={}){return c.descriptionMode==='manual'?c.description:automaticDescription(c,names)}
export const glossary={
 'エーテル':'最大値10のリソース。対応するカードで獲得・消費する。',
 '振動威力':'鳴動時の混乱ダメージの基準になる値。',
 '振動回数':'鳴動またはターン終了時に減少する。0になると振動が消える。',
 '鳴動':'振動威力に応じて混乱ダメージを与え、振動回数を1消費する。',
 '破裂威力':'攻撃を受けた後、破裂回数があれば威力分の追加ダメージが発生する。',
 '破裂回数':'破裂が発動するたびに1減少する。',
 '火傷':'ターン終了時に威力分のHPダメージを受け、威力が3分の2になる。',
 '唯一':'戦闘中の全カードが異なる名前である状態。1組でも同名カードがあれば全体で不成立。生成・消滅によって再判定する。',
 '使い切り':'使用または捨てられた時、その戦闘から除外される。',
 '振動－破砕':'鳴動時に振動威力に応じた追加のHPダメージが発生する。',
 '振動－結晶':'鳴動時とターン開始時にブロックを獲得する。',
 '振動－不協和':'振動威力10ごとに攻撃威力が1減少する。',
 '振動－ねじ巻き':'振動を付与するカードの使用で振動と攻撃威力が増加し、鳴動時の混乱ダメージが増加する。'
};
export function relevantTerms(text){const list=Object.entries(glossary).filter(([k])=>text.includes(k));if(text.includes('振動')&&!list.some(([k])=>k.startsWith('振動')))list.push(['振動','威力と回数を持ち、鳴動によって効果を発揮する。']);if(text.includes('破裂')&&!list.some(([k])=>k.startsWith('破裂')))list.push(['破裂','通常攻撃が命中した後、威力分の追加ダメージを与え、回数を1消費する。']);return list}

// All existing cards participate in the same Highlander condition.
export function deckUnique(cards){return cards.length>0&&cards.every(c=>typeof c?.name==='string'&&c.name.length>0)&&new Set(cards.map(c=>c.name)).size===cards.length}
