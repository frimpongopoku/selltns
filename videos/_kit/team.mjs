import { build, intro, scene, side } from "./kit.mjs";
import { ADMIN_CSS, closeModal, dimModal, openModal } from "./admin.mjs";
import { pill } from "./shop.mjs";

const OF = 3;
const CSS = ADMIN_CSS + `
    .modal { top: 90px; }
    .roles { display: flex; flex-direction: column; gap: 8px; }
    .roles div { border: 1px solid var(--line); border-radius: 10px; padding: 12px 14px; font: 400 15px/1.3 "Inter"; color: #3f3f46; position: relative; }
    .roles div b { color: var(--ink); font-weight: 600; }
    .roles .on { border-color: var(--ink); box-shadow: inset 0 0 0 1px var(--ink); }
    .rc { padding: 18px 20px; font: 400 16px/1.4 "Inter"; color: #3f3f46; }
    .rc b { display: block; font: 600 17px/1.3 "Inter"; color: var(--ink); }`;
const head = (id) => `<div class="hd"><div><div class="h1">Team &amp; roles</div><div class="sub">Invite by email. They accept by signing in with Google.</div></div><div class="acts"><div class="btn" id="${id}-inv">Invite</div></div></div>`;
const member = (n, i, e, role, extra = "", id = "") => `<div class="card lr"${id ? ` id="${id}"` : ""}><div class="av">${i}</div><div class="t"><b>${n}</b><span>${e}</span></div>${extra}<span class="pill grey">${role}</span></div>`;
const ama = member("Ama Mensah", "AM", "Owner of Ama's Closet", "Owner");
const efua = (id, extra = "") => member("Efua Asante", "EA", "efua@example.com", "Manager", extra, id);

const scenes = [
  intro("tm-intro", "Invite your team", "Give people the access they need, and no more."),

  scene({
    id: "tm-invite", dur: 11, step: 1, of: OF, enter: true, url: "selltns.com/admin/settings/team",
    title: "Invite by email",
    help: "Pick their role. They accept by signing in with Google.",
    css: CSS,
    main: `${side("tm-invite", "Settings")}
          <div class="main">${head("tm-invite")}
            <div class="list">${ama}<div id="tm-invite-new" style="opacity:0">${member("Efua Asante", "EA", "efua@example.com", "Manager", pill("Invite pending"))}</div></div>
          </div>`,
    extra: dimModal("tm-invite", `<h4>Invite team member</h4>
            <div class="fld"><div class="lbl">Email</div><div class="inp" id="tm-invite-eb"><span class="typed" id="tm-invite-email">efua@example.com</span></div></div>
            <div class="fld"><div class="lbl">Role</div><div class="roles"><div><b>Owner</b> — full access, including team &amp; billing</div><div id="tm-invite-mgr"><b>Manager</b> — products, orders, collections, payments</div><div><b>Staff</b> — orders + product edits</div></div></div>
            <div class="foot"><div class="btn" id="tm-invite-send">Send invite</div></div>`),
    cursorAt: [700, 300],
    script: `
      UI.moveTo(tl, cur, $("#tm-invite-inv"), cam, 0.9, 0.6);
      UI.press(tl, cur, 1.6);
      ${openModal("tm-invite", 1.75)}
      UI.moveTo(tl, cur, $("#tm-invite-eb"), cam, 2.5, 0.5);
      UI.press(tl, cur, 3.1);
      UI.type(tl, $("#tm-invite-email"), 3.25);
      UI.moveTo(tl, cur, $("#tm-invite-mgr"), cam, 4.3, 0.5);
      UI.press(tl, cur, 4.9);
      tl.to("#tm-invite-mgr", { borderColor: "#18181b", boxShadow: "inset 0 0 0 1px #18181b", duration: 0.15 }, 4.95);
      UI.moveTo(tl, cur, $("#tm-invite-send"), cam, 5.6, 0.5);
      UI.press(tl, cur, 6.3);
      ${closeModal("tm-invite", 6.45)}
      UI.pop(tl, $("#tm-invite-new"), 6.7);
      toastAt("Invite sent to efua@example.com", 6.8);`,
    sfx: { click: [1.6, 3.1, 4.9, 6.3], type: [[3.25, 0.8]], pop: [1.75, 6.7] },
  }),

  scene({
    id: "tm-roles", dur: 9, step: 2, of: OF, url: "selltns.com/admin/settings/team",
    title: "Pick the right role",
    help: "Only Owners can manage the team, billing and your domain.",
    css: CSS,
    main: `${side("tm-roles", "Settings")}
          <div class="main">${head("tm-roles")}
            <div class="list">
              <div class="card rc" id="tm-roles-o"><b>Owner</b>Everything, including team, billing and domain.</div>
              <div class="card rc" id="tm-roles-m"><b>Manager</b>Products, orders, collections and payments.</div>
              <div class="card rc" id="tm-roles-s"><b>Staff</b>Orders and product edits.</div>
            </div>
          </div>`,
    script: `
      tl.set(cur, { opacity: 0 }, 0);
      UI.pop(tl, $("#tm-roles-o"), 0.9);
      UI.pop(tl, $("#tm-roles-m"), 1.5);
      UI.pop(tl, $("#tm-roles-s"), 2.1);`,
    sfx: { pop: [0.9, 1.5, 2.1] },
  }),

  scene({
    id: "tm-remove", dur: 8, step: 3, of: OF, url: "selltns.com/admin/settings/team",
    title: "Remove someone",
    help: "They lose access straight away.",
    css: CSS,
    main: `${side("tm-remove", "Settings")}
          <div class="main">${head("tm-remove")}
            <div class="list">${ama}${efua("tm-remove-row")}${member("Yaw Darko", "YD", "yaw@example.com", "Staff", `<span class="x2" id="tm-remove-x">Remove</span>`, "tm-remove-yaw")}</div>
          </div>`,
    cursorAt: [500, 520],
    script: `
      UI.moveTo(tl, cur, $("#tm-remove-x"), cam, 1.0, 0.6);
      UI.press(tl, cur, 1.9);
      tl.to("#tm-remove-yaw", { opacity: 0, y: -8, duration: 0.25, ease: "power3.in" }, 2.05);
      toastAt("Yaw Darko removed", 2.2);`,
    sfx: { click: [1.9] },
  }),

  scene({
    id: "tm-outro", dur: 4.5, url: "selltns.com/admin/settings/team",
    title: "The right access for everyone.",
    help: "Every guide lives at <b>selltns.com/help/guides</b>",
    css: CSS,
    main: `${side("tm-outro", "Settings")}
          <div class="main">${head("tm-outro")}<div class="list">${ama}${efua("")}</div></div>`,
    script: `tl.set(cur, { opacity: 0 }, 0);`,
  }),
];

build({ dir: "team", name: "Invite your team", scenes });
