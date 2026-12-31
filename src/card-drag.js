// Pointer drag shared by deck editing and combat. Native HTML drag is not required.
export function bindCardDrag(root,{source,target,drop,start=()=>{},finish=()=>{}}){
 let state=null,ghost=null,highlight=null,suppress=false;
 const clearHighlight=()=>{highlight?.classList.remove('drop-ready');highlight=null};
 function refresh(e=state?.last){
  if(!ghost||!e)return;
  ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';
  clearHighlight();const t=target(e,state.source);if(t?.el){highlight=t.el;highlight.classList.add('drop-ready')}
  ghost.classList.toggle('valid-drop',!!t);
 }
 function cleanup(){clearHighlight();ghost?.remove();ghost=null;state?.source.el.classList.remove('drag-origin');state=null;finish()}
 root.addEventListener('pointerdown',e=>{
  if(state||e.button!==0||e.isPrimary===false)return;
  const s=source(e);if(!s)return;
  state={source:s,id:e.pointerId,x:e.clientX,y:e.clientY,last:e};start(s);
 });
 window.addEventListener('pointermove',e=>{
  if(!state||state.id!==e.pointerId)return;state.last=e;
  if(!ghost&&Math.hypot(e.clientX-state.x,e.clientY-state.y)>=8){
   ghost=document.createElement('div');ghost.className='card-drag-ghost';
   ghost.setAttribute('aria-hidden','true');ghost.style.width=Math.min(190,state.source.el.getBoundingClientRect().width)+'px';
   const face=state.source.el.querySelector('.sot-face')??state.source.el;ghost.append(face.cloneNode(true));document.body.append(ghost);
   state.source.el.classList.add('drag-origin');
  }
  if(ghost){e.preventDefault();refresh(e)}
 },{passive:false});
 window.addEventListener('pointerup',e=>{
  if(!state||state.id!==e.pointerId)return;
  const s=state.source,t=ghost?target(e,s):null,dragged=!!ghost;
  cleanup();if(dragged){suppress=true;setTimeout(()=>suppress=false,0);if(t)drop(s,t)}
 });
 window.addEventListener('click',e=>{if(suppress){suppress=false;e.preventDefault();e.stopImmediatePropagation()}},true);
 window.addEventListener('pointercancel',e=>{if(state?.id===e.pointerId)cleanup()});
 window.addEventListener('blur',()=>{if(state)cleanup()});
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&state)cleanup()});
 return {refresh,active:()=>!!ghost,cancel:()=>{if(state)cleanup()}};
}
