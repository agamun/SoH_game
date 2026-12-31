// Project-owned BGM assets; lightweight local synthesized SFX. No remote assets.
const KEY='sot-audio-settings-v1';
const clamp=v=>Math.max(0,Math.min(1,Number.isFinite(Number(v))?Number(v):0));
export function audioSettings(raw={}){return {music:clamp(raw?.music??.28),sfx:clamp(raw?.sfx??.42),muted:raw?.muted===true}}
const read=()=>{try{return audioSettings(JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{return audioSettings()}};
export class GameAudio{
 constructor(){this.settings=read();this.scene='silent';this.ctx=null;this.step=0;this.next=0;this.musicVoices=new Set();this.sfxVoices=new Set()}
 set(key,value){if(!['music','sfx','muted'].includes(key))return;this.settings=audioSettings({...this.settings,[key]:value});try{localStorage.setItem(KEY,JSON.stringify(this.settings))}catch{}this.applyVolume();if(this.settings.muted){this.stop(this.musicVoices);this.stop(this.sfxVoices);this.next=0}}
 unlock(){
  try{const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Audio)return;
   if(!this.ctx){const c=this.ctx=new Audio();this.music=c.createGain();this.sfx=c.createGain();this.master=c.createGain();this.music.connect(this.master);this.sfx.connect(this.master);this.master.connect(c.destination);this.master.gain.value=.55;
    const size=Math.floor(c.sampleRate*.15);this.noise=c.createBuffer(1,size,c.sampleRate);const data=this.noise.getChannelData(0);let seed=1881;for(let i=0;i<size;i++){seed=(Math.imul(1664525,seed)+1013904223)>>>0;data[i]=seed/2147483648-1}this.applyVolume();}
   if(this.ctx.state==='suspended'||this.ctx.state==='interrupted')this.ctx.resume()?.catch(()=>{});
  }catch{/* Audio unsupported: game continues silently. */}
 }
 applyVolume(){if(!this.ctx||!this.music||!this.sfx)return;const t=this.ctx.currentTime;this.music.gain.setTargetAtTime(this.settings.muted?0:this.settings.music,t,.025);this.sfx.gain.setTargetAtTime(this.settings.muted?0:this.settings.sfx,t,.025)}
 stop(set){for(const n of set){try{n.stop()}catch{}}set.clear()}
 rememberTitle(){try{if(this.scene==='title'&&Number.isFinite(this.track?.currentTime))sessionStorage.setItem('sot-title-position',String(this.track.currentTime))}catch{}}
 sync(scene,paused=false){
  const files={title:'Twilight_Title_Piano_Solo_Game.ogg',menu:'Twilight_Lobby_Jazz_Ballad_Game.ogg',battle:'Twilight_Battle_Shadow_Pulse_Game.ogg',boss:'Nightfall_Verdict_Game.ogg'};
  const name=Object.hasOwn(files,scene)?scene:'silent';if(typeof Audio==='undefined')return;
  if(!this.track)this.track=new Audio();const track=this.track;
  if(name!==this.scene){this.rememberTitle();track.pause();this.scene=name;if(name!=='silent'){track.src='/assets/audio/'+files[name];track.loop=true;track.preload='auto';if(name==='title'){try{const pos=Number(sessionStorage.getItem('sot-title-position'));if(pos>0){track.addEventListener('loadedmetadata',()=>{if(this.scene==='title'&&Number.isFinite(track.duration)&&track.duration>0)track.currentTime=pos%track.duration},{once:true})}}catch{}}}}
  track.volume=this.settings.muted?0:this.settings.music;
  if(paused||name==='silent'||!this.ctx||this.ctx.state!=='running'||this.settings.muted||!this.settings.music){track.pause();return}
  if(track.paused)track.play().catch(()=>{});
 }
 voice(node,volume,duration,start,music){const c=this.ctx,set=music?this.musicVoices:this.sfxVoices;if(set.size>=(music?28:24)){try{node.disconnect()}catch{}return}const g=c.createGain();g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(Math.max(.0001,volume),start+.012);g.gain.exponentialRampToValueAtTime(.0001,start+duration);node.connect(g);g.connect(music?this.music:this.sfx);set.add(node);node.onended=()=>{set.delete(node);node.disconnect();g.disconnect()};node.start(start);node.stop(start+duration+.025)}
 tone(from,to,duration,volume,type,start,music=false){const c=this.ctx,o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(from,start);o.frequency.exponentialRampToValueAtTime(to,start+duration);this.voice(o,volume,duration,start,music)}
 play(name){
  if(!this.ctx||this.ctx.state!=='running'||this.settings.muted||!this.settings.sfx)return;
  const c=this.ctx,t=c.currentTime+.006,beep=(a,b,d,v=.16,type='triangle',delay=0)=>this.tone(a,b,d,v,type,t+delay);
  switch(name){
   case'warning':beep(660,580,.12,.075,'sine');beep(660,580,.12,.075,'sine',.16);break;
   case'hit':{const n=c.createBufferSource();n.buffer=this.noise;this.voice(n,.19,.095,t,false);beep(160,58,.11,.2);break}
   case'block':beep(920,260,.11,.13,'triangle');break;
   case'guard':beep(523,523,.25,.13,'sine');beep(784,784,.29,.12,'triangle',.025);break;
   case'vibration':beep(130,100,.33,.22,'sine');beep(328,210,.22,.1);break;
   case'stagger':beep(380,110,.20,.13);break;
   case'heal':beep(392,660,.18,.11,'sine');break;
   case'use':beep(280,420,.07,.09,'sine');break;
   case'draw':beep(560,800,.07,.075,'sine');break;
   case'discard':beep(550,170,.09,.09,'sine');break;
   case'exhaust':beep(960,130,.23,.1,'triangle');break;
  }
 }
}
export function audioMarkup(settings){return '<details class="audioSettings"><summary>音量</summary><div><label>BGM <input type="range" min="0" max="100" value="'+Math.round(settings.music*100)+'" data-audio="music" aria-label="BGM音量"></label><label>効果音 <input type="range" min="0" max="100" value="'+Math.round(settings.sfx*100)+'" data-audio="sfx" aria-label="効果音音量"></label><label><input type="checkbox" data-audio="muted" '+(settings.muted?'checked':'')+'> ミュート</label></div></details>'}
