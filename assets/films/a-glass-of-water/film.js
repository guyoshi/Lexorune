/* Lexoland Film 001 — A Glass of Water
 * Composição SVG em camadas + timeline determinística: renderFilm(t) desenha o quadro do tempo t.
 * Sem dependências. Camadas e partes têm IDs estáveis (ver LAYERS no README).
 */
(function () {
  "use strict";
  const W = 1920, H = 1080; // mundo; a saída 1280x720 é a mesma proporção
  const OL = "#6E3B3B";      // contorno castanho Lexorune
  const C = {
    sky1: "#BFE3F6", sky2: "#EAF6FC", hill: "#A9D59A", hill2: "#8CC48A",
    wall: "#FBEEDB", wallShade: "#F3DEC0", wains: "#A8DCCD", wainsDark: "#86C6B4",
    floor: "#EECDA2", floorLine: "#DDB383", wood: "#C98A5A", woodDark: "#9C6440", woodLight: "#DDA678",
    top: "#F6E7CC", terra: "#E2855A", roof: "#D9734A", cream: "#FFF6E6",
    station: "#F7E6CC", stationShade: "#EAD2B0", street: "#E6CFA9", cobble: "#D8BC91", walk: "#F1DEBD",
    leaf: "#8CCB7E", leafDark: "#6DB26A", lav: "#B9A7F0", violet: "#7D68D8", gold: "#F2C14E",
    teal: "#3FA796", coral: "#F28C6B", glass: "#DDF1FA", water: "#8FD3F0", parchment: "#F6E6BF", red: "#E0604C"
  };
  const ANA = { skin: "#E7B08A", skinShade: "#D49872", hair: "#4A2C2A", iris: "#5A3A22", top: "#F28C6B", topShade: "#DB7456",
    sleeve: "#F28C6B", pants: "#5B78B5", pantsShade: "#4A66A0", shoes: "#7A4A35", scarf: "#3FA796", pack: "#F2B544", packShade: "#D9982C" };
  const BAR = { skin: "#C98E62", skinShade: "#B47A50", hair: "#2B2025", iris: "#3A2618", top: "#FFFDF7", topShade: "#E7E1D3",
    sleeve: "#FFFDF7", pants: "#4B4560", pantsShade: "#3D3850", shoes: "#3B2E2A", apron: "#6FB394", apronShade: "#579B7C" };

  // ---------- helpers ----------
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const EASE = {
    l: k => k,
    io: k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2,
    o: k => 1 - Math.pow(1 - k, 3),
    i: k => k * k * k,
    s: k => k < 1 ? 0 : 1,
    back: k => { const c = 1.70158, c3 = c + 1; return 1 + c3 * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); }
  };
  // keys: [[t, value, ease]] ; value number | array ; ease applies to segment ending at that key
  function track(keys) {
    return function (t) {
      if (t <= keys[0][0]) return keys[0][1];
      for (let i = 1; i < keys.length; i++) {
        const [t1, v1, e] = keys[i];
        if (t <= t1) {
          const [t0, v0] = keys[i - 1];
          const k = (EASE[e || "io"])(clamp((t - t0) / Math.max(1e-6, t1 - t0), 0, 1));
          return Array.isArray(v0) ? v0.map((x, j) => lerp(x, v1[j], k)) : lerp(v0, v1, k);
        }
      }
      return keys[keys.length - 1][1];
    };
  }
  const step = keys => t => { let v = keys[0][1]; for (const [k, x] of keys) if (t >= k) v = x; return v; };
  const deg = r => r * 180 / Math.PI;
  const f2 = n => Math.round(n * 100) / 100;

  // ---------- IK (frame local do personagem, olhando para +x; 0° = braço para baixo; negativo = para a frente) ----------
  const L1 = 105, L2 = 100;
  function ikLocal(sx, sy, tx, ty) {
    let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy);
    const maxD = L1 + L2 - 2; if (d > maxD) { dx *= maxD / d; dy *= maxD / d; d = maxD; }
    d = Math.max(d, 20);
    const th = Math.atan2(-dx / d, dy / d);
    const a = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
    const b = Math.acos(clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1));
    return [deg(th + a), -deg(Math.PI - b)];
  }
  const SHOULDER_N = [44, -410], SHOULDER_F = [-44, -410];
  // alvo no mundo -> ângulos para personagem em (x,y,facing)
  function ikWorld(ch, near, wx, wy) {
    const s = near ? SHOULDER_N : SHOULDER_F;
    return ikLocal(s[0], s[1], (wx - ch.x) * ch.facing, wy - ch.y);
  }
  function fk(ch, near, sh, el) { // posição da mão no mundo
    const s = near ? SHOULDER_N : SHOULDER_F;
    const a1 = sh * Math.PI / 180, a2 = (sh + el) * Math.PI / 180;
    const ex = s[0] - Math.sin(a1) * L1, ey = s[1] + Math.cos(a1) * L1;
    const hx = ex - Math.sin(a2) * L2, hy = ey + Math.cos(a2) * L2;
    return [ch.x + hx * ch.facing, ch.y + hy];
  }

  // ---------- art pieces ----------
  const P = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" stroke="${OL}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  function glassArt(id) {
    return `<g id="${id}">
      <clipPath id="${id}-clip"><path d="M-19,-64 L-14,0 L14,0 L19,-64Z"/></clipPath>
      <path d="M-19,-64 L-14,0 L14,0 L19,-64Z" fill="${C.glass}" fill-opacity=".55"/>
      <g clip-path="url(#${id}-clip)"><rect id="${id}-water" x="-24" y="0" width="48" height="0" fill="${C.water}" opacity=".9"/>
      <rect id="${id}-surf" x="-24" y="0" width="48" height="4" fill="#C4ECFA" opacity="0"/></g>
      <path d="M-11,-54 L-8,-10" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>
      <path d="M-19,-64 L-14,0 L14,0 L19,-64Z" fill="none" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"/>
    </g>`;
  }
  function jugArt(id) {
    return `<g id="${id}">
      <clipPath id="${id}-clip"><path d="M-30,-104 Q-40,-56 -32,0 L32,0 Q40,-56 30,-104Z"/></clipPath>
      ${P("M30,-92 Q62,-86 56,-52 Q52,-30 30,-28", "none", 'stroke-width="7"')}
      <path d="M-30,-104 Q-40,-56 -32,0 L32,0 Q40,-56 30,-104Z" fill="${C.glass}" fill-opacity=".6"/>
      <g clip-path="url(#${id}-clip)"><rect id="${id}-water" x="-45" y="-80" width="90" height="80" fill="${C.water}" opacity=".85"/></g>
      <path d="M-20,-90 L-22,-16" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>
      ${P("M-30,-104 Q-40,-56 -32,0 L32,0 Q40,-56 30,-104 L-30,-104 Q-44,-112 -46,-118", "none")}
    </g>`;
  }
  function mapArt(id) {
    return `<g id="${id}">
      ${P("M-96,-64 L-32,-70 L32,-62 L96,-68 L96,66 L32,72 L-32,64 L-96,70Z", C.parchment)}
      <path d="M-32,-70 L-32,64 M32,-62 L32,72" stroke="#D9C08C" stroke-width="3"/>
      <path d="M-78,30 q20,-30 50,-14 q24,12 10,34 q-30,14 -60,-20z" fill="${C.leaf}" opacity=".8"/>
      <path d="M22,-40 q30,-12 52,6 q8,24 -18,30 q-34,0 -34,-36z" fill="${C.leaf}" opacity=".8"/>
      <path d="M-60,20 C-20,10 -10,-30 30,-20 S60,-10 58,-24" fill="none" stroke="${C.red}" stroke-width="4" stroke-dasharray="7 7" stroke-linecap="round"/>
      <circle cx="58" cy="-24" r="8" fill="${C.red}" stroke="${OL}" stroke-width="3"/>
      <path d="M-8,40 l10,-10 l10,10" fill="none" stroke="${OL}" stroke-width="3"/>
    </g>`;
  }
  function eye(id, i, cx, cy, ch) {
    return `<clipPath id="${id}-ec${i}"><ellipse cx="${cx}" cy="${cy}" rx="13" ry="16"/></clipPath>
      <ellipse cx="${cx}" cy="${cy}" rx="13" ry="16" fill="#fff"/>
      <g clip-path="url(#${id}-ec${i})">
        <g id="${id}-iris${i}"><circle cx="${cx + 2}" cy="${cy + 1}" r="10" fill="${ch.iris}"/><circle cx="${cx + 2}" cy="${cy + 1}" r="4.5" fill="#1F1416"/>
        <circle cx="${cx - 1}" cy="${cy - 4}" r="3.4" fill="#fff"/></g>
        <rect id="${id}-low${i}" x="${cx - 17}" y="${cy + 17}" width="34" height="0" fill="${ch.skin}" stroke="${OL}" stroke-width="3"/>
        <rect id="${id}-lid${i}" x="${cx - 17}" y="${cy - 18}" width="34" height="0" fill="${ch.skin}" stroke="${OL}" stroke-width="3.5"/>
      </g>
      <ellipse id="${id}-eo${i}" cx="${cx}" cy="${cy}" rx="13" ry="16" fill="none" stroke="${OL}" stroke-width="3.5"/>
      <path id="${id}-hap${i}" d="M${cx - 12},${cy + 4} Q${cx},${cy - 12} ${cx + 12},${cy + 4}" fill="none" stroke="${OL}" stroke-width="4.5" stroke-linecap="round" opacity="0"/>`;
  }
  function arm(id, which, ch, shade, extra) {
    const s = which === "N" ? SHOULDER_N : SHOULDER_F;
    const sleeve = shade ? ch.topShade : ch.sleeve;
    const fore = ch === BAR ? (shade ? ch.skinShade : ch.skin) : sleeve;
    return `<g id="${id}-arm${which}" transform="translate(${s[0]},${s[1]}) rotate(0)">
      ${P("M-16,-8 L16,-8 L15,104 Q0,116 -15,104Z", sleeve)}
      <g id="${id}-fore${which}" transform="translate(0,104) rotate(0)">
        ${P("M-14,-6 L14,-6 L12,92 Q0,100 -12,92Z", fore)}
        ${ch === BAR ? P("M-16,-10 L16,-10 L15,10 L-15,10Z", sleeve) : ""}
        <g id="${id}-held${which}" transform="translate(0,100)">${extra || ""}</g>
        <circle cx="0" cy="98" r="16" fill="${shade ? ch.skinShade : ch.skin}" stroke="${OL}" stroke-width="4"/>
        <path id="${id}-finger${which}" d="M0,104 L0,128" stroke="${shade ? ch.skinShade : ch.skin}" stroke-width="11" stroke-linecap="round" opacity="0"/>
      </g>
    </g>`;
  }
  // Personagem: root (posição) > rig > bob > partes. Barista: braço da frente separado (camada depois do balcão).
  function character(id, ch, opts) {
    const isAna = ch === ANA;
    const legs = ["F", "N"].map(w => `<g id="${id}-leg${w}" transform="translate(${w === "N" ? 18 : -18},0) rotate(0,0,-232)">
        ${P("M-19,-236 L19,-236 L17,-30 L-17,-30Z", w === "N" ? ch.pants : ch.pantsShade)}
        ${P("M-18,-30 Q-20,-2 6,-2 L34,-2 Q40,-20 18,-32Z", ch.shoes)}</g>`).join("");
    const pack = isAna ? `<g id="${id}-pack">${P("M-112,-410 Q-120,-330 -108,-250 L-52,-250 L-52,-418 Q-84,-430 -112,-410Z", ch.pack)}
        ${P("M-114,-372 L-56,-372 L-56,-330 Q-86,-318 -114,-330Z", ch.packShade)}<circle cx="-84" cy="-340" r="5" fill="${OL}"/></g>` : "";
    const torso = P("M-58,-428 C-70,-380 -72,-280 -66,-222 L66,-222 C72,-280 70,-380 58,-428 C30,-444 -30,-444 -58,-428Z", ch.top);
    const hips = P("M-64,-246 L64,-246 L66,-212 Q0,-200 -66,-212Z", ch.pants);
    const apron = !isAna ? `${P("M-50,-372 L50,-372 L58,-210 L-58,-210Z", ch.apron)}${P("M-30,-372 L-40,-428 M30,-372 L40,-428", "none")}
        ${P("M-30,-300 L30,-300 L30,-262 L-30,-262Z", ch.apronShade)}` : "";
    const strap = isAna ? P("M34,-430 L48,-430 L40,-300 L26,-300Z", ch.packShade) : "";
    const scarf = isAna ? `${P("M-40,-438 Q0,-414 40,-438 Q44,-422 36,-410 Q0,-394 -36,-410 Q-44,-422 -40,-438Z", ch.scarf)}${P("M18,-412 L34,-370 L14,-374Z", ch.scarf)}`
      : P("M-24,-436 L0,-408 L24,-436", "none", 'stroke-width="4"');
    const neck = P("M-15,-466 L15,-466 L15,-428 L-15,-428Z", ch.skinShade);
    const hairBack = isAna
      ? `${P("M-80,-520 Q-86,-612 0,-614 Q76,-612 80,-528 Q84,-470 66,-450 L-70,-450 Q-86,-470 -80,-520Z", ch.hair)}<circle cx="-56" cy="-596" r="32" fill="${ch.hair}" stroke="${OL}" stroke-width="4"/>
         <rect x="-70" y="-582" width="22" height="12" rx="5" fill="${C.gold}" stroke="${OL}" stroke-width="3" transform="rotate(-30,-59,-576)"/>`
      : [[-58, -560], [-36, -588], [-6, -598], [26, -592], [52, -572], [66, -544], [-70, -530], [-66, -500]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="26" fill="${ch.hair}" stroke="${OL}" stroke-width="4"/>`).join("");
    const hairFront = isAna
      ? P("M-72,-522 Q-76,-604 2,-604 Q74,-602 74,-530 Q60,-566 28,-570 Q16,-548 -4,-560 Q-34,-578 -60,-546 Q-68,-536 -72,-522Z", ch.hair)
      : `${[[-40, -582], [-12, -592], [18, -588], [44, -572]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="20" fill="${ch.hair}"/>`).join("")}
         ${P("M-64,-552 Q-30,-600 20,-596 Q58,-590 68,-552 Q40,-572 10,-566 Q-30,-574 -64,-552Z", ch.hair)}`;
    const face = `<circle cx="-68" cy="-514" r="14" fill="${ch.skin}" stroke="${OL}" stroke-width="4"/><circle cx="72" cy="-514" r="14" fill="${ch.skin}" stroke="${OL}" stroke-width="4"/>
      <ellipse cx="2" cy="-516" rx="72" ry="70" fill="${ch.skin}" stroke="${OL}" stroke-width="4"/>
      <ellipse id="${id}-blushL" cx="-42" cy="-486" rx="13" ry="8" fill="#F28C8C" opacity=".3"/><ellipse id="${id}-blushR" cx="50" cy="-486" rx="13" ry="8" fill="#F28C8C" opacity=".3"/>
      ${eye(id, 0, -22, -514, ch)}${eye(id, 1, 30, -514, ch)}
      <path id="${id}-brow0" d="M-12,0 Q0,-6 12,0" transform="translate(-22,-546)" fill="none" stroke="${ch.hair}" stroke-width="6" stroke-linecap="round"/>
      <path id="${id}-brow1" d="M-12,0 Q0,-6 12,0" transform="translate(30,-546)" fill="none" stroke="${ch.hair}" stroke-width="6" stroke-linecap="round"/>
      <path d="M8,-500 q8,8 -2,12" fill="none" stroke="${OL}" stroke-width="3.5" stroke-linecap="round"/>
      ${!isAna ? `<path d="M-14,-480 Q-2,-490 8,-482 Q18,-490 30,-480 Q20,-472 8,-476 Q-4,-472 -14,-480Z" fill="${ch.hair}"/>` : ""}
      <path id="${id}-mouth" d="" transform="translate(8,-466)" fill="#8E3442" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>`;
    const extras = isAna ? `<g id="${id}-sweat" opacity="0">${P("M86,-560 q14,22 0,30 q-14,-8 0,-30z", "#BDE7F7")}</g>
      <g id="${id}-qm" opacity="0">
        <g id="${id}-qm0" transform="translate(120,-575)">${P("M-14,-12 Q-14,-34 4,-34 Q22,-34 20,-16 Q18,-4 4,2 L4,12", "none", 'stroke-width="7"')}<circle cx="4" cy="26" r="5" fill="${OL}"/></g>
        <g id="${id}-qm1" transform="translate(158,-615) scale(.7)">${P("M-14,-12 Q-14,-34 4,-34 Q22,-34 20,-16 Q18,-4 4,2 L4,12", "none", 'stroke-width="7"')}<circle cx="4" cy="26" r="5" fill="${OL}"/></g></g>
      <g id="${id}-spark" opacity="0">${[[-110, -620, 1], [110, -650, .8], [130, -560, .6]].map(([x, y, s]) =>
        `<path transform="translate(${x},${y}) scale(${s})" d="M0,-20 Q3,-3 20,0 Q3,3 0,20 Q-3,3 -20,0 Q-3,-3 0,-20Z" fill="${C.gold}" stroke="${OL}" stroke-width="3"/>`).join("")}</g>` : "";
    const heldN = isAna ? glassArt(`${id}-glassH`) : `${jugArt(`${id}-jugH`)}<rect id="${id}-cloth" x="-26" y="-6" width="52" height="22" rx="6" fill="${C.lav}" stroke="${OL}" stroke-width="3"/>`;
    const heldF = isAna ? `<g id="${id}-mapF"><rect x="-26" y="-8" width="52" height="38" rx="3" fill="${C.parchment}" stroke="${OL}" stroke-width="3.5"/><path d="M-26,8 L26,8" stroke="#D9C08C" stroke-width="3"/></g>` : "";
    const nearArm = arm(id, "N", ch, false, heldN);
    const back = `<g id="${id}" data-layer="character">
      <g id="${id}-rig">
        <ellipse cx="0" cy="-4" rx="78" ry="14" fill="${OL}" opacity=".14"/>
        <g id="${id}-bob">
          ${legs}${pack}${arm(id, "F", ch, true, heldF)}${hips}${torso}${apron}${strap}${neck}${scarf}
          <g id="${id}-head" transform="rotate(0,0,-450)">${hairBack}${face}${hairFront}${extras}</g>
          ${opts.splitFront ? "" : nearArm}
          ${isAna ? `<g id="${id}-mapO" transform="translate(96,-372) scale(0,1)" opacity="0">${mapArt(`${id}-mapart`)}</g>` : ""}
        </g>
      </g></g>`;
    const front = opts.splitFront ? `<g id="${id}-front" data-layer="character-front"><g id="${id}-bobF">${nearArm}</g></g>` : "";
    return { back, front };
  }

  // ---------- set (cenário) ----------
  function exterior() {
    const cobbles = []; for (let i = 0; i < 46; i++) { const x = 100 + (i * 97) % 820, y = 600 + ((i * 53) % 96); cobbles.push(`<ellipse cx="${x}" cy="${y}" rx="20" ry="6" fill="${C.cobble}" opacity=".7"/>`); }
    return `<g id="layer-exterior" data-layer="exterior">
      <rect x="0" y="0" width="1000" height="900" fill="url(#gSky)"/>
      <ellipse cx="240" cy="150" rx="70" ry="22" fill="#fff" opacity=".9"/><ellipse cx="290" cy="138" rx="50" ry="22" fill="#fff" opacity=".9"/>
      <ellipse cx="720" cy="190" rx="80" ry="24" fill="#fff" opacity=".85"/><ellipse cx="780" cy="176" rx="46" ry="20" fill="#fff" opacity=".85"/>
      <path d="M0,520 Q160,440 330,500 Q520,430 720,490 Q860,450 1000,500 L1000,600 L0,600Z" fill="${C.hill}"/>
      <path d="M0,560 Q200,520 420,560 Q640,520 1000,556 L1000,600 L0,600Z" fill="${C.hill2}"/>
      <g id="ext-houses">
        ${P("M790,600 L790,470 L900,470 L900,600Z", "#FFF4E2")}${P("M776,474 L845,412 L914,474Z", C.roof)}${P("M826,520 h36 v40 h-36z", "#9CD2E8")}
        ${P("M690,600 L690,500 L770,500 L770,600Z", "#FBE6D2")}${P("M680,504 L730,460 L780,504Z", C.terra)}
      </g>
      <g id="ext-station" data-layer="station">
        ${P("M150,600 L150,500 L330,500 L330,600", "none")}
        ${P("M136,500 L344,500 L330,476 L150,476Z", C.teal)}
        <path d="M170,500 L170,600 M310,500 L310,600" stroke="${OL}" stroke-width="5"/>
        <g id="ext-tram">${P("M176,594 L176,532 Q180,516 200,516 L292,516 Q306,516 306,532 L306,594Z", C.gold)}
          ${P("M192,530 h30 v26 h-30z M232,530 h30 v26 h-30z M272,530 h24 v26 h-24z", "#BFE6F5")}<circle cx="204" cy="596" r="9" fill="${OL}"/><circle cx="280" cy="596" r="9" fill="${OL}"/></g>
        ${P("M330,600 L330,380 L760,380 L760,600Z", C.station)}
        ${P("M314,384 L545,286 L776,384Z", C.roof)}
        ${P("M330,560 L760,560 L760,600 L330,600Z", C.stationShade)}
        <circle cx="545" cy="350" r="30" fill="${C.cream}" stroke="${OL}" stroke-width="4"/><path d="M545,350 L545,330 M545,350 L560,358" stroke="${OL}" stroke-width="4" stroke-linecap="round"/>
        ${P("M500,600 L500,470 Q545,424 590,470 L590,600Z", "#7A5A6A")}
        ${P("M380,430 h60 v70 h-60z M650,430 h60 v70 h-60z", "#BFE6F5")}
        <path d="M410,430 v70 M680,430 v70" stroke="${OL}" stroke-width="3"/>
        <g id="ext-sign">${P("M512,404 h66 v34 h-66z", C.teal)}${P("M528,428 v-14 q0,-6 6,-6 h22 q6,0 6,6 v14z", "#fff", 'stroke-width="2.5"')}<circle cx="536" cy="432" r="3" fill="#fff"/><circle cx="554" cy="432" r="3" fill="#fff"/></g>
        <rect id="ext-glow" x="490" y="396" width="110" height="50" rx="12" fill="none" stroke="${C.gold}" stroke-width="7" opacity="0"/>
      </g>
      ${P("M864,600 L864,520", "none", 'stroke-width="6"')}<circle cx="864" cy="512" r="12" fill="${C.gold}" stroke="${OL}" stroke-width="4"/>
      <rect x="0" y="596" width="1000" height="120" fill="${C.street}"/>${cobbles.join("")}
      <rect x="0" y="700" width="1000" height="200" fill="${C.walk}"/><path d="M0,700 H1000" stroke="${C.cobble}" stroke-width="5"/>
      <g>${P("M640,600 L640,540", "none", 'stroke-width="9"')}<circle cx="640" cy="512" r="40" fill="${C.leaf}" stroke="${OL}" stroke-width="4"/><circle cx="616" cy="530" r="26" fill="${C.leafDark}"/></g>
      <g id="ext-ana" transform="translate(0,0)" opacity="0"><use href="#ana-rig"/></g>
    </g>`;
  }
  function room() {
    const floorLines = []; for (let x = -200; x < 2200; x += 130) floorLines.push(`<path d="M${x},860 L${x - (x - 960) * 0.5},1080" stroke="${C.floorLine}" stroke-width="3"/>`);
    [905, 965, 1035].forEach(y => floorLines.push(`<path d="M0,${y} H1920" stroke="${C.floorLine}" stroke-width="3"/>`));
    const shelfItems = [
      [1110, 300, "jar"], [1170, 300, "cup", C.teal], [1215, 300, "cup", C.coral], [1300, 300, "plant"], [1380, 300, "jar"], [1600, 300, "cup", C.lav], [1650, 300, "cup", C.gold], [1720, 300, "jar"],
      [1120, 430, "cup", C.gold], [1180, 430, "bowl"], [1290, 430, "jar"], [1360, 430, "cup", C.teal], [1590, 430, "plant"], [1690, 430, "bowl"]];
    const item = ([x, y, k, col]) => k === "cup" ? `<g transform="translate(${x},${y})">${P("M-16,-36 L16,-36 L13,0 L-13,0Z", col)}${P("M16,-28 q14,4 0,18", "none", 'stroke-width="4"')}</g>`
      : k === "jar" ? `<g transform="translate(${x},${y})">${P("M-20,-58 L20,-58 L22,0 L-22,0Z", "#FFF8EC")}${P("M-22,-66 h44 v10 h-44z", C.woodLight)}<rect x="-16" y="-36" width="32" height="28" fill="${C.gold}" opacity=".6"/></g>`
      : k === "bowl" ? `<g transform="translate(${x},${y})">${P("M-30,-26 Q0,8 30,-26Z", C.cream)}<circle cx="-8" cy="-30" r="9" fill="${C.coral}" stroke="${OL}" stroke-width="3"/><circle cx="10" cy="-30" r="9" fill="${C.gold}" stroke="${OL}" stroke-width="3"/></g>`
      : `<g transform="translate(${x},${y})">${P("M-20,-34 L20,-34 L16,0 L-16,0Z", C.terra)}<path d="M0,-34 q-30,-30 -20,-56 M0,-34 q10,-40 30,-50 M0,-34 q-6,30 -34,44 M0,-34 q26,20 30,52" fill="none" stroke="${C.leafDark}" stroke-width="7" stroke-linecap="round"/></g>`;
    return `<g id="layer-room" data-layer="room">
      <path fill-rule="evenodd" fill="${C.wall}" d="M0,0 H1920 V860 H0Z M130,290 H410 V865 H130Z M480,250 H860 V620 H480Z"/>
      <path fill-rule="evenodd" fill="${C.wains}" stroke="${OL}" stroke-width="4" d="M0,700 H1920 V860 H0Z M130,690 H410 V865 H130Z"/>
      ${[30, 460, 560, 660, 760, 860].map(x => `<path d="M${x},714 v132" stroke="${C.wainsDark}" stroke-width="4"/>`).join("")}
      <path d="M0,40 H1920" stroke="${C.wallShade}" stroke-width="30"/>
      <rect x="0" y="0" width="1920" height="22" fill="${C.woodLight}" stroke="${OL}" stroke-width="4"/>
      <g id="set-window" data-layer="window">${P("M466,236 H874 V634 H466Z M480,250 V620 H860 V250Z", C.woodLight, 'fill-rule="evenodd"')}
        <path d="M670,250 V620 M480,435 H860" stroke="${C.woodLight}" stroke-width="12"/><path d="M670,250 V620 M480,435 H860" stroke="${OL}" stroke-width="3" opacity=".5"/>
        ${P("M450,620 H890 V646 H450Z", C.woodLight)}
        <g transform="translate(520,620)">${P("M-24,-40 L24,-40 L18,0 L-18,0Z", C.terra)}<circle cx="-10" cy="-52" r="14" fill="${C.lav}" stroke="${OL}" stroke-width="3"/><circle cx="10" cy="-58" r="14" fill="${C.coral}" stroke="${OL}" stroke-width="3"/><circle cx="2" cy="-44" r="12" fill="${C.leaf}" stroke="${OL}" stroke-width="3"/></g>
      </g>
      ${P("M116,276 H424 V865 H410 V290 H130 V865 H116Z", C.woodLight)}
      <g id="set-menu" data-layer="menu-board">${P("M920,190 H1060 V360 H920Z", "#4E4A5E")}${P("M912,182 H1068 V368 H912Z M920,190 V360 H1060 V190Z", C.woodLight, 'fill-rule="evenodd"')}
        <g transform="translate(960,262) scale(.8)" stroke="#FFF6E6" stroke-width="4" fill="none"><path d="M-14,-30 L-10,16 L10,16 L14,-30Z"/><path d="M-12,-8 H12" opacity=".7"/></g>
        <g transform="translate(1022,256) scale(.8)" stroke="#FFF6E6" stroke-width="4" fill="none"><path d="M-18,-18 H18 L14,14 H-14Z M18,-10 q14,4 0,16"/><path d="M-6,-30 q4,-8 0,-14 M6,-30 q4,-8 0,-14"/></g>
        <path d="M940,316 H1040 M940,336 H1010" stroke="#FFF6E6" stroke-width="5" stroke-linecap="round" opacity=".6"/></g>
      <g id="set-shelves" data-layer="shelves">${shelfItems.map(item).join("")}
        ${P("M1080,300 H1790 V318 H1080Z M1080,430 H1790 V448 H1080Z", C.wood)}</g>
      <g id="set-clock" transform="translate(1460,150)"><circle r="40" fill="${C.cream}" stroke="${OL}" stroke-width="5"/><circle r="32" fill="none" stroke="${C.teal}" stroke-width="4"/><path d="M0,0 V-22 M0,0 L16,8" stroke="${OL}" stroke-width="5" stroke-linecap="round"/></g>
      <rect x="0" y="860" width="1920" height="220" fill="${C.floor}"/>${floorLines.join("")}
      <path d="M0,860 H1920" stroke="${OL}" stroke-width="4"/>
      <polygon id="set-sunbeam" points="480,620 860,620 1120,1080 520,1080" fill="#FFF3C4" opacity=".28"/>
    </g>`;
  }
  function door() {
    return `<g id="set-door" data-layer="door"><g id="door-panel" transform="translate(130,0) scale(1,1)">
      ${P("M0,290 H280 V865 H0Z M32,326 H248 V600 H32Z", C.wood, 'fill-rule="evenodd"')}
      <rect x="32" y="326" width="216" height="274" fill="#CFEFFA" opacity=".22"/>
      <path d="M50,346 L100,346 L60,420" fill="none" stroke="#fff" stroke-width="6" opacity=".6" stroke-linecap="round"/>
      ${P("M36,640 H244 V832 H36Z", C.woodDark)}${P("M60,664 H220 V808 H60Z", C.wood)}
      <circle cx="240" cy="610" r="11" fill="${C.gold}" stroke="${OL}" stroke-width="4"/></g>
      <g id="door-bell" transform="translate(270,276) rotate(0)">${P("M0,-14 L0,0", "none")}${P("M-16,24 Q-16,0 0,0 Q16,0 16,24Z", C.gold)}<circle cx="0" cy="28" r="5" fill="${C.gold}" stroke="${OL}" stroke-width="3"/></g>
    </g>`;
  }
  function counterLayer() {
    return `<g id="layer-counter" data-layer="counter">
      ${P("M1000,664 H1800 V912 H1000Z", C.wood)}
      ${[1080, 1180, 1280, 1380, 1480, 1580, 1680].map(x => `<path d="M${x},690 V890" stroke="${C.woodDark}" stroke-width="5" opacity=".6"/>`).join("")}
      ${P("M1000,900 H1800 V926 H1000Z", C.woodDark)}
      ${P("M984,636 H1816 V668 H984Z", C.top)}
      <path d="M1000,652 H1800" stroke="#fff" stroke-width="4" opacity=".6"/>
    </g>`;
  }
  function counterItems() {
    return `<g id="layer-props" data-layer="props">
      <g id="prop-cake" transform="translate(1600,640)">${P("M-44,0 H44 L40,-8 H-40Z", C.cream)}${P("M-34,-8 V-44 H34 V-8Z", C.coral)}${P("M-34,-30 H34", "none")}${P("M-46,-8 Q-48,-96 0,-98 Q48,-96 46,-8Z", C.glass, 'fill-opacity=".35"')}</g>
      <g id="prop-plant" transform="translate(1730,640)">${P("M-24,0 L-28,-46 H28 L24,0Z", C.teal)}<path d="M0,-46 q-30,-40 -10,-80 M0,-46 q20,-44 40,-58 M0,-46 q-40,-10 -52,-40" fill="none" stroke="${C.leafDark}" stroke-width="9" stroke-linecap="round"/></g>
      <g id="prop-jug" transform="translate(1268,642)">${jugArt("prop-jugW")}</g>
      <g id="prop-glass" transform="translate(1170,642)">${glassArt("prop-glassW")}</g>
      <path id="prop-stream" d="" fill="none" stroke="${C.water}" stroke-width="9" stroke-linecap="round" opacity="0"/>
    </g>`;
  }
  function foreground() {
    return `<g id="layer-foreground" data-layer="foreground">
      <g id="fg-chair" transform="translate(470,1050)">${P("M-10,-120 L-24,0 M40,-120 L54,0", "none", 'stroke-width="9"')}${P("M-40,-124 H70 V-108 H-40Z", C.woodLight)}${P("M-34,-124 L-44,-250 L-28,-252 L-16,-124Z", C.woodLight)}</g>
      <g id="fg-table" transform="translate(660,1060)">${P("M-14,-150 H14 V-10 H-14Z", C.woodDark)}${P("M-60,-6 Q0,-24 60,-6 L56,8 H-56Z", C.woodDark)}
        ${P("M-110,-156 Q0,-190 110,-156 Q0,-128 -110,-156Z", C.top)}${P("M-110,-156 Q0,-128 110,-156 L110,-146 Q0,-118 -110,-146Z", C.woodLight)}
        <g transform="translate(30,-168)">${P("M-12,0 L-10,-30 H10 L12,0Z", C.cream)}<circle cx="0" cy="-36" r="9" fill="${C.lav}" stroke="${OL}" stroke-width="3"/></g></g>
      <g id="fg-plant" transform="translate(60,1080)">${P("M-50,0 L-60,-90 H60 L50,0Z", C.terra)}<path d="M0,-90 q-60,-60 -40,-150 M0,-90 q30,-90 80,-110 M0,-90 q-70,-20 -100,-70 M0,-90 q50,-20 90,-30" fill="none" stroke="${C.leafDark}" stroke-width="14" stroke-linecap="round"/></g>
      <g id="fg-plant2" transform="translate(1880,1090)">${P("M-50,0 L-58,-80 H58 L50,0Z", C.teal)}<circle cx="-20" cy="-110" r="40" fill="${C.leaf}" stroke="${OL}" stroke-width="4"/><circle cx="24" cy="-130" r="36" fill="${C.leafDark}" stroke="${OL}" stroke-width="4"/></g>
    </g>`;
  }
  function lamps() {
    return `<g id="layer-lamps" data-layer="lamps">${[1200, 1560].map(x => `
      <circle cx="${x}" cy="240" r="150" fill="url(#gGlow)"/>
      <path d="M${x},22 V150" stroke="${OL}" stroke-width="4"/>${P(`M${x - 50},200 Q${x - 50},150 ${x},150 Q${x + 50},150 ${x + 50},200Z`, C.gold)}<ellipse cx="${x}" cy="204" rx="16" ry="8" fill="#FFF6D0"/>`).join("")}</g>`;
  }

  function buildSVG() {
    const ana = character("ana", ANA, { splitFront: false });
    const bar = character("bar", BAR, { splitFront: true });
    return `<svg id="film-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.sky1}"/><stop offset="1" stop-color="${C.sky2}"/></linearGradient>
        <radialGradient id="gGlow"><stop offset="0" stop-color="#FFE7A0" stop-opacity=".55"/><stop offset="1" stop-color="#FFE7A0" stop-opacity="0"/></radialGradient>
        <radialGradient id="gVig" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#5A3030" stop-opacity="0"/><stop offset="1" stop-color="#5A3030" stop-opacity=".22"/></radialGradient>
        <clipPath id="clipOpenings"><rect x="130" y="290" width="280" height="575"/><rect x="480" y="250" width="380" height="370"/></clipPath>
      </defs>
      <g id="world">
        <g clip-path="url(#clipOpenings)">${exterior()}</g>
        ${room()}${door()}${lamps()}
        ${bar.back}${counterLayer()}${counterItems()}${bar.front}
        ${ana.back}
        ${foreground()}
      </g>
      <rect id="vignette" x="-2000" y="-2000" width="6000" height="6000" fill="url(#gVig)" pointer-events="none"/>
      <rect id="fade" x="-2000" y="-2000" width="6000" height="6000" fill="${C.cream}" opacity="0"/>
    </svg>`;
  }

  // ---------- timeline ----------
  const FILM = window.FILM;
  const T = {};
  // Ana — posição/orientação
  T.anaX = track([[0, 250], [0.95, 250], [3.4, 880, "io"], [35.6, 880], [38.4, 300, "l"]]);
  T.anaFacing = track([[0, 1], [28.25, 1], [28.5, -1, "io"], [30.0, -1], [30.25, 1, "io"], [35.3, 1], [35.55, -1, "io"]]);
  T.anaOp = track([[0, 0], [0.82, 0], [0.95, 1, "l"], [38.15, 1], [38.45, 0, "l"]]);
  T.anaWalk = track([[0, 0], [0.95, 0], [1.2, 1], [3.1, 1], [3.45, 0], [35.5, 0], [35.8, 1], [42, 1]]);
  T.anaHeadTilt = track([[0, 6], [3.6, 6], [4.6, 0], [18.6, 0], [18.9, -9], [19.6, -9], [19.9, 0], [21.0, 0], [21.3, 5], [22.8, 5], [23.2, 0], [31.6, 0], [31.9, 7], [32.6, 7], [32.9, 0]]);
  T.anaGaze = track([[0, [.6, .4]], [3.8, [.6, .4]], [4.3, [1, 0]], [8.6, [1, 0]], [8.9, [1, .3]], [10.6, [1, .3]], [10.9, [1, 0]], [13.1, [1, 0]], [13.4, [.7, .6]], [14.6, [.7, .6]], [14.9, [1, 0]], [20.5, [1, 0]], [20.8, [.3, 1]], [23.1, [.3, 1]], [23.4, [1, .1]], [27.3, [1, .1]], [27.5, [1, -.2]], [30.4, [1, -.2]], [30.6, [1, 0]]]);
  T.anaExpr = step([[0, "tired"], [4.7, "neutral"], [6.1, "smile"], [8.5, "polite"], [10.9, "smile"], [16.2, "happy"], [17.6, "smile"], [18.4, "neutral"], [18.95, "sip"], [19.75, "neutral"], [20.55, "confused"], [23.3, "hopeful"], [27.45, "surprised"], [28.55, "happy"], [31.5, "happy"], [33.4, "smile"]]);
  T.anaSweat = track([[0, 0], [1.2, 0], [1.6, 1], [3.8, 1], [4.3, 0]]);
  T.anaQ = track([[0, 0], [20.9, 0], [21.2, 1], [22.9, 1], [23.2, 0]]);
  T.anaSpark = track([[0, 0], [28.6, 0], [28.8, 1], [29.9, 1], [30.2, 0]]);
  T.mapOpen = track([[0, 0], [20.3, 0], [20.75, 1, "o"], [30.55, 1], [30.95, 0]]);
  T.mapShow = track([[0, 0], [23.4, 0], [24.0, 1], [27.2, 1], [27.6, .3], [30.3, .3], [30.5, 0]]);
  // Atendente
  T.barExpr = step([[0, "focused"], [3.9, "smile"], [4.35, "happy"], [5.9, "smile"], [8.6, "listen"], [10.8, "smile"], [13.2, "focused"], [14.6, "smile"], [21.0, "concerned"], [23.5, "listen"], [25.5, "thinking"], [27.25, "bright"], [28.15, "happy"], [29.8, "smile"], [33.9, "happy"], [35.8, "smile"]]);
  T.barGaze = track([[0, [.2, 1]], [3.7, [.2, 1]], [4.0, [1, 0]], [13.2, [1, 0]], [13.4, [.5, .9]], [15.6, [.5, .9]], [15.8, [1, 0]], [25.4, [1, 0]], [25.6, [1, .6]], [27.2, [1, .6]], [27.4, [1, -.3]], [29.6, [1, -.3]], [29.8, [1, 0]]]);
  T.barHeadTilt = track([[0, 6], [3.8, 6], [4.2, 0], [11.2, 0], [11.45, 8], [11.7, 0], [11.95, 8], [12.2, 0], [13.2, 0], [13.5, 7], [15.6, 7], [15.9, 0], [25.4, 0], [25.7, 10], [27.2, 10], [27.4, -4], [29.6, -4], [29.9, 0]]);
  T.doorOpen = track([[0, 0], [0.35, 0], [0.85, 1, "o"], [1.7, 1], [2.3, 0], [37.25, 0], [37.75, 1, "o"], [41.2, 1], [41.9, 0]]);
  // Câmera: segmentos [t0, t1, [cx,cy,w] de, para, easing]
  const CAM = [
    [0, 4, [960, 540, 1920], [960, 560, 1760], "io"],
    [4, 8, [1180, 590, 1280], [1170, 590, 1220], "io"],
    [8, 13, [1060, 590, 1050], [1070, 590, 980], "io"],
    [13, 18, [1220, 600, 920], [1180, 600, 900], "io"],
    [18, 23, [930, 545, 820], [930, 545, 760], "io"],
    [23, 27.3, [1180, 590, 1280], [1170, 590, 1240], "io"],
    [27.3, 28.5, [1170, 590, 1240], [760, 540, 1500], "io"],
    [28.5, 31, [760, 540, 1500], [790, 545, 1460], "io"],
    [31, 35, [1160, 590, 1280], [1150, 590, 1240], "io"],
    [35, 39, [960, 540, 1880], [900, 540, 1820], "io"],
    [39, 42.01, [520, 460, 980], [500, 450, 760], "io"]
  ];
  function camAt(t) {
    for (const [a, b, A, B, e] of CAM) if (t >= a && t < b) { const k = EASE[e]((t - a) / (b - a)); return A.map((v, i) => lerp(v, B[i], k)); }
    return CAM[CAM.length - 1][3];
  }

  const EXPR = {
    neutral:   { lid: .12, low: 0, b0: 0, b1: 0, bdy: 0, s: .25, w: 12, blush: .25, hap: 0, wavy: 0 },
    tired:     { lid: .5, low: 0, b0: -12, b1: 12, bdy: 2, s: -.1, w: 11, blush: .1, hap: 0, wavy: 0 },
    smile:     { lid: .1, low: .28, b0: 0, b1: 0, bdy: -3, s: 1, w: 16, blush: .5, hap: 0, wavy: 0 },
    polite:    { lid: .08, low: .1, b0: -4, b1: 4, bdy: -3, s: .55, w: 13, blush: .4, hap: 0, wavy: 0 },
    happy:     { lid: 0, low: 0, b0: 0, b1: 0, bdy: -6, s: 1.2, w: 18, blush: .65, hap: 1, wavy: 0 },
    sip:       { lid: 0, low: 0, b0: 0, b1: 0, bdy: -2, s: .2, w: 8, blush: .4, hap: 1, wavy: 0 },
    confused:  { lid: .15, low: 0, b0: -14, b1: 8, bdy: -4, s: -.35, w: 10, blush: .2, hap: 0, wavy: 1 },
    hopeful:   { lid: .05, low: .05, b0: -8, b1: 8, bdy: -6, s: .45, w: 12, blush: .35, hap: 0, wavy: 0 },
    surprised: { lid: 0, low: 0, b0: 0, b1: 0, bdy: -10, s: .5, w: 11, blush: .3, hap: 0, wavy: 0 },
    focused:   { lid: .3, low: 0, b0: 4, b1: -4, bdy: 1, s: .15, w: 12, blush: .1, hap: 0, wavy: 0 },
    listen:    { lid: .12, low: .05, b0: -3, b1: 3, bdy: -3, s: .4, w: 13, blush: .2, hap: 0, wavy: 0 },
    concerned: { lid: .15, low: 0, b0: -12, b1: 12, bdy: -2, s: -.1, w: 12, blush: .15, hap: 0, wavy: 0 },
    thinking:  { lid: .25, low: 0, b0: -10, b1: 4, bdy: -4, s: 0, w: 10, blush: .15, hap: 0, wavy: 0 },
    bright:    { lid: 0, low: 0, b0: 0, b1: 0, bdy: -9, s: .9, w: 14, blush: .4, hap: 0, wavy: 0 }
  };
  function exprAt(stepTrack, t) { // mistura 0,22 s entre presets
    const keys = stepTrack.keys;
    let i = 0; for (let j = 0; j < keys.length; j++) if (t >= keys[j][0]) i = j;
    const cur = EXPR[keys[i][1]], prev = i > 0 ? EXPR[keys[i - 1][1]] : cur;
    const k = EASE.io(clamp((t - keys[i][0]) / 0.22, 0, 1));
    const o = {}; for (const key in cur) o[key] = lerp(prev[key], cur[key], k); o.hap = k < .5 ? prev.hap : cur.hap; return o;
  }
  T.anaExpr.keys = [[0, "tired"], [4.7, "neutral"], [6.1, "smile"], [8.5, "polite"], [10.9, "smile"], [16.2, "happy"], [17.6, "smile"], [18.4, "neutral"], [18.95, "sip"], [19.75, "neutral"], [20.55, "confused"], [23.3, "hopeful"], [27.45, "surprised"], [28.55, "happy"], [31.5, "happy"], [33.4, "smile"]];
  T.barExpr.keys = [[0, "focused"], [3.9, "smile"], [4.35, "happy"], [5.9, "smile"], [8.6, "listen"], [10.8, "smile"], [13.2, "focused"], [14.6, "smile"], [21.0, "concerned"], [23.5, "listen"], [25.5, "thinking"], [27.25, "bright"], [28.15, "happy"], [29.8, "smile"], [33.9, "happy"], [35.8, "smile"]];

  function blinkAt(t, seed) { // piscar determinístico
    const period = 3.3 + seed * 0.7; const ph = ((t + seed * 1.37) % period) / period;
    const d = 0.13 / period; return ph < d ? Math.sin(ph / d * Math.PI) : 0;
  }
  // nível de fala: áudio real (analisador) quando existir, senão boca procedural durante a fala
  function talkLevel(speaker, t) {
    const live = window.FILM_LIVE_LEVEL && window.FILM_LIVE_LEVEL[speaker];
    if (typeof live === "number" && live >= 0) return live;
    for (const L of FILM.lines) if (L.speaker === speaker && t >= L.start && t <= L.end) {
      const u = t - L.start, env = Math.min(1, u / 0.06, (L.end - t) / 0.08);
      const syl = Math.abs(Math.sin(u * Math.PI * 5.4)) * (0.65 + 0.35 * Math.sin(u * 9.1 + L.start));
      return clamp(env * (0.25 + 0.75 * syl), 0, 1);
    }
    return 0;
  }
  function mouthPath(e, a) {
    const w = e.w, s = e.s;
    if (e.wavy > .5 && a < .05) return { d: `M${-w},2 q${w / 2},-7 ${w},0 t${w},0`, fill: "none" };
    if (a < .05) return { d: `M${-w},0 Q0,${f2(s * 11)} ${w},0`, fill: "none" };
    const ww = w * (1 - a * 0.25);
    return { d: `M${f2(-ww)},0 Q0,${f2(s * 6 - a * 4)} ${f2(ww)},0 Q0,${f2(s * 8 + a * 26)} ${f2(-ww)},0Z`, fill: "#8E3442" };
  }

  // ---------- poses ----------
  function anaArms(t, ch) {
    const sw = Math.sin(t * 7.2) * T.anaWalk(t);
    let N = [-4 + sw * 16, -12], F = [-12 - sw * 8, -62];
    const Lk = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
    const win = (t0, t1, t2, t3) => t < t0 || t > t3 ? 0 : t < t1 ? EASE.io((t - t0) / (t1 - t0)) : t <= t2 ? 1 : 1 - EASE.io((t - t2) / (t3 - t2));
    // S03 aponta para a jarra/copo
    const pointK = win(8.45, 8.85, 10.7, 11.2);
    if (pointK) N = Lk(N, ikWorld(ch, true, 1110, 548), pointK);
    // S04 pega o copo, segura junto ao peito
    const g = glassState(t);
    const reachK = win(15.75, 16.1, 16.1, 16.15);
    if (t >= 15.75 && t < 16.15) N = Lk(N, ikWorld(ch, true, g.x, g.y - 30), EASE.io((t - 15.75) / 0.35));
    if (t >= 16.15 && t < 18.3) { const k = EASE.io(clamp((t - 16.15) / 0.5, 0, 1)); N = Lk(ikWorld(ch, true, 1045, 612), ikLocal(SHOULDER_N[0], SHOULDER_N[1], 100, -300), k); }
    // S05 bebe e pousa
    if (t >= 18.3 && t < 20.25) {
      const chest = ikLocal(SHOULDER_N[0], SHOULDER_N[1], 100, -300), mouth = ikLocal(SHOULDER_N[0], SHOULDER_N[1], 58, -452), down = ikWorld(ch, true, 1035, 612);
      if (t < 18.9) N = Lk(chest, mouth, EASE.io((t - 18.3) / 0.6)); else if (t < 19.7) N = mouth; else N = Lk(mouth, down, EASE.io((t - 19.7) / 0.5));
    }
    void reachK;
    // mapa aberto: mãos nas bordas
    const mo = T.mapOpen(t), ms = T.mapShow(t);
    if (mo > 0) {
      const mx = 96 + ms * 46, my = -372 - ms * 20;
      const nT = ikLocal(SHOULDER_N[0], SHOULDER_N[1], mx + 92 * mo, my + 10), fT = ikLocal(SHOULDER_F[0], SHOULDER_F[1], mx - 70 * mo, my + 12);
      const k = clamp(mo * 1.4, 0, 1); N = Lk(N, nT, k); F = Lk(F, fT, k);
    }
    // S07 mão no peito ao agradecer, depois aceno
    const chestK = win(31.5, 31.9, 32.9, 33.3);
    if (chestK) N = Lk(N, ikLocal(SHOULDER_N[0], SHOULDER_N[1], 10, -360), chestK);
    const waveK = win(34.7, 35.0, 36.9, 37.3);
    if (waveK) N = Lk(N, [-158, -28 + Math.sin(t * 13) * 26], waveK);
    return { N, F };
  }
  function glassState(t) { // copo no mundo: posição, nível e quem segura
    const x = track([[0, 1170], [15.0, 1170], [15.45, 1045, "io"], [20.25, 1045], [20.26, 1035, "s"]])(t);
    const level = track([[0, 0], [13.6, 0], [14.4, .88, "l"], [19.05, .88], [19.65, .42, "l"]])(t);
    const inHand = t >= 16.15 && t < 20.25;
    return { x, y: 642, level, inHand };
  }
  function barArms(t, ch) {
    const REST = ikWorld(ch, true, 1318, 630);
    let N = REST;
    const Lk = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
    const win = (t0, t1, t2, t3) => t < t0 || t > t3 ? 0 : t < t1 ? EASE.io((t - t0) / (t1 - t0)) : t <= t2 ? 1 : 1 - EASE.io((t - t2) / (t3 - t2));
    let holdJug = false, cloth = false, tilt = 0, point = 0;
    const wipeK = win(0, 0.01, 3.7, 4.1);
    if (wipeK) { N = Lk(N, ikWorld(ch, true, 1350 + Math.sin(t * 5.5) * 34, 626), wipeK); cloth = true; }
    const waveK = win(4.25, 4.55, 5.5, 5.9) + win(33.85, 34.15, 35.7, 36.1);
    if (waveK) N = Lk(N, [-158, -28 + Math.sin(t * 12) * 26], waveK);
    // S04 serve
    const jugHome = [1300, 592];
    if (t >= 13.05 && t < 13.45) N = Lk(N, ikWorld(ch, true, jugHome[0], jugHome[1]), EASE.io((t - 13.05) / 0.4));
    if (t >= 13.45 && t < 14.75) {
      holdJug = true;
      const over = ikWorld(ch, true, 1236, 520);
      if (t < 13.7) N = Lk(ikWorld(ch, true, jugHome[0], jugHome[1]), over, EASE.io((t - 13.45) / 0.25));
      else if (t < 14.45) { N = over; tilt = -52 * EASE.io(clamp((t - 13.7) / 0.18, 0, 1)) * (t > 14.3 ? 1 - (t - 14.3) / 0.15 : 1); }
      else N = Lk(over, ikWorld(ch, true, jugHome[0], jugHome[1]), EASE.io((t - 14.45) / 0.3));
    }
    if (t >= 14.75 && t < 15.6) {
      const g = glassState(t);
      const target = ikWorld(ch, true, Math.max(g.x + 6, 1052), 600);
      N = t < 15.0 ? Lk(ikWorld(ch, true, jugHome[0], jugHome[1]), ikWorld(ch, true, 1176, 600), EASE.io((t - 14.75) / 0.25)) : target;
    }
    if (t >= 15.6 && t < 16.0) N = Lk(ikWorld(ch, true, 1052, 600), REST, EASE.io((t - 15.6) / 0.4));
    // S06 aponta para a porta (estação)
    const pk = win(27.25, 27.55, 29.5, 29.9);
    if (pk) { N = Lk(N, [-112, -4], pk); point = pk; }
    return { N, holdJug, cloth, tilt, point };
  }

  // ---------- render ----------
  let el = {};
  const $ = id => el[id] || (el[id] = document.getElementById(id));
  function setT(id, v) { const e = $(id); if (e) e.setAttribute("transform", v); }
  function setA(id, k, v) { const e = $(id); if (e) e.setAttribute(k, v); }

  function applyFace(prefix, e, gaze, t, seed, speaker) {
    const blink = blinkAt(t, seed);
    const lid = clamp(e.lid + blink * (1 - e.lid), 0, 1);
    for (let i = 0; i < 2; i++) {
      setA(`${prefix}-lid${i}`, "height", f2((1 - e.hap) * lid * 36));
      setA(`${prefix}-low${i}`, "height", f2((1 - e.hap) * e.low * 12));
      setA(`${prefix}-low${i}`, "y", f2(-514 + 17 - (1 - e.hap) * e.low * 12));
      setT(`${prefix}-iris${i}`, `translate(${f2(gaze[0] * 3)},${f2(gaze[1] * 4)})`);
      const op = 1 - e.hap;
      $(`${prefix}-iris${i}`).setAttribute("opacity", op);
      setA(`${prefix}-eo${i}`, "opacity", op); setA(`${prefix}-hap${i}`, "opacity", e.hap);
      setA(`${prefix}-lid${i}`, "opacity", op); setA(`${prefix}-low${i}`, "opacity", op);
      const cx = i ? 30 : -22;
      setT(`${prefix}-brow${i}`, `translate(${cx},${f2(-546 + e.bdy - lid * 4)}) rotate(${f2(i ? e.b1 : e.b0)})`);
    }
    // olhos fechados: o branco some
    const a = talkLevel(speaker, t);
    const m = mouthPath(e, a);
    setA(`${prefix}-mouth`, "d", m.d); setA(`${prefix}-mouth`, "fill", m.fill);
    setA(`${prefix}-blushL`, "opacity", f2(e.blush * .6)); setA(`${prefix}-blushR`, "opacity", f2(e.blush * .6));
  }

  function renderFilm(t) {
    t = clamp(t, 0, FILM.duration);
    const svg = $("film-svg"); if (!svg) return;
    // câmera
    const [cx, cy, w] = camAt(t); const h = w * 9 / 16;
    svg.setAttribute("viewBox", `${f2(cx - w / 2)} ${f2(cy - h / 2)} ${f2(w)} ${f2(h)}`);
    setA("fade", "opacity", f2(Math.max(clamp(1 - t / 0.5, 0, 1), clamp((t - 41.35) / 0.6, 0, 1))));

    // porta e sino
    const dO = T.doorOpen(t);
    setT("door-panel", `translate(130,0) scale(${f2(1 - dO * 0.78)},1)`);
    const bellSwing = (t > 0.35 && t < 2.5 ? Math.sin((t - .35) * 18) * 22 * Math.exp(-(t - .35) * 1.8) : 0) + (t > 37.25 && t < 39.5 ? Math.sin((t - 37.25) * 18) * 22 * Math.exp(-(t - 37.25) * 1.8) : 0);
    setT("door-bell", `translate(270,276) rotate(${f2(bellSwing)})`);
    setA("ext-glow", "opacity", f2(clamp((t - 27.6) / .3, 0, 1) * clamp((30.2 - t) / .3, 0, 1) * (0.6 + 0.4 * Math.sin(t * 8))));

    // ---- Ana ----
    const ana = { x: T.anaX(t), y: 950, facing: T.anaFacing(t) };
    const walk = T.anaWalk(t), ph = t * 7.2;
    const bob = -Math.abs(Math.sin(ph)) * 9 * walk + Math.sin(t * 2.1) * 1.5 * (1 - walk);
    setT("ana", `translate(${f2(ana.x)},${ana.y}) scale(${f2(ana.facing)},1)`);
    setA("ana", "opacity", f2(T.anaOp(t)));
    setT("ana-bob", `translate(0,${f2(bob)})`);
    setT("ana-legN", `translate(18,0) rotate(${f2(Math.sin(ph) * 24 * walk)},0,-232)`);
    setT("ana-legF", `translate(-18,0) rotate(${f2(-Math.sin(ph) * 24 * walk)},0,-232)`);
    const fwd = Math.abs(ana.facing) < 0.05 ? 0.05 : ana.facing;
    const arms = anaArms(t, { x: ana.x, y: ana.y, facing: fwd > 0 ? 1 : -1 });
    setT("ana-armN", `translate(${SHOULDER_N[0]},${SHOULDER_N[1]}) rotate(${f2(arms.N[0])})`); setT("ana-foreN", `translate(0,104) rotate(${f2(arms.N[1])})`);
    setT("ana-armF", `translate(${SHOULDER_F[0]},${SHOULDER_F[1]}) rotate(${f2(arms.F[0])})`); setT("ana-foreF", `translate(0,104) rotate(${f2(arms.F[1])})`);
    setT("ana-head", `rotate(${f2(T.anaHeadTilt(t))},0,-450)`);
    const ae = exprAt(T.anaExpr, t);
    applyFace("ana", ae, T.anaGaze(t), t, 0.3, "ana");
    setA("ana-sweat", "opacity", f2(T.anaSweat(t)));
    setT("ana-sweat", `translate(0,${f2((t * 20) % 14)})`);
    setA("ana-qm", "opacity", f2(T.anaQ(t)));
    setT("ana-qm0", `translate(120,${f2(-575 + Math.sin(t * 4) * 6)}) rotate(${f2(Math.sin(t * 3) * 8)})`);
    setT("ana-qm1", `translate(158,${f2(-615 + Math.sin(t * 4 + 1) * 6)}) scale(.7)`);
    setA("ana-spark", "opacity", f2(T.anaSpark(t)));
    // objetos nas mãos
    const g = glassState(t);
    const totN = arms.N[0] + arms.N[1];
    const drinkTilt = t >= 18.85 && t < 19.75 ? -48 * EASE.io(clamp((t - 18.85) / .2, 0, 1)) * (t > 19.55 ? 1 - (t - 19.55) / .2 : 1) : 0;
    setA("ana-glassH", "opacity", g.inHand ? 1 : 0);
    setT("ana-glassH", `rotate(${f2(-totN + drinkTilt)}) translate(0,30)`);
    setLevel("ana-glassH", g.level, drinkTilt);
    const mo = T.mapOpen(t), ms = T.mapShow(t);
    setA("ana-mapF", "opacity", mo > 0.02 ? 0 : 1);
    setT("ana-mapF", `rotate(${f2(-(arms.F[0] + arms.F[1]))}) translate(-6,-10)`);
    setA("ana-mapO", "opacity", mo > 0.02 ? 1 : 0);
    setT("ana-mapO", `translate(${f2(96 + ms * 46)},${f2(-372 - ms * 20)}) rotate(${f2(-ms * 8)}) scale(${f2(Math.max(0.01, mo))},${f2(0.6 + 0.4 * mo)})`);

    // ---- Atendente ----
    const bar = { x: 1470, y: 960, facing: -1 };
    const bbob = Math.sin(t * 1.9 + 1) * 1.6;
    setT("bar", `translate(${bar.x},${bar.y}) scale(-1,1)`); setT("bar-front", `translate(${bar.x},${bar.y}) scale(-1,1)`);
    setT("bar-bob", `translate(0,${f2(bbob)})`); setT("bar-bobF", `translate(0,${f2(bbob)})`);
    const ba = barArms(t, bar);
    setT("bar-armN", `translate(${SHOULDER_N[0]},${SHOULDER_N[1]}) rotate(${f2(ba.N[0])})`); setT("bar-foreN", `translate(0,104) rotate(${f2(ba.N[1])})`);
    setT("bar-armF", `translate(${SHOULDER_F[0]},${SHOULDER_F[1]}) rotate(4)`); setT("bar-foreF", `translate(0,104) rotate(-6)`);
    setT("bar-head", `rotate(${f2(T.barHeadTilt(t))},0,-450)`);
    applyFace("bar", exprAt(T.barExpr, t), T.barGaze(t), t, 1.1, "barista");
    setA("bar-fingerN", "opacity", ba.point > .5 ? 1 : 0);
    setA("bar-cloth", "opacity", ba.cloth ? 1 : 0);
    const btot = ba.N[0] + ba.N[1];
    setA("bar-jugH", "opacity", ba.holdJug ? 1 : 0);
    setT("bar-jugH", `rotate(${f2(-btot + ba.tilt)}) translate(-6,40)`);
    setA("prop-jug", "opacity", ba.holdJug ? 0 : 1);
    const jugLevel = track([[0, .8], [13.7, .8], [14.4, .5, "l"]])(t);
    setA("prop-jugW-water", "y", f2(-104 * jugLevel)); setA("prop-jugW-water", "height", f2(104 * jugLevel));
    setA("bar-jugH-water", "y", f2(-104 * jugLevel)); setA("bar-jugH-water", "height", f2(104 * jugLevel));
    // jato de água
    const pouring = ba.holdJug && ba.tilt < -30;
    if (pouring) {
      const [hx, hy] = fk(bar, true, ba.N[0], ba.N[1]);
      // bico fica à frente do personagem (para a esquerda), compensado pela inclinação
      const r = (ba.tilt) * Math.PI / 180, sx = hx - (-46 * Math.cos(r) - (-118 + 40) * Math.sin(r)) * 1, sy = hy + (-46 * Math.sin(r) + (-118 + 40) * Math.cos(r));
      const gy = 642 - 64 * 0.9 + 8;
      setA("prop-stream", "d", `M${f2(sx)},${f2(sy)} Q${f2(sx - 10)},${f2((sy + gy) / 2)} ${f2(g.x)},${f2(642 - Math.max(6, g.level * 58))}`);
      setA("prop-stream", "opacity", 0.85);
    } else setA("prop-stream", "opacity", 0);

    // copo no balcão
    setA("prop-glass", "opacity", g.inHand ? 0 : 1);
    setT("prop-glass", `translate(${f2(g.x)},${g.y})`);
    setLevel("prop-glassW", g.level, 0);

    // ---- exterior: Ana a caminho da estação ----
    const ex = clamp((t - 38.45) / 3.4, 0, 1);
    setA("ext-ana", "opacity", t > 38.45 ? 1 : 0);
    const ek = EASE.io(ex), exx = lerp(285, 560, ek), exy = lerp(800, 606, ek), exs = lerp(.56, .3, ek);
    setT("ext-ana", `translate(${f2(exx)},${f2(exy)}) scale(${f2(exs)},${f2(exs)})`);
  }
  function setLevel(id, level, tilt) {
    const hh = 58 * level;
    setA(`${id}-water`, "y", f2(-hh)); setA(`${id}-water`, "height", f2(hh + 2));
    setA(`${id}-water`, "transform", `rotate(${f2(-tilt)},0,${f2(-hh)})`);
  }

  window.LexoFilm = {
    mount(container) { container.innerHTML = buildSVG(); el = {}; renderFilm(0); },
    render: renderFilm,
    duration: () => FILM.duration
  };
})();
