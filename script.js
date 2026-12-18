
const $=id=>document.getElementById(id),pad=n=>String(n).padStart(2,"0");

function tick(){
  const d=new Date();
  $("hour").textContent=pad(d.getHours());
  $("minutes").textContent=pad(d.getMinutes());
  $("weekday").textContent=d.toLocaleDateString(undefined,{weekday:"long"});
  $("date").textContent=`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  $("month").textContent=d.toLocaleDateString(undefined,{month:"long"});
  $("hh").style.transform=`translateX(-50%) rotate(${(d.getHours()%12)*30+d.getMinutes()/2}deg)`;
  $("mm").style.transform=`translateX(-50%) rotate(${d.getMinutes()*6}deg)`;
}
tick();
setInterval(tick,1000);

const today=new Date();
today.setHours(12,0,0,0);
const start=new Date(today);
start.setDate(today.getDate()-today.getDay());

["SUN","MON","TUE","WED","THU","FRI","SAT"].forEach(x=>{
  const s=document.createElement("span");
  s.textContent=x;
  $("days").append(s);
});

for(let i=0;i<7;i++){
  const d=new Date(start);
  d.setDate(start.getDate()+i);
  const b=document.createElement("button");
  b.textContent=d.getDate();
  if(d.toDateString()===today.toDateString())b.classList.add("selected");
  b.onclick=()=>{
    document.querySelectorAll(".dates button").forEach(x=>x.classList.remove("selected"));
    b.classList.add("selected");
    toast(d.toDateString());
  };
  $("dates").append(b);
}

function toast(t){
  const e=$("toast");
  e.textContent=t;
  e.classList.add("show");
  clearTimeout(window.tt);
  window.tt=setTimeout(()=>e.classList.remove("show"),2000);
}

function modal(title,html){
  $("title").textContent=title;
  $("body").innerHTML=html;
  $("modal").classList.add("open");
}

function closeModal(){
  $("modal").classList.remove("open");
}

$("close").onclick=closeModal;
$("modal").onclick=e=>{
  if(e.target.id==="modal")closeModal();
};

$("focus").onclick=()=>modal("Focus timer",'<p>Start a 25-minute focus session.</p><button class="action" id="start">Start 25 min</button><p id="status">Ready.</p>');

$("body").addEventListener("click",e=>{
  if(e.target.id==="start"){
    const end=Date.now()+1500000;
    clearInterval(window.ft);
    const update=()=>{
      const n=Math.max(0,Math.ceil((end-Date.now())/1000));
      $("status").textContent=`${pad(Math.floor(n/60))}:${pad(n%60)} remaining`;
      if(!n){
        clearInterval(window.ft);
        $("status").textContent="Session complete!";
      }
    };
    update();
    window.ft=setInterval(update,1000);
  }

  if(e.target.id==="calcGo"){
    const a=Number($("a").value);
    const b=Number($("b").value);
    const o=e.target.dataset.op;
    const r=o==="+"?a+b:o==="-"?a-b:o==="×"?a*b:b===0?"Cannot divide by zero":a/b;
    $("result").textContent="Result: "+r;
  }
});

document.querySelectorAll("[data-op]").forEach(b=>{
  b.onclick=()=>modal("Calculator",`<input id="a" type="number" placeholder="First number"><input id="b" type="number" placeholder="Second number"><button class="action" id="calcGo" data-op="${b.dataset.op}">Calculate</button><p id="result">Result appears here.</p>`);
});

$("photo").onclick=()=>$("picker").click();

$("picker").onchange=e=>{
  if(e.target.files[0]){
    const u=URL.createObjectURL(e.target.files[0]);
    modal("Photo",`<img src="${u}" alt="Selected photo" style="width:100%;border-radius:12px">`);
  }
};

$("contacts").onclick=()=>{location.href="https://contacts.google.com/"};
$("messages").onclick=()=>{location.href="sms:"};
$("phone").onclick=()=>{location.href="tel:"};
$("camera").onclick=()=>$("picker").click();
$("space").onclick=()=>modal("Space collection","<p>✦ Stars • Planets • Exploration ✦</p>");
$("universe").onclick=()=>modal("The Universe","<p>Somewhere, something incredible is waiting to be known.</p>");

async function setupBattery(){
  if(!navigator.getBattery){
    $("percent").textContent="—";
    $("battery").setAttribute("aria-label","Battery information is unavailable in this browser");
    return;
  }

  try{
    const battery=await navigator.getBattery();
    const update=()=>{
      const pct=Math.round(battery.level*100);
      $("percent").textContent=pct+"%";
      $("fill").style.width=pct+"%";
      const status=battery.charging?"Charging":"Battery";
      $("battery").querySelector("small").textContent=status;
      $("battery").setAttribute("aria-label",`${pct}% ${status}`);
    };
    update();
    battery.addEventListener("levelchange",update);
    battery.addEventListener("chargingchange",update);
  }catch(_){
    $("percent").textContent="—";
  }
}
setupBattery();

const defaultApps=[
  {id:"phone",name:"Phone",icon:"☎",url:"tel:"},
  {id:"messages",name:"Messages",icon:"✉",url:"sms:"},
  {id:"camera",name:"Camera",icon:"◎",url:"#camera"},
  {id:"contacts",name:"Contacts",icon:"♟",url:"https://contacts.google.com/"},
  {id:"chrome",name:"Chrome",icon:"🌐",url:"https://www.google.com/"},
  {id:"youtube",name:"YouTube",icon:"▶",url:"https://www.youtube.com/"},
  {id:"maps",name:"Maps",icon:"📍",url:"https://maps.google.com/"},
  {id:"gmail",name:"Gmail",icon:"✉️",url:"https://mail.google.com/"},
  {id:"photos",name:"Photos",icon:"▣",url:"https://photos.google.com/"},
  {id:"settings",name:"Settings",icon:"⚙",url:"https://support.google.com/android/answer/9083864"}
];

const STORAGE_KEY="orbitSpaceLauncherAppsV1";

function loadApps(){
  try{
    const saved=JSON.parse(localStorage.getItem(STORAGE_KEY));
    if(Array.isArray(saved))return saved;
  }catch(_){}
  return defaultApps.map(a=>({...a}));
}

let apps=loadApps();

const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
}[c]));

function saveApps(){
  try{
    localStorage.setItem(STORAGE_KEY,JSON.stringify(apps));
  }catch(_){
    toast("Could not save apps in this browser");
  }
}

function renderApps(){
  const query=$("appSearch").value.trim().toLowerCase();
  const shown=apps.filter(a=>a.name.toLowerCase().includes(query));
  $("appCount").textContent=`${apps.length} apps`;

  $("appGrid").innerHTML=shown.length?shown.map(a=>`
    <div class="drawer-app">
      <a class="drawer-app-open" href="${esc(a.url)}" data-launch="${esc(a.id)}" aria-label="Open ${esc(a.name)}">${esc(a.icon||"◈")}</a>
      <span class="drawer-app-name">${esc(a.name)}</span>
      <div class="drawer-app-actions">
        <button type="button" data-edit="${esc(a.id)}">Edit</button>
        <button type="button" data-delete="${esc(a.id)}">Delete</button>
      </div>
    </div>
  `).join(""):'<div class="drawer-empty">No apps found</div>';
}

function openDrawer(){
  $("appDrawer").classList.add("open");
  $("appDrawer").setAttribute("aria-hidden","false");
  $("drawerToggle").textContent="⌄";
  $("drawerToggle").setAttribute("aria-label","Close app drawer");
  renderApps();
}

function closeDrawer(){
  $("appDrawer").classList.remove("open");
  $("appDrawer").setAttribute("aria-hidden","true");
  $("drawerToggle").textContent="⌃";
  $("drawerToggle").setAttribute("aria-label","Open app drawer");
}

function toggleDrawer(){
  $("appDrawer").classList.contains("open")?closeDrawer():openDrawer();
}

$("drawerToggle").onclick=toggleDrawer;
$("drawerToggle").onkeydown=e=>{
  if(e.key==="Enter"||e.key===" "){
    e.preventDefault();
    toggleDrawer();
  }
};

$("appSearch").addEventListener("input",renderApps);
$("addApp").onclick=()=>showAppEditor();

function showAppEditor(app=null){
  const editing=!!app;

  modal(editing?"Edit app":"Add app",`
    <form id="appForm">
      <input id="appName" maxlength="24" placeholder="App name" value="${esc(app?.name||"")}" required>
      <input id="appIcon" maxlength="5" placeholder="Icon or emoji (e.g. 📱)" value="${esc(app?.icon||"📱")}">
      <input id="appUrl" placeholder="App URL or Android intent URL" value="${esc(app?.url||"")}" required>
      <p style="font-size:11px;color:#657087">Example: https://example.com, tel:, sms:, or an Android intent:// link.</p>
      <button class="action" type="submit">${editing?"Save changes":"Add app"}</button>
    </form>
  `);

  $("appForm").onsubmit=e=>{
    e.preventDefault();
    const name=$("appName").value.trim();
    const icon=$("appIcon").value.trim()||"◈";
    const url=$("appUrl").value.trim();

    if(!name||!url)return;

    if(editing){
      apps=apps.map(a=>a.id===app.id?{...a,name,icon,url}:a);
    }else{
      apps.push({
        id:"app-"+Date.now()+"-"+Math.random().toString(36).slice(2,7),
        name,icon,url
      });
    }

    saveApps();
    closeModal();
    renderApps();
    toast(editing?"App updated":"App added");
  };
}

$("appGrid").addEventListener("click",e=>{
  const edit=e.target.closest("[data-edit]");
  const del=e.target.closest("[data-delete]");
  const launch=e.target.closest("[data-launch]");

  if(edit){
    e.preventDefault();
    const app=apps.find(a=>a.id===edit.dataset.edit);
    if(app)showAppEditor(app);
    return;
  }

  if(del){
    const app=apps.find(a=>a.id===del.dataset.delete);
    if(app&&confirm(`Delete ${app.name} from your launcher?`)){
      apps=apps.filter(a=>a.id!==app.id);
      saveApps();
      renderApps();
      toast("App deleted");
    }
    return;
  }

  if(launch){
    const app=apps.find(a=>a.id===launch.dataset.launch);
    if(!app)return;

    if(app.url==="#camera"){
      e.preventDefault();
      $("picker").click();
      return;
    }

    if(app.url.startsWith("http://")||app.url.startsWith("https://")){
      e.preventDefault();
      window.open(app.url,"_blank","noopener,noreferrer");
      return;
    }

    if(!/^(tel:|sms:|mailto:|geo:|intent:|market:)/i.test(app.url)){
      e.preventDefault();
      toast("Use a valid website or Android intent URL");
      return;
    }

    closeDrawer();
  }
});

let touchStart=null;

$("launcher").addEventListener("pointerdown",e=>{
  if(e.pointerType==="touch"){
    touchStart={y:e.clientY,x:e.clientX};
  }
});

$("launcher").addEventListener("pointerup",e=>{
  if(!touchStart)return;

  const dy=e.clientY-touchStart.y;
  const dx=e.clientX-touchStart.x;
  touchStart=null;

  if(Math.abs(dy)<55||Math.abs(dy)<Math.abs(dx))return;

  const insideDrawer=e.target.closest("#appDrawer");

  if(dy<0&&!$("appDrawer").classList.contains("open")&&!insideDrawer){
    openDrawer();
  }else if(dy>0&&$("appDrawer").classList.contains("open")&&insideDrawer){
    closeDrawer();
  }
});

$("drawerHandle").addEventListener("click",closeDrawer);

document.addEventListener("keydown",e=>{
  if(e.key==="Escape"){
    closeModal();
    closeDrawer();
  }
});
