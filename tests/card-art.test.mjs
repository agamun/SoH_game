import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {normalize,validate} from '../src/rules.js';import {cardView,cardFace,handCardFace,detailMarkup,esc} from '../src/presentation.js';
test('all registered cards have vector pictograms',()=>{for(const id of fs.readdirSync(new URL('../cards/',import.meta.url)).filter(x=>/^C\d+$/.test(x))){const c=normalize(JSON.parse(fs.readFileSync(new URL('../cards/'+id+'/card.json',import.meta.url))));const h=cardFace(cardView(c));assert.ok(h.includes('class="card-pictogram"'),id);assert.ok(!h.includes('<img'),id)}});
test('art override and enchantment',()=>{const c=normalize({id:'C999',name:'test',type:'attack',basePower:5,artId:'C001'});validate(c);const h=cardFace(cardView(c,{enchantment:'fatal'}));assert.ok(h.includes('card-pictogram'));assert.ok(h.includes('sot-enchanted'));c.artId='../x';assert.throws(()=>validate(c))});

test('readable hand preserves all card names, artwork, effects and power',()=>{
 for(const id of fs.readdirSync(new URL('../cards/',import.meta.url)).filter(x=>/^C\d+$/.test(x))){
  const read=f=>JSON.parse(fs.readFileSync(new URL('../cards/'+id+'/'+f+'.json',import.meta.url)));
  const c=normalize(read('card'),read('effects')),v=cardView(c),h=handCardFace(v);
  assert.ok(h.includes('sot-hand-face'),id);
  assert.ok(h.includes('card-pictogram'),id);assert.ok(!h.includes('<img'),id);
  assert.ok(h.includes(esc(v.name)),id);
  assert.ok(h.includes(esc(v.power)),id);
  if(v.desc)assert.ok(h.includes(esc(v.desc)),id);
  if(c.exhaust)assert.ok(h.includes('使い切り'),id);
  const detail=detailMarkup(v,{art:false});
  assert.ok(detail.includes(esc(v.name)));
  if(v.desc)assert.ok(detail.replace(/<button[^>]*class="term-link"[^>]*>|<\/button>/g,'').includes(esc(v.desc)));
  assert.ok(!detail.includes('sot-face'));
 }
});
