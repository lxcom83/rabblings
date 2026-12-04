// rabblings.com visitor counter: no cookies, no IP addresses, nothing that follows a visitor between visits.
// Sends the page, the referring site (host only), phone/tablet/desktop and the browser's time zone.
// Respects Do Not Track and Global Privacy Control. Read the totals on stats.html (owner only).
(function(){
 var URL_='https://fstpymozoxfnwfgkzuay.supabase.co/rest/v1/page_views',KEY='sb_publishable_gaPE_7-5wvqtwElBBrgdCw_fPjNkZc3';
 var off=!/^https:$/.test(location.protocol)||!/(^|\.)rabblings\.com$/.test(location.hostname)||navigator.doNotTrack==='1'||window.doNotTrack==='1'||navigator.globalPrivacyControl===true;
 function device(){try{var s=window.screen,w=Math.min(s.width,s.height);return w<600?'phone':w<1000&&('ontouchstart' in window)?'tablet':'desktop';}catch(e){return null;}}
 function send(kind,path){
  if(off)return;
  var first=false;try{first=!sessionStorage.getItem('rb_seen');sessionStorage.setItem('rb_seen','1');}catch(e){}
  var ref='';try{var r=document.referrer&&new URL(document.referrer);if(r&&r.hostname!==location.hostname)ref=r.hostname.slice(0,80);}catch(e){}
  var tz='';try{tz=(Intl.DateTimeFormat().resolvedOptions().timeZone||'').slice(0,40);}catch(e){}
  var body=JSON.stringify({path:(path||location.pathname).slice(0,120),ref:ref||null,kind:kind,device:device(),tz:tz||null,new_visit:kind==='view'&&first});
  try{fetch(URL_,{method:'POST',keepalive:true,headers:{'apikey':KEY,'Authorization':'Bearer '+KEY,'Content-Type':'application/json','Prefer':'return=minimal'},body:body}).catch(function(){});}catch(e){}
 }
 window.rbCount=send;
 send('view');
})();
