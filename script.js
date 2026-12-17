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
 let s=document.createElement("span");
 s.textContent=x;
 $("days").append(s);
});

for(let i=0;i<7;i++){
 let d=new Date(start);
 d.setDate(start.getDate()+i);
 let b=document.createElement("button");
 b.textContent=d.getDate();

 if(d.toDateString()===today.toDateString()) b.classList.add("selected");

 b.onclick=()=>{
  document.querySelectorAll(".dates button").forEach(x=>x.classList.remove("selected"));
  b.classList.add("selected");
  toast(d.toDateString());
 };
 $("dates").append(b);
}

function toast(t){
 let e=$("toast");
 e.textContent=t;
 e.classList.add("show");
 clearTimeout(window.tt);
 window.tt=setTimeout(()=>e.classList.remove("show"),2100);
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
 if(e.target.id==="modal") closeModal();
};

$("focus").onclick=()=>{
 modal("Focus timer",'<p>Start a 25-minute focus session.</p><button class="action" id="start">Start 25 min</button><p id="status">Ready.</p>');
};

$("body").addEventListener("click",e=>{
 if(e.target.id==="start"){
  let end=Date.now()+1500000;
  clearInterval(window.ft);

  window.ft=setInterval(()=>{
   let n=Math.max(0,Math.ceil((end-Date.now())/1000));
   $("status").textContent=`${pad(Math.floor(n/60))}:${pad(n%60)} remaining`;

   if(!n){
    clearInterval(window.ft);
    $("status").textContent="Session complete!";
    toast("Focus session complete");
   }
  },1000);
 }

 if(e.target.id==="calcGo"){
  let a=Number($("a").value);
  let b=Number($("b").value);
  let o=e.target.dataset.op;

  let r=o==="+"?a+b:
        o==="-"?a-b:
        o==="×"?a*b:
        b===0?"Cannot divide by zero":a/b;

  $("result").textContent="Result: "+r;
 }
});

document.querySelectorAll("[data-op]").forEach(b=>{
 b.onclick=()=>modal("Calculator",
 `<input id="a" type="number" placeholder="First number">
 <input id="b" type="number" placeholder="Second number">
 <button class="action" id="calcGo" data-op="${b.dataset.op}">Calculate</button>
 <p id="result">Result appears here.</p>`);
});

$("photo").onclick=()=>$("picker").click();

$("picker").onchange=e=>{
 if(e.target.files[0]){
  let u=URL.createObjectURL(e.target.files[0]);
  modal("Photo",`<img src="${u}" style="width:100%;border-radius:12px">`);
 }
};

$("contacts").onclick=()=>modal("Contacts",
 "<p>Open your device Contacts app to view saved contacts. A web page cannot read contacts without permission and browser support.</p>");

$("messages").onclick=()=>location.href="sms:";
$("phone").onclick=()=>location.href="tel:";
$("camera").onclick=()=>toast("Use your phone camera app from the app drawer.");

$("space").onclick=()=>modal("Space collection",
 "<p>✦ Stars • Planets • Exploration ✦</p>");

$("universe").onclick=()=>modal("The Universe",
 "<p>Somewhere, something incredible is waiting to be known.</p>");

$("battery").onclick=()=>toast("Battery percentage is not supported by most browsers.");

// APP DRAWER

const apps=[
 {name:"Phone",icon:"☎",url:"tel:"},
 {name:"Messages",icon:"✉",url:"sms:"},
 {name:"Camera",icon:"◎",action:"camera"},
 {name:"Photos",icon:"▣",action:"photos"},
 {name:"Calculator",icon:"＋",action:"calculator"},
 {name:"Calendar",icon:"▦",action:"calendar"},
 {name:"Google",icon:"G",url:"https://www.google.com"},
 {name:"YouTube",icon:"▶",url:"https://m.youtube.com"},
 {name:"Chrome",icon:"◉",url:"https://www.google.com/chrome/"},
 {name:"Space",icon:"🚀",action:"space"},
 {name:"Focus",icon:"◷",action:"focus"},
 {name:"Hidden Space",icon:"◈",action:"vault"}
];

function openDrawer(){
 $("drawer").classList.add("open");
 $("drawer").setAttribute("aria-hidden","false");
 setTimeout(()=>$("appSearch").focus(),250);
}

function closeDrawer(){
 $("drawer").classList.remove("open");
 $("drawer").setAttribute("aria-hidden","true");
 $("appSearch").value="";
 renderApps("");
}

$("drawerBack").onclick=closeDrawer;

function renderApps(filter){
 const grid=$("appGrid");
 grid.innerHTML="";

 const filtered=apps.filter(a=>
  a.name.toLowerCase().includes(filter.toLowerCase())
 );

 if(!filtered.length){
  grid.innerHTML='<p style="grid-column:1/-1;text-align:center;color:#71809b">No apps found</p>';
  return;
 }

 filtered.forEach(a=>{
  const b=document.createElement("button");
  b.className="drawer-app";

  const icon=document.createElement("span");
  icon.className="app-icon";
  icon.textContent=a.icon;

  const label=document.createElement("small");
  label.textContent=a.name;

  b.append(icon,label);
  b.onclick=()=>runApp(a);
  grid.append(b);
 });
}

function runApp(a){
 if(a.url){
  if(a.url==="tel:"||a.url==="sms:"){
   location.href=a.url;
  }else{
   window.open(a.url,"_blank","noopener");
  }
  return;
 }

 if(a.action==="camera"){
  closeDrawer();
  toast("Open your device camera app.");
 }

 if(a.action==="photos"){
  closeDrawer();
  $("picker").click();
 }

 if(a.action==="calculator"){
  closeDrawer();
  modal("Calculator",
  '<input id="a" type="number" placeholder="First number">'+
  '<input id="b" type="number" placeholder="Second number">'+
  '<div style="display:flex;gap:5px;flex-wrap:wrap">'+
  '<button class="action" data-op="+">+</button>'+
  '<button class="action" data-op="-">−</button>'+
  '<button class="action" data-op="×">×</button>'+
  '<button class="action" data-op="÷">÷</button></div>'+
  '<p id="result">Choose an operation above.</p>');
 }

 if(a.action==="calendar"){
  closeDrawer();
  toast("Calendar is shown on the home screen.");
 }

 if(a.action==="space"){
  closeDrawer();
  modal("Space collection","<p>✦ Stars • Planets • Exploration ✦</p>");
 }

 if(a.action==="focus"){
  closeDrawer();
  $("focus").click();
 }

 if(a.action==="vault"){
  closeDrawer();
  openVault();
 }
}

$("appSearch").addEventListener("input",e=>{
 renderApps(e.target.value);
});

$("addShortcut").onclick=()=>modal("Add shortcut",
 '<p>For this preview, shortcuts are built-in demo apps. Custom Android app discovery needs a native launcher app.</p><button class="action" id="shortcutInfo">Got it</button>');

$("body").addEventListener("click",e=>{
 if(e.target.id==="shortcutInfo") closeModal();
});

$("openVault").onclick=()=>{
 closeDrawer();
 openVault();
};

renderApps("");

// HIDDEN SPACE

const VAULT_KEY="orbit_hidden_space_v1";

function vaultItems(){
 try{
  return JSON.parse(localStorage.getItem(VAULT_KEY)||"[]");
 }catch{
  return [];
 }
}

function saveVault(items){
 localStorage.setItem(VAULT_KEY,JSON.stringify(items));
}

function openVaultDB(){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open("OrbitHiddenSpace",1);

  req.onupgradeneeded=()=>{
   req.result.createObjectStore("files",{keyPath:"id"});
  };

  req.onsuccess=()=>resolve(req.result);
  req.onerror=()=>reject(req.error);
 });
}

async function storeVaultFile(file,id){
 const db=await openVaultDB();

 return new Promise((resolve,reject)=>{
  const tx=db.transaction("files","readwrite");

  tx.objectStore("files").put({
   id,
   name:file.name,
   type:file.type,
   blob:file
  });

  tx.oncomplete=()=>{
   db.close();
   resolve();
  };

  tx.onerror=()=>{
   db.close();
   reject(tx.error);
  };
 });
}

async function getVaultFile(id){
 const db=await openVaultDB();

 return new Promise((resolve,reject)=>{
  const req=db.transaction("files","readonly")
  .objectStore("files").get(id);

  req.onsuccess=()=>{
   db.close();
   resolve(req.result||null);
  };

  req.onerror=()=>{
   db.close();
   reject(req.error);
  };
 });
}

async function deleteVaultFile(id){
 const db=await openVaultDB();

 return new Promise((resolve,reject)=>{
  const tx=db.transaction("files","readwrite");
  tx.objectStore("files").delete(id);

  tx.oncomplete=()=>{
   db.close();
   resolve();
  };

  tx.onerror=()=>{
   db.close();
   reject(tx.error);
  };
 });
}

function openVault(){
 const pin=localStorage.getItem("orbit_vault_pin");

 if(!pin){
  modal("Set Hidden Space PIN",
  '<p>Create a 4–8 digit PIN for this browser.</p>'+
  '<input id="newPin" type="password" inputmode="numeric" maxlength="8" placeholder="Create PIN">'+
  '<input id="confirmPin" type="password" inputmode="numeric" maxlength="8" placeholder="Confirm PIN">'+
  '<button class="action" id="savePin">Create PIN</button>'+
  '<p style="font-size:11px;color:#64718b">Preview protection only: browser storage is not encrypted. Do not store sensitive files here.</p>');
  return;
 }

 modal("Hidden Space",
 '<p>Enter your PIN to open your private section.</p>'+
 '<input id="vaultPin" type="password" inputmode="numeric" maxlength="8" placeholder="PIN">'+
 '<button class="action" id="unlockVault">Unlock</button>');
}

function showVault(){
 const items=vaultItems();

 let list=items.map((it,i)=>
 `<div class="vault-item">
 <span>${escapeHTML(it.name)}</span>
 <span>
 <button data-open-vault="${i}">Open</button>
 <button data-delete-vault="${i}">Delete</button>
 </span>
 </div>`
 ).join("");

 modal("Hidden Space",
 `<p>Your saved notes and file names appear here on this browser.</p>
 <textarea id="vaultNote" rows="2" placeholder="Write a private note..."></textarea>
 <button class="action" id="saveNote">Save note</button>
 <button class="action" id="addVaultFile">Add photo/video</button>
 <div id="vaultList">${list||'<p style="color:#71809b">Nothing saved yet.</p>'}</div>
 <p style="font-size:10px;color:#71809b">Files stay in this browser's local storage (IndexedDB), not on a server. PIN protection is not encryption; do not store sensitive files.</p>`);
}

function escapeHTML(s){
 return String(s).replace(/[&<>"']/g,c=>({
  "&":"&amp;",
  "<":"&lt;",
  ">":"&gt;",
  '"':"&quot;",
  "'":"&#39;"
 }[c]));
}

$("body").addEventListener("click",e=>{
 if(e.target.id==="savePin"){
  const p=$("newPin").value;
  const c=$("confirmPin").value;

  if(!/^\d{4,8}$/.test(p)){
   toast("Use a 4–8 digit PIN");
   return;
  }

  if(p!==c){
   toast("PINs do not match");
   return;
  }

  localStorage.setItem("orbit_vault_pin",p);
  toast("PIN created");
  showVault();
 }

 if(e.target.id==="unlockVault"){
  if($("vaultPin").value===localStorage.getItem("orbit_vault_pin")){
   showVault();
  }else{
   toast("Incorrect PIN");
  }
 }

 if(e.target.id==="saveNote"){
  const note=$("vaultNote").value.trim();

  if(!note){
   toast("Write a note first");
   return;
  }

  const items=vaultItems();

  items.push({
   id:"note-"+Date.now(),
   name:"Note: "+note.slice(0,48),
   type:"note",
   content:note
  });

  saveVault(items);
  showVault();
 }

 if(e.target.id==="addVaultFile"){
  $("vaultPicker").click();
 }

 if(e.target.dataset.deleteVault!==undefined){
  const items=vaultItems();
  const item=items[Number(e.target.dataset.deleteVault)];

  if(item&&item.type!=="note"){
   deleteVaultFile(item.id).catch(()=>{});
  }

  items.splice(Number(e.target.dataset.deleteVault),1);
  saveVault(items);
  showVault();
 }

 if(e.target.dataset.openVault!==undefined){
  const item=vaultItems()[Number(e.target.dataset.openVault)];

  if(item?.type==="note"){
   modal("Private note",`<p>${escapeHTML(item.content||"")}</p>`);
  }else if(item){
   getVaultFile(item.id).then(record=>{
    if(!record){
     toast("File not found in this browser");
     return;
    }

    const url=URL.createObjectURL(record.blob);

    modal(item.name,
     record.type.startsWith("image/")?
     `<img src="${url}" style="width:100%;border-radius:12px">`:
     record.type.startsWith("video/")?
     `<video src="${url}" controls style="width:100%;border-radius:12px"></video>`:
     `<p>Preview unavailable for this file type.</p>`
    );
   }).catch(()=>toast("Could not open file"));
  }
 }
});

$("vaultPicker").onchange=e=>{
 const files=[...e.target.files];

 if(!files.length)return;

 (async()=>{
  const items=vaultItems();

  for(const f of files){
   const id="file-"+Date.now()+"-"+Math.random().toString(36).slice(2,8);

   try{
    await storeVaultFile(f,id);

    items.push({
     id,
     name:f.name,
     type:f.type.startsWith("video/")?"video":"image"
    });
   }catch(err){
    toast("Storage failed. Try a smaller file.");
   }
  }

  saveVault(items);
  e.target.value="";
  showVault();
  toast("Saved in this browser");
 })();
};

// SWIPE GESTURES

let sx=0,sy=0;

$("launcher").addEventListener("touchstart",e=>{
 const t=e.changedTouches[0];
 sx=t.clientX;
 sy=t.clientY;
},{passive:true});

$("launcher").addEventListener("touchend",e=>{
 const t=e.changedTouches[0];
 const dx=t.clientX-sx;
 const dy=t.clientY-sy;
 const drawerOpen=$("drawer").classList.contains("open");

 if(!drawerOpen&&(dy < -65 || dx < -85)){
  openDrawer();
 }else if(drawerOpen&&(dy > 65 || dx > 85)){
  closeDrawer();
 }
},{passive:true});

document.addEventListener("keydown",e=>{
 if(e.key==="Escape"){
  closeDrawer();
  closeModal();
 }
});
                                 
