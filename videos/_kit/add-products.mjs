import { build, intro, photo, scene, side } from "./kit.mjs";

const OF = 5;
const CSS = `
    .empty { margin-top: 24px; height: 180px; display: flex; align-items: center; justify-content: center; font: 400 17px/1 "Inter"; color: var(--muted); border-style: dashed; }
    .nf { position: absolute; left: 40px; right: 40px; top: 124px; padding: 24px; height: 560px; display: flex; gap: 26px; }
    .cov { width: 230px; flex: none; }
    .slot { width: 230px; height: 230px; border-radius: 14px; border: 1.5px dashed #d4d4d8; position: relative; display: flex; align-items: center; justify-content: center; font: 400 16px/1 "Inter"; color: var(--muted); }
    .slot .ph-img { position: absolute; inset: -1.5px; width: auto; height: auto; border-radius: 14px; }
    .tag { position: absolute; left: 10px; top: 10px; font: 500 13px/1 "Inter"; background: #fff; padding: 6px 9px; border-radius: 99px; }
    .thumbs { display: flex; gap: 10px; margin-top: 10px; }
    .thumbs > div { width: 70px; height: 70px; }
    .flds { flex: 1; }
    .flds .fld:first-child { margin-top: 0; }
    .fld { margin-top: 18px; }
    .money { display: flex; align-items: center; gap: 8px; }
    .money b { font-weight: 500; color: var(--muted); }
    .prev { margin-top: 14px; font: 400 16px/1 "Inter"; color: var(--muted); display: flex; gap: 10px; align-items: center; opacity: 0; }
    .prev s { color: #a1a1aa; }
    .prev b { color: var(--ink); font-weight: 600; }
    .save { position: absolute; right: 24px; bottom: 24px; }
    .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-top: 24px; }
    .pc { padding: 10px; }
    .pc .pi { height: 150px; }
    .pc-n { font: 500 16px/1.2 "Inter"; margin: 10px 4px 0; }
    .pc-p { font: 400 15px/1.2 "Inter"; color: var(--muted); margin: 4px; display: flex; justify-content: space-between; }
    .pc-p span { color: #047857; }
    .opt { position: absolute; left: 40px; right: 40px; top: 124px; }
    .orow { padding: 22px 24px; border-top: 1px solid var(--line); }
    .orow:first-child { border-top: 0; }
    .orow-h { display: flex; align-items: center; gap: 16px; }
    .orow-t { font: 600 18px/1.2 "Inter"; }
    .orow-d { font: 400 15px/1.3 "Inter"; color: var(--muted); margin-top: 4px; }
    .orow-h > div:first-child { flex: 1; }
    .chips { display: flex; gap: 10px; margin-top: 16px; min-height: 44px; }
    .chip { font: 500 16px/1 "Inter"; padding: 13px 18px; border: 1px solid var(--line); border-radius: 10px; display: flex; align-items: center; gap: 8px; opacity: 0; }
    .chip i { width: 14px; height: 14px; border-radius: 50%; display: block; border: 1px solid rgba(0, 0, 0, 0.1); }
    .note { display: flex; gap: 12px; align-items: center; font: 400 16px/1.3 "Inter"; color: #3f3f46; margin-top: 14px; opacity: 0; }
    .note span { width: 28px; height: 28px; border-radius: 8px; background: var(--soft); text-align: center; font: 600 15px/28px "Inter"; flex: none; }`;

const header = (id, acts = true) => `<div class="hd"><div><div class="h1">Products</div><div class="sub">Everything customers can order.</div></div>${acts ? `<div class="acts"><div class="btn o" id="${id}-several">Add several</div><div class="btn" id="${id}-new">New product</div></div>` : ""}</div>`;
const form = (id, { filled = false, photos = false } = {}) => `<div class="card nf" id="${id}-form">
              <div class="cov">
                <div class="slot" id="${id}-slot">Add photos${photos ? `${photo(0, 110)}<span class="tag">Cover</span>` : `<div id="${id}-cover" style="position:absolute;inset:-1.5px;opacity:0">${photo(0, 110)}<span class="tag">Cover</span></div>`}</div>
                <div class="thumbs" id="${id}-thumbs" style="${photos ? "" : "opacity:0"}"><div>${photo(1, 34)}</div><div>${photo(5, 34)}</div></div>
              </div>
              <div class="flds">
                <div class="fld"><div class="lbl">Name</div><div class="inp"><span class="typed" id="${id}-name">Linen shirt</span></div></div>
                <div class="fld"><div class="lbl">Price</div><div class="inp money"><b>GHS</b><span class="typed" id="${id}-price">180.00</span></div></div>
                <div class="fld"><div class="lbl">Sale price (optional)</div><div class="inp money" id="${id}-salebox"><b>GHS</b><span class="typed" id="${id}-sale">${filled ? "150.00" : "150.00"}</span></div></div>
                <div class="prev" id="${id}-prev" style="${filled ? "opacity:1" : ""}">Customers see <s>GHS 180.00</s> <b>GHS 150.00</b></div>
              </div>
              <div class="btn save" id="${id}-save">Save product</div>
            </div>`;
const cards = (n, start = 0) => Array.from({ length: n }, (_, i) => {
  const items = [["Linen shirt", "150.00"], ["Wrap dress", "260.00"], ["Kente tote", "120.00"], ["Straw hat", "90.00"], ["Silk scarf", "75.00"]];
  const [nm, pr] = items[(i + start) % items.length];
  return `<div class="card pc" data-i="${i}"><div class="pi">${photo(i + start, 56)}</div><div class="pc-n">${nm}</div><div class="pc-p">GHS ${pr}<span>In stock</span></div></div>`;
}).join("");

const scenes = [
  intro("ap-intro", "Add your products", "One at a time, or several at once."),

  scene({
    id: "ap-new", dur: 8.5, step: 1, of: OF, enter: true,
    title: "Start a new product",
    help: "Products → <b>New product</b>",
    css: CSS,
    main: `${side("ap-new", "Products")}
          <div class="main">
            ${header("ap-new")}
            <div class="card empty" id="ap-new-empty">No products yet</div>
            ${form("ap-new")}
          </div>`,
    cursorAt: [600, 520],
    script: `
      tl.set("#ap-new-form", { opacity: 0 }, 0);
      UI.moveTo(tl, cur, $("#ap-new-new"), cam, 0.9);
      UI.press(tl, cur, 1.6);
      tl.to("#ap-new-empty", { opacity: 0, duration: 0.15 }, 1.7);
      UI.pop(tl, $("#ap-new-form"), 1.75);
      UI.type(tl, $("#ap-new-name"), 2.3);
      UI.type(tl, $("#ap-new-price"), 3.2);
      UI.moveTo(tl, cur, $("#ap-new-salebox"), cam, 3.6, 0.55);
      UI.press(tl, cur, 4.2);
      UI.type(tl, $("#ap-new-sale"), 4.35);
      UI.pop(tl, $("#ap-new-prev"), 5.0);`,
    sfx: { click: [1.6, 4.2], type: [[2.3, 0.73], [3.2, 0.4], [4.35, 0.4]], pop: [5.0] },
  }),

  scene({
    id: "ap-photos", dur: 8.5, step: 2, of: OF,
    title: "Pick photos from your Gallery",
    help: "The first photo is the cover.",
    css: CSS + `
    .modal { left: 170px; top: 60px; width: 740px; height: 620px; padding: 26px; }
    .pg { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-top: 20px; }
    .pg > div { height: 150px; position: relative; }
    .pg .chk { position: absolute; right: 8px; top: 8px; }
    .modal .btn { position: absolute; right: 26px; bottom: 24px; }
    .modal .sub { margin-top: 6px; }`,
    main: `${side("ap-photos", "Products")}
          <div class="main">
            ${header("ap-photos")}
            ${form("ap-photos", { filled: true })}
          </div>`,
    extra: `<div class="dim" data-layout-allow-occlusion data-layout-allow-overlap id="ap-photos-dim"></div>
          <div class="modal" data-layout-allow-occlusion data-layout-allow-overlap id="ap-photos-modal">
            <h4>Choose from Gallery</h4>
            <div class="sub">Photos you've uploaded before are ready to reuse.</div>
            <div class="pg">${[0, 3, 1, 4, 5, 6, 2, 7].map((t, i) => `<div id="ap-photos-g${i}">${photo(t, 56)}<div class="chk" id="ap-photos-c${i}">${{ 0: 1, 4: 2, 2: 3 }[i] ?? ""}</div></div>`).join("")}</div>
            <div class="btn" id="ap-photos-add">Add 3 photos</div>
          </div>`,
    cursorAt: [700, 600],
    script: `
      UI.moveTo(tl, cur, $("#ap-photos-slot"), cam, 0.7);
      UI.press(tl, cur, 1.4);
      tl.fromTo("#ap-photos-dim", { opacity: 0 }, { opacity: 1, duration: 0.25 }, 1.5);
      UI.pop(tl, $("#ap-photos-modal"), 1.5);
      [[0, 2.4], [4, 3.1], [2, 3.8]].forEach(([i, t]) => {
        UI.moveTo(tl, cur, $("#ap-photos-g" + i), cam, t - 0.6, 0.55);
        UI.press(tl, cur, t);
        UI.pop(tl, $("#ap-photos-c" + i), t + 0.08);
      });
      UI.moveTo(tl, cur, $("#ap-photos-add"), cam, 4.1, 0.55);
      UI.press(tl, cur, 4.75);
      tl.to(["#ap-photos-modal", "#ap-photos-dim"], { opacity: 0, duration: 0.18, ease: "power3.in" }, 4.85);
      UI.pop(tl, $("#ap-photos-cover"), 5.0);
      UI.pop(tl, $("#ap-photos-thumbs"), 5.15);`,
    sfx: { click: [1.4, 2.4, 3.1, 3.8, 4.75], pop: [2.48, 3.18, 3.88, 5.0] },
  }),

  scene({
    id: "ap-opts", dur: 7.5, step: 3, of: OF,
    title: "Sizes and colours, only if needed",
    help: "Turn them on when customers must choose one.",
    css: CSS,
    main: `${side("ap-opts", "Products")}
          <div class="main">
            <div class="hd"><div><div class="h1">Linen shirt</div><div class="sub">Options customers choose from.</div></div></div>
            <div class="card opt">
              <div class="orow">
                <div class="orow-h"><div><div class="orow-t">Sizes</div><div class="orow-d">Customers pick a size when they order.</div></div><div class="tgl" id="ap-opts-t1"><i></i></div></div>
                <div class="chips">${["S", "M", "L", "XL"].map((s) => `<div class="chip sz">${s}</div>`).join("")}</div>
              </div>
              <div class="orow">
                <div class="orow-h"><div><div class="orow-t">Colours</div><div class="orow-d">Customers pick a colour when they order.</div></div><div class="tgl" id="ap-opts-t2"><i></i></div></div>
                <div class="chips">${[["Cream", "#efe6d2"], ["Navy", "#1e3a5f"], ["Olive", "#6b7a3a"]].map(([n, c]) => `<div class="chip cl"><i style="background:${c}"></i>${n}</div>`).join("")}</div>
              </div>
            </div>
          </div>`,
    cursorAt: [600, 560],
    script: `
      [["#ap-opts-t1", 1.3, ".sz"], ["#ap-opts-t2", 3.4, ".cl"]].forEach(([t, at, chips]) => {
        UI.moveTo(tl, cur, $(t), cam, at - 0.7, 0.6);
        UI.press(tl, cur, at);
        tl.to(t, { backgroundColor: "#0f9f6e", duration: 0.2 }, at + 0.05).to(t + " i", { x: 18, duration: 0.2, ease: "power2.out" }, at + 0.05);
        tl.fromTo($$(chips), { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.35, ease: "expo.out", stagger: 0.07 }, at + 0.25);
      });`,
    sfx: { click: [1.3, 3.4], pop: [1.55, 3.65] },
  }),

  scene({
    id: "ap-stock", dur: 8.5, step: 4, of: OF,
    title: "Always in stock, or counted",
    help: "Turn it off and Selltns counts for you.",
    css: CSS,
    main: `${side("ap-stock", "Products")}
          <div class="main">
            <div class="hd"><div><div class="h1">Linen shirt</div><div class="sub">Stock</div></div></div>
            <div class="card opt">
              <div class="orow">
                <div class="orow-h"><div><div class="orow-t">Always in stock</div><div class="orow-d">On for every new product. Customers can always order it.</div></div><div class="tgl on" id="ap-stock-t"><i></i></div></div>
                <div class="fld" id="ap-stock-count" style="opacity:0"><div class="lbl">How many do you have?</div><div class="inp" style="width:220px"><span class="typed" id="ap-stock-n">12</span></div></div>
                <div class="note" id="ap-stock-n1"><span>−</span>Stock comes off when you confirm an order.</div>
                <div class="note" id="ap-stock-n2"><span>+</span>Cancelling a confirmed order puts it back.</div>
              </div>
            </div>
          </div>`,
    cursorAt: [600, 560],
    script: `
      // Frame the stock card: its left edge near the window's, sidebar out of shot.
      const card = $("#ap-stock-content .opt"), s = 1.2;
      const cx = card.offsetLeft + card.offsetParent.offsetLeft, cy = card.offsetTop;
      tl.fromTo(cam, { scale: 1, x: 0, y: 0, transformOrigin: "0px 0px" }, { scale: s, x: 40 - cx * s, y: 70 - cy * s, duration: 0.7, ease: "power2.inOut" }, 0.5);
      UI.moveTo(tl, cur, $("#ap-stock-t"), cam, 1.1, 0.6);
      UI.press(tl, cur, 1.9);
      tl.to("#ap-stock-t", { backgroundColor: "#d4d4d8", duration: 0.2 }, 1.95).to("#ap-stock-t i", { x: -18, duration: 0.2, ease: "power2.out" }, 1.95);
      UI.pop(tl, $("#ap-stock-count"), 2.15);
      UI.type(tl, $("#ap-stock-n"), 2.8);
      UI.pop(tl, $("#ap-stock-n1"), 3.5);
      UI.pop(tl, $("#ap-stock-n2"), 4.1);`,
    sfx: { click: [1.9], type: [[2.8, 0.2]], pop: [2.15, 3.5, 4.1] },
  }),

  scene({
    id: "ap-several", dur: 9, step: 5, of: OF,
    title: "Add several at once",
    help: "Products → <b>Add several</b>",
    css: CSS + `
    .modal { left: 110px; top: 40px; width: 860px; height: 660px; padding: 26px; }
    .modal .sub { margin-top: 6px; }
    .rw { display: grid; grid-template-columns: 64px 1fr 170px 150px; gap: 14px; align-items: center; padding: 12px 0; border-top: 1px solid var(--line); }
    .rw:first-of-type { margin-top: 18px; }
    .rw > div:first-child { height: 64px; }
    .rh { font: 500 14px/1 "Inter"; color: var(--muted); border-top: 0; padding-bottom: 4px; }
    .ok2 { font: 500 15px/1 "Inter"; color: #047857; }
    .modal .btn { position: absolute; right: 26px; bottom: 24px; }
    #ap-several-grid .pc { opacity: 0; }`,
    main: `${side("ap-several", "Products")}
          <div class="main">
            ${header("ap-several")}
            <div class="grid" id="ap-several-grid">${cards(1)}${cards(4, 1)}</div>
          </div>`,
    extra: `<div class="dim" data-layout-allow-occlusion data-layout-allow-overlap id="ap-several-dim"></div>
          <div class="modal" data-layout-allow-occlusion data-layout-allow-overlap id="ap-several-modal">
            <h4>Add several products</h4>
            <div class="sub">One row per product. Fill them in, then create them together.</div>
            <div class="rw rh"><div></div><div>Name</div><div>Price (GHS)</div><div>Stock</div></div>
            ${[["Wrap dress", "260.00"], ["Kente tote", "120.00"], ["Straw hat", "90.00"], ["Silk scarf", "75.00"]].map(([n, p], i) => `<div class="rw"><div>${photo(i + 1, 34)}</div><div class="inp"><span class="typed" id="ap-several-n${i}">${n}</span></div><div class="inp"><span class="typed" id="ap-several-p${i}">${p}</span></div><div class="ok2">Always in stock</div></div>`).join("")}
            <div class="btn" id="ap-several-go">Create 4 products</div>
          </div>`,
    cursorAt: [700, 560],
    script: `
      tl.set($$("#ap-several-grid .pc")[0], { opacity: 1 }, 0);
      UI.moveTo(tl, cur, $("#ap-several-several"), cam, 0.6);
      UI.press(tl, cur, 1.3);
      tl.fromTo("#ap-several-dim", { opacity: 0 }, { opacity: 1, duration: 0.25 }, 1.4);
      UI.pop(tl, $("#ap-several-modal"), 1.4);
      [0, 1, 2, 3].forEach((i) => {
        UI.type(tl, $("#ap-several-n" + i), 1.9 + i * 0.6, 0.04);
        UI.type(tl, $("#ap-several-p" + i), 2.25 + i * 0.6, 0.04);
      });
      UI.moveTo(tl, cur, $("#ap-several-go"), cam, 4.4, 0.6);
      UI.press(tl, cur, 5.1);
      tl.to(["#ap-several-modal", "#ap-several-dim"], { opacity: 0, duration: 0.18, ease: "power3.in" }, 5.2);
      tl.fromTo([...$$("#ap-several-grid .pc")].slice(1), { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.35, ease: "expo.out", stagger: 0.08 }, 5.35);
      toastAt("4 products created", 5.5);`,
    sfx: { click: [1.3, 5.1], type: [[1.9, 2.6]], pop: [5.35] },
  }),

  scene({
    id: "ap-outro", dur: 4,
    title: "Photos, a price, and you're live.",
    help: "Every guide lives at <b>selltns.com/help/guides</b>",
    css: CSS,
    main: `${side("ap-outro", "Products")}
          <div class="main">
            ${header("ap-outro")}
            <div class="grid">${cards(5)}</div>
          </div>`,
    script: `tl.set(cur, { opacity: 0 }, 0);`,
  }),
];

build({ dir: "add-products", name: "Add and edit products", scenes });
