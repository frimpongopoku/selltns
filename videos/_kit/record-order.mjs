import { build, intro, photo, scene, side } from "./kit.mjs";
import { ADMIN_CSS } from "./admin.mjs";
import { pill } from "./shop.mjs";

const OF = 3;
const CSS = ADMIN_CSS + `
    .frm { margin-top: 20px; padding: 22px 24px; }
    .frm .fld:first-child { margin-top: 0; }
    .pr { display: flex; align-items: center; gap: 14px; padding: 12px 0; border-top: 1px solid var(--line); font: 400 16px/1.2 "Inter"; }
    .pr:first-of-type { border-top: 0; }
    .pr > div:first-child { width: 52px; height: 52px; flex: none; }
    .pr .n { flex: 1; }
    .pr .n b { display: block; font-weight: 500; }
    .pr .n span { color: var(--muted); font-size: 14px; }
    .qty { display: flex; align-items: center; gap: 12px; font: 500 16px/1 "Inter"; }
    .qty i { width: 32px; height: 32px; border: 1px solid var(--line); border-radius: 50%; font: 400 18px/30px "Inter"; text-align: center; font-style: normal; }
    .two { display: flex; gap: 14px; }
    .two .fld { flex: 1; }
    .seg span { font-size: 15px; }
    .rs { position: absolute; right: 40px; bottom: 30px; }
    .orw { display: grid; grid-template-columns: 1.6fr 0.8fr 1fr 1fr 0.8fr; align-items: center; padding: 16px 20px; border-top: 1px solid var(--line); font: 400 16px/1.2 "Inter"; color: #3f3f46; }
    .orw b { font-weight: 500; color: var(--ink); }
    .orw.h { border-top: 0; font: 500 14px/1 "Inter"; color: var(--muted); background: #fafafa; }`;
const ordersHead = (id) => `<div class="hd"><div><div class="h1">Orders</div><div class="sub">Requests from customers, newest first.</div></div><div class="acts"><div class="btn o" id="${id}-rec">Record an order</div></div></div>`;
const rows = (id, withNew) => `<div class="card" style="margin-top:24px;overflow:hidden">
              <div class="orw h"><div>Customer</div><div>Items</div><div>Total</div><div>Status</div><div>When</div></div>
              ${withNew ? `<div class="orw" id="${id}-new"><b>Abena Owusu</b><div>2 items</div><div>GHS 440.00</div><div>${pill("Completed")}</div><div>Just now</div></div>` : ""}
              <div class="orw"><b>Kofi Boateng</b><div>3 items</div><div>GHS 620.00</div><div>${pill("Confirmed")}</div><div>Today</div></div>
              <div class="orw"><b>Efua Mensah</b><div>1 item</div><div>GHS 180.00</div><div>${pill("Completed")}</div><div>Yesterday</div></div>
            </div>`;
const formHead = `<div class="hd"><div><div class="h1">Record an order</div><div class="sub">For sales made in person, by phone or in DMs.</div></div></div>`;
const prods = (id, q, n = 1) => `<div class="card frm"><div class="lbl">Products</div>
              <div class="pr"><div>${photo(0, 26)}</div><div class="n"><b>Linen shirt</b><span>Size M · GHS 180.00</span></div><div class="qty"><i>−</i><span style="position:relative">${n}${q ? `<span id="${id}-q2" style="position:absolute;left:0;top:0;opacity:0;background:#fff">2</span>` : ""}</span><i id="${id}-plus">+</i></div></div>
              <div class="pr" id="${id}-p2"${q ? ' style="opacity:0"' : ""}><div>${photo(2, 26)}</div><div class="n"><b>Kente tote</b><span>GHS 80.00</span></div><div class="qty"><i>−</i><span>1</span><i>+</i></div></div>
            </div>`;

const scenes = [
  intro("ro-intro", "Record a sale", "In-person, phone or DM sales, counted with the rest."),

  scene({
    id: "ro-open", dur: 6.5, step: 1, of: OF, enter: true, url: "selltns.com/admin/orders",
    title: "Open Record an order",
    help: "For anything sold outside your storefront.",
    css: CSS,
    main: `${side("ro-open", "Orders")}<div class="main">${ordersHead("ro-open")}${rows("ro-open", false)}</div>`,
    cursorAt: [500, 500],
    script: `
      UI.moveTo(tl, cur, $("#ro-open-rec"), cam, 1.2, 0.6);
      UI.press(tl, cur, 2.1);`,
    sfx: { click: [2.1] },
  }),

  scene({
    id: "ro-pick", dur: 10, step: 2, of: OF, url: "selltns.com/admin/orders/new",
    title: "Pick the products and the customer",
    help: "Set quantities, then add their name and number.",
    css: CSS,
    main: `${side("ro-pick", "Orders")}<div class="main">${formHead}${prods("ro-pick", true)}
            <div class="two" style="margin-top:6px"><div class="fld"><div class="lbl">Customer name</div><div class="inp" id="ro-pick-nb"><span class="typed" id="ro-pick-name">Abena Owusu</span></div></div>
            <div class="fld"><div class="lbl">Phone (optional)</div><div class="inp" id="ro-pick-pb"><span class="typed" id="ro-pick-phone">024 987 6543</span></div></div></div></div>`,
    cursorAt: [600, 400],
    script: `
      UI.moveTo(tl, cur, $("#ro-pick-plus"), cam, 0.9, 0.6);
      UI.press(tl, cur, 1.6);
      tl.set("#ro-pick-q2", { opacity: 1 }, 1.65);
      UI.pop(tl, $("#ro-pick-q2"), 1.65);
      UI.pop(tl, $("#ro-pick-p2"), 2.5);
      UI.moveTo(tl, cur, $("#ro-pick-nb"), cam, 3.4, 0.5);
      UI.press(tl, cur, 4.0);
      UI.type(tl, $("#ro-pick-name"), 4.15);
      UI.moveTo(tl, cur, $("#ro-pick-pb"), cam, 5.1, 0.4);
      UI.press(tl, cur, 5.6);
      UI.type(tl, $("#ro-pick-phone"), 5.75);`,
    sfx: { click: [1.6, 4.0, 5.6], pop: [1.65, 2.5], type: [[4.15, 0.8], [5.75, 0.8]] },
  }),

  scene({
    id: "ro-save", dur: 9.5, step: 3, of: OF, url: "selltns.com/admin/orders/new",
    title: "Save it",
    help: "It counts toward your sales and stock, like any other order.",
    css: CSS,
    main: `${side("ro-save", "Orders")}<div class="main">
            <div id="ro-save-form">${formHead}${prods("ro-save", false, 2)}
              <div class="fld"><div class="lbl">Status</div><div class="seg"><span id="ro-save-paid">Paid &amp; delivered</span><span class="on" id="ro-save-later">Still to pay or deliver</span></div></div>
              <div class="btn rs" id="ro-save-go">Record order</div>
            </div>
            <div id="ro-save-list" style="position:absolute;inset:32px 40px;opacity:0">${ordersHead("ro-save")}${rows("ro-save", true)}</div>
          </div>`,
    cursorAt: [600, 400],
    script: `
      UI.moveTo(tl, cur, $("#ro-save-paid"), cam, 0.8, 0.6);
      UI.press(tl, cur, 1.5);
      tl.to("#ro-save-paid", { borderColor: "#18181b", boxShadow: "inset 0 0 0 1px #18181b", duration: 0.15 }, 1.55);
      tl.to("#ro-save-later", { borderColor: "#e4e4e7", boxShadow: "inset 0 0 0 0px #18181b", duration: 0.15 }, 1.55);
      UI.moveTo(tl, cur, $("#ro-save-go"), cam, 2.4, 0.6);
      UI.press(tl, cur, 3.2);
      tl.to("#ro-save-form", { opacity: 0, duration: 0.15 }, 3.35);
      tl.to("#ro-save-list", { opacity: 1, duration: 0.25 }, 3.45);
      tl.fromTo("#ro-save-new", { backgroundColor: "#dcfce7" }, { backgroundColor: "#ffffff", duration: 1.6 }, 3.6);
      toastAt("Saved as completed", 3.5);`,
    sfx: { click: [1.5, 3.2], pop: [3.45] },
  }),

  scene({
    id: "ro-outro", dur: 4.5, url: "selltns.com/admin/orders",
    title: "Every sale in one place.",
    help: "Every guide lives at <b>selltns.com/help/guides</b>",
    css: CSS,
    main: `${side("ro-outro", "Orders")}<div class="main">${ordersHead("ro-outro")}${rows("ro-outro", true)}</div>`,
    script: `tl.set(cur, { opacity: 0 }, 0);`,
  }),
];

build({ dir: "record-order", name: "Record a sale made elsewhere", scenes });
