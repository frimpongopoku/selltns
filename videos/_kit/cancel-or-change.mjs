import { build, intro, scene } from "./kit.mjs";
import { PHONE_CSS, cartItems, pillSwap, pill, shopHeader } from "./shop.mjs";

const OF = 3;
const CSS = PHONE_CSS + `
    .row { display: flex; justify-content: space-between; align-items: center; gap: 10px; }
    .big.red { background: #b91c1c; position: static; margin-top: 18px; }
    .wa-top { height: 118px; background: #075e54; color: #fff; padding: 66px 20px 0; font: 600 18px/1 "Inter"; }
    .wa-bg { position: absolute; inset: 118px 0 0 0; background: #efeae2; }
    .bub { position: absolute; right: 14px; max-width: 290px; background: #d9fdd3; border-radius: 14px 4px 14px 14px; padding: 12px 14px; font: 400 16px/1.4 "Inter"; box-shadow: 0 1px 1px rgba(0,0,0,.08); opacity: 0; }`;

const page = (id, actions, status = "Confirmed", to) => `${shopHeader}
            <div class="pb">
              <div class="row"><h3>Order #1042</h3>${to ? pillSwap(id, status, to) : pill(status)}</div>
              ${cartItems}
            </div>
            ${actions}`;

const scenes = [
  intro("cc-intro", "Change or cancel", "Both start from your tracking page."),

  scene({
    id: "cc-tap", dur: 7, step: 1, of: OF, frame: "phone", enter: true,
    title: "Tap Cancel my order",
    help: "You can cancel while it's <b>Not confirmed yet</b> or <b>Confirmed</b>.",
    css: CSS,
    main: page("cc-tap", `<div class="big o" id="cc-tap-go">Cancel my order</div>`),
    cursorAt: [200, 500],
    script: `
      UI.moveTo(tl, cur, $("#cc-tap-go"), cam, 1.4, 0.6);
      UI.press(tl, cur, 2.3);`,
    sfx: { click: [2.3] },
  }),

  scene({
    id: "cc-ref", dur: 9, step: 2, of: OF, frame: "phone", swap: false,
    title: "Enter your order reference",
    help: "It's in the email from the shop. Then tap <b>Yes, cancel it</b>.",
    css: CSS,
    main: page("cc-ref", `<div class="big o">Cancel my order</div>`, "Confirmed", "Cancelled"),
    extra: `<div class="scrim" data-layout-allow-occlusion data-layout-allow-overlap id="cc-ref-scrim"></div>
          <div class="sheet" data-layout-allow-occlusion data-layout-allow-overlap id="cc-ref-sheet">
            <h4>Cancel this order?</h4>
            <p class="p16" style="margin-top:8px">Enter the order reference from your email to confirm it's you.</p>
            <div class="fld" style="margin-top:16px"><div class="lbl">Order reference</div><div class="inp" id="cc-ref-box"><span class="typed" id="cc-ref-code">AB12-CD34</span></div></div>
            <div class="big red" id="cc-ref-go">Yes, cancel it</div>
          </div>`,
    cursorAt: [200, 520],
    script: `
      tl.fromTo("#cc-ref-scrim", { opacity: 0 }, { opacity: 1, duration: 0.25 }, 0.2);
      tl.fromTo("#cc-ref-sheet", { yPercent: 105 }, { yPercent: 0, duration: 0.5, ease: "expo.out" }, 0.2);
      UI.moveTo(tl, cur, $("#cc-ref-box"), cam, 1.4, 0.5);
      UI.press(tl, cur, 2.0);
      UI.type(tl, $("#cc-ref-code"), 2.15);
      UI.moveTo(tl, cur, $("#cc-ref-go"), cam, 3.3, 0.5);
      UI.press(tl, cur, 4.0);
      tl.to("#cc-ref-sheet", { yPercent: 105, duration: 0.35, ease: "power3.in" }, 4.15);
      tl.to("#cc-ref-scrim", { opacity: 0, duration: 0.25 }, 4.3);
      tl.set(cur, { opacity: 0 }, 4.2);
      tl.to("#cc-ref-s1", { opacity: 0, duration: 0.15 }, 4.6).to("#cc-ref-s2", { opacity: 1, duration: 0.15 }, 4.65);
      UI.pop(tl, $("#cc-ref-s2"), 4.65);
      toastAt("Order cancelled", 4.8);`,
    sfx: { whoosh: [0.2], click: [2.0, 4.0], type: [[2.15, 0.8]], pop: [4.65] },
  }),

  scene({
    id: "cc-change", dur: 9, step: 3, of: OF, frame: "phone",
    title: "Want a change instead?",
    help: "Message the shop on WhatsApp. Any new total shows on your tracking page.",
    css: CSS,
    main: page("cc-change", `<div class="big wa" id="cc-change-go">Message Ama's Closet on WhatsApp</div>`),
    extra: `<div id="cc-change-wa" data-layout-allow-occlusion data-layout-allow-overlap style="position:absolute;inset:0;opacity:0;background:#fff">
            <div class="wa-top">Ama's Closet</div><div class="wa-bg"></div>
            <div class="bub" id="cc-change-b1" style="top:150px">Hi! Order #1042. Can I change the wrap dress to size M?</div>
            <div class="bub" id="cc-change-b2" style="top:250px;right:auto;left:14px;background:#fff;border-radius:4px 14px 14px 14px">Sure, done ✓ Your tracking page has the update.</div>
          </div>`,
    cursorAt: [200, 520],
    script: `
      UI.moveTo(tl, cur, $("#cc-change-go"), cam, 1.0, 0.6);
      UI.press(tl, cur, 1.8);
      tl.set(cur, { opacity: 0 }, 2.0);
      tl.fromTo("#cc-change-wa", { opacity: 0 }, { opacity: 1, duration: 0.25 }, 2.0);
      UI.pop(tl, $("#cc-change-b1"), 2.6);
      UI.pop(tl, $("#cc-change-b2"), 4.6);`,
    sfx: { click: [1.8], pop: [2.6, 4.6] },
  }),

  scene({
    id: "cc-outro", dur: 4.5, frame: "phone",
    title: "Cancel it yourself. Change it with the shop.",
    help: "Paid already? Refunds come from the shop.",
    css: CSS,
    main: page("cc-outro", "", "Cancelled"),
    script: `tl.set(cur, { opacity: 0 }, 0);`,
  }),
];

build({ dir: "cancel-or-change", name: "Change or cancel an order", scenes });
