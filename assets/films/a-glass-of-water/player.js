/* Player do curta: relógio, áudio por fala (substituível), legendas sincronizadas, glossário, modo interativo opcional. */
(function () {
  "use strict";
  const F = window.FILM, D = F.duration;
  const $ = id => document.getElementById(id);
  LexoFilm.mount($("lx-stage"));

  const state = { t: 0, playing: false, t0: 0, wall0: 0, voice: "en-GB", cc: "target", support: "pt", interactive: false, asked: new Set(), modal: false };
  const lang = () => state.voice.slice(0, 2); // en | es
  const UI = { "pt": { play: "Reproduzir", pause: "Pausar", cont: "Continuar", right: "Isso!", again: "Ouça de novo: a resposta está na história.", end: "Fim" } }.pt;

  // ---------- áudio ----------
  let ac = null, master, ambGain, analysers = {}, buffers = {}, live = [], webAudioOK = true, voiceSilent = {};
  async function loadBuf(url) {
    if (buffers[url] !== undefined) return buffers[url];
    try { const r = await fetch(url); if (!r.ok) throw 0; buffers[url] = await ac.decodeAudioData(await r.arrayBuffer()); }
    catch (e) { buffers[url] = null; webAudioOK = false; }
    return buffers[url];
  }
  const voiceUrl = L => `audio/voices/${state.voice}/${L.id}-${L.speaker}.wav`;
  async function ensureAudio() {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); master.connect(ac.destination);
      ambGain = ac.createGain(); ambGain.gain.value = F.ambience.gain; ambGain.connect(master);
      for (const s of ["ana", "barista"]) { const a = ac.createAnalyser(); a.fftSize = 512; a.connect(master); analysers[s] = a; }
    }
    if (ac.state === "suspended") await ac.resume();
    const urls = [F.ambience.file, ...F.sfx.map(s => s.file), ...F.lines.map(voiceUrl)];
    await Promise.all(urls.map(loadBuf));
    let silent = true;
    for (const L of F.lines) { const b = buffers[voiceUrl(L)]; let peak = 0; if (b) { const d = b.getChannelData(0); for (let i = 0; i < d.length; i += 64) peak = Math.max(peak, Math.abs(d[i])); } voiceSilent[L.id] = peak < 0.01; if (peak >= 0.01) silent = false; }
    $("lx-voice-note").hidden = !silent;
  }
  function stopAudio() { for (const n of live) { try { n.stop(); } catch (e) {} } live = []; window.FILM_LIVE_LEVEL = null; }
  function startAudio(from) {
    stopAudio(); if (!ac) return;
    const now = ac.currentTime + 0.03;
    const play = (buf, at, offset, dest, gain) => {
      if (!buf) return; const s = ac.createBufferSource(); s.buffer = buf; const g = ac.createGain(); g.gain.value = gain;
      s.connect(g); g.connect(dest); s.start(now + Math.max(0, at - from), Math.max(0, offset)); live.push(s); return s;
    };
    const amb = buffers[F.ambience.file]; if (amb) { const s = ac.createBufferSource(); s.buffer = amb; s.loop = true; s.connect(ambGain); s.start(now, from % amb.duration); live.push(s); }
    for (const x of F.sfx) { const b = buffers[x.file]; if (b && x.at + b.duration > from) play(b, x.at, from - x.at, master, x.gain); }
    ambGain.gain.cancelScheduledValues(now); ambGain.gain.setValueAtTime(F.ambience.gain, now);
    for (const L of F.lines) {
      const b = buffers[voiceUrl(L)]; if (!b || L.start + b.duration < from) continue;
      play(b, L.start, from - L.start, analysers[L.speaker], 1);
      const a = now + Math.max(0, L.start - from), e = now + Math.max(0, L.start - from) + b.duration;
      ambGain.gain.setTargetAtTime(F.ambience.duckTo, a, 0.05); ambGain.gain.setTargetAtTime(F.ambience.gain, e, 0.2);
    }
  }
  const tmp = new Uint8Array(512);
  function liveLevels(t) {
    if (!ac || !state.playing) { window.FILM_LIVE_LEVEL = null; return; }
    const lv = {};
    for (const s in analysers) {
      const speaking = F.lines.find(L => L.speaker === s && t >= L.start - 0.05 && t <= L.end + 0.6 && !voiceSilent[L.id]);
      if (!speaking) continue; // sem áudio real: boca procedural
      analysers[s].getByteTimeDomainData(tmp); let sum = 0; for (let i = 0; i < tmp.length; i++) { const v = (tmp[i] - 128) / 128; sum += v * v; }
      lv[s] = Math.min(1, Math.sqrt(sum / tmp.length) * 6);
    }
    window.FILM_LIVE_LEVEL = lv;
  }

  // ---------- relógio ----------
  function now() { return state.playing ? state.t0 + (performance.now() - state.wall0) / 1000 : state.t; }
  async function play() {
    if (state.modal) return;
    if (state.t >= D - 0.01) state.t = 0;
    try { await ensureAudio(); } catch (e) {}
    state.playing = true; state.t0 = state.t; state.wall0 = performance.now();
    startAudio(state.t); syncButtons();
  }
  function pause() { state.t = now(); state.playing = false; stopAudio(); syncButtons(); }
  function seek(t) { const was = state.playing; if (was) pause(); state.t = Math.max(0, Math.min(D, t)); for (const q of F.interactive.pauses) if (q.at > state.t) state.asked.delete(q.id); frame(true); if (was) play(); }
  function syncButtons() {
    $("lx-play").innerHTML = `<span aria-hidden="true">${state.playing ? "❚❚" : "▶"}</span>`;
    $("lx-play").setAttribute("aria-label", state.playing ? UI.pause : UI.play);
    $("lx-bigplay").hidden = state.playing || state.modal;
  }
  const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  // ---------- legendas ----------
  function esc(s) { return s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]); }
  function glossify(text, l) {
    let html = esc(text);
    for (const g of F.glossary) {
      const term = g[l]; if (!term) continue;
      const re = new RegExp(`(^|[\\s¡¿])(${term.replace(/^[¡¿]|[!.?]$/g, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "i");
      html = html.replace(re, (m, pre, w) => `${pre}<span class="g" tabindex="0" role="button" data-g="${esc(g.en)}">${w}</span>`);
    }
    return html;
  }
  let lastCC = "";
  function renderCC(t) {
    const L = F.lines.find(x => t >= x.start - 0.05 && t <= x.end + 0.45);
    let html = "";
    if (L && state.cc !== "off") {
      const who = F.speakers[L.speaker].name[lang()] || L.speaker;
      if (state.cc === "target" || state.cc === "both") html += `<div><span class="line"><span class="who">${esc(who)}</span>${glossify(L[lang()], lang())}</span></div>`;
      if (state.cc === "support" || state.cc === "both") { const sup = state.support === "en" && lang() !== "en" ? L.en : L.pt; html += `<div><span class="line support">${esc(sup)}</span></div>`; }
    }
    if (html !== lastCC) { $("lx-cc").innerHTML = html; lastCC = html; }
    document.querySelectorAll("#lx-transcript li").forEach(li => li.classList.toggle("now", L && li.dataset.id === L.id));
  }
  let glossTimer = 0;
  $("lx-cc").addEventListener("click", e => showGloss(e.target.closest(".g")));
  $("lx-cc").addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); showGloss(e.target.closest(".g")); } });
  function showGloss(el) {
    if (!el) return; const g = F.glossary.find(x => x.en === el.dataset.g); if (!g) return;
    const box = $("lx-gloss"); box.innerHTML = `<b>${esc(g[lang()])}</b> — ${esc(g.pt)}${g.en_gloss ? `<br><small>${esc(g.en_gloss)}</small>` : ""}`;
    box.hidden = false; clearTimeout(glossTimer); glossTimer = setTimeout(() => box.hidden = true, 3500);
  }

  // ---------- modo interativo (opcional, nunca obrigatório) ----------
  const ICON = {
    glass: '<svg viewBox="0 0 64 64"><path d="M18 10 L22 56 L42 56 L46 10Z" fill="#DDF1FA" stroke="#6E3B3B" stroke-width="3"/><path d="M20 30 L22 56 L42 56 L44 30Z" fill="#8FD3F0"/></svg>',
    cup: '<svg viewBox="0 0 64 64"><path d="M12 24 H44 L40 54 H16Z" fill="#F28C6B" stroke="#6E3B3B" stroke-width="3"/><path d="M44 30 q12 3 0 16" fill="none" stroke="#6E3B3B" stroke-width="3"/><path d="M24 18 q4 -6 0 -12 M34 18 q4 -6 0 -12" stroke="#9C6440" stroke-width="3" fill="none"/></svg>',
    station: '<svg viewBox="0 0 64 64"><path d="M8 28 L32 10 L56 28Z" fill="#D9734A" stroke="#6E3B3B" stroke-width="3"/><rect x="12" y="28" width="40" height="28" fill="#F7E6CC" stroke="#6E3B3B" stroke-width="3"/><circle cx="32" cy="22" r="5" fill="#FFF6E6" stroke="#6E3B3B" stroke-width="2"/><path d="M26 56 V42 q6 -8 12 0 V56" fill="#7A5A6A"/></svg>',
    wave: '<svg viewBox="0 0 64 64"><rect x="6" y="36" width="52" height="20" fill="#8FD3F0" stroke="#6E3B3B" stroke-width="3"/><path d="M6 36 q8 -8 16 0 t16 0 t20 0" fill="none" stroke="#6E3B3B" stroke-width="3"/><circle cx="46" cy="16" r="8" fill="#F2C14E" stroke="#6E3B3B" stroke-width="3"/></svg>'
  };
  let queue = [];
  function ask(qs, onDone) {
    queue = qs.slice(); state.modal = true; pause(); state.modal = true; syncButtons();
    const next = () => {
      const q = queue.shift(); if (!q) { $("lx-modal").hidden = true; state.modal = false; syncButtons(); onDone && onDone(); return; }
      $("lx-q").textContent = q.question[lang()] + (lang() !== "en" || true ? "" : "");
      $("lx-fb").textContent = "";
      $("lx-opts").innerHTML = q.options.map(o => `<button class="lx-opt" data-ok="${o.correct ? 1 : 0}">${ICON[o.icon] || ""}${esc(o.label[lang()])}</button>`).join("");
      $("lx-opts").querySelectorAll(".lx-opt").forEach(b => b.onclick = () => {
        const ok = b.dataset.ok === "1"; b.classList.add(ok ? "right" : "try");
        $("lx-fb").textContent = ok ? `✓ ${UI.right}` : UI.again;
      });
      $("lx-continue").onclick = next;
      $("lx-modal").hidden = false; $("lx-continue").focus();
    };
    next();
  }

  // ---------- loop ----------
  function frame(force) {
    let t = now();
    if (state.playing && state.interactive) {
      const q = F.interactive.pauses.find(p => !state.asked.has(p.id) && t >= p.at && t < p.at + 0.5);
      if (q) { state.asked.add(q.id); state.t = q.at; ask([q], () => play()); t = q.at; }
    }
    if (state.playing && t >= D) {
      state.t = D; state.playing = false; stopAudio(); syncButtons();
      if (state.interactive) ask(F.interactive.end, null);
    }
    liveLevels(t);
    LexoFilm.render(Math.min(t, D));
    renderCC(t);
    $("lx-seek").value = t.toFixed(2);
    $("lx-time").textContent = `${fmt(t)} / ${fmt(D)}`;
  }
  (function loop() { frame(); requestAnimationFrame(loop); })();

  // ---------- controles ----------
  $("lx-play").onclick = () => state.playing ? pause() : play();
  $("lx-bigplay").onclick = play;
  $("lx-stage").onclick = () => state.playing ? pause() : play();
  $("lx-replay").onclick = () => { state.asked.clear(); seek(0); if (!state.playing) play(); };
  $("lx-seek").oninput = e => seek(parseFloat(e.target.value));
  $("lx-fs").onclick = () => { const p = $("lx-player"); document.fullscreenElement ? document.exitFullscreen() : p.requestFullscreen && p.requestFullscreen(); };
  $("lx-voice").onchange = async e => { state.voice = e.target.value; document.documentElement.lang = state.voice; updateTitles(); const was = state.playing; if (was) pause(); if (ac) await ensureAudio(); if (was) play(); buildTranscript(); };
  $("lx-ccmode").onchange = e => { state.cc = e.target.value; lastCC = "~"; };
  $("lx-support").onchange = e => { state.support = e.target.value; lastCC = "~"; };
  $("lx-interactive").onchange = e => { state.interactive = e.target.checked; };
  $("lx-transcript-btn").onclick = () => { const el = $("lx-transcript"); el.hidden = !el.hidden; $("lx-transcript-btn").setAttribute("aria-expanded", String(!el.hidden)); };
  document.addEventListener("keydown", e => {
    if (e.target.closest("select, input[type=checkbox]")) return;
    if (e.key === "Escape" && state.modal) { $("lx-continue").click(); return; }
    if (state.modal) return;
    if (e.key === " " || e.key === "k") { e.preventDefault(); state.playing ? pause() : play(); }
    else if (e.key === "ArrowLeft") seek(now() - 3); else if (e.key === "ArrowRight") seek(now() + 3);
    else if (e.key === "r") $("lx-replay").click();
  });
  function updateTitles() {
    $("lx-title").textContent = F.title[lang()];
    $("lx-subtitle").textContent = `${F.title["pt-BR"]} · Lexoland`;
  }
  function buildTranscript() {
    $("lx-transcript").innerHTML = F.lines.map(L => `<li data-id="${L.id}" data-t="${L.start}"><small>${fmt(L.start)}</small> <b>${esc(F.speakers[L.speaker].name[lang()])}:</b> ${esc(L[lang()])} <small>— ${esc(L.pt)}</small></li>`).join("");
    $("lx-transcript").querySelectorAll("li").forEach(li => li.onclick = () => seek(parseFloat(li.dataset.t) - 0.3));
  }
  updateTitles(); buildTranscript();
  $("lx-credits").textContent = F.credits["pt-BR"];
  window.LexoPlayer = { play, pause, seek, state };
})();
