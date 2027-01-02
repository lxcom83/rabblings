// rabblings.com visitor counter: no cookies, no IP addresses, nothing that follows a visitor between visits.
// Sends the page, the referring site (host only), phone/tablet/desktop and the browser's time zone.
// A game of the engine is counted again when it is really started: see started() below.
// The owner can leave his own browser out (the switch on stats.html sets rb_nocount here).
// Respects Do Not Track and Global Privacy Control. Read the totals on stats.html (owner only).
(function(){
 var URL_='https://fstpymozoxfnwfgkzuay.supabase.co/rest/v1/page_views',KEY='sb_publishable_gaPE_7-5wvqtwElBBrgdCw_fPjNkZc3';
 var off=!/^https:$/.test(location.protocol)||!/(^|\.)rabblings\.com$/.test(location.hostname)||navigator.doNotTrack==='1'||window.doNotTrack==='1'||navigator.globalPrivacyControl===true;
 try{if(localStorage.getItem('rb_nocount')==='1')off=true;}catch(e){}
 function device(){try{var s=window.screen,w=Math.min(s.width,s.height);return w<600?'phone':w<1000&&('ontouchstart' in window)?'tablet':'desktop';}catch(e){return null;}}
 function send(kind,path){
  if(off)return;
  var first=false;try{first=!sessionStorage.getItem('rb_seen');sessionStorage.setItem('rb_seen','1');}catch(e){}
  var ref='';try{var r=document.referrer&&new URL(document.referrer);if(r&&r.hostname!==location.hostname)ref=r.hostname.slice(0,80);}catch(e){}
  var tz='';try{tz=(Intl.DateTimeFormat().resolvedOptions().timeZone||'').slice(0,40);}catch(e){}
  var body=JSON.stringify({path:(path||location.pathname).slice(0,120),ref:ref||null,kind:kind,device:device(),tz:tz||null,new_visit:kind==='view'&&first});
  try{fetch(URL_,{method:'POST',keepalive:true,headers:{'apikey':KEY,'Authorization':'Bearer '+KEY,'Content-Type':'application/json','Prefer':'return=minimal'},body:body}).catch(function(){});}catch(e){}
 }
 /* Engine games, without touching the games themselves. One that asks for the player's own game files counts as started when its
    loading screen has gone (the files were there and the game came up). One that needs no files, or a tool, counts once it has
    been used: half a minute on screen after the first click, key or touch. Once a visit for each game. */
 function started(){
  if(off)return;
  var m=/\/engine\/((?:ascension\/)?[a-z0-9-]+)\/(?:index\.html)?$/.exec(location.pathname);if(!m||/^(docs|app-test|tiling)$/.test(m[1]))return;
  var key='rb_start:'+m[1],done=false,had=false,t=0,used=false;
  try{if(sessionStorage.getItem(key))return;}catch(e){}
  ['pointerdown','keydown','touchstart'].forEach(function(n){addEventListener(n,function(){used=true;},{capture:true,passive:true});});
  function seen(e){return !!(e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');}
  var id=setInterval(function(){
   if(document.visibilityState!=='visible')return;
   if(!used)try{used=Array.prototype.some.call(navigator.getGamepads?navigator.getGamepads():[],function(p){return p&&p.buttons.some(function(b){return b.pressed;});});}catch(e){}
   var gate=document.getElementById('loadbox')||document.getElementById('load');
   if(gate){if(seen(gate)){had=true;t=0;return;}if(!had&&!used)return;if(++t<3)return;}   /* gone for three seconds: not just a flicker */
   else{if(!used||++t<30)return;}
   if(done)return;done=true;clearInterval(id);try{sessionStorage.setItem(key,'1');}catch(e){}
   send('start');
  },1000);
 }
 window.rbCount=send;
 send('view');
 started();
})();
