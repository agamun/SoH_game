import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {normalize,validate} from '../src/rules.js';
import {Battle} from '../src/battle.js';
import {cardView,cardFace,handCardFace,detailMarkup} from '../src/presentation.js';
import {pictogramSpec} from '../src/card-icons.js';
const read=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url)));
const c=normalize(read('cards/C125/card.json'),read('cards/C125/effects.json'));
const defs=['E101','E104'].map(id=>read('enemies/'+id+'/enemy.json'));
function setup(rupture){
 const b=new Battle([c],['C125'],2,true,()=>0,{catalog:defs,ids:['E101','E104']});b.start();
 b.self.hp=60;b.self.block=0;const enemy=b.enemies[1];enemy.rupture=rupture;enemy.ruptureCount=3;
 return {b,enemy,id:b.hand[0]};
}
test('血気循環 is valid, targeted defense, not generated or exhaust',()=>{assert(validate(c));assert.equal(c.type,'defense');assert.equal(c.target,'target');assert.equal(c.copyLimit,3);assert.equal(c.generatedOnly,false);assert.equal(c.exhaust,false)});
for(const [rupture,heal] of [[9,0],[10,3],[20,3]])test('血気循環 rupture '+rupture,()=>{
 const {b,enemy,id}=setup(rupture),hp=enemy.hp,energy=b.self.energy,other=b.enemies[0].ruptureCount;
 assert(b.play(id,1));assert.equal(b.self.block,12);assert.equal(b.self.hp,60+heal);assert.equal(b.self.energy,energy-1);assert.equal(enemy.ruptureCount,5);assert.equal(enemy.rupture,rupture);assert.equal(enemy.hp,hp);assert.equal(b.enemies[0].ruptureCount,other);assert.equal(enemy.offense,1);assert.equal(enemy.defense,0);
});
test('all card surfaces show vector icons without raster, foil retained, core compound tag recognized',()=>{
 const v=cardView(c,{enchantment:'fatal'});for(const h of [cardFace(v),handCardFace(v),detailMarkup(v)]){assert.match(h,/card-pictogram/);assert.match(h,/sot-enchanted/);assert.match(h,/sot-holo/);assert.doesNotMatch(h,/<img/)}
 const core=normalize(read('cards/C090/card.json'),read('cards/C090/effects.json'));assert.match(cardFace(cardView(core)),/sot-core/);
 const seen=new Map();for(const id of fs.readdirSync(new URL('../cards/',import.meta.url)).filter(x=>/^C\d+$/.test(x))){let v=cardView(normalize(read('cards/'+id+'/card.json'),read('cards/'+id+'/effects.json')));let spec=pictogramSpec(v).join(' ');assert(!seen.has(spec)||seen.get(spec)===v.name, id+' '+v.name+' shares '+seen.get(spec));seen.set(spec,v.name)}
});
