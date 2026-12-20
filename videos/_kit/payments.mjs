import { build, intro, scene, side } from "./kit.mjs";
import { ADMIN_CSS, closeModal, dimModal, openModal } from "./admin.mjs";
import { PHONE_CSS, pill, shopHeader } from "./shop.mjs";

const OF = 3;
const head = (id) => `<div class="hd"><div><div class="h1">Payment methods</div><div class="sub">Add MoMo or Bank options. Mark one preferred to highlight it.</div></div><div class="acts"><div class="btn" id="${id}-add">Add method</div></div></div>`;
const momo = (id, pref) => `<div class="card lr" id="${id}-momo"><div class="ic mo">MoMo</div><div class="t"><b>MTN MoMo<span class="star" id="${id}-star" style="${pref ? "" : "opacity:0"}">★</span></b><span>024 555 0182 · Ama Mensah</span></div>${pref ? "" : `<div class="btn o" id="${id}-pref">Set preferred</div>`}<div class="tgl on"><i></i></div></div>`;
const bank = `<div class="card lr"><div class="ic bk">GCB</div><div class="t"><b>GCB Bank</b><span>1234 5678 90 · Ama Mensah</span></div><div class="btn o">Set preferred</div><div class="tgl on"><i></i></div></div>`;

const scenes = [
  intro("pa-intro", "Get paid", "Tell customers how to pay you."),

  scene({
    id: "pa-add", dur: 11, step: 1, of: OF, enter: true, url: "selltns.com/admin/payments",
    title: "Add a payment method",
    help: "Mobile Money, a bank account, or both.",
    css: ADMIN_CSS,
    main: `${side("pa-add", "Payment methods")}
          <div class="main">${head("pa-add")}
            <div class="list"><div id="pa-add-new" style="opacity:0">${momo("pa-add-n", true).replace('<span class="star" id="pa-add-n-star" style="">★</span>', "")}</div></div>
          </div>`,
    extra: dimModal("pa-add", `<h4>Add payment method</h4><div class="sub">Customers see this once you confirm their order.</div>
            <div class="fld"><div class="lbl">Type</div><div class="seg"><span class="on" id="pa-add-mm">Mobile Money</span><span>Bank account</span></div></div>
            <div class="fld"><div class="lbl">Network</div><div class="inp">MTN</div></div>
            <div class="fld"><div class="lbl">Number</div><div class="inp" id="pa-add-nb"><span class="typed" id="pa-add-num">024 555 0182</span></div></div>
            <div class="fld"><div class="lbl">Registered name</div><div class="inp" id="pa-add-rb"><span class="typed" id="pa-add-reg">Ama Mensah</span></div></div>
            <div class="foot"><div class="btn" id="pa-add-save">Add method</div></div>`),
    cursorAt: [700, 300],
    script: `
      UI.moveTo(tl, cur, $("#pa-add-add"), cam, 0.9, 0.6);
      UI.press(tl, cur, 1.6);
      ${openModal("pa-add", 1.75)}
      UI.moveTo(tl, cur, $("#pa-add-nb"), cam, 2.6, 0.5);
      UI.press(tl, cur, 3.2);
      UI.type(tl, $("#pa-add-num"), 3.35);
      UI.moveTo(tl, cur, $("#pa-add-rb"), cam, 4.3, 0.4);
      UI.press(tl, cur, 4.8);
      UI.type(tl, $("#pa-add-reg"), 4.95);
      UI.moveTo(tl, cur, $("#pa-add-save"), cam, 5.9, 0.5);
      UI.press(tl, cur, 6.6);
      ${closeModal("pa-add", 6.75)}
      UI.pop(tl, $("#pa-add-new"), 7.0);
      toastAt("Payment method added", 7.1);`,
    sfx: { click: [1.6, 3.2, 4.8, 6.6], type: [[3.35, 0.8], [4.95, 0.8]], pop: [1.75, 7.0] },
  }),

  scene({
    id: "pa-pref", dur: 8, step: 2, of: OF, url: "selltns.com/admin/payments",
    title: "Mark one as preferred",
    help: "It's highlighted and shown to customers first.",
    css: ADMIN_CSS,
    main: `${side("pa-pref", "Payment methods")}
          <div class="main">${head("pa-pref")}
            <div class="list">${momo("pa-pref", false)}${bank}</div>
          </div>`,
    cursorAt: [500, 500],
    script: `
      UI.moveTo(tl, cur, $("#pa-pref-pref"), cam, 1.0, 0.6);
      UI.press(tl, cur, 1.8);
      tl.to("#pa-pref-pref", { opacity: 0, duration: 0.15 }, 1.9);
      tl.to("#pa-pref-star", { opacity: 1, duration: 0.01 }, 1.95);
      UI.pop(tl, $("#pa-pref-star"), 1.95);
      toastAt("MTN MoMo set as preferred", 2.1);`,
    sfx: { click: [1.8], pop: [1.95] },
  }),

  scene({
    id: "pa-cust", dur: 8.5, step: 3, of: OF, frame: "phone", enter: true,
    title: "Customers see it once you confirm",
    help: "It appears on their tracking page after you confirm their order.",
    css: PHONE_CSS + `.row { display: flex; justify-content: space-between; align-items: center; }`,
    main: `${shopHeader}
            <div class="pb">
              <div class="row"><h3>Order #1042</h3>${pill("Confirmed")}</div>
              <p class="p16" style="margin-top:12px">Your order is confirmed. Pay <b>GHS 620.00</b> using one of the options below.</p>
              <div class="pm2" id="pa-cust-m1" style="border-color:var(--ink)"><div class="pm2-h"><div class="mo">MoMo</div>MTN Mobile Money <span style="color:#a16207;margin-left:auto">★ Preferred</span></div><div class="num">024 555 0182</div><div class="who">Ama Mensah</div><div class="cp" id="pa-cust-copy">Copy number</div></div>
              <div class="pm2"><div class="pm2-h"><div class="bk">GCB</div>Bank transfer</div><div class="who" style="margin-top:10px">GCB Bank · 1234 5678 90</div></div>
            </div>`,
    cursorAt: [200, 760],
    script: `
      UI.moveTo(tl, cur, $("#pa-cust-copy"), cam, 1.4, 0.6);
      UI.press(tl, cur, 2.3);
      toastAt("Number copied", 2.45);`,
    sfx: { click: [2.3] },
  }),

  scene({
    id: "pa-outro", dur: 4.5, url: "selltns.com/admin/payments", enter: true,
    title: "Customers pay you directly.",
    help: "Selltns never holds the money. Every guide lives at <b>selltns.com/help/guides</b>",
    css: ADMIN_CSS,
    main: `${side("pa-outro", "Payment methods")}
          <div class="main">${head("pa-outro")}<div class="list">${momo("pa-outro", true)}${bank}</div></div>`,
    script: `tl.set(cur, { opacity: 0 }, 0);`,
  }),
];

build({ dir: "payments", name: "Set up payment methods", scenes });
