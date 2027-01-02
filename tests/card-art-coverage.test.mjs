import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {normalize} from '../src/rules.js';
import {cardView,artworkMarkup} from '../src/presentation.js';
const root=new URL('../',import.meta.url);
const read=p=>JSON.parse(fs.readFileSync(new URL(p,root)));
test('every defined card including generated ammo has its own present and registered WebP illustration',()=>{
 const ids=fs.readdirSync(new URL('cards/',root)).filter(id=>/^C\d+$/.test(id));
 const seen=new Set();
 for(const id of ids){
  const c=normalize(read('cards/'+id+'/card.json'),read('cards/'+id+'/effects.json'));
  const v=cardView(c);
  const art=artworkMarkup(v);
  assert.ok(art.includes('has-illustration'),id+' artwork not registered');
  assert.ok(art.includes('/assets/cards/'+v.artId+'.webp'),id+' wrong artwork path');
  const bytes=fs.readFileSync(new URL('assets/cards/'+v.artId+'.webp',root));
  assert.equal(bytes.subarray(0,4).toString(),'RIFF',id);
  assert.equal(bytes.subarray(8,12).toString(),'WEBP',id);
  // Explicit artId aliases are allowed, but default art must be unique.
  const sig=bytes.toString('base64');
  if(v.artId===id){assert.ok(!seen.has(sig),id+' duplicate default artwork');seen.add(sig);}
 }
});
