// Short landscape viewports get a dedicated, paged presentation. No game state
// is stored here; every action still goes through the existing controllers.
export const PHONE_QUERY = '(orientation: landscape) and (max-height: 580px) and (max-width: 1200px)';
export const PORTRAIT_QUERY = '(orientation: portrait) and (max-width: 650px) and (pointer: coarse)';
export const phoneLandscape = () => !!globalThis.window?.matchMedia?.(PHONE_QUERY).matches;
export const phonePortrait = () => !!globalThis.window?.matchMedia?.(PORTRAIT_QUERY).matches;
const pages = new Map();
const make = (tag, cls, str='') => {const el=document.createElement(tag);el.className=cls;if(str)el.textContent=str;return el};
const action = (label, fn) => {const el=make('button','phone-control',label);el.type='button';el.addEventListener('click',e=>{e.stopPropagation();fn()});return el};
const show = (el,yes) => {el.classList.toggle('phone-off',!yes)};
const native = root => !!root?.ownerDocument?.createElement;
export function pageBounds(total,size,index=0){size=Math.max(1,Math.floor(size)||1);total=Math.max(0,Math.floor(total)||0);index=Math.floor(index)||0;const count=Math.max(1,Math.ceil(total/size));const page=Math.max(0,Math.min(count-1,index));return {count,page,start:page*size,end:Math.min(total,(page+1)*size)}}
export function paginate(container,items,key,size,{navHost=null}={}){
 if(!container||!native(container))return;
 const old=(navHost??container.parentElement)?.querySelector(':scope > [data-phone-pager="'+key+'"]');old?.remove();
 const list=[...items],nav=make('div','phone-pager');nav.dataset.phonePager=key;
 const status=make('span','phone-page-status');
 const prev=action('‹ 前',()=>go((pages.get(key)||0)-1)),next=action('次 ›',()=>go((pages.get(key)||0)+1));
 nav.append(prev,status,next);
 function go(index){const b=pageBounds(list.length,size,index);pages.set(key,b.page);list.forEach((x,i)=>show(x,i>=b.start&&i<b.end));status.textContent=(b.page+1)+' / '+b.count;prev.disabled=b.page===0;next.disabled=b.page===b.count-1;nav.hidden=b.count<=1}
 go(pages.get(key)||0);if(navHost)navHost.append(nav);else container.after(nav);
}
function group(parent,items,cls='phone-rows'){const list=[...items];if(!list.length)return null;const el=make('div',cls);parent.insertBefore(el,list[0]);list.forEach(x=>el.append(x));return el}
function tabs(host,entries,key,defaultTab=0){const list=entries.filter(e=>e.el);if(list.length<2){list.forEach(e=>show(e.el,true));return}
 const bar=make('nav','phone-tabs');host.prepend(bar);const btns=list.map((e,i)=>action(e.label,()=>go(i)));bar.append(...btns);
 function go(i){i=Math.min(Math.max(i,0),list.length-1);pages.set(key,i);list.forEach((e,j)=>{show(e.el,j===i);btns[j].setAttribute('aria-pressed',String(j===i))})}
 go(pages.get(key)??defaultTab);
}
const cardPage=()=>innerWidth>=800?5:4;
const rowPage=()=>innerHeight<=360?2:3;
export function resetPhonePage(key){pages.delete(key)}
export function preparePhoneRun(root,{room='',screen='',reset=false}={}){
 if(!native(root)||!phoneLandscape())return;
 if(reset){pages.delete('run-tab');for(const k of ['shop-tab','shop-cards','library-tab','library-apply','library-remove','core-cards','run-enemy-rewards','equip-rows','last-pack'])pages.delete(k)}
 const shell=root.querySelector('.runPanel');if(!shell)return;
 shell.classList.add('phone-run');
 const deck=shell.querySelector('.visual-deck');
 if(shell.classList.contains('deck-mode')&&deck){
  const a=deck.querySelector('.visual-deck-grid'),p=deck.querySelector('.visual-pool');
  paginate(a,a.children,'deck-equipped',innerWidth>=900?5:4);
  if(p)paginate(p,p.children,'deck-owned',innerWidth>=900?4:3);
  return;
 }
 const header=shell.querySelector(':scope > header');if(!header){shell.classList.add('phone-run-new');return}
 const panels=[...shell.querySelectorAll(':scope > .beta-panel:not(.visual-deck)')];
 const equip=panels.at(-1)?.querySelector('.leather-pockets')?panels.pop():null;
 const result=panels.length>1&&panels[0].querySelector('h2')?.textContent==='獲得カード'?panels.shift():null;
 const primary=panels[0];const footer=shell.querySelector(':scope > footer');
 const view=make('div','phone-run-view');
 if(primary)primary.before(view);else if(footer)footer.before(view);else shell.append(view);
 if(primary)view.append(primary);if(equip)view.append(equip);if(result)view.append(result);
 const admin=make('section','beta-panel phone-admin');if(footer){const h=make('h2','','ラン管理');admin.append(h,footer);view.append(admin)}
 if(primary){primary.classList.add('phone-primary');const sub=primary.querySelector('.beta-map');if(sub){
   const nodes=[...sub.children],active=nodes.find(x=>x.querySelector('button:not(:disabled)'));if(active){
    nodes.forEach(x=>show(x,x===active));const nums=nodes.indexOf(active)+1;const progress=make('div','phone-map-progress','地点 '+nums+' / '+nodes.length);sub.before(progress);
    const rail=make('div','phone-map-rail');nodes.forEach((_,i)=>{const dot=make('span',i<nums-1?'done':i===nums-1?'current':'',String(i+1));rail.append(dot)});progress.after(rail);sub.classList.add('phone-map');
   }
  }
  if(room==='shop'){
   const shelf=primary.querySelector('.pack-shelf'),grid=primary.querySelector('.reward-card-grid'),h3=primary.querySelector('h3');
   if(shelf&&grid){const a=group(primary,[shelf],'phone-shop-tab'),b=group(primary,[h3,grid].filter(Boolean),'phone-shop-tab');const area=group(primary,[a,b],'phone-shop-content');tabs(area,[{el:a,label:'パック'},{el:b,label:'単品カード'}],'shop-tab');paginate(grid,grid.children,'shop-cards',cardPage());}
   const controls=[...primary.querySelectorAll(':scope > button')];group(primary,controls,'phone-room-actions');
  }else if(room==='rest'){
   const heals=[...primary.querySelectorAll(':scope > button')].filter(b=>['restheal','resttherapy'].includes(b.dataset.run));group(primary,heals,'phone-heal-options');
   const rows=[...primary.querySelectorAll(':scope > .beta-equip')];for(const row of rows){const desc=row.querySelector('small'),title=row.querySelector('b');if(desc&&title)row.insertBefore(action('詳細',()=>phoneInfo(title.textContent,desc.textContent)),row.lastElementChild)}group(primary,rows,'phone-passive-options');group(primary,[...primary.querySelectorAll(':scope > button[data-run="leave"]')],'phone-room-actions');
  }else if(room==='library'){
   const rows=[...primary.querySelectorAll(':scope > .beta-equip')];const removeRows=rows.filter(x=>x.querySelector('[data-run^="remove:"]')),others=rows.filter(x=>!removeRows.includes(x));
   const h3=[...primary.querySelectorAll(':scope > h3')].find(x=>x.textContent==='解除（無料）');
   const remove=group(primary,[h3,...removeRows].filter(Boolean),'phone-library-tab');
   const actions=[...primary.children].filter(x=>x!==remove&&x!==primary.querySelector('h2')&&x.dataset.run!=='leave');
   const apply=group(primary,actions,'phone-library-tab');const area=group(primary,[apply,remove].filter(Boolean),'phone-library-content');
   if(area)tabs(area,[{el:apply,label:'付与・変更'},{el:remove,label:'解除'}],'library-tab');
   if(apply){const gp=group(apply,others);if(gp)paginate(gp,gp.children,'library-apply',rowPage())}
   if(remove){const gp=group(remove,removeRows);if(gp)paginate(gp,gp.children,'library-remove',rowPage())}
   group(primary,[...primary.querySelectorAll(':scope > button[data-run="leave"]')],'phone-room-actions');
  }else{
   const grid=primary.querySelector('.reward-card-grid');if(grid)paginate(grid,grid.children,'core-cards',cardPage());
   const offers=[...primary.querySelectorAll(':scope > .beta-offer')];if(offers.length){const gp=group(primary,offers,'phone-offer-grid');paginate(gp,gp.children,'run-offers-'+screen,innerHeight<=330?2:3)}
   const rows=[...primary.querySelectorAll(':scope > .beta-equip')];if(rows.length){const gp=group(primary,rows,'phone-rows');paginate(gp,gp.children,'run-enemy-rewards',rowPage())}
  }
 }
 if(equip){const rows=[...equip.querySelectorAll(':scope > .beta-equip')];const gp=group(equip,rows,'phone-rows');if(gp)paginate(gp,gp.children,'equip-rows',rowPage())}
 if(result){const grid=result.querySelector('.reward-card-grid');if(grid)paginate(grid,grid.children,'last-pack',cardPage())}
 if(reset)pages.set('run-tab',0);
 // The normal screen remains reachable, even when a new reward panel appears.
 tabs(view,[{el:primary,label:'現在地'},{el:equip,label:'装備'},{el:result,label:'獲得カード'},{el:admin,label:'管理'}],'run-tab');
}
export function preparePhoneCodex(root,tab){
 if(!native(root)||!phoneLandscape())return;
 root.classList.add('phone-codex');
 const p=root.querySelector(':scope > .beta-panel');if(!p)return;
 const grid=p.querySelector('.codex-grid');if(grid)paginate(grid,grid.children,'codex-cards',cardPage()+1);
 else {const rows=[...p.querySelectorAll(':scope > .beta-equip')];const gp=group(p,rows);if(gp)paginate(gp,gp.children,'codex-'+tab,innerHeight<=330?2:3)}
}
export function preparePhoneMenu(root){
 if(!native(root)||!phoneLandscape())return;
 const menu=root.querySelector('.menu'),head=menu?.querySelector('.menuhead'),setup=menu?.querySelector('.setup');if(!head||!setup)return;
 menu.classList.add('phone-menu');
 // Public build hides the independent test; don't offer a dead navigation target.
 if(getComputedStyle(setup).display==='none')return;
 const open=action('独立戦闘（開発用）',()=>{show(head,false);show(setup,true);menu.classList.add('phone-testing')});
 head.append(open);show(setup,false);
 const back=action('‹ タイトル',()=>{show(setup,false);show(head,true);menu.classList.remove('phone-testing')});setup.prepend(back);
 const kids=[...setup.children].filter(x=>x!==back&&x.dataset.action!=='battle'&&x.id!=='menuError');
 const chunks=[];let list=[];
 for(const el of kids){if(el.classList.contains('presetPanel')||el.classList.contains('cardFilters')||el.classList.contains('deckgrid')){if(list.length)chunks.push(group(setup,list,'phone-test-page'));list=[];chunks.push(group(setup,[el],'phone-test-page'))}else if(el.classList.contains('conceptLegend')){chunks.push(group(setup,[el],'phone-test-page'))}else list.push(el)}
 if(list.length)chunks.push(group(setup,list,'phone-test-page'));
 const host=make('div','phone-test-tabs');back.after(host);chunks.forEach(x=>host.append(x));tabs(host,chunks.map((el,i)=>({el,label:['敵・装備','プリセット','コンセプト','検索','デッキ'][i]??'設定 '+(i+1)})),'test-tab');
 const grid=setup.querySelector('.deckgrid');if(grid)paginate(grid,grid.children,'test-deck',4);
}
export function preparePhoneHand(root){
 if(!native(root))return;const el=root.querySelector('#hand');if(!el)return;
 const footer=root.querySelector('#battleMain footer');if(!footer)return;
 if(!phoneLandscape()){footer.querySelector('[data-phone-pager="hand"]')?.remove();[...el.children].forEach(x=>show(x,true));return}
 const size=innerWidth>=800?6:5;
 // render() runs every 100 ms; pager is stable unless the actual hand changes.
 const sig=[...el.children].map(x=>x.dataset.slot).join(',')+'|'+size;
 const existing=footer.querySelector('[data-phone-pager="hand"]');
 if(existing&&existing.dataset.signature===sig&&el.dataset.phoneHandMarkup===el.dataset.markup)return;
 paginate(el,el.children,'hand',size,{navHost:footer});const nav=footer.querySelector('[data-phone-pager="hand"]');if(nav)nav.dataset.signature=sig;el.dataset.phoneHandMarkup=el.dataset.markup;
}
export function installPhoneOrientation(){
 if(!globalThis.document?.body?.append||!globalThis.window?.matchMedia)return;
 const overlay=make('div','phone-rotate');overlay.setAttribute('role','status');
 overlay.innerHTML='<div><span aria-hidden="true" class="phone-rotate-icon">↻</span><strong>端末を横向きにしてください</strong><p>Shade of Twilight は横画面でプレイできます。</p></div>';
 document.body.append(overlay);
}

// Expanded reading is deliberately separate from the fixed gameplay view.
export function phoneInfo(title,content,{onClose=()=>{}}={}){
 const dlg=make('dialog','phone-info-dialog');const header=make('div','phone-info-head'),h=make('strong','',title);
 const close=action('閉じる',()=>dlg.close());header.append(h,close);
 const body=make('div','phone-info-body');if(typeof content==='string')body.textContent=content;else body.append(content);
 dlg.append(header,body);document.body.append(dlg);dlg.addEventListener('close',()=>{dlg.remove();onClose()},{once:true});dlg.showModal();close.focus();
 return dlg;
}
