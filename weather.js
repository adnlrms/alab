/* ALAB Weather: rain, thunderstorms, strong wind and tropical cyclones.
   Kept separate from the heat index (own tab, own colours, own alerts).
   Forecast and typhoon watch are automatic. The official PAGASA status is set by
   the school head on this device. Nothing here is recorded or sent anywhere. */
(function(){
"use strict";
var K="alab.wx", REFRESH=30*60e3, TC_REFRESH=60*60e3, STATUS_TTL=12*3600e3, TZ="Asia/Manila";
function ld(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}}
function sv(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function q(s){return document.querySelector(s);} function qa(s){return Array.prototype.slice.call(document.querySelectorAll(s));}
function h(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
var W=Object.assign({tab:"heat",alerts:true,map:"rain",day:0,status:null,fc:null,tc:null,notified:{},lv:"kb",coast:false},ld(K,{}));
function save(){sv(K,{tab:W.tab,alerts:W.alerts,map:W.map,day:W.day,status:W.status,fc:W.fc,tc:W.tc,notified:W.notified,lv:W.lv,coast:W.coast});}

/* ---------- PAGASA terms ---------- */
// rainfall intensity (mm/h), PAGASA Rainfall and Thunderstorm Warning System terms
function rainCat(mm){return mm<0.2?null:mm<2.5?"light":mm<7.5?"moderate":mm<15?"heavy":mm<30?"intense":"torrential";}
var RC={light:"Light",moderate:"Moderate",heavy:"Heavy",intense:"Intense",torrential:"Torrential"};
var RANK={light:1,moderate:2,heavy:3,intense:4,torrential:5};
function thunder(x){return x.code>=95||(x.cape>=1500&&x.prob>=40&&x.mm>=0.5);}
function gustCat(g){return g>=89?"storm-force":g>=62?"gale-force":g>=39?"strong":null;}
// EO No. 130, s. 2026 and JMC No. 01, s. 2026 (suspension and resumption of classes)
var SLV={k:{n:"Kindergarten only",k:1,b:0},kb:{n:"Kindergarten + Elementary",k:1,b:1},b:{n:"Elementary only",k:0,b:1},s:{n:"Secondary (JHS / SHS)",k:0,b:1},kbs:{n:"Integrated (K to 12)",k:1,b:1},bs:{n:"Elementary + Secondary",k:0,b:1},als:{n:"ALS learning center",k:0,b:1}};
var JMC={
  auto:"Automatic suspension takes effect <b>without any further declaration</b> once PAGASA issues the warning for your area (EO 130, Sec. 4a; JMC 01, item 5.1). It applies only to the areas named in the warning (item 6.3).",
  tcws1:"<b>Signal No. 1</b> automatically suspends <b>CDCs, preschool and kindergarten only</b> (JMC 01, item 5.1.1). Elementary, secondary and ALS continue unless the LCE declares a suspension.",
  tcws2:"<b>Signal No. 2 or higher</b> automatically suspends kindergarten, <b>elementary, secondary and ALS</b> (item 5.1.1).",
  rainOR:"An <b>Orange or Red Rainfall Warning</b> automatically suspends CDCs, preschool, kindergarten, <b>elementary, secondary and ALS</b> (item 5.1.2).",
  surgeOR:"An <b>Orange or Red Storm Surge Warning</b> automatically suspends classes in schools <b>in the storm-surge-prone or low-lying coastal areas</b> named in the advisory (item 5.1.3).",
  surgeInland:"Your school is set as <b>not</b> in a storm-surge-prone area, so the storm surge warning does not suspend classes automatically here. The LCE may still declare a suspension.",
  local:"<b>No automatic suspension.</b> A Yellow Rainfall Warning, Flood Advisory or Yellow Storm Surge Warning lets the <b>LCE (mayor or governor)</b> declare a localized suspension (item 7.1.1). Watch for the LCE's announcement: by <b>10:00 PM</b> the night before, <b>4:30 AM</b> the same day, or <b>11:00 AM</b> for afternoon classes (item 8.1).",
  lce:"Your <b>LCE has declared a localized suspension</b> covering your school (EO 130, Sec. 4b). If conditions at your school are safe, the school head may seek earlier <b>granular resumption</b> with the SDS's and the LCE's concurrence, using Annex A (item 13.1).",
  ts:"<b>No automatic suspension</b> for a thunderstorm advisory. Keep learners indoors and away from open fields, trees and metal structures.",
  granular:"With no automatic or LCE suspension, the <b>school head may declare a granular suspension</b> when there is an actual or imminent threat at the school (e.g. torrential rain, flooding of the school or its access roads) (item 11.1). For public schools: notify the LCE, get the <b>SDS's concurrence</b>, and submit the <b>Documented Site-Specific Risk Assessment (Annex A)</b> (items 12.1.1, 17). If there is no reply within <b>1 hour</b>, the school may proceed (item 16.4). Announce by <b>11:00 PM</b> the night before, <b>5:30 AM</b> the same day, or <b>12:00 NN</b> for afternoon classes (item 14).",
  emergency:"In extreme urgency (imminent threat to life), the school head may suspend <b>immediately</b> and submit Annex A as soon as practicable (item 18).",
  during:"If the suspension comes <b>after classes have started</b>: dismiss learners in a safe, orderly and supervised way. If travel is more dangerous, keep them sheltered in safe school areas until they can go home safely. Teachers stay on duty until all learners are safely dismissed (items 4.2–4.3).",
  parents:"Parents may keep learners at home when travel is unsafe, without penalty (item 4.1).",
  resume:"Classes <b>resume automatically</b> once the warning is lifted, downgraded or expires and required safety inspections are done (item 5.2). Learning continues through learning continuity measures during the suspension (EO 130, Sec. 3; item 20)."
};
function region(lat,lon){
  if(lat>=14.35&&lat<=14.8&&lon>=120.9&&lon<=121.15) return {id:"ncrprsd",n:"National Capital Region"};
  if(lat<9.9||(lat<10.6&&lon>125)) return {id:"minprsd",n:"Mindanao"};
  if(lat<12.6) return {id:"visprsd",n:"Visayas"};
  if(lat<14.8) return {id:"slprsd",n:"Southern Luzon"};
  return {id:"nlprsd",n:"Northern Luzon"};
}
var PAR=[[5,115],[15,115],[21,120],[25,120],[25,135],[5,135]];
function inPAR(lat,lon){var c=false;for(var i=0,j=PAR.length-1;i<PAR.length;j=i++){var a=PAR[i],b=PAR[j];if(((a[0]>lat)!==(b[0]>lat))&&(lon<(b[1]-a[1])*(lat-a[0])/(b[0]-a[0])+a[1]))c=!c;}return c;}
function km(a,b,c,d){var r=Math.PI/180,x=Math.sin((c-a)*r/2),y=Math.sin((d-b)*r/2),s=x*x+Math.cos(a*r)*Math.cos(c*r)*y*y;return 6371*2*Math.asin(Math.sqrt(s));}
function bearing(a,b,c,d){var r=Math.PI/180,y=Math.sin((d-b)*r)*Math.cos(c*r),x=Math.cos(a*r)*Math.sin(c*r)-Math.sin(a*r)*Math.cos(c*r)*Math.cos((d-b)*r);var t=(Math.atan2(y,x)/r+360)%360;return ["north","northeast","east","southeast","south","southwest","west","northwest"][Math.round(t/45)%8];}

/* ---------- icons ---------- */
var IC={
 sun:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
 cloud:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M7 18h10a4 4 0 0 0 .5-7.97A6 6 0 0 0 6.1 9.2 4.5 4.5 0 0 0 7 18z"/></svg>',
 rain:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 15h10a4 4 0 0 0 .5-7.97A6 6 0 0 0 6.1 6.2 4.5 4.5 0 0 0 7 15z"/><path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3"/></svg>',
 storm:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 14h10a4 4 0 0 0 .5-7.97A6 6 0 0 0 6.1 5.2 4.5 4.5 0 0 0 7 14z"/><path d="M12.5 14l-2.5 4h3l-2 4"/></svg>',
 wind:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h8"/></svg>',
 cyc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="2.5"/><path d="M12 3c-5 0-8 4-8 9M12 21c5 0 8-4 8-9M5 6c2-1 4-1.5 7-1.5M19 18c-2 1-4 1.5-7 1.5"/></svg>',
 heat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14 14.8V4a2 2 0 1 0-4 0v10.8a4 4 0 1 0 4 0z"/></svg>'
};
function icon(x){return thunder(x)?IC.storm:x.mm>=0.2&&x.prob>=30?IC.rain:x.code>=2?IC.cloud:IC.sun;}

/* ---------- DOM ---------- */
var css=document.createElement("style");
css.textContent=
"#tabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:4px;margin:4px 0 10px;grid-column:1/-1}"+
"#tabs button{display:flex;align-items:center;justify-content:center;gap:7px;border:0;background:none;border-radius:10px;padding:9px 6px;font-weight:800;color:var(--ink2);position:relative}"+
"#tabs button svg{width:18px;height:18px}#tabs button.on{background:var(--navy);color:#fff}#tabs button[data-t=wx].on{background:#0b4f9c}"+
"#tabs .dot{position:absolute;top:6px;right:10px;width:9px;height:9px;border-radius:50%;background:#7b3fe4;box-shadow:0 0 0 2px var(--card)}"+
"body.wx #app .colA,body.wx #app .colB{display:none!important}#wx{display:none;grid-column:1/-1}body.wx #wx{display:block}"+
"body.wx{--wx:#0b4f9c}"+
"#wxBan{display:none;align-items:center;gap:8px;width:100%;text-align:left;border:1px solid #c9d8f5;background:#eef4ff;color:#0b3f80;border-radius:12px;padding:9px 12px;font-size:13.5px;font-weight:700;margin:0 0 10px;grid-column:1/-1}"+
"#wxBan.show{display:flex}#wxBan svg{width:20px;height:20px;flex:none}body.wx #wxBan{display:none}"+
"#wx .wcard{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px;margin-bottom:12px}"+
"#wx h2{font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--ink2);margin:0 0 8px}"+
"#wxHead{border-radius:18px;padding:16px;color:#fff;margin-bottom:12px;background:linear-gradient(135deg,#0b3f80,#1f7ad6)}"+
"#wxHead[data-s=calm]{background:linear-gradient(135deg,#0d5f8a,#2aa3d6)}#wxHead[data-s=rain]{background:linear-gradient(135deg,#0b3f80,#1f7ad6)}"+
"#wxHead[data-s=heavy]{background:linear-gradient(135deg,#3a1f8f,#6a46d6)}#wxHead[data-s=severe]{background:linear-gradient(135deg,#1e0f55,#4b1fa8)}"+
"#wxHead .k{font-size:11px;letter-spacing:.14em;text-transform:uppercase;opacity:.85;font-weight:800}"+
"#wxHead .t{display:flex;align-items:center;gap:12px;margin:6px 0 4px}#wxHead .t svg{width:44px;height:44px;flex:none}"+
"#wxHead .t b{font-size:24px;line-height:1.15;font-weight:900}#wxHead p{margin:4px 0 0;font-size:14.5px;line-height:1.45}"+
"#wxHead .fo{display:inline-block;margin-top:10px;background:rgba(255,255,255,.18);border-radius:99px;padding:3px 10px;font-size:12px;font-weight:700}"+
"#wxOff{border-left:6px solid #9aa0a6}#wxOff[data-s=auto]{border-left-color:#c4120f}#wxOff[data-s=lce]{border-left-color:#f2b200}#wxOff[data-s=ts]{border-left-color:#6a46d6}#wxOff[data-s=none]{border-left-color:#2e9d57}"+
"#wxOff .st{font-size:18px;font-weight:900;margin:2px 0 6px}#wxOff p{margin:6px 0;font-size:13.5px;color:var(--ink2);line-height:1.45}"+
".wxchip{display:inline-block;border-radius:8px;padding:2px 8px;font-weight:800;font-size:12.5px;margin:0 4px 4px 0;color:#fff}"+
".wxchip.tcws{background:#1c2754}.wxchip.red{background:#d0021b}.wxchip.orange{background:#f57c00}.wxchip.yellow{background:#f2c200;color:#3a2e00}.wxchip.flood{background:#0162b7}.wxchip.ts{background:#6a46d6}.wxchip.lce{background:#2e5d3a}"+
".wxres{border:1px solid var(--line);border-radius:12px;overflow:hidden;margin:8px 0}.wxres div{display:flex;justify-content:space-between;gap:10px;padding:8px 12px;font-size:14px}.wxres div+div{border-top:1px solid var(--line)}.wxres b.auto,.wxres b.lce{color:#c4120f}.wxres b.open{color:#2e9d57}"+
"#wx .btn:not(.sec){background:linear-gradient(135deg,#0b3f80,#1f7ad6);box-shadow:0 2px 8px rgba(11,79,156,.25)}#wx .row2{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}#wx .row2 .btn{flex:1;min-width:140px}"+
"#wx .wxday{display:inline-flex;background:var(--chip);border:1px solid var(--line);border-radius:10px;padding:3px;margin-bottom:8px}#wx .wxday button{border:0;background:none;padding:5px 12px;border-radius:8px;font-weight:800;font-size:13px;color:var(--ink2)}#wx .wxday button.on{background:#0b4f9c;color:#fff}"+
"#wxHours{display:flex;gap:6px;overflow-x:auto;padding-bottom:6px;scrollbar-width:thin}"+
".wh{flex:none;width:62px;border-radius:12px;border:1px solid var(--line);padding:7px 4px;text-align:center;font-size:12px;background:var(--card)}"+
".wh svg{width:24px;height:24px;display:block;margin:3px auto;color:#0b4f9c}.wh b{display:block;font-size:12px}.wh .p{color:var(--muted);font-size:11px}"+
".wh.light{background:#eaf3ff}.wh.moderate{background:#d3e6ff}.wh.heavy{background:#b9cff7}.wh.intense{background:#d6c8fb}.wh.torrential{background:#c2a8f7}.wh.ts svg{color:#6a46d6}.wh.now{outline:2px solid #0b4f9c}"+
".wh .g{font-size:10.5px;color:#7a4b00;font-weight:800}"+
"#wxDays .d{display:grid;grid-template-columns:84px 28px 1fr auto;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line);font-size:13.5px}#wxDays .d:last-child{border-bottom:0}"+
"#wxDays svg{width:24px;height:24px;color:#0b4f9c}#wxDays .m{color:var(--muted);font-size:12.5px}"+
"#wxTc .tc{border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-top:8px}#wxTc .tc.par{border-color:#6a46d6;background:rgba(106,70,214,.07)}#wxTc .tc b{font-size:15px}"+
"#wxMapBox{position:relative;border-radius:14px;overflow:hidden;border:1px solid var(--line);height:420px;background:#dfe7f3}"+
"#wxMapBox iframe{width:100%;height:100%;border:0;display:block}#wxMapBox .ph{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:20px;color:var(--ink2);font-size:13.5px}"+
"#wx .wxseg{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}#wx .wxseg button{border:1px solid var(--line);background:var(--card);border-radius:99px;padding:6px 12px;font-weight:800;font-size:12.5px;color:var(--ink2)}#wx .wxseg button.on{background:#0b4f9c;color:#fff;border-color:#0b4f9c}"+
"#wx .links a{display:block;padding:8px 0;border-bottom:1px solid var(--line);font-weight:700;color:#0b4f9c;text-decoration:none;font-size:14px}#wx .links a:last-child{border-bottom:0}#wx .links small{display:block;color:var(--muted);font-weight:500}"+
"#wx .note{font-size:12.5px;color:var(--muted);margin:8px 0 0;line-height:1.45}"+
"@media (min-width:900px){#wxGrid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 22px;align-items:start}#wxMapBox{height:520px}}"+
"@media (prefers-color-scheme:dark){#wxBan{background:#13254a;border-color:#2a4479;color:#cfe0ff}.wh.light{background:#16294a}.wh.moderate{background:#1b3460}.wh.heavy{background:#23407a}.wh.intense{background:#33296b}.wh.torrential{background:#45307f}.wh svg,#wxDays svg{color:#8fc1ff}#wx .links a{color:#8fc1ff}}"+
"#sheetWx .opts{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}#sheetWx .opts button{border:1px solid var(--line);background:var(--card);border-radius:10px;padding:8px 12px;font-weight:800;font-size:13.5px}#sheetWx .opts button.on{background:var(--navy);color:#fff;border-color:var(--navy)}"+
"#sheetWx .opts button.on.y{background:#f2c200;color:#3a2e00;border-color:#f2c200}#sheetWx .opts button.on.o{background:#f57c00;border-color:#f57c00}#sheetWx .opts button.on.r{background:#d0021b;border-color:#d0021b}";
document.head.appendChild(css);

var app=q("#app"), colA=q("#app .colA");
var tabs=document.createElement("div"); tabs.id="tabs"; tabs.setAttribute("role","tablist");
tabs.innerHTML='<button role="tab" data-t="heat">'+IC.heat+'Heat index</button><button role="tab" data-t="wx">'+IC.storm+'Weather<span class="dot" hidden></span></button>';
var ban=document.createElement("button"); ban.id="wxBan"; ban.type="button";
var wx=document.createElement("section"); wx.id="wx"; wx.setAttribute("aria-label","Weather: rain, storms and wind");
wx.innerHTML=
'<div id="wxHead" data-s="calm"><div class="k">Weather forecast · <span id="wxPlace">your area</span></div><div class="t"><span id="wxIc">'+IC.cloud+'</span><b id="wxTitle">Getting the forecast…</b></div><p id="wxSay"></p><span class="fo">Forecast only · suspension follows PAGASA warnings, LGU &amp; EO 130</span></div>'+
'<div id="wxGrid"><div>'+
 '<div class="wcard" id="wxOff" data-s="unset"><h2>Official status: PAGASA warnings &amp; LGU (set by the school head)</h2><div class="st" id="wxOffSt">Not set</div><div id="wxOffChips"></div><div id="wxOffTxt"></div>'+
  '<div class="row2"><button class="btn" id="wxSet">Update status</button><a class="btn sec" id="wxPg" target="_blank" rel="noopener" style="text-align:center;text-decoration:none">Open PAGASA</a></div><button class="btn sec" id="wxAnnex" hidden style="width:100%;margin-top:8px">Prepare Annex A</button></div>'+
 '<div class="wcard"><h2>School day, hour by hour</h2><div class="wxday"><button data-d="0">Today</button><button data-d="1">Tomorrow</button></div><div id="wxHours"></div><p class="note" id="wxHourNote"></p></div>'+
 '<div class="wcard"><h2>Tropical cyclone watch</h2><div id="wxTc"><p class="note">Checking…</p></div></div>'+
 '<div class="wcard"><h2>Next 7 days</h2><div id="wxDays"></div></div>'+
'</div><div>'+
 '<div class="wcard"><h2>Live weather map</h2><div class="wxseg" id="wxSeg"><button data-m="rain">Rain &amp; thunder</button><button data-m="radar">Radar (live)</button><button data-m="gust">Wind gusts</button></div>'+
  '<div id="wxMapBox"><div class="ph" id="wxMapPh">The map loads when you open this tab.</div></div>'+
  '<p class="note">Map by <a href="https://www.windy.com/" target="_blank" rel="noopener">Windy.com</a>. Press ▶ on the map to play the forecast animation. Pinch or scroll to zoom.</p></div>'+
 '<div class="wcard links" id="wxLinks"><h2>PAGASA official sources</h2></div>'+
 '<p class="note" id="wxFoot">Forecast by <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo.com</a> (weather models incl. ECMWF) · cyclone positions from <a href="https://www.gdacs.org/" target="_blank" rel="noopener">GDACS</a> (UN/EC) · map by Windy.com. A forecast is not a PAGASA warning. Suspension and resumption of classes follow EO No. 130, s. 2026 and JMC No. 01, s. 2026: PAGASA warnings, your LGU and the SDS.</p>'+
'</div></div>';
if(app){ app.insertBefore(tabs,app.firstChild); app.insertBefore(ban,tabs.nextSibling); app.appendChild(wx); }

var sheet=document.createElement("div"); sheet.className="sheet"; sheet.id="sheetWx"; sheet.setAttribute("role","dialog"); sheet.setAttribute("aria-label","Official PAGASA status");
sheet.innerHTML='<button class="grab" aria-label="Close"></button><h3>Official status for your school\'s area</h3>'+
 '<p style="font-size:13px;color:var(--ink2);margin:0 0 8px">Check PAGASA\'s latest bulletin and advisories, and your LGU\'s announcements, then set what applies to <b>your school\'s area</b>. It stays on this device only and clears itself after 12 hours.</p>'+
 '<label for="wxLv">Your school\'s levels</label><select id="wxLv" style="width:100%;margin-bottom:10px">'+Object.keys(SLV).map(function(k){return '<option value="'+k+'">'+SLV[k].n+'</option>';}).join("")+'</select>'+
 '<label>Tropical Cyclone Wind Signal (PAGASA)</label><div class="opts" data-k="tcws"><button data-v="0">None</button><button data-v="1">No. 1</button><button data-v="2">No. 2</button><button data-v="3">No. 3</button><button data-v="4">No. 4</button><button data-v="5">No. 5</button></div>'+
 '<label>Rainfall Warning (PAGASA)</label><div class="opts" data-k="rain"><button data-v="">None</button><button data-v="yellow" class="y">Yellow</button><button data-v="orange" class="o">Orange</button><button data-v="red" class="r">Red</button></div>'+
 '<label>Storm Surge Warning (PAGASA)</label><div class="opts" data-k="surge"><button data-v="">None</button><button data-v="yellow" class="y">Yellow</button><button data-v="orange" class="o">Orange (2–3 m)</button><button data-v="red" class="r">Red (over 3 m)</button></div>'+
 '<label class="chk" style="display:flex;gap:8px;align-items:center;font-size:13.5px;margin:-2px 0 10px"><input type="checkbox" id="wxCoast" style="width:20px;height:20px"> Our school is in a storm-surge-prone or low-lying coastal area</label>'+
 '<label>Other</label><div class="opts" data-k="flags"><button data-v="flood">Flood Advisory</button><button data-v="ts">Thunderstorm Advisory</button><button data-v="lce">LCE declared suspension for our area</button></div>'+
 '<button class="btn big" id="wxSave" style="margin-top:6px">Save status</button><button class="btn sec" id="wxClear" style="width:100%;margin-top:8px">Clear (no warning or declaration)</button>'+
 '<p style="font-size:12px;color:var(--muted);margin-top:10px">Rules: EO No. 130, s. 2026 and JMC No. 01, s. 2026.</p>';
var scrim=q("#scrim"); (scrim&&scrim.parentNode?scrim.parentNode:document.body).appendChild(sheet);
sheet.querySelector(".grab").onclick=function(){closeSheets();};

// settings switch
var al=q("#alerts"); if(al){ var sw=document.createElement("div"); sw.className="switch"; sw.innerHTML='<span>Weather alerts (heavy rain, thunderstorms, typhoons)</span><input type="checkbox" id="wxAlerts">';
  al.closest(".switch").insertAdjacentElement("afterend",sw); var c=q("#wxAlerts"); c.checked=W.alerts; c.onchange=function(){W.alerts=c.checked;save();}; }

/* ---------- tabs ---------- */
function setTab(t){ var was=document.body.classList.contains("wx"); W.tab=t; save(); document.body.classList.toggle("wx",t==="wx");
  qa("#tabs button").forEach(function(b){var on=b.dataset.t===t;b.classList.toggle("on",on);b.setAttribute("aria-selected",on);});
  if(t==="wx"){ drawAll(); loadMap(); refresh(false); try{window.scrollTo({top:0});}catch(e){} }
  var m=q('meta[name="theme-color"]'); if(t==="wx"&&m) m.content="#0b4f9c"; else if(was&&typeof render==="function") try{render();}catch(e){}
}
qa("#tabs button").forEach(function(b){b.onclick=function(){setTab(b.dataset.t);};});
ban.onclick=function(){setTab("wx");};
qa("#wx .wxday button").forEach(function(b){b.onclick=function(){W.day=+b.dataset.d;save();drawHours();drawHead();};});

/* ---------- official status ---------- */
var draft=null;
function lvKey(){return SLV[W.lv]?W.lv:"kb";}
function openStatus(){
  var s=activeStatus()||{}; draft={tcws:s.tcws||0,rain:s.rain||"",surge:s.surge||"",flood:!!s.flood,ts:!!s.ts,lce:!!s.lce};
  q("#wxLv").value=lvKey(); q("#wxCoast").checked=!!W.coast; paintDraft(); openSheet("#sheetWx");
}
function paintDraft(){
  qa('#sheetWx [data-k=tcws] button').forEach(function(b){b.classList.toggle("on",+b.dataset.v===draft.tcws);});
  ["rain","surge"].forEach(function(k){qa('#sheetWx [data-k='+k+'] button').forEach(function(b){b.classList.toggle("on",b.dataset.v===draft[k]);});});
  qa('#sheetWx [data-k=flags] button').forEach(function(b){b.classList.toggle("on",!!draft[b.dataset.v]);});
}
qa('#sheetWx [data-k=tcws] button').forEach(function(b){b.onclick=function(){draft.tcws=+b.dataset.v;paintDraft();};});
["rain","surge"].forEach(function(k){qa('#sheetWx [data-k='+k+'] button').forEach(function(b){b.onclick=function(){draft[k]=b.dataset.v;paintDraft();};});});
qa('#sheetWx [data-k=flags] button').forEach(function(b){b.onclick=function(){draft[b.dataset.v]=!draft[b.dataset.v];paintDraft();};});
function keepSettings(){ W.lv=q("#wxLv").value; W.coast=q("#wxCoast").checked; }
q("#wxSave").onclick=function(){ keepSettings(); W.status=Object.assign({},draft,{at:Date.now()}); save(); closeSheets(); drawOfficial(); badge(); toast("Status saved on this device"); };
q("#wxClear").onclick=function(){ keepSettings(); W.status={tcws:0,rain:"",surge:"",flood:false,ts:false,lce:false,at:Date.now()}; save(); closeSheets(); drawOfficial(); badge(); toast("Set to: no warning or declaration"); };
q("#wxSet").onclick=openStatus;
q("#wxAnnex").onclick=function(){ var st=activeStatus()||{}; if(window.ALABAnnex) ALABAnnex.open({hazard:"weather",action:st.lce?"resumption":"suspension",status:st,levels:SLV[lvKey()].n,forecast:W.fc?state():null}); };
function activeStatus(){ var s=W.status; return s&&Date.now()-s.at<STATUS_TTL?s:null; }
/* decide per EO 130 / JMC 01 for this school's levels */
function decide(s){
  var L=SLV[lvKey()], surgeAuto=(s.surge==="orange"||s.surge==="red")&&W.coast;
  var autoB=s.tcws>=2||s.rain==="orange"||s.rain==="red"||surgeAuto, autoK=s.tcws>=1||autoB;
  var localGround=s.rain==="yellow"||s.flood||s.surge==="yellow"||((s.surge==="orange"||s.surge==="red")&&!W.coast);
  var g=[];
  if(L.k) g.push({who:"Kindergarten",r:autoK?"auto":s.lce?"lce":"open"});
  if(L.b) g.push({who:lvKey()==="als"?"ALS":lvKey()==="s"?"Secondary":lvKey()==="b"?"Elementary":lvKey()==="kb"?"Elementary":lvKey()==="bs"?"Elementary and secondary":"Grades 1 to 12",r:autoB?"auto":s.lce?"lce":"open"});
  var allOff=g.every(function(x){return x.r!=="open";}), someOff=g.some(function(x){return x.r!=="open";}), anyAuto=g.some(function(x){return x.r==="auto";});
  return {g:g,allOff:allOff,someOff:someOff,anyAuto:anyAuto,localGround:localGround,surgeAuto:surgeAuto};
}
var RES={auto:"Suspended (automatic)",lce:"Suspended (LCE)",open:"In-person classes continue"};
function drawOfficial(){
  var s=activeStatus(), box=q("#wxOff"), chips="", L=[], st, kind;
  if(!s){ kind="unset"; st=W.status?"Expired: check PAGASA and your LGU again":"Not set";
    L.push("<p>Set what PAGASA and your LGU have issued for your school's area. Tap <b>Open PAGASA</b> to check the latest bulletin and advisories.</p>"); }
  else{
    if(s.tcws) chips+='<span class="wxchip tcws">TCWS No. '+s.tcws+'</span>';
    if(s.rain) chips+='<span class="wxchip '+s.rain+'">'+cap(s.rain)+' Rainfall Warning</span>';
    if(s.surge) chips+='<span class="wxchip '+s.surge+'">'+cap(s.surge)+' Storm Surge Warning</span>';
    if(s.flood) chips+='<span class="wxchip flood">Flood Advisory</span>';
    if(s.ts) chips+='<span class="wxchip ts">Thunderstorm Advisory</span>';
    if(s.lce) chips+='<span class="wxchip lce">LCE declared suspension</span>';
    var d=decide(s);
    kind=d.allOff?"auto":d.someOff?"lce":d.localGround||s.tcws===1?"lce":s.ts?"ts":"none";
    st=d.allOff?(d.anyAuto&&!s.lce?"Classes automatically suspended":"Classes suspended"):d.someOff?"Kindergarten suspended · other levels continue":d.localGround?"Classes continue · wait for your LCE":s.tcws===1?"Classes continue · Signal No. 1 covers kindergarten only":s.ts?"Classes continue, with precautions":"No warning or declaration";
    L.push('<div class="wxres">'+d.g.map(function(x){return '<div><span>'+h(x.who)+'</span><b class="'+x.r+'">'+RES[x.r]+'</b></div>';}).join("")+'</div>');
    if(s.tcws===1) L.push("<p>"+JMC.tcws1+"</p>"); else if(s.tcws>=2) L.push("<p>"+JMC.tcws2+"</p>");
    if(s.rain==="orange"||s.rain==="red") L.push("<p>"+JMC.rainOR+"</p>");
    if(d.surgeAuto) L.push("<p>"+JMC.surgeOR+"</p>"); else if((s.surge==="orange"||s.surge==="red")) L.push("<p>"+JMC.surgeInland+"</p>");
    if(d.anyAuto) L.push("<p>"+JMC.auto+"</p>");
    if(s.lce) L.push("<p>"+JMC.lce+"</p>");
    else if(d.localGround&&!d.allOff) L.push("<p>"+JMC.local+"</p>");
    if(s.ts&&!d.allOff) L.push("<p>"+JMC.ts+"</p>");
    if(!d.allOff&&!s.lce) L.push("<p>"+JMC.granular+"</p><p>"+JMC.emergency+"</p>");
    if(d.someOff) L.push("<p>"+JMC.during+"</p><p>"+JMC.resume+"</p>");
    L.push("<p>"+JMC.parents+"</p>");
    if(kind==="none") L.push("<p>Keep monitoring PAGASA, especially when the forecast shows heavy rain or a cyclone nearby.</p>");
    L.push('<p style="font-size:12px;color:var(--muted)">'+h(SLV[lvKey()].n)+(W.coast?" · coastal / storm-surge-prone":"")+' · set '+(typeof fmtTime==="function"?fmtTime(s.at):new Date(s.at).toLocaleTimeString())+' · clears after 12 hours · EO No. 130 and JMC No. 01, s. 2026</p>');
  }
  box.dataset.s=kind; q("#wxOffSt").textContent=st; q("#wxOffChips").innerHTML=chips; q("#wxOffTxt").innerHTML=L.join("");
  var an=q("#wxAnnex"); if(an) an.hidden=!(s&&(s.lce||!decide(s).allOff));
  if(an&&s){ an.textContent=s.lce?"Prepare Annex A (resumption)":"Prepare Annex A (suspension)"; }
}
function cap(x){return x[0].toUpperCase()+x.slice(1);}

/* ---------- links ---------- */
function drawLinks(p){
  var r=p?region(p.lat,p.lon):{id:"minprsd",n:"Mindanao"}, B="https://www.pagasa.dost.gov.ph";
  q("#wxPg").href=B+"/regional-forecast/"+r.id;
  q("#wxLinks").innerHTML='<h2>PAGASA official sources</h2>'+[
    [B+"/regional-forecast/"+r.id,"Regional forecast & advisories: "+r.n,"Rainfall and thunderstorm advisories for your region"],
    [B+"/tropical-cyclone/severe-weather-bulletin","Tropical Cyclone Bulletin","Wind signals (TCWS) by area, when a cyclone is in the PAR"],
    [B+"/weather/weather-advisory","Weather Advisory","Heavy rainfall outlook from PAGASA"],
    [B+"/flood#flood-information","Flood information","River basin flood bulletins and warnings"],
    [B+"/learnings/legend","What the warnings mean","PAGASA's rainfall and thunderstorm warning system"]
  ].map(function(l){return '<a href="'+l[0]+'" target="_blank" rel="noopener">'+h(l[1])+' ↗<small>'+h(l[2])+'</small></a>';}).join("");
}

/* ---------- data ---------- */
function where(){ try{var p=here(); return p&&p.lat!=null?p:null;}catch(e){return null;} }
var busy=false, lastTc=0;
function fetchJSON(u,ms){ var c=window.AbortController?new AbortController():null,t=c?setTimeout(function(){c.abort();},ms||10000):null;
  return fetch(u,c?{signal:c.signal,cache:"no-store"}:{cache:"no-store"}).then(function(r){clearTimeout(t);if(!r.ok)throw new Error("HTTP "+r.status);return r.json();}); }
function refresh(force){
  var p=where(); if(!p||busy||!navigator.onLine) return;
  var due=!W.fc||force||Date.now()-W.fc.at>(window.cfg&&cfg.saver?60*60e3:REFRESH)||km(W.fc.lat,W.fc.lon,p.lat,p.lon)>5;
  if(due){ busy=true;
    var u="https://api.open-meteo.com/v1/forecast?latitude="+p.lat.toFixed(3)+"&longitude="+p.lon.toFixed(3)+
      "&hourly=precipitation,precipitation_probability,weather_code,wind_gusts_10m,wind_speed_10m,cape&daily=weather_code,precipitation_sum,precipitation_probability_max,precipitation_hours,wind_gusts_10m_max&timezone="+encodeURIComponent(TZ)+"&forecast_days=7";
    fetchJSON(u).then(function(j){ busy=false; W.fc=parseFc(j,p); save(); drawAll(); check(); },function(){ busy=false; drawAll(); });
  }
  if(force||!W.tc||Date.now()-W.tc.at>TC_REFRESH) loadTc();
}
function parseFc(j,p){
  var H=j.hourly||{},D=j.daily||{}; ["precipitation","weather_code","wind_gusts_10m"].forEach(function(k){H[k]=H[k]||[];}); ["weather_code","precipitation_sum","wind_gusts_10m_max"].forEach(function(k){D[k]=D[k]||[];}); var hrs=(H.time||[]).map(function(t,i){return {time:t,mm:+(H.precipitation[i]||0),prob:H.precipitation_probability?+(H.precipitation_probability[i]||0):null,code:+(H.weather_code[i]||0),gust:+(H.wind_gusts_10m[i]||0),wind:H.wind_speed_10m?+(H.wind_speed_10m[i]||0):0,cape:H.cape?+(H.cape[i]||0):0};});
  var days=(D.time||[]).map(function(t,i){return {date:t,code:+D.weather_code[i],sum:+(D.precipitation_sum[i]||0),prob:D.precipitation_probability_max?+(D.precipitation_probability_max[i]||0):null,hours:D.precipitation_hours?+(D.precipitation_hours[i]||0):null,gust:+(D.wind_gusts_10m_max[i]||0)};});
  return {at:Date.now(),lat:p.lat,lon:p.lon,hours:hrs,days:days};
}
function loadTc(){
  var to=new Date(Date.now()+8*3600e3).toISOString().slice(0,10), from=new Date(Date.now()+8*3600e3-10*864e5).toISOString().slice(0,10);
  var direct="https://www.gdacs.org/gdacsapi/api/events/geteventlist/SEARCH?eventlist=TC&fromdate="+from+"&todate="+to+"&alertlevel=green;orange;red";
  var relay=(window.cfg&&cfg.relay||"").trim().replace(/\/+$/,"");
  var tries=[direct]; if(relay) tries.push(relay+"/?gdacs=1");
  (function next(i){ if(i>=tries.length){ if(!W.tc) W.tc={at:0,err:true,list:[]}; else W.tc.err=true; drawTc(); return; }
    fetchJSON(tries[i],12000).then(function(j){ W.tc=parseTc(j); save(); drawTc(); check(); badge(); },function(){ next(i+1); });
  })(0);
}
function parseTc(j){
  var list=((j&&j.features)||[]).filter(function(f){var p=f.properties||{};return String(p.iscurrent).toLowerCase()==="true"&&f.geometry&&f.geometry.type==="Point";}).map(function(f){
    var p=f.properties,c=f.geometry.coordinates,sd=p.severitydata||{};
    return {name:(p.eventname||p.name||"Tropical cyclone").replace(/^Tropical Cyclone\s*/i,""),lat:+c[1],lon:+c[0],alert:p.alertlevel,sev:sd.severitytext||"",wind:sd.severity,unit:sd.severityunit,to:p.todate,url:p.url&&p.url.report};
  });
  return {at:Date.now(),list:list};
}

/* ---------- drawing ---------- */
function dayKey(off){return new Date(Date.now()+8*3600e3+off*864e5).toISOString().slice(0,10);}
function hrLabel(hr){return hr===12?"12 NN":(hr%12||12)+(hr<12?" AM":" PM");}
function schoolHours(off){ if(!W.fc) return []; var d=dayKey(off); return W.fc.hours.filter(function(x){var hr=+x.time.slice(11,13);return x.time.slice(0,10)===d&&hr>=6&&hr<=18;}); }
function nowHourKey(){return new Date(Date.now()+8*3600e3).toISOString().slice(0,13);}
function summary(off){
  var now=nowHourKey(), hs=schoolHours(off).filter(function(x){return off>0||x.time.slice(0,13)>=now;});
  if(!hs.length) return null;
  var wet=hs.filter(function(x){return x.mm>=0.5&&(x.prob==null||x.prob>=40);}), ts=hs.filter(thunder), top=null, gmax=0;
  hs.forEach(function(x){var c=rainCat(x.mm);if(c&&(!top||RANK[c]>RANK[top]))top=c;if(x.gust>gmax)gmax=x.gust;});
  var span=function(a){if(!a.length)return "";var s=+a[0].time.slice(11,13),e=+a[a.length-1].time.slice(11,13)+1;return hrLabel(s)+"–"+hrLabel(Math.min(e,19));};
  return {hs:hs,wet:wet,ts:ts,top:top,gmax:Math.round(gmax),wetSpan:span(wet),tsFrom:ts.length?hrLabel(+ts[0].time.slice(11,13)):""};
}
function tcNear(){ var p=where()||(W.fc?{lat:W.fc.lat,lon:W.fc.lon}:null); if(!W.tc||!W.tc.list) return [];
  return W.tc.list.map(function(c){var o=Object.assign({},c);o.par=inPAR(c.lat,c.lon);if(p){o.km=Math.round(km(p.lat,p.lon,c.lat,c.lon));o.dir=bearing(p.lat,p.lon,c.lat,c.lon);}return o;})
    .filter(function(c){return c.par||c.km==null||c.km<2500;}).sort(function(a,b){return (b.par-a.par)||((a.km||0)-(b.km||0));}); }
function state(){
  var off=W.day===1?1:(summary(0)?0:1), s=summary(off), tcs=tcNear(), cyc=tcs.filter(function(c){return c.par;})[0];
  if(!s) return {s:"calm",title:"No forecast yet",say:"",icon:IC.cloud};
  var lvl="calm", parts=[];
  if(s.wet.length){ lvl="rain"; parts.push((RC[s.top]||"Light")+" rain likely "+s.wetSpan+"."); }
  if(s.top&&RANK[s.top]>=3) lvl="heavy";
  if(s.ts.length){ lvl=lvl==="calm"||lvl==="rain"?"heavy":lvl; parts.push("Thunderstorms possible from "+s.tsFrom+"."); }
  if(s.gmax>=39) parts.push("Gusts up to "+s.gmax+" km/h ("+gustCat(s.gmax)+").");
  if(s.top&&RANK[s.top]>=4||s.gmax>=62) lvl="severe";
  if(cyc){ lvl=lvl==="calm"?"rain":lvl; if(cyc.km!=null&&cyc.km<600) lvl="severe"; parts.push("Tropical cyclone "+cyc.name+" is inside the PAR"+(cyc.km!=null?", about "+cyc.km+" km "+cyc.dir+" of you":"")+"."); }
  var day=off===1?"Tomorrow":"Rest of today";
  var title=lvl==="calm"?(s.hs.some(function(x){return x.prob>=20&&x.mm>0;})?"Mostly dry, slight chance of rain":"No rain expected"):
    lvl==="rain"?(RC[s.top]||"Light")+" rain expected":lvl==="heavy"?(s.ts.length?"Thunderstorms likely":"Heavy rain expected"):(cyc&&cyc.km<600?"Tropical cyclone nearby":"Severe weather possible");
  if(!parts.length) parts.push("Little or no rain during school hours (6 AM–6 PM).");
  return {s:lvl,title:day+": "+title,say:parts.join(" "),icon:lvl==="calm"?(s.hs.some(function(x){return x.code>=2;})?IC.cloud:IC.sun):s.ts.length?IC.storm:cyc?IC.cyc:IC.rain,sum:s,cyc:cyc};
}
function drawHead(){
  var p=where(); q("#wxPlace").textContent=(typeof placeName!=="undefined"&&placeName)||(window.cfg&&cfg.place)||"your area";
  if(!W.fc){ q("#wxTitle").textContent=navigator.onLine?"Getting the forecast…":"Offline: no forecast yet"; return; }
  var st=state(); q("#wxHead").dataset.s=st.s; q("#wxIc").innerHTML=st.icon; q("#wxTitle").textContent=st.title;
  var age=Math.round((Date.now()-W.fc.at)/60000);
  q("#wxSay").innerHTML=h(st.say)+'<br><span style="opacity:.8;font-size:12.5px">Updated '+(age<1?"just now":age<60?age+" min ago":Math.round(age/60)+" h ago")+(navigator.onLine?"":" · offline")+"</span>";
}
function drawHours(){
  qa("#wx .wxday button").forEach(function(b){b.classList.toggle("on",+b.dataset.d===W.day);});
  var hs=schoolHours(W.day), now=nowHourKey();
  if(!hs.length){ q("#wxHours").innerHTML='<p class="note">'+(W.fc?"No hours left for today. See Tomorrow.":"Waiting for location and forecast…")+'</p>'; q("#wxHourNote").textContent=""; return; }
  q("#wxHours").innerHTML=hs.map(function(x){var hr=+x.time.slice(11,13),c=rainCat(x.mm),t=thunder(x),g=gustCat(x.gust);
    return '<div class="wh '+(c||"")+(t?" ts":"")+(x.time.slice(0,13)===now?" now":"")+'" title="'+h(hrLabel(hr)+": "+(c?RC[c]+" rain "+x.mm.toFixed(1)+" mm":"no rain")+(t?", thunderstorm possible":"")+", gusts "+Math.round(x.gust)+" km/h")+'"><b>'+hrLabel(hr).replace(" ","")+'</b>'+icon(x)+
      '<div>'+(x.mm>=0.2?x.mm.toFixed(1)+" mm":"–")+'</div><div class="p">'+(x.prob!=null?x.prob+"%":"")+'</div>'+(g?'<div class="g">'+Math.round(x.gust)+' km/h</div>':'')+'</div>';}).join("");
  var n=q("#wxHours .now"); if(n) q("#wxHours").scrollLeft=Math.max(0,n.offsetLeft-60);
  q("#wxHourNote").innerHTML="mm = rain expected in that hour · % = chance of rain. Shading follows PAGASA rain terms: light &lt;2.5, moderate 2.5–7.5, heavy 7.5–15, intense 15–30, torrential &gt;30 mm/h. Gusts are shown when 39 km/h or more.";
}
function drawDays(){
  if(!W.fc){ q("#wxDays").innerHTML='<p class="note">Waiting for the forecast…</p>'; return; }
  q("#wxDays").innerHTML=W.fc.days.map(function(d,i){var x={code:d.code,mm:d.sum,prob:d.prob||0,cape:0},t=d.code>=95;
    var lbl=i===0?"Today":i===1?"Tomorrow":new Date(d.date+"T12:00:00+08:00").toLocaleDateString("en-PH",{weekday:"short",month:"short",day:"numeric",timeZone:TZ});
    var txt=d.sum<1?"Little or no rain":(d.sum>=50?"Very heavy rain":d.sum>=20?"Heavy rain":d.sum>=7.5?"Moderate rain":"Light rain")+(t?", thunderstorms":"");
    return '<div class="d"><b>'+h(lbl)+'</b>'+(t?IC.storm:d.sum>=1?IC.rain:d.code>=2?IC.cloud:IC.sun)+'<div>'+txt+'<div class="m">'+(d.prob!=null?d.prob+"% chance · ":"")+(d.gust>=39?"gusts "+Math.round(d.gust)+" km/h":"winds light to moderate")+'</div></div><b>'+d.sum.toFixed(0)+' mm</b></div>';}).join("");
}
function drawTc(){
  var box=q("#wxTc"), list=tcNear();
  if(!W.tc||(!W.tc.at&&W.tc.err)){ box.innerHTML='<p class="note">Could not check for tropical cyclones right now. Open the <a href="https://www.pagasa.dost.gov.ph/tropical-cyclone/severe-weather-bulletin" target="_blank" rel="noopener">PAGASA Tropical Cyclone Bulletin</a>.</p>'; return; }
  var age=Math.round((Date.now()-W.tc.at)/60000);
  box.innerHTML=(list.length?list.map(function(c){
    return '<div class="tc'+(c.par?" par":"")+'">'+IC.cyc.replace("<svg",'<svg style="width:20px;height:20px;vertical-align:-4px;margin-right:6px;color:#6a46d6"')+'<b>'+h(c.name)+'</b> · '+(c.par?'<b style="color:#6a46d6">inside the PAR</b>':"outside the PAR")+
      '<div style="font-size:13.5px;margin-top:4px">'+(c.km!=null?"About "+c.km.toLocaleString()+" km "+c.dir+" of you. ":"")+(c.sev?h(c.sev)+".":"")+'</div>'+
      '<div style="font-size:12.5px;margin-top:4px"><a href="https://www.pagasa.dost.gov.ph/tropical-cyclone/severe-weather-bulletin" target="_blank" rel="noopener">PAGASA bulletin ↗</a>'+(c.url?' · <a href="'+h(c.url)+'" target="_blank" rel="noopener">Track &amp; details (GDACS) ↗</a>':'')+'</div></div>';}).join(""):
    '<p style="margin:0;font-size:14px"><b>No active tropical cyclone near the Philippines.</b></p>')+
    '<p class="note">PAR = Philippine Area of Responsibility. Only PAGASA raises wind signals; a cyclone inside the PAR does not by itself suspend classes. Checked '+(age<1?"just now":age<60?age+" min ago":Math.round(age/60)+" h ago")+(W.tc.err?" (latest check failed)":"")+'.</p>';
}
function drawAll(){ drawHead(); drawOfficial(); drawHours(); drawDays(); drawTc(); drawLinks(where()); badge(); qa("#wxSeg button").forEach(function(b){b.classList.toggle("on",b.dataset.m===W.map);}); }

/* ---------- live map (Windy embed) ---------- */
var mapFor=null;
function loadMap(force){
  var p=where()||(W.fc?{lat:W.fc.lat,lon:W.fc.lon}:{lat:8.95,lon:125.53}), key=W.map+"|"+p.lat.toFixed(2)+"|"+p.lon.toFixed(2);
  if(mapFor===key&&!force) return; if(!navigator.onLine){ q("#wxMapPh").textContent="The live map needs an internet connection."; return; }
  mapFor=key;
  var o={rain:"overlay=rain&product=ecmwf",radar:"overlay=radar&product=radar",gust:"overlay=gust&product=ecmwf"}[W.map];
  var u="https://embed.windy.com/embed2.html?lat="+p.lat.toFixed(3)+"&lon="+p.lon.toFixed(3)+"&detailLat="+p.lat.toFixed(3)+"&detailLon="+p.lon.toFixed(3)+
    "&zoom="+(W.map==="radar"?8:7)+"&level=surface&"+o+"&menu=&message=true&marker=true&calendar=now&pressure=&type=map&location=coordinates&detail=&metricWind=km%2Fh&metricTemp=%C2%B0C&radarRange=-1";
  var box=q("#wxMapBox"); box.innerHTML='<div class="ph">Loading the live map…</div><iframe title="Live weather map ('+h(W.map)+')" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>';
  var f=box.querySelector("iframe"); f.onload=function(){var ph=box.querySelector(".ph");if(ph)ph.remove();}; f.src=u;
}
qa("#wxSeg button").forEach(function(b){b.onclick=function(){W.map=b.dataset.m;save();qa("#wxSeg button").forEach(function(x){x.classList.toggle("on",x===b);});loadMap(true);};});

/* ---------- alerts & badge ---------- */
function activeAlert(){
  var st=W.fc?state():null, s=activeStatus(), out=null, d=s?decide(s):null;
  if(d&&d.someOff) out={k:"off-"+s.at,txt:(d.allOff?"Classes suspended":"Kindergarten suspended")+" ("+[s.tcws?"Signal No. "+s.tcws:"",s.rain?cap(s.rain)+" Rainfall Warning":"",s.surge?cap(s.surge)+" Storm Surge Warning":"",s.lce?"LCE declaration":""].filter(Boolean).join(", ")+")"};
  else if(st&&st.cyc&&st.cyc.km!=null&&st.cyc.km<1000) out={k:"tc-"+st.cyc.name,txt:"Tropical cyclone "+st.cyc.name+" in the PAR, about "+st.cyc.km+" km away"};
  else if(st&&st.sum&&W.day===0){ var soon=st.sum.hs.filter(function(x){var dd=(Date.parse(x.time+":00+08:00")-Date.now())/36e5;return dd>-1&&dd<=3;});
    var t=soon.filter(thunder)[0], hv=soon.filter(function(x){return RANK[rainCat(x.mm)]>=3;})[0];
    if(t) out={k:"ts-"+t.time,txt:"Thunderstorms likely around "+hrLabel(+t.time.slice(11,13))};
    else if(hv) out={k:"hv-"+hv.time,txt:RC[rainCat(hv.mm)]+" rain likely around "+hrLabel(+hv.time.slice(11,13))}; }
  return out;
}
function badge(){
  var a=activeAlert(); q("#tabs .dot").hidden=!a;
  if(a){ ban.innerHTML=IC.storm+'<span>Weather: '+h(a.txt)+' · tap to see</span>'; ban.classList.add("show"); } else ban.classList.remove("show");
}
function check(){
  badge(); if(!W.alerts) return; var a=activeAlert(); if(!a) return;
  var day=dayKey(0); if(W.notified[a.k]) return; W.notified={}; W.notified[a.k]=day; save();
  var hr=new Date(Date.now()+8*3600e3).getUTCHours(); if(hr<5||hr>18) return;
  toast("ALAB Weather: "+a.txt);
  try{ if(navigator.vibrate) navigator.vibrate([120,80,120]); }catch(e){}
  if("Notification" in window&&Notification.permission==="granted"){ var o={body:a.txt+". Forecast only: check PAGASA for official warnings.",icon:"icons/icon-192.png",badge:"icons/favicon-48.png",tag:"alab-weather"};
    try{ (navigator.serviceWorker?navigator.serviceWorker.getRegistration():Promise.resolve(null)).then(function(reg){ if(reg) reg.showNotification("ALAB Weather",o); else new Notification("ALAB Weather",o); }); }catch(e){} }
}

/* ---------- start ---------- */
setTab(W.tab==="wx"?"wx":"heat");
drawAll();
setTimeout(function(){refresh(false);},4000);
setInterval(function(){ if(!document.hidden) refresh(false); else badge(); },5*60e3);
document.addEventListener("visibilitychange",function(){ if(!document.hidden) setTimeout(function(){refresh(false); if(W.tab==="wx") drawAll();},1500); });
addEventListener("online",function(){ setTimeout(function(){refresh(true); if(W.tab==="wx") loadMap(true);},1500); });
window.ALABWeather={refresh:refresh,state:function(){return W;},setTab:setTab,status:activeStatus,decide:function(s){return decide(s);},levels:function(){return SLV[lvKey()].n;},summary:function(){return W.fc?state():null;},tcNear:tcNear};
})();
