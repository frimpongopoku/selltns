import { build, intro, photo, scene, side } from "./kit.mjs";

const OF = 5;
const CSS = `
    .ol { margin-top: 24px; overflow: hidden; }
    .orw { display: grid; grid-template-columns: 1.6fr 0.8fr 1fr 1fr 0.8fr; align-items: center; padding: 16px 20px; border-top: 1px solid var(--line); font: 400 16px/1.2 "Inter"; color: #3f3f46; }
    .orw b { font-weight: 500; color: var(--ink); }
    .orw.h { border-top: 0; font: 500 14px/1 "Inter"; color: var(--muted); background: #fafafa; }
    .orw .t { color: var(--muted); font-size: 15px; }
    .det { position: absolute; left: 40px; right: 40px; top: 32px; }
    .det .hd .h1 span { margin-left: 12px; vertical-align: 4px; position: relative; }
    .cols { display: flex; gap: 18px; margin-top: 22px; }
    .its { flex: 1; padding: 6px 20px; }
    .it { display: flex; align-items: center; gap: 14px; padding: 14px 0; border-top: 1px solid var(--line); font: 400 16px/1.2 "Inter"; }
    .it:first-child { border-top: 0; }
    .it > div:first-child { width: 58px; height: 58px; flex: none; }
    .it .n { flex: 1; }
    .it .n b { display: block; font-weight: 500; }
    .it .n span { color: var(--muted); font-size: 15px; }
    .tot { display: flex; justify-content: space-between; padding: 16px 0; border-top: 1px solid var(--line); font: 600 17px/1 "Inter"; }
    .cu { width: 260px; padding: 20px; font: 400 16px/1.5 "Inter"; color: #3f3f46; }
    .cu b { display: block; font: 600 17px/1.3 "Inter"; color: var(--ink); margin-bottom: 4px; }
    .cu .lbl { margin-bottom: 12px; }
    .acts2 { display: flex; gap: 10px; margin-top: 18px; align-items: center; position: relative; }
    .acts2 .x { font: 500 16px/1 "Inter"; color: #b91c1c; padding: 0 10px; }
    .stk { margin-top: 14px; font: 400 15px/1.3 "Inter"; color: var(--muted); opacity: 0; }`;

const PILL = { Pending: "amber", Confirmed: "blue", Completed: "green", Cancelled: "grey" };
const pill = (s, id = "") => `<span class="pill ${PILL[s]}"${id ? ` id="${id}"` : ""}>${s}</span>`;
const ROWS = [
  ["Efua Mensah", "1 item", "GHS 180.00", "Completed", "Yesterday"],
  ["Yaw Darko", "3 items", "GHS 270.00", "Confirmed", "Yesterday"],
  ["Abena Owusu", "1 item", "GHS 90.00", "Cancelled", "Mon"],
];
const list = (id, kofi = "Pending", hideKofi = false) => `<div class="hd"><div><div class="h1">Orders</div><div class="sub">Requests from customers, newest first.</div></div></div>
            <div class="card ol">
              <div class="orw h"><div>Customer</div><div>Items</div><div>Total</div><div>Status</div><div>When</div></div>
              <div class="orw" id="${id}-kofi" style="${hideKofi ? "opacity:0" : ""}"><b>Kofi Boateng</b><div>3 items</div><div>GHS 620.00</div><div>${pill(kofi)}</div><div class="t">Just now</div></div>
              ${ROWS.map(([n, i, t, s, w]) => `<div class="orw"><b>${n}</b><div>${i}</div><div>${t}</div><div>${pill(s)}</div><div class="t">${w}</div></div>`).join("")}
            </div>`;
// Status pill with the next state stacked on it, swapped by the timeline.
const statusSwap = (id, from, to) => `<span style="position:relative;display:inline-block;margin-left:12px;vertical-align:4px">${pill(from, `${id}-s1`)}<span style="position:absolute;left:0;top:0;opacity:0;white-space:nowrap" id="${id}-s2">${pill(to)}</span></span>`;
const detail = (id, { from = "Pending", to = "Confirmed", actions }) => `<div class="det" id="${id}-det">
              <div class="hd"><div><div class="h1">Order #1042${statusSwap(id, from, to)}</div><div class="sub">Today, 10:42 · Kofi sent this from your shop</div></div></div>
              <div class="cols">
                <div class="card its" id="${id}-its">
                  <div class="it"><div>${photo(0, 30)}</div><div class="n"><b>Linen shirt</b><span>Size M</span></div><div>× 2</div><div style="width:110px;text-align:right">GHS 360.00</div></div>
                  <div class="it"><div>${photo(1, 30)}</div><div class="n"><b>Wrap dress</b><span>Size L</span></div><div>× 1</div><div style="width:110px;text-align:right">GHS 260.00</div></div>
                  <div class="tot"><span>Total</span><span>GHS 620.00</span></div>
                </div>
                <div class="card cu"><div class="lbl">Customer</div><b>Kofi Boateng</b>020 123 4567<br />East Legon, Accra</div>
              </div>
              <div class="acts2" id="${id}-acts">${actions}</div>
              <div class="stk" id="${id}-stk">Any counted stock comes off now. Cancelling later puts it back.</div>
            </div>`;

const PHONE_CSS = `
    .sh { height: 118px; background: var(--theme); color: #fff; padding: 66px 20px 0; display: flex; align-items: center; gap: 10px; font: 700 19px/1 "Manrope"; }
    .sh img { width: 30px; height: 30px; border-radius: 8px; }
    .pb { padding: 20px; }
    .pb h3 { font: 700 26px/1.1 "Manrope"; letter-spacing: -0.02em; }
    .ci { display: flex; align-items: center; gap: 12px; padding: 12px 0; border-bottom: 1px solid var(--line); font: 400 16px/1.25 "Inter"; }
    .ci > div:first-child { width: 54px; height: 54px; flex: none; }
    .ci .n { flex: 1; }
    .ci .n b { display: block; font-weight: 500; }
    .ci .n span { color: var(--muted); font-size: 14px; }
    .ct { display: flex; justify-content: space-between; padding: 14px 0 4px; font: 600 17px/1 "Inter"; }
    .pb .fld { margin-top: 14px; }
    .big { position: absolute; left: 20px; right: 20px; bottom: 34px; height: 56px; border-radius: 14px; background: var(--ink); color: #fff; font: 600 18px/56px "Inter"; text-align: center; }`;

const scenes = [
  intro("or-intro", "How orders work", "From a request to a completed sale."),

  scene({
    id: "or-req", dur: 8.5, step: 1, of: OF, frame: "phone", enter: true,
    title: "A customer sends an order request",
    help: "It lands in your Orders as <b>Pending</b>.",
    css: PHONE_CSS + `
    .done { position: absolute; inset: 0; background: #fff; padding: 190px 28px 0; text-align: center; opacity: 0; }
    .done .ok3 { width: 76px; height: 76px; border-radius: 50%; background: var(--accent); color: #fff; font: 700 36px/76px "Inter"; margin: 0 auto; }
    .done h3 { font: 700 30px/1.1 "Manrope"; margin-top: 26px; }
    .done p { font: 400 17px/1.45 "Inter"; color: #3f3f46; margin-top: 12px; }
    .done .warn { margin-top: 22px; background: #fef3c7; color: #78350f; border-radius: 14px; padding: 14px 16px; font: 500 16px/1.4 "Inter"; text-align: left; }`,
    main: `<div class="sh"><img src="assets/logo-mark.png" alt="" />Ama's Closet</div>
            <div class="pb">
              <h3>Your order</h3>
              <div class="ci"><div>${photo(0, 28)}</div><div class="n"><b>Linen shirt</b><span>Size M · × 2</span></div><div>GHS 360.00</div></div>
              <div class="ci"><div>${photo(1, 28)}</div><div class="n"><b>Wrap dress</b><span>Size L · × 1</span></div><div>GHS 260.00</div></div>
              <div class="ct"><span>Total</span><span>GHS 620.00</span></div>
              <div class="fld"><div class="lbl">Your name</div><div class="inp" id="or-req-nb"><span class="typed" id="or-req-name">Kofi Boateng</span></div></div>
              <div class="fld"><div class="lbl">Phone or WhatsApp</div><div class="inp" id="or-req-pb"><span class="typed" id="or-req-phone">020 123 4567</span></div></div>
              <div class="fld"><div class="lbl">Delivery address</div><div class="inp">East Legon, Accra</div></div>
            </div>
            <div class="big" id="or-req-send">Send order request</div>`,
    extra: `<div class="done" data-layout-allow-occlusion data-layout-allow-overlap id="or-req-done"><div class="ok3" id="or-req-ok">✓</div><h3>Request sent</h3><p>Ama's Closet will check everything is available, then confirm your order.</p><div class="warn">Don't pay yet. Your tracking link will show how to pay once it's confirmed.</div></div>`,
    cursorAt: [200, 760],
    script: `
      UI.moveTo(tl, cur, $("#or-req-nb"), cam, 0.5, 0.5);
      UI.press(tl, cur, 1.0);
      UI.type(tl, $("#or-req-name"), 1.15);
      UI.moveTo(tl, cur, $("#or-req-pb"), cam, 1.9, 0.4);
      UI.press(tl, cur, 2.35);
      UI.type(tl, $("#or-req-phone"), 2.5);
      UI.moveTo(tl, cur, $("#or-req-send"), cam, 3.3, 0.5);
      UI.press(tl, cur, 3.9);
      tl.fromTo("#or-req-done", { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "power2.out" }, 4.05);
      tl.set(cur, { opacity: 0 }, 4.1);
      UI.pop(tl, $("#or-req-ok"), 4.2);`,
    sfx: { click: [1.0, 2.35, 3.9], type: [[1.15, 0.8], [2.5, 0.8]], pop: [4.2] },
  }),

  scene({
    id: "or-check", dur: 9, step: 2, of: OF, enter: true,
    title: "Check it, and adjust if needed",
    help: "Something's out? Tap <b>Modify order quantities</b>.",
    css: CSS,
    main: `${side("or-check", "Orders")}
          <div class="main">
            <div id="or-check-list">${list("or-check")}</div>
            ${detail("or-check", { actions: `<div class="btn">Confirm order</div><div class="btn o" id="or-check-mod">Modify order quantities</div><div class="x">Cancel order</div>` })}
          </div>`,
    cursorAt: [700, 620],
    script: `
      tl.set("#or-check-det", { opacity: 0 }, 0);
      UI.pop(tl, $("#or-check-kofi"), 1.0);
      tl.fromTo("#or-check-kofi", { backgroundColor: "#fef9c3" }, { backgroundColor: "#ffffff", duration: 1.2, ease: "power2.out" }, 1.3);
      UI.moveTo(tl, cur, $("#or-check-kofi"), cam, 1.4, 0.6);
      UI.press(tl, cur, 2.2);
      tl.to("#or-check-list", { opacity: 0, duration: 0.15 }, 2.3);
      UI.pop(tl, $("#or-check-det"), 2.4);
      UI.moveTo(tl, cur, $("#or-check-its"), cam, 3.0, 0.7);
      UI.moveTo(tl, cur, $("#or-check-mod"), cam, 5.2, 0.7);`,
    sfx: { click: [2.2], pop: [1.0] },
  }),

  scene({
    id: "or-confirm", dur: 7.5, step: 3, of: OF,
    title: "Confirm the order",
    help: "Their tracking page now shows how to pay you.",
    css: CSS + `
    #or-confirm-done { position: absolute; left: 0; top: 0; opacity: 0; }`,
    main: `${side("or-confirm", "Orders")}
          <div class="main">
            ${detail("or-confirm", { actions: `<div style="position:relative" id="or-confirm-a1"><div class="btn" id="or-confirm-go">Confirm order</div></div><div class="btn o">Modify order quantities</div><div class="x">Cancel order</div>` })}
          </div>`,
    cursorAt: [560, 600],
    script: `
      UI.moveTo(tl, cur, $("#or-confirm-go"), cam, 0.7, 0.6);
      UI.press(tl, cur, 1.5);
      tl.to("#or-confirm-s1", { opacity: 0, duration: 0.12 }, 1.6).to("#or-confirm-s2", { opacity: 1, duration: 0.12 }, 1.65);
      UI.pop(tl, $("#or-confirm-s2"), 1.65);
      tl.to("#or-confirm-go", { opacity: 0.35, duration: 0.2 }, 1.6);
      UI.pop(tl, $("#or-confirm-stk"), 2.3);
      toastAt("Order confirmed. Kofi gets an email with how to pay.", 1.8);`,
    sfx: { click: [1.5], pop: [1.65, 2.3] },
  }),

  scene({
    id: "or-pay", dur: 8.5, step: 4, of: OF, frame: "phone", enter: true,
    title: "The customer pays you directly",
    help: "Selltns never holds the money. Check it arrived before you send anything.",
    css: PHONE_CSS + `
    .pm2 { border: 1px solid var(--line); border-radius: 16px; padding: 16px; margin-top: 14px; }
    .pm2-h { display: flex; align-items: center; gap: 10px; font: 600 16px/1.2 "Inter"; }
    .mo { width: 40px; height: 40px; border-radius: 10px; background: #facc15; font: 800 11px/40px "Inter"; text-align: center; }
    .bk { width: 40px; height: 40px; border-radius: 10px; background: var(--soft); font: 700 12px/40px "Inter"; text-align: center; }
    .num { font: 600 24px/1 "Inter"; margin-top: 14px; letter-spacing: 0.01em; }
    .who { font: 400 15px/1.3 "Inter"; color: var(--muted); margin-top: 6px; }
    .cp { margin-top: 12px; display: inline-block; font: 500 15px/1 "Inter"; padding: 10px 14px; border: 1px solid var(--line); border-radius: 10px; }
    .ref { font: 400 15px/1.4 "Inter"; color: #3f3f46; margin-top: 14px; }
    .sms { position: absolute; left: 12px; right: 12px; top: 54px; background: rgba(250, 250, 250, 0.98); border-radius: 20px; box-shadow: 0 10px 30px rgba(24, 24, 27, 0.18); padding: 14px 16px; font: 400 15px/1.35 "Inter"; z-index: 30; }
    .sms b { display: block; font: 600 14px/1.2 "Inter"; color: var(--muted); margin-bottom: 4px; }`,
    main: `<div class="sh"><img src="assets/logo-mark.png" alt="" />Ama's Closet</div>
            <div class="pb">
              <div style="display:flex;justify-content:space-between;align-items:center"><h3>Order #1042</h3>${pill("Confirmed")}</div>
              <div class="ref">Your order is confirmed. Pay GHS 620.00 with one of these, and use <b>1042</b> as the reference.</div>
              <div class="pm2"><div class="pm2-h"><div class="mo">MoMo</div>MTN Mobile Money</div><div class="num">024 555 0182</div><div class="who">Ama Mensah</div><div class="cp" id="or-pay-copy">Copy number</div></div>
              <div class="pm2"><div class="pm2-h"><div class="bk">GCB</div>Bank transfer</div><div class="who" style="margin-top:10px">GCB Bank · 1234 5678 90 · Ama Mensah</div></div>
            </div>`,
    extra: `<div class="sms" data-layout-allow-occlusion data-layout-allow-overlap id="or-pay-sms"><b>MOBILE MONEY · now</b>Payment of GHS 620.00 sent to AMA MENSAH. Ref: 1042.</div>`,
    cursorAt: [200, 760],
    script: `
      tl.set("#or-pay-sms", { yPercent: -160 }, 0);
      UI.moveTo(tl, cur, $("#or-pay-copy"), cam, 1.0, 0.6);
      UI.press(tl, cur, 1.8);
      toastAt("Number copied", 1.95);
      tl.to("#or-pay-toast", { opacity: 0, duration: 0.2 }, 3.4);
      tl.set(cur, { opacity: 0 }, 3.5);
      tl.to("#or-pay-sms", { yPercent: 0, duration: 0.6, ease: "expo.out" }, 3.9);`,
    sfx: { click: [1.8], whoosh: [3.9] },
  }),

  scene({
    id: "or-done", dur: 8, step: 5, of: OF, enter: true,
    title: "Complete it, or cancel",
    help: "Completed orders count toward your revenue.",
    css: CSS,
    main: `${side("or-done", "Orders")}
          <div class="main">
            ${detail("or-done", { from: "Confirmed", to: "Completed", actions: `<div class="btn" id="or-done-go">Mark completed</div><div class="btn o">Modify order quantities</div><div class="x">Cancel order</div>` })}
          </div>`,
    cursorAt: [700, 620],
    script: `
      UI.moveTo(tl, cur, $("#or-done-go"), cam, 1.0, 0.6);
      UI.press(tl, cur, 1.8);
      tl.to("#or-done-s1", { opacity: 0, duration: 0.12 }, 1.9).to("#or-done-s2", { opacity: 1, duration: 0.12 }, 1.95);
      UI.pop(tl, $("#or-done-s2"), 1.95);
      tl.to("#or-done-go", { opacity: 0.35, duration: 0.2 }, 1.9);
      toastAt("Order completed", 2.1);`,
    sfx: { click: [1.8], pop: [1.95] },
  }),

  scene({
    id: "or-outro", dur: 4,
    title: "Request, confirm, get paid, complete.",
    help: "Every guide lives at <b>selltns.com/help/guides</b>",
    css: CSS,
    main: `${side("or-outro", "Orders")}
          <div class="main">${list("or-outro", "Completed")}</div>`,
    script: `tl.set(cur, { opacity: 0 }, 0);`,
  }),
];

build({ dir: "orders", name: "How orders work", scenes });
