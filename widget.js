const FULL = { maxWidth: "infinity", maxHeight: "infinity" }, LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const GROUND = { light: "#17414C", dark: "#0F2A32" }, WELL = { light: "#255763", dark: "#1C404B" }, INK = "#FFF4E3", GRAY = "#FFF4E3BF", TINT = "#FFA24A", EMPTY = "#FFF4E333";
const HOUR = 3600000, LOW = 30;
// The 4 stats: name, icon, the word when it is low, what helps
const STATS = [
  { k: "food", name: "Kenyang", icon: "bowl-food", low: "Lapar", need: "Butuh makan" },
  { k: "mood", name: "Mood", icon: "smiley", low: "Bosan", need: "Butuh main" },
  { k: "energy", name: "Energi", icon: "lightning", low: "Ngantuk", need: "Butuh tidur" },
  { k: "clean", name: "Bersih", icon: "drop", low: "Dekil", need: "Butuh mandi" },
];
// Points per hour for food, mood, energy, clean. An activity that is never ended stops by itself after CAP hours
const RATE = { idle: [-8, -5, -6, -4], tidur: [-4, 0, 12.5, -2], main: [-8, 20, -8, -4], olahraga: [-14, 10, -15, -20], kerja: [-8, -6, -9, -4] };
const CAP = { tidur: 12, main: 4, olahraga: 3, kerja: 12 };
const DOING = { tidur: "Tidur", main: "Main", olahraga: "Olahraga", kerja: "Kerja" };
const FOODS = [
  { k: "makan", name: "Makan", icon: "bowl-food", line: "+40 kenyang", add: [40, 0, 0, 0], say: ["Nyam!", "Cukup!"] },
  { k: "camilan", name: "Camilan", icon: "cake", line: "+15 mood", add: [5, 15, 0, 0], say: ["Enak!", "Lagi!"] },
  { k: "kopi", name: "Kopi", icon: "coffee", line: "+20 energi", add: [0, 0, 20, 0], say: ["Melek!", "Segar!"] },
];
const ACTS = [
  { k: "main", name: "Main", icon: "game-controller", line: "Mood naik" },
  { k: "olahraga", name: "Olahraga", short: "Sport", icon: "barbell", line: "Bikin lapar" },
  { k: "kerja", name: "Kerja", icon: "briefcase", line: "Bikin capek" },
];

const doingAt = (s, t) => (s.doing && t < s.doing.since + CAP[s.doing.k] * HOUR ? s.doing.k : null);
const valuesAt = (s, t) => {
  const at = s.at || t, end = s.doing ? s.doing.since + CAP[s.doing.k] * HOUR : at, mid = Math.max(at, Math.min(t, end));
  const run = (v, from, to, mode) => v.map((x, i) => Math.max(0, Math.min(100, x + (RATE[mode][i] - (s.sick && mode !== "tidur" && (i === 1 || i === 2) ? 3 : 0)) * Math.max(0, to - from) / HOUR)));
  return run(s.doing ? run(s.v, at, mid, s.doing.k) : s.v, mid, t, "idle");
};
const lowAt = (s, now, i) => { for (let t = now; t < now + 48 * HOUR; t += HOUR / 6) if (valuesAt(s, t)[i] < LOW) return t; return now + 48 * HOUR; };
const settle = ctx => { const s = ctx.state, v = valuesAt(s, ctx.now), k = doingAt(s, ctx.now); s.v = v; s.at = ctx.now; if (!s.born) s.born = ctx.now; if (!k) s.doing = null; return s; };
const speak = (s, now, words) => { s.say = s.say === words[0] ? words[1] : words[0]; s.sayAt = now; };
const midnight = at => new Date(at).setHours(0, 0, 0, 0);
const clock = (ctx, ms) => new Intl.DateTimeFormat("id-ID", { hour: "numeric", minute: "2-digit", hour12: ctx.units.hours === 12, timeZone: ctx.timeZone }).format(new Date(ms));

// The cat, 16 x 14 pixels. O fur, D stripe, W muzzle, P pink, K a hole (eyes, mouth), Z ink, B blue, R red
const COLOR = { O: "#F68B2C", D: "#C75F12", W: "#FFE9CC", P: "#FF9DA8", Z: INK, B: "#6CC7F2", R: "#F2594B", M: "#8A6A4A" };
const CAT = ["................", "..O..........O..", "..OO........OO..", "..OPO..DD..OPO..", "..OOOOODDOOOOO..", ".OOOOODDDDOOOOO.", ".OOOOOOOOOOOOOO.", ".OOWKOOOOOOWKOO.", ".OOKKOOOOOOKKOO.", ".DOOOWWPPWWOOOD.", ".OOOWWKWWKWWOOO.", "..OOOWWKKWWOOO..", "...OOOOOOOOOO...", "..OOWWOOOOWWOO.."];
const JOY = { 7: ".OOOKOOOOOOKOOO.", 8: ".OOKOKOOOOKOKOO." }, SAD = { 7: ".OOOOOOOOOOOOOO.", 10: ".OOOWWWKKWWWOOO." };
const FACE = {
  happy: JOY, fine: {}, low: SAD,
  dirty: { ...SAD, 5: ".OOMMODDDDOOOOO.", 6: ".OOOMOOOOOOOMMO.", 12: "...OMMOOOOOO...." , 13: "..OOMWOOOOWMOO.." },
  tidur: { 0: "......ZZZ.......", 1: "..O.....Z....O..", 2: "..OO...ZZZ..OO..", 7: ".OOOOOOOOOOOOOO.", 8: ".OKKKOOOOOOKKKO.", 10: ".OOOWWWKKWWWOOO.", 11: "..OOOWWWWWWOOO.." },
  main: { ...JOY, 0: ".......RR.......", 1: "..O...RRRR...O..", 2: "..OO..RRRR..OO..", 3: "..OPO..RR..OPO.." },
  olahraga: { 5: ".BBBBBBBBBBBBBB.", 6: ".BBBBBBBBBBBBBB." },
  kerja: { 6: ".OKKKKOOOOKKKKO.", 7: ".OKWWKKKKKKWWKO.", 8: ".OKKKKOOOOKKKKO." },
  sick: { ...SAD, 1: "..O...BBBB...O..", 2: "..OO.BBBBBB.OO..", 3: "..OPOBBBBBBOPO.." },
};
const cat = (face, h, label) => { const rows = CAT.map((r, i) => FACE[face][i] || r); return Dots({ data: rows.join("").split("").map(c => COLOR[c] || null), columns: 16, gap: 0.06, shape: "square", empty: "clear", width: h / 14 * 16, height: h, label, accentable: true }); };

// What every size reads from the state
const look = ctx => {
  const s = ctx.state, v = valuesAt(s, ctx.now), k = doingAt(s, ctx.now), min = v.indexOf(Math.min(...v)), low = v[min] < LOW, fresh = s.say && ctx.now - s.sayAt < 60000;
  const pct = v.map(x => Math.round(x / 5) * 5);
  const word = fresh ? s.say : k ? DOING[k] : s.sick ? "Sakit" : low ? STATS[min].low : v[min] >= 55 ? "Senang" : "Santai";
  const face = k === "tidur" ? k : s.sick ? "sick" : k || (fresh ? "happy" : low ? (min === 3 ? "dirty" : "low") : v[min] >= 55 ? "happy" : "fine");
  return { s, v, k, min, low, pct, word, face, menu: (s.view || {})[ctx.family] || "" };
};
const t = (s, font, weight = "regular", o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });
const second = (s, font = 15, o = {}) => t(s, font, "regular", { color: GRAY, ...o });
const key = (label, action, args, o = {}, on = false) => Button({ action, args, style: "plain" }, t(label, o.height ? 15 : 13, "semibold", { height: 40, maxWidth: "infinity", clip: "capsule", ...(on ? { color: GROUND, background: INK } : { border: { color: EMPTY, width: 1 } }), ...o }));
const iconKey = (label, icon, action, args, on) => Button({ action, args, style: "plain" }, Icon(icon, { label, font: 17, width: 32, height: 36, cornerRadius: 12, style: on ? "fill" : "bold", color: on ? GROUND : INK, background: on ? INK : WELL }));
const blocks = (p, n, w, h, label) => Dots({ data: Array.from({ length: n }, (_, i) => (i < Math.round(p / 100 * n) ? 1 : 0)), columns: n, gap: 0.2, shape: "rounded", color: p < LOW ? TINT : INK, empty: EMPTY, width: w, height: h, label });
const bar = (L, i, w, h, named) => { const S = STATS[i], p = L.pct[i], bw = w - 26 - 44 - (named ? 74 : 4);
  return HStack({ spacing: 0, height: h, width: w }, Icon(S.icon, { font: 17, color: p < LOW ? TINT : INK, width: 26, frameAlign: "leading", label: S.name }), named ? t(S.name, 15, "regular", { width: 74, frameAlign: "leading" }) : null,
    blocks(p, 10, bw, bw / 10, S.name + " " + p + "%"), Spacer({ minLength: 0 }), t(p + "%", named ? 15 : 13, "semibold", { width: 44, frameAlign: "trailing", monospacedDigit: true, contentTransition: "numericText" })); };
const bars = (L, w, named) => VStack({ spacing: named ? 8 : 0 }, STATS.map((_, i) => bar(L, i, w, named ? 22 : 20, named)));

const pick = (menu, i) => (menu === "eat" ? ["eat", { k: FOODS[i].k }, FOODS[i]] : ["start", { k: ACTS[i].k }, ACTS[i]]);
const rows = (menu, w, rh) => VStack({ spacing: 8, margin: { horizontal: -4 } }, [0, 1, 2].map(i => { const [action, args, o] = pick(menu, i);
  return Button({ action, args, style: "plain" }, HStack({ spacing: 12, width: w + 8, height: rh, padding: { horizontal: 12 }, background: WELL, cornerRadius: 12 }, Icon(o.icon, { font: 17, style: "fill", color: TINT, width: 24 }), t(o.name, 15, "semibold", LEFT), second(o.line, 15, { fixedSize: true }))); }));
const tiles = (menu, w) => HStack({ spacing: 8, width: w, margin: { trailing: -4 } }, [0, 1, 2].map(i => { const [action, args, o] = pick(menu, i);
  return Button({ action, args, style: "plain" }, VStack({ spacing: 6, width: (w - 16) / 3, height: 80, background: WELL, cornerRadius: 12 }, Icon(o.icon, { font: 17, style: "fill", color: TINT }), t(o.short || o.name, 13, "semibold"))); }));
const keys = L => HStack({ spacing: 8, height: 40, margin: { horizontal: -4 } },
  key(L.menu === "eat" ? "Tutup" : "Makan", "go", { to: "eat" }, {}, !L.k && L.menu !== "act"),
  L.k && L.k !== "tidur" ? key("Selesai", "end", {}, { width: 90 }, true) : key(L.menu === "act" ? "Tutup" : "Aktivitas", "go", { to: "act" }, { width: 90 }, L.menu === "act"),
  L.k === "tidur" ? key("Bangun", "end", {}, {}, true) : key("Tidur", "start", { k: "tidur" }), key("Mandi", "bath"));
const sickKey = L => Button({ action: "sick", style: "plain" }, HStack({ spacing: 6, height: 32, width: 122, clip: "capsule", border: { color: EMPTY, width: 1 } }, Icon("thermometer", { font: 17, color: INK }), t(L.s.sick ? "Sembuh" : "Sakit", 15, "semibold", { padding: { trailing: 4 } })));
const plan = (ctx, L) => STATS.map((S, i) => ({ S, at: lowAt(L.s, ctx.now, i) })).sort((a, b) => a.at - b.at);
const whenOf = (ctx, at) => (at <= ctx.now ? "sekarang" : ["", "besok ", "lusa "][Math.round((midnight(at) - midnight(ctx.now)) / 86400000)] + clock(ctx, at));
const nextLine = (ctx, L) => { if (L.k) return "Sejak " + clock(ctx, L.s.doing.since); const p = plan(ctx, L)[0]; return p.at <= ctx.now ? STATS[L.min].need : p.S.low + (ctx.units.hours === 12 ? " " : " jam ") + clock(ctx, p.at); };
const age = (ctx, L) => { const n = Math.round((midnight(ctx.now) - midnight(L.s.born || ctx.now)) / 86400000); return n ? "Umur " + n + " hari" : "Hari pertama"; };
const soon = (ctx, L, rh) => List({ id: "soon", spacing: 0 }, Header({ height: 30 }, t("Jadwal rawat", 17, "semibold", LEFT)),
  plan(ctx, L).map(p => HStack({ spacing: 8, height: rh, maxWidth: "infinity" }, t(p.S.low, 15, "semibold", LEFT), second(whenOf(ctx, p.at), 15, { fixedSize: true, color: p.at <= ctx.now ? TINT : GRAY }))));
const top = (ctx, L, h, w) => HStack({ spacing: 12, height: h, width: w }, cat(L.face, h, "Kucing oren, " + L.word),
  VStack({ align: "leading", spacing: 7, ...LEFT }, t(L.word, 28, "bold", { minScale: 0.85 }), second(nextLine(ctx, L), 15, { minScale: 0.85 }), second(age(ctx, L), 15), Spacer({ minLength: 0 }), sickKey(L)));

widget = {
  layout: 2,
  initialState: { v: [60, 75, 80, 90], at: 0, born: 0, doing: null, sick: 0, view: {}, say: "", sayAt: 0, ate: 0 },
  refreshMinutes: 240,
  leftOut: { small: ["go", "sick", "bath"] },
  async load(ctx) { if (!ctx.state.at) settle(ctx); },
  timeline(ctx) {   // the stats fall with the clock: a picture each 40 minutes for 12 hours, then a few more
    const out = Array.from({ length: 18 }, (_, i) => ctx.now + (i + 1) * 40 * 60000).concat([15, 18, 21, 24].map(h => ctx.now + h * HOUR));
    if (ctx.state.say) out.push(ctx.state.sayAt + 61000);
    return out.filter(at => at > ctx.now).sort((a, b) => a - b).map(at => ({ at, state: {} }));
  },
  relevantNow(ctx) { const L = look(ctx); return L.low && !L.k; },
  actions: {
    go(ctx, a) { const s = settle(ctx), now = (s.view || {})[ctx.family]; s.view = { ...s.view, [ctx.family]: now === a.to ? "" : a.to }; },
    eat(ctx, a) { const s = settle(ctx), f = FOODS.find(x => x.k === a.k) || FOODS[0]; if (s.doing && s.doing.k === "tidur") s.doing = null; s.v = s.v.map((x, i) => Math.min(100, x + f.add[i])); s.view = { ...s.view, [ctx.family]: "" }; s.ate = ctx.now; speak(s, ctx.now, f.say); },
    bath(ctx) { const s = settle(ctx); if (s.doing && s.doing.k === "tidur") s.doing = null; s.v[3] = 100; speak(s, ctx.now, ["Wangi!", "Bersih!"]); },
    start(ctx, a) { const s = settle(ctx); s.doing = { k: a.k, since: ctx.now }; s.say = ""; s.view = { ...s.view, [ctx.family]: "" }; },
    end(ctx) { const s = settle(ctx), k = s.doing && s.doing.k; s.doing = null; speak(s, ctx.now, k === "tidur" ? ["Bangun!", "Segar!"] : ["Beres!", "Mantap!"]); },
    sick(ctx) { const s = settle(ctx); s.sick = s.sick ? 0 : ctx.now; s.say = ""; },
  },
  render(ctx) {
    const f = ctx.family, W = ctx.width - 40, H = ctx.height - 40, L = look(ctx);
    const root = { containerBackground: { linear: [GROUND, GROUND] }, tint: TINT, color: INK, design: "rounded", padding: { horizontal: 4, top: 4 }, ...FULL };   // buttons end 16 from the edge
    if (f === "small") {
      const care = L.k ? [L.k === "tidur" ? "Bangun" : "Selesai", "end", {}] : [["Makan", "eat", { k: "makan" }], ["Main", "start", { k: "main" }], ["Tidur", "start", { k: "tidur" }], ["Mandi", "bath", {}]][L.min];
      const ch = H + 4 - 36 - 8 - 24 - 2;
      return VStack({ ...root, spacing: 8 }, VStack({ align: "leading", spacing: 2, ...LEFT }, t(L.word, 20, "bold", { height: 24 }),
        HStack({ spacing: 8, height: ch, maxWidth: "infinity" }, cat(L.face, ch, "Kucing oren, " + L.word), VStack({ spacing: 2, ...FULL }, [0, 2].map(j => HStack({ spacing: 6, ...FULL }, [j, j + 1].map(i => VStack({ spacing: 2 }, Icon(STATS[i].icon, { font: 17, style: "fill", color: L.pct[i] < LOW ? TINT : INK, width: 22, height: 20 }), blocks(L.pct[i], 4, 22, 5, STATS[i].name + " " + L.pct[i] + "%")))))))),
        VStack({ margin: { horizontal: -4 }, height: 36 }, key(care[0], care[1], care[2], { height: 36 }, true)));
    }
    if (f === "medium") {
      const ch = 88, rw = W - ch / 14 * 16 - 12;
      return HStack({ ...root, spacing: 12 }, VStack({ align: "leading", spacing: 0, maxHeight: "infinity", width: ch / 14 * 16, margin: { bottom: 4 } }, t(L.word, 20, "bold", { height: 24, minScale: 0.85 }), Spacer({ minLength: 0 }), cat(L.face, ch, "Kucing oren, " + L.word)),
        VStack({ spacing: 0, width: rw, maxHeight: "infinity" }, L.menu ? tiles(L.menu, rw + 4) : bars(L, rw, false), Spacer({ minLength: 8 }),
          HStack({ spacing: 0, width: rw + 4, margin: { trailing: -4 } }, [iconKey(L.menu === "eat" ? "Tutup pilihan makan" : "Pilih makan", "bowl-food", "go", { to: "eat" }, L.menu ? L.menu === "eat" : !L.k), L.k && L.k !== "tidur" ? iconKey("Selesai", "check", "end", {}, true) : iconKey(L.menu === "act" ? "Tutup aktivitas" : "Pilih aktivitas", "game-controller", "go", { to: "act" }, L.menu === "act"),
            L.k === "tidur" ? iconKey("Bangun", "sun", "end", {}, true) : iconKey("Tidur", "moon", "start", { k: "tidur" }), iconKey("Mandi", "drop", "bath"), iconKey(L.s.sick ? "Sembuh" : "Sakit", "thermometer", "sick", {}, !!L.s.sick)].flatMap((b, i) => (i ? [Spacer({ minLength: 8 }), b] : [b])))));
    }
    if (f === "extraWide") { const w = (W - 32) / 2, room = H + 4 - 112 - 16;
      return HStack({ ...root, spacing: 32 }, VStack({ spacing: 16, width: w }, HStack({ height: 34, maxWidth: "infinity" }, t(L.word, 28, "bold", LEFT), sickKey(L)), cat(L.face, H + 4 - 34 - 40 - 32, "Kucing oren, " + L.word), keys(L)),
        VStack({ spacing: 16, width: w }, bars(L, w, true), L.menu ? rows(L.menu, w, (room - 16) / 3) : soon(ctx, L, (room - 38) / 4))); }
    const xl = f === "extraLarge", th = xl ? 128 : H + 4 - 112 - 40 - 32, room = xl ? H + 4 - th - 112 - 40 - 48 : 112;
    return VStack({ ...root, spacing: 16 }, top(ctx, L, th, W), xl || !L.menu ? bars(L, W, true) : rows(L.menu, W, (room - 16) / 3), xl ? (L.menu ? rows(L.menu, W, (room - 16) / 3) : soon(ctx, L, (room - 38) / 4)) : null, keys(L));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const L = look(ctx); return Gauge({ value: L.pct[L.min], max: 100, valueLabel: String(L.pct[L.min]), label: STATS[L.min].name, style: "circularCapacity" }); },
    rectangular: ctx => { const L = look(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, HStack({ spacing: 4 }, Icon("cat", { font: 14, style: "fill" }), Text(L.word, { font: 15, weight: "semibold", lineLimit: 1 })), Text(STATS[L.min].name + " " + L.pct[L.min] + "%", { font: 15, lineLimit: 1 }), Progress({ value: L.pct[L.min], total: 100 })); },
    inline: ctx => { const L = look(ctx); return Text("Oyen, " + STATS[L.min].name + " " + L.pct[L.min] + "%", { lineLimit: 1 }); },
  },
  control: ctx => ({ title: "Beri makan", value: ctx.state.ate ? "Makan " + clock(ctx, ctx.state.ate) : "Belum makan", icon: "paw-print", action: "eat", args: { k: "makan" } }),
};
