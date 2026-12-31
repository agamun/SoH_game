import {screenButton,initScreenMode} from './screen-mode.js';
import {esc} from './presentation.js';
import {GameAudio,audioMarkup} from './audio.js';

// Only published Google Forms URLs are accepted. Never treat the config as HTML.
export function responseUrl(value){
 if(typeof value!=='string'||!value.trim())return '';
 try{
  const u=new URL(value.trim());
  if(u.protocol!=='https:'||u.username||u.password||u.port)return '';
  if(u.hostname==='forms.gle'&&/^\/[\w-]+\/?$/.test(u.pathname))return u.href;
  if(u.hostname==='docs.google.com'&&/^\/forms\/(?:u\/\d+\/)?d\/(?:e\/)?[\w-]+\/viewform\/?$/.test(u.pathname))return u.href;
 }catch{}
 return '';
}
const sections=[
 {id:'feedback',title:'ご意見番',desc:'プレイして気づいたこと、不具合、遊びやすさ、難易度などを募集しています。',fields:['ご意見の種類','内容','不具合の再現手順（任意）','プレイ環境・バージョン（任意）']},
 {id:'cards',title:'カード案投稿',desc:'新たなカードのアイデアを募集しています。名称や数値は仮案で構いません。',fields:['カード名・分類・コンセプト','基礎コスト・基礎威力','カード効果・想定する使い方','採用上限・フレーバー（任意）']}
];
export function communityMarkup(config={}){
 return sections.map(s=>{
  const url=responseUrl(config?.[s.id]);
  const shared=url&&responseUrl(config.feedback)===responseUrl(config.cards);
  const instruction=shared?(s.id==='cards'?'フォームで「新カードのアイデア」を選択。':'フォームで「ゲームの感想・評価」「バグの報告」などを選択。'):'';
  return '<section id="'+s.id+'" class="beta-panel community-panel"><h2>'+esc(s.title)+'</h2><p>'+esc(s.desc)+'</p>'+(instruction?'<p>'+esc(instruction)+'</p>':'')+'<ul>'+s.fields.map(v=>'<li>'+esc(v)+'</li>').join('')+'</ul>'+(url?'<a class="primary community-submit" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">Googleフォームを開く ↗</a>':'<div class="community-pending" role="status">受付準備中 — 回答フォームはまだ公開されていません。</div>')+'</section>'
 }).join('');
}
export async function initCommunity(){
 const app=document.getElementById('app'),audio=new GameAudio();initScreenMode();
 let config={};try{const r=await fetch('/src/community-config.json',{cache:'no-store'});if(r.ok)config=await r.json()}catch{}
 app.innerHTML='<header><strong>SHADE OF TWILIGHT</strong><a href="/">タイトルへ</a>'+audioMarkup(audio.settings)+screenButton()+'</header><div class="community-content"><h1>ご意見・カード案</h1><nav class="community-tabs"><a href="#feedback">ご意見番</a><a href="#cards">カード案投稿</a></nav>'+communityMarkup(config)+'<p class="community-note">投稿はGoogleフォームで受け付けます。個人情報・他者の著作物・パスワードなどは投稿しないでください。カード案は採用を保証するものではなく、実装時に変更する場合があります。</p></div>';
 const sync=()=>audio.sync('title',document.hidden);
 document.addEventListener('pointerdown',()=>{audio.unlock();sync()});
 document.addEventListener('keydown',()=>{audio.unlock();sync()});
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('pagehide',()=>audio.rememberTitle());
 app.addEventListener('input',e=>{const key=e.target.dataset?.audio;if(key){audio.unlock();audio.set(key,key==='muted'?e.target.checked:Number(e.target.value)/100);sync()}});
 setInterval(sync,500);
 const id=location.hash.slice(1);if(['feedback','cards'].includes(id))document.getElementById(id)?.scrollIntoView();
}
if(typeof document!=='undefined')initCommunity();
