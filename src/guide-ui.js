import {terms,chapters,termById,searchTerms,linkTerms} from './guide-data.js';
import {esc} from './presentation.js';
export const guideButton=(label='指南書・索引',page='guide')=>'<button type="button" class="guide-open" data-guide-page="'+page+'">'+esc(label)+'</button>';
const link=id=>{const t=termById(id);return t?'<button type="button" class="guide-related" data-term="'+t.id+'">'+esc(t.name)+'</button>':''};
export function guideChapterMarkup(id){const c=chapters.find(x=>x.id===id)??chapters[0];return '<h2>'+esc(c.title)+'</h2>'+c.paragraphs.map(x=>'<p>'+linkTerms(x)+'</p>').join('')+'<h3>関連用語</h3><div class="guide-related-list">'+c.terms.map(link).join('')+'</div>'}
export function termMarkup(id){const t=termById(id);return t?'<h2>'+esc(t.name)+'</h2><span class="guide-category">'+esc(t.category)+'</span><p>'+esc(t.description)+'</p><h3>関連用語</h3><div class="guide-related-list">'+t.related.map(link).join('')+'</div>':'<p>用語が見つかりません。</p>'}
export function initGuide({doc=document,onOpen=()=>{},onClose=()=>{}}={}){
 if(!doc.body||!doc.createElement)return;
 let dialog=null,page='guide',chapter=chapters[0].id,term='',query='',category='',history=[],opener=null;
 const close=()=>{if(!dialog)return;const d=dialog;dialog=null;d.remove();onClose();opener?.focus?.();opener=null};
 function render(){
  if(!dialog)return;
  const focusSearch=doc.activeElement?.id==='guideSearch',caret=focusSearch?doc.activeElement.selectionStart:null;
  dialog.innerHTML='<div class="guide-toolbar"><strong>狩りの手引き</strong><button data-guide-page="guide" aria-pressed="'+(page==='guide')+'">戦闘指南書</button><button data-guide-page="terms" aria-pressed="'+(page==='terms')+'">用語索引</button><button data-guide-close>閉じる</button></div>'+(page==='guide'?'<div class="guide-layout"><nav class="guide-nav" aria-label="章一覧">'+chapters.map(c=>'<button data-chapter="'+c.id+'" aria-current="'+(chapter===c.id?'page':'false')+'">'+esc(c.title)+'</button>').join('')+'</nav><article class="guide-reading">'+guideChapterMarkup(chapter)+'</article></div>':'<div class="guide-search"><input id="guideSearch" aria-label="用語検索" placeholder="用語・効果を検索" value="'+esc(query)+'"><select id="guideCategory" aria-label="分類"><option value="">すべての分類</option>'+[...new Set(terms.map(t=>t.category))].map(c=>'<option '+(category===c?'selected':'')+'>'+esc(c)+'</option>').join('')+'</select></div><div class="guide-layout"><nav class="guide-nav guide-term-list" aria-label="用語一覧">'+(searchTerms(query,category).map(t=>'<button data-term="'+t.id+'" aria-current="'+(term===t.id?'page':'false')+'">'+esc(t.name)+'</button>').join('')||'<p>該当なし</p>')+'</nav><article class="guide-reading">'+(history.length?'<button data-guide-back class="guide-back">← 前の解説</button>':'')+(term?termMarkup(term):'<h2>用語索引</h2><p>左の一覧から用語を選ぶか、検索してください。</p>')+'</article></div>');
  if(focusSearch){const el=doc.getElementById('guideSearch');el?.focus();el?.setSelectionRange(caret,caret)}
 }
 function open(next,id){
  if(!dialog){
   opener=doc.activeElement;onOpen();dialog=doc.createElement('dialog');dialog.className='guide-dialog';dialog.setAttribute('aria-label','戦闘指南書・用語索引');doc.body.append(dialog);
   dialog.addEventListener('cancel',e=>{e.preventDefault();close()});dialog.addEventListener('close',close);history=[];query=category='';
   page=next;term=id??'';render();if(dialog.showModal)dialog.showModal();else dialog.setAttribute('open','');
   return;
  }
  if(id&&term!==id)history.push({page,chapter,term,query,category});
  page=next;if(id){term=id;query=category=''}render();
 }
 doc.addEventListener('click',e=>{
  const el=e.target.closest?.('[data-guide-page],[data-term],[data-guide-close],[data-chapter],[data-guide-back]');if(!el)return;
  e.preventDefault();e.stopPropagation();
  if(el.hasAttribute('data-guide-close')){close();return}
  if(el.hasAttribute('data-guide-back')){const prev=history.pop();if(prev){({page,chapter,term,query,category}=prev);render()}return}
  if(el.dataset.chapter){chapter=el.dataset.chapter;page='guide';render();return}
  if(el.dataset.term&&termById(el.dataset.term)){open('terms',el.dataset.term);return}
  if(el.dataset.guidePage){open(el.dataset.guidePage);return}
 },true);
 doc.addEventListener('input',e=>{if(dialog&&e.target.id==='guideSearch'){query=e.target.value;render()}});
 doc.addEventListener('change',e=>{if(dialog&&e.target.id==='guideCategory'){category=e.target.value;render()}});
}
