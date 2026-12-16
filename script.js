const $ = id => document.getElementById(id);
const pad = n => String(n).padStart(2, "0");
function updateTime(){
  const now = new Date();
  $("hour").textContent = pad(now.getHours());
  $("minutes").textContent = pad(now.getMinutes());
  $("weekday").textContent = now.toLocaleDateString(undefined,{weekday:"long"});
  $("date").textContent = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}`;
  $("month").textContent = now.toLocaleDateString(undefined,{month:"long"});
  $("hourHand").style.transform = `translateX(-50%) rotate(${(now.getHours()%12)*30+now.getMinutes()/2}deg)`;
  $("minuteHand").style.transform = `translateX(-50%) rotate(${now.getMinutes()*6}deg)`;
}
updateTime(); setInterval(updateTime,1000);

const today = new Date();
const weekStart = new Date(today); weekStart.setDate(today.getDate()-today.getDay());
const dayNames=["SUN","MON","TUE","WED","THU","FRI","SAT"];
dayNames.forEach(d=>{const e=document.createElement("span");e.textContent=d;$("days").append(e)});
for(let i=0;i<7;i++){
  const d=new Date(weekStart);d.setDate(weekStart.getDate()+i);
  const b=document.createElement("button");b.textContent=d.getDate();
  if(d.toDateString()===today.toDateString())b.classList.add("selected");
  b.addEventListener("click",()=>{document.querySelectorAll(".dates button").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");toast(d.toLocaleDateString(undefined,{weekday:"long",month:"short",day:"numeric"}));});
  $("dates").append(b);
}
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>t.classList.remove("show"),2100)}
function openModal(title,html){$("modalTitle").textContent=title;$("modalBody").innerHTML=html;$("modal").classList.add("open");$("modal").setAttribute("aria-hidden","false")}
function closeModal(){$("modal").classList.remove("open");$("modal").setAttribute("aria-hidden","true")}
$("modalClose").onclick=closeModal;$("modal").addEventListener("click",e=>{if(e.target===$("modal"))closeModal()});

$("timingWidget").onclick=()=>openModal("Focus timer",`<p>Take a short focus break or start a 25-minute session.</p><button class="action" id="startFocus">Start 25 min</button><button class="action" id="resetFocus">Reset</button><p id="focusStatus">Ready when you are.</p>`);
$("modalBody").addEventListener("click",e=>{if(e.target.id==="startFocus"){let end=Date.now()+25*60*1000; e.target.textContent="Focus running";$("focusStatus").textContent="Focus session started.";window.focusInterval=setInterval(()=>{let left=Math.max(0,Math.ceil((end-Date.now())/1000));$("focusStatus").textContent=`${pad(Math.floor(left/60))}:${pad(left%60)} remaining`;if(!left){clearInterval(window.focusInterval);$("focusStatus").textContent="Session complete!";}},1000)}if(e.target.id==="resetFocus"){clearInterval(window.focusInterval);$("focusStatus").textContent="Ready when you are."}});
$("photoButton").onclick=()=>$("photoPicker").click();
$("photoPicker").onchange=e=>{if(e.target.files[0]){const url=URL.createObjectURL(e.target.files[0]);openModal("Selected photo",`<img src="${url}" style="width:100%;border-radius:14px" alt="Selected photo">`)}};
$("contactsButton").onclick=()=>openModal("Contacts",`<p>Open your device contacts app to browse saved contacts.</p><button class="action" onclick="location.href='content://contacts/people/'">Open contacts</button>`);
$("messageButton").onclick=()=>{location.href="sms:"};
$("phoneButton").onclick=()=>{location.href="tel:"};
$("cameraButton").onclick=()=>toast("Use your device camera app from the app drawer.");
$("spaceButton").onclick=()=>openModal("Space collection",`<p>✦ Explore the universe ✦</p><p>Keep looking up. There are beautiful things waiting beyond the stars.</p>`);
$("universeButton").onclick=()=>openModal("The Universe",`<p>“Somewhere, something incredible is waiting to be known.”</p><p>Space • Stars • Exploration</p>`);
$("clockWidget").onclick=()=>toast("Live analog clock");
document.querySelectorAll("[data-calc]").forEach(b=>b.onclick=()=>openModal("Quick calculator",`<input id="calcA" type="number" placeholder="First number"><input id="calcB" type="number" placeholder="Second number"><button class="action" id="calcGo" data-op="${b.dataset.calc}">Calculate ${b.dataset.calc}</button><p id="calcResult">Result appears here.</p>`));
$("modalBody").addEventListener("click",e=>{if(e.target.id==="calcGo"){const a=Number($("calcA").value),b=Number($("calcB").value),op=e.target.dataset.op;let r=op==="+"?a+b:op==="-"?a-b:op==="×"?a*b: b===0?"Cannot divide by zero":a/b;$("calcResult").textContent=`Result: ${r}`}});
async function updateBattery(){
  try{if(navigator.getBattery){const battery=await navigator.getBattery();const paint=()=>{let p=Math.round(battery.level*100);$("batteryPercent").textContent=p;$("batteryFill").style.width=p+"%"};paint();battery.addEventListener("levelchange",paint);return}}catch(e){}
}
updateBattery();
$("batteryWidget").onclick=()=>toast("Battery status depends on browser support.");
