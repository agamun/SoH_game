// Presentation preference only; no run state, combat data, or card rules depend on it.
export const CARD_STYLE_KEY='sot-card-style';
export const DEFAULT_CARD_STYLE='art';
let fallback=DEFAULT_CARD_STYLE;
export function cardStyle(storage){
 try{const value=(storage??globalThis.localStorage)?.getItem(CARD_STYLE_KEY);return value===null||value===undefined?(storage?DEFAULT_CARD_STYLE:fallback):value==='pictogram'?'pictogram':DEFAULT_CARD_STYLE}catch{return fallback}
}
export function setCardStyle(value,storage){
 value=value==='pictogram'?'pictogram':DEFAULT_CARD_STYLE;
 fallback=value;try{(storage??globalThis.localStorage)?.setItem(CARD_STYLE_KEY,value)}catch{}
 return value;
}
export function cardStyleControl(){
 const value=cardStyle();
 return '<label class="card-style-control"><span>カード表示</span><select data-card-style aria-label="カードの表示形式"><option value="art" '+(value==='art'?'selected':'')+'>イラスト</option><option value="pictogram" '+(value==='pictogram'?'selected':'')+'>ピクトグラム</option></select></label>';
}
export function initCardStyle(doc=globalThis.document,win=globalThis.window){
 if(!doc?.documentElement?.dataset)return;
 const apply=value=>{
  doc.documentElement.dataset.cardStyle=value;
  for(const select of doc.querySelectorAll('[data-card-style]'))select.value=value;
 };
 apply(cardStyle());
 doc.addEventListener('change',e=>{if(e.target?.matches?.('[data-card-style]'))apply(setCardStyle(e.target.value))});
 win?.addEventListener?.('storage',e=>{if(e.key===CARD_STYLE_KEY)apply(cardStyle())});
}
