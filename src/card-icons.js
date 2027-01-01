// Original, geometric pictograms drawn with SVG paths, not external illustrations.
// One principal symbol + optional compact secondary mark; the same card name keeps its icon.
const shapes={
 sword:'M14 85 71 17 85 13 81 27 25 93M19 64 39 84M13 94 27 80',
 slash:'M12 72Q49 24 88 18M17 86Q56 40 88 34M24 93 44 71',
 shield:'M50 10 84 24 80 54Q74 77 50 92 26 77 20 54L16 24Z',
 eye:'M9 50Q50 8 91 50 50 92 9 50Zm41-14a14 14 0 1 0 0 28 14 14 0 1 0 0-28',
 cross:'M19 18 82 81M82 18 19 81M13 34 34 13M66 87 87 66M13 66 34 87M66 13 87 34',
 target:'M50 13a37 37 0 1 0 0 74 37 37 0 1 0 0-74M50 36a14 14 0 1 0 0 28 14 14 0 1 0 0-28M50 5v18m0 54v18M5 50h18m54 0h18',
 clock:'M50 11a39 39 0 1 0 0 78 39 39 0 1 0 0-78M50 26v24l19 12',
 bolt:'M57 8 19 57h28L40 92 83 40H55Z',
 waves:'M7 31q14-24 28 0t28 0 28 0M7 50q14-24 28 0t28 0 28 0M7 69q14-24 28 0t28 0 28 0',
 crack:'M44 7 30 40 55 45 39 93 76 52 59 42 74 13M9 46l16 7m50 15 16 9',
 flame:'M51 8Q65 36 81 48 100 82 50 92 8 83 20 52 28 35 39 29l-2 25q19-12 14-46ZM50 57q-22 25 0 32 23-7 0-32Z',
 arrow:'M16 78 83 15M53 15h30v30M17 44v33h34',
 moon:'M60 11Q22 23 35 58 50 86 88 68 70 102 35 86 2 67 17 33 29 11 60 11Z',
 heart:'M50 88 15 53C-7 21 29 8 50 36 71 8 107 21 85 53Z',
 cards:'M10 18h56v71H10ZM33 11h57v70H79M22 37h32m-32 14h32',
 hand:'M19 59V34q0-9 8-9t8 9v20-35q0-8 8-8t8 8v34-32q0-8 8-8t8 8v34-20q0-8 8-8t8 8v35Q82 91 57 92 31 92 19 59Z',
 crown:'M10 22 34 45 50 12 66 45 90 22 79 78H21ZM23 88h54',
 battery:'M20 26h60v60H20ZM40 15h20M50 41v30m-15-15h30',
 loop:'M84 33A37 37 0 0 0 17 32M84 33V9m0 24H60M16 67a37 37 0 0 0 67 1M16 67v24m0-24h24',
 gear:'M50 7 59 19 73 16 77 31 91 39 84 50 91 61 77 69 73 84 59 81 50 93 41 81 27 84 23 69 9 61 16 50 9 39 23 31 27 16 41 19ZM50 34a16 16 0 1 0 0 32 16 16 0 1 0 0-32',
 hammer:'M17 14h51v28H17ZM44 42v43h13V42M68 20h15v16H68',
 fist:'M13 47V29h16V16h18v12h19V17h17v47L66 86H32L13 66ZM29 29v20m18-21v20m19-20v20M13 50h43',
 star:'M50 7 61 37 93 50 61 61 50 93 39 61 7 50 39 37Z',
 spade:'M50 8Q23 31 13 50C0 77 34 92 50 67 66 92 100 77 87 50ZM50 67l-16 23h32Z',
 coin:'M50 10a40 40 0 1 0 0 80 40 40 0 1 0 0-80M50 25v50M64 31H45q-15 0-15 15t20 12q20 0 20 12',
 wall:'M8 22h84v56H8Zm0 19h84M8 60h84M35 22v19m30 0v19M35 60v18',
 flask:'M35 12h30M42 12v32L16 82q-5 10 10 10h48q15 0 10-10L58 44V12M30 65h40',
 cannon:'M12 31h57l12 10v18L69 69H12ZM81 50h12M32 69v17m30-17 13 17M20 42h40',
 fox:'M11 15 36 32h28l25-17-5 45-34 31-34-31ZM29 51l12 7m30-7-12 7M45 77h10',
 lantern:'M34 18h32M50 18V8M25 29h50L83 82H17ZM34 29l-4 53m36-53 4 53M40 61l10-17 10 17q-10 18-20 0',
 fork:'M28 8v32q0 21 22 21t22-21V8M50 61v31M37 92h26',
 flower:'M50 90V48M50 74q-25-26-38-12 11 24 38 17m0-4q25-26 38-12-11 24-38 17M50 48Q15 38 24 14 50 5 50 30 50 5 76 14 85 38 50 48Z',
 bud:'M50 92V50M50 75q-27-21-36-10 10 18 36 14M50 50Q20 22 50 8 80 22 50 50Z',
 bloom:'M50 92V58M50 58Q9 74 17 43 0 20 32 21 50-4 68 21 100 20 83 43 91 74 50 58ZM50 28a12 12 0 1 0 0 24 12 12 0 1 0 0-24',
 paw:'M50 42Q39 38 22 60 8 78 26 87 50 78 74 87 92 78 78 60 61 38 50 42ZM22 17a10 14 0 1 0 0 28 10 14 0 1 0 0-28M45 8a10 14 0 1 0 0 28 10 14 0 1 0 0-28M75 17a10 14 0 1 0 0 28 10 14 0 1 0 0-28',
 tail:'M15 83Q80 87 77 44 74 7 38 19 17 34 37 50 58 59 59 39',
 plus:'M50 18v64M18 50h64',
 minus:'M18 50h64',
 drop:'M50 8Q14 54 14 68a36 28 0 0 0 72 0Q86 54 50 8Z',
 skull:'M19 45Q19 11 50 10 81 11 81 45v15L68 70v15H32V70L19 60ZM32 43h9m18 0h9M43 85V72m14 13V72',
 layers:'M9 39 50 13l41 26-41 26ZM9 54l41 26 41-26M9 69l41 26 41-26',
 tune:'M17 14v72M50 14v72M83 14v72M8 30h18m15 40h18m15-22h18',
 book:'M50 24Q29 9 11 14v70q20-5 39 10 19-15 39-10V14Q71 9 50 24Zm0 0v70',
 mask:'M10 23Q50 9 90 23L83 60Q50 91 17 60Zm14 16 15 8m37-8-15 8',
 wing:'M12 85Q59 8 89 10 72 56 42 79Zm16-21 51-42M41 79l3-24m10 12 5-26'
};
const map={
 C001:'sword moon',C002:'target sword',C003:'target arrow',C004:'clock eye',C005:'cross shield',C006:'shield slash',C007:'hammer crack',C008:'shield loop',C009:'sword flame',C010:'sword battery',
 C011:'bolt star',C012:'sword target',C013:'skull sword',C014:'cross star',C015:'sword heart',C016:'shield moon',
 C017:'battery arrow',C018:'bolt plus',C019:'battery bolt',C020:'loop battery',C021:'cannon bolt',C022:'slash bolt',
 C023:'waves arrow',C024:'gear waves',C025:'sword waves',C026:'gear arrow',C027:'waves bolt',
 C028:'book crack',C029:'crack sword',C030:'crack slash',C031:'sword crack',C032:'cross crack',C033:'fist moon',C034:'fist crack',
 C035:'flame sword',C036:'wing flame',C037:'slash flame',C038:'flame wing',C039:'flame star',
 C040:'shield heart',C041:'shield clock',C042:'cards spade',C043:'cards arrow',C044:'cards loop',C045:'clock cards',C046:'crown spade',C047:'hand spade',C048:'flask bolt',C049:'sword skull',C050:'tune cards',C051:'shield fist',C052:'wall plus',C053:'waves shield',C054:'shield star',C055:'wall loop',C056:'layers shield',
 C090:'fox crack',C091:'sword star',C092:'battery gear',C093:'fork waves',C094:'lantern flame',C095:'mask cards',C096:'shield target',
 C101:'slash sword',C102:'book layers',C103:'wall crack',C104:'battery flame',C105:'bud',C106:'flower',C107:'bloom',C108:'sword gear',C109:'skull fist',C110:'moon shield',C111:'bolt tune',C112:'waves flame',C113:'skull sword',C114:'flame clock',C115:'cards plus',C116:'cards minus',C117:'fist bolt',C118:'hammer waves',C119:'tune waves',C120:'flame loop',C121:'shield sword',C122:'eye cards',C123:'hand sword',C124:'bolt crack',C125:'heart crack',
 C126:'target layers',C127:'cannon cards',C128:'cannon wall',C129:'shield cannon',C130:'cannon arrow',C131:'shield battery',C132:'cannon heart',C133:'sword cannon',C134:'target skull',C135:'cannon waves',C136:'drop star',C207:'cannon flame',C208:'waves cannon',C209:'arrow wall',C201:'coin paw',C202:'paw',C203:'shield paw',C204:'tail paw',C205:'fist paw',C206:'sword bolt'
};
const concepts={'汎用':'sword','唯一':'star','エーテル':'bolt','振動':'waves','破裂':'crack','火傷':'flame','操作':'cards','要塞':'shield','ねこばば':'paw','弾丸':'cannon'};
export function pictogramSpec(v){
 const tag=(v.concepts??[]).flatMap(t=>t.split('・')).find(t=>t!=='コア');
 return (map[v.id]??map[v.artId]??((v.type==='defense'?'shield':v.type==='skill'?'star':concepts[tag]??'sword')+' '+(concepts[tag]??'plus'))).split(' ');
}
export function pictogramMarkup(v){
 const [main,secondary]=pictogramSpec(v),core=(v.concepts??[]).some(t=>t.split('・').includes('コア'));
 return '<svg class="card-pictogram" viewBox="0 0 164 104" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">'+
 (core?'<path class="pictogram-core" stroke-width="1.5" d="M82 3 133 52 82 101 31 52ZM82 10 126 52 82 94 38 52Z"/>':'')+
 '<g transform="translate(32 2)"><path class="pictogram-main" stroke-width="6" d="'+shapes[main]+'"/></g>'+
 (secondary?'<g class="pictogram-secondary" transform="translate(119 62)"><rect width="39" height="39" rx="5" fill="#33373b" stroke-width="1.5"/><g transform="translate(4 4) scale(.31)"><path stroke-width="8" d="'+shapes[secondary]+'"/></g></g>':'')+'</svg>';
}
