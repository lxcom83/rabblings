// ---------- Asset Viewer: World of Aden: Thunderscape ----------
// Reads the player's own copy: the GOG CD image (game.gog) or the loose files (THUNDER.DAT, SOUND/*.MEL, VOICE/*.RAW).
// THUNDER.DAT names every picture, so nothing here is guessed: creatures are grouped by their name (smkwlk00, smkwlk06... = one walk).
(function(root){
'use strict';
const T=root.THUNDER;
const isImage=f=>/\.(gog|iso|bin|img)$/i.test(f.name)&&f.size>50e6;
function match(list){return list.some(f=>isImage(f)||/^THUNDER\.DAT$/i.test(f.name));}
async function open(list){
 let get;const img=list.find(isImage);
 /* loose files: SOUND and VOICE come from the installed game folder, the rest from THUNDER (or the CD's THUNDER folder) */
 const by=new Map();for(const f of list){const p=(f.webkitRelativePath||f.name).toUpperCase().split('/');const n=p.pop(),dir=p.pop()||'';
  if(/\.MEL$/.test(n))by.set('SOUND/'+n,f);else if(/\.RAW$/.test(n)&&dir==='VOICE')by.set('VOICE/'+n,f);else if(!by.has(n))by.set(n,f);}
 let im=null;if(img){im=await T.openImage(img);}
 get=async n=>{const f=by.get(n);if(f)return new Uint8Array(await f.arrayBuffer());if(im){const b=await im.get('THUNDER/'+n);if(b)return b;}return null;};
 const datB=await get('THUNDER.DAT');if(!datB)return null;const dat=T.readDat(datB);
 const items=[],pals=new Map();
 for(const l of dat.section('pal'))if(l.size===768)pals.set(l.name,T.readPalette(l.data));
 if(!pals.size)pals.set('grey',Uint8Array.from({length:768},(_,i)=>Math.floor(i/3)));
 const add=(group,name,kind,data,extra)=>items.push(Object.assign({game:'THUNDER.DAT',id:items.length,name,kind,group,size:data?data.length:0,bytes:data},extra||{}));
 /* creatures: one item per animation (walk, attack, death), frames in number order */
 const anims=new Map();for(const l of dat.section('monsters')){const k=l.name.replace(/\d+$/,'');if(!anims.has(k))anims.set(k,[]);anims.get(k).push(l);}
 const ACT={wlk:'walk',atk:'attack',dth:'death'};
 for(const [k,ls] of anims){ls.sort((a,b)=>(+a.name.slice(k.length))-(+b.name.slice(k.length)));const act=ACT[k.slice(-3)];
  add(act==='walk'?'monsters':'attacks',k,'picture',null,{parts:ls.map(l=>l.data),title:(act?act+' · ':'')+ls.length+' frames',size:ls.reduce((s,l)=>s+l.size,0)});}
 for(const l of dat.section('objects'))add('objects',l.name,'picture',l.data,{read:'sprite'});
 for(const l of dat.section('sprites'))add('effects',l.name,'picture',l.data,{read:'sprite'});
 for(const l of dat.section('walls'))add('walls',l.name,'picture',l.data,{read:'wall'});
 for(const l of dat.section('flats'))add('floors',l.name,'picture',l.data,{read:'flat'});
 for(const l of dat.section('pal'))add('palettes',l.name,'palette',l.data);
 /* sounds: effects (.MEL, a 24-byte header) and spoken lines (.RAW at 22050 a second) */
 const snd=[...by.keys()].filter(n=>/^SOUND\/\d+\.MEL$/.test(n)),voc=new Set([...by.keys()].filter(n=>/^VOICE\/\d+\.RAW$/.test(n)));
 if(im)for(const n of im.files.keys())if(/^THUNDER\/VOICE\/\d+\.RAW$/.test(n))voc.add(n.slice(8));   /* on the CD: THUNDER/VOICE */
 const num=n=>+n.replace(/\D+/g,'');
 for(const n of snd.sort((a,b)=>num(a)-num(b)))items.push({game:'SOUND',id:items.length,name:n.split('/')[1],kind:'sound',group:'sounds',size:by.get(n).size,file:n});
 for(const n of [...voc].sort((a,b)=>num(a)-num(b)))items.push({game:'VOICE',id:items.length,name:n.split('/')[1],kind:'sound',group:'voices',size:by.has(n)?by.get(n).size:(im.files.get('THUNDER/'+n)||{}).size||0,file:n});
 const GROUPS=[['monsters','Creatures (walking)'],['attacks','Creature attacks and deaths'],['objects','Objects'],['effects','Spell and missile pictures'],['walls','Walls'],['floors','Floors and ceilings'],['palettes','Palettes'],['sounds','Sound effects'],['voices','Spoken lines']];
 const pic=(b,how)=>{const p=how==='wall'?T.readWall(b):how==='flat'?T.readFlat(b):T.readSprite(b);return p;};
 const rgba=(p,pal)=>{const out=new Uint8ClampedArray(p.w*p.h*4);for(let i=0;i<p.w*p.h;i++){const c=p.px[i];if(p.clear===0&&c===0)continue;out.set([pal[c*3],pal[c*3+1],pal[c*3+2],255],i*4);}return out;};
 const cache=new Map();
 return {title:'Thunderscape',archives:[img?img.name:'THUNDER.DAT'],groups:GROUPS,items,palettes:pals,
  palette(it){return T.readPalette(it.bytes);},
  /* creatures and objects stand on their feet, around their centre column; walls and floors are plain squares */
  frames(it,pal,first){const parts=it.parts||[it.bytes];const out=[];for(const b of (first?parts.slice(0,1):parts)){let f=null;
   try{const sp=(it.read||'sprite')==='sprite',p=pic(b,it.read||'sprite');f={w:p.w,h:p.h,ax:sp?p.cx:0,ay:sp?p.h:0,rgba:rgba(p,pal)};}catch(e){f=null;}out.push(f);}return out;},
  family(it){if(!it.parts)return null;const k=it.name.slice(0,3);const items=this.items.filter(x=>x.parts&&x.name.slice(0,3)===k);return {label:'creature',name:k+'-creature',items};},
  /* sounds are read when picked (the voice lines alone are many megabytes) */
  async sound(it){if(cache.has(it.file))return cache.get(it.file);const b=await get(it.file);if(!b)return null;let v=null;
   if(it.group==='sounds'){if(b.length<25)return null;const h=k=>(b[k]|b[k+1]<<8|b[k+2]<<16|b[k+3]<<24);let rate=h(4);if(rate<=0)rate=Math.round((h(8)+h(12))/2)||11025;
    v={rate:Math.max(3000,Math.min(48000,rate)),samples:Float32Array.from(b.subarray(24),x=>(x-128)/128)};}
   else v={rate:22050,samples:Float32Array.from(b,x=>(x-128)/128)};
   cache.set(it.file,v);return v;}};}
root.AssetThunder={match,open};
})(typeof self!=='undefined'?self:this);
