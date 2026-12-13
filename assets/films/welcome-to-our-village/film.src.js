/* Runtime do filme: lê window.FILM e ASSETS (SVG da biblioteca _shared), desenha o quadro do tempo t (determinístico). */
const FILM = window.FILM, W = 1280, H = 720, NS = "http://www.w3.org/2000/svg";
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, f2 = v => Math.round(v * 100) / 100;
const EASE = { l: k => k, io: k => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2), o: k => 1 - Math.pow(1 - k, 3), s: k => (k < 1 ? 0 : 1) };
// keys: [[t, valor, ease]] — valor numérico; o ease vale para o trecho que termina na chave
function track(keys) { return t => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) { const [t1, v1, e] = keys[i], [t0, v0] = keys[i - 1]; if (t <= t1) return lerp(v0, v1, (EASE[e || "io"])((t - t0) / (t1 - t0))); } return keys[keys.length - 1][1]; }; }
const step = keys => t => { let v = keys[0][1]; for (const [k, x] of keys) if (t >= k) v = x; return v; };
// envelope 0..1: sobe em r, segura, desce em f
const env = (t, a, b, r = .3, f = .3) => clamp((t - a) / r, 0, 1) * clamp((b - t) / f, 0, 1);
const REDUCED = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const el = (tag, attrs, parent, html) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (html != null) n.innerHTML = html; if (parent) parent.appendChild(n); return n; };

// ---------- cenas ----------
// cam: [z0,z1, cx0,cx1, cy0,cy1]
const SC = {
  S01: { bg: "village-square", cam: [1.02, 1.1, 640, 640, 380, 372], feet: 640, tint: null },
  S02: { bg: "village-street", cam: [1.16, 1.16, 470, 810, 380, 380], feet: 650, tint: null },
  S03: { bg: "living-room", cam: [1.0, 1.08, 640, 700, 380, 372], feet: 650, tint: null },
  S04: { bg: "kitchen", cam: [1.0, 1.08, 640, 700, 380, 372], feet: 650, tint: null },
  S05: { bg: "village-square", cam: [1.12, 1.0, 640, 640, 372, 380], feet: 650, tint: "#FFB45A" }
};
const SCENES = FILM.scenes.map(s => ({ ...s, key: s.id.slice(0, 3), ...SC[s.id.slice(0, 3)] }));
const CS = .74; // escala dos personagens

// ---------- roteiro de movimento por ator ----------
// x(t): posição dos pés; view(t) quando parado; gestos: lista de eventos
const X = {
  lexo: track([[0, -160], [0.4, -160], [3.6, 520, "o"], [20.4, 520], [20.41, -170], [20.6, -170], [23.5, 430, "o"], [31.9, 430], [32, -500], [51, -500], [51.01, -500], [62.5, -500], [62.51, 640], [69, 640]]),
  oliver: track([[0, -330], [0.9, -330], [4.0, 270, "o"], [20.4, 270], [20.41, -40], [20.6, -40], [23.6, 640, "o"], [27.5, 640], [32, 640], [32.01, 860], [37, 860], [51, 860], [51.01, 860], [62.5, 860], [62.51, 830], [69, 830]]),
  charlie: track([[0, 1500], [5.5, 1500], [8.1, 900, "o"], [20.4, 900], [20.41, 470], [20.6, 470], [23.4, 920, "o"], [31.9, 920], [32, 470], [46, 470], [51, 470], [51.01, 1110], [56.5, 1110], [58.6, 740, "io"], [62.5, 740], [62.51, 450], [69, 450]])
};
const FACE = { // quando parado (não andando): front | left | right
  lexo:    step([[0, "right"], [3.7, "front"], [20.4, "right"], [23.6, "front"], [28.5, "front"], [32, "front"], [51, "right"], [62.5, "front"]]),
  oliver:  step([[0, "right"], [4.2, "right"], [8.3, "right"], [20.4, "right"], [23.7, "front"], [32, "left"], [51, "right"], [58.6, "front"], [62.5, "front"]]),
  charlie: step([[0, "left"], [8.2, "front"], [11.2, "left"], [20.4, "right"], [23.5, "left"], [26.4, "front"], [28.6, "right"], [32, "front"], [51, "left"], [58.7, "front"], [62.5, "front"]])
};
const BASEEXPR = {
  lexo:    step([[0, "happy"], [62.5, "happy"]]),
  oliver:  step([[0, "curious"], [3.5, "surprised"], [6.5, "curious"], [8.2, "neutral"], [13.8, "happy"], [17.9, "neutral"], [23.7, "curious"], [26.5, "neutral"], [28.2, "happy"], [32, "neutral"], [37.7, "curious"], [40.8, "surprised"], [41.7, "happy"], [43.7, "neutral"], [47.0, "happy"], [51, "neutral"], [55.7, "neutral"], [58.4, "thinking"], [59.5, "happy"], [62.5, "happy"]]),
  charlie: step([[0, "neutral"], [5.4, "happy"], [11.3, "curious"], [13.8, "happy"], [23.4, "neutral"], [26.4, "happy"], [32, "happy"], [43.7, "happy"], [51, "curious"], [55.7, "happy"], [62.5, "happy"]])
};
// eventos de pose: {a,b, type, ...}
const EV = {
  lexo: [{ a: 3.7, b: 6.0, type: "open" }, { a: 63.9, b: 66.8, type: "pointBoth" }, { a: 67.2, b: 68.8, type: "wave", arm: "R" }],
  oliver: [
    { a: 13.7, b: 15.6, type: "raise", arm: "R", ang: 50 }, { a: 16.4, b: 18.2, type: "nod" }, { a: 23.6, b: 26.0, type: "look" },
    { a: 36.3, b: 37.7, type: "reach", arm: "R" }, { a: 37.7, b: 39.4, type: "holdBook" }, { a: 46.0, b: 47.0, type: "reach", arm: "R" },
    { a: 54.5, b: 59.4, type: "stir", arm: "R" }, { a: 57.0, b: 58.4, type: "steer" }, { a: 62.7, b: 66.8, type: "wave", arm: "R", slow: true }
  ],
  charlie: [
    { a: 8.3, b: 10.4, type: "hand", arm: "L" }, { a: 11.3, b: 12.8, type: "tilt" }, { a: 26.4, b: 28.2, type: "shrug" },
    { a: 33.8, b: 36.0, type: "point", arm: "R", ang: 78 }, { a: 40.6, b: 42.6, type: "point", arm: "R", ang: 78 },
    { a: 43.6, b: 45.8, type: "point", arm: "L", ang: 78 }, { a: 47.0, b: 49.0, type: "point", arm: "R", ang: 78 },
    { a: 53.0, b: 54.6, type: "tilt" }, { a: 59.3, b: 61.2, type: "hand" }, { a: 62.7, b: 66.8, type: "wave", arm: "L", slow: true }
  ]
};
// ator parado em cena sem dados (fora da tela): invisível
const VIS = { lexo: [0, 69], oliver: [0, 69], charlie: [0, 69] };

// ---------- construção ----------
let root, stage, G = {}, actors = {}, scenesG = {}, propEls = {}, fxLayer, fadeEl, tintEl;
function buildChar(key, cid) {
  const C = ASSETS.char[cid], g = el("g", { id: "actor-" + key });
  const a = { key, cid, C, g, views: {} };
  for (const v of ["front", "left", "right"]) {
    const V = C.views[v], vg = el("g", { class: "view-" + v }, g), bob = el("g", {}, vg), P = {};
    const layer = n => P[n] = el("g", {}, bob);
    const order = v === "front" ? ["tail", "legL", "legR", "armL", "armR", "body"] : ["tail", "legL", "legR", "body", "armL", "armR"]; // de lado, os braços ficam à frente do corpo
    for (const n of order) { const p = layer(n); p.innerHTML = V.parts[n]; }
    const head = el("g", {}, bob); P.head = head;
    for (const n of ["earL", "earR"]) { const p = el("g", {}, head); p.innerHTML = V.parts[n]; P[n] = p; }
    el("g", {}, head, V.parts.head);
    P.eyes = {}; for (const n of C.variants.eyes) P.eyes[n] = el("g", {}, head, V.parts[n]);
    P.brows = {}; for (const n of C.variants.brows) P.brows[n] = el("g", {}, head, V.parts[n]);
    P.mouths = {}; for (const n of C.variants.mouth) P.mouths[n] = el("g", {}, head, V.parts[n]);
    const sc = el("g", {}, bob, V.parts.scarf); P.scarf = sc; P.scarfHead = null;
    P.bob = bob; P.piv = Object.fromEntries(V.layers.map(l => [l.part, l.pivot]));
    a.views[v] = { vg, P };
  }
  return a;
}
function build() {
  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, width: "100%", height: "100%", preserveAspectRatio: "xMidYMid slice", role: "img" });
  root = svg; stage = el("g", {}, svg);
  for (const s of SCENES) {
    const sg = el("g", { id: "scene-" + s.key }, stage), g = {};
    g.base = el("g", {}, sg, ASSETS.bg[s.bg].base); g.distant = el("g", {}, sg, ASSETS.bg[s.bg].distant); g.middle = el("g", {}, sg, ASSETS.bg[s.bg].middle);
    g.front = el("g", {}, sg, ASSETS.bg[s.bg].front); g.world = el("g", {}, sg);
    g.back = el("g", {}, g.world); g.actors = el("g", {}, g.world); g.fore = el("g", {}, g.world); g.fx = el("g", {}, g.world);
    g.root = sg; scenesG[s.key] = g;
  }
  for (const key of ["lexo", "oliver", "charlie"]) { actors[key] = buildChar(key, { lexo: "lexo", oliver: "rabbit", charlie: "dog" }[key]); }
  // mesa, cadeira, mochila, livro, panela etc. (S03/S04)
  const T = ASSETS.furn["wooden-table"], g3 = scenesG.S03;
  const tg = el("g", { transform: "translate(700,650) scale(.72)" }, g3.back); // pés da mesa em (850,640)
  const place = (g, svg, pivot) => el("g", { transform: `translate(${-pivot[0]},${-pivot[1]})` }, g, svg);
  propEls.tableBack = el("g", { transform: "translate(-230,-307)" }, tg, T.svg["back-legs"]);
  propEls.tableTop = el("g", { transform: "translate(-230,-307)" }, tg, T.svg["top"]);
  propEls.tableFront = el("g", { transform: "translate(-230,-307)" }, tg, T.svg["front-legs"]);
  // mochila e cadeira (a mochila fica por baixo/atrás da cadeira)
  propEls.backpack = el("g", {}, g3.back, `<g transform="translate(-100,-176)">${ASSETS.obj.backpack.svg}</g>`);
  propEls.chair = el("g", {}, g3.back, `<g transform="translate(-100,-192)">${ASSETS.obj.chair.svg}</g>`);
  propEls.book = el("g", {}, g3.fore, `<g transform="translate(-100,-150)">${ASSETS.obj.book.svg}</g>`);
  propEls.map = el("g", {}, scenesG.S01.fore, `<g transform="translate(-75,-153)">${ASSETS.obj.map.svg}</g>`);
  const g4 = scenesG.S04;
  propEls.pot = el("g", {}, g4.back, `<g transform="translate(-100,-168)">${ASSETS.obj["cooking-pot"].svg}</g>`);
  propEls.spoon = el("g", {}, g4.fore, `<g stroke="#6E3B3B" stroke-width="4" stroke-linecap="round"><line x1="0" y1="0" x2="0" y2="-70" stroke="#C98A5A" stroke-width="7"/><ellipse cx="0" cy="3" rx="8" ry="5" fill="#C98A5A"/></g>`);
  for (const k in actors) for (const sk in scenesG) { /* um conjunto de atores por cena */ }
  // cada ator existe em todas as cenas (clonado por cena)
  for (const s of SCENES) { scenesG[s.key].actorEls = {}; for (const key of ["lexo", "oliver", "charlie"]) scenesG[s.key].actorEls[key] = buildChar(key, actors[key].cid); }
  for (const s of SCENES) for (const key in scenesG[s.key].actorEls) scenesG[s.key].actors.appendChild(scenesG[s.key].actorEls[key].g);
  tintEl = el("rect", { x: 0, y: 0, width: W, height: H, fill: "#FFB45A", opacity: 0, "pointer-events": "none" }, svg);
  fadeEl = el("rect", { x: 0, y: 0, width: W, height: H, fill: "#2B1E1E", opacity: 1, "pointer-events": "none" }, svg);
  propEls.fxGroups = {};
}

// ---------- poses ----------
function poseAt(key, t, view) {
  const p = { armL: 0, armR: 0, legL: 0, legR: 0, head: 0, bob: 0, tail: 0, earL: 0, earR: 0 }, flags = {};
  for (const e of EV[key]) {
    if (t < e.a - .01 || t > e.b + .01) continue;
    const k = env(t, e.a, e.b, .35, .35), s = t - e.a, sF = view === "left" ? 1 : view === "right" ? -1 : (e.arm === "L" ? 1 : -1);
    switch (e.type) {
      case "open": p.armL += 55 * k; p.armR -= 55 * k; p.head -= 4 * k; break;
      case "pointBoth": p.armL += 70 * k; p.armR -= 70 * k; break;
      case "wave": { const w = Math.sin(s * (e.slow ? 6 : 9)) * 14; if (e.arm === "R") p.armR = -(120 * k) + w * k; else p.armL = 120 * k + w * k; break; }
      case "raise": if (e.arm === "R") p.armR += sF * e.ang * k; else p.armL += sF * e.ang * k; break;
      case "point": if (e.arm === "R") p.armR += sF * e.ang * k; else p.armL += sF * e.ang * k; p.head += 6 * k; flags.point = e.arm; break;
      case "hand": p.armL += 38 * k; p.armR -= 12 * k; p.bob -= 3 * k; break; // gesto de apresentação
      case "tilt": p.head += 12 * k * (key === "charlie" ? 1 : -1); break;
      case "nod": p.head += Math.sin(s * 9) * 7 * k; break;
      case "look": p.head += Math.sin(s * 3.6) * 16 * k; break;
      case "shrug": p.armL += 28 * k; p.armR -= 28 * k; p.bob -= 7 * k; p.head += 6 * k; break;
      case "reach": p.armR += sF * 62 * k; flags.reach = k; break;
      case "holdBook": p.armR += sF * 48 * k; flags.hold = k; break;
      case "stir": p.armR += sF * (40 + Math.sin(s * 7) * 12) * k; break;
      case "steer": p.armL += (35 + Math.sin(s * 8) * 14) * k; p.armR -= (35 - Math.sin(s * 8) * 14) * k; break;
      case "shoulder": p.armR += sF * 62 * k; p.head += 5 * k; break;
    }
  }
  return { p, flags };
}

// ---------- fala / expressão ----------
const VIS_MAP = { a: "mouth-ah", e: "mouth-ee", i: "mouth-ee", o: "mouth-oh", u: "mouth-oh", á: "mouth-ah", é: "mouth-ee", í: "mouth-ee", ó: "mouth-oh", ú: "mouth-oh" };
function mouthSeq(text) { const seq = []; for (const ch of text.toLowerCase()) { if (VIS_MAP[ch]) seq.push(VIS_MAP[ch]); else if ("mbp ".includes(ch) && seq[seq.length - 1] !== "mouth-closed") seq.push("mouth-closed"); } return seq.length ? seq : ["mouth-ah"]; }
let LANG = "en"; // a legenda/áudio vêm do player; as bocas seguem o texto do idioma do áudio (en padrão)
const SEQ = {}; function seqOf(l) { const k = l.id + LANG; return SEQ[k] || (SEQ[k] = mouthSeq(l[LANG] || l.en)); }
function activeLine(key, t) { return FILM.lines.find(l => l.speaker === key && t >= l.start && t <= l.end); }
function exprOf(key, t) { return ASSETS.char[actors[key].cid].expressions[BASEEXPR[key](t)] || ASSETS.char[actors[key].cid].expressions.neutral; }

// ---------- quadro ----------
function setT(n, tr) { n.setAttribute("transform", tr); }
function sceneAt(t) { for (const s of SCENES) if (t < s.end) return s; return SCENES[SCENES.length - 1]; }
const HANDOFF = {};
function renderActor(sc, key, t, state) {
  const A = sc.g.actorEls[key], x = X[key](t), dx = X[key](t + .05) - X[key](t - .05), speed = Math.abs(dx) / .1;
  const moving = speed > 12;
  const view = moving ? (dx < 0 ? "left" : "right") : FACE[key](t);
  const { p, flags } = poseAt(key, t, view);
  const walk = REDUCED ? 0 : clamp(speed / 120, 0, 1), ph = x / 36;
  const lsw = Math.sin(ph) * 22 * walk, asw = Math.sin(ph) * 12 * walk;
  const V = A.views[view], P = V.P, an = ASSETS.char[A.cid].anchor[view];
  for (const v in A.views) A.views[v].vg.style.display = v === view ? "" : "none";
  const idle = REDUCED ? 0 : Math.sin(t * 2.1 + key.length) * 1.6;
  const bob = (-Math.abs(Math.sin(ph)) * 7 * walk + idle) + p.bob, rot = (n, ang) => `rotate(${f2(ang)},${P.piv[n][0]},${P.piv[n][1]})`;
  const sgn = view === "right" ? -1 : 1; // lados espelhados nas vistas laterais
  setT(P.bob, `translate(0,${f2(bob)})`);
  const hold = key === "oliver" && flags.hold; // ao segurar, as pernas ficam paradas
  setT(P.legL, rot("legL", lsw)); setT(P.legR, rot("legR", -lsw));
  setT(P.armL, rot("armL", p.armL + asw)); setT(P.armR, rot("armR", p.armR - asw));
  setT(P.tail, rot("tail", Math.sin(t * (key === "charlie" ? 9 : 4) + 1) * (key === "charlie" ? 10 : 3)));
  setT(P.head, rot("head", p.head));
  setT(P.earL, rot("earL", Math.sin(t * 1.7) * 2)); setT(P.earR, rot("earR", -Math.sin(t * 1.9) * 2));
  // expressão, fala, piscar
  const ex = exprOf(key, t), line = activeLine(key, t);
  const blink = !REDUCED && ((t + key.length * .7) % 3.8 < .13) && ex.eyes !== "wide";
  const eyesN = { open: "eyesOpen", blink: "eyesBlink", wide: "eyesWide", narrow: "eyesNarrow" }[blink ? "blink" : ex.eyes];
  const browsN = "brows-" + ex.brows;
  let mouthN = "mouth-" + ex.mouth;
  if (line) { const seq = seqOf(line), i = Math.min(seq.length - 1, Math.floor((t - line.start) / (line.end - line.start + .0001) * seq.length)); mouthN = seq[i]; }
  for (const n in P.eyes) P.eyes[n].style.display = n === eyesN ? "" : "none";
  for (const n in P.brows) P.brows[n].style.display = n === browsN ? "" : "none";
  for (const n in P.mouths) P.mouths[n].style.display = n === mouthN ? "" : "none";
  // posição do ator no mundo
  const y = sc.feet, fx = an.feet[0], fy = an.feet[1];
  setT(A.g, `translate(${f2(x - fx * CS)},${f2(y - fy * CS)}) scale(${CS})`);
  A.g.style.display = x < -240 || x > 1520 ? "none" : "";
  // mão (para adereços): rotaciona o ponto da mão em torno do ombro
  const hand = side => { const pv = P.piv[side === "R" ? "armR" : "armL"], h = an.hands[side === "R" ? "right" : "left"]; const ang = (side === "R" ? p.armR - asw : p.armL + asw) * Math.PI / 180, c = Math.cos(ang), s = Math.sin(ang); const dxh = h[0] - pv[0], dyh = h[1] - pv[1]; return [x + (pv[0] + dxh * c - dyh * s - fx) * CS, y + (pv[1] + dxh * s + dyh * c - fy) * CS + bob * CS]; };
  state[key] = { x, y, view, hand };
}
function fxFrame(name, ms, wx, wy, scale, reduced, parent) {
  const F = ASSETS.fx[name]; if (ms < 0 || ms >= F.durationMs) return;
  const i = REDUCED ? F.reducedMotionFrame : Math.min(F.frames.length - 1, Math.floor(ms / F.durationMs * F.frames.length));
  el("g", { transform: `translate(${f2(wx)},${f2(wy)}) scale(${scale}) translate(${-F.pivot[0]},${-F.pivot[1]})` }, parent, F.frames[i]);
}
function renderFilm(t) {
  t = clamp(t, 0, FILM.duration);
  if (!root) return;
  const sc0 = sceneAt(t), scenes = SCENES;
  for (const s of scenes) { s.g = scenesG[s.key]; s.g.root.style.display = s === sc0 ? "" : "none"; }
  const sc = sc0, g = sc.g, k = EASE.io(clamp((t - sc.start) / (sc.end - sc.start), 0, 1)), cam = sc.cam;
  const z = REDUCED ? cam[0] : lerp(cam[0], cam[1], k), cx = REDUCED ? cam[2] : lerp(cam[2], cam[3], k), cy = lerp(cam[4], cam[5], REDUCED ? 0 : k);
  setT(stage, `translate(${W / 2},${H / 2}) scale(${f2(z * 1000) / 1000}) translate(${-f2(cx)},${-f2(cy)})`);
  const off = cx - 640;
  setT(g.base.parentNode.children[0], `translate(${f2(off)},${f2(cy - 360)})`); // base fixa na tela
  setT(g.distant, `translate(${f2(off * .88)},${f2((cy - 360) * .88)})`);
  setT(g.middle, `translate(${f2(off * .65)},${f2((cy - 360) * .65)})`);
  setT(g.front, `translate(${f2(off * .3)},${f2((cy - 360) * .3)})`);
  const state = {};
  for (const key of ["lexo", "oliver", "charlie"]) renderActor(sc, key, t, state);
  // ordem de desenho por profundidade (y) — todos no mesmo plano: ordena por x para sobreposição estável
  // adereços e cenário por cena
  g.fx.innerHTML = "";
  const hideAll = n => { n.style.display = "none"; };
  if (sc.key === "S01") {
    const o = state.oliver, h = o.hand("R"), up = poseAt("oliver", t, "right").p.armR;
    const show = t > 13.4 && t < 18.4; propEls.map.style.display = show ? "" : "none";
    if (show) setT(propEls.map, `translate(${f2(h[0] + 14)},${f2(h[1] - 8)}) rotate(${f2(-up * .15)}) scale(.62)`);
    // sopro de chegada do Charlie
    fxFrame("puff", (t - 8.0) * 1000, state.charlie.x, sc.feet - 20, .55, 0, g.fx);
  }
  if (sc.key === "S03") {
    const tl = t - 32;
    // livro: sobre a mesa (a) -> mão do Oliver (b) -> mesa (c)
    const tb = { x: 700 + (299 - 230) * .72 - 6, y: 650 + (98 - 307) * .72 + 6 };
    const ol = state.oliver, h = ol.hand("R");
    const held = (t >= 37.0 && t < 46.2);
    const lift = clamp((t - 36.3) / .8, 0, 1), putd = clamp((t - 46.0) / .8, 0, 1);
    let bx, by;
    if (t < 37.0) { bx = tb.x; by = tb.y - 6 * Math.sin(lift * Math.PI); } else if (held) { const w = clamp((t - 37.0) / .5, 0, 1); bx = lerp(tb.x, h[0] - 6, EASE.o(w)); by = lerp(tb.y, h[1] - 8, EASE.o(w)); if (t > 45.6) { const u = clamp((t - 45.6) / .6, 0, 1); bx = lerp(h[0] - 6, tb.x, EASE.io(u)); by = lerp(h[1] - 8, tb.y, EASE.io(u)); } } else { bx = tb.x; by = tb.y; }
    setT(propEls.book, `translate(${f2(bx)},${f2(by)}) scale(${held ? .56 : .5})`);
    setT(propEls.chair, `translate(190,656) scale(1.3)`);
    setT(propEls.backpack, `translate(176,652) scale(.95)`);
    const sp = clamp((t - 40.8) / .6, 0, 1) * clamp((42.8 - t) / .4, 0, 1);
    fxFrame("sparkle", (t - 40.9) * 1000, state.oliver.x - 20, sc.feet - 340, .7, 0, g.fx);
  }
  if (sc.key === "S04") {
    setT(propEls.pot, `translate(990,462) scale(.8)`);
    const o = state.oliver, h = o.hand("R"), st = env(t, 54.5, 59.4, .35, .35);
    propEls.spoon.style.display = st > .02 ? "" : "none"; setT(propEls.spoon, `translate(${f2(h[0] + 2)},${f2(h[1] + 4)}) rotate(${f2(-20 - (Math.sin(t * 7) * 10))}) scale(.9)`);
    const loop = ((t - 51.5) * 1000) % ASSETS.fx.steam.durationMs;
    if (t > 51.5) fxFrame("steam", loop, 990, 360, .9, 0, g.fx);
  }
  if (sc.key === "S05") {
    fxFrame("sparkle", ((t - 64.4) * 1000) % 560, state.lexo.x - 30, sc.feet - 360, .8, 0, g.fx);
    fxFrame("sparkle", ((t - 66.2) * 1000) % 560, state.oliver.x + 30, sc.feet - 330, .6, 0, g.fx);
  }
  // clima e transições
  tintEl.setAttribute("opacity", f2(sc.tint ? .16 * (sc.key === "S05" ? clamp((t - 62.5) / 1.2, 0, 1) : 1) : 0));
  tintEl.setAttribute("fill", sc.tint || "#FFB45A");
  let fo = clamp(1 - t / .6, 0, 1) * 1 + clamp((t - 67.7) / 1.2, 0, 1);
  for (const s of SCENES.slice(1)) { const d = Math.abs(t - s.start); if (d < .35) fo = Math.max(fo, 1 - d / .35); }
  fadeEl.setAttribute("opacity", f2(fo));
  fadeEl.setAttribute("fill", t > 60 && t > 67 ? "#2B1E1E" : (t < 1 ? "#2B1E1E" : "#FFF6E6"));
}

window.LexoFilm = {
  setRasterCharacters(characters) { for (const id of ["lexo", "rabbit", "dog"]) { if (!characters[id]) throw new Error("missing raster character " + id); ASSETS.char[id] = characters[id]; } },
  mount(container) { container.innerHTML = ""; root = null; actors = {}; scenesG = {}; propEls = {}; build(); container.appendChild(root); renderFilm(0); },
  render: renderFilm,
  duration: () => FILM.duration,
  setLang(l) { LANG = l === "es" ? "es" : "en"; }
};
