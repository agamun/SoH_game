import {sigil} from './enchant-sigil.js';
import {pictogramMarkup} from './card-icons.js';
import {linkTerms} from './guide-data.js';
import {enchantments,enchantText,enchantColors} from './enchantments.js';
import {types,icons,basicPowerText,displayDescription,relevantTerms} from './rules.js';
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export const conceptIcons={
 '汎用':{symbol:'◆',color:'#c6c2b9'},'唯一':{symbol:'✦',color:'#efd391'},
 'エーテル':{symbol:'ϟ',color:'#72d3e4'},'振動':{symbol:'≋',color:'#d9bb63'},
 '破裂':{symbol:'✕',color:'#99d38f'},'火傷':{symbol:'♨',color:'#ff9b67'},
 '操作':{symbol:'♠',color:'#c6a0ed'},'要塞':{symbol:'▣',color:'#81acd8'},
 '弾丸':{symbol:'⬥',color:'#d4c4a4'},'コア':{symbol:'★',color:'#edcca0'},'ねこばば':{symbol:'♣',color:'#e8bd9c'}
};
export function conceptTags(tags=[]){return [...new Set(tags.flatMap(t=>String(t).split('・').filter(Boolean)))]}
export function conceptPrefix(tags=[]){return conceptTags(tags).map(t=>conceptIcons[t]?.symbol??'•').join('')}
export function conceptMarkup(tags=[],labels=false){const list=conceptTags(tags);return list.length?'<span class="concepts">'+list.map(t=>{const v=conceptIcons[t]??{symbol:'•',color:'#abb5c0'};return '<span class="conceptTag" style="--concept:'+v.color+'" title="'+esc(t)+'" aria-label="'+esc(t)+'">'+esc(v.symbol)+(labels?' '+esc(t):'')+'</span>'}).join('')+'</span>':''}
export function uniqueMarkup(active){return '<span class="uniqueState '+(active?'uniqueOn':'uniqueOff')+'" title="戦闘中の全カードに同名がない場合のみ成立">'+(active?'✦ 唯一成立':'唯一不成立')+'</span>'}

export function cardView(c,{cost=c.cost,unique=false,names={},enchantment='none',preview=null}={}){
 const desc=displayDescription(c,names),flags=[enchantment!=='none'?enchantments[enchantment]:'',c.exhaust?'使い切り':'',unique?'唯一成立':''].filter(Boolean).join(' · ');
 return {id:c.id,artId:c.artId||c.id,enchantment,name:c.name,type:c.type,typeName:types[c.type],icon:icons[c.type],cost,power:basicPowerText(preview?{...c,basePower:preview.power,hits:preview.hits}:c)+(c.type==='attack'&&c.target==='all'?' · 敵全体':c.type==='attack'&&c.target==='random'?' · ランダム':c.type==='attack'&&c.target==='self'?' · 自分':c.type==='defense'&&c.target==='target'?' · 敵選択':''),preview:preview?{base:c.basePower,baseHits:c.hits,...preview}:null,concepts:c.tags,desc:enchantment!=='none'?desc+(desc?'\n':'')+'【'+enchantments[enchantment]+'】'+enchantText[enchantment]:desc,flags,flavor:c.flavor,terms:relevantTerms(desc+' '+flags+' '+c.tags.join(' '))};
}
export function powerMarkup(v){
 const p=v.preview;if(!p)return esc(v.power);
 const hitChange=p.hits!==p.baseHits;
 const change=hitChange?p.power*p.hits-p.base*p.baseHits:p.power-p.base;
 const differs=p.power!==p.base||p.hits!==p.baseHits;
 return '<span class="power-current '+(differs?(change>0?'power-up':change<0?'power-down':'power-neutral'):'')+'" title="'+esc('現在の補正込みの目安。対象の状態や使用時条件で変動します。基礎：'+p.base+'×'+p.baseHits)+'">'+esc(v.power)+(differs?' <span class="power-delta">('+ (hitChange?'合計':'')+(change>0?'+':'')+change+(hitChange?'':p.hits>1?'/回':'')+')</span>':'')+'</span>';
}
const availableCardArt=new Set('C001 C002 C003 C004 C005 C006 C007 C008 C009 C010 C011 C012 C013 C014 C015 C016 C017 C018 C019 C020 C021 C022 C023 C024 C025 C026 C027 C028 C029 C030 C031 C032 C033 C034 C035 C036 C037 C038 C039 C040 C041 C042 C043 C044 C045 C046 C047 C048 C049 C050 C051 C052 C053 C054 C055 C056 C090 C091 C092 C093 C094 C095 C096 C101 C102 C103 C104 C105 C106 C107 C108 C109 C110 C111 C112 C113 C114 C115 C116 C117 C118 C119 C120 C121 C122 C123 C124 C125 C126 C127 C128 C129 C130 C131 C132 C133 C134 C135 C136 C201 C202 C203 C204 C205 C206 C207 C208 C209'.split(' '));
export function artworkMarkup(v){
 const id=availableCardArt.has(v.artId)?v.artId:'';
 // Custom property is inert until the illustration mode's background-image rule is active.
 // The icon remains underneath, including for new cards without a raster asset.
 return '<div class="sot-art'+(id?' has-illustration':'')+'"'+(id?' style="--card-art:url(/assets/cards/'+id+'.webp)"':'')+'>'+pictogramMarkup(v)+'</div>';
}
export function cardFace(v){return handCardFace(v)}
// One antique card layout for battle, deck editor, codex and details, independent of the selected artwork.
export function handCardFace(v){
 const frame=conceptTags(v.concepts).includes('コア')?'core':v.type==='skill'?'special':v.type;
 const ench=Object.hasOwn(enchantColors,v.enchantment),color=ench?enchantColors[v.enchantment]:'#b69a63';
 const accent=conceptIcons[conceptTags(v.concepts).find(t=>t!=='コア')]?.color??'#b69a63';
 const flags=v.flags.split(' · ').filter(f=>f&&f!=='唯一成立');
 // Keep every actual effect in the DOM. CSS only limits the inline preview.
 const text=[flags.join(' · '),v.desc].filter(Boolean).join('\n')||'追加効果なし';
 return '<div class="sot-face sot-hand-face sot-antique-face'+(ench?' sot-enchanted':'')+(frame==='core'?' sot-core':'')+'" data-card-kind="'+esc(v.type)+'" style="--gem:'+color+';--accent:'+accent+'"><div class="hand-card-header"><span class="sot-cost">'+esc(v.cost)+'</span><span class="sot-type">'+esc(v.typeName)+conceptMarkup(v.concepts)+'</span>'+(ench?'<span class="sot-gem" title="'+esc(enchantments[v.enchantment])+'"><span>'+sigil(v.enchantment)+'</span></span>':'')+'</div><span class="sot-name">'+esc(v.name)+'</span><div class="hand-card-picture">'+artworkMarkup(v)+'<span class="sot-holo"></span></div><span class="sot-power">'+powerMarkup(v)+'</span><span class="sot-desc">'+esc(text)+'</span></div>';
}
export function detailMarkup(v,{terms=true,art=true}={}){
 return '<div class="detail-card '+esc(v.type)+'"><div class="detail-top"><span class="detail-cost">'+esc(v.cost)+'</span><span>'+esc(v.typeName)+'</span></div>'+(art?cardFace(v):'')+'<h3>'+esc(v.name)+'</h3>'+conceptMarkup(v.concepts,true)+'<div class="detail-power">'+powerMarkup(v)+'</div>'+(v.flags?'<div class="detail-flags">'+(terms?linkTerms(v.flags):esc(v.flags))+'</div>':'')+(v.desc?'<div class="detail-description">'+(terms?linkTerms(v.desc):esc(v.desc))+'</div>':'')+(v.flavor?'<div class="detail-flavor">'+esc(v.flavor)+'</div>':'')+(terms&&v.desc&&linkTerms(v.desc).includes('data-term=')?'<div class="detail-glossary">下線の用語を選ぶと解説が開きます。</div>':'')+'</div>'
}
