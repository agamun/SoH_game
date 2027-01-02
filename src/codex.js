import {preparePhoneCodex,installPhoneOrientation,PHONE_QUERY,resetPhonePage} from './phone-layout.js';
import {cardStyleControl,initCardStyle} from './card-style.js';
import {guideButton,initGuide} from './guide-ui.js';
import {screenButton,initScreenMode} from './screen-mode.js';
import {cardView,detailMarkup,handCardFace,esc} from './presentation.js';
import {enchantments,enchantText} from './enchantments.js';
import {enemyCards} from './enemy-cards.js';
import {GameAudio,audioMarkup} from './audio.js';
import {makeCardSearch} from './card-search.js';
const app=document.getElementById('app'),{cards}=await fetch('/api/cards').then(x=>x.json()),names=Object.fromEntries(cards.map(c=>[c.id,c.name]));
initCardStyle();const audio=new GameAudio();const sync=()=>audio.sync('title',document.hidden);
window.addEventListener('pagehide',()=>audio.rememberTitle());document.addEventListener('visibilitychange',sync);
document.addEventListener('pointerdown',()=>{audio.unlock();sync()});document.addEventListener('keydown',()=>{audio.unlock();sync()});setInterval(sync,500);
const {enemies}=await fetch('/api/enemies').then(x=>x.json());let bossWon=[];try{bossWon=JSON.parse(localStorage.getItem('sot-boss-codex')||'[]')}catch{}
let selected='',query='',concept='',tab='cards';let earned=[];try{earned=JSON.parse(localStorage.getItem('sot-codex')||'[]')}catch{}
function render(){const pool=cards.filter(c=>(!concept||c.tags.some(t=>t.includes(concept)))&&(!query||[c.id,c.name,c.tags.join(' '),cardView(c,{names}).desc].join(' ').toLowerCase().includes(query.toLowerCase())));
app.innerHTML='<header><strong>SHADE OF TWILIGHT — 図鑑</strong><a href="/">タイトルへ</a><a href="/community.html#cards">カード案投稿</a>'+audioMarkup(audio.settings)+screenButton()+cardStyleControl()+'</header><div class="beta-head"><h1>図鑑</h1><button data-tab="cards">カード</button><button data-tab="enemy">エネミーカード</button><button data-tab="ench">エンチャント</button><button data-tab="boss">第3章ボス記録</button>'+guideButton('戦闘指南書','guide')+guideButton('用語索引','terms')+'</div>'+ (tab==='cards'?'<section class="beta-panel"><div class="beta-head"><input id="find" placeholder="名前・効果を検索" value="'+esc(query)+'"><select id="tag"><option value="">全コンセプト</option>'+['汎用','唯一','エーテル','振動','破裂','火傷','操作','要塞','弾丸','コア'].map(x=>'<option '+(x===concept?'selected':'')+'>'+x+'</option>').join('')+'</select><button data-search>検索</button><span>'+pool.length+' 枚</span></div><div class="codex-grid">'+pool.map(c=>'<button class="card '+c.type+'" data-id="'+c.id+'">'+handCardFace(cardView(c,{names}))+'</button>').join('')+'</div></section>':tab==='enemy'?'<section class="beta-panel">'+enemyCards.map(c=>'<div class="beta-equip"><span><b>'+esc(c.name)+'</b><small>'+esc(c.description)+'</small></span>'+(earned.includes(c.id)?'収集済み':'')+'</div>').join('')+'</section>' :tab==='boss'?'<section class="beta-panel"><h2>撃破記録 '+bossWon.length+' / 3</h2>'+['E109','E110','E111'].map(id=>{const b=enemies.find(e=>e.id===id);return '<div class="beta-equip"><span><b>'+esc(bossWon.includes(id)?b?.name:'未撃破')+'</b><small>'+esc(bossWon.includes(id)?b?.passiveText:'')+'</small></span></div>'}).join('')+'</section>':tab==='ench'?'<section class="beta-panel">'+Object.keys(enchantText).map(k=>'<div class="beta-equip"><span><b>'+esc(enchantments[k])+'</b><small>'+esc(enchantText[k])+'</small></span></div>').join('')+'</section>':'')+(selected?'<div class="beta-modal"><article><button data-close>閉じる</button>'+detailMarkup(cardView(cards.find(c=>c.id===selected),{names}))+'</article></div>':'');preparePhoneCodex(app,tab)}
app.addEventListener('input',e=>{const key=e.target.dataset?.audio;if(key){audio.unlock();audio.set(key,key==='muted'?e.target.checked:Number(e.target.value)/100);sync()}});
app.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.tab){tab=b.dataset.tab;selected=''}else if('search' in b.dataset){query=document.getElementById('find').value;concept=document.getElementById('tag').value;resetPhonePage('codex-cards')}else if(b.dataset.id)selected=b.dataset.id;else if('close' in b.dataset)selected='';render()});render();

initScreenMode();

initGuide();

installPhoneOrientation();window.matchMedia(PHONE_QUERY).addEventListener?.('change',render);
