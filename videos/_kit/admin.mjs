// Shared admin-screen CSS for the newer films.
export const ADMIN_CSS = `
    .fld { margin-top: 16px; }
    .modal { left: 250px; top: 50px; width: 600px; padding: 26px; }
    .modal .sub { margin-top: 6px; }
    .modal .foot { display: flex; justify-content: flex-end; gap: 10px; margin-top: 22px; }
    .seg { display: flex; gap: 10px; }
    .seg span { flex: 1; text-align: center; font: 500 16px/1 "Inter"; padding: 14px 0; border: 1px solid var(--line); border-radius: 10px; position: relative; }
    .seg span.on { border-color: var(--ink); box-shadow: inset 0 0 0 1px var(--ink); }
    .list { margin-top: 24px; display: flex; flex-direction: column; gap: 12px; }
    .lr { display: flex; align-items: center; gap: 14px; padding: 18px 20px; font: 400 16px/1.3 "Inter"; }
    .lr .ic { width: 44px; height: 44px; border-radius: 10px; flex: none; font: 800 12px/44px "Inter"; text-align: center; }
    .lr .ic.mo { background: #facc15; }
    .lr .ic.bk { background: var(--soft); }
    .lr .t { flex: 1; }
    .lr .t b { display: block; font-weight: 600; font-size: 17px; }
    .lr .t span { color: var(--muted); font-size: 15px; }
    .lr .btn { font-size: 15px; padding: 10px 14px; }
    .star { color: #d97706; font-size: 18px; margin-left: 6px; }
    .av { width: 44px; height: 44px; border-radius: 50%; background: var(--soft); font: 600 16px/44px "Inter"; text-align: center; flex: none; }
    .x2 { font: 500 15px/1 "Inter"; color: #b91c1c; }`;

export const dimModal = (id, inner, style = "") => `<div class="dim" data-layout-allow-occlusion data-layout-allow-overlap id="${id}-dim"></div>
          <div class="modal" data-layout-allow-occlusion data-layout-allow-overlap id="${id}-modal" style="${style}">${inner}</div>`;
export const openModal = (id, t) => `tl.fromTo("#${id}-dim", { opacity: 0 }, { opacity: 1, duration: 0.25 }, ${t});
      UI.pop(tl, $("#${id}-modal"), ${t});`;
export const closeModal = (id, t) => `tl.to(["#${id}-modal", "#${id}-dim"], { opacity: 0, duration: 0.18, ease: "power3.in" }, ${t});`;
