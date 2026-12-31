// Beta-specific common mechanics; boss skills use the editable enemy action names.
import {addModifier,modifier} from './enemy-runtime.js';
export const hardNames=['痛み','渇き','終焉','恐れ','憎しみ','悲しみ','嘲り','絶望','拒絶','罪悪感','喪失','恨み'];
export const hardText=['戦闘開始時ダメージ量+2','防御威力+2','高コスト威力1.5倍／敵終了攻撃1.5倍','開始HPの半分のブロック','敵カード獲得／敵が能力を装備','混乱ダメージ1.25倍','開始時エーテル3・5以上でダメージ+2','エネルギー上限+1／初期手札-1','被HPダメージ5軽減／敵初ターン無敵','ブロックの自然減衰なし','破棄／攻撃ごとダメージ+1、最大5','的中時火傷・破裂・振動1'];
export const hasHard=(b,a,n)=>(a===b.self?b.hardships?.player:b.hardships?.enemy)?.includes(n)||false;
export function gainStatus(a,k,n){a[k]=Math.max(0,Math.min(9999,(a[k]||0)+n));if(n>0&&['rupture','vibration'].includes(k)&&!a[k+'Count'])a[k+'Count']=1;if(k==='vibrationCount'&&!a[k]){a.vibration=0;a.mod='none'}if(k==='ruptureCount'&&!a[k])a.rupture=0;}
export const ki=(a,n)=>a.ki=Math.max(0,Math.min(40,(a.ki||0)+n));
export const ether=(a,n)=>a.ether=Math.max(0,Math.min(a.maxEther||10,(a.ether||0)+n));
export const bossId=e=>e?.def?.id;
export const hardDamage=(b,a,n)=>n<=0?0:hasHard(b,a,9)?a===b.self?Math.max(1,n-5):b.turn===1?0:n:n;
export function hardStart(b,a,initial=false){if(initial){a.ki??=0;a.ether??=0;a.maxEther??=10;if(hasHard(b,a,1))addModifier(a,'damageBonus',2,999999,b.turn);if(hasHard(b,a,4))a.block+=Math.floor(a.hp/2);if(hasHard(b,a,5)&&a!==b.self){a.hardPassive=[1,2,8,13,15][Math.floor(b.rng()*5)];if(a.hardPassive===13){a.maxSt+=20;a.st+=20}}}
 if(hasHard(b,a,7))ether(a,3);if(a.hardPassive===15)a.st=Math.min(a.maxSt,a.st+8);
}
export const hardFixed=(b,a)=>((hasHard(b,a,7)&&a.ether>=5)?2:0)+(a.hardLoss||0)+(a.hardPassive===1?1:0);
export function hardHit(b,attacker,target){if(hasHard(b,attacker,12)){b.applyBurn(target,1);gainStatus(target,'vibration',1);gainStatus(target,'rupture',1)}if(attacker.hardPassive===2)b.applyBurn(target,2);if(attacker.hardPassive===8)b.heal(attacker,Math.min(2,Math.max(0,5-(attacker.healedTurn||0))))}
export function hardDiscard(b){if(hasHard(b,b.self,11))b.self.hardLoss=Math.min(5,(b.self.hardLoss||0)+1)}
const random=(b,a)=>a[Math.floor(b.rng()*a.length)];
const markNames=['減衰','苦痛','脆弱','渇望'];
export function clearMark(b){const a=b.self,m=a.mark;if(!m)return;delete a.mark;if(m.name==='減衰')gainStatus(a,'ruptureCount',10);if(m.name==='苦痛')gainStatus(a,'rupture',5);if(m.name==='脆弱'){b.stagger(a,a.rupture);addModifier(a,'damageTaken',2,2,b.turn)}if(m.name==='渇望'){gainStatus(a,'rupture',2);gainStatus(a,'ruptureCount',3)}}
function mark(b,name){clearMark(b);b.self.mark={name,expires:b.turn+1};}
export function dealt(b,a){return a.mark?.name==='減衰'?-30:a.mark?.name==='苦痛'?30:0}
export function taken(b,a){return dealt(b,a)+(a.grand?0:0)}
export function blockFactor(a){return (a.mark?.name==='脆弱'||a.meltWeak?0.5:1)}
function summon(b,e){if(b.alive().filter(x=>x!==e).length>=3||e.hp<=30)return;b.direct(e,30,'眷族の誕生',e);b.spawnEnemy(b.alive().filter(x=>bossId(x)==='E107').length<2?'E107':'E108')}
function grand(b,e){e.grand=3;e.grandUnlocked=true;e.grandTurn=b.turn;ki(e,10);b.note('フィオラ：グランドチャレンジ')}
export function bossSpawn(b,e){switch(bossId(e)){case'E106':e.burn=10;e.wax=0;break;case'E104':e.offense=0;e.defense=0;e.grand=0;break;case'E103':e.ether=0;break}}
export function bossBattleStart(b){for(const e of [...b.alive()])if(bossId(e)==='E105')summon(b,e)}
export function bossTurnStart(b,e){
 if(bossId(e)==='E101')e.block+=Math.min(30,2*(e.ki||0));
 if(bossId(e)==='E105'){summon(b,e);e.hungerNext&&addModifier(e,'damageBonus',e.hungerNext,1,b.turn);e.hungerNext=0;e.hungerHeal=0;e.hungerTimes=0}
 if(bossId(e)==='E104'){e.offense=e.defense=0;e.lockEnd=null;if(e.grand&&e.grandTurn<b.turn){e.grand--;if(!e.grand)e.ki=0}}
}
export function bossTurnEnd(b,e){if(e.mark&&e.mark.expires<=b.turn)delete e.mark;if(bossId(e)==='E103'&&e.fieldTurn===b.turn){let old=e.ether;ether(e,Math.floor(e.block*.2));if(e.ether-old>=3)addModifier(e,'damageBonus',2,1,b.turn+1);e.fieldTurn=0}if(bossId(e)==='E104'&&e.riposte){e.riposte=false;b.stagger(e,20)}if(bossId(e)==='E105')summon(b,e);if(e.meltWeak&&e.meltWeak<=b.turn)e.meltWeak=0}
export function bossStagger(b,e){e.ki=Math.floor((e.ki||0)/2);if(bossId(e)==='E103')e.ether=0}
export function bossRecovery(b,e){if(bossId(e)==='E104')grand(b,e)}
export function bossBurn(b,a,amount){if(bossId(a)==='E103'&&a.burn>=10&&amount>0)ether(a,-4);if(bossId(a)==='E106'&&amount>0){a.wax=Math.min(100,(a.wax||0)+amount);b.stagger(a,Math.floor(amount/2))}}
export function bossBurst(b,a){if(bossId(a)==='E103'&&a.vibration>=10)ether(a,-3)}
export function bossHeal(b,a,n){if(bossId(a)==='E105'){a.hungerHeal=(a.hungerHeal||0)+n;while(a.hungerHeal>=10&&(a.hungerTimes||0)<2){a.hungerHeal-=10;a.hungerTimes=(a.hungerTimes||0)+1;a.hungerNext=(a.hungerNext||0)+2}}if(a.hardPassive===8)a.healedTurn=(a.healedTurn||0)+n}
export function bossPlan(b,e,end,list){const id=bossId(e);let pool=list;if(id==='E101'&&!end){const n=e.ki||0;pool=list.filter(x=>n<20?['呼吸法','深手の呼吸','抜刀'].includes(x.name):n<30?['真空','閃'].includes(x.name):x.name===(e.hp>150?'皐月一閃':'殺気一閃'))}
 if(id==='E102'&&!end){pool=list.filter(x=>x.name!=='刻印の摘出');if(b.self.mark&&b.self.rupture>=30)pool=list.filter(x=>x.name==='刻印の摘出')}
 if(id==='E104'){if(end)pool=list.filter(x=>x.name===(e.lockEnd==='defense'?'レミーズ':e.lockEnd==='offense'?'ラ・ボット・セクレート':'コントル・アタック'));else pool=list.filter(x=>x.name!=='リポスト'&&x.name!=='フレッシュ'&&(x.name!=='デガジュマン'||e.grandUnlocked));if(!end&&b.rng()<.4){const special=list.find(x=>x.name===(e.defense>=2?'リポスト':e.offense>=2?'フレッシュ':''));if(special)pool=[special]}}
 if(id==='E105'&&end)pool=list.filter(x=>x.name!=='還る'||b.alive().filter(a=>a!==e).length>=3);
 if(id==='E106'&&end)pool=list.filter(x=>x.name==='メルトダウン'?aFalse():x.name==='再生'?(e.wax||0)>=50:true);
 if(id==='E106'&&end&&e.burn>=30)pool=list.filter(x=>x.name==='メルトダウン');
 return pool.length?random(b,pool):random(b,list);
}
function aFalse(){return false}
export function bossCard(b,c){for(const e of b.alive())if(bossId(e)==='E104'&&(c.type==='attack'||c.type==='defense')){const k=c.type==='attack'?'defense':'offense',other=k==='defense'?'offense':'defense';e[k]=Math.min(3,(e[k]||0)+1);e[other]=0;if(e[k]===3&&!e.lockEnd){e.lockEnd=k;if(b.enemies[b.endTarget]===e)b.endPlan=e.def.phases[0].endActions.find(x=>x.name===(k==='defense'?'レミーズ':'ラ・ボット・セクレート'))}}}
export function bossAttackBlocked(b,a){if(bossId(a)==='E104'&&a.riposte){a.riposte=false;return true}return false}
export function bossDamage(b,a,attacker,hp,oldBlock,normal){if(!normal)return;if(bossId(a)==='E103'){if(oldBlock>0&&a.block===0&&a.kinetic){a.kinetic=false;ether(a,3)}if(a.hp&&a.ether>=2&&attacker===b.self){ether(a,-2);b.damage(attacker,4,false,'反応性霊電回路',a)}}
 if(bossId(a)==='E104'&&a.hp){if(a.grand&&hp)b.heal(a,5);if(!a.grandUnlocked&&a.hp<=a.maxHp/2)grand(b,a)}
 if(bossId(attacker)==='E104'&&attacker.grand&&hp)b.heal(attacker,5)
}
function spend(b,e,n){if(e.ether>=n){ether(e,-n);return true}b.direct(e,10,'霊電回路の誤作動',e);e.buffs=(e.buffs||[]).filter(x=>x.source!=='misfire');e.buffs.push({key:'damageTakenPct',amount:20,expires:b.turn+1,source:'misfire'});return false}
export function bossBefore(b,e,a){const n=a.name;let fixed=0,hpPct=0,shieldFactor=1,extraSt=0,amp=false;let power=a.power;
 switch(n){
 case'呼吸法':ki(e,2);b.heal(e,5);break;case'精神統一':ki(e,4);break;case'深手の呼吸':b.direct(e,20,n,e);ki(e,5);break;
 case'真空':if((e.ki||0)>=3){ki(e,-3);hpPct=50}break;case'閃':fixed+=Math.min(3,Math.floor((e.ki||0)/10));break;
 case'皐月一閃':fixed+=e.ki||0;e.ki=Math.min(e.ki,10);break;case'殺気一閃':fixed+=e.ki||0;e.ki=0;break;
 case'霊電連撃':if(spend(b,e,2))fixed+=2;ether(e,4);break;case'霊的スパーク':ether(e,2);break;case'キネティックシールド':e.kinetic=true;break;case'外部給電':ether(e,5);break;case'アークディスチャージ':amp=spend(b,e,5);break;case'回路再接続':if(e.ether<=3)ether(e,3);break;case'強制通電':b.applyBurn(e,5);ether(e,4);break;case'位相貫通':if(spend(b,e,3))hpPct=80;break;case'ディメンションハンド':if(spend(b,e,8))fixed+=5;break;case'電導磁力フィールド':power=e.ether*10;e.ether=0;e.fieldTurn=b.turn+1;break;
 case'リポスト':e.riposte=true;break;case'フレッシュ':shieldFactor=1.5;break;case'レミーズ':b.stagger(b.self,25);break;case'ドゥーブル':fixed+=(e.offense||0)*2;break;case'バットマン':shieldFactor=1.5;break;case'パラード':power+=5*(e.defense||0);break;case'コントル・パラード':e.rivalNext=3;break;case'ムリネ':b.stagger(e,10);break;case'デガジュマン':fixed+=(e.offense||0)+(e.defense||0);break;
 case'分かち合う':for(const x of b.alive())if(x!==e)x.block+=10;break;case'歪愛':fixed+=2*b.alive().filter(x=>x!==e).length;break;case'渇望':fixed+=e.absorbed||0;break;case'解き放たれた本能':fixed+=e.absorbed||0;break;case'還る':for(const x of b.alive().filter(x=>x!==e)){e.absorbed=(e.absorbed||0)+1;for(const k of ['burn','rupture','ruptureCount','vibration','vibrationCount'])e[k]+=x[k];x.hp=0;b.heal(e,40)}break;
 case'焼け付く翼':b.applyBurn(e,5);break;case'溶解':b.applyBurn(e,8);break;case'蠟外殻':power+=e.burn;break;case'燃羽':b.applyBurn(e,10);break;case'灰燼':b.applyBurn(e,8);break;case'凝固':e.burn=Math.floor(e.burn/2);break;case'再生':b.heal(e,e.wax||0);e.wax=0;break;case'メルトダウン':b.direct(e,30,n,e);break;
 }
 if(a.kind==='attack'){if(e.rivalNext){fixed+=e.rivalNext;e.rivalNext=0}if(e.grand)fixed+=2;if(bossId(e)==='E106')fixed+=Math.min(3,Math.floor(e.burn/10))}
 return {power,fixed,hpPct:hpPct+(a.hpDamagePct??0),shieldFactor,extraSt,amp};
}
export function bossOnHit(b,e,a,r,meta){const t=b.self,n=a.name;if(bossId(e)==='E103'){const v=Math.min(t.vibration,2),et=Math.min(t.ether,2);t.vibration-=v;t.ether-=et;ether(e,v+et)}
 switch(n){case'抜刀':if(r.hp)ki(e,2);break;case'閃':if(e.ki<=20)ki(e,1);break;case'減衰の烙印':mark(b,'減衰');break;case'苦痛の烙印':mark(b,'苦痛');break;case'脆弱の烙印':mark(b,'脆弱');break;case'渇望の烙印':mark(b,'渇望');break;case'無作為の烙印':mark(b,random(b,markNames));gainStatus(t,'ruptureCount',5);break;case'穿孔':if(r.hp)gainStatus(t,'rupture',4);break;case'刻印の摘出':b.damage(t,t.rupture,false,n,e);clearMark(b);t.rupture=Math.floor(t.rupture/2);break;case'アークディスチャージ':if(meta.amp)b.applyBurn(t,2);break;
 case'ランジ':if(r.hp){gainStatus(t,'rupture',3);gainStatus(t,'ruptureCount',2)}break;case'バットマン':if(r.absorbed&&t.block===0)b.stagger(t,10);break;case'ムリネ':if(r.hp)b.stagger(t,10);break;
 case'血晶剣':if(r.hp)b.heal(e,4);gainStatus(t,'ruptureCount',2);break;case'渇望':if(r.hp)b.heal(e,3);break;case'拒絶':if(r.hp)b.stagger(t,10);break;case'解き放たれた本能':gainStatus(t,'rupture',3);gainStatus(t,'ruptureCount',1);break;case'苦痛の息':gainStatus(t,'rupture',2);break;
 case'火の粉':case'輪舞':b.applyBurn(t,1);break;case'灼熱嘴':if(r.hp)b.applyBurn(t,3);break;case'灰燼':b.applyBurn(t,4);break;case'メルトダウン':b.applyBurn(t,8);break;
 }
 hardHit(b,e,t)
}
export function bossAfter(b,e,a,hpDamage,absorbed){if(a.name==='コントル・アタック')e.block+=30;if(a.name==='フレッシュ'&&!hpDamage&&absorbed)b.stagger(e,20);if(a.name==='メルトダウン'){e.burn=Math.floor(e.burn/2);b.stagger(e,30);addModifier(e,'damageTakenPct',20,1,b.turn+1);e.meltWeak=b.turn+1}if(a.kind==='attack'&&hasHard(b,e,11))e.hardLoss=Math.min(5,(e.hardLoss||0)+1)}
