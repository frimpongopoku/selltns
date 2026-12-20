// Shared building blocks for the Selltns guide videos (HyperFrames).
// Each video script (videos/_kit/<name>.mjs) describes its scenes and calls
// build(); this writes a complete HyperFrames project with plain, editable
// scene files, the music bed and every sound effect placed on its action.
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const VIDEOS = join(HERE, "..");
const SOURCE = join(VIDEOS, "setup-your-shop"); // the first film: head styles, assets, scaffold

export const NAV = ["Dashboard", "Orders", "Products", "Collections", "Gallery", "Payment methods", "Settings"];

export const SHIRT = (size, stroke = "rgba(24,24,27,.55)") =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="1.3" stroke-linejoin="round"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg>`;

// Product photo stand-ins: warm fabric tones with a garment outline.
export const TONES = ["#e7dccb,#cdb99c", "#f3d9cf,#e0a990", "#f5e3b5,#e2b95c", "#d9e2d3,#a9bd9c", "#dfe3ee,#a7b2cf", "#efe6d2,#d7c49c", "#ead1dc,#c99ab1", "#e4e4e7,#b9b9c0"];
export const photo = (i, size = 64, extra = "") =>
  `<div class="ph-img" style="background:linear-gradient(160deg,${TONES[i % TONES.length]})${extra}">${SHIRT(size)}</div>`;

export const bar = (id, url) =>
  `<div class="bar" data-layout-allow-occlusion><i></i><i></i><i></i><div class="url" id="${id}-url">${url}</div></div>`;
export const side = (id, active) => `<div class="side">
          <div class="brand"><img src="assets/logo-mark.png" alt="" />Ama's Closet</div>
          ${NAV.map((n) => `<div class="nav${n === active ? " on" : ""}">${n}</div>`).join("\n          ")}
          <div class="visit" id="${id}-visit">Visit storefront<span>selltns.com/amas-closet</span></div>
        </div>`;
const cursor = (id) =>
  `<div class="cursor" id="${id}-cur"><svg width="36" height="36" viewBox="0 0 30 30"><path d="M6 4 L6 24 L11 19.5 L14.5 26.5 L17.8 25 L14.4 18.2 L21 18 Z" fill="#18181b" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg></div>`;
const touch = (id) => `<div class="cursor touch" id="${id}-cur"></div>`;
const toast = (id, text) =>
  `<div class="toast" id="${id}-toast"><span class="ok">✓</span><span id="${id}-toast-t">${text}</span></div>`;

/**
 * One scene. frame: "browser" (admin in a browser window) or "phone".
 * sfx: local times { click: [t], pop: [t], type: [[t, dur]], whoosh: [t] }.
 */
export function scene(o) {
  const { id, dur, step, of, title, help, frame = "browser", url = "selltns.com/admin", css = "", main, extra = "", script = "", toastText = "", enter = false, swap = true, cursorAt = [520, 420], sfx = {} } = o;
  const phone = frame === "phone";
  const win = phone
    ? `<div id="${id}-win" class="phone clip" data-start="0" data-duration="${dur}">
      <div class="scr">
        <div class="notch"></div>
        <div class="cam" id="${id}-cam" style="width: 392px; height: 872px">
          <div id="${id}-content">
            ${main}
          </div>
          ${extra}
          ${touch(id)}
        </div>
        ${toast(id, toastText)}
      </div>
    </div>`
    : `<div id="${id}-win" class="win clip" data-start="0" data-duration="${dur}">
      ${bar(id, url)}
      <div class="vp">
        <div class="cam" id="${id}-cam">
          <div id="${id}-content">
            ${main}
          </div>
          ${extra}
          ${cursor(id)}
        </div>
        ${toast(id, toastText)}
      </div>
    </div>`;
  const html = `<template>
  <style>
    #root { position: absolute; inset: 0; }${css}
  </style>
  <div id="root" data-composition-id="${id}" data-width="1920" data-height="1080">
    <div id="${id}-lt" class="lt clip" data-start="0" data-duration="${dur}">
      ${step ? `<p class="step" id="${id}-step">Step <b>${step}</b> of ${of}</p>` : ""}
      <h2 class="title" id="${id}-title">${title}</h2>
      <p class="help" id="${id}-help">${help}</p>
    </div>
    ${win}
  </div>
  <script>
    (() => {
      const root = document.querySelector('[data-composition-id="${id}"]');
      const $ = (s) => root.querySelector(s);
      const $$ = (s) => root.querySelectorAll(s);
      const cam = $("#${id}-cam"), cur = $("#${id}-cur");
      UI.words(root, "#${id}-title, #${id}-help");
      const tl = gsap.timeline({ paused: true });
      tl.set(cur, { x: ${cursorAt[0]}, y: ${cursorAt[1]} }, 0);
      ${enter
        ? `tl.fromTo("#${id}-win", { x: ${phone ? 200 : 260}, opacity: 0 }, { x: 0, opacity: 1, duration: 0.9, ease: "expo.out" }, 0);`
        : swap ? `UI.swapIn(tl, $("#${id}-content"), 0);` : ""}
      ${step ? `tl.fromTo("#${id}-step", { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.05);` : ""}
      UI.wordsIn(tl, root, "#${id}-title", ${enter ? 0.3 : 0.15});
      UI.wordsIn(tl, root, "#${id}-help", ${enter ? 0.9 : 0.75});
      const toastAt = (text, t) => { $("#${id}-toast-t").textContent = text; UI.toast(tl, $("#${id}-toast"), t); };
${script}
      tl.to("#${id}-lt", { opacity: 0, filter: "blur(8px)", duration: 0.22, ease: "power3.in" }, ${dur - 0.3});
      window.__timelines["${id}"] = tl;
    })();
  </script>
</template>
`;
  return { id, dur, html, sfx: { whoosh: enter ? [0] : [], ...sfx, whoosh: [...(enter ? [0] : []), ...(sfx.whoosh || [])] } };
}

export function intro(id, title, help, dur = 4) {
  const html = `<template>
  <style>
    #root { position: absolute; inset: 0; }
    #${id}-col { position: absolute; left: 160px; top: 0; bottom: 0; width: 1500px; display: flex; flex-direction: column; justify-content: center; }
    #${id}-logo { width: 96px; height: 96px; border-radius: 22px; margin-bottom: 44px; }
    #${id}-title { font: 700 136px/1 "Manrope"; letter-spacing: -0.035em; }
    #${id}-help { font: 400 44px/1.3 "Inter"; color: var(--muted); margin-top: 32px; }
  </style>
  <div id="root" data-composition-id="${id}" data-width="1920" data-height="1080">
    <div id="${id}-col" class="clip" data-start="0" data-duration="${dur}">
      <img id="${id}-logo" src="assets/logo-mark.png" alt="" />
      <h1 id="${id}-title">${title}</h1>
      <p id="${id}-help">${help}</p>
    </div>
  </div>
  <script>
    (() => {
      const root = document.querySelector('[data-composition-id="${id}"]');
      UI.words(root, "#${id}-help");
      const tl = gsap.timeline({ paused: true });
      // Logo and title are on screen from frame 0 (the thumbnail); the promise arrives after.
      UI.wordsIn(tl, root, "#${id}-help", 0.6, 0.08);
      tl.to("#${id}-col", { opacity: 0, filter: "blur(8px)", duration: 0.25, ease: "power3.in" }, ${dur - 0.35});
      window.__timelines["${id}"] = tl;
    })();
  </script>
</template>
`;
  return { id, dur, html, sfx: {} };
}

// Extra styles every film shares beyond the first film's head.
const EXTRA_CSS = `
      .phone { position: absolute; left: 1040px; top: 84px; width: 420px; height: 912px; border-radius: 60px; background: #18181b; box-shadow: 0 30px 60px rgba(24, 24, 27, 0.18); }
      .phone .scr { position: absolute; left: 14px; top: 14px; width: 392px; height: 884px; border-radius: 47px; background: #fff; overflow: hidden; }
      .phone .notch { position: absolute; left: 50%; top: 12px; width: 110px; height: 32px; margin-left: -55px; border-radius: 16px; background: #18181b; z-index: 40; }
      .phone .toast { left: 18px; right: 18px; bottom: 30px; justify-content: center; }
      .touch { width: 46px; height: 46px; border-radius: 50%; background: rgba(24, 24, 27, 0.18); border: 2px solid rgba(255, 255, 255, 0.85); box-shadow: 0 2px 8px rgba(24, 24, 27, 0.2); transform-origin: 50% 50%; }
      .ph-img { display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; border-radius: 10px; }
      .tgl { width: 46px; height: 28px; border-radius: 14px; background: #d4d4d8; position: relative; flex: none; }
      .tgl.on { background: var(--accent); }
      .tgl i { position: absolute; left: 3px; top: 3px; width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.15); }
      .tgl.on i { left: 21px; }
      .hd { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
      .hd .acts { display: flex; gap: 10px; }
      .pill { display: inline-block; font: 500 14px/1 "Inter"; padding: 6px 10px; border-radius: 99px; }
      .pill.amber { background: #fef3c7; color: #92400e; }
      .pill.green { background: #d1fae5; color: #065f46; }
      .pill.blue { background: #dbeafe; color: #1e40af; }
      .pill.grey { background: var(--soft); color: #3f3f46; }
      .dim { position: absolute; inset: 0; background: rgba(24, 24, 27, 0.32); opacity: 0; }
      .modal { position: absolute; background: #fff; border-radius: 16px; box-shadow: 0 30px 60px rgba(24, 24, 27, 0.25); opacity: 0; }
      .modal h4 { font: 700 22px/1.2 "Manrope"; }
      .chk { width: 26px; height: 26px; border-radius: 50%; background: var(--ink); color: #fff; font: 700 13px/26px "Inter"; text-align: center; opacity: 0; }`;

// Make moveTo aim the touch dot by its centre, the arrow by its tip.
const HEAD_PATCH = [
  [
    "tl.to(cur, { x: p.x - 7, y: p.y - 5, duration: d, ease: \"power2.inOut\" }, t);",
    "const off = cur.classList.contains(\"touch\") ? [23, 23] : [7, 5];\n          tl.to(cur, { x: p.x - off[0], y: p.y - off[1], duration: d, ease: \"power2.inOut\" }, t);",
  ],
];

const LANES = { click: [3, 7], pop: [4, 8], type: [5, 9], whoosh: [6, 10] };
const FILES = { click: ["click", "click-soft"], pop: ["pop"], type: ["typing"], whoosh: ["whoosh-short", "whoosh"] };
const LEN = { click: 0.37, pop: 0.5, whoosh: 0.57 };
const VOL = { click: 0.7, pop: 0.45, type: 0.3, whoosh: 0.4 };

export function build({ dir, name, scenes }) {
  const out = join(VIDEOS, dir);
  mkdirSync(join(out, "compositions"), { recursive: true });
  for (const f of ["assets/fonts", "assets/sfx", "assets/logo-mark.png", "hyperframes.json", "package.json", "CLAUDE.md", "AGENTS.md"]) {
    cpSync(join(SOURCE, f), join(out, f), { recursive: true });
  }
  mkdirSync(join(out, "assets/bgm"), { recursive: true });
  cpSync(join(SOURCE, "assets/bgm/4-tutorial-pop.mp3"), join(out, "assets/bgm/4-tutorial-pop.mp3"));
  const meta = JSON.parse(readFileSync(join(SOURCE, "meta.json"), "utf8"));
  if (!existsSync(join(out, "meta.json"))) writeFileSync(join(out, "meta.json"), JSON.stringify({ ...meta, id: dir, name }, null, 2));

  let head = readFileSync(join(SOURCE, "index.html"), "utf8").split("<body>")[0];
  for (const [a, b] of HEAD_PATCH) head = head.replace(a, b);
  head = head.replace("    </style>\n  </head>", EXTRA_CSS + "\n    </style>\n  </head>");

  let t = 0;
  const hosts = [];
  const sounds = [];
  for (const s of scenes) {
    hosts.push(`<div id="${s.id}" data-composition-id="${s.id}" data-composition-src="compositions/${s.id}.html" data-start="${+t.toFixed(2)}" data-duration="${s.dur}" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080"></div>`);
    writeFileSync(join(out, "compositions", s.id + ".html"), s.html);
    for (const [kind, list] of Object.entries(s.sfx || {})) {
      for (const item of list) {
        const [at, d] = Array.isArray(item) ? item : [item, LEN[kind]];
        sounds.push({ kind, start: +(t + at + (kind === "click" ? 0.03 : 0)).toFixed(2), dur: d });
      }
    }
    t += s.dur;
  }
  const total = +t.toFixed(2);
  sounds.sort((a, b) => a.start - b.start);
  const laneEnd = {};
  const count = {};
  const audio = sounds.map((s) => {
    const lane = LANES[s.kind].find((l) => (laneEnd[l] ?? -1) <= s.start) ?? LANES[s.kind][1];
    laneEnd[lane] = s.start + s.dur;
    const n = (count[s.kind] = (count[s.kind] ?? -1) + 1);
    const file = FILES[s.kind][n % FILES[s.kind].length];
    // typing.mp3 opens with 0.44 s of silence: skip it, and keep within the file.
    const fade = s.kind === "type" ? ` data-media-start="0.44" data-fade-out="0.08"` : "";
    const dur = s.kind === "type" ? Math.min(s.dur, 1.0) : s.dur;
    return `<audio id="sfx-${s.kind}-${n}" class="clip" src="assets/sfx/${file}.mp3" data-start="${s.start}" data-duration="${dur}" data-track-index="${lane}" data-volume="${VOL[s.kind]}"${fade}></audio>`;
  });

  const html = `${head}<body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${total}" data-width="1920" data-height="1080">
      <div id="bg"></div>
      ${hosts.join("\n      ")}
      <audio id="music" class="clip" src="assets/bgm/4-tutorial-pop.mp3" data-start="0" data-duration="${total}" data-track-index="2" data-volume="0.5" data-fade-in="0.8" data-fade-out="1.8"></audio>
      <!-- Sound: every effect has a cause on screen -->
      ${audio.join("\n      ")}
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`;
  writeFileSync(join(out, "index.html"), html);
  console.log(`${dir}: ${scenes.length} scenes, ${total}s, ${audio.length} sounds`);
}
