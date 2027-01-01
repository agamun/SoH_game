import {generateAmmo} from './expansion.js';
import {ki} from './beta-combat.js';
import {addModifier} from './enemy-runtime.js';
const def=(n,name,kind,description)=>({id:'EC'+String(n).padStart(3,'0'),name,kind,description,uses:kind==='active'?1:0,effects:[]});
export const enemyCards=[
def(1,'戦闘の心得','passive','ターン中、カードのダメージ・ブロック+1。'),
def(2,'火炎付与','passive','命中時、火傷2。'),
def(3,'次の一手','passive','ターン終了時エネルギー0なら次ターンドロー+1。'),
def(4,'孤高','passive','ターン開始時、唯一の手札1枚のコスト−1。'),
def(5,'エーテル供給','passive','ターン開始時エーテル4、ブロック5。'),
def(6,'不屈','passive','HP半分以下でHPダメージ半減。'),
def(7,'危険感知','passive','最初の3ターン、ブロックなし時HPダメージ半減。'),
def(8,'生命吸収','passive','攻撃命中時HP2回復。1ターンの回復上限5。'),
def(9,'効率化','active','このターンと次のターン、カードコスト−1。次のターンエネルギー+2。'),
def(10,'過剰供給','passive','戦闘初期エネルギー+2。初期最大値を超えて獲得。'),
def(11,'追撃の機会','passive','敵を混乱させるとエネルギー1、ドロー1。'),
def(12,'手札交換','active','選んだ手札を捨て、同じ枚数引く。'),
def(13,'精神強化','passive','最大混乱耐性+20。'),
def(14,'精神集中','active','混乱耐性25回復。'),
def(15,'精神回復','passive','ターン開始時混乱耐性8回復。'),
def(16,'振動防壁','active','自身の振動威力分、混乱耐性回復・混乱シールドを得る。'),
def(17,'アークブレード','passive','ターン開始時、アークブレードが存在しなければ1枚生成。手札に最大1枚。使用・破棄で消滅。'),
def(18,'連携','passive','ターン内に異なる名前のカードを4種使うごとに1枚引く。'),
def(19,'万能変換','passive','エーテル消費時は先に自分の振動を最大30まで消費（威力1を維持）。エーテルカード命中で振動2。終了時エーテルを自振動へ。'),
def(20,'ジャンク屋の理念','passive','捨てるたびブロック4。各ターン3枚目で追加8。'),
def(21,'破裂連撃','active','このターン破裂関連攻撃の攻撃回数+1。'),
def(22,'滾る火花','active','対象に滾る火花3。火傷発動で破裂2回、破裂付与で火傷1。火傷減衰で回数1減少、0で火傷+破裂ダメージ。'),
def(23,'結晶化','active','自分の振動を結晶に変調。'),
def(24,'火花の拡散','passive','火傷8以上の敵へのHPダメージ時、敵全体に火傷3を分配。'),
def(25,'ねこばば','passive','ターン最初の攻撃はダメージ+4。HPダメージを与えれば専用カード1〜2枚生成。'),
def(26,'霊電力吸収','passive','命中時、対象のエーテル2・振動威力2を奪いエーテルを最大4得る。'),
def(27,'ダ・カーポ','active','HP30回復。戦闘中被ダメージ+2。ターン強制終了（終了時敵攻撃をスキップ）。'),
def(28,'終わりなき餓え','passive','各ターン実回復量10ごとに次ターンダメージ+2（最大2回）。'),
def(29,'パルヴァライズ','active','戦闘1回。全ブロックを失い、捨て札全てを手札に回収（上限無視）。'),
def(30,'大富豪','passive','カードを捨てたターンの次のターン初期エネルギー+1（重複しない）。'),
def(31,'練気','passive','毎ターン開始時、練気1を得る（最大40、混乱で半減）。練気1につき通常被ダメージ2%軽減、最大40%。'),
def(32,'自動装填機構','passive','毎ターン開始時、ランダムな弾丸を1枚生成する。'),
def(33,'銃身加熱','passive','弾丸を消費したターンの次のターン、ダメージ量+1（重複なし）。')
];
export function equippedCards(ids=[]){if(ids.length>3||new Set(ids).size!==ids.length)throw Error('エネミーカードは重複なしで最大3枚');return ids.map(id=>{const data=enemyCards.find(c=>c.id===id);if(!data)throw Error('エネミーカード未登録 '+id);return {data,remaining:data.uses}})}
export const has=(b,n)=>b.enemyEquipment.some(e=>e.data.id==='EC'+String(n).padStart(3,'0'));
export function activateEnemyCard(b,id,options={}){const ec=b.enemyEquipment.find(c=>c.data.id===id);if(!ec||ec.data.kind!=='active'||ec.remaining<=0||b.phase!=='play'||b.paused||b.ending||b.cooldown>0)return false;if(id==='EC022'&&!b.enemies[options.target]?.hp)return false;if(id==='EC012'&&(!options.hand?.length||options.hand.some(x=>!b.hand.includes(x))))return false;ec.remaining--;b.note(ec.data.name);
switch(id){case'EC029':b.self.block=0;for(const x of b.trash.splice(0)){if(b.instances.has(x)){b.used.delete(x);b.hand.push(x)}}break;case'EC009':b.ecDiscountUntil=b.turn+1;b.ecNextEnergy=2;break;case'EC012':{const ids=[...new Set(options.hand)];b.discardBatch(ids,b.alive()[0]);b.draw(ids.length);break}case'EC014':b.self.st=Math.min(b.self.maxSt,b.self.st+25);break;case'EC016':b.self.st=Math.min(b.self.maxSt,b.self.st+b.self.vibration);b.self.stShield=(b.self.stShield??0)+b.self.vibration;break;case'EC021':b.ecRuptureHits=true;break;case'EC022':b.enemies[options.target].spark=3;break;case'EC023':if(b.self.vibrationCount)b.self.mod='crystal';break;case'EC027':b.heal(b.self,30);addModifier(b.self,'damageTaken',2,999999,b.turn);b.cancel();b.skipEndAttack=true;b.end();break}b.cooldown=Math.max(b.cooldown,.35);return true}
export function firstCardBonus(b,ctx){if(has(b,1))ctx.power+=1;if(has(b,25)&&ctx.c.type==='attack'&&!b.firstAttack){b.firstAttack=true;ctx.neko=true;ctx.attackBonus+=4}}
export function afterFirstCard(b,ctx){if(ctx.neko&&ctx.didHpDamage)for(let i=0,n=1+Math.floor(b.rng()*2);i<n&&b.instances.size<100;i++){const id='C20'+(1+Math.floor(b.rng()*5));if(b.cards.has(id)&&b.canGenerate(id))b.hand.push(b.instance(id,true))}if(has(b,18)){b.namesUsed.add(ctx.c.name);if(b.namesUsed.size>=4){b.namesUsed.clear();b.draw(1)}}}
export function onEnemyCardDiscard(b){if(has(b,20))b.self.block+=4+(b.discarded===3?8:0)}
export function equipmentStart(b,initial=false){if(has(b,31))ki(b.self,1);if(has(b,32))generateAmmo(b,1);if(initial){if(has(b,10))b.self.energy+=2;if(has(b,13)){b.self.maxSt+=20;b.self.st+=20}}if(has(b,5)){b.gainEther(4);b.self.block+=5}if(has(b,15))b.self.st=Math.min(b.self.maxSt,b.self.st+8);if(has(b,17)&&b.cards.has('C206')&&b.canGenerate('C206'))b.hand.push(b.instance('C206',true));}
export function equipmentAfterDraw(b){if(has(b,4)){const a=b.hand.filter(id=>b.unique(id));if(a.length)b.changeCost(a[Math.floor(b.rng()*a.length)],-1)}}
