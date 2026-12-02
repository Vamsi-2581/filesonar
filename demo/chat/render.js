// Draws the demo at any moment: render(t), t in seconds. Frames are rendered in order,
// so the chat's scrolling eases from one frame to the next.
const $ = (id) => document.getElementById(id);
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => 1 - Math.pow(1 - clamp(x), 3);
const inout = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const span = (t, a, b) => clamp((t - a) / (b - a));
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
// The agent writes Markdown; WhatsApp shows bold, code and links.
const waText = (s) => esc(s)
  .replace(/\*\*([^*\n]+)\*\*/g, "<b>$1</b>")
  .replace(/`([^`\n]+)`/g, '<span style="font-family:DejaVu Sans Mono,monospace;font-size:12.5px">$1</span>')
  .replace(/(https:\/\/\S+)/g, '<span class="link">$1</span>');

const svgMark = (path, color, size) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${color}"><path d="${path}"/></svg>`;
const sonar = (size) => `<span style="width:${size}px;height:${size}px;border-radius:${size * 0.28}px;display:inline-flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#6d5cf6,#29a3d8)"><svg width="${size * 0.62}" height="${size * 0.62}" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="2.3" fill="#fff" stroke="none"/><path d="M8.2 8.2a5.4 5.4 0 0 0 0 7.6M15.8 8.2a5.4 5.4 0 0 1 0 7.6"/><path d="M5.1 5.1a9.8 9.8 0 0 0 0 13.8M18.9 5.1a9.8 9.8 0 0 1 0 13.8"/></svg></span>`;
const laptop = (size, color) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.7" stroke-linejoin="round"><rect x="4" y="5" width="16" height="11" rx="1.6"/><path d="M2 19.5h20"/></svg>`;
const LOGO = {
  wa: (s) => svgMark(BRAND.whatsapp, "#25D366", s),
  oc: (s) => `<span style="font-size:${s * 0.86}px;line-height:1">🦞</span>`,
  fs: (s) => sonar(s),
  laptop: (s) => laptop(s, "#c9d1d9"),
  drive: (s) => svgMark(BRAND.drive, "#4285F4", s),
};
const TICKS = `<svg width="16" height="11" viewBox="0 0 16 11" fill="none" stroke="#53bdeb" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M1 6l3 3 6-7.5M6.5 8.6L7.5 9.5l6-7.5"/></svg>`;

// ---- Diagram ------------------------------------------------------------------------
const NODES = {
  wa: { x: 72, y: 180, label: "WhatsApp" },
  oc: { x: 250, y: 180, label: "OpenClaw" },
  fs: { x: 428, y: 180, label: "filesonar" },
  laptop: { x: 618, y: 62, label: "Your laptop" },
  drive: { x: 618, y: 298, label: "Google Drive" },
};
const EDGES = [["wa", "oc"], ["oc", "fs"], ["fs", "laptop"], ["fs", "drive"], ["laptop", "drive"]];
const edgeKey = (a, b) => [a, b].sort().join("-");
$("flow").innerHTML = EDGES.map(([a, b]) => `<line id="e-${edgeKey(a, b)}" x1="${NODES[a].x}" y1="${NODES[a].y}" x2="${NODES[b].x}" y2="${NODES[b].y}" stroke="#30363d" stroke-width="2.5" stroke-linecap="round"/>`).join("")
  + '<circle id="halo" r="15" fill="#58a6ff" opacity="0"/><circle id="pulse" r="7" fill="#58a6ff" opacity="0"/>';
$("nodes").innerHTML = Object.entries(NODES).map(([id, n]) =>
  `<div class="node" id="n-${id}" style="left:${n.x - 62}px;top:${150 + n.y - 56}px"><div class="logo">${LOGO[id](id === "oc" ? 46 : 42)}</div>${n.label}</div>`).join("");
$("mark").innerHTML = `${sonar(30)}filesonar`;
const chain = (size) => ["wa", "oc", "fs", "laptop", "drive"].map((id, i) => (i === 4 ? '<span class="plus">+</span>' : i ? '<span class="plus">→</span>' : "") + `<span style="display:inline-flex">${LOGO[id](size)}</span>`).join("");
$("intro-chain").innerHTML = chain(54);
$("outro-chain").innerHTML = chain(44);
$("mic").innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="#fff"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-2.1A7 7 0 0 0 19 12z"/></svg>`;

// ---- Timeline -------------------------------------------------------------------------
const INTRO = 3.2;
const TYPE_CPS = 32;
const HOP = 0.32;
const TRANSFER = 1.2;
let clock = INTRO + 0.6;
let minute = 41;
const turns = [];
for (const turn of TURNS) {
  turn.time = `9:${String(minute++).padStart(2, "0")}`;
  turn.typeStart = clock;
  turn.send = clock + turn.user.length / TYPE_CPS + 0.25;
  const hops = [];
  let c = turn.send + 0.35;
  turn.toolStart = c;
  const forward = turn.path;
  for (let i = 0; i < forward.length - 1; i++) {
    const long = edgeKey(forward[i], forward[i + 1]) === "drive-laptop";
    hops.push({ a: forward[i], b: forward[i + 1], t0: c, t1: c + (long ? TRANSFER : HOP) });
    c += long ? TRANSFER : HOP;
  }
  c += 0.35;
  const back = [forward[forward.length - 1], "fs", "oc", "wa"];
  for (let i = 0; i < back.length - 1; i++) {
    hops.push({ a: back[i], b: back[i + 1], t0: c, t1: c + HOP * 0.85 });
    c += HOP * 0.85;
  }
  turn.hops = hops;
  turn.replyAt = c + 0.1;
  turn.hold = 1.2 + turn.reply.text.length / 70 + (turn.reply.media ? 0.8 : 0);
  clock = turn.replyAt + turn.hold;
  turns.push(turn);
}
const OUTRO = clock + 0.4;
const DURATION = OUTRO + 4.6;

// ---- Chat -----------------------------------------------------------------------------
function mediaHtml(m) {
  if (m.type === "photo") return `<img class="pic" src="${m.src}">`;
  if (m.type === "album") return `<div class="album">${m.srcs.map((s, i) => `<div style="background-image:url(${s})">${i === 3 ? `<span class="more">${m.more}</span>` : ""}</div>`).join("")}</div>`;
  if (m.type === "voice") return `<div class="voice"><div class="oc-avatar" style="width:44px;height:44px">🦞</div><div class="ctl play"></div><div class="wave">${WAVE.map((h) => `<i style="height:${Math.max(3, h * 26)}px"></i>`).join("")}</div></div><span class="vdur">${m.dur}</span>`;
  return "";
}
function linkHtml(l) {
  return `<div class="preview"><div class="ico">${LOGO.drive(30)}</div><div><div class="t1">${esc(l.title)}</div><div class="t2">drive.google.com</div></div></div>`;
}
const els = [];
for (const turn of turns) {
  const user = document.createElement("div");
  user.className = "b out";
  user.innerHTML = `${esc(turn.user)}<span class="meta">${turn.time} ${TICKS}</span>`;
  const reply = document.createElement("div");
  const r = turn.reply;
  reply.className = "b in" + (r.media ? " media" : "");
  const body = (r.link ? linkHtml(r.link) : "") + waText(r.text);
  reply.innerHTML = r.media
    ? `${mediaHtml(r.media)}${r.text ? `<div class="cap">${waText(r.text)}<span class="meta">${turn.time}</span></div>` : `<span class="meta" style="position:absolute;right:10px;bottom:6px">${turn.time}</span>`}`
    : `${body}<span class="meta">${turn.time}</span>`;
  for (const el of [user, reply]) {
    el.style.display = "none";
    $("msgs").appendChild(el);
  }
  els.push({ turn, user, reply });
}

function pop(el, p) {
  if (p <= 0) { el.style.display = "none"; return; }
  el.style.display = "block";
  el.style.opacity = ease(p * 1.4);
  el.style.transform = `translateY(${(1 - ease(p)) * 14}px) scale(${0.96 + 0.04 * ease(p)})`;
  el.style.transformOrigin = el.classList.contains("out") ? "right bottom" : "left bottom";
}

let scroll = 0;
function render(t) {
  const introOut = span(t, INTRO - 0.5, INTRO);
  $("intro").style.opacity = ease(span(t, 0.1, 0.8)) * (1 - introOut);
  const outroIn = span(t, OUTRO, OUTRO + 0.6);
  $("main").style.opacity = ease(introOut) * (1 - outroIn);
  $("outro").style.opacity = ease(outroIn);

  // Messages and typing.
  let typing = null;
  let working = false;
  for (const { turn, user, reply } of els) {
    pop(user, span(t, turn.send, turn.send + 0.25));
    pop(reply, span(t, turn.replyAt, turn.replyAt + 0.3));
    if (t >= turn.typeStart && t < turn.send) typing = turn;
    if (t >= turn.send + 0.3 && t < turn.replyAt) working = true;
    if (turn.reply.media && turn.reply.media.type === "voice") {
      const p = span(t, turn.replyAt + 0.6, turn.replyAt + 3.2);
      reply.querySelectorAll(".wave i").forEach((bar, i, all) => bar.classList.toggle("p", i / all.length < p));
      reply.querySelector(".ctl").className = "ctl " + (p > 0 && p < 1 ? "pause" : "play");
    }
  }
  $("presence").textContent = working ? "typing…" : "online";
  const field = $("field");
  if (typing) {
    const n = Math.floor((t - typing.typeStart) * TYPE_CPS);
    field.className = "";
    field.innerHTML = `${esc(typing.user.slice(0, n))}<span class="caret"></span>`;
  } else {
    field.className = "empty";
    field.textContent = "Message";
  }
  const target = Math.max(0, $("msgs").offsetHeight - $("feed").clientHeight);
  scroll += (target - scroll) * 0.2;
  $("msgs").style.transform = `translateY(${-scroll}px)`;

  // Diagram: the current turn's path lights up as the request travels.
  const current = [...turns].reverse().find((turn) => t >= turn.send) || null;
  const lit = new Set();
  const litEdges = new Set();
  let pulse = null;
  if (current) {
    for (const h of current.hops) {
      if (t >= h.t0) { lit.add(h.a); lit.add(h.b); litEdges.add(edgeKey(h.a, h.b)); }
      if (t >= h.t0 && t < h.t1) pulse = { h, p: inout(span(t, h.t0, h.t1)) };
    }
    lit.add("wa");
  }
  for (const id of Object.keys(NODES)) $("n-" + id).className = "node" + (lit.has(id) ? " on" : "");
  for (const [a, b] of EDGES) {
    const k = edgeKey(a, b);
    $("e-" + k).setAttribute("stroke", litEdges.has(k) ? "#58a6ff" : "#30363d");
  }
  for (const id of ["pulse", "halo"]) {
    const c = $(id);
    if (!pulse) { c.setAttribute("opacity", 0); continue; }
    const A = NODES[pulse.h.a], B = NODES[pulse.h.b];
    c.setAttribute("cx", A.x + (B.x - A.x) * pulse.p);
    c.setAttribute("cy", A.y + (B.y - A.y) * pulse.p);
    c.setAttribute("opacity", id === "pulse" ? 1 : 0.25);
  }

  // Caption for the current turn.
  const cap = $("caption");
  if (current) {
    cap.innerHTML = `${current.caption}<span class="sub">${current.tools}</span>`;
    const q = ease(span(t, current.send, current.send + 0.5));
    cap.style.opacity = q;
    cap.style.transform = `translateY(${(1 - q) * 12}px)`;
  } else {
    cap.style.opacity = 0;
  }
}

window.DURATION = DURATION;
window.render = render;
window.READY = Promise.all([
  document.fonts.ready,
  ...[...document.images].map((img) => img.decode().catch(() => {})),
]).then(() => true);
render(0);
