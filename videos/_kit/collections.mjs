import { build, intro, photo, scene, side } from "./kit.mjs";
import { ADMIN_CSS, closeModal, dimModal, openModal } from "./admin.mjs";
import { PHONE_CSS, shopHeader } from "./shop.mjs";

const OF = 3;
const CSS = ADMIN_CSS + `
    .cf { margin-top: 20px; padding: 22px 24px; display: flex; gap: 24px; }
    .cf .fld:first-child { margin-top: 0; }
    .cvr { width: 200px; height: 200px; flex: none; border-radius: 14px; border: 1.5px dashed #d4d4d8; position: relative; display: flex; align-items: center; justify-content: center; font: 400 15px/1 "Inter"; color: var(--muted); }
    .cvr .ph-img { position: absolute; inset: -1.5px; width: auto; height: auto; border-radius: 14px; }
    .cf .flds { flex: 1; }
    .ta { height: 84px; line-height: 1.45; padding-top: 12px; white-space: normal; }
    .modal { width: 640px; top: 60px; left: 230px; }
    .pg { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-top: 18px; }
    .pg > div { height: 120px; position: relative; border-radius: 12px; overflow: hidden; }
    .pg .chk { position: absolute; right: 8px; top: 8px; }
    .items { margin-top: 20px; padding: 6px 20px; }
    .itm { display: flex; align-items: center; gap: 14px; padding: 12px 0; border-top: 1px solid var(--line); font: 500 16px/1.2 "Inter"; }
    .itm:first-child { border-top: 0; }
    .itm > div:first-child { width: 50px; height: 50px; flex: none; }
    .itm .nm { flex: 1; }
    .arr { display: flex; gap: 8px; color: var(--muted); }
    .arr i { width: 32px; height: 32px; border: 1px solid var(--line); border-radius: 8px; text-align: center; font: 400 16px/30px "Inter"; font-style: normal; }
    .liv { margin-top: 20px; padding: 20px 24px; display: flex; align-items: center; gap: 16px; font: 400 16px/1.3 "Inter"; color: #3f3f46; }
    .liv b { display: block; color: var(--ink); font: 600 17px/1.3 "Inter"; }
    .liv > div:first-child { flex: 1; }`;
const head = (sub = "Themed sets, each with its own page.") => `<div class="hd"><div><div class="h1">Eid edit</div><div class="sub">${sub}</div></div></div>`;
const NAMES = ["Linen shirt", "Wrap dress", "Kente tote", "Straw hat"];
const item = (i, id = "") => `<div class="itm"${id ? ` id="${id}"` : ""}><div>${photo(i, 24)}</div><div class="nm">${NAMES[i]}</div><div class="arr"><i id="${id}-up">↑</i><i>↓</i></div></div>`;

const scenes = [
  intro("co-intro", "Collections", "Themed sets like New arrivals or Eid edit."),

  scene({
    id: "co-new", dur: 10, step: 1, of: OF, enter: true, url: "selltns.com/admin/collections/new",
    title: "Create a collection",
    help: "Give it a title, a cover photo and a short description.",
    css: CSS,
    main: `${side("co-new", "Collections")}
          <div class="main"><div class="hd"><div><div class="h1">New collection</div><div class="sub">Themed sets, each with its own page.</div></div><div class="acts"><div class="btn" id="co-new-save">Create collection</div></div></div>
            <div class="card cf">
              <div class="cvr" id="co-new-cvr">Cover image<div id="co-new-img" style="position:absolute;inset:0;opacity:0">${photo(1, 90)}</div></div>
              <div class="flds">
                <div class="fld"><div class="lbl">Title</div><div class="inp" id="co-new-tb"><span class="typed" id="co-new-title">Eid edit</span></div></div>
                <div class="fld"><div class="lbl">Description</div><div class="inp ta" id="co-new-db"><span class="typed" id="co-new-desc">Flowing pieces for Eid, in soft colours.</span></div></div>
              </div>
            </div>
          </div>`,
    cursorAt: [600, 500],
    script: `
      UI.moveTo(tl, cur, $("#co-new-cvr"), cam, 0.9, 0.6);
      UI.press(tl, cur, 1.6);
      tl.set("#co-new-img", { opacity: 1 }, 1.75);
      UI.pop(tl, $("#co-new-img"), 1.75);
      UI.moveTo(tl, cur, $("#co-new-tb"), cam, 2.5, 0.5);
      UI.press(tl, cur, 3.1);
      UI.type(tl, $("#co-new-title"), 3.25);
      UI.moveTo(tl, cur, $("#co-new-db"), cam, 4.2, 0.4);
      UI.press(tl, cur, 4.7);
      UI.type(tl, $("#co-new-desc"), 4.85);
      UI.moveTo(tl, cur, $("#co-new-save"), cam, 6.2, 0.5);
      UI.press(tl, cur, 6.9);
      toastAt("Collection created", 7.05);`,
    sfx: { click: [1.6, 3.1, 4.7, 6.9], type: [[3.25, 0.8], [4.85, 1.0]], pop: [1.75] },
  }),

  scene({
    id: "co-add", dur: 11, step: 2, of: OF, url: "selltns.com/admin/collections",
    title: "Add products and set their order",
    help: "Pick from your catalog, then use the arrows to arrange them.",
    css: CSS,
    main: `${side("co-add", "Collections")}
          <div class="main">${head()}
            <div class="hd" style="margin-top:22px"><div class="lbl" style="margin:12px 0 0">Products in this collection</div><div class="btn o" id="co-add-btn">Add products</div></div>
            <div class="card items" id="co-add-items" style="opacity:0">
              <div id="co-add-a">${item(0)}</div><div id="co-add-b">${item(1)}</div><div id="co-add-c">${item(2, "co-add-c2")}</div>
            </div>
          </div>`,
    extra: dimModal("co-add", `<h4>Add products</h4><div class="sub">Tap the ones you want in this collection.</div>
            <div class="pg">${[0, 1, 2, 3].map((i) => `<div id="co-add-p${i}">${photo(i, 46)}${i < 3 ? `<div class="chk" id="co-add-k${i}">✓</div>` : ""}</div>`).join("")}</div>
            <div class="foot"><div class="btn" id="co-add-go">Add 3 products</div></div>`),
    cursorAt: [600, 500],
    script: `
      UI.moveTo(tl, cur, $("#co-add-btn"), cam, 0.8, 0.6);
      UI.press(tl, cur, 1.5);
      ${openModal("co-add", 1.65)}
      ${[0, 1, 2].map((i) => `UI.moveTo(tl, cur, $("#co-add-p${i}"), cam, ${2.3 + i * 0.7}, 0.4);
      UI.press(tl, cur, ${2.75 + i * 0.7});
      UI.pop(tl, $("#co-add-k${i}"), ${2.8 + i * 0.7});`).join("\n      ")}
      UI.moveTo(tl, cur, $("#co-add-go"), cam, 4.7, 0.5);
      UI.press(tl, cur, 5.3);
      ${closeModal("co-add", 5.45)}
      tl.to("#co-add-items", { opacity: 1, duration: 0.25 }, 5.6);
      UI.moveTo(tl, cur, $("#co-add-c2-up"), cam, 6.4, 0.6);
      UI.press(tl, cur, 7.2);
      tl.to("#co-add-c", { y: -75, duration: 0.35, ease: "power2.inOut" }, 7.3);
      tl.to("#co-add-b", { y: 75, duration: 0.35, ease: "power2.inOut" }, 7.3);`,
    sfx: { click: [1.5, 2.75, 3.45, 4.15, 5.3, 7.2], pop: [1.65, 2.8, 3.5, 4.2] },
  }),

  scene({
    id: "co-live", dur: 8.5, step: 3, of: OF, url: "selltns.com/admin/collections",
    title: "Turn it on and share it",
    help: "Every collection has its own link and flyer.",
    css: CSS,
    main: `${side("co-live", "Collections")}
          <div class="main">${head()}
            <div class="card liv"><div><b>Live</b>Show this collection on your storefront.</div><div class="tgl" id="co-live-tgl"><i id="co-live-k"></i></div></div>
            <div class="card liv"><div><b>Share</b>selltns.com/amas-closet/collections/eid-edit</div><div class="btn o" id="co-live-copy">Copy link</div></div>
          </div>`,
    cursorAt: [600, 500],
    script: `
      UI.moveTo(tl, cur, $("#co-live-tgl"), cam, 0.9, 0.6);
      UI.press(tl, cur, 1.6);
      tl.to("#co-live-tgl", { backgroundColor: "#0f9f6e", duration: 0.2 }, 1.65);
      tl.fromTo("#co-live-k", { x: 0 }, { x: 18, duration: 0.2, ease: "power2.out" }, 1.65);
      UI.moveTo(tl, cur, $("#co-live-copy"), cam, 2.6, 0.6);
      UI.press(tl, cur, 3.4);
      toastAt("Link copied", 3.55);`,
    sfx: { click: [1.6, 3.4] },
  }),

  scene({
    id: "co-outro", dur: 5, frame: "phone", enter: true,
    title: "Your collection has its own page.",
    help: "Every guide lives at <b>selltns.com/help/guides</b>",
    css: PHONE_CSS + `.cg { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 16px; } .cg > div { height: 160px; border-radius: 12px; overflow: hidden; } .cg span { display: block; font: 500 14px/1.2 "Inter"; margin-top: 6px; }`,
    main: `${shopHeader}
            <div class="pb"><h3>Eid edit</h3><p class="p16" style="margin-top:8px">Flowing pieces for Eid, in soft colours.</p>
              <div class="cg">${[0, 2, 1].map((i) => `<div>${photo(i, 50)}</div>`).join("")}</div>
            </div>`,
    script: `tl.set(cur, { opacity: 0 }, 0);`,
  }),
];

build({ dir: "collections", name: "Group products into collections", scenes });
