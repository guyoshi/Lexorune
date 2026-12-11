/* Lexoland Film — Welcome to our village / Bienvenido a nuestro pueblo / Bem-vindo à nossa vila
 * Mundo 2 (Vila das Conexões, A1). Fonte única: cenas, falas, glossário. Tempos em segundos.
 * Todas as falas são modelos ensinados no Mundo 2 (village-study.ts / worlds/village/content.ts); nomes trocados só em v-profile-name.
 */
window.FILM = {
  id: "lexoland-film-002-welcome-to-our-village",
  version: 1,
  title: { en: "Welcome to our village", es: "Bienvenido a nuestro pueblo", "pt-BR": "Bem-vindo à nossa vila" },
  duration: 69,
  fps: 30,
  width: 1280,
  height: 720,
  audience: "A1, após o Mundo 2 (Vila das Conexões)",
  scenes: [
    { id: "S01-square",  start: 0,    end: 20.4, shot: "wide→two-shot", note: "Lexo e Oliver chegam à praça; Charlie vem de casa; apresentação e origem" },
    { id: "S02-street",  start: 20.4, end: 32,   shot: "travelling",    note: "Rua da vila: Oliver pergunta por lojas; Charlie não tem lojas aqui" },
    { id: "S03-room",    start: 32,   end: 51,   shot: "medium",        note: "Sala: mesa, livro, cadeira e mochila" },
    { id: "S04-kitchen", start: 51,   end: 62.5, shot: "medium",        note: "Cozinha: cozinhar, não dirigir, Charlie ajuda" },
    { id: "S05-final",   start: 62.5, end: 69,   shot: "wide-golden",   note: "Praça ao entardecer: amigos" }
  ],
  speakers: {
    lexo:    { name: { en: "Lexo", es: "Lexo", "pt-BR": "Lexo" }, color: "#F2A03D", cast: { role: "rune", pitch: 0 } },
    charlie: { name: { en: "Charlie", es: "Chispín", "pt-BR": "Charlie" }, color: "#C77E3B", cast: { role: "man-1", pitch: 0 } },
    oliver:  { name: { en: "Oliver", es: "Saltín", "pt-BR": "Oliver" }, color: "#7FA6E0", cast: { role: "boy-teen", pitch: 0 } }
  },
  voiceLocales: ["en-US", "es-MX"],
  videos: { en: "en-US", es: "es-MX" },
  status: "Vozes Fish (elenco fixo; Oliver/Saltín a validar). Assistir não conta como domínio.",
  lines: [
    { id: "L01", speaker: "lexo",    start: 3.9,  end: 5.48,  en: "Welcome to our village!",           es: "¡Bienvenido a nuestro pueblo!",       pt: "Bem-vindo à nossa vila!",            intent: "Caloroso, braços abertos para a vila." },
    { id: "L02", speaker: "charlie", start: 8.4,  end: 10.17, en: "My name is Charlie and I live here.", es: "Me llamo Chispín y vivo aquí.",       pt: "Meu nome é Charlie e eu moro aqui.", intent: "Simpático, mão no peito." },
    { id: "L03", speaker: "charlie", start: 11.4, end: 12.28, en: "Where are you from?",               es: "¿De dónde eres?",                     pt: "De onde você é?",                    intent: "Curioso, cabeça inclinada." },
    { id: "L04", speaker: "oliver",  start: 13.9, end: 14.93, en: "I'm from Brazil.",                  es: "Soy de Brasil.",                      pt: "Sou do Brasil.",                     intent: "Tímido, orgulhoso, mostra o mapa." },
    { id: "L05", speaker: "oliver",  start: 16.5, end: 17.68, en: "I speak English.",                  es: "Hablo inglés.",                       pt: "Falo inglês.",                       intent: "Tímido, sorriso pequeno." },
    { id: "L06", speaker: "oliver",  start: 23.8, end: 25.08, en: "Are there any shops near here?",    es: "¿Hay tiendas cerca de aquí?",         pt: "Há lojas perto daqui?",              intent: "Curioso, olha para os lados." },
    { id: "L07", speaker: "charlie", start: 26.6, end: 28.02, en: "There aren't any shops here.",      es: "No hay tiendas aquí.",                pt: "Não há lojas aqui.",                 intent: "Alegre, dá de ombros." },
    { id: "L08", speaker: "charlie", start: 34.0, end: 35.36, en: "There's a table in the room.",      es: "Hay una mesa en la habitación.",      pt: "Há uma mesa na sala.",               intent: "Aponta a mesa." },
    { id: "L09", speaker: "oliver",  start: 37.8, end: 39.04, en: "Whose book is this?",               es: "¿De quién es este libro?",            pt: "De quem é este livro?",              intent: "Curioso, com o livro nas mãos." },
    { id: "L10", speaker: "charlie", start: 40.8, end: 42.32, en: "It's yours.",                       es: "Es tuyo.",                            pt: "É seu.",                             intent: "Sorri, aponta para o Oliver." },
    { id: "L11", speaker: "charlie", start: 43.8, end: 45.24, en: "The bag is under the chair.",       es: "La mochila está debajo de la silla.", pt: "A mochila está debaixo da cadeira.", intent: "Aponta para baixo, para a cadeira." },
    { id: "L12", speaker: "charlie", start: 47.2, end: 48.45, en: "The book is on the table.",         es: "El libro está sobre la mesa.",        pt: "O livro está sobre a mesa.",         intent: "Aponta o livro na mesa." },
    { id: "L13", speaker: "charlie", start: 53.2, end: 54.01, en: "Can you cook?",                     es: "¿Sabes cocinar?",                     pt: "Você sabe cozinhar?",                intent: "Curioso, ao lado da panela." },
    { id: "L14", speaker: "oliver",  start: 55.8, end: 58.05, en: "I can cook but I can't drive.",     es: "Sé cocinar, pero no sé manejar.",     pt: "Sei cozinhar, mas não sei dirigir.", intent: "Honesto, mexe a colher e finge volante." },
    { id: "L15", speaker: "charlie", start: 59.6, end: 60.58, en: "I can help you.",                   es: "Puedo ayudarte.",                     pt: "Posso ajudar você.",                 intent: "Gentil, mão no ombro." },
    { id: "L16", speaker: "lexo",    start: 64.2, end: 65.54, en: "They're our friends.",              es: "Son nuestros amigos.",                pt: "São nossos amigos.",                 intent: "Feliz, aponta para os dois." }
  ],
  glossary: [
    { en: "Where are you from?", es: "¿De dónde eres?", pt: "De onde você é?", en_gloss: "Asks about someone's country or city." },
    { en: "There aren't any shops here.", es: "No hay tiendas aquí.", pt: "Não há lojas aqui." },
    { en: "under", es: "debajo de", pt: "debaixo de" },
    { en: "on", es: "sobre", pt: "sobre" },
    { en: "It's yours.", es: "Es tuyo.", pt: "É seu." }
  ],
  interactive: { pauses: [], end: [] },
  sfx: [
    { id: "steps-a",  file: "../_shared/audio/sfx/village-steps.webm",  at: 0.5,  gain: 0.30 },
    { id: "steps-b",  file: "../_shared/audio/sfx/village-steps.webm",  at: 5.6,  gain: 0.25 },
    { id: "steps-c",  file: "../_shared/audio/sfx/village-steps.webm",  at: 20.6, gain: 0.30 },
    { id: "steps-d",  file: "../_shared/audio/sfx/village-steps.webm",  at: 29.0, gain: 0.28 },
    { id: "paper-a",  file: "../_shared/audio/sfx/village-paper.webm",  at: 36.2, gain: 0.45 },
    { id: "chime",    file: "../_shared/audio/sfx/village-chime.webm",  at: 41.0, gain: 0.35 },
    { id: "paper-b",  file: "../_shared/audio/sfx/village-paper.webm",  at: 46.4, gain: 0.40 },
    { id: "simmer",   file: "../_shared/audio/sfx/village-simmer.webm", at: 52.0, gain: 0.30 },
    { id: "chime-b",  file: "../_shared/audio/sfx/village-chime.webm",  at: 66.0, gain: 0.30 }
  ],
  ambience: { file: "../_shared/audio/ambience/village-day.webm", gain: 0.22, duckTo: 0.12 }
};
