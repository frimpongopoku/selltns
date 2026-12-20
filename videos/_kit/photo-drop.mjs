import { build, intro, photo, scene, side } from "./kit.mjs";

const OF = 5;
const URL = "selltns.com/drop/amas-closet-7k2q";
const CSS = `
    .lc { margin-top: 22px; padding: 18px 20px; display: flex; align-items: center; gap: 16px; }
    .lc-l { flex: 1; min-width: 0; }
    .lc-t { font: 600 17px/1.2 "Inter"; }
    .lc-u { font: 400 16px/1.2 "Inter"; color: var(--muted); margin-top: 5px; }
    .lc-on { display: flex; align-items: center; gap: 10px; font: 500 15px/1 "Inter"; position: relative; width: 150px; }
    .lc-on span + span { position: absolute; left: 56px; opacity: 0; }
    .flt { margin-top: 22px; display: flex; gap: 8px; }
    .flt span { font: 500 15px/1 "Inter"; padding: 9px 13px; border-radius: 99px; border: 1px solid var(--line); }
    .flt span:first-child { background: var(--ink); color: #fff; border-color: var(--ink); }
    .dg { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-top: 16px; }
    .di { padding: 10px; position: relative; }
    .di .pi { height: 128px; }
    .di-n { font: 500 16px/1.2 "Inter"; margin: 10px 4px 0; }
    .di-d { font: 400 14px/1.2 "Inter"; color: var(--muted); margin: 4px 4px 2px; }
    .di .chk { position: absolute; right: 18px; top: 18px; }
    .di .ring { position: absolute; right: 18px; top: 18px; width: 26px; height: 26px; border-radius: 50%; border: 2px solid #fff; background: rgba(24, 24, 27, 0.15); }
    .badge2 { position: absolute; left: 18px; top: 18px; font: 500 13px/1 "Inter"; background: #fff; padding: 6px 9px; border-radius: 99px; }
    .badge2.red { background: #fee2e2; color: #991b1b; }
    .selbar { position: absolute; left: 50%; bottom: 26px; width: 640px; margin-left: -320px; padding: 12px 12px 12px 22px; display: flex; align-items: center; gap: 10px; box-shadow: 0 14px 34px rgba(24, 24, 27, 0.16); }
    .selbar b { flex: 1; font: 600 17px/1 "Inter"; }`;

const ITEMS = [
  ["Linen shirt", "GHS 150 · S, M, L", 0, "2 photos"],
  ["Wrap dress", "GHS 260 · M, L", 1],
  ["Straw hat", "GHS 90", 5],
  ["Kente tote", "GHS 120", 2],
  ["Silk scarf", "GHS 75", 4],
  ["Denim jacket", "GHS 340 · L", 7, "Unavailable"],
];
const linkCard = (id, { on = true } = {}) => `<div class="card lc" id="${id}-lc">
              <div class="lc-l"><div class="lc-t">Team link</div><div class="lc-u" id="${id}-u">${URL}</div></div>
              <div class="btn o" id="${id}-copy">Copy link</div>
              <div class="lc-on"><div class="tgl${on ? " on" : ""}" id="${id}-tg"><i></i></div><span id="${id}-on">Link is on</span><span id="${id}-off">Link is off</span></div>
            </div>`;
const grid = (id, only) => `<div class="flt"><span>New · ${only ? only.length : 6}</span><span>All</span></div>
            <div class="dg" data-layout-allow-overlap>${ITEMS.map((it, i) => [it, i]).filter(([, i]) => !only || only.includes(i)).map(([[n, d, t, b], i]) => `<div class="card di" id="${id}-i${i}"><div class="pi">${photo(t, 52)}</div><div class="di-n">${n}</div><div class="di-d">${d}</div>${b ? `<span class="badge2${b === "Unavailable" ? " red" : ""}">${b}</span>` : ""}<div class="ring"></div><div class="chk" id="${id}-c${i}">✓</div></div>`).join("")}</div>`;
const page = (id, body) => `${side(id, "Gallery")}
          <div class="main">
            <div class="hd"><div><div class="h1">Photo drop</div><div class="sub">Photos and details from your team land here first.</div></div></div>
            ${body}
          </div>`;
const selbar = (id, show = false) => `<div class="card selbar" data-layout-allow-occlusion data-layout-allow-overlap id="${id}-bar" style="${show ? "" : "opacity:0"}"><b>3 selected</b><div class="btn o">Add to gallery only</div><div class="btn" id="${id}-create">Create 3 products</div></div>`;

const PHONE_CSS = `
    .pd { padding: 64px 18px 0; }
    .pd-s { display: flex; align-items: center; gap: 8px; font: 600 15px/1 "Inter"; color: var(--muted); }
    .pd-s img { width: 24px; height: 24px; border-radius: 6px; }
    .pd h3 { font: 700 30px/1.1 "Manrope"; margin-top: 14px; letter-spacing: -0.02em; }
    .pd p { font: 400 16px/1.35 "Inter"; color: var(--muted); margin-top: 6px; }
    .pd .big { margin-top: 18px; height: 56px; border-radius: 14px; background: var(--ink); color: #fff; font: 600 18px/56px "Inter"; text-align: center; }
    .pp { position: absolute; width: 170px; height: 170px; opacity: 0; }
    .pp .ph-img { border-radius: 14px; }
    .pp .ring { position: absolute; right: 10px; top: 10px; width: 28px; height: 28px; border-radius: 50%; border: 2px solid #fff; background: rgba(24, 24, 27, 0.15); }
    .pp .chk { position: absolute; right: 10px; top: 10px; width: 28px; height: 28px; line-height: 28px; }
    .pp .badge2 { position: absolute; left: 10px; top: 10px; font: 500 13px/1 "Inter"; background: #fff; padding: 6px 9px; border-radius: 99px; opacity: 0; }
    .pp .cap { position: absolute; left: 4px; right: 4px; top: 178px; font: 500 15px/1.2 "Inter"; opacity: 0; }
    .gbar { position: absolute; left: 18px; right: 18px; bottom: 34px; height: 56px; border-radius: 14px; background: var(--ink); color: #fff; font: 600 18px/56px "Inter"; text-align: center; opacity: 0; }
    #pd-team-toast { top: 58px; bottom: auto; z-index: 45; }
    .sheet { position: absolute; left: 0; right: 0; bottom: 0; height: 480px; background: #fff; border-radius: 26px 26px 0 0; box-shadow: 0 -10px 40px rgba(24, 24, 27, 0.18); padding: 26px 20px; }
    .sheet h4 { font: 700 22px/1.2 "Manrope"; }
    .sheet .fld { margin-top: 18px; }
    .szs { display: flex; gap: 10px; }
    .sz { width: 64px; height: 50px; border-radius: 12px; border: 1px solid var(--line); font: 500 17px/48px "Inter"; text-align: center; }
    .sheet .big { position: absolute; left: 20px; right: 20px; bottom: 30px; height: 56px; border-radius: 14px; background: var(--ink); color: #fff; font: 600 18px/56px "Inter"; text-align: center; }`;

// Photo slots on the phone: two columns.
const SLOT = [[18, 250], [204, 250], [18, 470], [204, 470]];

const scenes = [
  intro("pd-intro", "Photo Drop", "Your team sends photos. You decide what goes live."),

  scene({
    id: "pd-link", dur: 8, step: 1, of: OF, enter: true,
    title: "Share the team link",
    help: "Gallery → <b>Photo drop</b>",
    css: CSS + `
    .empty { margin-top: 22px; height: 220px; display: flex; align-items: center; justify-content: center; font: 400 17px/1.4 "Inter"; color: var(--muted); border-style: dashed; text-align: center; }`,
    main: page("pd-link", `${linkCard("pd-link")}
            <div class="card empty">Nothing new yet.<br />Paste the team link in your team chat.</div>`),
    cursorAt: [640, 560],
    script: `
      const lc = UI.pos($("#pd-link-lc"), cam), s = 1.25;
      tl.fromTo(cam, { scale: 1, x: 0, y: 0, transformOrigin: "0px 0px" }, { scale: s, x: 540 - lc.x * s, y: 300 - lc.y * s, duration: 0.8, ease: "power2.inOut" }, 1.2);
      UI.moveTo(tl, cur, $("#pd-link-copy"), cam, 2.0);
      UI.press(tl, cur, 2.8);
      toastAt("Link copied. Anyone with it can add photos, no login.", 2.95);`,
    sfx: { click: [2.8] },
  }),

  scene({
    id: "pd-team", dur: 10, step: 2, of: OF, frame: "phone", enter: true,
    title: "Your team adds photos from their phone",
    help: "They can add photos, but they can't touch your shop.",
    css: PHONE_CSS,
    main: `<div class="pd">
              <div class="pd-s"><img src="assets/logo-mark.png" alt="" />Ama's Closet</div>
              <h3>Photo drop</h3>
              <p>Add photos of what's for sale.</p>
              <div class="big" id="pd-team-add">Add photos</div>
            </div>
            ${[0, 3, 5, 2].map((t, i) => `<div class="pp" id="pd-team-p${i}" style="left:${SLOT[i][0]}px;top:${SLOT[i][1]}px">${photo(t, 64)}<div class="ring"></div><div class="chk" id="pd-team-c${i}">✓</div>${i === 0 ? `<span class="badge2" id="pd-team-b">2 photos</span><div class="cap" id="pd-team-cap">GHS 150 · S, M, L</div>` : ""}</div>`).join("")}
            <div class="gbar" id="pd-team-group">Group</div>`,
    extra: `<div class="sheet" data-layout-allow-occlusion data-layout-allow-overlap id="pd-team-sheet">
            <h4>Item details</h4>
            <div class="fld"><div class="lbl">Price (GHS)</div><div class="inp"><span class="typed" id="pd-team-price">150</span></div></div>
            <div class="fld"><div class="lbl">Sizes</div><div class="szs">${["S", "M", "L", "XL"].map((z, i) => `<div class="sz" id="pd-team-z${i}">${z}</div>`).join("")}</div></div>
            <div class="big" id="pd-team-save">Save</div>
          </div>`,
    cursorAt: [250, 600],
    script: `
      tl.set("#pd-team-sheet", { yPercent: 105 }, 0);
      UI.moveTo(tl, cur, $("#pd-team-add"), cam, 0.7, 0.55);
      UI.press(tl, cur, 1.3);
      tl.fromTo($$(".pp"), { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.35, ease: "expo.out", stagger: 0.08 }, 1.45);
      [[0, 2.3], [1, 2.9]].forEach(([i, t]) => {
        UI.moveTo(tl, cur, $("#pd-team-p" + i), cam, t - 0.5, 0.45);
        UI.press(tl, cur, t);
        UI.pop(tl, $("#pd-team-c" + i), t + 0.06);
      });
      UI.pop(tl, $("#pd-team-group"), 3.0);
      UI.moveTo(tl, cur, $("#pd-team-group"), cam, 3.15, 0.5);
      UI.press(tl, cur, 3.75);
      tl.to("#pd-team-group", { opacity: 0, duration: 0.15 }, 3.85);
      tl.to(["#pd-team-c0", "#pd-team-c1"], { opacity: 0, duration: 0.15 }, 3.85);
      tl.to("#pd-team-p1", { opacity: 0, scale: 0.9, duration: 0.2, ease: "power3.in" }, 3.85);
      tl.to("#pd-team-p2", { x: 186, y: -220, duration: 0.5, ease: "power2.inOut" }, 4.0);
      tl.to("#pd-team-p3", { x: -186, y: 0, duration: 0.5, ease: "power2.inOut" }, 4.05);
      UI.pop(tl, $("#pd-team-b"), 4.0);
      toastAt("Grouped into one product with 2 photos", 3.95);
      tl.to("#pd-team-toast", { opacity: 0, duration: 0.2 }, 6.7);
      UI.moveTo(tl, cur, $("#pd-team-p0"), cam, 4.6, 0.5);
      UI.press(tl, cur, 5.2);
      tl.to("#pd-team-sheet", { yPercent: 0, duration: 0.55, ease: "expo.out" }, 5.3);
      UI.type(tl, $("#pd-team-price"), 6.0);
      [0, 1, 2].forEach((i) => {
        const t = 6.6 + i * 0.45;
        UI.moveTo(tl, cur, $("#pd-team-z" + i), cam, t - 0.35, 0.3);
        UI.press(tl, cur, t);
        tl.to("#pd-team-z" + i, { backgroundColor: "#18181b", color: "#ffffff", borderColor: "#18181b", duration: 0.15 }, t + 0.05);
      });
      UI.moveTo(tl, cur, $("#pd-team-save"), cam, 7.75, 0.45);
      UI.press(tl, cur, 8.3);
      tl.to("#pd-team-sheet", { yPercent: 105, duration: 0.35, ease: "power3.in" }, 8.4);
      UI.pop(tl, $("#pd-team-cap"), 8.8);`,
    sfx: { click: [1.3, 2.3, 2.9, 3.75, 5.2, 6.6, 7.05, 7.5, 8.3], pop: [1.45, 4.0, 8.8], type: [[6.0, 0.2]], whoosh: [5.3] },
  }),

  scene({
    id: "pd-review", dur: 8.5, step: 3, of: OF, enter: true,
    title: "Review what came in",
    help: "Nothing goes live until you say so.",
    css: CSS,
    main: page("pd-review", `${linkCard("pd-review")}
            ${grid("pd-review")}`),
    extra: selbar("pd-review"),
    cursorAt: [640, 600],
    script: `
      [[0, 1.6], [1, 2.2], [3, 2.8]].forEach(([i, t]) => {
        UI.moveTo(tl, cur, $("#pd-review-i" + i + " .pi"), cam, t - 0.55, 0.5);
        UI.press(tl, cur, t);
        UI.pop(tl, $("#pd-review-c" + i), t + 0.06);
      });
      UI.toast(tl, $("#pd-review-bar"), 2.95);`,
    sfx: { click: [1.6, 2.2, 2.8], pop: [2.95] },
  }),

  scene({
    id: "pd-create", dur: 9, step: 4, of: OF,
    title: "Create products in one go",
    help: "They open in the <b>Add several</b> sheet, already filled in.",
    css: CSS + `
    #pd-create-content .chk.on { opacity: 1; }
    .modal { left: 110px; top: 60px; width: 860px; height: 600px; padding: 26px; }
    .modal .sub { margin-top: 6px; }
    .rw { display: grid; grid-template-columns: 64px 1fr 120px 110px 150px; gap: 14px; align-items: center; padding: 12px 0; border-top: 1px solid var(--line); }
    .rw:first-of-type { margin-top: 18px; }
    .rw > div:first-child { height: 64px; }
    .rh { font: 500 14px/1 "Inter"; color: var(--muted); border-top: 0; padding-bottom: 4px; }
    .ok2 { font: 500 15px/1 "Inter"; color: #047857; }
    .zz { font: 400 15px/1 "Inter"; color: #3f3f46; }
    .modal .btn { position: absolute; right: 26px; bottom: 24px; }`,
    main: page("pd-create", `${linkCard("pd-create")}
            ${grid("pd-create").replace(/class="chk" id="pd-create-c([013])"/g, 'class="chk on" id="pd-create-c$1"')}`),
    extra: `${selbar("pd-create", true)}
          <div class="dim" data-layout-allow-occlusion data-layout-allow-overlap id="pd-create-dim"></div>
          <div class="modal" data-layout-allow-occlusion data-layout-allow-overlap id="pd-create-modal">
            <h4>Add several products</h4>
            <div class="sub">Prices and sizes come from your team. Add names and check them over.</div>
            <div class="rw rh"><div></div><div>Name</div><div>Price (GHS)</div><div>Sizes</div><div>Stock</div></div>
            ${[["Linen shirt", "150.00", "S, M, L", 0], ["Wrap dress", "260.00", "M, L", 1], ["Kente tote", "120.00", "None", 2]].map(([n, p, z, t], i) => `<div class="rw"><div>${photo(t, 34)}</div><div class="inp"><span class="typed" id="pd-create-n${i}">${n}</span></div><div class="inp">${p}</div><div class="zz">${z}</div><div class="ok2">Always in stock</div></div>`).join("")}
            <div class="btn" id="pd-create-go">Create 3 products</div>
          </div>`,
    cursorAt: [640, 600],
    script: `
      UI.moveTo(tl, cur, $("#pd-create-create"), cam, 0.4, 0.6);
      UI.press(tl, cur, 1.1);
      tl.fromTo("#pd-create-dim", { opacity: 0 }, { opacity: 1, duration: 0.25 }, 1.2);
      UI.pop(tl, $("#pd-create-modal"), 1.2);
      [0, 1, 2].forEach((i) => UI.type(tl, $("#pd-create-n" + i), 1.8 + i * 0.65, 0.045));
      UI.moveTo(tl, cur, $("#pd-create-go"), cam, 3.9, 0.6);
      UI.press(tl, cur, 4.6);
      tl.to(["#pd-create-modal", "#pd-create-dim", "#pd-create-bar"], { opacity: 0, duration: 0.18, ease: "power3.in" }, 4.7);
      tl.to(["#pd-create-i0", "#pd-create-i1", "#pd-create-i3"], { opacity: 0, scale: 0.95, duration: 0.25, ease: "power3.in", stagger: 0.05 }, 4.9);
      toastAt("3 products created. They're live in your shop.", 5.0);
      // What's left closes the gaps.
      const it = (i) => $("#pd-create-i" + i);
      [[2, 0], [4, 1], [5, 2]].forEach(([from, to], k) => tl.to(it(from), { x: it(to).offsetLeft - it(from).offsetLeft, y: it(to).offsetTop - it(from).offsetTop, duration: 0.5, ease: "power2.inOut" }, 5.25 + k * 0.05));`,
    sfx: { click: [1.1, 4.6], type: [[1.8, 1.9]] },
  }),

  scene({
    id: "pd-off", dur: 6.5, step: 5, of: OF,
    title: "Switch the link off when you're done",
    help: "Turn it back on any time.",
    css: CSS,
    main: page("pd-off", `${linkCard("pd-off")}
            ${grid("pd-off", [2, 4, 5])}`),
    cursorAt: [640, 600],
    script: `
      const lc = UI.pos($("#pd-off-lc"), cam), s = 1.25;
      tl.fromTo(cam, { scale: 1, x: 0, y: 0, transformOrigin: "0px 0px" }, { scale: s, x: 540 - lc.x * s, y: 300 - lc.y * s, duration: 0.8, ease: "power2.inOut" }, 0.3);
      UI.moveTo(tl, cur, $("#pd-off-tg"), cam, 1.0, 0.6);
      UI.press(tl, cur, 1.8);
      tl.to("#pd-off-tg", { backgroundColor: "#d4d4d8", duration: 0.2 }, 1.85).to("#pd-off-tg i", { x: -18, duration: 0.2, ease: "power2.out" }, 1.85);
      tl.to("#pd-off-on", { opacity: 0, duration: 0.12 }, 1.9).to("#pd-off-off", { opacity: 1, duration: 0.12 }, 1.95);
      tl.to("#pd-off-u", { opacity: 0.4, duration: 0.2 }, 1.9);
      toastAt("Team link is off. It won't open until you turn it back on.", 2.0);`,
    sfx: { click: [1.8] },
  }),

  scene({
    id: "pd-outro", dur: 4,
    title: "Your team shoots. You approve.",
    help: "Every guide lives at <b>selltns.com/help/guides</b>",
    css: CSS + `
    .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-top: 24px; }
    .pc { padding: 10px; }
    .pc .pi { height: 150px; }
    .pc-n { font: 500 16px/1.2 "Inter"; margin: 10px 4px 0; }
    .pc-p { font: 400 15px/1.2 "Inter"; color: var(--muted); margin: 4px; display: flex; justify-content: space-between; }
    .pc-p span { color: #047857; }`,
    main: `${side("pd-outro", "Products")}
          <div class="main">
            <div class="hd"><div><div class="h1">Products</div><div class="sub">Everything customers can order.</div></div></div>
            <div class="grid">${[["Linen shirt", "150.00", 0], ["Wrap dress", "260.00", 1], ["Kente tote", "120.00", 2]].map(([n, p, t]) => `<div class="card pc"><div class="pi">${photo(t, 56)}</div><div class="pc-n">${n}</div><div class="pc-p">GHS ${p}<span>In stock</span></div></div>`).join("")}</div>
          </div>`,
    script: `tl.set(cur, { opacity: 0 }, 0);`,
  }),
];

build({ dir: "photo-drop", name: "Photo Drop", scenes });
