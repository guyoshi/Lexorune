/* Lexoland Film 001 — A Glass of Water / Um copo de água / Un vaso de agua
 * Fonte única de dados: cenas, falas, glossário e interação.
 * Tempos em segundos. Ao receber os áudios Fish, ajuste start/end de cada fala
 * (ou rode tools/sync-from-audio.mjs) e re-exporte VTT/MP4.
 */
window.FILM = {
  id: "lexoland-film-001-a-glass-of-water",
  version: 1,
  title: { en: "A Glass of Water", es: "Un vaso de agua", "pt-BR": "Um copo de água" },
  duration: 42,
  fps: 30,
  width: 1280,
  height: 720,
  audience: "Pre-A1, após Mundo 1 (Ilha)",
  scenes: [
    { id: "S01-arrival",  start: 0,  end: 4,  shot: "wide",            note: "Ana chega cansada, mochila e mapa; sino da porta" },
    { id: "S02-greeting", start: 4,  end: 8,  shot: "two-shot",        note: "Atendente sorri, Ana responde" },
    { id: "S03-order",    start: 8,  end: 13, shot: "medium-ana",      note: "Ana aponta jarra e copo e pede" },
    { id: "S04-delivery", start: 13, end: 18, shot: "counter-close",   note: "Atendente serve e entrega; Ana agradece" },
    { id: "S05-lost",     start: 18, end: 23, shot: "close-ana",       note: "Ana bebe, abre o mapa, confusa" },
    { id: "S06-help",     start: 23, end: 31, shot: "two-shot→door",   note: "Ana mostra o mapa; atendente aponta a estação pela porta" },
    { id: "S07-farewell", start: 31, end: 39, shot: "two-shot→wide",   note: "Agradece, acena, sai rumo à estação" },
    { id: "S08-final",    start: 39, end: 42, shot: "window-push",     note: "Ana a caminho da estação; fecho" }
  ],
  speakers: {
    ana:     { name: { en: "Ana", es: "Ana", "pt-BR": "Ana" }, color: "#F28C6B", cast: { role: "woman-1", pitch: 0 } },
    barista: { name: { en: "Barista", es: "Camarero", "pt-BR": "Atendente" }, color: "#5FA88A", cast: { role: "man-1", pitch: 0 } }
  },
  voiceLocales: ["en-GB", "en-US", "es-ES", "es-MX"],
  videos: { en: "en-US", es: "es-MX" },   // áudio por idioma (Opus) -> locale das vozes usadas; visual desenhado ao vivo
  status: "Vozes Fish (elenco fixo). Assistir não conta como domínio.",
  // Cada fala: texto literal por idioma-alvo + tradução de apoio PT-BR.
  lines: [
    { id: "L01", speaker: "barista", start: 4.40,  end: 5.12,  en: "Good morning!",          es: "¡Buenos días!",              pt: "Bom dia!",               intent: "Caloroso, sorriso aberto, recebendo cliente cedo." },
    { id: "L02", speaker: "ana",     start: 6.20,  end: 7.12,  en: "Good morning!",          es: "¡Buenos días!",              pt: "Bom dia!",               intent: "Cansada mas simpática, sorriso pequeno." },
    { id: "L03", speaker: "ana",     start: 8.70,  end: 10.09, en: "I'd like water, please.", es: "Quisiera agua, por favor.",  pt: "Eu queria água, por favor.", intent: "Educada, um pouco ofegante, apontando a jarra." },
    { id: "L04", speaker: "barista", start: 14.70, end: 15.30, en: "Here you are.",          es: "Aquí tiene.",                pt: "Aqui está.",             intent: "Gentil, entregando o copo; ritmo calmo.", novelty: true },
    { id: "L05", speaker: "ana",     start: 16.40, end: 17.18, en: "Thank you!",             es: "¡Gracias!",                  pt: "Obrigada!",              intent: "Aliviada, agradecida." },
    { id: "L06", speaker: "ana",     start: 21.20, end: 22.55, en: "I'm lost.",              es: "Estoy perdida.",             pt: "Estou perdida.",         intent: "Confusa, falando mais para si, voz baixa." },
    { id: "L07", speaker: "ana",     start: 23.60, end: 24.51, en: "Can you help me?",       es: "¿Puede ayudarme?",           pt: "Pode me ajudar?",        intent: "Pedido educado, esperançoso." },
    { id: "L08", speaker: "ana",     start: 25.50, end: 26.78, en: "Where is the station?",  es: "¿Dónde está la estación?",   pt: "Onde fica a estação?",   intent: "Mostrando o mapa, pergunta clara e devagar." },
    { id: "L09", speaker: "barista", start: 28.10, end: 28.63, en: "There!",                 es: "¡Allí!",                     pt: "Ali!",                   intent: "Animado, apontando para fora pela porta." },
    { id: "L10", speaker: "ana",     start: 31.70, end: 32.89, en: "Thank you very much!",   es: "¡Muchas gracias!",           pt: "Muito obrigada!",        intent: "Feliz, aliviada, energia renovada." },
    { id: "L11", speaker: "barista", start: 34.00, end: 34.64, en: "Goodbye!",               es: "¡Adiós!",                    pt: "Tchau!",                 intent: "Simpático, acenando." }
  ],
  glossary: [
    { en: "Here you are.", es: "Aquí tiene.", pt: "Aqui está (entregando algo).", en_gloss: "Said when handing something over.", novelty: true },
    { en: "glass", es: "vaso", pt: "copo", en_gloss: "A cup made of glass, for water.", novelty: true },
    { en: "water", es: "agua", pt: "água" },
    { en: "station", es: "estación", pt: "estação" },
    { en: "lost", es: "perdida", pt: "perdida" },
    { en: "There!", es: "¡Allí!", pt: "Ali!" }
  ],
  interactive: {
    // Pausas opcionais: só no modo interativo; "Continuar" segue sem resposta.
    pauses: [
      { id: "Q1", at: 13.0, question: { en: "What did Ana ask for?", es: "¿Qué pidió Ana?", "pt-BR": "O que a Ana pediu?" },
        options: [ { id: "water", icon: "glass", correct: true, label: { en: "Water", es: "Agua", "pt-BR": "Água" } },
                   { id: "coffee", icon: "cup", label: { en: "Coffee", es: "Café", "pt-BR": "Café" } } ] }
    ],
    end: [
      { id: "E1", question: { en: "What did Ana ask for?", es: "¿Qué pidió Ana?", "pt-BR": "O que a Ana pediu?" },
        options: [ { id: "water", icon: "glass", correct: true, label: { en: "Water", es: "Agua", "pt-BR": "Água" } },
                   { id: "coffee", icon: "cup", label: { en: "Coffee", es: "Café", "pt-BR": "Café" } } ] },
      { id: "E2", question: { en: "Where is Ana going?", es: "¿Adónde va Ana?", "pt-BR": "Para onde a Ana vai?" },
        options: [ { id: "station", icon: "station", correct: true, label: { en: "The station", es: "La estación", "pt-BR": "Estação" } },
                   { id: "beach", icon: "wave", label: { en: "The beach", es: "La playa", "pt-BR": "Praia" } } ] }
    ]
  },
  sfx: [
    { id: "door-bell",  file: "../_shared/audio/sfx/cafe-door-bell.webm",  at: 0.45,  gain: 0.55 },
    { id: "steps-in",   file: "../_shared/audio/sfx/cafe-steps.webm",      at: 0.90,  gain: 0.35 },
    { id: "pour",       file: "../_shared/audio/sfx/cafe-pour.webm",       at: 13.55, gain: 0.45 },
    { id: "glass-set",  file: "../_shared/audio/sfx/cafe-glass-set.webm",  at: 14.55, gain: 0.5 },
    { id: "glass-set2", file: "../_shared/audio/sfx/cafe-glass-set.webm",  at: 20.15, gain: 0.4 },
    { id: "map-open",   file: "../_shared/audio/sfx/cafe-paper.webm",      at: 20.35, gain: 0.5 },
    { id: "map-fold",   file: "../_shared/audio/sfx/cafe-paper.webm",      at: 30.70, gain: 0.4 },
    { id: "steps-out",  file: "../_shared/audio/sfx/cafe-steps.webm",      at: 35.60, gain: 0.35 },
    { id: "door-bell2", file: "../_shared/audio/sfx/cafe-door-bell.webm",  at: 37.55, gain: 0.5 }
  ],
  ambience: { file: "../_shared/audio/ambience/cafe-room.webm", gain: 0.22, duckTo: 0.12 },
  credits: {
    "pt-BR": "Um copo de água — curta original Lexoland. Animação, cenário, personagens e efeitos sonoros originais criados para o Lexorune. Vozes: a gravar (Fish Audio, escolha do criador).",
    en: "A Glass of Water — an original Lexoland short. Original animation, set, characters and sound effects made for Lexorune. Voices: pending (Fish Audio, creator's choice)."
  }
};
