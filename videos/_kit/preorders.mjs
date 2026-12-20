import { build, intro, photo, scene, side } from "./kit.mjs";
import { ADMIN_CSS } from "./admin.mjs";
import { pill, pillSwap } from "./shop.mjs";

const OF = 4;
const CSS = ADMIN_CSS + `
    .cf { margin-top: 20px; padding: 22px 24px; }
    .cf .fld:first-child { margin-top: 0; }
    .tr { display: flex; align-items: center; gap: 16px; font: 400 15px/1.35 "Inter"; color: #3f3f46; }
    .tr b { display: block; font: 600 17px/1.3 "Inter"; color: var(--ink); }
    .tr > div:first-child { flex: 1; }
    .two { display: flex; gap: 14px; }
    .two .fld { flex: 1; }
    .po { margin-top: 20px; padding: 20px 24px; }
    .po .top { display: flex; align-items: center; gap: 14px; font: 400 16px/1.3 "Inter"; }
    .po .top > div:first-child { width: 56px; height: 56px; flex: none; }
    .po .top .n { flex: 1; }
    .po .top b { display: block; font-weight: 600; font-size: 17px; }
    .po .top span { color: var(--muted); font-size: 15px; }
    .dl { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 16px; font: 400 15px/1.3 "Inter"; color: var(--muted); }
    .dl b { display: block; color: var(--ink); font: 600 18px/1.3 "Inter"; }
    .upd { display: flex; gap: 10px; margin-top: 16px; }
    .upd .inp { flex: 1; }
    .feed { margin-top: 12px; }
    .feed div { font: 400 15px/1.3 "Inter"; color: #3f3f46; padding: 8px 0; display: flex; gap: 10px; align-items: center; }
    .feed i { width: 9px; height: 9px; border-radius: 50%; background: var(--accent); }
    .acts3 { display: flex; gap: 10px; margin-top: 16px; position: relative; }`;
const pre = (id, { paid = false, bal = "requested", done = false } = {}) => `<div class="card po">
              <div class="top"><div>${photo(1, 28)}</div><div class="n"><b>Wrap dress, made to measure</b><span>Kofi Boateng · Ready in 4-6 weeks</span></div>${done ? pill("Completed") : pillSwap(id, "Confirmed", "Completed")}</div>
              <div class="dl"><div>Deposit due now<b>GHS 90.00 ${paid ? "· Paid" : ""}</b></div><div>Balance due later<b>GHS 210.00</b></div></div>
              <div class="acts3" id="${id}-acts">${bal}</div>
            </div>`;
const PREHEAD = `<div class="hd"><div><div class="h1">Pre-orders</div><div class="sub">Pre-order requests and their progress.</div></div></div>`;

const scenes = [
  intro("pr-intro", "Take pre-orders", "A deposit now, the balance when it's ready."),

  scene({
    id: "pr-set", dur: 10, step: 1, of: OF, enter: true, url: "selltns.com/admin/collections/new",
    title: "Make a pre-order collection",
    help: "Switch on <b>Pre-order collection</b>, then choose a deposit or the full amount.",
    css: CSS,
    main: `${side("pr-set", "Collections")}
          <div class="main"><div class="hd"><div><div class="h1">Made to measure</div><div class="sub">Products added here go on pre-order.</div></div></div>
            <div class="card cf">
              <div class="tr"><div><b>Pre-order collection</b>Customers pay a deposit or the full amount when you confirm.</div><div class="tgl" id="pr-set-tgl"><i id="pr-set-k"></i></div></div>
              <div id="pr-set-opts" style="opacity:0;margin-top:20px">
                <div class="fld"><div class="lbl">Customer pays</div><div class="seg"><span>The full amount now</span><span id="pr-set-dep">A deposit (percentage) now</span></div></div>
                <div class="two"><div class="fld"><div class="lbl">Deposit percentage</div><div class="inp" id="pr-set-pb"><span class="typed" id="pr-set-pct">30</span></div></div>
                <div class="fld"><div class="lbl">Fulfillment note</div><div class="inp" id="pr-set-nb"><span class="typed" id="pr-set-note">Ready in 4-6 weeks</span></div></div></div>
              </div>
            </div>
          </div>`,
    cursorAt: [600, 500],
    script: `
      UI.moveTo(tl, cur, $("#pr-set-tgl"), cam, 0.9, 0.6);
      UI.press(tl, cur, 1.6);
      tl.to("#pr-set-tgl", { backgroundColor: "#0f9f6e", duration: 0.2 }, 1.65);
      tl.fromTo("#pr-set-k", { x: 0 }, { x: 18, duration: 0.2, ease: "power2.out" }, 1.65);
      UI.pop(tl, $("#pr-set-opts"), 1.9);
      UI.moveTo(tl, cur, $("#pr-set-dep"), cam, 2.6, 0.5);
      UI.press(tl, cur, 3.2);
      tl.to("#pr-set-dep", { borderColor: "#18181b", boxShadow: "inset 0 0 0 1px #18181b", duration: 0.15 }, 3.25);
      UI.moveTo(tl, cur, $("#pr-set-pb"), cam, 3.9, 0.5);
      UI.press(tl, cur, 4.5);
      UI.type(tl, $("#pr-set-pct"), 4.65);
      UI.moveTo(tl, cur, $("#pr-set-nb"), cam, 5.4, 0.5);
      UI.press(tl, cur, 6.0);
      UI.type(tl, $("#pr-set-note"), 6.15);`,
    sfx: { click: [1.6, 3.2, 4.5, 6.0], pop: [1.9], type: [[4.65, 0.4], [6.15, 0.9]] },
  }),

  scene({
    id: "pr-dep", dur: 7.5, step: 2, of: OF, url: "selltns.com/admin/orders",
    title: "Confirm and collect the deposit",
    help: "Requests come in like normal orders. Confirm one, and the customer pays the deposit.",
    css: CSS,
    main: `${side("pr-dep", "Orders")}<div class="main">${PREHEAD}<div class="card po">
              <div class="top"><div>${photo(1, 28)}</div><div class="n"><b>Wrap dress, made to measure</b><span>Kofi Boateng · Ready in 4-6 weeks</span></div>${pillSwap("pr-dep", "Pending", "Confirmed")}</div>
              <div class="dl"><div>Deposit due now<b>GHS 90.00</b></div><div>Balance due later<b>GHS 210.00</b></div></div>
              <div class="acts3"><div class="btn" id="pr-dep-go">Confirm order</div></div>
            </div></div>`,
    cursorAt: [600, 500],
    script: `
      UI.moveTo(tl, cur, $("#pr-dep-go"), cam, 0.9, 0.6);
      UI.press(tl, cur, 1.7);
      tl.to("#pr-dep-go", { opacity: 0.35, duration: 0.2 }, 1.8);
      tl.to("#pr-dep-s1", { opacity: 0, duration: 0.12 }, 1.8).to("#pr-dep-s2", { opacity: 1, duration: 0.12 }, 1.85);
      UI.pop(tl, $("#pr-dep-s2"), 1.85);
      toastAt("Confirmed. Kofi's tracking page now shows the GHS 90.00 deposit.", 2.0);`,
    sfx: { click: [1.7], pop: [1.85] },
  }),

  scene({
    id: "pr-upd", dur: 9, step: 3, of: OF, url: "selltns.com/admin/preorders",
    title: "Post updates",
    help: "The customer is emailed each one straight away.",
    css: CSS,
    main: `${side("pr-upd", "Orders")}<div class="main">${PREHEAD}<div class="card po">
              <div class="top"><div>${photo(1, 28)}</div><div class="n"><b>Wrap dress, made to measure</b><span>Kofi Boateng · Ready in 4-6 weeks</span></div></div>
              <div class="upd"><div class="inp" id="pr-upd-ib"><span class="typed" id="pr-upd-t">Fabric sourced, cutting starts Monday</span></div><div class="btn" id="pr-upd-go">Post update</div></div>
              <div class="feed"><div id="pr-upd-new" style="opacity:0"><i></i>Fabric sourced, cutting starts Monday · just now</div><div><i></i>Measurements received · Tue</div></div>
            </div></div>`,
    cursorAt: [600, 500],
    script: `
      UI.moveTo(tl, cur, $("#pr-upd-ib"), cam, 0.8, 0.5);
      UI.press(tl, cur, 1.4);
      UI.type(tl, $("#pr-upd-t"), 1.55);
      UI.moveTo(tl, cur, $("#pr-upd-go"), cam, 2.8, 0.5);
      UI.press(tl, cur, 3.5);
      UI.pop(tl, $("#pr-upd-new"), 3.65);
      toastAt("Update posted. Kofi has been emailed.", 3.8);`,
    sfx: { click: [1.4, 3.5], type: [[1.55, 1.0]], pop: [3.65] },
  }),

  scene({
    id: "pr-bal", dur: 10, step: 4, of: OF, url: "selltns.com/admin/preorders",
    title: "Request the balance",
    help: "When it's ready, request the rest. Mark it received once the money arrives.",
    css: CSS,
    main: `${side("pr-bal", "Orders")}<div class="main">${PREHEAD}${pre("pr-bal", { paid: true, bal: `<div class="btn" id="pr-bal-req">Request balance payment</div><div class="btn" id="pr-bal-got" style="position:absolute;left:0;top:0;opacity:0">Mark balance received</div>` })}</div>`,
    cursorAt: [600, 500],
    script: `
      UI.moveTo(tl, cur, $("#pr-bal-req"), cam, 0.9, 0.6);
      UI.press(tl, cur, 1.7);
      tl.to("#pr-bal-req", { opacity: 0, duration: 0.15 }, 1.85).to("#pr-bal-got", { opacity: 1, duration: 0.2 }, 1.9);
      toastAt("Balance requested. Kofi has been emailed.", 1.95);
      tl.to("#pr-bal-toast", { opacity: 0, duration: 0.2 }, 4.2);
      UI.moveTo(tl, cur, $("#pr-bal-got"), cam, 4.6, 0.5);
      UI.press(tl, cur, 5.4);
      tl.to("#pr-bal-got", { opacity: 0.35, duration: 0.2 }, 5.5);
      tl.to("#pr-bal-s1", { opacity: 0, duration: 0.12 }, 5.6).to("#pr-bal-s2", { opacity: 1, duration: 0.12 }, 5.65);
      UI.pop(tl, $("#pr-bal-s2"), 5.65);`,
    sfx: { click: [1.7, 5.4], pop: [5.65] },
  }),

  scene({
    id: "pr-outro", dur: 4.5, url: "selltns.com/admin/preorders",
    title: "Deposit, updates, balance, done.",
    help: "Every guide lives at <b>selltns.com/help/guides</b>",
    css: CSS,
    main: `${side("pr-outro", "Orders")}<div class="main">${PREHEAD}${pre("pr-outro", { paid: true, bal: "", done: true })}</div>`,
    script: `tl.set(cur, { opacity: 0 }, 0);`,
  }),
];

build({ dir: "preorders", name: "Take pre-orders with deposits", scenes });
