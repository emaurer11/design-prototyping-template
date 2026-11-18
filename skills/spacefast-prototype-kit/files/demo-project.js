/* A tiny project that shows every Spacefast kit helper. To try it, enable the kit
   in index.html and load this file instead of project/project.js. Copy pieces
   from here into your own project; don't ship it as is. */
window.PROJECT = {
  meta: { title:"Spacefast kit demo", badge:"Kit", logo: window.SF.logo },
  defaults: { owner:true },
  switches: [{ key:"owner", label:"You're the team owner", sub:"Off: an admin, read-only" }],
  screens: {
    signin: {
      title:"Sign in", url:() => `<b>my.spacefast.com</b>/sign-in`,
      render: (s) => SF.auth("Sign in or sign up", "Enter your email to continue.", `
        <form class="stack" data-form="email" novalidate>
          ${SF.field({ id:"email", label:"Email", type:"email", placeholder:"you@example.com", err:s.p.err })}
          ${SF.btn("Continue", { submit:true })}
        </form>
        ${SF.alert("info", "Your company uses single sign-on. You'll go to its sign-in page next.")}`),
      notes:{ when:"SF.auth, SF.field, SF.btn and SF.alert.", do:["The sign-in card mirrors apps/my AuthShell: 448px card, 24px padding, 20px between blocks."] },
    },
    dashboard: {
      title:"Dashboard", url:() => `<b>my.spacefast.com</b>/northwind`,
      render: (s) => SF.dash({ active:"Spaces", crumbs:"<b>Northwind Media</b>", title:"Spaces",
        nav:[["Spaces", "squares-four"], ["Members", "users"], ["Settings", "gear-six", { go:"settings" }]],
        main:`<p>Put the page here.</p>${s.p.toast ? SF.toast(s.p.toast) : ""}` }),
      notes:{ when:"SF.dash.", do:["Sidebar items take [label, icon, { go, p, act }]."] },
    },
    settings: {
      title:"Team settings", url:(s) => `<b>my.spacefast.com</b>/northwind/settings/access${s.p.step ? "/sso?step=" + s.p.step : ""}`,
      render: (s) => s.p.step
        ? SF.settings({ sub:true, close:{ go:"dashboard" }, main: SF.flow({ back:{ label:"Access", go:"settings" }, title:"Turn it on", desc:"Choose how members sign in.",
            body: SF.group("Facts", SF.fact("check-circle", "Domain", "northwind.media", SF.badge("Verified"))) + SF.warn({ title:"4 members will lose access", text:"Their email isn't on a verified domain.", rows:[{ label:"Other domains · 4", note:"gmail.com", action:{ label:"See people", act:"noop" } }] }),
            buttons: SF.sbtns(SF.sbtn("Back", { go:"settings" }), SF.sbtn("Turn on", { primary:true, go:"dashboard", p:{ toast:"Turned on" }, disabled:!s.scn.owner })) }) })
        : SF.settings({ close:{ go:"dashboard" }, main: SF.cards(
            SF.card({ title:"Two-factor authentication", desc:"Require every member to sign in with a second factor.", body: SF.rows(SF.row("Require two-factor", s.scn.owner ? "Members can't turn it off." : "Only a team owner can change this.", SF.toggle(false))) }),
            SF.card({ title:"Single sign-on (SSO)", desc:"Let members sign in with your identity provider.", body: SF.inset({ title:"No identity providers yet", text:"Connect company SSO.", buttons: SF.sbtn("Set up", { primary:true, go:"settings", p:{ step:1 } }) }) })) }),
      notes:{ when:"SF.settings, SF.cards, SF.card, SF.rows, SF.row, SF.toggle, SF.inset, SF.flow, SF.group, SF.fact, SF.badge, SF.warn, SF.sbtn.", do:["A setup flow is a page inside the settings window (SF.flow), never a modal on top of it."] },
    },
  },
  states: [
    { id:"1a", screen:"signin", name:"Sign in", note:"Empty", match:(s) => !s.p.err },
    { id:"1b", screen:"signin", name:"Sign in", note:"Missing email", p:{ err:"Enter your email address." }, match:(s) => !!s.p.err },
    { id:"2", screen:"dashboard", name:"Dashboard" },
    { id:"3a", screen:"settings", name:"Team settings · Access", match:(s) => !s.p.step },
    { id:"3b", screen:"settings", name:"Setup page inside settings", p:{ step:1 }, match:(s) => !!s.p.step },
  ],
  forms: { email: (api, d) => d.email ? api.go("dashboard", { toast:`Signed in as ${d.email}` }) : api.update({ err:"Enter your email address." }) },
  actions: { noop: () => {} },
};
