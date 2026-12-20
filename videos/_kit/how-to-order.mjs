import { build, intro, photo, scene } from "./kit.mjs";
import { PHONE_CSS, cartItems, pill, shopHeader } from "./shop.mjs";

const OF = 4;
const CSS = PHONE_CSS + `
    .hero { height: 330px; }
    .pn { font: 600 22px/1.2 "Inter"; margin-top: 18px; }
    .pp { font: 500 19px/1 "Inter"; margin-top: 10px; }
    .sz { display: flex; gap: 10px; margin-top: 18px; }
    .sz span { width: 54px; height: 44px; border: 1px solid var(--line); border-radius: 10px; font: 500 16px/42px "Inter"; text-align: center; position: relative; }
    .cartn { margin-left: auto; position: relative; font: 500 15px/1 "Inter"; background: rgba(255,255,255,.2); border-radius: 999px; padding: 7px 12px; }
    .done { position: absolute; inset: 0; background: #fff; padding: 190px 28px 0; text-align: center; opacity: 0; }
    .done .ok3 { width: 76px; height: 76px; border-radius: 50%; background: var(--accent); color: #fff; font: 700 36px/76px "Inter"; margin: 0 auto; }
    .done h3 { font: 700 30px/1.1 "Manrope"; margin-top: 26px; }
    .done p { font: 400 17px/1.45 "Inter"; color: #3f3f46; margin-top: 12px; }
    .done .note { text-align: left; }`;

const header = (id, n) => `<div class="sh"><img src="assets/logo-mark.png" alt="" />Ama's Closet<span class="cartn" id="${id}-cart">Cart · ${n}</span></div>`;

const scenes = [
  intro("ho-intro", "How to order", "No account needed, and you don't pay yet."),

  scene({
    id: "ho-add", dur: 8, step: 1, of: OF, frame: "phone", enter: true,
    title: "Add what you want to your cart",
    help: "Pick a size if it asks, then tap <b>Add to cart</b>.",
    css: CSS,
    main: `${header("ho-add", `<span style="position:relative"><span id="ho-add-n0">0</span><span id="ho-add-n1" style="position:absolute;left:0;top:0;opacity:0">1</span></span>`)}
            <div class="hero">${photo(0, 120)}</div>
            <div class="pb" style="padding-top:0">
              <div class="pn">Linen shirt</div>
              <div class="pp">GHS 180.00</div>
              <div class="sz"><span>S</span><span id="ho-add-m">M</span><span>L</span><span>XL</span></div>
            </div>
            <div class="big" id="ho-add-go">Add to cart</div>`,
    cursorAt: [200, 760],
    script: `
      UI.moveTo(tl, cur, $("#ho-add-m"), cam, 1.0, 0.5);
      UI.press(tl, cur, 1.6);
      tl.to("#ho-add-m", { backgroundColor: "#18181b", color: "#ffffff", borderColor: "#18181b", duration: 0.15 }, 1.65);
      UI.moveTo(tl, cur, $("#ho-add-go"), cam, 2.4, 0.5);
      UI.press(tl, cur, 3.0);
      tl.set("#ho-add-n0", { opacity: 0 }, 3.15).set("#ho-add-n1", { opacity: 1 }, 3.15);
      UI.pop(tl, $("#ho-add-cart"), 3.15);
      toastAt("Added to cart", 3.2);`,
    sfx: { click: [1.6, 3.0], pop: [3.15] },
  }),

  scene({
    id: "ho-review", dur: 7.5, step: 2, of: OF, frame: "phone",
    title: "Review your order request",
    help: "Check what's in it. If something sold out, we tell you before you send.",
    css: CSS,
    main: `${header("ho-review", 2)}
            <div class="pb">
              <h3>Review your order request</h3>
              <div id="ho-review-items">${cartItems}</div>
            </div>
            <div class="big" id="ho-review-go">Continue</div>`,
    cursorAt: [300, 700],
    script: `
      UI.moveTo(tl, cur, $("#ho-review-items"), cam, 0.8, 0.7);
      UI.moveTo(tl, cur, $("#ho-review-go"), cam, 3.2, 0.6);
      UI.press(tl, cur, 4.0);`,
    sfx: { click: [4.0] },
  }),

  scene({
    id: "ho-details", dur: 8, step: 3, of: OF, frame: "phone",
    title: "Add your details",
    help: "Your name, a phone or WhatsApp number and your email. No account.",
    css: CSS,
    main: `${shopHeader}
            <div class="pb">
              <h3>Your details</h3>
              <div class="fld"><div class="lbl">Full name</div><div class="inp" id="ho-details-nb"><span class="typed" id="ho-details-name">Kofi Boateng</span></div></div>
              <div class="fld"><div class="lbl">Phone or WhatsApp number</div><div class="inp" id="ho-details-pb"><span class="typed" id="ho-details-phone">020 123 4567</span></div></div>
              <div class="fld"><div class="lbl">Email</div><div class="inp" id="ho-details-eb"><span class="typed" id="ho-details-email">kofi@example.com</span></div></div>
              <p class="p16" style="margin-top:12px">We'll email you a link to track your order. No account needed.</p>
            </div>`,
    cursorAt: [200, 760],
    script: `
      UI.moveTo(tl, cur, $("#ho-details-nb"), cam, 0.6, 0.5);
      UI.press(tl, cur, 1.1);
      UI.type(tl, $("#ho-details-name"), 1.25);
      UI.moveTo(tl, cur, $("#ho-details-pb"), cam, 2.2, 0.4);
      UI.press(tl, cur, 2.65);
      UI.type(tl, $("#ho-details-phone"), 2.8);
      UI.moveTo(tl, cur, $("#ho-details-eb"), cam, 3.7, 0.4);
      UI.press(tl, cur, 4.15);
      UI.type(tl, $("#ho-details-email"), 4.3);`,
    sfx: { click: [1.1, 2.65, 4.15], type: [[1.25, 0.8], [2.8, 0.8], [4.3, 0.8]] },
  }),

  scene({
    id: "ho-send", dur: 9, step: 4, of: OF, frame: "phone",
    title: "Send it, and don't pay yet",
    help: "The shop checks everything first. Then your tracking link shows how to pay.",
    css: CSS,
    main: `${shopHeader}
            <div class="pb">
              <h3>Review your order request</h3>
              ${cartItems}
              <div class="note amber">This is a request, not a final order. Don't pay anything until the shop confirms it.</div>
            </div>
            <div class="big" id="ho-send-go">Send order request</div>`,
    extra: `<div class="done" data-layout-allow-occlusion data-layout-allow-overlap id="ho-send-done"><div class="ok3" id="ho-send-ok">✓</div><h3>Request sent</h3><p>Ama's Closet will check everything is available, then confirm your order.</p><div class="note amber">Don't pay yet. We've emailed you a tracking link that shows how to pay once it's confirmed.</div></div>`,
    cursorAt: [200, 600],
    script: `
      UI.moveTo(tl, cur, $("#ho-send-go"), cam, 1.4, 0.6);
      UI.press(tl, cur, 2.4);
      tl.fromTo("#ho-send-done", { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "power2.out" }, 2.55);
      tl.set(cur, { opacity: 0 }, 2.6);
      UI.pop(tl, $("#ho-send-ok"), 2.7);`,
    sfx: { click: [2.4], pop: [2.7] },
  }),

  scene({
    id: "ho-outro", dur: 4.5, frame: "phone",
    title: "Request now. Pay once it's confirmed.",
    help: "Every guide lives at <b>selltns.com/help/guides</b>",
    css: CSS,
    main: `${shopHeader}
            <div class="pb">
              <div style="display:flex;justify-content:space-between;align-items:center"><h3>Order #1042</h3>${pill("Not confirmed yet")}</div>
              <div class="note amber">Order request sent, but it's not confirmed yet. Please don't pay before then.</div>
              ${cartItems}
            </div>`,
    script: `tl.set(cur, { opacity: 0 }, 0);`,
  }),
];

build({ dir: "how-to-order", name: "How to order", scenes });
