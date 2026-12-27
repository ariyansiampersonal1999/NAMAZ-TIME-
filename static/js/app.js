const citySelect=document.getElementById("city");
const prayerGrid=document.getElementById("prayerGrid");
const prayerNames=["Fajr","Sunrise","Dhuhr","Asr","Maghrib","Isha"];
const prayerIcons={Fajr:"☾",Sunrise:"☀",Dhuhr:"◉",Asr:"◷",Maghrib:"☼",Isha:"✦"};
let timings=null, countdownTimer=null, monthOffset=0, deferredInstall=null;
const cleanTime=v=>(v||"--:--").split(" ")[0];
const toast=msg=>{const el=document.getElementById("toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),3200)};
function formatDate(d){return d.toLocaleDateString("en-GB",{day:"2-digit",month:"long",year:"numeric"});}
function toDate(time,base=new Date()){const [h,m]=cleanTime(time).split(":").map(Number);const d=new Date(base);d.setHours(h||0,m||0,0,0);return d;}
function drawPrayers(t){
  prayerGrid.innerHTML=prayerNames.map(n=>`<article class="prayer-card" id="card-${n}"><div class="prayer-icon">${prayerIcons[n]}</div><div class="prayer-name">${n}</div><div class="prayer-time">${cleanTime(t[n])}</div></article>`).join("");
}
function updateCountdown(){
  if(!timings)return;
  const now=new Date();let next=null;
  for(const name of ["Fajr","Dhuhr","Asr","Maghrib","Isha"]){const dt=toDate(timings[name]);if(dt>now){next={name,dt};break;}}
  if(!next){const dt=toDate(timings.Fajr);dt.setDate(dt.getDate()+1);next={name:"Fajr",dt};}
  document.getElementById("nextPrayer").textContent=next.name;
  document.getElementById("nextPrayerTime").textContent=cleanTime(timings[next.name]);
  document.querySelectorAll(".prayer-card").forEach(x=>x.classList.remove("active"));
  document.getElementById(`card-${next.name}`)?.classList.add("active");
  const diff=Math.max(0,next.dt-now),hh=Math.floor(diff/3600000),mm=Math.floor(diff%3600000/60000),ss=Math.floor(diff%60000/1000);
  document.getElementById("countdown").textContent=[hh,mm,ss].map(v=>String(v).padStart(2,"0")).join(":");
}
async function loadTimings(){
  const city=citySelect.value;
  prayerGrid.innerHTML='<div class="loading">Loading prayer times…</div>';
  try{
    const r=await fetch(`/api/timings?city=${encodeURIComponent(city)}&country=Bangladesh`);
    const j=await r.json();if(!r.ok||!j.ok)throw new Error(j.error||"Could not load prayer times");
    timings=j.data.timings;drawPrayers(timings);
    const g=j.data.date.gregorian,h=j.data.date.hijri;
    document.getElementById("gregorianDate").textContent=`${g.weekday.en}, ${g.day} ${g.month.en} ${g.year}`;
    document.getElementById("hijriDate").textContent=`${h.day} ${h.month.en} ${h.year}`;
    updateCountdown();if(countdownTimer)clearInterval(countdownTimer);countdownTimer=setInterval(updateCountdown,1000);
    loadCalendar();
  }catch(e){prayerGrid.innerHTML=`<div class="loading">Unable to load timings. ${e.message}</div>`;toast(e.message);}
}
function shownMonth(){const d=new Date();return new Date(d.getFullYear(),d.getMonth()+monthOffset,1);}
async function loadCalendar(){
  const d=shownMonth(),month=d.getMonth()+1,year=d.getFullYear();
  document.getElementById("monthLabel").textContent=d.toLocaleDateString("en",{month:"long",year:"numeric"});
  const body=document.getElementById("calendarBody");body.innerHTML='<tr><td colspan="6">Loading…</td></tr>';
  try{
    const r=await fetch(`/api/calendar?city=${encodeURIComponent(citySelect.value)}&country=Bangladesh&month=${month}&year=${year}`);
    const j=await r.json();if(!r.ok||!j.ok)throw new Error(j.error||"Calendar unavailable");
    body.innerHTML=j.data.map(day=>{const t=day.timings;return `<tr><td>${day.date.gregorian.day}</td><td>${cleanTime(t.Fajr)}</td><td>${cleanTime(t.Dhuhr)}</td><td>${cleanTime(t.Asr)}</td><td>${cleanTime(t.Maghrib)}</td><td>${cleanTime(t.Isha)}</td></tr>`;}).join("");
  }catch(e){body.innerHTML=`<tr><td colspan="6">${e.message}</td></tr>`;}
}
document.getElementById("refreshBtn").addEventListener("click",loadTimings);
citySelect.addEventListener("change",loadTimings);
document.getElementById("prevMonth").addEventListener("click",()=>{monthOffset--;loadCalendar();});
document.getElementById("nextMonth").addEventListener("click",()=>{monthOffset++;loadCalendar();});
document.getElementById("year").textContent=new Date().getFullYear();
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("/static/sw.js").catch(()=>{}));
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;document.getElementById("installBtn").hidden=false;});
document.getElementById("installBtn").addEventListener("click",async()=>{if(!deferredInstall){toast("Use Chrome menu → Add to Home screen.");return;}deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;document.getElementById("installBtn").hidden=true;});
loadTimings();
