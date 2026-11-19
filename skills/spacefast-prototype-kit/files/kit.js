/* Spacefast kit helpers (from the spacefast-prototype-kit skill). In a prototype built
   with the design-prototyping-template skill, copy this file to project/spacefast/kit.js
   and load it before project/project.js:
     <script src="project/spacefast/kit.js"></script>
   Every helper returns an HTML string, so a screen's render() can compose them:
     render: (s, h) => SF.auth("Sign in or sign up", "Enter your email to continue.", `...`)
   Interactions still use the harness's attributes (data-go, data-act, data-form).
   See the kit skill's reference.md for every helper and the spacing rules. */
(() => {
const i = (n) => `<i class="ph ph-${n}" aria-hidden="true"></i>`;
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]));
const initials = (n) => String(n || "?").split(/\s+/).map(x => x[0]).join("").slice(0, 2).toUpperCase();
const LOGO = `<svg aria-label="Spacefast" class="block h-auto w-full" role="img" viewBox="0 0 127 20"><path d="M11.4268 0C10.9007 3.13497 10.7166 4.86706 11.375 6.21289C11.7591 6.99797 12.3308 7.67641 13.0391 8.18848C14.2745 9.08159 16.0521 9.18436 19.3379 9.19629V9.92578C15.773 9.93362 13.853 10.0156 12.3311 10.8906C11.5814 11.3217 10.9146 11.8834 10.3623 12.5488C9.23601 13.9059 8.82997 15.795 8.21094 19.3379H7.48242C8.02427 16.1633 8.24662 14.4641 7.67188 13.1357C7.25786 12.1791 6.57248 11.3647 5.7002 10.7939C4.5459 10.0387 2.93639 9.93878 0 9.92578V9.19629C3.20748 9.18757 4.95658 9.10848 6.37109 8.36523C7.30092 7.87665 8.11323 7.19151 8.75293 6.3584C9.74856 5.06159 10.1203 3.30177 10.6963 0H11.4268ZM50.5625 5.04297C52.2746 5.04303 53.1055 5.87376 53.1055 7.58594V13.2646C53.1055 14.9599 52.2746 15.8076 50.5625 15.8076H45.9854V19.3682H40.8994V5.04297H50.5625ZM37.6787 5.04297C39.374 5.04298 40.2217 5.89067 40.2217 7.58594V8.60254H35.1357V7.9248H33.1016V7.99219C33.1016 8.67029 33.1862 8.7216 33.8643 8.77246L37.5771 9.09473C39.2722 9.23039 40.2215 9.97594 40.2217 11.6709V13.2646C40.2217 14.9599 39.374 15.8076 37.6787 15.8076H30.5586C28.8464 15.8076 28.0156 14.9599 28.0156 13.2646V11.9082H33.1016V12.9258H35.1357V12.5361C35.1357 11.858 35.017 11.7725 34.3389 11.7217L30.4902 11.3828C28.7953 11.2302 28.0156 10.6707 28.0156 8.97559V7.58594C28.0156 5.87371 28.8633 5.04297 30.5586 5.04297H37.6787ZM63.4395 5.04297C65.1517 5.04297 65.9824 5.87371 65.9824 7.58594V15.8076H56.3193C54.6243 15.8075 53.7764 14.9598 53.7764 13.2646V11.2305C53.7764 9.51834 54.6243 8.6876 56.3193 8.6875H60.8965V7.9248H54.2686V5.04297H63.4395ZM74.2832 7.9248H71.7402V12.9258H74.2832V15.8076H69.1973C67.485 15.8076 66.6543 14.9769 66.6543 13.2646V7.58594C66.6543 5.89066 67.502 5.04297 69.1973 5.04297H74.2832V7.9248ZM84.6289 5.04297C86.341 5.04302 87.1719 5.87376 87.1719 7.58594V11.2305H80.0518V12.9258H82.0859V11.9082H87.1719V13.2646C87.1719 14.9768 86.341 15.8076 84.6289 15.8076H77.5088C75.8135 15.8076 74.9658 14.9769 74.9658 13.2646V7.58594C74.9658 5.89066 75.8135 5.04297 77.5088 5.04297H84.6289ZM95.1387 4.53418H92.9355V5.04297H103.27C104.982 5.04304 105.812 5.87378 105.812 7.58594V15.8076H96.1494C94.4541 15.8076 93.6064 14.9599 93.6064 13.2646V11.2305C93.6064 9.51824 94.4541 8.6875 96.1494 8.6875H100.727V7.9248H92.9355V15.8076H87.8496V4.19531C87.8496 2.50003 88.6973 1.65234 90.3926 1.65234H95.1387V4.53418ZM116.153 5.04297C117.848 5.04309 118.696 5.89078 118.696 7.58594V8.60254H113.61V7.9248H111.576V7.99219C111.576 8.6703 111.661 8.7216 112.339 8.77246L116.051 9.09473C117.746 9.23034 118.696 9.97587 118.696 11.6709V13.2646C118.696 14.9598 117.848 15.8075 116.153 15.8076H109.033C107.321 15.8076 106.49 14.9599 106.49 13.2646V11.9082H111.576V12.9258H113.61V12.5361C113.61 11.8581 113.491 11.7725 112.813 11.7217L108.965 11.3828C107.27 11.2302 106.49 10.6708 106.49 8.97559V7.58594C106.49 5.87371 107.338 5.04297 109.033 5.04297H116.153ZM124.453 5.04297H126.996V7.9248H124.453V12.9258H126.996V15.8076H121.91C120.198 15.8076 119.367 14.9768 119.367 13.2646V1.65234H124.453V5.04297ZM45.9854 12.9258H48.0195V7.9248H45.9854V12.9258ZM58.8623 12.9258H60.8965V11.5693H58.8623V12.9258ZM98.6924 12.9258H100.727V11.5693H98.6924V12.9258ZM80.0518 9.28125H82.0859V7.9248H80.0518V9.28125Z" fill="currentColor"></path></svg>`;
// Navigation attributes, the same ones the harness's h.btn uses.
const nav = (o = {}) => [o.go ? `data-go="${o.go}" data-p="${encodeURIComponent(JSON.stringify(o.p || {}))}"` : "", o.state ? `data-state="${o.state}"` : "", o.act ? `data-act="${o.act}"` : "", o.arg !== undefined ? `data-arg="${esc(o.arg)}"` : ""].join(" ");

window.SF = {
  logo: LOGO, initials, i,

  // The sign-in card (apps/my AuthShell): logo, a 448px card, title and description.
  auth: (title, desc, body) => `<div class="auth"><div class="logo">${LOGO}</div><div class="card">${title ? `<div class="card-head" aria-live="polite"><h1>${title}</h1>${desc ? `<p>${desc}</p>` : ""}</div>` : ""}${body}</div></div>`,

  // Buttons and fields in the product's style. v: primary | secondary | outline | ghost.
  // o.cls adds classes (for example "grow" or "sm"); o.badge adds a badge at the end.
  btn: (label, o = {}) => `<button type="${o.submit ? "submit" : "button"}" class="btn ${o.v || "primary"} ${o.w === false ? "" : "w"} ${o.cls || ""}" ${nav(o)} ${o.disabled ? "disabled" : ""}>${o.icon ? i(o.icon) : ""}${label}${o.badge ? `<span class="badge">${o.badge}</span>` : ""}</button>`,
  field: ({ id, label, type = "text", value = "", placeholder = "", err = "", hint = "" }) => `<div><label class="label" for="${id}">${label}</label>
    <input class="input" id="${id}" name="${id}" type="${type}" value="${esc(value)}" placeholder="${esc(placeholder)}" ${err ? `aria-invalid="true" aria-describedby="${id}-err"` : ""}>
    ${err ? `<div class="field-err" id="${id}-err">${i("warning-circle")}${err}</div>` : hint ? `<p class="hint">${hint}</p>` : ""}</div>`,
  alert: (kind, html) => `<div class="alert ${kind === "error" ? "err" : kind === "warning" ? "warn" : "info"}" role="${kind === "info" ? "status" : "alert"}">${i(kind === "error" ? "x-circle" : kind === "warning" ? "warning" : "info")}<div class="alert-body">${html}</div></div>`,
  badge: (text) => `<span class="badge">${text}</span>`,
  toast: (text, tone = "ok") => `<div class="toast ${tone === "error" ? "err" : ""}" role="status">${i(tone === "error" ? "warning-circle" : "check-circle")}<span>${text}</span></div>`,

  // The team dashboard: sidebar with logo, search and nav; main column with crumbs and a title.
  // nav: [[label, icon, { go, p, act }]]; active is the label that's selected.
  dash: ({ nav: items = [["Spaces", "squares-four"], ["Members", "users"], ["Settings", "gear-six"]], active = "Spaces", user = { name:"Jordan Lee", sub:"Northwind Media" }, crumbs = "", title = "", main = "", cls = "" } = {}) => `<div class="dash">
    <aside><svg class="lg" viewBox="0 0 127 20" aria-hidden="true">${LOGO.replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>
      <div class="search">${i("magnifying-glass")}Search…</div>
      <nav aria-label="Team">${items.map(([l, ic, o]) => `<a href="#" class="${l === active ? "on" : ""}" ${nav(o)}>${i(ic)}${l}</a>`).join("")}</nav>
      <button class="foot" type="button"><span class="av sm" aria-hidden="true">${initials(user.name)}</span><span class="who"><b>${user.name}</b><span>${user.sub}</span></span>${i("caret-up-down")}</button></aside>
    <main class="${cls}">${crumbs ? `<div class="crumbs">${crumbs}</div>` : ""}${title ? `<h1>${title}</h1>` : ""}${main}</main></div>`,

  // Team settings: a window over the dimmed dashboard, with its own nav and a close button.
  // Pages inside it (like a setup flow) replace main; never open a modal on top of it.
  // toast: a string, or { text, tone:"error" }.
  settings: ({ title = "Team settings", nav: items = [["General", "gear"], ["Access", "users"], ["Billing", "credit-card"], ["Usage", "chart-bar"], ["Labs", "flask"], ["Activity", "clock-counter-clockwise"]], active = "Access", main = "", close = {}, sub = false, toast = "" } = {}) => `<div class="s-page ts"><div class="ts-window" role="dialog" aria-label="${esc(title)}">
      <aside class="ts-side"><h2>${title}</h2><nav aria-label="Settings">${items.map(([l, ic, o]) => `<a href="#" class="${l === active ? "on" : ""}" ${nav(o)}>${i(ic)}${l}</a>`).join("")}</nav></aside>
      <div class="ts-main ${sub ? "sub" : ""}"><button type="button" class="ts-close" ${nav(close)} aria-label="Close settings">${i("x")}</button>${main}</div>
    </div>${toast ? (typeof toast === "string" ? window.SF.toast(toast) : window.SF.toast(toast.text, toast.tone)) : ""}</div>`,
  // A settings card: title, description, then rows or an inset.
  cards: (...cards) => `<div class="ts-cards">${cards.join("")}</div>`,
  card: ({ title, desc = "", body = "", status = "", cls = "" }) => `<section class="ts-card ${cls}"><div class="ts-card-h"><h2>${title} ${status}</h2>${desc ? `<p>${desc}</p>` : ""}</div>${body}</section>`,
  rows: (...rows) => `<div class="ts-rows">${rows.join(`<div class="ts-rule" aria-hidden="true"></div>`)}</div>`,
  row: (label, desc, ctl = "") => `<div class="ts-row"><div><b>${label}</b><span>${desc}</span></div>${ctl}</div>`,
  toggle: (on = false) => `<span class="ts-toggle ${on ? "on" : ""}" aria-hidden="true"><span></span></span>`,
  // The grey inset used for empty states and in-progress summaries.
  inset: ({ icon = "shield-check", title, text = "", buttons = "", left = false }) => left
    ? `<div class="ts-inset left">${title ? `<b>${title}</b>` : ""}${text}${buttons ? `<div class="ts-inset-btns">${buttons}</div>` : ""}</div>`
    : `<div class="ts-inset"><span class="ts-tile">${i(icon)}</span><div class="ts-inset-t"><b>${title}</b><span>${text}</span></div>${buttons ? `<div class="ts-inset-btns">${buttons}</div>` : ""}</div>`,
  // Small pill buttons used in settings. go: true for the green primary one.
  sbtn: (label, o = {}) => `<button type="button" class="ts-btn ${o.primary ? "go" : ""} ${o.danger ? "danger" : ""}" ${nav(o)} ${o.disabled ? "disabled" : ""}>${label}</button>`,
  sbtns: (...b) => `<div class="ts-btns">${b.filter(Boolean).join("")}</div>`,
  // A page inside the settings window (a setup step): "← back" link, heading, body, buttons.
  flow: ({ back = null, title, desc = "", body = "", buttons = "", foot = "" }) => `${back ? `<button type="button" class="ts-crumb" ${nav(back)}>← ${back.label}</button>` : ""}
    <div class="ts-flow"><div class="ts-flow-top"><div class="ts-head"><h1>${title}</h1>${desc ? `<p>${desc}</p>` : ""}</div><div class="ts-body">${body}${buttons}</div></div>${foot}</div>`,
  group: (label, inner) => `<div class="ts-group">${label ? `<p class="ts-label">${label}</p>` : ""}${inner}</div>`,
  fact: (icon, k, v, aside = "") => `<div class="ts-fact">${i(icon)}<div class="ts-fact-t"><span class="k">${k}</span><span class="v">${v}</span></div>${aside ? `<div class="ts-fact-a">${aside}</div>` : ""}</div>`,
  value: (k, v) => `<div class="ts-val"><div><span class="k">${k}</span><code>${esc(v)}</code></div></div>`,
  hint: (text) => `<p class="ts-hint">${text}</p>`,
  // A radio group of large options (settings choices). change names the action to run when
  // one is picked. An option's tag (HTML) sits after its title, like a "Your agent" marker.
  radios: ({ name, value, options, change = "", disabled = false, label = "" }) => `<div class="ts-group" role="radiogroup" ${label ? `aria-label="${esc(label)}"` : ""} ${change ? `data-change="${change}"` : ""}>${options.map(o => `<label class="ts-radio ${o.value === value ? "on" : ""}"><input type="radio" name="${name}" value="${o.value}" ${o.value === value ? "checked" : ""} ${disabled ? "disabled" : ""}><span><b>${o.title}${o.tag || ""}</b><span>${o.desc}</span></span></label>`).join("")}</div>`,
  // Filter chips with counts; the first argument is the selected label.
  chips: (selected, items) => `<div class="ts-chips">${items.map(([l, n]) => `<span class="ts-chip ${l === selected ? "on" : ""}">${l}${n !== undefined ? ` <span>${n}</span>` : ""}</span>`).join("")}</div>`,
  // A person row: avatar, name, email, optional badge.
  person: (name, email, badge = "") => `<div class="ts-fact"><span class="ts-av">${initials(name)}</span><div class="ts-fact-t"><span class="v">${name}</span><span class="k">${email}</span></div>${badge ? `<div class="ts-fact-a"><span class="ts-badge">${badge}</span></div>` : ""}</div>`,
  // The dashboard's warning notice (Alert variant="warning"), optionally with grouped rows.
  warn: ({ title, text = "", rows = [] }) => `<div class="ts-warn" role="alert">${i("warning")}<div class="ts-warn-b"><b>${title}</b>${text ? `<p>${text}</p>` : ""}
    ${rows.length ? `<div class="ts-lose">${rows.map(r => `<div class="ts-lose-g"><div><b>${r.label}</b><span>${r.note || ""}</span></div>${r.action ? `<button type="button" class="ts-lose-a" ${nav(r.action)}>${r.action.label}</button>` : ""}</div>`).join("")}</div>` : ""}</div></div>`,
};
})();
