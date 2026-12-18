const $$=s=>[...document.querySelectorAll(s)];
const WX={0:'☀️',1:'🌤',2:'⛅',3:'☁️',45:'🌫',48:'🌫',51:'🌦',53:'🌦',55:'🌧',61:'🌧',63:'🌧',65:'🌧',71:'🌨',73:'🌨',75:'❄️',80:'🌦',81:'🌧',82:'⛈',95:'⛈',96:'⛈',99:'⛈'};
const ico=c=>WX[c]??'🌡';
// order matches FISH in fishing.js
const DB=[
{n:'კობრი (საზანი)',sci:'Cyprinus carpio',col:'#C79A3B',w:['ტბა','მდინარე'],d:'მსხვილი, ძლიერი თევზი, რომელიც ბინადრობს ტბებში, წყალსაცავებსა და ნელ მდინარეებში.',season:'აპრილი–ოქტომბერი',feed:'განთიადი და საღამო',bait:'სიმინდი, ბოილი, ჭია, ცომი'},
{n:'კარჩხანა',sci:'Carassius gibelio',col:'#B8B07A',w:['ტბა'],d:'გამძლე თევზი, ხშირია ტბორებსა და მდორე წყლებში.',season:'აპრილი–ოქტომბერი',feed:'დილა და საღამო',bait:'ჭია, სიმინდი, ცომი'},
{n:'კალმახი',sci:'Salmo trutta',col:'#7FB08A',w:['მდინარე'],d:'სუფთა, ცივი და მდინარეებისთვის დამახასიათებელი თევზი.',season:'მარტი–ივნისი, სექტემბერი–ოქტომბერი',feed:'განთიადი და შებინდება',bait:'ხელოვნური ბუზი, ჭია, პატარა ოსცილატორი'},
{n:'ქარიყლაპია',sci:'Esox lucius',col:'#6FA06B',w:['ტბა','მდინარე'],d:'მტაცებელი თევზი, რომელიც ბალახიან ნაპირებთან იცდის.',season:'მარტი–მაისი, სექტემბერი–ნოემბერი',feed:'დღის განმავლობაში, განსაკუთრებით ღრუბლიანისას',bait:'ცოცხალი თევზუკა, ვობლერი, ოსცილატორი'},
{n:'ქორჭილა',sci:'Perca fluviatilis',col:'#8CA83F',w:['ტბა','მდინარე'],d:'ზოლიანი მტაცებელი, ხშირად ჯგუფად ნადირობს.',season:'აპრილი–ოქტომბერი',feed:'დღის საათები',bait:'ჭია, პატარა ოსცილატორი, ცოცხალი თევზუკა'},
{n:'ლოქო',sci:'Silurus glanis',col:'#6C7A89',w:['მდინარე','ტბა'],d:'ძალიან დიდი მტაცებელი, ამჯობინებს ღრმა და თბილ წყალს.',season:'მაისი–სექტემბერი',feed:'ღამე და შებინდება',bait:'ჭიების ბუჩქი, ცოცხალი თევზი'}];
let hereErr='',nOn=false,sent=false,ftype='ყველა';
const EMPTY='<div class="empty">🌊<p>მონაცემი ჯერ არ არის. დაასკანერე ტერიტორია.</p></div>';
const best=()=>spots.find(x=>x.w)||here;
const foc=()=>current?.w?current:best();
const gauge=(s,t)=>`<div class="gauge" style="--v:${s??0};--c:${color(s)}"><b>${s??'—'}</b><small>/ 100</small><small class="lv" style="background:${color(s)}33;color:${color(s)}">${t}</small></div>`;
const SK='<div class="pc skel"></div>'.repeat(3);
const loading=()=>$('#scan').classList.contains('busy')||(here&&!here.w&&!hereErr);
function hours(w){const i=nowIndex(w);return [...Array(24)].map((_,k)=>({i:i+k,r:score(w,i+k),t:w.hourly.time[i+k]})).filter(x=>x.r);}
function win(w){const l=hours(w);if(!l.length)return null;const m=Math.max(...l.map(x=>x.r.s)),a=l.findIndex(x=>x.r.s===m);let b=a;while(l[b+1]&&l[b+1].r.s>=m-5)b++;return{a,m,day:l[a].t.slice(0,10)===w.current.time.slice(0,10)?'დღეს':'ხვალ',txt:l[a].t.slice(11,16)+'–'+String((+l[b].t.slice(11,13)+1)%24).padStart(2,'0')+':00'};}
const scoreFor=(w,i,k)=>{const o=fish;fish=k;const r=score(w,i);fish=o;return r;};
const rgb=s=>s>=60?'#00D878':s>=40?'#FFC34D':'#078BFF';

function pcard(p){
  const i=spots.indexOf(p),s=nowScore(p),c=p.w?.current,W=p.w&&win(p.w),rk=s==null?0:i+1;
  const bars=[1,2,3,4,5].map(n=>`<i style="height:${n*3+3}px;background:${s!=null&&s>=n*20-10?color(s):'#1B4054'}"></i>`).join('');
  return `<div class="pc"><div class="ph"><div class="rank r${rk&&rk<4?rk:0}">${rk||'·'}</div><div><strong>${esc(p.name)}</strong><small>${p.type} · ${p.dist.toFixed(1)} კმ · ${s==null?'შეუფასებელი':level(s)}</small></div><div class="sc2"><b class="sc" style="color:${color(s)}">${s??'?'}</b><div class="b5">${bars}</div></div></div>${c?`<div class="mini"><span>🌡 ${c.temperature_2m}°C</span><span>💨 ${c.wind_speed_10m} მ/წმ</span><span>⏲ ${Math.round(c.pressure_msl)} hPa</span><span>🕒 ${W?W.txt:'—'}</span></div>`:''}<div class="row"><button data-spot="${i}">დეტალები</button><a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}">ნავიგაცია</a></div></div>`;
}
show=function(){
  const E=loading()?SK:EMPTY;
  const types=['ყველა',...new Set(spots.map(p=>p.type))];if(!types.includes(filter))filter='ყველა';
  const ch=spots.length?types.map(t=>`<button class="chip${t===filter?' sel':''}" data-f="${t}">${t}</button>`).join(''):'';
  $('#filters').innerHTML=ch;$('#mfilters').innerHTML=ch;
  $('#list').innerHTML=visible().slice(0,40).map(([p])=>pcard(p)).join('')||E;
  $('#near').innerHTML=spots.slice(0,3).map(pcard).join('')||E;
  const nr=[...spots].sort((a,b)=>a.dist-b.dist).filter(p=>['ტბა','მდინარე','წყალსაცავი'].includes(p.type)).slice(0,3);
  $('#nearest').innerHTML=nr.map(pcard).join('')||E;
  draw();dash();render();
};
$('#mfilters').onclick=e=>{if(e.target.dataset.f){filter=e.target.dataset.f;show();}};

function dash(){
  const p=best(),w=p?.w,s=w&&score(w,nowIndex(w)),c=w?.current,W=w&&win(w);
  $('#hgauge').innerHTML=s?`<div class="hg">${gauge(s.s,level(s.s))}<div class="meta"><div>📍 ${esc(p.name)}</div><div>🍽 საუკეთესო საათები: <b>${W?W.txt:'—'}</b></div><div>⏱ ${W&&W.a===0?'ახლა პიკური პერიოდია':'ახლა პიკური პერიოდი არ არის'}</div><small>${FISH[fish][0]} · განახლდა ${p.at||'—'}</small></div></div>`:
    hereErr?`<div class="empty">⚠️<p>ამინდი ვერ ჩაიტვირთა: ${esc(hereErr)}</p><button id="hretry">↻ ხელახლა ცდა</button></div>`:here?'<div class="pc skel" style="margin:0"></div>':'<div class="empty">📡<p>ჩართე GPS ან აირჩიე ადგილი, რომ აქტივობა დავითვალო.</p></div>';
  const v=(x,u)=>x==null?'—':x+u,sea=best()?.sea;
  $('#htiles').innerHTML=c?[[ico(c.weather_code),'ამინდი',v(c.temperature_2m,'°C')],['⏲','წნევა',v(Math.round(c.pressure_msl),' hPa')],['💨','ქარი',v(c.wind_speed_10m,' მ/წმ')],['💧',sea!=null?'წყლის ტემპ. (ზღვა)':'წყლის ტემპ.: მიუწვდომელია',sea!=null?sea+'°C':'—']].map(t=>`<div class="tile">${t[0]}<b>${t[2]}</b><small>${t[1]}</small></div>`).join(''):'';
  $('#hnext').innerHTML=W?`<div class="two"><div class="mini2">🍽<small>კვების პერიოდი ახლა</small><b>${W.a===0?W.txt:'პიკი არ არის'}</b></div><div class="mini2">⏱<small>საუკეთესო საათები</small><b>${W.day} ${W.txt}</b></div></div>`:'';
  $('#htip').innerHTML=s?`<b>💡 რჩევა</b><p>${esc(p.name)}: ${s.s}/100 (${level(s.s)}). ${s.f.sort((a,b)=>b[1]-a[1])[0][0]}. ეს წესებზე დაფუძნებული რჩევაა და არა AI პროგნოზი.</p>`:'<b>💡 რჩევა</b><p>რჩევა გამოჩნდება, როცა ამინდის მონაცემი მივიღებ.</p>';
  if(nOn&&!sent&&s&&s.s>=60){sent=true;notify(`${p.name}: ${s.s}/100 (${level(s.s)})`);}
}
function band(w){const l=hours(w);return `<div class="band">${l.map(x=>`<i title="${x.t.slice(11,16)}: ${x.r.s}" style="background:${rgb(x.r.s)}"></i>`).join('')}</div><div class="lab"><span>${l[0].t.slice(11,16)}</span><span>+12 სთ</span><span>+24 სთ</span></div><div class="legend"><span><i style="background:#00D878"></i>მაღალი</span><span><i style="background:#FFC34D"></i>საშუალო</span><span><i style="background:#078BFF"></i>დაბალი</span></div>`;}
function periods(w){
  const l=hours(w);
  return '<div class="per">'+[['🌅','დილა',6,12],['☀️','შუადღე',12,17],['🌇','საღამო',17,21],['🌙','ღამე',21,6]].map(([e,n,a,b])=>{
    const m=l.filter(x=>{const h=+x.t.slice(11,13);return a<b?h>=a&&h<b:h>=a||h<b;});
    if(!m.length)return '';const avg=Math.round(m.reduce((t,x)=>t+x.r.s,0)/m.length);
    return `<div>${e}<br><b>${n}</b><br><span style="color:${rgb(avg)}">${avg>=60?'მაღალი':avg>=40?'საშუალო':'დაბალი'} · ${avg}</span></div>`;}).join('')+'</div>';
}
const _r=render;
render=function(){
  _r();
  const f=foc(),w=f?.w,s=w&&score(w,nowIndex(w));
  const none=hereErr?`<div class="empty">⚠️<p>${esc(hereErr)}</p></div>`:EMPTY;
  $('#feedbox').innerHTML=picker()+(w?`<div class="panel"><b>${esc(f.name)}</b>${band(w)}</div>${periods(w)}${note}`:none);
  $('#actbox').innerHTML=picker()+(s?`<div class="panel"><div class="hg">${gauge(s.s,level(s.s))}<div class="meta"><b>${esc(f.name)}</b><div>${FISH[fish][0]}</div><div>🍽 ${win(w)?.txt||'—'}</div></div></div>${chart(w)}</div>${periods(w)}${note}`:none);
  const x=here?.w?here:f,xw=x?.w,c=xw?.current;
  if(!c){$('#wxbox').innerHTML=none;return;}
  const i=nowIndex(xw),d=xw.daily,h=xw.hourly,v=(a,u)=>a==null?'—':a+u,dir=c.wind_direction_10m==null?'—':['ჩ','ჩა','ა','სა','ს','სდ','დ','ჩდ'][Math.round(c.wind_direction_10m/45)%8];
  $('#wxbox').innerHTML=`<div class="panel"><small>${esc(x.name)}</small><div style="font-size:54px;font-weight:800">${ico(c.weather_code)} ${v(c.temperature_2m,'°')}</div><small>შეგრძნებით ${v(c.apparent_temperature,'°')}</small></div>
  <div class="tiles">${[['⏲ წნევა',v(Math.round(c.pressure_msl),' hPa')],['💨 ქარი',v(c.wind_speed_10m,' მ/წმ')+' '+dir],['🌬 ნაკადები',v(c.wind_gusts_10m,' მ/წმ')],['💧 ტენიანობა',v(c.relative_humidity_2m,'%')],['☔ ნალექი',v(c.precipitation,' მმ')],['☁️ ღრუბლიანობა',v(c.cloud_cover,'%')],['🌅 ამოსვლა',d.sunrise[1].slice(11)],['🌇 ჩასვლა',d.sunset[1].slice(11)]].map(t=>`<div class="tile"><b>${t[1]}</b><small>${t[0]}</small></div>`).join('')}</div>
  <h2>24 საათი</h2><div class="strip">${[...Array(24)].map((_,k)=>`<div>${h.time[i+k]?.slice(11,16)}<br>${v(h.temperature_2m[i+k],'°')}<br><small>💧${v(h.precipitation_probability[i+k],'%')}</small></div>`).join('')}</div>
  <h2>7 დღე</h2><div class="panel">${[1,2,3,4,5,6,7].filter(k=>d.time[k]).map(k=>`<div class="day"><span>${new Date(d.time[k]+'T12:00').toLocaleDateString('ka-GE',{weekday:'short'})}</span><span>${ico(d.weather_code[k])}</span><small>☔ ${v(d.precipitation_sum[k],' მმ')}</small><b>${Math.round(d.temperature_2m_max[k])}° / ${Math.round(d.temperature_2m_min[k])}°</b></div>`).join('')}</div><p><small>Open-Meteo${x.at?', მიღებულია '+x.at:''}</small></p>`;
};
async function loadHere(a,o){
  hereErr='';here={name:'თქვენი მდებარეობა',type:'GPS წერტილი',lat:a,lon:o,dist:0};dash();
  try{[here.w]=await weather([here]);here.at=new Date().toLocaleTimeString('ka-GE');}catch(e){hereErr=e.message;}
  dash();render();
}
const _sp=setPos;
setPos=function(a,o){_sp(a,o);const t=`📍 ${a.toFixed(4)}, ${o.toFixed(4)}`;$('#hwhere').textContent=t;$('#where').textContent=t;loadHere(a,o);};

// fish catalogue
function fsvg(c){return `<svg viewBox="0 0 120 60" width="92"><path d="M6 30C30 2 74 2 98 30 74 58 30 58 6 30Z" fill="${c}"/><path d="M94 30 118 8v44Z" fill="${c}" opacity=".8"/><circle cx="28" cy="26" r="4" fill="#061321"/></svg>`;}
function fdb(){
  const q=$('#fsearch').value.trim().toLowerCase();
  $('#fchips').innerHTML=['ყველა','მდინარე','ტბა'].map(t=>`<button class="chip${t===ftype?' sel':''}" data-ft="${t}">${t}</button>`).join('');
  const l=DB.map((f,k)=>[f,k]).filter(([f])=>(ftype==='ყველა'||f.w.includes(ftype))&&(f.n+f.sci).toLowerCase().includes(q));
  $('#flist').innerHTML=l.map(([f,k])=>`<button class="panel fc" data-fk="${k}">${fsvg(f.col)}<span><b>${f.n}</b><small><i>${f.sci}</i></small><small>${f.d}</small><small>📅 ${f.season}</small><small>🍽 ${f.feed}</small><small>🎣 ${f.bait}</small></span></button>`).join('')||'<div class="empty">🔎<p>ვერაფერი მოიძებნა.</p></div>';
}
$('#fsearch').oninput=fdb;
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-ft]');if(t){ftype=t.dataset.ft;fdb();}
  if(e.target.id==='hretry'&&here)loadHere(here.lat,here.lon);
  const k=e.target.closest('[data-fk]');if(k){fish=+k.dataset.fk;rank();show();go('act');}
});

// assistant (rule-based)
function reply(q){
  q=q.toLowerCase();const p=best(),w=p?.w;
  if(!w)return 'ჯერ მონაცემი არ მაქვს. დაასკანერე ტერიტორია სკანერის გვერდზე.';
  const N=nowIndex(w),s=score(w,N),W=win(w);
  if(/სატყუარ/.test(q))return `${DB[fish].n}: ${DB[fish].bait}.`;
  if(/წნევ/.test(q))return `წნევა ახლა ${Math.round(w.current.pressure_msl)} hPa. სწრაფი ცვლილება თევზს ხშირად ნაკლებად აქტიურს ხდის, სტაბილური წნევა უკეთესია. ეს ზოგადი წესია და არა გარანტია.`;
  if(/ქარ/.test(q)){const v=w.current.wind_speed_10m;return `ქარი ${v} მ/წმ — ${v>8?'ძლიერია':v>5?'საგრძნობია':'სათევზაოდ მისაღებია'}.`;}
  if(/(თევზ.*აქტიურ|აქტიურ.*თევზ)/.test(q))return 'ახლა მოდელით ყველაზე მაღლა: '+FISH.map((f,k)=>[f[0],scoreFor(w,N,k)?.s??0]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>`${x[0]} (${x[1]})`).join(', ')+'.';
  if(/საათ|როდის|დრო/.test(q))return W?`${p.name}: საუკეთესო პერიოდია ${W.txt} (${W.m}/100).`:'პროგნოზი არასრულია.';
  if(/სად|ტბა|მდინარე|წერტილ|წავიდე/.test(q)&&s)return `${p.name} (${p.type}${p.dist?', '+p.dist.toFixed(1)+' კმ':''}): ${s.s}/100, ${level(s.s)}. საუკეთესო დრო: ${W?.txt||'—'}.`;
  return 'მკითხე: სად წავიდე, რომელ საათზე, რომელი თევზია აქტიური, რა სატყუარა, წნევის ან ქარის შესახებ.';
}
function bub(r,t){$('#msgs').insertAdjacentHTML('beforeend',`<div class="b ${r}">${esc(t)}</div>`);$('#msgs').scrollTop=1e9;}
function ask1(t){t=t.trim();if(!t)return;bub('me',t);bub('bot',reply(t));$('#q').value='';}
$('#qs').innerHTML=['სად წავიდე?','რომელ საათზე?','რომელი თევზია აქტიური?','რა სატყუარა?'].map(t=>`<button class="chip" data-q="${t}">${t}</button>`).join('');
$('#qs').onclick=e=>{if(e.target.dataset.q)ask1(e.target.dataset.q);};
$('#send').onclick=()=>ask1($('#q').value);$('#q').onkeydown=e=>{if(e.key==='Enter')ask1($('#q').value);};
bub('bot','გამარჯობა! მკითხე სათევზაო ადგილზე, დროზე, თევზსა და სატყუარაზე. ვპასუხობ აპის მონაცემებით.');

const LN=()=>window.Capacitor?.isNativePlatform?.()&&window.Capacitor.Plugins?.LocalNotifications;
async function notify(body){
  const n=LN();
  try{if(n)await n.schedule({notifications:[{id:1,title:'FishCast AI',body,schedule:{at:new Date(Date.now()+1000)}}]});else if('Notification' in window)new Notification('FishCast AI',{body});}catch(e){}
}
$('#notif').onclick=async()=>{
  if(nOn){nOn=false;}
  else{
    const n=LN();
    try{nOn=n?(await n.requestPermissions()).display==='granted':'Notification' in window&&(await Notification.requestPermission())==='granted';}catch(e){nOn=false;}
    if(!nOn)$('#nmsg').textContent='ნებართვა არ არის ან მხარდაჭერა არ არის';
  }
  if(nOn||!$('#nmsg').textContent.startsWith('ნებართვა'))$('#nmsg').textContent=nOn?'ჩართულია · მუშაობს ღია აპში':'გამორთულია · მუშაობს ღია აპში';
};
addEventListener('online',()=>{if(here&&!here.w)loadHere(here.lat,here.lon);});
$('#hgo').onclick=()=>{go('scan');$('#go').click();};

$('#nav').innerHTML=[['home','🏠','მთავარი'],['scan','📡','სკანერი'],['feed','🕒','კვება'],['mapv','🗺️','რუკა'],['fdb','🐟','თევზები'],['menu','☰','მენიუ']].map(([id,i,t])=>`<button data-go="${id}"><b>${i}</b>${t}</button>`).join('');
const SUB={act:'menu',wx:'menu',chat:'menu',detail:'scan'},_go=go;
go=function(id){
  _go(id);
  $$('nav button').forEach(b=>b.classList.toggle('sel',b.dataset.go===(SUB[id]||id)));
  const slot={scan:'#slot1',mapv:'#slot2'}[id];
  if(slot&&map){$(slot).append($('#map'));map.invalidateSize();draw();}
  scrollTo(0,0);
};
try{L.control.scale({imperial:false}).addTo(map);}catch(e){}
fdb();show();go('home');

const _say=say;
say=function(t,bad){
  _say(t,bad);t=String(t);
  if(!$('#scan').classList.contains('busy'))return;
  const m=t.match(/(\d+)\/(\d+)/),w2=/ამინდს/.test(t);
  if(m){const p=+m[1]/+m[2],pct=Math.round(w2?60+40*p:60*p);$('#sprog').style.setProperty('--p',pct);$('#sppct').textContent=pct+'%';$('#sptxt').textContent=w2?'ვიღებ ამინდს თითოეული ადგილისთვის':'ვეძებ ტბებს, მდინარეებსა და წყალსაცავებს';$('#spcnt').textContent=`ნაპოვნია ${spots.length} · დამუშავებულია ${m[1]}/${m[2]}`;}
  else $('#sptxt').textContent=t;
};
