/* The example project: requiring SSO when members would lose access.
   Taken from the Spacefast SSO prototype (Nov 2026). An owner finishing SSO setup
   picks Required, sees who would lose access, fixes what they can, checks the
   full list on another page, comes back, and turns SSO on.

   Replace this with your own project. The format is in references/project-api.md:
     meta       title and badge in the header
     defaults   the scenario (what the sidebar switches change), shared by every screen
     switches   sidebar controls for the scenario
     screens    one entry per page: url, render(s, h), notes
     states     the directory: every state worth reviewing, each with an ID
     paths      guided paths: step-by-step walkthroughs of a flow
     actions    what data-act buttons and data-change fields do
     decisions  the Decisions page
   s is { screen, p, scn }: the current screen, its params and the scenario.
   h has helpers (h.btn, h.i, h.esc…). SF is the example's product UI: a copy of the
   Spacefast kit in project/spacefast/ (from the spacefast-prototype-kit skill). */

// ---- Demo data: kept apart from the screens so it can be swapped ----------
const ORG = { name:"Northwind Media", slug:"northwind", owner:"Alex Kim", admin:"Priya Shah", idp:"Okta" };
// How many members use each email domain. Owners aren't counted: they keep a backup sign-in.
const MEMBERS = { "northwind.media":21, "northwind.com":28, "northwind.co.uk":6, "gmail.com":1, "contractor.io":1 };
const OUTSIDE = [["Dana Ruiz", "dana.ruiz@gmail.com"], ["Casey Nolan", "casey@contractor.io"]];
const isCompany = (d) => /(^|\.)northwind\./.test(d);

// Domains as the setup has them. northwind.media is verified; northwind.com is
// still checking unless the scenario says it verified; added ones are checking.
function domains(s) {
  const list = [{ domain:"northwind.media", verified:true }, { domain:"northwind.com", verified:!!s.scn.comVerified }];
  (s.p.added || []).forEach(d => list.push({ domain:d, verified:false }));
  return list;
}
// One row per reason, because the fix is per domain, not per person.
function losing(s) {
  const doms = domains(s), ok = new Set(doms.filter(d => d.verified).map(d => d.domain)), pending = new Set(doms.filter(d => !d.verified).map(d => d.domain));
  const rows = [];
  for (const [d, n] of Object.entries(MEMBERS)) {
    if (ok.has(d)) continue;
    if (pending.has(d)) rows.push({ label:`${d} · ${n}`, n, note:"Still checking. They'll keep access once it verifies.", action:{ label:"Check domain", act:"checkDomain", arg:d } });
    else if (isCompany(d)) rows.push({ label:`${d} · ${n}`, n, note:"Not added. Add it to keep them.", action:{ label:"Add domain", act:"addDomain", arg:d } });
  }
  const other = Object.entries(MEMBERS).filter(([d]) => !ok.has(d) && !pending.has(d) && !isCompany(d));
  if (other.length) rows.push({ label:`Other domains · ${other.reduce((t, [, n]) => t + n, 0)}`, n:other.reduce((t, [, n]) => t + n, 0), note:other.map(([d]) => d).join(", "), action:{ label:"See people", act:"seePeople" } });
  return rows;
}
const losingCount = (s) => losing(s).reduce((t, r) => t + r.n, 0);
const settingsNav = (s) => [["General", "gear"], ["Access", "users"], ["Billing", "credit-card"], ["Usage", "chart-bar"], ["Labs", "flask"], ["Activity", "clock-counter-clockwise"]];

window.PROJECT = {
  meta: {
    title: "Requiring SSO",
    badge: "Template example",
    logo: window.SF.logo,
    intro: "The template's example, taken from the Spacefast SSO prototype. Everything on the page works. Pick the path below for step-by-step guidance, or explore on your own.",
    switchesTitle: "Adjust the setup",
  },

  // The scenario. Every screen reads it as s.scn.
  defaults: { owner:true, comVerified:false },
  switches: [
    { key:"owner", label:"You're the team owner", sub:"Off: an admin, who can look but not change" },
    { key:"comVerified", label:"northwind.com verified", sub:"Off: still checking its TXT record" },
  ],

  screens: {
    // Step 5 of SSO setup: a page inside the Team settings window.
    setup: {
      title: "SSO setup · Turn it on",
      url: (s) => `<b>my.spacefast.com</b>/${ORG.slug}/settings/access/sso?step=5${s.p.mode === "required" ? "&mode=required" : ""}`,
      render: (s, h) => {
        const ro = !s.scn.owner, required = s.p.mode === "required", rows = losing(s), n = losingCount(s);
        const verified = domains(s).filter(d => d.verified).map(d => d.domain);
        const warning = required && n ? SF.warn({
          title:`${n} members will lose access`,
          text:`Their email isn't on a verified domain, so they can't sign in with ${ORG.idp} once SSO is required.`,
          rows: rows.map(r => ({ ...r, action: ro ? null : r.action })),
        }) : "";
        return SF.settings({ sub:true, nav:settingsNav(s), close:{ state:"3" }, toast:s.p.toast, main: SF.flow({
          back:{ label:"Access", state:"3" },
          title:"How should members sign in?",
          desc:`This applies to members on ${verified.join(" and ")}.`,
          body: SF.radios({ name:"mode", value:s.p.mode || "optional", change:"setMode", disabled:ro, label:"Sign-in", options:[
              { value:"optional", title:"Optional", desc:"Members can use SSO or the way they sign in today." },
              { value:"required", title:"Required", desc:`Members on verified domains must use SSO. Owners can still get in if ${ORG.idp} is down.` },
            ] }) + warning + (ro ? SF.hint(`Only a team owner can turn this on. ${ORG.owner} is this team's owner.`) : ""),
          buttons: SF.sbtns(SF.sbtn("Back", { state:"3" }), ro ? "" : SF.sbtn("Turn on SSO", { primary:true, act:"turnOn" })),
        }) });
      },
      notes: (s) => s.p.mode !== "required" ? {
        when: "The last step of SSO setup, after a test sign-in passes.",
        do: ["Optional or Required is chosen here, with the rest of setup.", "Optional changes nothing for anyone who doesn't use SSO."],
        q: ["Should Required need a verified domain first, or can it be chosen and wait?"],
      } : {
        when: losingCount(s) ? "The owner picks Required and some members' email isn't on a verified domain." : "The owner picks Required and everyone is on a verified domain.",
        do: [
          "The warning sits 8px under the choice and names the count. It's always open and looks the same at any team size.",
          "Grouped by domain because the fix is per domain: still checking (Check domain), a company domain not added (Add domain), anything else (See people).",
          "Owners aren't counted: they keep their backup sign-in.",
          !s.scn.owner ? "Admins see the same warning without the actions." : "Adding a domain moves its members to “still checking”; they keep access once it verifies.",
        ],
        q: ["Should turning on Required ask for confirmation when many people would lose access?"],
        src: "Shekhar, Nov 13: show the count, with a link to the full list, so the owner decides knowingly.",
      },
    },

    // A full dashboard page outside Team settings, reached from the warning.
    people: {
      title: "External access",
      url: () => `<b>my.spacefast.com</b>/${ORG.slug}/external-access?people=outside&from=sso-setup`,
      render: (s) => SF.dash({
        active:"External access", user:{ name:ORG.owner, sub:ORG.name }, cls:"ext",
        nav:[["Spaces", "squares-four"], ["Members", "users"], ["External access", "globe-hemisphere-west"], ["Settings", "gear-six", { act:"backToSetup" }]],
        main:`<button type="button" class="ts-crumb ext-back" data-act="backToSetup">← Back to SSO setup</button>
          <h1>External access</h1>
          <p class="ext-lead">Who can reach ${ORG.name}'s spaces from outside the team. A report: nothing here changes access.</p>
          <section class="ext-sec"><h2>People</h2>
            ${SF.chips("Outside company domains", [["Outside company domains", OUTSIDE.length], ["All people", 57]])}
            ${SF.group("", OUTSIDE.map(([n, e]) => SF.person(n, e, "Outside company domains")).join(""))}
            ${SF.hint("To keep access when SSO is required, these people will need to add their company email to their account and make it primary.")}
          </section>`,
      }),
      notes: {
        when: "The owner presses See people in the warning.",
        do: [
          "External access is a full team page, not part of Team settings, so the settings window closes and the page opens filtered to people outside company domains.",
          "“← Back to SSO setup” and Settings in the nav reopen setup where the owner left it, with Required still chosen. The choice travels in the link, so nothing is saved yet.",
          "The count is worked out again on the way back.",
        ],
        q: ["Can an admin change someone's email here, or only the person themselves?"],
        src: "Existing page: apps/my/src/routes/_authed.$teamRef.external-access.tsx.",
      },
    },

    // Team settings › Access, with the Single sign-on card.
    access: {
      title: "Team settings · Access",
      url: () => `<b>my.spacefast.com</b>/${ORG.slug}/settings/access`,
      render: (s) => {
        const on = !!s.p.on, mode = s.p.mode === "required" ? "Required" : "Optional";
        const sso = on
          ? SF.card({ title:"Single sign-on (SSO)", status:`<span class="pill-tag v0">On · ${mode}</span>`, desc:`Members sign in with ${ORG.name}'s ${ORG.idp}.`, body: SF.rows(
              SF.row("Identity provider", `${ORG.idp} · northwind.okta.com`),
              SF.row("Domains", domains(s).map(d => `${d.domain} · ${d.verified ? "Verified" : "Checking"}`).join("<br>")),
              SF.row("Sign-in", mode === "Required" ? `Required. Owners can still get in if ${ORG.idp} is down.` : "Optional. Members can use SSO or their usual sign-in.", s.scn.owner ? SF.sbtn("Change", { state:"1a" }) : "")) })
          : SF.card({ title:"Single sign-on (SSO)", status:`<span class="pill-tag">In progress · 4 of 5</span>`, desc:`Let members sign in with ${ORG.name}'s identity provider.`, body: SF.inset({ left:true, title:"", text:SF.hint("Connected, domains added and test passed. Choose how members sign in to finish."), buttons: SF.sbtn("Continue setup", { primary:true, state:"1a" }) }) });
        return SF.settings({ nav:settingsNav(s), close:{ act:"noop" }, toast:s.p.toast, main: SF.cards(
          SF.card({ title:"Two-factor authentication", desc:"Require every member to sign in with a second factor.", body: SF.rows(SF.row("Require two-factor", "Only a team owner can change this.", SF.toggle(false))), cls:"inert" }),
          sso) });
      },
      notes: (s) => s.p.on ? {
        when: "Right after the owner turns SSO on.",
        do: ["The card shows the provider, domains and mode; Change reopens the last step.", "Domains still checking say so."],
        q: [],
      } : {
        when: "Setup was started and is one step from done.",
        do: ["Continue setup opens the last step."],
        q: [],
      },
    },
  },

  // The directory. match decides which ID is on screen (the first match wins);
  // set and p are applied when an ID is opened.
  states: [
    { id:"1a", screen:"setup", name:"Turn it on", note:"Optional", group:"SSO setup", match:(s) => s.p.mode !== "required" },
    { id:"1b", screen:"setup", name:"Turn it on", note:"Required: members will lose access", p:{ mode:"required" }, match:(s) => s.p.mode === "required" && s.scn.owner && !s.p.back && !(s.p.added || []).length },
    { id:"1c", screen:"setup", name:"Turn it on", note:"Required, after adding northwind.co.uk", p:{ mode:"required", added:["northwind.co.uk"] }, match:(s) => s.p.mode === "required" && s.scn.owner && !s.p.back && (s.p.added || []).length > 0 },
    { id:"1d", screen:"setup", name:"Turn it on", note:"Required, seen by an admin", set:{ owner:false }, p:{ mode:"required" }, match:(s) => s.p.mode === "required" && !s.scn.owner },
    { id:"1e", screen:"setup", name:"Turn it on", note:"Back from External access", p:{ mode:"required", added:["northwind.co.uk"], back:true }, match:(s) => s.p.mode === "required" && s.scn.owner && !!s.p.back },
    { id:"2", screen:"people", name:"External access", note:"Opened from the warning", group:"Dashboard", p:{ back:{ mode:"required" } } },
    { id:"3", screen:"access", name:"Access", note:"Setup almost done", group:"Team settings", match:(s) => !s.p.on },
    { id:"3b", screen:"access", name:"Access", note:"SSO is on", p:{ on:true, mode:"required", toast:"Single sign-on is on (Required)." }, match:(s) => !!s.p.on },
  ],
  start: "1a",
  aliases: {},   // after renumbering, map old IDs here (e.g. { "38b": "1b" }) so links in comments keep working

  // Guided paths. at(s) says when a step is reached; action adds a helper button.
  paths: [
    { group:"Require SSO", items:[
      { id:"lose", title:"Requiring SSO when members would lose access", sub:"The owner sees who's affected before turning it on", startState:"1a", steps:[
        { at:(s) => s.screen === "setup" && s.p.mode !== "required", text:"36 members aren't on a verified domain. Choose Required." },
        { at:(s) => s.screen === "setup" && s.p.mode === "required" && !(s.p.added || []).length, text:"Spacefast says how many would lose access, grouped by domain, each with its fix. Press Add domain for northwind.co.uk." },
        { at:(s) => s.screen === "setup" && (s.p.added || []).length > 0, text:"northwind.co.uk is now checking. Press See people for the rest." },
        { at:(s) => s.screen === "people", text:"Settings closes and External access opens, filtered to people outside company domains. Press Back to SSO setup." },
        { at:(s) => s.screen === "setup" && s.p.back, text:"Back where you were, with Required still chosen. Press Turn on SSO." },
        { at:(s) => s.screen === "access" && !!s.p.on, text:"SSO is on, Required.", end:true },
      ]},
    ]},
  ],

  actions: {
    // Picking an option redraws in place: it isn't a new page.
    setMode: (api, arg, el, value) => api.update({ mode:value, toast:null }),
    addDomain: (api, domain) => api.update({ added:[...(api.s.p.added || []), domain], toast:`${domain} added. Add its TXT record to verify it.` }),
    checkDomain: (api, domain) => api.update({ toast:`Still checking ${domain}. Spacefast checks every few minutes and emails you when it's verified.` }),
    // The detour keeps the way back: the setup params travel with the page.
    seePeople: (api) => api.go("people", { back:{ ...api.s.p, toast:null } }),
    backToSetup: (api) => api.go("setup", { ...(api.s.p.back || { mode:"required" }), back:true }),
    turnOn: (api) => api.go("access", { on:true, mode:api.s.p.mode || "optional", added:api.s.p.added, toast:`Single sign-on is on (${api.s.p.mode === "required" ? "Required" : "Optional"}).` }),
    noop: () => {},
  },

  // The change log: changes to the mockups only, newest first. Each change names the states it touched.
  changes: [
    { date:"Nov 20, 2026", title:"Sample entry", summary:"How a change log entry looks. Replace these with your project's changes.", items:[
      { ids:["1b"], text:"The warning groups members by domain and says how many would lose access." },
      { ids:["1e", "2"], text:"External access has a way back to SSO setup, and setup keeps what was chosen." },
    ]},
    { date:"Nov 18, 2026", title:"Sample entry", items:[
      { ids:["1d"], text:"New state: what an admin sees. They can read the warning but can't turn SSO on." },
      { ids:["3b"], text:"The confirmation says which mode is on." },
    ]},
  ],

  decisions: {
    lead: "What this example assumes, from the Spacefast SSO prototype. Replace these with your project's decisions and their sources.",
    sections: [
      { title:"Assumed in the prototype", items:[
        "<b>Owners aren't counted.</b> They keep a backup sign-in if the identity provider is down.",
        "<b>One warning at any team size.</b> Grouped by domain, always open, no per-person list in settings.",
        "<b>The full list lives on External access.</b> A dashboard page outside settings, with a way back.",
      ]},
      { title:"API changes the design asks for", items:[
        "<b>Who loses access under Required.</b> A count of members whose email isn't on a verified domain, grouped by domain, owners excluded.",
        "<b>A filter on External access › People</b> for the same members.",
      ]},
    ],
  },
  sources: [{ label:"SSO prototype", url:"https://sso-signin-prototype-design.space.fast/" }],
};
