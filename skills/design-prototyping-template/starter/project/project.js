/* The project: everything this prototype shows. Replace this example with your own.
   The format is described in references/project-api.md. In short:
     meta       title and badge in the header
     defaults   the scenario (what the sidebar switches change), shared by every screen
     switches   sidebar controls for the scenario
     screens    one entry per page: url, render(s, h), notes
     states     the directory: every state worth reviewing, each with an ID
     paths      guided paths: step-by-step walkthroughs of a flow
     actions    what data-act buttons, data-change and data-input fields do
     forms      what data-form forms do on submit
     decisions  the Decisions page
   s is { screen, p, scn }: the current screen, its params and the scenario.
   h has helpers: h.btn(label, { go, p, act, arg, v }), h.link, h.i(icon), h.esc. */

const TEAM = [
  { name:"Ana Silva", email:"ana@example.com", role:"Admin" },
  { name:"Theo Brandt", email:"theo@example.com", role:"Member" },
  { name:"Noor Haddad", email:"noor@example.com", role:"Member" },
];
const initials = (n) => n.split(" ").map(x => x[0]).join("").slice(0, 2);

window.PROJECT = {
  meta: {
    title: "Example: invite a teammate",
    badge: "Template example",
    intro: "This is the template's example project. Everything on the page works. Pick a path below for step-by-step guidance, or explore on your own.",
    switchesTitle: "Adjust the scenario",
  },

  // The scenario. Every screen can read it as s.scn.
  defaults: { hasMembers: true, seatsLeft: true, expired: false },
  switches: [
    { key:"hasMembers", label:"Team has members", sub:"Off: a brand-new team" },
    { key:"seatsLeft", label:"Seats available", sub:"Off: the plan's seat limit is reached" },
    { key:"expired", label:"Invite expired", sub:"For the invitee's screen" },
  ],

  screens: {
    members: {
      title: "Members",
      url: () => `<b>app.example.com</b>/team/members`,
      render: (s, h) => {
        const list = s.scn.hasMembers ? TEAM : TEAM.slice(0, 1);
        return `<div class="page">
          <div class="page-head"><h1>Members</h1>${h.btn("Invite people", { go:"invite", icon:"user-plus", w:false })}</div>
          ${list.length === 1 ? `<div class="empty">${h.i("users-three")}<b>It's just you so far</b><span>Invite people to work on this team with you.</span></div>` : ""}
          <ul class="rows">${list.map(m => `<li class="row"><span class="av">${initials(m.name)}</span><span class="who"><b>${m.name}</b><span>${m.email}</span></span><span class="tag">${m.role}</span></li>`).join("")}</ul>
          ${s.p.toast ? `<div class="toast" role="status">${h.i("check-circle")}${h.esc(s.p.toast)}</div>` : ""}
        </div>`;
      },
      notes: (s) => ({
        when: "Someone opens the team's Members page.",
        do: [
          "Invite people is always visible, even for a team of one.",
          s.scn.hasMembers ? "Each member shows their role." : "A brand-new team shows a short empty state above the owner's own row.",
        ],
        q: ["Should admins see pending invites here, or on a separate tab?"],
        src: "Example note: quote the brief, a Slack thread or a ticket that this screen answers.",
      }),
    },

    invite: {
      title: "Invite people",
      url: () => `<b>app.example.com</b>/team/members/invite`,
      render: (s, h) => {
        if (!s.scn.seatsLeft) return `<div class="page narrow"><h1>Invite people</h1>
          <div class="alert warn" role="alert">${h.i("warning")}<div><b>You've used all 5 seats</b><span>Upgrade the plan or remove someone to invite more people.</span></div></div>
          <div class="btns">${h.btn("Back", { v:"outline", go:"members", w:false })}${h.btn("See plans", { w:false })}</div></div>`;
        const err = s.p.err;
        return `<form class="page narrow" data-form="sendInvite" novalidate>
          <h1>Invite people</h1>
          <p class="lead">They'll get an email with a link to join.</p>
          <div class="field"><label for="email">Email</label>
            <input class="input" id="email" name="email" type="email" placeholder="name@example.com" value="${h.esc(s.p.email || "")}" ${err ? `aria-invalid="true" aria-describedby="email-err"` : ""}>
            ${err ? `<span class="field-err" id="email-err">${h.i("warning-circle")}${err}</span>` : ""}</div>
          <div class="field"><label for="role">Role</label>
            <select class="input" id="role" name="role" data-change="pickRole">${["Member", "Admin"].map(r => `<option ${s.p.role === r ? "selected" : ""}>${r}</option>`).join("")}</select>
            <span class="hint">${s.p.role === "Admin" ? "Admins can invite and remove people." : "Members can see and edit the team's work."}</span></div>
          <div class="btns">${h.btn("Cancel", { v:"outline", go:"members", w:false })}<button type="submit" class="btn primary">Send invite</button></div>
        </form>`;
      },
      notes: (s) => !s.scn.seatsLeft ? {
        when: "The plan's seats are all taken.",
        do: ["Stops before the form, so nobody types an address that can't be invited.", "Explains both ways out: upgrade, or remove someone."],
        q: ["Do pending invites count against seats?"],
      } : {
        when: "An admin presses Invite people.",
        do: ["One email at a time in this version.", "The role's hint changes with the role, so people know what they're granting.", s.p.err ? "An empty or malformed email shows the error under the field and keeps what was typed." : "Send invite checks the address before sending."],
        q: [],
      },
    },

    accept: {
      title: "Join the team (invitee)",
      url: () => `<b>app.example.com</b>/invite/inv_8f2c`,
      render: (s, h) => s.scn.expired
        ? `<div class="center"><div class="card"><h1>This invite has expired</h1><p class="lead">Invites last 7 days. Ask Ana Silva to send a new one.</p>${h.btn("Go to sign in", { v:"outline" })}</div></div>`
        : `<div class="center"><div class="card"><span class="av lg">AS</span><h1>Join Example Team</h1><p class="lead">Ana Silva invited you as a ${h.esc(s.p.role || "Member")}.</p>${h.btn("Accept invite", { go:"members", p:{ toast:"Welcome to Example Team" } })}${h.link("Not now")}</div></div>`,
      notes: (s) => ({
        when: s.scn.expired ? "The invite link is more than 7 days old." : "The invited person opens the link from their email.",
        do: s.scn.expired ? ["Names who to ask, so the person isn't stuck."] : ["Shows who invited them and the role they'll have.", "Accepting lands them on the Members page."],
        q: s.scn.expired ? ["Should the invitee be able to ask for a new invite with one click?"] : [],
      }),
    },
  },

  // The directory. Each state has an ID people can use in comments.
  // match decides which ID the current screen shows; set and p are applied when the ID is opened.
  states: [
    { id:"1a", screen:"members", name:"Members", note:"Team with members", group:"Inviting", match:(s) => s.scn.hasMembers && !s.p.toast },
    { id:"1b", screen:"members", name:"Members", note:"Brand-new team", set:{ hasMembers:false }, match:(s) => !s.scn.hasMembers && !s.p.toast },
    { id:"1c", screen:"members", name:"Members", note:"After an invite or join", p:{ toast:"Invite sent to sam@example.com" }, match:(s) => !!s.p.toast },
    { id:"2a", screen:"invite", name:"Invite people", note:"Empty form", match:(s) => s.scn.seatsLeft && !s.p.err },
    { id:"2b", screen:"invite", name:"Invite people", note:"Email missing", p:{ err:"Enter an email address." }, match:(s) => s.scn.seatsLeft && !!s.p.err },
    { id:"2c", screen:"invite", name:"Invite people", note:"No seats left", set:{ seatsLeft:false }, match:(s) => !s.scn.seatsLeft },
    { id:"3a", screen:"accept", name:"Join the team", note:"Invitee opens the link", group:"Joining", match:(s) => !s.scn.expired },
    { id:"3b", screen:"accept", name:"Join the team", note:"Invite expired", set:{ expired:true }, match:(s) => s.scn.expired },
  ],
  start: "1a",
  aliases: {},   // e.g. { "2d": "2b" } after renumbering, so old links still work

  // Guided paths. at(s) says when a step is reached; action adds a helper button to the step.
  paths: [
    { group:"Inviting", items:[
      { id:"invite", title:"Invite a teammate", sub:"An admin invites someone by email", startState:"1a", steps:[
        { at:(s) => s.screen === "members" && !s.p.toast, text:"Press Invite people." },
        { at:(s) => s.screen === "invite", text:"Type an email, or use the button, then press Send invite.", action:{ label:"Fill in email", act:"fillEmail" } },
        { at:(s) => s.screen === "members" && !!s.p.toast, text:"The invite is sent and the toast confirms it.", end:true },
      ]},
      { id:"seats", title:"No seats left", sub:"The plan is full", startState:"1a", setup:{ seatsLeft:false }, steps:[
        { at:(s) => s.screen === "members", text:"Press Invite people." },
        { at:(s) => s.screen === "invite" && !s.scn.seatsLeft, text:"The page stops before the form and explains what to do.", end:true },
      ]},
    ]},
    { group:"Joining", items:[
      { id:"expired", title:"Opening an expired invite", sub:"The link is more than 7 days old", startState:"3b", steps:[
        { at:(s) => s.screen === "accept" && s.scn.expired, text:"The page says who to ask for a new invite.", end:true },
      ]},
    ]},
  ],

  actions: {
    fillEmail: (api) => api.update({ email:"sam@example.com", err:null }),
    pickRole: (api, arg, el, value) => api.update({ role:value }),
  },
  forms: {
    sendInvite: (api, data) => {
      const email = (data.email || "").trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return api.update({ email, role:data.role, err:email ? "That doesn't look like an email address." : "Enter an email address." });
      api.go("members", { toast:`Invite sent to ${email}` });
    },
  },

  decisions: {
    lead: "What this prototype assumes. Replace these with your project's decisions and their sources.",
    sections: [
      { title:"Assumed in the prototype", items:[
        "<b>One email per invite.</b> Bulk invites can come later.",
        "<b>Invites last 7 days.</b> After that the invitee is told who to ask.",
      ]},
      { title:"API changes the design asks for", items:[
        "<b>Seat count before the form.</b> So the page can stop early when the plan is full.",
      ]},
    ],
  },
  sources: [{ label:"Example brief", url:"https://example.com" }],
};
