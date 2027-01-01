const $ = id => document.getElementById(id);
const all = q => [...document.querySelectorAll(q)];
const COLS = "date,time,product,place,activity,mood,strength_1to10,gave_in".split(",");
const GAMES = ["Bubble pop", "Block stack", "Memory match"];
const TIPS = ["Tap the bubbles.", "Tap to drop each block.", "Find the matching pairs."];
let d, user = "", tick, run = 0, step = 0, entry;

const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const save = () => put("ease:" + user, JSON.stringify(d));
const z = n => String(n).padStart(2, "0");
const day = (x = new Date()) => `${x.getFullYear()}-${z(x.getMonth() + 1)}-${z(x.getDate())}`;
const pick = v => v <= 3 ? 0 : v <= 7 ? 1 : 2;
const line = (box, text) => { const p = document.createElement("p"); p.textContent = text; box.append(p); };

function show(id, tabs = false, theme = "") {
  clearInterval(tick);
  run++;
  all("main section").forEach(s => s.hidden = s.id !== id);
  $("nav").hidden = !tabs;
  document.body.className = theme;
  scrollTo(0, 0);
}

/* chips */
const chosen = id => $(id).querySelector("[aria-pressed=true]").dataset.v;
function select(id, value) {
  [...$(id).children].forEach(b => b.setAttribute("aria-pressed", b.dataset.v === value));
}
all(".chips button").forEach(b => b.onclick = () => {
  select(b.parentNode.id, b.dataset.v);
  if (b.parentNode.id === "weeks") clearDate();
});

/* sliders */
function slide(input, value) {
  if (value) input.value = value;
  const v = +input.value;
  input.parentNode.style.setProperty("--x", `calc(28px + (100% - 56px) * ${(v - 1) / 9})`);
  input.nextElementSibling.textContent = v;
}
const playLabel = () => $("play").textContent = `Play ${GAMES[pick(+$("s1").value)]} for 60 seconds`;
$("s1").oninput = () => { slide($("s1")); playLabel(); };
$("s2").oninput = () => slide($("s2"));

/* login */
function enter(u) {
  user = u;
  put("ease-user", u);
  d = { f: {}, rows: [], puffs: {} };
  try { d = { ...d, ...JSON.parse(get("ease:" + u)) }; } catch (e) {}
  d.f.start ? today() : setup(0);
}
$("enter").onclick = () => {
  const v = $("email").value.trim().toLowerCase();
  if (/^\S+@\S+\.\S+$/.test(v)) enter(v);
  else $("loginErr").textContent = "Enter a full email address.";
};
$("skip").onclick = () => enter("guest");
function login() { show("login", false, "night"); }

/* setup */
const FIELDS = ["name", "why", "price", "days", "base", "note"];
function clearDate() {
  const x = new Date();
  x.setDate(x.getDate() + chosen("weeks") * 7);
  $("clearDay").textContent = "Clear day: " + x.toLocaleDateString("en-GB", { day: "numeric", month: "long" });
}
function yearly() {
  const p = +$("price").value, n = +$("days").value;
  $("yearly").textContent = p > 0 && n > 0 ? `About ₹${Math.round(p * 365 / n).toLocaleString("en-IN")} a year` : "";
}
$("price").oninput = $("days").oninput = yearly;
$("less").onclick = () => $("base").value = Math.max(1, +$("base").value - 1);
$("more").onclick = () => $("base").value = +$("base").value + 1;

function setup(i) {
  if (i === 0) {
    FIELDS.forEach(k => $(k).value = d.f[k] || (k === "base" ? 10 : ""));
    select("weeks", d.f.weeks || "4");
    clearDate();
    yearly();
  }
  step = i;
  show("setup");
  all(".q").forEach((q, n) => q.hidden = n !== i);
  $("stepNo").textContent = `${i + 1} of 6`;
  $("next").textContent = i < 5 ? "Next" : "Start";
  $("back").hidden = i === 0;
  $("setupErr").textContent = "";
}
$("back").onclick = () => setup(step - 1);
$("next").onclick = () => {
  const need = [["name"], ["why"], ["price", "days"], ["base"], [], []][step];
  const bad = need.some(k => !$(k).value.trim() || ($(k).type === "number" && !($(k).value > 0)));
  if (bad) return $("setupErr").textContent = "Fill this in to go on.";
  if (step < 5) return setup(step + 1);
  FIELDS.forEach(k => d.f[k] = $(k).value.trim());
  d.f.weeks = chosen("weeks");
  d.f.start = day();
  save();
  today();
};

/* today */
function today() {
  const f = d.f;
  const n = Math.round((new Date(day()) - new Date(f.start)) / 864e5) + 1;
  const limit = Math.max(0, Math.round(f.base * (f.weeks * 7 - n) / (f.weeks * 7 - 4)));
  show("today", true, "night");
  $("hello").textContent = "Hi " + f.name;
  $("dayNo").textContent = "Day " + n;
  $("limit").textContent = n <= 4 ? "Just count honestly for now." : "Today’s limit: " + limit;
  $("reason").textContent = f.why;
  $("add").textContent = `${d.puffs[day()] || 0} today. Add one`;
}
$("add").onclick = () => { d.puffs[day()] = (d.puffs[day()] || 0) + 1; save(); today(); };

/* craving check-in */
$("want").onclick = () => {
  show("craving");
  $("strongQ").textContent = `How strong is it, ${d.f.name}?`;
  select("activity", "Autopilot");
  select("product", "cigarette");
  $("place").value = "";
  slide($("s1"), 5);
  playLabel();
};
$("play").onclick = () => {
  const now = new Date(), activity = chosen("activity").toLowerCase();
  entry = {
    date: day(now),
    time: `${z(now.getHours())}:${z(now.getMinutes())}`,
    product: chosen("product"),
    place: $("place").value.replace(/[,"\n]/g, " "),
    activity,
    mood: activity === "stress" || activity === "bored" ? activity : "normal",
    strength_1to10: $("s1").value
  };
  game(pick(+$("s1").value), after);
};
function after() {
  show("after");
  $("started").textContent = `You started at ${entry.strength_1to10}.`;
  $("why2").textContent = d.f.why;
  $("note2").textContent = d.f.note;
  slide($("s2"), entry.strength_1to10);
}
function finish(gave) {
  d.rows.push({ ...entry, gave_in: gave });
  if (gave === "yes") d.puffs[entry.date] = (d.puffs[entry.date] || 0) + 1;
  save();
  today();
}
$("pass").onclick = () => finish("no");
$("had").onclick = () => finish("yes");

/* games */
function game(g, done) {
  show("game", false, "dusk");
  const me = run, F = $("field"), end = done || today;
  let ticks = 0, secs = 60;
  F.innerHTML = "";
  F.className = "";
  F.onpointerdown = null;
  $("gameName").textContent = GAMES[g];
  $("tip").textContent = TIPS[g];
  $("time").textContent = secs;
  $("count").textContent = "";
  $("skipGame").textContent = done ? "Skip" : "Stop";
  $("skipGame").onclick = end;
  [bubbles, stack, memory][g](F, me);
  tick = setInterval(() => {
    if (++ticks) $("time").textContent = --secs;
    if (!secs) end();
  }, 1000);
}

function bubbles(F) {
  let score = 0;
  const add = () => {
    const b = document.createElement("button");
    b.setAttribute("aria-label", "bubble");
    b.style.left = Math.random() * 80 + "%";
    b.style.top = Math.random() * 85 + "%";
    b.onclick = () => { b.remove(); $("count").textContent = ++score; add(); };
    F.append(b);
  };
  add(); add(); add();
}

function stack(F, me) {
  let w, left, x, dir, moving, y, tower, over, last, score;
  F.className = "stack";
  const block = (l, level, width) => {
    const b = document.createElement("i");
    b.style.cssText = `left:${l}%;bottom:${20 + level * 28}px;width:${width}%;--h:${(20 + level * 9) % 360}`;
    tower.append(b);
    return b;
  };
  const fall = (el, side) => {
    if (!el.animate) return el.remove();
    el.animate([{}, { transform: `translate(${side * 40}px,320px) rotate(${side * 50}deg)`, opacity: 0 }],
      { duration: 800, easing: "cubic-bezier(.5,0,1,.6)", fill: "forwards" }).onfinish = () => el.remove();
  };
  const next = () => {
    y++;
    x = dir > 0 ? 0 : 94 - w;
    moving = block(x, y, w);
    tower.style.transform = `translateY(${Math.max(0, y - 6) * 28}px)`;
  };
  const reset = () => {
    if (me !== run) return;
    F.innerHTML = '<b class="score">0</b><div></div>';
    tower = F.lastChild;
    w = 44; left = 25; y = 0; dir = 1; score = 0; over = false;
    block(left, 0, w);
    next();
  };
  F.onpointerdown = () => {
    if (over) return;
    const off = x - left;
    if (Math.abs(off) >= w) {
      over = true;
      fall(moving, off > 0 ? 1 : -1);
      setTimeout(reset, 900);
      return;
    }
    if (Math.abs(off) < 1.5) {
      moving.style.left = left + "%";
      if (moving.animate) moving.animate([{ filter: "brightness(1.9)" }, {}], 350);
    } else {
      fall(block(off > 0 ? left + w : x, y, Math.abs(off)), off > 0 ? 1 : -1);
      w -= Math.abs(off);
      left = Math.max(x, left);
      moving.style.left = left + "%";
      moving.style.width = w + "%";
    }
    F.firstChild.textContent = ++score;
    dir = -dir;
    next();
  };
  const move = now => {
    if (me !== run) return;
    const dt = Math.min(now - (last || now), 40);
    last = now;
    if (!over) {
      x += dir * dt * (0.035 + Math.min(score, 20) * 0.0012);
      if (x <= 0 || x >= 94 - w) { x = Math.max(0, Math.min(x, 94 - w)); dir = -dir; }
      moving.style.left = x + "%";
    }
    requestAnimationFrame(move);
  };
  reset();
  requestAnimationFrame(move);
}

function memory(F, me) {
  let first, busy, left, score = 0;
  F.className = "cards";
  const hide = c => { c.textContent = ""; c.setAttribute("aria-label", "card"); };
  const deal = () => {
    if (me !== run) return;
    F.innerHTML = "";
    first = null; busy = false; left = 8;
    const icons = ["🍋", "🌙", "🍀", "🐟", "⚽", "🎈", "🌵", "🔔"];
    [...icons, ...icons].map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).forEach(([, v]) => {
      const card = document.createElement("button");
      hide(card);
      card.onclick = () => {
        if (busy || card.textContent) return;
        card.textContent = v;
        card.setAttribute("aria-label", v);
        if (!first) return first = card;
        const other = first;
        first = null;
        if (other.textContent === v) {
          $("count").textContent = ++score + " pairs";
          if (!--left) setTimeout(deal, 700);
        } else {
          busy = true;
          setTimeout(() => { hide(other); hide(card); busy = false; }, 700);
        }
      };
      F.append(card);
    });
  };
  deal();
}

/* patterns */
function patterns() {
  const r = d.rows, stats = $("stats"), history = $("history");
  const top = key => {
    const c = {};
    r.forEach(x => c[key(x)] = (c[key(x)] || 0) + 1);
    return Object.keys(c).sort((a, b) => c[b] - c[a])[0];
  };
  show("patterns", true);
  stats.textContent = history.textContent = "";
  if (r.length) {
    line(stats, `${r.filter(x => x.gave_in === "no").length} cravings let go, out of ${r.length}`);
    line(stats, "Most often during: " + top(x => x.activity));
    line(stats, `Busiest hour: ${top(x => x.time.slice(0, 2))}:00`);
    line(stats, "Usual mood: " + top(x => x.mood));
  } else line(stats, "Your first craving check-in will show here.");
  [...r].reverse().forEach(x => line(history,
    `${x.date} ${x.time}, ${x.product}, ${x.activity}, strength ${x.strength_1to10}, ${x.gave_in === "yes" ? "had one" : "let it pass"}`));
  $("csv").value = [COLS.join(","), ...r.map(x => COLS.map(c => x[c]).join(","))].join("\n");
  $("copy").textContent = "Copy data.csv";
}
$("copy").onclick = async () => {
  try { await navigator.clipboard.writeText($("csv").value); $("copy").textContent = "Copied"; }
  catch (e) { $("csv").select(); }
};
$("logout").onclick = () => { put("ease-user", ""); $("email").value = ""; login(); };

/* navigation */
$("navToday").onclick = today;
$("navPlay").onclick = () => show("menu", true);
$("navSetup").onclick = () => setup(0);
$("navPatterns").onclick = patterns;
all("[data-game]").forEach(b => b.onclick = () => game(+b.dataset.game));

get("ease-user") ? enter(get("ease-user")) : login();
