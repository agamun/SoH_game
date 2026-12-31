import test from 'node:test';
import assert from 'node:assert/strict';
import {responseUrl,communityMarkup} from '../src/community.js';
import {forecastMarkup,enemyDetailMarkup} from '../src/beta-ui.js';
const fake=(name='敵')=>({name,hp:20,maxHp:30,st:10,maxSt:20,block:5,t:2.5,period:10,stun:0,plan:{kind:'attack',name:'斬撃',power:4,hits:2},phaseIndex:0,def:{phases:[{name:'通常'}],passiveText:'防御力+2'}});
test('forecast visibly labels the detail control, and dialog contains live stats and announced actions',()=>{
 assert.match(forecastMarkup(fake(),0),/ⓘ 詳細/);
 assert.match(forecastMarkup(fake(),0),/data-info="0"/);
 const html=enemyDetailMarkup(fake('<敵>'),{name:'終撃',power:5,hits:1,kind:'attack'});
 for(const v of ['&lt;敵&gt;','20 / 30','10 / 20','ブロック','2.5 秒後','ターン終了時行動','終撃','防御力+2','data-action="close"'])assert.ok(html.includes(v),v);
 assert.doesNotMatch(enemyDetailMarkup(fake()),/ターン終了時行動/);
});
test('form URLs accept responder links only and reject hostile edit/other URLs',()=>{
 const url='https://docs.google.com/forms/d/e/test_ID/viewform';
 assert.equal(responseUrl(url),url);assert.equal(responseUrl('https://forms.gle/abc_123'),'https://forms.gle/abc_123');
 for(const v of ['',null,'javascript:alert(1)','http://forms.gle/abc','https://evil.example/forms/d/e/test/viewform','https://docs.google.com/forms/d/abc/edit','https://forms.gle.evil.example/abc','https://user@forms.gle/abc'])assert.equal(responseUrl(v),'');
});
test('unconfigured community pages never pretend to submit; configured forms link externally',()=>{
 const offline=communityMarkup({});
 assert.equal((offline.match(/受付準備中/g)||[]).length,2);
 assert.doesNotMatch(offline,/href="https:/);
 const online=communityMarkup({feedback:'https://forms.gle/feedback123',cards:'https://forms.gle/cards123'});
 assert.match(online,/href="https:\/\/forms.gle\/feedback123"/);
 assert.match(online,/href="https:\/\/forms.gle\/cards123"/);
 assert.doesNotMatch(online,/受付準備中/);
 assert.match(online,/noopener noreferrer/);
});

test('Google Forms setup creates two unpublished forms, avoids duplicates and prints responder config after publishing',async()=>{
 const fs=await import('node:fs/promises'),vm=await import('node:vm');
 const code=await fs.readFile(new URL('../tools/create_google_forms.gs',import.meta.url),'utf8'),forms=[],props=new Map(),logs=[];
 const mockForm=(title,published)=>{
  const f={title,published,items:[],id:'FORM'+forms.length,getId(){return this.id},getTitle(){return this.title},getEditUrl(){return 'https://docs.google.com/forms/d/'+this.id+'/edit'},getPublishedUrl(){return 'https://docs.google.com/forms/d/e/'+this.id+'/viewform'},supportsAdvancedResponderPermissions(){return true},isPublished(){return this.published}};
  for(const k of ['setDescription','setCollectEmail','setLimitOneResponsePerUser','setPublishingSummary','setConfirmationMessage'])f[k]=function(v){this[k+'Value']=v;return this};
  for(const k of ['addMultipleChoiceItem','addParagraphTextItem','addTextItem','addCheckboxItem'])f[k]=function(){const item={kind:k};for(const prop of ['setTitle','setChoiceValues','setRequired','setHelpText'])item[prop]=function(v){this[prop+'Value']=v;return this};this.items.push(item);return item};
  forms.push(f);return f;
 };
 const ctx=vm.createContext({FormApp:{create:mockForm,openById:id=>forms.find(f=>f.id===id)},PropertiesService:{getScriptProperties:()=>({getProperty:k=>props.get(k),setProperty:(k,v)=>props.set(k,v)})},console:{log:(...args)=>logs.push(args.join(' '))}});
 vm.runInContext(code+'\ncreateShadeOfTwilightForms(); createShadeOfTwilightForms();',ctx);
 assert.equal(forms.length,2);assert.deepEqual(forms.map(f=>f.items.length),[5,10]);assert(forms.every(f=>!f.published&&f.setCollectEmailValue===false&&f.setPublishingSummaryValue===false));
 assert.throws(()=>vm.runInContext('showShadeOfTwilightFormLinks()',ctx),/未公開/);
 forms.forEach(f=>f.published=true);vm.runInContext('showShadeOfTwilightFormLinks()',ctx);
 const cfg=JSON.parse(logs.at(-1));assert.equal(responseUrl(cfg.feedback),cfg.feedback);assert.equal(responseUrl(cfg.cards),cfg.cards);
});
