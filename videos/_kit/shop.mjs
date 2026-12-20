// Shared pieces for films that show the customer's phone or order screens.
import { photo } from "./kit.mjs";

export const PILL = { Pending: "amber", "Not confirmed yet": "amber", Confirmed: "blue", "Confirmed, ready for payment": "blue", Completed: "green", Cancelled: "grey", Invited: "amber", "Invite pending": "amber" };
export const pill = (s, id = "") => `<span class="pill ${PILL[s] ?? "grey"}"${id ? ` id="${id}"` : ""}>${s}</span>`;
/** A pill with the next state stacked on it; fade -s1 out and -s2 in. */
export const pillSwap = (id, from, to, style = "") =>
  `<span style="position:relative;display:inline-block;${style}">${pill(from, `${id}-s1`)}<span style="position:absolute;left:0;top:0;opacity:0;white-space:nowrap" id="${id}-s2">${pill(to)}</span></span>`;

export const PHONE_CSS = `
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
    .note { margin-top: 14px; border-radius: 14px; padding: 14px 16px; font: 500 15px/1.4 "Inter"; }
    .note.amber { background: #fef3c7; color: #78350f; }
    .note.green { background: #dcfce7; color: #14532d; }
    .note.violet { background: #ede9fe; color: #3b0764; }
    .p16 { font: 400 16px/1.45 "Inter"; color: #3f3f46; }
    .big { position: absolute; left: 20px; right: 20px; bottom: 34px; height: 56px; border-radius: 14px; background: var(--ink); color: #fff; font: 600 18px/56px "Inter"; text-align: center; }
    .big.o { background: #fff; color: var(--ink); border: 1px solid var(--line); }
    .big.wa { background: #16a34a; }
    .pm2 { border: 1px solid var(--line); border-radius: 16px; padding: 16px; margin-top: 14px; }
    .pm2-h { display: flex; align-items: center; gap: 10px; font: 600 16px/1.2 "Inter"; }
    .mo { width: 40px; height: 40px; border-radius: 10px; background: #facc15; font: 800 11px/40px "Inter"; text-align: center; }
    .bk { width: 40px; height: 40px; border-radius: 10px; background: var(--soft); font: 700 12px/40px "Inter"; text-align: center; }
    .num { font: 600 24px/1 "Inter"; margin-top: 14px; letter-spacing: 0.01em; }
    .who { font: 400 15px/1.3 "Inter"; color: var(--muted); margin-top: 6px; }
    .cp { margin-top: 12px; display: inline-block; font: 500 15px/1 "Inter"; padding: 10px 14px; border: 1px solid var(--line); border-radius: 10px; }
    .hist { margin-top: 16px; border-top: 1px solid var(--line); padding-top: 12px; }
    .hist div { display: flex; align-items: center; gap: 10px; font: 400 15px/1.2 "Inter"; color: #3f3f46; padding: 6px 0; }
    .hist i { width: 9px; height: 9px; border-radius: 50%; background: var(--accent); flex: none; }
    .sheet { position: absolute; left: 0; right: 0; bottom: 0; background: #fff; border-radius: 24px 24px 0 0; box-shadow: 0 -10px 40px rgba(24,24,27,.18); padding: 26px 20px 34px; z-index: 20; }
    .sheet h4 { font: 700 22px/1.2 "Manrope"; }
    .scrim { position: absolute; inset: 0; background: rgba(24,24,27,.35); z-index: 19; opacity: 0; }`;

export const shopHeader = `<div class="sh"><img src="assets/logo-mark.png" alt="" />Ama's Closet</div>`;

export const cartItems = `<div class="ci"><div>${photo(0, 28)}</div><div class="n"><b>Linen shirt</b><span>Size M · × 2</span></div><div>GHS 360.00</div></div>
              <div class="ci"><div>${photo(1, 28)}</div><div class="n"><b>Wrap dress</b><span>Size L · × 1</span></div><div>GHS 260.00</div></div>
              <div class="ct"><span>Total</span><span>GHS 620.00</span></div>`;
