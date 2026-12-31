// Presets used by independent combat. No access to run inventory or save state.
import {validateDeck} from './run.js';
export const PRESET_KEY='sot-deck-presets-v1';
export const LIMIT=50;
const sample=(name,ids)=>({key:'test-'+name,name:'試験：'+name,deck:ids.split(' ').map(n=>({id:'C'+n,enchantment:'none'})),builtIn:true});
export const TEST_PRESETS=[
 sample('汎用','001 002 003 004 005 006 007 008 009 010'),
 sample('唯一','091 011 012 014 015 016 001 004 006 010'),
 sample('エーテル','092 018 018 017 019 020 021 022 104 006'),
 sample('振動','093 112 112 024 024 023 025 026 027 103'),
 sample('破裂','090 034 034 031 031 028 029 032 033 006'),
 sample('火傷','094 035 035 036 036 114 037 038 039 104'),
 sample('操作','095 043 043 047 047 044 045 042 046 050'),
 sample('要塞','096 051 051 052 041 054 055 040 056 053'),
];
export function checkedDeck(raw,cards){
 if(!Array.isArray(raw)||raw.length!==10||raw.some(x=>!x||typeof x.id!=='string'||typeof x.enchantment!=='string'))throw Error('プリセットには10枚のカードIDとエンチャントが必要です');
 const deck=raw.map(x=>({id:x.id,enchantment:x.enchantment}));const error=validateDeck(deck,cards);if(error)throw Error(error);return deck
}
export function presetName(raw){if(typeof raw!=='string')throw Error('名前を入力してください');const n=raw.trim();if(!n||n.length>40)throw Error('プリセット名は1〜40文字');return n}
export function readPresets(storage=localStorage){
 const raw=storage.getItem(PRESET_KEY);if(raw===null)return [];
 const data=JSON.parse(raw);if(data?.version!==1||!Array.isArray(data.presets))throw Error('保存データの形式が不正です');
 const keys=new Set();
 return data.presets.map(x=>{if(!x||typeof x.key!=='string'||!x.key.startsWith('user-')||keys.has(x.key)||!Array.isArray(x.deck))throw Error('保存データの形式が不正です');keys.add(x.key);return {key:x.key,name:presetName(x.name),deck:x.deck.map(y=>({id:y?.id,enchantment:y?.enchantment}))}})
}
export function writePresets(presets,storage=localStorage){storage.setItem(PRESET_KEY,JSON.stringify({version:1,presets}))}
export function putPreset(list,name,deck,cards,key=undefined){
 name=presetName(name);deck=checkedDeck(deck,cards);
 const match=list.find(p=>p.name===name);if(match&&key!==match.key)throw Error('同名プリセットがあります');
 if(key!==undefined&&!list.some(p=>p.key===key))throw Error('上書き対象がありません');
 if(key===undefined&&list.length>=LIMIT)throw Error('保存上限は'+LIMIT+'件です');
 const next=[...list],item={key:key??('user-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10)),name,deck};
 const i=next.findIndex(p=>p.key===item.key);if(i<0)next.push(item);else next[i]=item;
 return {list:next,item}
}
export function exportDeck(name,deck,cards){return JSON.stringify({format:'sot-deck',version:1,name:presetName(name),deck:checkedDeck(deck,cards)},null,2)}
export function importDeck(text,cards){
 if(typeof text!=='string'||text.length>65536)throw Error('ファイルサイズが大きすぎます');
 let obj;try{obj=JSON.parse(text)}catch{throw Error('JSON形式のファイルを選んでください')}
 if(obj?.format!=='sot-deck'||obj.version!==1)throw Error('対応していないデッキファイル');
 return {name:presetName(obj.name),deck:checkedDeck(obj.deck,cards)}
}
