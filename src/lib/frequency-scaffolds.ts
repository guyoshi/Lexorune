import {target} from "./early-island.ts";import type {CoreChunk,TargetLocale,SupportLocale} from "./early-island";
type Note=readonly [string,string,string];
const notes:Record<string,Record<string,readonly Note[]>>={
  "en": {
    "morning": [
      [
        "good",
        "bom/boa no cumprimento",
        "positive adjective in the greeting"
      ]
    ],
    "thanks": [
      [
        "you",
        "quem recebe o agradecimento",
        "the person being thanked"
      ]
    ],
    "sorry": [
      [
        "i",
        "eu, quem fala (I'm = I am)",
        "the speaker (I'm = I am)"
      ]
    ],
    "my-name": [
      [
        "my",
        "meu/minha",
        "belonging to the speaker"
      ],
      [
        "is",
        "é, neste bloco de apresentação",
        "a form of be for identification"
      ]
    ],
    "your-name": [
      [
        "what",
        "qual, nesta pergunta",
        "asks for information"
      ],
      [
        "your",
        "seu/sua, da pessoa com quem falamos",
        "belonging to the listener"
      ]
    ],
    "meet": [
      [
        "to",
        "marca o infinitivo de meet neste bloco",
        "marks the infinitive of meet"
      ]
    ],
    "and-you": [
      [
        "and",
        "e, liga ou devolve a pergunta",
        "joins or returns a question"
      ]
    ],
    "repeat": [
      [
        "can",
        "permite formular o pedido",
        "forms a request"
      ],
      [
        "that",
        "aquilo que foi dito",
        "the thing just said"
      ]
    ],
    "how": [
      [
        "how",
        "como, pergunta pelo estado",
        "asks about someone's state"
      ],
      [
        "are",
        "forma de be com you",
        "a form of be with you"
      ]
    ],
    "not-well": [
      [
        "not",
        "marca a negação",
        "makes the expression negative"
      ],
      [
        "well",
        "bem, neste contexto de saúde",
        "in good health here"
      ]
    ],
    "what-this": [
      [
        "this",
        "isto, perto de quem fala",
        "something near the speaker"
      ]
    ],
    "water": [
      [
        "it",
        "retoma o objeto (it's = it is)",
        "refers to the thing (it's = it is)"
      ]
    ],
    "map": [
      [
        "a",
        "um/uma, objeto não específico",
        "an unspecified singular thing"
      ]
    ],
    "have-map": [
      [
        "have",
        "ter, posse",
        "expresses possession"
      ]
    ],
    "have-water": [
      [
        "do",
        "auxiliar para perguntar, não significa fazer aqui",
        "question auxiliary, not the action of doing"
      ],
      [
        "got",
        "em have got: ter, posse",
        "in have got: possession"
      ]
    ],
    "yes-have": [
      [
        "yes",
        "sim, resposta afirmativa",
        "positive answer"
      ]
    ],
    "no-have": [
      [
        "no",
        "não, resposta negativa",
        "negative answer"
      ]
    ],
    "need-water": [
      [
        "need",
        "precisar, necessidade",
        "expresses necessity"
      ]
    ],
    "like-water": [
      [
        "like",
        "em I'd like: gostaria de",
        "in I'd like: a polite request"
      ]
    ],
    "want-map": [
      [
        "want",
        "querer, vontade",
        "expresses desire"
      ]
    ],
    "where-station": [
      [
        "where",
        "onde, pergunta pela localização",
        "asks about location"
      ],
      [
        "the",
        "o/a, lugar identificado",
        "identifies a specific place"
      ]
    ],
    "here": [
      [
        "here",
        "aqui, perto de quem fala",
        "near the speaker"
      ]
    ],
    "there": [
      [
        "there",
        "ali, em outro lugar",
        "in another place"
      ]
    ],
    "can-help": [
      [
        "me",
        "me/mim, quem recebe ajuda",
        "the person receiving help"
      ]
    ]
  },
  "es": {
    "hello": [
      [
        "hola",
        "olá, cumprimento",
        "a greeting"
      ]
    ],
    "thanks": [
      [
        "gracias",
        "obrigado/a",
        "expresses thanks"
      ]
    ],
    "please": [
      [
        "por",
        "em por favor: fórmula de cortesia",
        "part of the polite formula por favor"
      ]
    ],
    "sorry": [
      [
        "lo",
        "em lo siento: retoma o ocorrido",
        "in lo siento: refers to what happened"
      ]
    ],
    "my-name": [
      [
        "me",
        "em me llamo: referência a quem fala",
        "in me llamo: refers to the speaker"
      ]
    ],
    "your-name": [
      [
        "cómo",
        "como, pergunta pelo nome",
        "asks how someone is called"
      ],
      [
        "te",
        "em te llamas: referência ao interlocutor",
        "in te llamas: refers to the listener"
      ]
    ],
    "and-you": [
      [
        "y",
        "e, devolve a pergunta",
        "returns the question"
      ],
      [
        "tú",
        "você, tratamento informal",
        "informal you"
      ]
    ],
    "understand": [
      [
        "no",
        "não, nega o verbo",
        "negates the verb"
      ]
    ],
    "slowly": [
      [
        "más",
        "mais, neste caso intensidade",
        "more, in this comparison"
      ]
    ],
    "meaning": [
      [
        "qué",
        "o que, interrogativo",
        "asks what"
      ],
      [
        "eso",
        "isso, expressão mencionada",
        "the expression mentioned"
      ]
    ],
    "how": [
      [
        "estás",
        "forma de estar com tú",
        "form of estar with tú"
      ]
    ],
    "fine": [
      [
        "estoy",
        "estou, estado de quem fala",
        "speaker's state"
      ],
      [
        "bien",
        "bem",
        "well"
      ]
    ],
    "what-this": [
      [
        "es",
        "é, identificação",
        "identifies a thing"
      ],
      [
        "esto",
        "isto, objeto próximo",
        "a nearby thing"
      ]
    ],
    "map": [
      [
        "un",
        "um, artigo masculino",
        "masculine indefinite article"
      ]
    ],
    "have-map": [
      [
        "tengo",
        "tenho, quem fala",
        "speaker has"
      ]
    ],
    "have-water": [
      [
        "tienes",
        "tem, interlocutor informal",
        "informal listener has"
      ]
    ],
    "yes-have": [
      [
        "sí",
        "sim, afirmação; não confundir com si = se",
        "affirmative yes, distinct from si = if"
      ]
    ],
    "want-map": [
      [
        "quiero",
        "quero, vontade de quem fala",
        "speaker wants"
      ]
    ],
    "where-station": [
      [
        "dónde",
        "onde, pergunta",
        "asks where"
      ],
      [
        "está",
        "está/fica, localização",
        "location"
      ],
      [
        "la",
        "a, artigo feminino",
        "feminine definite article"
      ]
    ],
    "where-water": [
      [
        "el",
        "o/a; el agua usa el por tonicidade inicial",
        "definite article; el agua uses el before stressed initial a"
      ]
    ],
    "here": [
      [
        "aquí",
        "aqui, perto",
        "near the speaker"
      ]
    ]
  }
};
export function frequencyScaffold(chunk:CoreChunk,variant:TargetLocale,ui:SupportLocale){const words=new Set(target(chunk,variant).normalize("NFC").toLowerCase().match(/[\p{L}\p{M}]+/gu)??[]);return (notes[variant.slice(0,2)]?.[chunk.id]??[]).filter(([form])=>words.has(form)).map(([form,pt,en])=>({form,gloss:ui==="en-GB"?en:pt}));}
