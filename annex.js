/* ALAB · Annex A generator
   Documented Site-Specific Risk Assessment (JMC No. 01, s. 2026, item 17 and Annex "A"),
   pre-filled from this device's ALAB readings (heat: DepEd Memorandum No. 064, s. 2026 / 4H)
   and the Weather tab (EO No. 130, s. 2026). Prints or saves as PDF. Nothing is sent anywhere. */
(function(){
"use strict";
var K="alab.annex";
function ld(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}}
function sv(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function q(s,r){return (r||document).querySelector(s);} function qa(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
function h(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function nl(s){return h(s).replace(/\n/g,"<br>");}
var P=Object.assign({address:"",head:"",contact:"",sdsFocal:"",lguFocal:"",learners:"",teaching:"",nonteaching:""},ld(K,{}));
var LVN={hayo:"Hayo",hinay:"Hinay",hinga:"Hinga",hinto:"Hinto"};
var HAZ=["Extreme Heat Hazard","Severe Weather / Torrential Rainfall","Flooding of school premises or access","Typhoon / Wind Damage","Blocked Access Roads","Storm Surge","Other"];
var ctx={};

/* ---------- styles ---------- */
var css=document.createElement("style");
css.textContent=
"#sheetAnnex .sec{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--ink2);font-weight:800;margin:14px 0 4px;border-top:1px solid var(--line);padding-top:10px}"+
"#sheetAnnex textarea{width:100%;min-height:96px;font:inherit;font-size:14px;padding:9px 11px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);resize:vertical}"+
"#sheetAnnex .seg2{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:4px 0 8px}#sheetAnnex .seg2 button{border:1px solid var(--line);background:var(--card);border-radius:10px;padding:9px;font-weight:800;font-size:13.5px}#sheetAnnex .seg2 button.on{background:var(--navy);color:#fff;border-color:var(--navy)}"+
"#sheetAnnex .cks label{display:flex;gap:8px;align-items:flex-start;font-size:13.5px;margin:6px 0;font-weight:500}#sheetAnnex .cks input{width:19px;height:19px;flex:none;margin-top:1px}"+
"#sheetAnnex .three{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}"+
"#sheetAnnex .hint{font-size:12px;color:var(--muted);margin:4px 0 0}"+
"#annexDoc{display:none;position:fixed;inset:0;z-index:3000;background:#e9e6e1;overflow:auto;-webkit-overflow-scrolling:touch}"+
"#annexDoc.show{display:block}#annexBar{position:sticky;top:0;display:flex;gap:8px;justify-content:center;padding:10px;background:#1c2754;z-index:2}"+
"#annexBar button{border:0;border-radius:10px;padding:9px 16px;font-weight:800;font-size:14px}#annexBar .p{background:#fe7902;color:#fff}#annexBar .c{background:#fff;color:#1c2754}"+
".apage{background:#fff;color:#000;width:210mm;min-height:297mm;margin:14px auto;padding:14mm 14mm 16mm;box-shadow:0 2px 14px rgba(0,0,0,.18);font:10.5pt/1.35 Arial,Helvetica,sans-serif;box-sizing:border-box}"+
".apage h1{font-size:13pt;text-align:center;margin:0}.apage .sub{text-align:center;font-size:10pt;margin:2px 0 10px}"+
".apage .ann{text-align:right;font-weight:700;font-size:11pt;margin-bottom:4px}"+
".apage table{width:100%;border-collapse:collapse;margin:0 0 -1px}.apage td,.apage th{border:1px solid #000;padding:5px 7px;vertical-align:top;font-size:10pt}"+
".apage .hd{background:#d9d9d9;font-weight:700}.apage .lbl{width:42%;font-weight:700}.apage .val{min-height:16px}"+
".apage .box{display:inline-block;width:11px;height:11px;border:1px solid #000;margin-right:6px;vertical-align:-1px;text-align:center;font-size:10px;line-height:10px;font-weight:700}"+
".apage .small{font-size:9pt}.apage .sig{height:46px}.apage .muted{color:#444}"+
".apage .log th{background:#eee;font-size:9pt}.apage .log td{font-size:9pt;padding:3px 5px}"+
"@media screen and (max-width:820px){.apage{width:auto;min-height:0;margin:10px;padding:16px}}"+
"@media print{@page{size:A4;margin:0}html,body{background:#fff!important;background-image:none!important}body::before,body::after{display:none!important;content:none!important}body>*:not(#annexDoc){display:none!important}#annexDoc{position:static;display:block!important;background:#fff;overflow:visible}#annexBar{display:none!important}.apage{margin:0;box-shadow:none;width:210mm;min-height:0;height:auto;page-break-after:always;break-after:page}.apage:last-child{page-break-after:auto;break-after:auto}}";
document.head.appendChild(css);

/* ---------- form sheet ---------- */
var sheet=document.createElement("div"); sheet.className="sheet"; sheet.id="sheetAnnex"; sheet.setAttribute("role","dialog"); sheet.setAttribute("aria-label","Annex A: Documented Site-Specific Risk Assessment");
sheet.innerHTML='<button class="grab" aria-label="Close"></button><h3>Annex A · Site-Specific Risk Assessment</h3>'+
'<p style="font-size:13px;color:var(--ink2);margin:0">For a school-level (granular) suspension or resumption under EO No. 130 and JMC No. 01, s. 2026. Pre-filled from ALAB. Check every field, then print or save as PDF, sign, and submit to the SDS and LGU focal persons.</p>'+
'<div class="sec">I. Institutional information</div>'+
'<div class="two"><div><label for="axSchool">School</label><input id="axSchool"></div><div><label for="axSid">School ID</label><input id="axSid" inputmode="numeric"></div></div>'+
'<label for="axAddr">Complete campus address</label><input id="axAddr">'+
'<div class="two"><div><label for="axHead">School head</label><input id="axHead" autocomplete="name"></div><div><label for="axContact">Phone / email</label><input id="axContact"></div></div>'+
'<div class="two"><div><label for="axSds">SDS focal person</label><input id="axSds"></div><div><label for="axLgu">LGU focal person</label><input id="axLgu" placeholder="e.g. MDRRMO"></div></div>'+
'<div class="sec">II. Action requested</div>'+
'<div class="seg2" id="axAct"><button data-v="suspension">Suspension</button><button data-v="resumption">Resumption</button></div>'+
'<label for="axEff">Effective date and time</label><input id="axEff" type="datetime-local" style="width:100%">'+
'<label for="axDur">Duration</label><input id="axDur" list="axDurList" style="width:100%">'+
'<datalist id="axDurList"><option>Afternoon session only</option><option>Whole day</option><option>Whole day, today and tomorrow</option><option>Until the heat index is below the Hinga level</option><option>Until the PAGASA warning is lifted and the school is inspected</option></datalist>'+
'<div class="sec">III. Assessment</div>'+
'<label for="axHaz">1. Hazard or condition observed</label><select id="axHaz" style="width:100%">'+HAZ.map(function(x){return "<option>"+x+"</option>";}).join("")+'</select>'+
'<label for="axBasis" style="margin-top:8px">Basis (observations, including safe access to and from the school)</label><textarea id="axBasis"></textarea>'+
'<p class="hint">Written from today\'s ALAB readings. Edit freely, and add what you see on site (roads, rooms, learners\' condition).</p>'+
'<label for="axAreas" style="margin-top:8px">2. Affected campus areas</label><input id="axAreas">'+
'<div class="three"><div><label for="axLrn">Learners</label><input id="axLrn" inputmode="numeric"></div><div><label for="axTch">Teaching</label><input id="axTch" inputmode="numeric"></div><div><label for="axNtc">Non-teaching</label><input id="axNtc" inputmode="numeric"></div></div>'+
'<label style="margin-top:8px">3. Technical clearances attached</label><div class="cks" id="axClr">'+
 '<label><input type="checkbox" value="0">Structural / Engineering Clearance (LGU Office of the Building Official / Campus Engineer)</label>'+
 '<label><input type="checkbox" value="1">Health, Sanitation, or Environmental Clearance (City/Municipal Health Office)</label>'+
 '<label><input type="checkbox" value="2">DRRMC / Bureau of Fire Protection Clearance</label>'+
 '<label><input type="checkbox" value="3">Other Technical Evaluation / Official Advisory</label></div>'+
'<label for="axFind">Key findings / summary of recommendations</label><textarea id="axFind" style="min-height:70px"></textarea>'+
'<div class="sec">IV. Attachments</div><div class="cks" id="axAtt">'+
 '<label><input type="checkbox" value="0">Photo and/or video documentation of current site conditions</label>'+
 '<label><input type="checkbox" value="1">Technical / engineering site assessment report</label>'+
 '<label><input type="checkbox" value="2">Official weather advisory / PAGASA forecast / LGU DRRMC bulletin</label>'+
 '<label><input type="checkbox" value="3">Incident log or institutional safety inspection report</label>'+
 '<label><input type="checkbox" value="4">Other: ALAB heat index / weather readings log (attached)</label></div>'+
'<button class="btn big" id="axGo" style="margin-top:12px">Preview &amp; print</button>'+
'<p class="hint">The school details are remembered on this device for next time. Nothing is sent anywhere.</p>';
var scrim=q("#scrim"); (scrim&&scrim.parentNode?scrim.parentNode:document.body).appendChild(sheet);
sheet.querySelector(".grab").onclick=function(){closeSheets();};
qa("#axAct button").forEach(function(b){b.onclick=function(){setAct(b.dataset.v,true);};});
function setAct(v,rewrite){ ctx.action=v; qa("#axAct button").forEach(function(b){b.classList.toggle("on",b.dataset.v===v);}); if(rewrite){ q("#axBasis").value=basisText(); q("#axFind").value=findingsText(); } }
q("#axHaz").onchange=function(){ ctx.hazard=/heat/i.test(q("#axHaz").value)?"heat":"weather"; q("#axBasis").value=basisText(); q("#axFind").value=findingsText(); };

var doc=document.createElement("div"); doc.id="annexDoc"; doc.setAttribute("role","dialog"); doc.setAttribute("aria-label","Annex A print preview");
doc.innerHTML='<div id="annexBar"><button class="p" id="axPrint">Print / Save as PDF</button><button class="c" id="axEdit">Edit</button><button class="c" id="axClose">Close</button></div><div id="annexPages"></div>';
document.body.appendChild(doc);
q("#axClose").onclick=function(){doc.classList.remove("show");document.documentElement.style.overflow="";};
q("#axEdit").onclick=function(){doc.classList.remove("show");document.documentElement.style.overflow="";openSheet("#sheetAnnex");};
q("#axPrint").onclick=function(){ var t=document.title; document.title="Annex-A_"+(q("#axSchool").value||"School").replace(/[^\w-]+/g,"-")+"_"+dk(new Date()); window.print(); setTimeout(function(){document.title=t;},1000); };

/* ---------- data from ALAB ---------- */
function dk(d){return new Date(d.getTime()+8*3600e3).toISOString().slice(0,10);}
function todayKey(){try{return dkey(new Date());}catch(e){return dk(new Date());}}
function todays(){ try{ var t=todayKey(); return (readings||[]).filter(function(r){return r.date===t;}).sort(function(a,b){return a.ts-b.ts;}); }catch(e){return [];} }
function lvl(r){return r&&r.level?LVN[r.level]:"";}
function tri(){ try{ return triangulate(); }catch(e){ return null; } }
function pag(){ try{ return pagasaNow(); }catch(e){ return null; } }
function tm(ts){ try{return fmtTime(new Date(ts));}catch(e){return new Date(ts).toLocaleTimeString("en-PH",{hour:"numeric",minute:"2-digit",timeZone:"Asia/Manila"});} }
function longDate(d){return d.toLocaleDateString("en-PH",{weekday:"long",year:"numeric",month:"long",day:"numeric",timeZone:"Asia/Manila"});}
function SRCN(src){return {manual:"Thermometer",outdoor:"Outdoor (live)",room:"Classroom estimate",tri:"Triangulated"}[src]||src||"";}
function wxState(){ var W=window.ALABWeather; if(!W) return {}; try{ return {st:W.status(),sum:W.summary(),lv:W.levels(),tc:W.tcNear?W.tcNear():[]}; }catch(e){ return {}; } }

function basisText(){
  var rs=todays(), t=tri(), p=pag(), d=new Date(), L=[], act=ctx.action||"suspension";
  if(ctx.hazard!=="weather"){
    var th=rs.filter(function(r){return r.src==="manual";}), top=rs.slice().sort(function(a,b){return b.hi-a.hi;})[0], hi=rs.filter(function(r){return r.level==="hinga"||r.level==="hinto";});
    L.push("Heat index monitoring under DepEd Memorandum No. 064, s. 2026 (4H scale) on "+longDate(d)+", using the ALAB Heat Index Checker.");
    if(top) L.push("Highest reading today: heat index "+top.hi+" °C ("+lvl(top)+") at "+top.time+(top.room?", "+top.room:"")+" ("+SRCN(top.src).toLowerCase()+(top.src==="manual"?": "+(+top.rawT).toFixed(1)+" °C, "+Math.round(top.rawRH)+"% RH":"")+").");
    if(th.length) L.push("Classroom thermometer readings: "+th.map(function(r){return (r.room||"classroom")+" at "+r.time+": "+r.hi+" °C ("+lvl(r)+")";}).join("; ")+".");
    if(hi.length) L.push(hi.length+" reading"+(hi.length>1?"s":"")+" at Hinga or Hinto level today.");
    if(t&&t.hi!=null) L.push("Current ALAB triangulated heat index: "+t.hi+" °C ("+LVN[t.level]+")"+(t.verified?", sources agree":"")+"; sources: "+(t.legs||[]).filter(function(l){return l.hi!=null;}).map(function(l){return (l.label||l.k)+" "+l.hi+" °C";}).join(", ")+".");
    if(p&&p.hi!=null) L.push("PAGASA heat index for the area: "+p.hi+" °C ("+(p.src||"PAGASA")+").");
    var lv=t&&t.level||(top&&top.level);
    if(act==="suspension"){
      if(lv&&window.LV&&LV[lv]) L.push("DM No. 064, s. 2026, "+LV[lv].name+" ("+LV[lv].tag+"): "+LV[lv].say);
      L.push("Grounds: excessive heat affecting the health and safety of learners and personnel (JMC No. 01, s. 2026, item 11.1.5).");
    } else {
      L.push("Readings have dropped to "+(lv?LVN[lv]:"a safe")+" level; conditions that warranted suspension no longer exist or have been sufficiently mitigated (JMC No. 01, s. 2026, item 13.3).");
    }
    L.push("Access to and from the school: [describe road and travel conditions].");
  } else {
    var w=wxState(), s=w.st, sum=w.sum, W=window.ALABWeather;
    L.push("Weather assessment on "+longDate(d)+" using the ALAB Weather tab (forecast: Open-Meteo weather models; cyclone watch: GDACS; official status checked against PAGASA and the LGU).");
    if(s){ var parts=[]; if(s.tcws) parts.push("Tropical Cyclone Wind Signal No. "+s.tcws); if(s.rain) parts.push(s.rain[0].toUpperCase()+s.rain.slice(1)+" Rainfall Warning"); if(s.surge) parts.push(s.surge[0].toUpperCase()+s.surge.slice(1)+" Storm Surge Warning"); if(s.flood) parts.push("Flood Advisory"); if(s.ts) parts.push("Thunderstorm Advisory"); if(s.lce) parts.push("localized suspension declared by the LCE");
      L.push("Official status for the area: "+(parts.length?parts.join(", "):"no PAGASA warning and no LCE declaration")+" (set "+tm(s.at)+").");
      if(W&&W.decide){ var dd=W.decide(s); L.push("Under EO No. 130 and JMC No. 01, s. 2026 for this school ("+w.lv+"): "+dd.g.map(function(x){return x.who+": "+({auto:"automatically suspended",lce:"suspended by the LCE",open:"no automatic or LCE suspension"})[x.r];}).join("; ")+"."); } }
    if(sum) L.push("Forecast: "+sum.title+". "+sum.say);
    if(w.tc&&w.tc.length){ var c=w.tc[0]; L.push("Tropical cyclone "+c.name+(c.par?" inside":" outside")+" the PAR"+(c.km!=null?", about "+c.km+" km "+c.dir+" of the school":"")+"."); }
    L.push(act==="suspension"?"Grounds: severe weather / hydrometeorological hazard at the school (JMC No. 01, s. 2026, item 11.1.1). Site observations: [describe flooding, water level, wind damage, landslide risk].":"Conditions that warranted suspension no longer exist or have been sufficiently mitigated (item 13.3). Site observations: [describe water receding, cleared debris, inspections].");
    L.push("Access to and from the school: [describe road, bridge and travel conditions].");
  }
  return L.join("\n");
}
function findingsText(){
  var act=ctx.action||"suspension";
  if(ctx.hazard!=="weather") return act==="suspension"?
    "Suspend in-person classes and activities in the affected areas for the period stated, implement learning continuity measures (learning packets, home-based learning), and continue heat index monitoring under DM No. 064, s. 2026.":
    "Resume in-person classes with heat-adapted measures under DM No. 064, s. 2026 (hydration breaks, ventilated rooms, no outdoor activities at peak hours). Continue monitoring at 8:00, 12:00 and 2:00.";
  return act==="suspension"?
    "Suspend in-person classes and activities for the period stated, ensure supervised dismissal or sheltering of learners (JMC items 4.2–4.3), and implement learning continuity measures.":
    "Resume in-person classes; site inspected and access is safe. Continue monitoring PAGASA advisories and LGU announcements.";
}
function affected(){
  var rs=todays().filter(function(r){return (r.level==="hinga"||r.level==="hinto")&&r.room;}), u={};
  rs.forEach(function(r){u[r.room]=1;});
  return Object.keys(u).length?Object.keys(u).join(", "):(ctx.hazard==="weather"?"Whole facility":"Whole facility");
}
function nextEff(){
  var d=new Date(Date.now()+8*3600e3), hr=d.getUTCHours(), mn=d.getUTCMinutes(), day=d.toISOString().slice(0,10);
  if(hr>=18){ var t=new Date(d.getTime()+864e5).toISOString().slice(0,10); return {v:t+"T06:00",dur:"Whole day"}; }
  if(hr<6) return {v:day+"T06:00",dur:"Whole day"};
  if(hr<12) return {v:day+"T"+(mn<30?String(hr).padStart(2,"0")+":30":String(hr+1).padStart(2,"0")+":00"),dur:hr<11?"Rest of the day":"Afternoon session only"};
  return {v:day+"T"+String(Math.min(17,hr+1)).padStart(2,"0")+":00",dur:"Rest of the day"};
}

/* ---------- open / fill ---------- */
function open(o){
  o=o||{}; ctx={hazard:o.hazard==="weather"?"weather":"heat",action:o.action||"suspension"};
  var c=window.cfg||{};
  q("#axSchool").value=c.school||""; q("#axSid").value=c.schoolId||""; q("#axAddr").value=P.address||(c.place||"");
  q("#axHead").value=P.head; q("#axContact").value=P.contact; q("#axSds").value=P.sdsFocal; q("#axLgu").value=P.lguFocal;
  q("#axLrn").value=P.learners; q("#axTch").value=P.teaching; q("#axNtc").value=P.nonteaching;
  var e=nextEff(); q("#axEff").value=e.v; q("#axDur").value=ctx.action==="resumption"?"Until further notice (regular classes)":e.dur;
  q("#axHaz").value=ctx.hazard==="weather"?(o.status&&o.status.surge?"Storm Surge":o.status&&o.status.tcws?"Typhoon / Wind Damage":"Severe Weather / Torrential Rainfall"):"Extreme Heat Hazard";
  setAct(ctx.action,false);
  q("#axBasis").value=basisText(); q("#axFind").value=findingsText(); q("#axAreas").value=affected();
  qa("#axClr input").forEach(function(i){i.checked=false;});
  var att=qa("#axAtt input"); att.forEach(function(i){i.checked=false;}); att[3].checked=true; att[4].checked=true;
  var p=pag(); if(ctx.hazard==="weather"||(p&&p.hi!=null)) att[2].checked=true;
  openSheet("#sheetAnnex");
}
function remember(){
  P={address:q("#axAddr").value.trim(),head:q("#axHead").value.trim(),contact:q("#axContact").value.trim(),sdsFocal:q("#axSds").value.trim(),lguFocal:q("#axLgu").value.trim(),learners:q("#axLrn").value.trim(),teaching:q("#axTch").value.trim(),nonteaching:q("#axNtc").value.trim()};
  sv(K,P);
  try{ if(window.cfg){ var ch=false; if(!cfg.school&&q("#axSchool").value.trim()){cfg.school=q("#axSchool").value.trim();ch=true;} if(!cfg.schoolId&&q("#axSid").value.trim()){cfg.schoolId=q("#axSid").value.trim();ch=true;} if(ch) S.set("cfg",cfg); } }catch(e){}
}

/* ---------- printable document ---------- */
function bx(on){return '<span class="box">'+(on?"✓":"")+'</span>';}
function row(l,v){return '<tr><td class="lbl">'+l+'</td><td class="val">'+v+'</td></tr>';}
function effText(v){ if(!v) return ""; var d=new Date(v+":00+08:00"); return d.toLocaleString("en-PH",{dateStyle:"long",timeStyle:"short",timeZone:"Asia/Manila"}); }
q("#axGo").onclick=function(){
  remember(); closeSheets();
  var now=new Date(), act=ctx.action, clr=qa("#axClr input").map(function(i){return i.checked;}), att=qa("#axAtt input").map(function(i){return i.checked;});
  var v=function(id){return q(id).value.trim();};
  var p1='<div class="apage"><div class="ann">ANNEX “A”</div><h1>DOCUMENTED SITE-SPECIFIC RISK ASSESSMENT</h1><div class="sub">In Compliance with Joint Memorandum Circular No. 01, s. 2026</div>'+
  '<table><tr><td colspan="2" class="hd">I. INSTITUTIONAL INFORMATION</td></tr>'+
  row("Name of Educational Institution / Learning Center:",h(v("#axSchool"))+(v("#axSid")?" (School ID "+h(v("#axSid"))+")":""))+
  row("Complete Campus Address:",h(v("#axAddr")))+row("Name of School Head:",h(v("#axHead")))+row("Contact Information (Phone / Email):",h(v("#axContact")))+
  row("Date and Time of Assessment Submission:",now.toLocaleString("en-PH",{dateStyle:"long",timeStyle:"short",timeZone:"Asia/Manila"}))+
  row("Designated SDS Focal Person:",h(v("#axSds")))+row("Designated LGU Focal Person:",h(v("#axLgu")))+'</table>'+
  '<table><tr><td colspan="2" class="hd">II. ACTION REQUESTED / PROPOSED</td></tr>'+
  '<tr><td colspan="2">Select the nature of the requested/proposed institutional action:<br><div style="display:flex;gap:18px;margin-top:5px"><div style="flex:1">'+bx(act==="suspension")+'<b>SUSPENSION</b> of Classes, Onsite Work, and Related Educational Activities</div><div style="flex:1">'+bx(act==="resumption")+'<b>RESUMPTION</b> of Classes, Onsite Work, and Related Educational Activities</div></div></td></tr>'+
  row("Proposed Effective Date and Time:",h(effText(v("#axEff"))))+row("Proposed Duration:",h(v("#axDur")))+'</table>'+
  '<table><tr><td class="hd">III. ASSESSMENT PARAMETERS</td></tr>'+
  '<tr><td><b>1. Hazard, Condition, or Circumstance Observed</b><br><span class="small muted">Observed Hazard / Event Type:</span> '+h(v("#axHaz"))+'</td></tr>'+
  '<tr><td><span class="small muted">Basis for Proposed '+(act==="suspension"?"Suspension":"Resumption")+' (specific observations regarding safety, including safe and unimpeded access to and from the institution for learners and staff):</span><br>'+nl(v("#axBasis"))+'</td></tr>'+
  '<tr><td><b>2. Scope of Impact (Affected Areas, Learners, and Personnel)</b><br><span class="small muted">Affected Physical Campus Areas:</span> '+h(v("#axAreas"))+
  '<br><span class="small muted">Number of Affected Learners:</span> '+h(v("#axLrn"))+' &nbsp; · &nbsp; <span class="small muted">Number of Affected Personnel:</span> Teaching: '+h(v("#axTch"))+' &nbsp; Non-Teaching: '+h(v("#axNtc"))+'</td></tr></table></div>';
  var p2='<div class="apage"><table><tr><td class="hd">3. Applicable Structural, Engineering, Health, or Technical Clearances</td></tr><tr><td>'+
  ['Structural / Engineering Clearance (issued by LGU Office of Building Official / Campus Engineer)','Health, Sanitation, or Environmental Clearance (issued by City/Municipal Health Office)','Disaster Risk Reduction &amp; Management (DRRMC) / Bureau of Fire Protection (BFP) Clearance','Other Technical Evaluation / Official Advisory'].map(function(t,i){return '<div style="margin:3px 0">'+bx(clr[i])+t+'</div>';}).join("")+
  '<div style="margin-top:6px"><span class="small muted">Key Findings / Summary of Recommendations from Attached Clearance(s):</span><br>'+nl(v("#axFind"))+'</div></td></tr></table>'+
  '<table><tr><td class="hd">IV. ATTACHMENTS &amp; SUPPORTING DOCUMENTS</td></tr><tr><td>'+
  ['Photographic and/or video documentation depicting current site conditions and hazards','Copy of technical/engineering site assessment report','Official weather advisory / PAGASA forecast / LGU DRRMC bulletin','Incident log or institutional safety inspection report','Other supporting documents (Specify: ALAB heat index / weather readings log, attached)'].map(function(t,i){return '<div style="margin:3px 0">'+bx(att[i])+t+'</div>';}).join("")+'</td></tr></table>'+
  '<table><tr><td colspan="2" class="hd">V. DECLARATION &amp; SIGNATURE</td></tr><tr><td colspan="2" class="small">I hereby certify that the information, findings, and parameters set forth in this Documented Site-Specific Risk Assessment, including all attachments, are true, accurate, complete, and are based on actual, diligent physical evaluation conducted on site in accordance with applicable policies and safety standards.</td></tr>'+
  '<tr><td style="width:50%"><div class="sig"></div><div style="border-top:1px solid #000;text-align:center;padding-top:3px"><b>'+h(v("#axHead")||" ")+'</b><br><span class="small">Signature over Printed Name<br>Authorized Head of Institution / Learning Center</span></div><div style="margin-top:8px">Date: ____________________</div></td>'+
  '<td><b>ACTION / CONCURRENCE BY RECEIVING AUTHORITY</b><div style="margin-top:5px">'+bx(0)+'Approved / Concurred<br>'+bx(0)+'Disapproved / Returned for Revision<br>'+bx(0)+'Referred for Further Inspection<br>'+bx(0)+'Others: ______________</div><div style="margin-top:8px">Signature: ____________________<br>Name/Title: ___________________<br>Date Received: ________________</div></td></tr></table>'+
  '<p class="small muted" style="margin-top:8px">Prepared with ALAB (Awareness, Localized Alerts &amp; Briefings). Heat index per DepEd Memorandum No. 064, s. 2026; suspension and resumption per EO No. 130, s. 2026 and JMC No. 01, s. 2026.</p></div>';
  q("#annexPages").innerHTML=p1+p2+logPage(); doc.classList.add("show"); document.documentElement.style.overflow="hidden"; doc.scrollTop=0;
};
function logPage(){
  var rs=todays(), t=tri(), p=pag(), w=wxState(), d=new Date(), c=window.cfg||{};
  var o='<div class="apage"><div class="ann">Attachment</div><h1>ALAB READINGS LOG</h1><div class="sub">'+h(q("#axSchool").value||c.school||"")+' · '+longDate(d)+(typeof placeName!=="undefined"&&placeName?" · "+h(placeName):"")+'</div>';
  o+='<p class="small" style="margin:0 0 6px"><b>Heat index readings today</b> (DepEd Memorandum No. 064, s. 2026; heat index from the PAGASA/NOAA chart, temperature rounded to whole °C and humidity to the nearest 10% per Annex B).</p>';
  o+=rs.length?'<table class="log"><tr><th>Time</th><th>Slot</th><th>Room / place</th><th>Source</th><th>Temp °C</th><th>RH %</th><th>Chart T / RH</th><th>Heat index °C</th><th>4H level</th></tr>'+
    rs.map(function(r){return '<tr><td>'+h(r.time)+'</td><td>'+h(r.slot)+'</td><td>'+h(r.room||"Outdoor")+'</td><td>'+h(SRCN(r.src))+'</td><td>'+(+r.rawT).toFixed(1)+'</td><td>'+Math.round(r.rawRH)+'</td><td>'+r.T+' / '+r.R+'</td><td><b>'+r.hi+'</b></td><td>'+lvl(r)+'</td></tr>';}).join("")+'</table>'
    :'<p class="small">No readings saved on this device today.</p>';
  if(t&&t.legs){ o+='<p class="small" style="margin:10px 0 6px"><b>ALAB triangulation at '+tm(Date.now())+'</b>: heat index '+t.hi+' °C, '+LVN[t.level]+(t.verified?" (sources agree)":"")+'.</p><table class="log"><tr><th>Source</th><th>Detail</th><th>Heat index °C</th></tr>'+
    t.legs.filter(function(l){return l.hi!=null;}).map(function(l){return '<tr><td>'+h(l.label||l.k)+'</td><td>'+h(l.detail||"")+'</td><td>'+l.hi+'</td></tr>';}).join("")+'</table>'; }
  if(p&&p.hi!=null) o+='<p class="small" style="margin:8px 0 0">PAGASA heat index for the area: <b>'+p.hi+' °C</b> ('+h(p.src||"PAGASA")+', '+tm(p.at)+').</p>';
  if(ctx.hazard==="weather"||(w.st&&(w.st.tcws||w.st.rain||w.st.surge||w.st.flood||w.st.lce))){
    o+='<p class="small" style="margin:12px 0 6px"><b>Weather</b> (ALAB Weather tab, '+tm(Date.now())+')</p><table class="log">';
    if(w.st){ var s=w.st; o+='<tr><td style="width:34%">Official status set by the school head</td><td>'+h([s.tcws?"TCWS No. "+s.tcws:"",s.rain?s.rain+" rainfall warning":"",s.surge?s.surge+" storm surge warning":"",s.flood?"flood advisory":"",s.ts?"thunderstorm advisory":"",s.lce?"LCE declared suspension":""].filter(Boolean).join(", ")||"No warning or declaration")+' (set '+tm(s.at)+'; school levels: '+h(w.lv||"")+')</td></tr>'; }
    if(w.sum) o+='<tr><td>Forecast (Open-Meteo)</td><td>'+h(w.sum.title)+'. '+h(w.sum.say)+'</td></tr>';
    if(w.tc&&w.tc.length) o+='<tr><td>Tropical cyclone watch (GDACS)</td><td>'+w.tc.map(function(c){return h(c.name)+(c.par?" inside":" outside")+" the PAR"+(c.km!=null?", ~"+c.km+" km "+c.dir:"");}).join("; ")+'</td></tr>';
    o+='</table>';
  }
  o+='<p class="small muted" style="margin-top:12px">Generated by ALAB on '+d.toLocaleString("en-PH",{dateStyle:"long",timeStyle:"short",timeZone:"Asia/Manila"})+'. ALAB is a decision aid; official warnings come from PAGASA, and the decision rests with the school head, the SDS and the LCE.</p></div>';
  return o;
}

/* ---------- entry point on the Heat tab and in the Log ---------- */
var acts=q(".actions"); if(acts){ var b=document.createElement("button"); b.className="btn sec"; b.id="annexHeat"; b.style.gridColumn="1/-1"; b.textContent="Prepare Annex A (school-level suspension)"; acts.appendChild(b);
  b.onclick=function(){ var t=tri(); open({hazard:"heat",action:"suspension"}); }; }
var cd=q("#copyDay"); if(cd&&cd.parentNode){ var b2=document.createElement("button"); b2.className="btn sec"; b2.style.cssText="width:100%;margin-top:8px"; b2.textContent="Prepare Annex A from today's readings"; cd.parentNode.insertAdjacentElement("afterend",b2); b2.onclick=function(){closeSheets();setTimeout(function(){open({hazard:"heat"});},250);}; }
addEventListener("afterprint",function(){});
window.ALABAnnex={open:open};
})();
