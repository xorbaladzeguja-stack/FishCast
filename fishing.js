// name, comfortable AIR temperature range (proxy), active months, preferred time
const FISH=[['კობრი (საზანი)',15,28,[4,5,6,7,8,9,10],'twi'],['კარჩხანა',13,28,[4,5,6,7,8,9,10],'twi'],['კალმახი',6,17,[3,4,5,6,9,10],'twi'],['ქარიყლაპია',5,20,[3,4,5,9,10,11],'day'],['ქორჭილა',8,23,[4,5,6,7,8,9,10],'day'],['ლოქო',18,30,[5,6,7,8,9],'night']];
let fish=0,current=null,here=null;
const H=t=>+t.slice(11,13)+ +t.slice(14,16)/60;
const level=s=>s>=80?'ძალიან კარგი':s>=60?'კარგი':s>=40?'საშუალო':s>=20?'სუსტი':'დაბალი';
const color=s=>s==null?'#078BFF':s>=60?'#00D878':s>=40?'#FFC34D':'#FF5B64';
const nowIndex=w=>w.hourly.time.indexOf(w.current.time.slice(0,13)+':00');

function score(w,i){
  const h=w.hourly,[,lo,hi,months,when]=FISH[fish],day=Math.floor(i/24),f=[];
  const t=h.temperature_2m[i],p=h.pressure_msl[i],p0=h.pressure_msl[i-3],wind=h.wind_speed_10m[i],rain=h.precipitation[i],cloud=h.cloud_cover[i];
  if([i<0?null:t,p,p0,wind,rain,cloud].some(v=>v==null))return null;
  const d=p-p0;
  f.push(Math.abs(d)>4?['წნევა მკვეთრად იცვლება',-15]:d<-1?['წნევა ნელა ეცემა',12]:d>1?['წნევა იმატებს',0]:['წნევა სტაბილურია',8]);
  const off=t<lo?lo-t:t>hi?t-hi:0;
  f.push(off?['ჰაერის ტემპერატურა სახეობისთვის არახელსაყრელია',-Math.min(25,Math.round(off*2))]:['ჰაერის ტემპერატურა ხელსაყრელია',12]);
  f.push(wind>8?['ძლიერი ქარი',-20]:wind>5?['საგრძნობი ქარი',-5]:wind>=1?['მსუბუქი ქარი',8]:['უქარო',0]);
  if(rain>2)f.push(['ძლიერი ნალექი',-15]);else if(rain>0)f.push(['მსუბუქი ნალექი',3]);
  if(cloud>=30&&cloud<=85)f.push(['ზომიერი ღრუბლიანობა',5]);
  const hr=i%24,rise=H(w.daily.sunrise[day]),set=H(w.daily.sunset[day]),twi=Math.abs(hr-rise)<=1.5||Math.abs(hr-set)<=1.5,night=hr<rise||hr>set;
  if(when==='night')f.push(night?['ღამე: სახეობის აქტიური დრო',18]:['დღისით ნაკლებად აქტიურია',-10]);
  else if(twi)f.push(['განთიადი ან შებინდება',18]);
  else if(night)f.push(['ღამე',-12]);
  else if(when==='day')f.push(['დღის სინათლე',6]);
  f.push(months.includes(+h.time[i].slice(5,7))?['აქტიური სეზონი',5]:['არააქტიური სეზონი',-15]);
  return {s:Math.max(0,Math.min(100,45+f.reduce((a,x)=>a+x[1],0))),f};
}
const nowScore=p=>p.w?score(p.w,nowIndex(p.w))?.s??null:null;

async function getJSON(url,signal){
  const c=new AbortController(),stop=()=>c.abort(),t=setTimeout(stop,20000);
  signal?.addEventListener('abort',stop);
  try{const r=await fetch(url,{signal:c.signal});if(!r.ok)throw Error(r.status===429?'ამინდის სერვერის ლიმიტი ამოიწურა':'ამინდის სერვერის შეცდომა '+r.status);return await r.json();}
  catch(e){throw e.name==='AbortError'?Error('დრო ამოიწურა'):e instanceof TypeError?Error('ინტერნეტი არ არის ან სერვერი მიუწვდომელია'):e;}
  finally{clearTimeout(t);signal?.removeEventListener('abort',stop);}
}
async function weather(points,signal){
  const j=await getJSON('https://api.open-meteo.com/v1/forecast?latitude='+points.map(p=>p.lat.toFixed(3))+'&longitude='+points.map(p=>p.lon.toFixed(3))+
  '&current=weather_code,temperature_2m,apparent_temperature,relative_humidity_2m,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m,cloud_cover,precipitation'+
  '&hourly=temperature_2m,pressure_msl,wind_speed_10m,precipitation,precipitation_probability,cloud_cover&daily=sunrise,sunset,temperature_2m_max,temperature_2m_min,precipitation_sum,weather_code&past_days=1&forecast_days=7&wind_speed_unit=ms&timezone=auto',signal);
  return [].concat(j);
}
const rank=()=>spots.sort((a,b)=>(nowScore(b)??-1)-(nowScore(a)??-1)||a.dist-b.dist);
async function rate(signal){
  const cells=new Map();
  for(const p of [...spots].sort((a,b)=>a.dist-b.dist)){const k=p.lat.toFixed(1)+p.lon.toFixed(1);(cells.get(k)||cells.set(k,[]).get(k)).push(p);}
  const groups=[...cells.values()],single=groups.length&&spots.length<=200?spots.map(p=>[p]):groups.slice(0,200);
  for(let i=0;i<single.length;i+=50){
    say(`ვიღებ ამინდს ${Math.min(i+50,single.length)}/${single.length}`);
    const part=single.slice(i,i+50),data=await weather(part.map(g=>g[0]),signal),at=new Date().toLocaleTimeString('ka-GE');
    part.forEach((g,n)=>g.forEach(p=>{p.w=data[n];p.at=at;}));
    rank();show();
  }
}

const card=(p,i)=>{const s=nowScore(p);return `<button class="card" data-spot="${i}"><b class="sc" style="color:${color(s)}">${s??'?'}</b><strong>${esc(p.name)}</strong><br><small>${p.type} · ${p.dist.toFixed(1)} კმ · ${s==null?'შეუფასებელი':level(s)}</small></button>`;};
function chart(w){
  const i=nowIndex(w),list=[...Array(24)].map((_,k)=>({i:i+k,r:score(w,i+k)})).filter(x=>x.r);
  if(!list.length)return '<p>პროგნოზის მონაცემი მიუწვდომელია.</p>';
  const max=Math.max(...list.map(x=>x.r.s)),a=list.findIndex(x=>x.r.s===max);let b=a;
  while(list[b+1]&&list[b+1].r.s>=max-5)b++;
  const hm=x=>w.hourly.time[x.i].slice(11,16);
  return `<div class="bars">${list.map(x=>`<i title="${hm(x)} — ${x.r.s}" style="height:${Math.max(4,x.r.s)}%;background:${x.r.s>=60?'#00D878':x.r.s>=40?'#FFC34D':'#078BFF'}"></i>`).join('')}</div><small>${hm(list[0])}-დან მომდევნო 24 საათი</small><p>საუკეთესო პერიოდი: <b>${hm(list[a])}–${String((+hm(list[b]).slice(0,2)+1)%24).padStart(2,'0')}:00</b> (${max}/100)</p>`;
}
const picker=()=>`<div class="row">${FISH.map((f,n)=>`<button class="chip${n===fish?' sel':''}" data-fish="${n}">${f[0]}</button>`).join('')}</div>`;
const note='<p><small>ქულა საორიენტაციო მოდელია: წონები მეცნიერულად დამოწმებული არ არის და დაჭერის ალბათობას არ ნიშნავს. წყლის ტემპერატურა ქულაში არ შედის.</small></p>';
function render(){
  const p=current;
  if(p){
    const w=p.w,c=w?.current,r=w&&score(w,nowIndex(w)),v=(x,u)=>x==null?'მიუწვდომელია':x+' '+u;
    const rows=c?[['ტემპერატურა',v(c.temperature_2m,'°C')],['შეგრძნებით',v(c.apparent_temperature,'°C')],['წნევა',v(c.pressure_msl,'hPa')],['წნევის ცვლილება (3 სთ)',v(+(w.hourly.pressure_msl[nowIndex(w)]-w.hourly.pressure_msl[nowIndex(w)-3]).toFixed(1),'hPa')],['ქარი',v(c.wind_speed_10m,'მ/წმ')],['ქარის მიმართულება',v(c.wind_direction_10m,'°')],['ქარის ნაკადები',v(c.wind_gusts_10m,'მ/წმ')],['ტენიანობა',v(c.relative_humidity_2m,'%')],['ღრუბლიანობა',v(c.cloud_cover,'%')],['ნალექი',v(c.precipitation,'მმ')],['ნალექის ალბათობა',v(w.hourly.precipitation_probability[nowIndex(w)],'%')],['მზის ამოსვლა',w.daily.sunrise[1].slice(11)],['მზის ჩასვლა',w.daily.sunset[1].slice(11)],['წყლის ტემპერატურა',p.sea!=null?p.sea+' °C (ზღვა, მოდელი)':'მიუწვდომელია']]:[];
    $('#info').innerHTML=`<h2>${esc(p.name)}</h2><small>${p.type}${p.dist==null?'':' · '+p.dist.toFixed(1)+' კმ'}</small>${picker()}
    ${r?`<div class="gauge" style="--v:${r.s};--c:${color(r.s)}"><b>${r.s}</b><small>${level(r.s)}</small></div>`+r.f.map(x=>`<div>${x[1]>0?'▲':x[1]<0?'▼':'•'} ${x[0]} (${x[1]>0?'+':''}${x[1]})</div>`).join(''):'<p>შეფასება არასრულია.</p>'}
    <div class="row"><a class="btn primary" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}">ნავიგაცია</a><button id="onmap">რუკაზე ნახვა</button></div>
    ${w?'<h2>კვების სავარაუდო საათები</h2>'+chart(w):''}${rows.map(x=>`<div class="kv"><span>${x[0]}</span><span>${x[1]}</span></div>`).join('')}
    <p><small>Open-Meteo, მოდელური ამინდი${p.at?', მიღებულია '+p.at:''}. მდებარეობა: OpenStreetMap, ობიექტის ცენტრი.</small></p>${note}`;
  }
  const src=current||spots.find(x=>x.w)||here;
  $('#feedbox').innerHTML=picker()+(src?.w?`<p>${esc(src.name)}</p>${chart(src.w)}${note}`:'<p>ჯერ დაასკანერე ტერიტორია.</p>');
}
async function detail(p){
  current=p;go('detail');render();
  try{
    if(!p.w){$('#info').insertAdjacentHTML('afterbegin','<p>ვიღებ ამინდს…</p>');[p.w]=await weather([p]);p.at=new Date().toLocaleTimeString('ka-GE');}
    if(p.type==='ზღვის სანაპირო'&&p.sea===undefined){
      try{p.sea=(await getJSON(`https://marine-api.open-meteo.com/v1/marine?latitude=${p.lat}&longitude=${p.lon}&current=sea_surface_temperature`)).current.sea_surface_temperature;}catch(e){p.sea=null;}
    }
    if(current===p)render();
  }catch(e){if(current===p){$('#info').insertAdjacentHTML('afterbegin',`<p>ამინდი ვერ ჩაიტვირთა (${esc(e.message)}).</p><button id="again">ხელახლა ცდა</button>`);}}
}
document.addEventListener('click',e=>{
  const f=e.target.closest('[data-fish]');
  if(f){fish=+f.dataset.fish;rank();show();render();}
  if(e.target.id==='again')detail(current);
  if(e.target.id==='onmap'&&map){go('mapv');map.setView([current.lat,current.lon],14);}
});
render();
