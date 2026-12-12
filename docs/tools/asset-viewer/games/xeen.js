// ---------- Asset Viewer: World of Xeen and Swords of Xeen ----------
// Lists what is inside the player's own CC archives (XEEN.CC, DARK.CC, SWRD.CC, INTRO.CC): pictures and sounds.
// The archives keep only a 16-bit number for each file name, so names come from a list of the names the game uses;
// anything unnamed is still shown, by number, when it reads as a picture or a sound.
(function(root){
'use strict';
const X=root.XEEN,SND=root.XeenSound;
const p3=n=>String(n).padStart(3,'0');

/* the names the game asks for, gathered from how it builds them (numbers, terrain styles, screens) */
function candidates(monsters){const c=new Set();const T=['town','cave','towr','cstl','dung','scfi'];
 for(let i=0;i<400;i++)for(const e of ['mon','att','obj','0bj','icn','pic','voc','m','int','fac'])c.add(p3(i)+'.'+e);
 for(let i=0;i<40;i++)c.add('char'+String(i).padStart(2,'0')+'.fac');
 for(const t of T){for(const e of ['gnd','sky','til','srf','fwl','swl','sfl','wal','pic'])c.add(t+'.'+e);for(let k=0;k<10;k++){c.add('f'+t+k+'.fwl');c.add('s'+t+k+'.swl');}}
 for(const n of [...X.SURFACES,...X.OUTDOOR_WALLS.filter(Boolean),'sky','night','horizon','tfl','sfl'])for(const e of ['srf','wal','sky','gnd','til','fwl','swl','icn'])c.add(n+'.'+e);
 for(const n of ['main','hpbars','mm4','mm5','dark','xeen','back','font','fnt','button','buttons','select','charsel','create','dice','spells','spl','tasks','quest','mmenu','intro','bank','tavern','temple','guild','train','weapons','armor','blank','cpanel','closeb','confirm','wait','facings','party','view','frame','border','dseal','globe','compass','arrow','arrows','order','ticks','sprites','spellbook','scroll','scroll2','town','sun','moon','spffect','direct','tkl','gemt','gem','door','arch','hand','hands','pow','misc','expl','exp','splash','blood','skull','cast','combat','attack','fight','fx','dead','unconsc','conditions','stat','stats','char','charmenu','cursor','icon','icons','sword','shield','map','automap','title','logo','credits','end','win','lose'])
  for(const e of ['icn','raw','pal','pic','fnt','m','voc','int','cmp'])c.add(n+'.'+e);
 for(let i=0;i<30;i++){c.add('pal'+i+'.pal');c.add('pow'+i+'.voc');}
 for(const n of ['miss','unnh','scream','ahh','back2','bank1','banker','coina','come1','gdluck1','go2','goin1','goodbye','gtlost','guild10','guild11','gulp','hello','hello1','help2','howdid1','key2','maywe2','needkey1','ok2','parrot1','pass2','prtygd','see2','skull1','spit1','thanks2','thankyou','trainin0','trainin1','trainin2','training','whaddayo','what2','youtrn1'])c.add(n+'.voc');
 for(const m of monsters)if(m.voc)c.add(m.voc.toLowerCase()+'.voc');
 /* several names can share one number: keep them all and pick the one that fits what the file turns out to be */
 const map=new Map();for(const n of c){const k=X.nameId(n);if(!map.has(k))map.set(k,[]);map.get(k).push(n);}return map;}
const FITS={sound:n=>/\.voc$/.test(n),palette:n=>/\.pal$/.test(n),screen:n=>/\.(raw|int|pic)$/.test(n),picture:n=>!/\.(voc|pal|raw|txt|evt|dat|mob|cmp)$/.test(n)};

/* what a file holds, judged from its bytes */
function sniff(b){if(!b||!b.length)return null;
 if(b.length>26&&String.fromCharCode(...b.subarray(0,19))==='Creative Voice File')return 'sound';
 if(b.length===768&&b.every(v=>v<64))return 'palette';   /* 6-bit colours */
 if(b.length===64000)return 'screen';
 try{const s=X.readSprite(b);if(s.count<1||s.count>400)return null;let ok=0;
  for(let i=0;i<Math.min(s.count,3);i++){const [o]=s.frames[i];if(o<2+s.count*4||o>=b.length)return null;const w=b[o+2]|b[o+3]<<8,h=b[o+6]|b[o+7]<<8;if(w<1||h<1||w>1024||h>1024)return null;ok++;}
  return ok?'picture':null;}catch(e){return null;}}

const GROUPS=[
 ['monsters','Monsters',n=>/\.mon$/.test(n)],['attacks','Monster attacks',n=>/\.att$/.test(n)],
 ['objects','Objects',n=>/\.(obj|0bj)$/.test(n)],['faces','Faces',n=>/\.fac$/.test(n)],
 ['walls','Walls and floors',n=>/\.(fwl|swl|wal|srf|gnd|til|sky)$/.test(n)],['decor','Wall decorations',n=>/\.pic$/.test(n)],
 ['interface','Interface',n=>/\.(icn|raw|int|fnt)$/.test(n)],['sounds','Sounds',(n,k)=>k==='sound'],
 ['palettes','Palettes',(n,k)=>k==='palette'],['other','Unnamed',()=>true]];

/* files: Map of upper-case file name -> Uint8Array. Returns the catalogue. */
function open(files){
 const arcs=[];for(const nm of ['XEEN.CC','DARK.CC','SWRD.CC','INTRO.CC'])if(files.has(nm))try{arcs.push({label:nm,cc:X.readCC(files.get(nm),nm)});}catch(e){}
 if(!arcs.length)return null;
 /* the monster lists (both kept in DARK.CC): Clouds monsters are drawn from XEEN.CC, Darkside ones from DARK.CC, Swords from either */
 const lists={};for(const a of arcs)for(const f of ['xeen.mon','dark.mon']){const b=a.cc.get(f);if(b&&!lists[f])lists[f]=X.readMonsters(b);}
 const listsFor=label=>label==='XEEN.CC'?['xeen.mon']:label==='DARK.CC'?['dark.mon']:label==='SWRD.CC'?['xeen.mon','dark.mon']:[];
 const monsters=[];for(const f in lists)for(const m of lists[f])monsters.push(Object.assign({list:f},m));
 const names=candidates(monsters),items=[];
 for(const a of arcs){for(const id of a.cc.entries.keys()){const b=a.cc.getId(id),kind=sniff(b);if(!kind)continue;
  const name=(names.get(id)||[]).find(FITS[kind])||null,it={game:a.label,id,name,kind,size:b.length,get bytes(){return a.cc.getId(id);}};
  if(name&&/\.(mon|att)$/.test(name)){const img=+name.slice(0,3),who=monsters.filter(m=>m.image===img&&m.name.trim()&&listsFor(a.label).includes(m.list)).map(m=>m.name.trim());if(who.length)it.title=[...new Set(who)].join(', ');}
  if(name&&name.endsWith('.voc')){const who=monsters.filter(m=>m.voc&&m.name.trim()&&m.voc.toLowerCase()+'.voc'===name).map(m=>m.name.trim());if(who.length)it.title='attack sound: '+[...new Set(who)].slice(0,4).join(', ');}
  it.group=(GROUPS.find(g=>g[2](name||'',kind))||GROUPS[GROUPS.length-1])[0];if(!name&&kind!=='sound'&&kind!=='palette')it.group='other';
  items.push(it);}}
 items.sort((a,b)=>(a.name?0:1)-(b.name?0:1)||(a.name||'').localeCompare(b.name||'',undefined,{numeric:true})||a.id-b.id);
 const pals=new Map();for(const a of arcs)for(const p of ['mm4.pal','dark.pal','mm5.pal','xeen.pal'].concat(Array.from({length:30},(_,i)=>'pal'+i+'.pal'))){const b=a.cc.get(p);if(b&&b.length===768&&!pals.has(p))pals.set(p,X.readPalette(b));}
 if(!pals.size)pals.set('grey',Uint8Array.from({length:768},(_,i)=>Math.floor(i/3)));
 const title=arcs.some(a=>a.label==='SWRD.CC')&&arcs.length===1?'Swords of Xeen':'World of Xeen';
 return {title,note:!lists['xeen.mon']&&!lists['dark.mon']&&arcs.some(a=>a.label!=='INTRO.CC')?'Add DARK.CC to see monster names (both monster lists are kept there).':'',archives:arcs.map(a=>a.label),groups:GROUPS.map(g=>[g[0],g[1]]),items,palettes:pals,monsters,
  /* a picture's frames as {w,h,rgba,index,alpha} (whole frame, see-through kept) */
  anchor:'top-left',
  frames(it,pal,first){const b=it.bytes;if(it.kind==='screen'){const rgba=new Uint8ClampedArray(64000*4);for(let i=0;i<64000;i++){const c=b[i]*3;rgba.set([pal[c],pal[c+1],pal[c+2],255],i*4);}return [{w:320,h:200,rgba}];}
   const s=X.readSprite(b),out=[];for(let i=0;i<s.count;i++){let f=null;try{const r=s.frame(i);if(r)f={w:r.w,h:r.h,ax:0,ay:0,rgba:X.frameRGBA(r,pal)};}catch(e){f=null;}out.push(f);if(first&&f)break;}return out;},
  /* pictures that belong together: a monster's standing and attack frames; a terrain's walls, floors and sky */
  family(it){const n=it.name||'';let m=n.match(/^(\d{3})\.(mon|att)$/);
   if(m){const items=this.items.filter(x=>x.game===it.game&&(x.name===m[1]+'.mon'||x.name===m[1]+'.att'));return {label:'monster',name:(it.title||m[1]).split(',')[0].trim().replace(/\s+/g,'-').toLowerCase()+'-'+m[1],items};}
   m=n.match(/(town|cave|towr|cstl|dung|scfi)/);if(m&&it.group==='walls'){const t=m[1];return {label:'terrain set',name:t+'-terrain',items:this.items.filter(x=>x.game===it.game&&x.group==='walls'&&(x.name||'').includes(t))};}
   if(it.group==='faces')return {label:'set of faces',name:'faces',items:this.items.filter(x=>x.game===it.game&&x.group==='faces')};return null;},
  sound(it){return SND.readVoc(it.bytes);},palette(it){return X.readPalette(it.bytes);}};}
const CC=['XEEN.CC','DARK.CC','SWRD.CC','INTRO.CC'];
root.AssetXeen={match:list=>list.some(f=>CC.includes((f.name||'').toUpperCase())),
 async open(list){const files=new Map();for(const f of list){const n=(f.name||'').toUpperCase();if(CC.includes(n)&&!files.has(n))files.set(n,new Uint8Array(await f.arrayBuffer()));}return open(files);}};
})(typeof self!=='undefined'?self:this);
