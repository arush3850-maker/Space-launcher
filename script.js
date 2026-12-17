// =====================================
// ORBIT SPACE LAUNCHER - UPGRADED JS
// =====================================

const $ = id => document.getElementById(id);
const pad = n => String(n).padStart(2, "0");

// =====================================
// LIVE CLOCK
// =====================================

function tick() {
    const d = new Date();

    if ($("hour")) $("hour").textContent = pad(d.getHours());
    if ($("minutes")) $("minutes").textContent = pad(d.getMinutes());
    if ($("weekday")) $("weekday").textContent =
        d.toLocaleDateString(undefined, { weekday: "long" });

    if ($("date")) {
        $("date").textContent =
            `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    }

    if ($("month")) {
        $("month").textContent =
            d.toLocaleDateString(undefined, { month: "long" });
    }

    if ($("hh")) {
        $("hh").style.transform =
            `translateX(-50%) rotate(${(d.getHours() % 12) * 30 + d.getMinutes() / 2}deg)`;
    }

    if ($("mm")) {
        $("mm").style.transform =
            `translateX(-50%) rotate(${d.getMinutes() * 6}deg)`;
    }
}

tick();
setInterval(tick, 1000);


// =====================================
// CALENDAR
// =====================================

if ($("days") && $("dates")) {
    const today = new Date();
    today.setHours(12, 0, 0, 0);

    const start = new Date(today);
    start.setDate(today.getDate() - today.getDay());

    ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"]
        .forEach(day => {
            const span = document.createElement("span");
            span.textContent = day;
            $("days").append(span);
        });

    for (let i = 0; i < 7; i++) {
        const d = new Date(start);
        d.setDate(start.getDate() + i);

        const btn = document.createElement("button");
        btn.textContent = d.getDate();

        if (d.toDateString() === today.toDateString()) {
            btn.classList.add("selected");
        }

        btn.onclick = () => {
            document.querySelectorAll(".dates button")
                .forEach(x => x.classList.remove("selected"));

            btn.classList.add("selected");
            toast(d.toDateString());
        };

        $("dates").append(btn);
    }
}


// =====================================
// TOAST
// =====================================

function toast(message) {
    if (!$("toast")) return;

    const el = $("toast");
    el.textContent = message;
    el.classList.add("show");

    clearTimeout(window.tt);

    window.tt = setTimeout(() => {
        el.classList.remove("show");
    }, 2000);
}


// =====================================
// MODAL SYSTEM
// =====================================

function modal(title, html) {
    if (!$("title") || !$("body") || !$("modal")) return;

    $("title").textContent = title;
    $("body").innerHTML = html;
    $("modal").classList.add("open");
}

if ($("close")) {
    $("close").onclick = () => {
        $("modal").classList.remove("open");
    };
}

if ($("modal")) {
    $("modal").onclick = e => {
        if (e.target.id === "modal") {
            $("modal").classList.remove("open");
        }
    };
}


// =====================================
// FOCUS TIMER
// =====================================

if ($("focus")) {
    $("focus").onclick = () => {
        modal(
            "Focus Timer",
            `<p>Start a 25-minute focus session.</p>
             <button class="action" id="start">Start 25 min</button>
             <p id="status">Ready.</p>`
        );
    };
}


// =====================================
// CALCULATOR + TIMER EVENTS
// =====================================

if ($("body")) {
    $("body").addEventListener("click", e => {

        if (e.target.id === "start") {
            let end = Date.now() + 1500000;

            clearInterval(window.ft);

            window.ft = setInterval(() => {
                let n = Math.max(
                    0,
                    Math.ceil((end - Date.now()) / 1000)
                );

                if ($("status")) {
                    $("status").textContent =
                        `${pad(Math.floor(n / 60))}:${pad(n % 60)} remaining`;
                }

                if (!n) {
                    clearInterval(window.ft);
                    if ($("status")) {
                        $("status").textContent = "Session complete!";
                    }
                }
            }, 1000);
        }

        if (e.target.id === "calcGo") {
            const a = Number($("a").value);
            const b = Number($("b").value);
            const op = e.target.dataset.op;

            let result;

            if (op === "+") result = a + b;
            else if (op === "-") result = a - b;
            else if (op === "×") result = a * b;
            else result = b === 0 ? "Cannot divide by zero" : a / b;

            $("result").textContent = "Result: " + result;
        }
    });
}


// =====================================
// CALCULATOR BUTTONS
// =====================================

document.querySelectorAll("[data-op]").forEach(btn => {
    btn.onclick = () => {
        modal(
            "Calculator",
            `<input id="a" type="number" placeholder="First number">
             <input id="b" type="number" placeholder="Second number">
             <button class="action" id="calcGo" data-op="${btn.dataset.op}">
                Calculate
             </button>
             <p id="result">Result appears here.</p>`
        );
    };
});


// =====================================
// PHOTO PICKER
// =====================================

if ($("photo") && $("picker")) {
    $("photo").onclick = () => $("picker").click();

    $("picker").onchange = e => {
        if (e.target.files[0]) {
            const url = URL.createObjectURL(e.target.files[0]);

            modal(
                "Photo",
                `<img src="${url}" style="width:100%;border-radius:12px">`
            );
        }
    };
}


// =====================================
// EXISTING SHORTCUTS
// =====================================

if ($("contacts")) {
    $("contacts").onclick = () =>
        modal("Contacts", "<p>Open your device Contacts app to view saved contacts.</p>");
}

if ($("messages")) {
    $("messages").onclick = () => location.href = "sms:";
}

if ($("phone")) {
    $("phone").onclick = () => location.href = "tel:";
}

if ($("camera")) {
    $("camera").onclick = () => toast("Open Camera from your app drawer.");
}

if ($("space")) {
    $("space").onclick = () =>
        modal("Space Collection", "<p>✦ Stars • Planets • Exploration ✦</p>");
}

if ($("universe")) {
    $("universe").onclick = () =>
        modal("The Universe", "<p>Somewhere, something incredible is waiting to be known.</p>");
}

if ($("battery")) {
    $("battery").onclick = () =>
        toast("Battery data depends on browser support.");
}


// =====================================
// MODE SWITCHING
// 3D MODE + GLASS MODE
// =====================================

const launcher = document.querySelector(".launcher");

function setLauncherMode(mode) {
    if (!launcher) return;

    launcher.classList.remove("mode-3d", "mode-glass");

    if (mode === "glass") {
        launcher.classList.add("mode-glass");
    } else {
        launcher.classList.add("mode-3d");
    }

    localStorage.setItem("spaceLauncherMode", mode);
}

document.querySelectorAll('[data-mode="3d"]').forEach(btn => {
    btn.addEventListener("click", () => setLauncherMode("3d"));
});

document.querySelectorAll('[data-mode="glass"]').forEach(btn => {
    btn.addEventListener("click", () => setLauncherMode("glass"));
});

const savedMode = localStorage.getItem("spaceLauncherMode") || "3d";
setLauncherMode(savedMode);


// =====================================
// APP DRAWER
// OPENS ONLY ON ARROW TAP
// =====================================

const drawer = $("appDrawer");
const drawerButton = $("drawerToggle");

if (drawer && drawerButton) {

    drawerButton.addEventListener("click", () => {
        const isOpen = drawer.classList.toggle("open");

        drawerButton.classList.toggle("active", isOpen);
        drawerButton.setAttribute("aria-expanded", String(isOpen));
    });

}


// =====================================
// APP SEARCH
// =====================================

const appSearch = $("appSearch");

if (appSearch && drawer) {
    appSearch.addEventListener("input", () => {
        const query = appSearch.value.toLowerCase();

        drawer.querySelectorAll("[data-app]").forEach(app => {
            const name = app.textContent.toLowerCase();

            app.style.display =
                name.includes(query) ? "" : "none";
        });
    });
}


// =====================================
// APP BUTTONS
// =====================================

document.querySelectorAll("[data-app-link]").forEach(app => {
    app.addEventListener("click", () => {
        const link = app.dataset.appLink;

        if (link) {
            window.location.href = link;
        }
    });
});

console.log("SPACE LAUNCHER UPGRADE LOADED 🚀");
