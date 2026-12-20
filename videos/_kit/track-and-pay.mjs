import { build, intro, scene } from "./kit.mjs";
import { PHONE_CSS, cartItems, pill, pillSwap, shopHeader } from "./shop.mjs";

const OF = 4;
const CSS = PHONE_CSS + `
    .mail { padding: 80px 22px 0; }
    .mail .from { display: flex; align-items: center; gap: 12px; font: 600 17px/1.2 "Inter"; }
    .mail .from img { width: 40px; height: 40px; border-radius: 10px; }
    .mail .from span { display: block; font: 400 14px/1.2 "Inter"; color: var(--muted); }
    .mail h3 { font: 700 26px/1.15 "Manrope"; margin-top: 28px; }
    .mail .btn { display: block; text-align: center; margin-top: 24px; }
    .row { display: flex; justify-content: space-between; align-items: center; gap: 10px; }
    .warn2 { margin-top: 14px; border: 1px solid #fde68a; background: #fffbeb; border-radius: 14px; padding: 12px 14px; font: 400 14px/1.4 "Inter"; color: #78350f; }`;

const top = (id, from, to) => `<div class="row"><h3>Order #1042</h3>${to ? pillSwap(id, from, to) : pill(from)}</div>`;

const scenes = [
  intro("tp-intro", "Track and pay", "One link shows where your order is, and how to pay."),

  scene({
    id: "tp-email", dur: 7, step: 1, of: OF, frame: "phone", enter: true,
    title: "Open your tracking link",
    help: "It's in the email you got after sending your request.",
    css: CSS,
    main: `<div class="mail">
              <div class="from"><img src="assets/logo-mark.png" alt="" /><div>Ama's Closet<span>to Kofi</span></div></div>
              <h3>We got your order request</h3>
              <p class="p16" style="margin-top:12px">Thanks Kofi. We're checking everything is available and will confirm soon. Please don't pay yet.</p>
              <div class="btn" id="tp-email-go">Track your order</div>
            </div>`,
    cursorAt: [200, 760],
    script: `
      UI.moveTo(tl, cur, $("#tp-email-go"), cam, 1.4, 0.6);
      UI.press(tl, cur, 2.3);`,
    sfx: { click: [2.3] },
  }),

  scene({
    id: "tp-wait", dur: 8, step: 2, of: OF, frame: "phone",
    title: "Wait for the shop to confirm",
    help: "While it says <b>Not confirmed yet</b>, don't pay anything.",
    css: CSS,
    main: `${shopHeader}
            <div class="pb">
              ${top("tp-wait", "Not confirmed yet", "Confirmed")}
              <div style="position:relative">
                <div class="note amber" id="tp-wait-n1">Order request sent, but it's not confirmed yet. Please don't pay before then.</div>
                <div class="note green" id="tp-wait-n2" style="position:absolute;left:0;right:0;top:0;opacity:0">Your order is confirmed. Pay using one of the options below.</div>
              </div>
              ${cartItems}
              <div class="hist"><div><i></i>Request sent · 10:42</div><div id="tp-wait-h2" style="opacity:0"><i></i>Confirmed · 11:05</div></div>
            </div>`,
    script: `
      tl.set(cur, { opacity: 0 }, 0);
      tl.to("#tp-wait-s1", { opacity: 0, duration: 0.15 }, 3.6).to("#tp-wait-s2", { opacity: 1, duration: 0.15 }, 3.65);
      UI.pop(tl, $("#tp-wait-s2"), 3.65);
      tl.to("#tp-wait-n1", { opacity: 0, duration: 0.2 }, 3.7).to("#tp-wait-n2", { opacity: 1, duration: 0.25 }, 3.75);
      UI.pop(tl, $("#tp-wait-h2"), 3.9);`,
    sfx: { pop: [3.65, 3.9] },
  }),

  scene({
    id: "tp-pay", dur: 9, step: 3, of: OF, frame: "phone",
    title: "Pay the shop directly",
    help: "Check the name matches the shop, then use your order number as the reference.",
    css: CSS,
    main: `${shopHeader}
            <div class="pb">
              ${top("tp-pay", "Confirmed")}
              <p class="p16" style="margin-top:12px">Pay <b>GHS 620.00</b> with one of these. Reference: <b>1042</b>.</p>
              <div class="pm2"><div class="pm2-h"><div class="mo">MoMo</div>MTN Mobile Money</div><div class="num">024 555 0182</div><div class="who" id="tp-pay-who">Ama Mensah</div><div class="cp" id="tp-pay-copy">Copy number</div></div>
              <div class="pm2"><div class="pm2-h"><div class="bk">GCB</div>Bank transfer</div><div class="who" style="margin-top:10px">GCB Bank · 1234 5678 90</div></div>
              <div class="warn2" id="tp-pay-warn">Before you send any money, check the recipient name matches Ama's Closet. Selltns doesn't hold payments.</div>
            </div>`,
    cursorAt: [200, 760],
    script: `
      UI.moveTo(tl, cur, $("#tp-pay-copy"), cam, 1.0, 0.6);
      UI.press(tl, cur, 1.8);
      toastAt("Number copied", 1.95);
      tl.to("#tp-pay-toast", { opacity: 0, duration: 0.2 }, 3.6);
      UI.moveTo(tl, cur, $("#tp-pay-warn"), cam, 4.0, 0.7);
      tl.fromTo("#tp-pay-warn", { backgroundColor: "#fef3c7" }, { backgroundColor: "#fffbeb", duration: 1.4 }, 4.6);`,
    sfx: { click: [1.8] },
  }),

  scene({
    id: "tp-done", dur: 8, step: 4, of: OF, frame: "phone",
    title: "Watch it through to Completed",
    help: "Download a PDF of your order any time.",
    css: CSS,
    main: `${shopHeader}
            <div class="pb">
              ${top("tp-done", "Confirmed", "Completed")}
              ${cartItems}
              <div class="hist"><div><i></i>Request sent · 10:42</div><div><i></i>Confirmed · 11:05</div><div id="tp-done-h3" style="opacity:0"><i></i>Completed · 14:20</div></div>
            </div>
            <div class="big o" id="tp-done-pdf">Download PDF</div>`,
    cursorAt: [200, 600],
    script: `
      tl.to("#tp-done-s1", { opacity: 0, duration: 0.15 }, 1.2).to("#tp-done-s2", { opacity: 1, duration: 0.15 }, 1.25);
      UI.pop(tl, $("#tp-done-s2"), 1.25);
      UI.pop(tl, $("#tp-done-h3"), 1.5);
      UI.moveTo(tl, cur, $("#tp-done-pdf"), cam, 2.6, 0.6);
      UI.press(tl, cur, 3.4);
      toastAt("PDF downloaded", 3.55);`,
    sfx: { pop: [1.25, 1.5], click: [3.4] },
  }),

  scene({
    id: "tp-outro", dur: 4.5, frame: "phone",
    title: "One link, from request to done.",
    help: "Every guide lives at <b>selltns.com/help/guides</b>",
    css: CSS,
    main: `${shopHeader}
            <div class="pb">
              ${top("tp-outro", "Completed")}
              ${cartItems}
            </div>`,
    script: `tl.set(cur, { opacity: 0 }, 0);`,
  }),
];

build({ dir: "track-and-pay", name: "Track your order and pay", scenes });
