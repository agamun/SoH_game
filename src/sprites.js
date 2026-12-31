// Sprite IDs are independent of battle IDs. This module never alters combat rules.
const ROOT='/assets/sprites';
export const motions={auto:'自動',slash:'横斬り',overhead:'振り下ろし',iai:'居合い',thrust:'突き',punch:'打撃',grapple:'掴み',sword_guard:'剣防御',gauntlet_guard:'腕防御',ready:'構え'};
export const effects={auto:'自動',none:'なし',slash:'斬撃',impact:'衝撃',fire:'炎',ether:'エーテル',shield:'結界',vibration:'振動',rupture:'破裂',core:'コア'};
const playerPoses={slash:'Attack/slash',overhead:'Attack/overhead',iai:'Attack/iai',thrust:'Attack/thrust',punch:'Attack/punch',grapple:'Attack/grapple',sword_guard:'Defense/sword_guard',gauntlet_guard:'Defense/gauntlet_guard',idle:'Idle/idle_sheathed',ready:'Idle/ready',attack:'Attack/slash',defense:'Defense/sword_guard',special:'Idle/ready',hit:'Reaction/hit_light',stagger:'Reaction/stagger',death:'Reaction/death'};
const validAssetId=id=>typeof id==='string'&&/^[a-z][a-z0-9_]{1,63}$/.test(id);
const validGameId=id=>typeof id==='string'&&/^E\d{3,6}$/.test(id);
export function makeSpriteMap(list){
 const map=new Map();
 if(!Array.isArray(list))return map;
 for(const item of list)if(validAssetId(item?.assetId)&&validGameId(item?.gameEnemyId)&&!map.has(item.gameEnemyId))map.set(item.gameEnemyId,item.assetId);
 return map;
}
export async function loadSpriteMap(){
 try{const r=await fetch(ROOT+'/enemy-map.json');if(!r.ok)return new Map();return makeSpriteMap((await r.json()).enemies)}catch{return new Map()}
}
export function pulse(actor,kind,enchantment='none',visual={}){
 actor.visualAction={serial:(actor.visualAction?.serial??0)+1,kind,enchantment,motion:visual.motion??'auto',effect:visual.effect??'auto',duration:visual.duration??480,hitCount:1};
}
const visualClock=new WeakMap();
export function poseFor(actor,now,battlePhase,player=false){
 if(!actor.hp)return {kind:player?'death':'idle',enchantment:'none'};
 if(player&&actor.stun)return {kind:'stagger',enchantment:'none'};
 if(battlePhase==='ready')return {kind:player?'ready':'idle',enchantment:'none'};
 const action=actor.visualAction;
 if(action){
  let state=visualClock.get(actor);
  if(!state||state.serial!==action.serial){state={serial:action.serial,started:now};visualClock.set(actor,state)}
  if(now-state.started<(action.duration??480)){const progress=Math.max(0,(now-state.started)/(action.duration??480));const cycle=(progress*Math.min(action.hitCount??1,6))%1;return {...action,lunge:Math.round(4+Math.sin(cycle*Math.PI)*12)}}
 }
 return {kind:'idle',enchantment:'none'};
}
export function pathFor(actor,pose,map,player=false){
 if(player)return ROOT+'/player/'+(playerPoses[pose.motion]??playerPoses[pose.kind]??playerPoses.idle)+'.webp';
 const id=map.get(actor.def?.id);
 return id?ROOT+'/enemies/'+id+'/'+(pose.kind==='attack'?'attack':'idle')+'.webp':null;
}
export function preloadSprites(map){
 if(typeof Image==='undefined')return;
 const paths=[...Object.values(playerPoses).map(p=>ROOT+'/player/'+p+'.webp')];
 for(const id of map.values())for(const p of ['idle','attack'])paths.push(ROOT+'/enemies/'+id+'/'+p+'.webp');
 for(const path of new Set(paths)){const img=new Image();img.src=path}
}
