import {TEST_PRESETS,readPresets,writePresets,putPreset,checkedDeck,exportDeck,importDeck} from './deck-presets.js';
import {esc} from './presentation.js';
const q=id=>document.getElementById(id);
export function presetPanel(){
 return '<section class="presetPanel" aria-label="デッキプリセット"><label for="presetPicker">デッキプリセット</label><div class="presetRow"><select id="presetPicker" aria-label="プリセットを選択"></select><button data-action="preset-load">呼出</button><button data-action="preset-delete">削除</button></div><div class="presetRow"><input id="presetName" maxlength="40" placeholder="保存する名前" aria-label="プリセット名"><button data-action="preset-save">保存</button></div><div class="presetIO"><button data-action="preset-export">JSON出力</button><button data-action="preset-import">JSON読込</button><input id="presetFile" type="file" accept=".json,application/json" hidden></div><div id="presetMessage" role="status" class="presetMessage"></div></section>'
}
export function presetController(cards,getDeck,applyDeck){
 const report=(text,error=false)=>{const el=q('presetMessage');if(el){el.textContent=text;el.className='presetMessage'+(error?' error':'')}};
 const refresh=(choose='')=>{let custom=[],error='';try{custom=readPresets()}catch(e){error='保存済みプリセットの読込に失敗しました。'+e.message}const el=q('presetPicker');if(!el)return;el.innerHTML='<option value="">選択してください</option><optgroup label="試験用（8種）">'+TEST_PRESETS.map(x=>'<option value="'+esc(x.key)+'">'+esc(x.name)+'</option>').join('')+'</optgroup><optgroup label="自分のデッキ">'+custom.map(x=>'<option value="'+esc(x.key)+'">'+esc(x.name)+'</option>').join('')+'</optgroup>';el.value=choose;if(error)report(error,true)};
 function selected(){const key=q('presetPicker')?.value;return TEST_PRESETS.find(x=>x.key===key)??(key?.startsWith('user-')?readPresets().find(x=>x.key===key):undefined)}
 function action(name){try{
  if(name==='preset-load'){
   const p=selected();if(!p)throw Error('プリセットを選択してください');applyDeck(checkedDeck(p.deck,cards));q('presetName').value=p.name;report(p.name+' を読み込みました');
  }else if(name==='preset-save'){
   const n=q('presetName').value.trim(),list=readPresets(),old=list.find(x=>x.name===n);
   if(old&&!confirm('「'+n+'」を上書きしますか？'))return;
   const out=putPreset(list,n,getDeck(),cards,old?.key);writePresets(out.list);refresh(out.item.key);report('保存しました：'+out.item.name);
  }else if(name==='preset-delete'){
   const p=selected();if(!p)throw Error('削除するプリセットを選択してください');if(p.builtIn)throw Error('試験用プリセットは削除できません');if(!confirm('「'+p.name+'」を削除しますか？'))return;
   writePresets(readPresets().filter(x=>x.key!==p.key));refresh();report('削除しました');
  }else if(name==='preset-export'){
   const text=exportDeck(q('presetName').value.trim()||'デッキ',getDeck(),cards),url=URL.createObjectURL(new Blob([text],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='sot-deck.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);report('現在のデッキをJSON出力しました');
  }else if(name==='preset-import'){q('presetFile').click()}
 }catch(e){report(e.message,true)}}
 async function file(input){
  const f=input.files?.[0];input.value='';if(!f)return;
  try{if(f.size>65536)throw Error('ファイルサイズが大きすぎます');const p=importDeck(await f.text(),cards);if(!q('presetPicker'))return;applyDeck(p.deck);q('presetName').value=p.name;q('presetPicker').value='';report('JSONを読み込みました。必要なら「保存」を押してください')}catch(e){report(e.message,true)}
 }
 return {refresh,action,file}
}
