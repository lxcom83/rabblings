// Owner-only visitor totals, read through the site_stats() database function.
(function(){
 var $=function(id){return document.getElementById(id);};
 var OWN={'/play/':'Marching Orders','/mud/':'Thy Will Be Mud','/builder/':'Map builder'};
 var ENGINE={'ascension/demo':'Rabblings Ascension','redbaron':'Red Baron 3D','aces':'Aces Over Europe','aotd':'Aces of the Deep','battletech':'BattleTech','doom':'Doom','mw2':'MechWarrior 2','quarantine':'Quarantine','thunder':'Thunderscape','underworld':'Ultima Underworld','xeen':'World of Xeen','deep':'Sea','edefence':'Earth','skies':'Air','theatres':'Theatres of War','showcase':'The Old Keep','editor':'Map editor','builder':'Map editor (old address)','looklab':'Look Lab','roa2':'Star Trail (test pages)'};
 function engineKey(p){var m=/^\/engine\/(ascension\/demo|[a-z0-9-]+)\//.exec(p);return m&&Object.prototype.hasOwnProperty.call(ENGINE,m[1])?m[1]:null;}
 /* opened and started, game by game: the site's own, then the engine's */
 function byGame(pages,starts,own){var o={},add=function(p,k,v){var e=engineKey(p),n=own?OWN[p.replace(/index\.html$/,'')]:e&&ENGINE[e];if(!n)return;(o[n]=o[n]||[0,0])[k]+=+v||0;};
  pages.forEach(function(p){add(p.path,0,p.views);});starts.forEach(function(g){add(g.game,1,g.starts);});
  return Object.keys(o).sort(function(a,b){return o[b][1]-o[a][1]||o[b][0]-o[a][0];}).map(function(n){return [n,o[n][0],o[n][1]];});}
 function table(id,head,rows){var t=$(id);t.textContent='';var tr=t.insertRow();head.forEach(function(h){var th=document.createElement('th');th.textContent=h;tr.appendChild(th);});
  if(!rows.length){var r=t.insertRow(),c=r.insertCell();c.colSpan=head.length;c.textContent='Nothing yet.';c.className='dim';return;}
  rows.forEach(function(row){var r=t.insertRow();row.forEach(function(v){r.insertCell().textContent=v;});});}
 function chart(days,n){var box=$('s-chart'),map={};days.forEach(function(d){map[d.day]=d;});
  var list=[],now=new Date();for(var i=n-1;i>=0;i--){var d=new Date(now);d.setDate(d.getDate()-i);var k=d.toLocaleDateString('en-CA',{timeZone:'Australia/Sydney'});list.push({k:k,v:map[k]||{visits:0,views:0,starts:0}});}
  var max=Math.max(1,Math.max.apply(null,list.map(function(x){return x.v.visits;}))),W=Math.max(320,list.length*10),H=140,bw=W/list.length;
  var s='<svg role="img" aria-label="Visits per day" width="'+W+'" height="'+(H+18)+'" style="display:block">';
  list.forEach(function(x,i){var h=Math.round(x.v.visits/max*(H-10)),y=H-h;s+='<rect x="'+(i*bw+1)+'" y="'+y+'" width="'+Math.max(1,bw-2)+'" height="'+h+'" fill="#9a7a4a"><title>'+x.k+': '+x.v.visits+' visits, '+x.v.views+' page views, '+x.v.starts+' games started</title></rect>';
   if(x.v.starts)s+='<circle cx="'+(i*bw+bw/2)+'" cy="'+Math.max(5,y-6)+'" r="3" fill="#c0503a"/>';});
  s+='<line x1="0" y1="'+H+'" x2="'+W+'" y2="'+H+'" stroke="#4a3824"/><text x="0" y="'+(H+14)+'" fill="#a89f86" font-size="11">'+list[0].k+'</text><text x="'+W+'" y="'+(H+14)+'" fill="#a89f86" font-size="11" text-anchor="end">'+list[list.length-1].k+'</text></svg>';
  box.innerHTML=s;}
 function load(){var n=+$('s-days').value;$('s-msg').textContent='Loading…';
  RB.client().then(function(c){return c.rpc('site_stats',{days:n});}).then(function(r){
   if(r.error){$('s-msg').textContent=/not allowed/.test(r.error.message)?'This account is not the site owner.':'Could not load the numbers. Try again in a moment.';return;}
   var j=r.data||{},d=j.days||[],sum=function(k){return d.reduce(function(a,x){return a+(+x[k]||0);},0);};
   $('s-sum').textContent=sum('visits')+' visits, '+sum('views')+' page views, '+sum('starts')+' games started';
   chart(d,n);
   table('s-pages',['Page','Views'],(j.pages||[]).slice(0,40).map(function(p){return [p.path,p.views];}));
   table('s-games',['Game','Opened','Started'],byGame(j.pages||[],j.games||[],true));
   table('s-engine',['Game','Opened','Started'],byGame(j.pages||[],j.games||[],false));
   table('s-refs',['Site','Visits'],(j.refs||[]).map(function(f){return [f.ref,f.visits];}));
   table('s-devices',['Device','Visits'],(j.devices||[]).map(function(v){return [v.device||'unknown',v.visits];}));
   table('s-regions',['Region','Visits'],(j.regions||[]).map(function(z){return [(z.region||'unknown').replace(/_/g,' '),z.visits];}));
   $('s-msg').textContent='';}).catch(function(){$('s-msg').textContent='Could not load the numbers. Check your connection.';});}
 (function(){var c=$('s-me');try{c.checked=localStorage.getItem('rb_nocount')==='1';}catch(e){c.disabled=true;}c.onchange=function(){try{if(c.checked)localStorage.setItem('rb_nocount','1');else localStorage.removeItem('rb_nocount');}catch(e){}};})();
 RB.user().then(function(u){$('s-wait').hidden=true;if(!u){$('s-out').hidden=false;return;}$('s-in').hidden=false;$('s-days').onchange=load;load();}).catch(function(){$('s-wait').hidden=true;$('s-out').hidden=false;});
})();
