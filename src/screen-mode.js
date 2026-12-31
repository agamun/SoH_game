// Fullscreen requires a real user activation. Landscape lock is best-effort,
// never a prerequisite for playing. Keep the UI usable when either API fails.
export const screenButton=()=>'<button type="button" class="screen-toggle" data-screen-toggle aria-label="全画面表示を切り替える"><span class="screen-enter">⛶ 全画面</span><span class="screen-exit">⛶ 解除</span></button>';
export function fullscreenElement(doc){return doc.fullscreenElement||doc.webkitFullscreenElement||null}
export async function toggleFullscreen(doc,screen,{enterOnly=false}={}){
 const active=fullscreenElement(doc);
 if(active){
  if(enterOnly)return true;
  const exit=doc.exitFullscreen||doc.webkitExitFullscreen;
  if(!exit)return false;
  await exit.call(doc);return true;
 }
 const root=doc.documentElement,request=root.requestFullscreen||root.webkitRequestFullscreen;
 if(!request)return false;
 await request.call(root);
 if(fullscreenElement(doc)){
  try{await screen?.orientation?.lock?.('landscape')}catch{/* browser/OS may not allow locking */}
 }
 return Boolean(fullscreenElement(doc));
}
export function initScreenMode(doc=document,win=window){
 if(!doc.documentElement?.dataset||typeof doc.addEventListener!=='function')return;
 let attempted=false,timer=null;
 const sync=()=>{doc.documentElement.dataset.fullscreen=fullscreenElement(doc)?'on':'off'};
 const hint=()=>{
  let el=doc.getElementById('screenHint');
  if(!el){el=doc.createElement('div');el.id='screenHint';el.setAttribute('role','status');doc.body.append(el)}
  el.textContent='ブラウザが全画面表示を許可しませんでした。横向きにしてこのままプレイできます。';
  el.hidden=false;win.clearTimeout(timer);timer=win.setTimeout(()=>{el.hidden=true},5000);
 };
 const activate=async enterOnly=>{
  try{if(!await toggleFullscreen(doc,win.screen,{enterOnly}))hint()}catch{hint()}finally{sync()}
 };
 doc.addEventListener('fullscreenchange',sync);
 doc.addEventListener('webkitfullscreenchange',sync);
 doc.addEventListener('click',e=>{
  const button=e.target.closest?.('[data-screen-toggle]');
  if(button){attempted=true;activate(false);return}
  if(!attempted&&e.target.closest?.('[data-action="run"],[data-action="tutorial"]')&&win.matchMedia?.('(pointer: coarse)').matches){
   attempted=true;activate(true);
  }
 });
 sync();
}
