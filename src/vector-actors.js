// 0.3: original angular silhouettes. All coordinates are authored geometric shapes.
// All bodies, weapons and individual poses are independent from the combat simulation.
const poly=(points,fill,stroke='#62676c',width=1.15)=>'<polygon points="'+points+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'" stroke-linejoin="round"/>';
const path=(d,fill,stroke='none',width=1.2)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'" stroke-linejoin="round" stroke-linecap="round"/>';
const line=(d,stroke,width=2)=>path(d,'none',stroke,width);
const ring=(x,y,r,color,width=2)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="none" stroke="'+color+'" stroke-width="'+width+'"/>';
const ellipse=(x,y,rx,ry,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"/>';
const group=(content,transform='')=>'<g'+(transform?' transform="'+transform+'"':'')+'>'+content+'</g>';
const dark='#202326',mid='#41464b',light='#a1a6ac',white='#e5e7e9',black='#111315',outline='#7d8288';
const blade=(x=0,y=0)=>group(poly('0,0 10,-4 15,-98 8,-114 -1,-100',light,white,1.5)+poly('1,-100 8,-114 8,-10 1,0','#e2e4e7','none')+line('M-9 0H24','#9c9fa3',5)+poly('5,4 13,4 13,26 5,29',dark,outline)+line('M2 29H16',light,3),'translate('+x+' '+y+')');
const katana=()=>path('M0 0 Q17 -7 14 -105 L8 -111 Q6 -39 -6 -7Z',light,white,1)+line('M-13 1H16',light,3)+path('M-4 3H4L3 30H-4Z',dark,outline);
const rapier=()=>path('M0 0L4 -125 7 -132 9 -125 8 0Z',white,light,1)+path('M-9 0Q-18 12 3 16 24 12 16 0M-13 0H20','none','#a9abaa',3)+line('M3 15V30',outline,5);
const gun=(c)=>poly('0,-13 64,-13 76,-6 114,-6 114,1 71,1 62,9 19,9 5,20 -5,15 -2,0 -22,4 -22,-8',dark,outline,1.6)+poly('15,-10 58,-10 63,-4 16,-4',light,'none')+poly('28,-16 43,-16 47,-11 25,-11',c,'none')+line('M82 -2H111',c,2)+line('M18 9L29 24H40L37 9',outline,3);
const shield=(c)=>poly('0,-30 29,-16 25,27 0,51 -25,27 -29,-16',dark,outline,2)+poly('0,-21 20,-11 17,23 0,38 -17,23 -20,-11',mid,c,1.5)+line('M0 -19V38M-16 -5H16',c,1.5);
const hammer=()=>poly('-22,-87 27,-87 34,-59 -26,-59',mid,outline,2)+poly('-3,-59 6,-59 8,25 -4,25',dark,outline)+line('M-19 -80H22',light,3);
const hat=(kind,c)=>kind==='hunter'?
 poly('65,44 86,14 123,29 133,45 151,51 135,58 55,54',dark,light,1.8)+poly('82,18 58,0 61,21 48,3 50,29 82,39',white,mid,1)+line('M67 43L129 44',c,2.5):
 kind==='ronin'?poly('55,40 104,12 152,41 132,49 72,49',dark,outline,1.8)+line('M82 32L129 32',c,1.6):
 kind==='jester'?poly('72,47 47,15 91,34 100,10 115,33 151,10 133,48',dark,outline,1.5)+ring(47,15,4,c)+ring(151,10,4,c):
 kind==='duelist'?poly('70,39 81,16 122,16 135,37 117,40 108,26 81,47',light,outline)+path('M76 35L61 55 80 70 84 44Z',white,outline):
 kind==='helmet'?poly('74,31 91,19 123,19 135,38 133,59 112,73 78,58',mid,outline)+poly('78,41 132,39 123,50 85,51',black,outline)+line('M92 46H116',c,3):
 kind==='sniper'?poly('75,31 90,19 123,23 136,40 124,49 77,48',dark,outline)+poly('79,44 128,43 128,52 82,54',black,c,1.5)+line('M97 48H124',c,2):
 kind==='mask'?poly('78,28 124,28 139,47 122,71 86,62 69,45',light,outline)+poly('80,42 96,47 81,51',black,'none')+poly('118,41 132,44 116,50',black,'none'):
 kind==='hood'?poly('70,39 94,15 123,24 142,53 119,73 76,65',dark,outline)+poly('83,34 117,34 130,48 110,64 86,59',black,'none')+line('M98 47L119 46',c,2):'';
const humanDefs={
 player:['hunter','#d3d6da','executioner','coat'],
 E001:['hood','#9ea4a9','claws','ragged'],
 E002:['helmet','#a9aaad','shield','armor'],
 E003:['helmet','#a1a5aa','shield','dummy'],
 E004:['helmet','#cd8a84','hammer','armor'],
 E005:['mask','#d8b775','staff','coat'],
 E009:['helmet','#939faa','hammer','armor'],
 E018:['jester','#bba4d7','dagger','ragged'],
 E019:['mask','#cbb884','cards','coat'],
 E020:['hood','#e58f62','claws','ragged'],
 E021:['helmet','#7ec5d1','gun','armor'],
 E022:['hood','#c3b289','case','coat'],
 E023:['sniper','#db8b86','gun','coat'],
 E024:['jester','#dda998','dagger','coat'],
 E025:['mask','#86bbed','rapier','duelist'],
 E026:['helmet','#f1cb72','sword','machine'],
 E027:['helmet','#e19c52','hammer','machine'],
 E028:['hood','#d4aeba','claws','robe'],
 E029:['helmet','#eb6f4f','shield','armor'],
 E030:['helmet','#a1c3e5','staff','armor'],
 E031:['mask','#8ed5d8','shield','machine'],
 E032:['jester','#b2a1dc','staff','robe'],
 E033:['helmet','#93a88d','sword','armor'],
 E034:['mask','#e9a2bc','claws','coat'],
 E035:['hood','#8ab6c7','staff','ragged'],
 E036:['sniper','#e6d7b3','gun','armor'],
 E037:['helmet','#ff9459','hammer','ragged'],
 E038:['mask','#86bb92','book','robe'],
 E039:['hood','#b2b6de','cards','robe'],
 E109:['mask','#dbb5df','claws','duelist'],
 E110:['helmet','#ebc18d','gun','machine'],
 E111:['mask','#96d7c9','staff','machine'],
 E112:['mask','#a0a3ad','shield','dummy'],
 E113:['helmet','#ee9d96','staff','machine'],
 E114:['helmet','#a1bce8','shield','machine'],
 E115:['mask','#a1d28c','cards','machine'],
 E101:['ronin','#c5a477','katana','robe'],
 E102:['mask','#a8ce9c','case','coat'],
 E103:['helmet','#7cdbe1','claws','machine'],
 E104:['duelist','#c9b3de','rapier','duelist']
};
function weapon(kind,c,pose){
 const active=pose.kind==='attack',guard=pose.kind==='defense',motion=pose.motion;
 let angle=active?(motion==='overhead'?-55:motion==='thrust'?85:motion==='iai'?120:65):guard?28:-24;
 if(kind==='gun')return group(gun(c),active||kind==='gun'?'translate(122 92) rotate(-3) scale(.83)':'translate(124 100) rotate(20)');
 if(kind==='case')return active?group(poly('-42,-38 65,-38 77,18 -39,18',dark,outline,2)+line('M-37 -35Q-16 -62 13 -20T77 -48M-34 -23Q18 14 46 -40T105 -9M-28 -5Q20 39 59 4',c,5),'translate(113 110)'):group(poly('-2,-8 53,-8 60,38 -7,38',dark,outline,2)+path('M11 -8V-15H36V-8','none',light,3)+line('M-3 8H56M28 -8V38',c,1.5),'translate(121 126)');
 if(kind==='shield')return group(shield(c),guard?'translate(138 89)':'translate(137 123) scale(.86)');
 if(kind==='cards')return group(poly('0,-18 20,-25 34,12 12,20',dark,c,2)+poly('17,-18 39,-20 42,21 22,22',white,outline)+path('M28 -7L33 0 28 7 23 0Z',c),'translate(144 93)');
 if(kind==='claws')return group(poly('-8,-10 16,-10 30,9 20,28 -7,21',mid,outline)+line('M10 -10L34 -30M19 -2L44 -18M25 9L51 1',c,3),'translate(142 100) rotate('+ (active?-10:18)+')');
 if(kind==='staff')return group(line('M0 -105V27',outline,5)+ring(0,-112,15,c,3)+line('M0 -126v28m-14 -14h28',c,2),'translate(148 107) rotate('+angle+')');
 if(kind==='hammer')return group(hammer(),'translate(145 100) rotate('+angle+')');
 if(kind==='dagger')return group(path('M0 0L4 -45 13 -55 15 -10 10 0Z',light,white)+line('M-6 0H20',outline,3)+line('M4 2V22',light,5),'translate(145 100) rotate('+angle+')');
 if(kind==='executioner'&&!active&&!guard) return group(blade(),'translate(74 125) rotate(-36)'); // sealed sword on back
 const shape=kind==='katana'?katana():kind==='rapier'?rapier():blade();
 return group(shape,'translate('+(active?148:136)+' '+(guard?86:104)+') rotate('+angle+')');
}
function human(id,pose){
 const [head,c,gear,body]=humanDefs[id]??humanDefs.E001,hero=id==='player',active=pose.kind==='attack',guard=pose.kind==='defense',machine=body==='machine',armored=body==='armor'||machine;
 const main=hero?'#c7cbd0':dark,side=hero?'#767e85':mid,trim=hero?'#e3e5e7':light,edge=hero?'#9ca1a6':outline,hood=hero?black:dark;
 const stance=active?'translate(9 2) rotate(5 110 130)':guard?'translate(-4 2) rotate(-6 110 120)':pose.kind==='hit'?'translate(-7 2) rotate(-9 110 130)':pose.kind==='stagger'?'rotate(-17 100 160)':pose.kind==='death'?'translate(0 120) rotate(76 100 105)':'';
 const coat=body==='coat'||body==='robe'||body==='ragged'||body==='duelist';
 let back=coat?poly(body==='robe'?'72,70 133,67 156,171 111,186 54,174':'73,70 128,65 148,168 104,178 67,193 48,174',hero?'#7c848b':black,edge):'';
 if(id==='player'&&!active&&!guard){back+=weapon(gear,c,pose)}
 let legs=poly('78,129 105,128 97,177 82,204 59,204 73,174',side,edge)+poly('108,128 132,127 '+(active?'155,173 170,204 143,204 124,176':'135,177 151,204 126,204 108,178'),main,edge)+poly('61,195 84,195 80,208 52,208 53,203',dark,edge)+poly((active?'142,195 164,195 176,208 143,208':'126,195 146,195 160,208 126,208'),dark,edge);
 if(body==='robe')legs=poly('77,128 135,128 148,181 126,195 110,187 85,195 55,182',main,edge,2)+line('M95 140L79 184M113 139L128 185',trim,2)+poly('65,189 88,189 89,207 54,207',dark,edge)+poly('126,190 144,190 156,207 123,207',dark,edge);
 if(body==='duelist')legs=poly('84,129 105,128 94,168 74,205 56,205 75,163',main,edge)+poly('111,129 130,129 150,167 165,205 143,205 123,174',mid,edge)+line('M73 174L63 197M147 173L155 197',trim,4);
 const torso=poly(armored?'67,68 83,58 123,58 147,72 137,120 120,139 82,135 67,110':'74,65 93,62 119,61 138,73 133,112 119,139 78,135 68,109',main,edge,1.8)+poly('76,67 95,79 116,63 105,117 80,132 70,109',side,edge)+poly('97,78 113,66 105,113 94,119',hero?white:mid,'none')+line('M79 130L124 130',trim,3);
 const details=armored?poly('74,67 89,61 108,76 130,60 145,71 137,92 118,88 111,125 94,125 87,86 70,91',mid,outline)+line('M95 88L107 98 119 88M91 110H115',c,machine?4:2):body==='robe'?line('M78 81L124 120M79 122L124 78',c,2):line('M86 82L102 112M112 75L105 120',c,1.6);
 const cape=body==='ragged'?poly('65,69 78,73 65,131 49,170 58,137 43,145 52,108',black,edge):body==='duelist'?poly('124,65 147,68 169,132 151,158 128,132',mid,edge):'';
 const armBack=poly('73,70 55,85 49,118 65,124 81,92',side,edge)+poly('49,113 63,112 72,132 53,134',hero?mid:dark,edge);
 const arm=active?poly('127,70 144,77 171,92 162,107 137,97 121,86',main,edge)+poly('159,91 173,92 182,105 168,114 157,105',hero?mid:dark,edge):guard?poly('128,70 140,82 132,107 108,99 104,85 122,91',main,edge)+poly('106,83 122,87 118,102 101,101',mid,edge):poly('128,69 143,77 152,108 141,121 122,97',main,edge)+poly('140,109 153,107 158,127 142,132',hero?mid:dark,edge);
 let face=poly('82,42 118,40 131,48 122,66 99,71 79,58',hood,edge)+line('M99 49L122 47',hero?'#555c64':c,hero?1.5:2.5)+hat(head,c);
 if(machine)face+=ring(104,48,10,c,2)+line('M104 33V38M104 58V64',c,2);
 if(body==='dummy')face+=line('M85 43L124 61M124 43L85 61',c,2);
 return group(back+legs+cape+armBack+torso+details+face+arm+(id==='player'&&!active&&!guard?'':weapon(gear,c,pose)),stance);
}
function monster(id,pose){
 const colors={E006:'#c6ab6d',E007:'#a294b3',E008:'#be9abe',E010:'#96c3a5',E105:'#bba3bf',E106:'#f0b076',E107:'#b78e9c',E108:'#a6a2b9'};
 const c=colors[id]??'#a8afb5',active=pose.kind==='attack';
 if(id==='E006')return path('M100 25H138L146 46Q136 55 150 90L177 155 185 170H52L60 155 89 90Q103 55 92 46Z',dark,outline,2)+poly('76,151 162,151 181,170 57,170',mid,c,2)+ring(119,24,12,c,3)+path('M115 168H124V190L119 198 113 190Z',light,outline)+line('M113 57Q95 123 89 151',c,3);
 if(id==='E106'){
  const wingL=poly(active?'107,82 14,5 17,70 34,98 13,125 83,119 104,143':'107,82 9,35 29,88 62,114 33,148 94,136',dark,outline,2)+poly('103,83 26,44 77,107 39,137 94,125',mid,c,1.5)+path('M35 91L48 151 54 123 67 170 72 112',c,'none');
  const both=wingL+group(wingL,'translate(240 0) scale(-1 1)');
  return both+poly('103,62 130,62 142,112 134,156 117,175 100,154 92,112',dark,c,2)+poly('107,52 134,45 146,58 169,67 141,72 127,91 109,82',mid,outline)+poly('116,51 103,30 129,43 142,18 144,51',dark,c)+line('M135 60L146 63',c,3)+poly('103,149 132,150 147,196 133,180 117,207 108,180 91,196',mid,c,1.5)+line('M110 111L125 141 130 119',c,3);
 }
 if(id==='E105'||id==='E007'){
  const tendrils=[['M91 125Q39 123 22 171 5 186 25 198',5],['M102 146Q68 187 83 209',6],['M142 128Q199 121 218 174 231 189 214 201',5],['M132 147Q153 189 151 210',6]];
  return path('M119 7Q27 15 32 112 32 185 121 201 211 184 208 102 202 20 119 7Z',black,c,1.4)+poly('119,21 176,48 190,117 164,171 120,189 74,170 48,117 63,48',mid,outline)+path('M123 40Q163 40 164 77 164 108 135 113 107 116 109 93 117 78 130 85 118 112 143 130 155 170 115 169 75 167 77 128 77 96 99 84 84 48 123 40Z',dark,c,2)+line('M121 71L149 76',c,2.5)+tendrils.map(([d,w])=>line(d,c,w)).join('')+line('M71 54L49 117 80 161M169 54L189 117 160 161',c,2);
 }
 if(id==='E107')return poly('24,177 47,118 72,126 89,91 111,110 135,81 171,119 185,109 217,177 202,194 36,195',dark,outline,2)+poly('44,178 83,135 113,165 142,124 193,179 137,191 87,192',mid,c)+ring(114,151,10,c,3);
 const tiny=id==='E010'||id==='E108',reach=active?23:0;
 return poly('100,35 129,27 155,60 143,97 161,129 151,171 118,181 83,172 71,132 91,97 80,60',dark,outline,2)+poly('88,56 123,44 145,60 130,75 100,76',mid,c)+line('M101 60L121 61M130 58L140 61',c,3)+poly('88,92 47,105 15,'+(142-reach)+' 26,158 69,135 92,121',dark,outline)+poly('145,93 185,100 223,'+(142-reach)+' 213,161 170,136 142,122',dark,outline)+poly('88,166 111,169 103,208 73,208',mid,outline)+poly('122,169 145,167 171,208 139,208',mid,outline)+(tiny?ring(119,123,22,c,3):poly('104,100 133,100 140,142 119,155 98,141',mid,c));
}
export function vectorActorMarkup(actor,pose={},player=false){
 const id=player?'player':actor?.def?.id,known=Object.hasOwn(humanDefs,id),content=known?human(id,pose):monster(id,pose);
 const direction=player?'':'translate(240 0) scale(-1 1)',deceased=actor?.hp<=0;
 return '<svg class="spriteImage vectorSprite" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 220" aria-hidden="true" focusable="false">'+ellipse(120,211,66,5,'#131517')+group(content,direction)+(deceased?line('M105 98L135 128M135 98L105 128','#9da1a4',4):'')+'</svg>';
}
