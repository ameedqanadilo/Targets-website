// The admin page (C3). Signs in with an email link (Supabase auth), shows nothing unless is_admin() is true, and does everything through the
// admin_* database functions of 025_admin.sql. Holds no secret: config.js has only the public project address and anon key.
// Every value from the server is put in the page as text (textContent), never as HTML.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { CONFIG } from "./config.js";
import { STRINGS } from "./i18n.js";

const $ = (id) => document.getElementById(id);
let lang = new URLSearchParams(location.search).get("lang") === "en" || localStorage.getItem("admin.lang") === "en" ? "en" : "ar";
const t = (key, vars = {}) => String(STRINGS[lang][key] ?? key).replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));

/** Builds an element: h("button", { onclick, class: "ghost" }, "text", child, ...). Strings become text nodes. */
function h(tag, attrs = {}, ...kids) {
  const el = tag === "svg" || attrs.svg ? document.createElementNS("http://www.w3.org/2000/svg", tag) : document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "svg" || v == null || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "text") el.textContent = String(v);
    else el.setAttribute(k, v === true ? "" : String(v));
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  return el;
}
const s = (tag, attrs = {}, ...kids) => h(tag, { ...attrs, svg: true }, ...kids);

function toast(text, bad = false) {
  const el = $("toast"); el.textContent = text; el.className = bad ? "toast bad" : "toast"; el.hidden = false;
  clearTimeout(toast.timer); toast.timer = setTimeout(() => { el.hidden = true; }, 5000);
}
/** A confirm dialog; resolves true on OK. `twice` asks a second time ("Are you sure?") for things that cannot be undone. */
async function confirmIt(text, twice = false) {
  const ask = (msg) => new Promise((resolve) => {
    const d = $("confirm"); $("confirm-text").textContent = msg; $("confirm-ok").textContent = t("ok"); $("confirm-cancel").textContent = t("cancel");
    const done = (v) => { d.close(); $("confirm-ok").onclick = $("confirm-cancel").onclick = null; resolve(v); };
    $("confirm-ok").onclick = () => done(true); $("confirm-cancel").onclick = () => done(false); d.oncancel = () => done(false);
    d.showModal();
  });
  if (!(await ask(text))) return false;
  return twice ? ask(t("sure")) : true;
}
/** The error code a function raised (e.g. 'out_of_range'), shown in the page's language. */
function errorText(err) {
  const code = String(err?.message ?? err ?? "").trim();
  return STRINGS[lang][`err.${code}`] ? t(`err.${code}`) : t("err.generic", { code: code || "?" });
}

const configured = Boolean(CONFIG.supabaseUrl && CONFIG.anonKey);
const db = configured ? createClient(CONFIG.supabaseUrl, CONFIG.anonKey, { auth: { persistSession: true, detectSessionInUrl: true } }) : null;
async function rpc(name, args) {
  const { data, error } = await db.rpc(name, args);
  if (error) throw new Error(error.message);
  return data;
}

const TABS = ["dashboard", "events", "economy", "messages", "app", "players"];
let tab = "dashboard";

function frame() {
  document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.title = t("title"); $("title").textContent = t("title"); $("lang").textContent = t("lang.other"); $("signout").textContent = t("signOut");
}

let renderId = 0; // a newer render (e.g. the sign-in event right after the first one) wins; an older one stops at its next await
async function render() {
  const my = ++renderId;
  frame();
  const main = $("main"); main.replaceChildren();
  $("tabs").hidden = true; $("signout").hidden = true;
  if (!configured) { main.append(h("div", { class: "card" }, t("notConfigured"))); return; }
  const { data: { session } } = await db.auth.getSession();
  if (my !== renderId) return;
  if (!session) { main.append(signInCard()); return; }
  $("signout").hidden = false;
  let admin = false;
  try { admin = await rpc("is_admin"); } catch (e) { if (my === renderId) main.append(h("div", { class: "card" }, errorText(e))); return; }
  if (my !== renderId) return;
  if (!admin) { main.append(h("div", { class: "card" }, t("notAdmin"))); return; }
  $("tabs").hidden = false;
  $("tabs").setAttribute("role", "tablist");
  $("tabs").replaceChildren(...TABS.map((id) => h("button", { type: "button", role: "tab", "aria-selected": String(id === tab), class: id === tab ? "" : "ghost", onclick: () => { tab = id; render(); } }, t(`tab.${id}`))));
  main.append(h("p", { class: "muted" }, t("loading")));
  try {
    const view = await VIEWS[tab]();
    if (my === renderId) main.replaceChildren(...[view].flat());
  } catch (e) { if (my === renderId) main.replaceChildren(h("div", { class: "card" }, errorText(e))); }
}

function signInCard() {
  const email = h("input", { type: "email", autocomplete: "email", required: true });
  const send = h("button", { type: "button", onclick: async () => {
    if (!email.value.includes("@")) return;
    send.disabled = true;
    const { error } = await db.auth.signInWithOtp({ email: email.value.trim(), options: { emailRedirectTo: location.origin + location.pathname, shouldCreateUser: false } });
    send.disabled = false;
    if (error) toast(errorText(error), true); else toast(t("signIn.sent"));
  } }, t("signIn.send"));
  return h("div", { class: "card" }, h("h2", {}, t("signIn.title")), h("p", {}, t("signIn.body")), h("label", {}, h("span", {}, t("signIn.email")), email), send);
}

// ---------- the tabs ----------
/** A plain bar chart in SVG: one bar per point, the value on top, the day below. */
function bars(points, label) {
  if (!points.length) return h("p", { class: "muted" }, t("dash.none"));
  const W = 640, H = 160, pad = 18, max = Math.max(1, ...points.map((p) => p.value)), bw = (W - pad * 2) / points.length;
  const svg = s("svg", { viewBox: `0 0 ${W} ${H + 30}`, class: "chart", role: "img", "aria-label": label });
  points.forEach((p, i) => {
    const bh = Math.round((p.value / max) * H), x = pad + i * bw;
    svg.append(s("rect", { x: x + 1, y: H - bh + 10, width: Math.max(1, bw - 2), height: bh }));
    if (points.length <= 31) svg.append(s("text", { x: x + bw / 2, y: H - bh + 6, "text-anchor": "middle" }, String(p.value)));
    if (i % Math.ceil(points.length / 8) === 0) svg.append(s("text", { x: x + bw / 2, y: H + 26, "text-anchor": "middle" }, p.label));
  });
  return svg;
}
const table = (heads, rows) => rows.length ? h("div", { class: "scroll" }, h("table", {}, h("thead", {}, h("tr", {}, heads.map((x) => h("th", {}, x)))), h("tbody", {}, rows.map((r) => h("tr", {}, r.map((c) => h("td", {}, c ?? "—"))))))) : h("p", { class: "muted" }, t("dash.none"));
const card = (title, ...kids) => h("section", { class: "card" }, h("h2", {}, title), ...kids);
const day = (d) => String(d).slice(5, 10);
const utc = (iso) => (iso ? new Date(iso).toISOString().slice(0, 16).replace("T", " ") : "—");
const kindName = (k) => t(`kind.${k}`);

const VIEWS = {
  async dashboard() {
    const st = await rpc("admin_stats", { p_days: 30 });
    const buysByDay = {}; // purchases a day: a count, so different currencies are never added together (the table below has the money per currency)
    for (const r of st.revenue) buysByDay[r.day] = (buysByDay[r.day] ?? 0) + Number(r.purchases);
    return [
      h("div", { class: "kpis card" }, [["dash.players", st.players], ["dash.wau", st.wau], ["dash.mau", st.mau]].map(([k, v]) => h("div", { class: "kpi" }, h("b", {}, String(v)), h("span", {}, t(k))))),
      card(t("dash.dau"), bars(st.dau.map((x) => ({ label: day(x.day), value: x.players })), t("dash.dau"))),
      card(t("dash.new"), bars(st.new_players.map((x) => ({ label: day(x.day), value: x.players })), t("dash.new"))),
      card(t("dash.revenue"), bars(Object.entries(buysByDay).map(([d, v]) => ({ label: day(d), value: v })), t("dash.purchases")),
        table([t("col.day"), t("col.currency"), t("col.purchases"), t("col.revenue")], st.revenue.map((r) => [r.day, r.currency, r.purchases, r.revenue]))),
      card(t("dash.retention"), table([t("dash.cohort"), t("col.players"), t("dash.d1"), t("dash.d7")], st.retention.map((r) => [r.cohort, r.players, r.d1, r.d7]))),
      card(t("dash.tutorial"), bars(st.tutorial.map((x) => ({ label: String(x.step), value: x.players })), t("dash.tutorial"))),
      card(t("dash.stuck"), table([t("col.chapter"), t("col.task"), t("col.players")], st.stuck.map((r) => [r.chapter, r.task, r.players]))),
      card(t("dash.events"), table([t("col.event"), t("col.players")], st.events.map((r) => [r.event, r.players]))),
    ];
  },

  async events() {
    const ev = await rpc("admin_events");
    const stopBtn = (id) => h("button", { type: "button", class: "danger", onclick: async () => {
      if (!(await confirmIt(t("ev.confirmStop", { id }), true))) return;
      try { await rpc("admin_stop_event", { p_id: id }); toast(t("done")); render(); } catch (e) { toast(errorText(e), true); }
    } }, t("ev.stop"));
    const kind = h("select", {}, ["energy_station", "busy_hands", "sweet_fair", "fishing_festival", "explore", "winter", "ramadan", "eid", "summer"].map((k) => h("option", { value: k }, kindName(k))));
    const start = h("input", { type: "datetime-local" }), end = h("input", { type: "datetime-local" });
    const asUtc = (v) => (v ? new Date(`${v}:00Z`).toISOString() : null); // the fields are read as UTC, like every date of the game's calendar
    // C6: a scheduled event that has not started moves in one step (027 admin_move_event), to the dates in the Schedule fields below
    const moveBtn = (id) => h("button", { type: "button", onclick: async () => {
      const a = asUtc(start.value), b = asUtc(end.value);
      if (!a || !b) { toast(t("err.bad_dates"), true); return; }
      if (!(await confirmIt(t("ev.confirmMove", { id, start: utc(a), end: utc(b) })))) return;
      try { await rpc("admin_move_event", { p_id: id, p_start: a, p_end: b }); toast(t("done")); render(); } catch (e) { toast(errorText(e), true); }
    } }, t("ev.move"));
    const schedule = h("button", { type: "button", onclick: async () => {
      const a = asUtc(start.value), b = asUtc(end.value);
      if (!a || !b) { toast(t("err.bad_dates"), true); return; }
      if (!(await confirmIt(t("ev.confirmSchedule", { kind: kindName(kind.value), start: utc(a), end: utc(b) })))) return;
      try { await rpc("admin_schedule_event", { p_kind: kind.value, p_start: a, p_end: b }); toast(t("done")); render(); } catch (e) { toast(errorText(e), true); }
    } }, t("ev.schedule"));
    return [
      card(t("ev.now"), table([t("col.event"), t("ev.start"), t("ev.end"), ""], ev.now.current.map((e) => [`${kindName(e.kind)} (${e.id})`, utc(e.starts_at), utc(e.ends_at), e.kind === "race" ? null : stopBtn(e.id)]))),
      card(t("ev.scheduled"), table([t("col.event"), t("ev.start"), t("ev.end"), ""], ev.scheduled.map((e) => [`${kindName(e.kind)} (${e.id})`, utc(e.starts_at), utc(e.ends_at), new Date(e.starts_at) > new Date() ? h("span", { class: "row" }, moveBtn(e.id), stopBtn(e.id)) : null]))),
      card(t("ev.upcoming"), table([t("col.event"), t("ev.start"), t("ev.end")], ev.upcoming.map((e) => [`${kindName(e.kind)} (${e.id})`, utc(e.starts_at), utc(e.ends_at)]))),
      card(t("ev.schedule"), h("div", { class: "row" }, h("label", {}, h("span", {}, t("ev.kind")), kind), h("label", {}, h("span", {}, t("ev.start")), start), h("label", {}, h("span", {}, t("ev.end")), end), schedule)),
    ];
  },

  async economy() {
    const list = await rpc("admin_get_config");
    const rows = list.map((c) => {
      const input = c.kind === "bool"
        ? h("select", { "aria-label": c.name }, h("option", { value: "true", selected: c.value === true }, t("eco.on")), h("option", { value: "false", selected: c.value !== true }, t("eco.off")))
        : h("input", { type: "number", min: c.min, max: c.max, step: 1, value: c.value ?? "", "aria-label": c.name });
      const save = h("button", { type: "button", onclick: async () => {
        const value = c.kind === "bool" ? input.value === "true" : Number(input.value);
        if (c.kind !== "bool" && (!Number.isInteger(value) || value < c.min || value > c.max)) { toast(t("err.out_of_range"), true); return; }
        if (JSON.stringify(value) === JSON.stringify(c.value)) return;
        if (!(await confirmIt(t("eco.confirm", { name: c.name, old: JSON.stringify(c.value), new: JSON.stringify(value) }), c.name === "purchases.sandbox"))) return;
        try { await rpc("admin_set_config", { p_name: c.name, p_value: value }); toast(t("done")); render(); } catch (e) { toast(errorText(e), true); }
      } }, t("eco.save"));
      return [h("span", {}, h("b", {}, c.name), h("br"), h("span", { class: "muted" }, c.note)), JSON.stringify(c.value), c.kind === "bool" ? "—" : `${c.min} – ${c.max}`, input, save];
    });
    return card(t("tab.economy"), table([t("eco.name"), t("eco.value"), t("eco.range"), t("eco.new"), ""], rows));
  },

  async messages() {
    const f = { ta: h("input", { maxlength: 60, dir: "rtl" }), te: h("input", { maxlength: 60, dir: "ltr" }), ba: h("textarea", { maxlength: 180, rows: 3, dir: "rtl" }), be: h("textarea", { maxlength: 180, rows: 3, dir: "ltr" }) };
    const text = () => ({ p_title_ar: f.ta.value.trim(), p_title_en: f.te.value.trim(), p_body_ar: f.ba.value.trim(), p_body_en: f.be.value.trim() });
    let tried = null, reach = 0; // the text of the last dry run, and how many phones it would reach
    const prevAr = h("div", { class: "phone", dir: "rtl" }), prevEn = h("div", { class: "phone", dir: "ltr" });
    const result = h("p", { class: "muted" });
    const send = h("button", { type: "button", class: "danger", disabled: true });
    send.textContent = t("msg.send");
    const refresh = () => {
      const x = text();
      prevAr.replaceChildren(h("b", {}, x.p_title_ar || "…"), x.p_body_ar || "…"); prevEn.replaceChildren(h("b", {}, x.p_title_en || "…"), x.p_body_en || "…");
      send.disabled = tried !== JSON.stringify(x);
      if (send.disabled && tried) result.textContent = t("msg.needDry");
    };
    Object.values(f).forEach((el) => el.addEventListener("input", refresh));
    const dry = h("button", { type: "button", onclick: async () => {
      try { const r = await rpc("admin_send_push", { ...text(), p_dry_run: true }); reach = r.would_reach; tried = JSON.stringify(text()); refresh(); result.textContent = t("msg.dryResult", { n: reach }); }
      catch (e) { toast(errorText(e), true); }
    } }, t("msg.dry"));
    send.addEventListener("click", async () => {
      if (!(await confirmIt(t("msg.confirm", { n: reach }), true))) return;
      send.disabled = true;
      let queued = false;
      try {
        const q = await rpc("admin_send_push", { ...text(), p_dry_run: false });
        queued = true; tried = null; // the dry run is used up on the server: a second send needs a new dry run
        const { data: { session } } = await db.auth.getSession();
        const res = await fetch(`${CONFIG.supabaseUrl}/functions/v1/send-push`, { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${session.access_token}`, apikey: CONFIG.anonKey }, body: JSON.stringify({ queue_id: q.queue_id }) });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(body.error ?? "network");
        toast(t("msg.sent", { sent: body.sent ?? 0, failed: body.failed_batches ?? 0 }));
      } catch (e) { toast(queued ? t("msg.maybeSent") : errorText(e), true); }
      refresh();
    });
    refresh();
    return card(t("tab.messages"),
      h("label", {}, h("span", {}, t("msg.titleAr")), f.ta), h("label", {}, h("span", {}, t("msg.bodyAr")), f.ba),
      h("label", {}, h("span", {}, t("msg.titleEn")), f.te), h("label", {}, h("span", {}, t("msg.bodyEn")), f.be),
      h("h2", {}, t("msg.preview")), h("div", { class: "row" }, prevAr, prevEn),
      h("div", { class: "row" }, dry, send), result);
  },

  async app() {
    const on = h("input", { type: "checkbox" }), ar = h("textarea", { maxlength: 300, rows: 2, dir: "rtl" }), en = h("textarea", { maxlength: 300, rows: 2, dir: "ltr" });
    const saveM = h("button", { type: "button", onclick: async () => {
      if (!(await confirmIt(t("app.confirmMaintenance", { state: on.checked ? t("eco.on") : t("eco.off") }), on.checked))) return;
      try { await rpc("admin_set_maintenance", { p_on: on.checked, p_message_ar: ar.value.trim(), p_message_en: en.value.trim() }); toast(t("done")); } catch (e) { toast(errorText(e), true); }
    } }, t("app.saveMaintenance"));
    const ver = h("input", { placeholder: "1.0.0", inputmode: "decimal", dir: "ltr" });
    const saveV = h("button", { type: "button", onclick: async () => {
      if (!/^\d{1,3}(\.\d{1,3}){0,2}$/.test(ver.value.trim())) { toast(t("err.bad_version"), true); return; }
      if (!(await confirmIt(t("app.confirmVersion", { v: ver.value.trim() }), true))) return;
      try { await rpc("admin_set_min_version", { p_version: ver.value.trim() }); toast(t("done")); } catch (e) { toast(errorText(e), true); }
    } }, t("app.saveVersion"));
    return [
      card(t("app.maintenance"), h("label", {}, on, " ", t("app.maintenanceOn")), h("label", {}, h("span", {}, t("app.messageAr")), ar), h("label", {}, h("span", {}, t("app.messageEn")), en), saveM),
      card(t("app.minVersion"), h("div", { class: "row" }, ver, saveV)),
    ];
  },

  async players() {
    const id = h("input", { size: 38, dir: "ltr", placeholder: "00000000-0000-0000-0000-000000000000" });
    const out = h("div");
    const uuid = () => (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id.value.trim()) ? id.value.trim().toLowerCase() : null);
    const look = async () => {
      const pid = uuid(); if (!pid) { toast(t("err.not_found"), true); return; }
      try {
        const p = await rpc("admin_player_lookup", { p_player: pid });
        const fields = ["level", "xp", "coins", "gems", "energy", "has_paid", "locale", "tutorial_step", "created_at", "tasks_done", "last_task", "last_session", "purchases"];
        const currency = h("select", {}, ["coins", "gems", "energy"].map((c) => h("option", { value: c }, t(`cur.${c}`))));
        const amount = h("input", { type: "number", min: 1, step: 1 }), reason = h("input", { maxlength: 200, size: 30 });
        const give = h("button", { type: "button", class: "danger", onclick: async () => {
          const n = Number(amount.value);
          if (!Number.isInteger(n) || n <= 0) { toast(t("err.bad_amount"), true); return; }
          if (reason.value.trim().length < 5) { toast(t("err.reason_needed"), true); return; }
          if (!(await confirmIt(t("pl.confirm", { amount: n, currency: t(`cur.${currency.value}`), id: pid }), true))) return;
          try { await rpc("admin_grant", { p_player: pid, p_currency: currency.value, p_amount: n, p_reason: reason.value.trim() }); toast(t("done")); look(); } catch (e) { toast(errorText(e), true); }
        } }, t("pl.give"));
        out.replaceChildren(
          card(pid, table([t("eco.name"), t("eco.value")], fields.map((k) => [t(`field.${k}`), typeof p[k] === "boolean" ? t(p[k] ? "yes" : "no") : p[k]])),
            h("h2", {}, t("field.admin_grants")), table([t("col.day"), t("pl.currency"), t("pl.amount"), t("pl.reason")], (p.admin_grants ?? []).map((g) => [utc(g.at), t(`cur.${g.args.currency}`), g.args.amount, g.args.reason]))),
          card(t("pl.grant"), h("div", { class: "row" }, h("label", {}, h("span", {}, t("pl.currency")), currency), h("label", {}, h("span", {}, t("pl.amount")), amount), h("label", {}, h("span", {}, t("pl.reason")), reason), give)));
      } catch (e) { out.replaceChildren(); toast(errorText(e), true); }
    };
    return [card(t("tab.players"), h("div", { class: "row" }, h("label", {}, h("span", {}, t("pl.id")), id), h("button", { type: "button", onclick: look }, t("pl.lookup")))), out];
  },
};

$("lang").addEventListener("click", () => { lang = lang === "ar" ? "en" : "ar"; localStorage.setItem("admin.lang", lang); render(); });
$("signout").addEventListener("click", async () => { await db.auth.signOut(); render(); });
if (db) db.auth.onAuthStateChange((event) => { if (event === "SIGNED_IN" || event === "SIGNED_OUT") render(); });
render();
