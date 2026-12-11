// Third-party videos played inside the app (official YouTube embeds or public MP4 files); never an outbound link.
// A phase marks thematic readiness, NOT mastery of the complete external video.
import type {CollectionLocale,Pair} from "./model.ts";
import type {CinemaCategory} from "./cinema-categories.ts";
export type ExternalSource={thumbnail?:string;category:CinemaCategory;id:string;title:string;locale:CollectionLocale;source:string;credit:string;phase:string;phaseNumber:number;requiredPhases:readonly string[];label:Pair;selection:Pair;newLanguage:readonly string[];provider:"voa"|"bc"|"videoele"|"youtube";embed?:{kind:"youtube";id:string}|{kind:"mp4";url:string};status:"in-app"|"no-embed";reviewedOn:string};
export const cinemaSources:readonly ExternalSource[]=[
  {
    "id": "voa-welcome",
    "thumbnail": "https://gdb.voanews.com/5f00c78a-0f84-41e6-949d-bd808bcadf50_tv_w250_r1.jpg",
    "category": "introductions",
    "title": "Welcome!",
    "locale": "en-US",
    "source": "https://learningenglish.voanews.com/a/lets-learn-english-lesson-one/3111026.html",
    "credit": "VOA Learning English",
    "phase": "island.name",
    "phaseNumber": 3,
    "requiredPhases": [
      "island.greet",
      "island.courtesy",
      "island.name",
      "island.boss",
      "village.objects"
    ],
    "label": [
      "Apresentações e cumprimentos",
      "Introductions and greetings"
    ],
    "selection": [
      "Encontro de Anna e Pete; concentre-se nos cumprimentos e nomes.",
      "Anna and Pete meet; focus on greetings and names."
    ],
    "newLanguage": [
      "Are you [name]?"
    ],
    "provider": "voa",
    "embed": {"kind":"mp4","url":"https://voa-video-ns.akamaized.net/pangeavideo/2021/02/5/5f/5f00c78a-0f84-41e6-949d-bd808bcadf50_720p.mp4?cb=edc3e5eec"},
    "status": "in-app",
    "reviewedOn": "2026-12-10"
  },
  {
    "id": "voa-what-is-it",
    "thumbnail": "https://gdb.voanews.com/c829a13b-9764-4b89-ad70-1edbdc3d8013_tv_w250_r1.jpg",
    "category": "objects",
    "title": "What Is It?",
    "locale": "en-US",
    "source": "https://learningenglish.voanews.com/a/lets-learn-english-lesson-4/3168920.html",
    "credit": "VOA Learning English",
    "phase": "island.have",
    "phaseNumber": 7,
    "requiredPhases": [
      "island.greet",
      "island.state",
      "island.identify",
      "island.have",
      "island.boss",
      "village.objects"
    ],
    "label": [
      "Objetos e posse",
      "Objects and possession"
    ],
    "selection": [
      "Observe a identificação de objetos e as perguntas sobre posse.",
      "Look for identifying objects and asking about possession."
    ],
    "newLanguage": [
      "pen",
      "bag",
      "pillow",
      "lamp",
      "why"
    ],
    "provider": "voa",
    "embed": {"kind":"mp4","url":"https://voa-video-ns.akamaized.net/pangeavideo/2016/05/c/c8/c829a13b-9764-4b89-ad70-1edbdc3d8013_hq.mp4?cb=ecfb9e17b"},
    "status": "in-app",
    "reviewedOn": "2026-12-10"
  },
  {
    "id": "bc-meeting",
    "thumbnail": "https://i.ytimg.com/vi/HooNbcbgi9U/mqdefault.jpg",
    "category": "introductions",
    "title": "Meeting new people",
    "locale": "en-GB",
    "source": "https://learnenglish.britishcouncil.org/free-resources/speaking/a1/meeting-new-people",
    "credit": "British Council LearnEnglish",
    "phase": "island.name",
    "phaseNumber": 3,
    "requiredPhases": [
      "island.greet",
      "island.courtesy",
      "island.name",
      "island.boss",
      "village.objects"
    ],
    "label": [
      "Apresentações",
      "Introductions"
    ],
    "selection": [
      "Cena de chegada ao escritório; reconheça cumprimentos e apresentações. Curso britânico, com sotaques variados.",
      "An office arrival: recognise greetings and introductions. UK course with varied accents."
    ],
    "newLanguage": [
      "journey",
      "coffee",
      "past tense"
    ],
    "provider": "bc",
    "status": "no-embed",
    "reviewedOn": "2026-12-10"
  },
  {
    "id": "bc-understanding",
    "thumbnail": "https://i.ytimg.com/vi/K5GJt-CRiFk/mqdefault.jpg",
    "category": "communication",
    "title": "Checking understanding",
    "locale": "en-GB",
    "source": "https://learnenglish.britishcouncil.org/free-resources/speaking/a1/checking-understanding",
    "credit": "British Council LearnEnglish",
    "phase": "island.repair",
    "phaseNumber": 4,
    "requiredPhases": [
      "island.courtesy",
      "island.repair",
      "island.boss",
      "village.objects"
    ],
    "label": [
      "Pedir esclarecimento",
      "Checking understanding"
    ],
    "selection": [
      "Diálogo divertido sobre não entender um pedido. Observe como pedir repetição.",
      "A humorous misunderstanding: listen for requests to repeat."
    ],
    "newLanguage": [
      "hammer",
      "spanner",
      "toolbox",
      "under"
    ],
    "provider": "bc",
    "status": "no-embed",
    "reviewedOn": "2026-12-10"
  },
  {
    "id": "videoele-nombre",
    "thumbnail": "https://i.ytimg.com/vi/weR8swjYNRs/mqdefault.jpg",
    "category": "introductions",
    "title": "¿Cómo se llama?",
    "locale": "es-ES",
    "source": "https://www.videoele.com/A1-Como-se-llama.html",
    "credit": "VideoEle · Agustín Iruela",
    "phase": "island.name",
    "phaseNumber": 3,
    "requiredPhases": [
      "island.greet",
      "island.name",
      "island.boss",
      "village.objects"
    ],
    "label": [
      "Cumprimentos e nomes",
      "Greetings and names"
    ],
    "selection": [
      "Reconheça as apresentações e perguntas de nome em situações espanholas.",
      "Recognise introductions and questions about names in Spanish settings."
    ],
    "newLanguage": [
      "apellidos"
    ],
    "provider": "videoele",
    "embed": {"kind":"youtube","id":"weR8swjYNRs"},
    "status": "in-app",
    "reviewedOn": "2026-12-10"
  },
  {
    "id": "videoele-preguntas",
    "thumbnail": "https://i.ytimg.com/vi/a676ebBvtCs/mqdefault.jpg",
    "category": "objects",
    "title": "¿Qué, dónde, cómo?",
    "locale": "es-ES",
    "source": "https://www.videoele.com/A1-que-donde-como.html",
    "credit": "VideoEle · Agustín Iruela",
    "phase": "island.location",
    "phaseNumber": 9,
    "requiredPhases": [
      "island.state",
      "island.identify",
      "island.location",
      "island.boss",
      "village.objects"
    ],
    "label": [
      "Identificação e localização",
      "Identification and location"
    ],
    "selection": [
      "Versão espanhola; observe as perguntas sobre objetos e lugares. Há palavras novas.",
      "Spain version: notice questions about objects and places. Some vocabulary is new."
    ],
    "newLanguage": [
      "llave",
      "balcón",
      "hay",
      "plural"
    ],
    "provider": "videoele",
    "embed": {"kind":"youtube","id":"a676ebBvtCs"},
    "status": "in-app",
    "reviewedOn": "2026-12-10"
  },
  {
    "id": "sp-introductions",
    "thumbnail": "https://i.ytimg.com/vi/Dji9oiC8c3k/mqdefault.jpg",
    "category": "introductions",
    "title": "Spanish Introductions and Greetings",
    "locale": "es-MX",
    "source": "https://www.youtube.com/watch?v=Dji9oiC8c3k",
    "credit": "Spanish Playground",
    "phase": "island.name",
    "phaseNumber": 3,
    "requiredPhases": [
      "island.greet",
      "island.name",
      "island.boss",
      "village.objects"
    ],
    "label": [
      "Apresentações",
      "Introductions"
    ],
    "selection": [
      "Pamela pratica como se apresentar a um colega. Há também origem e gostos.",
      "Pamela practises introducing herself to a classmate; origin and likes also appear."
    ],
    "newLanguage": [
      "soy de",
      "dibujar",
      "me gusta"
    ],
    "provider": "youtube",
    "embed": {"kind":"youtube","id":"Dji9oiC8c3k"},
    "status": "in-app",
    "reviewedOn": "2026-12-10"
  },
  {
    "id": "sp-buena-gente",
    "thumbnail": "https://i.ytimg.com/vi/LtCorVH5ukU/mqdefault.jpg",
    "category": "daily-life",
    "title": "Buena Gente · T1 E1",
    "locale": "es-MX",
    "source": "https://www.youtube.com/watch?v=LtCorVH5ukU",
    "credit": "Spanish Playground",
    "phase": "island.have",
    "phaseNumber": 7,
    "requiredPhases": [
      "island.greet",
      "island.name",
      "island.identify",
      "island.have",
      "island.boss",
      "village.objects"
    ],
    "label": [
      "Chegada a um apartamento",
      "Arriving at a flat"
    ],
    "selection": [
      "Série filmada em Guanajuato, México. Observe os objetos da mudança; o episódio completo é mais difícil.",
      "Series filmed in Guanajuato, Mexico. Notice objects during the move; the full episode is harder."
    ],
    "newLanguage": [
      "family",
      "home",
      "present-tense conversation"
    ],
    "provider": "youtube",
    "embed": {"kind":"youtube","id":"LtCorVH5ukU"},
    "status": "in-app",
    "reviewedOn": "2026-12-10"
  }
];
// Only sources that can be played inside the app are offered; learners never leave Lexorune.
export const cinemaSourcesFor=(locale:string)=>cinemaSources.filter(x=>x.locale===locale&&x.status==="in-app"&&!!x.embed);
export function eligibleCinemaSources(locale:string,approved:readonly string[],preview=false){const set=new Set(approved);return cinemaSourcesFor(locale).filter(x=>preview||x.requiredPhases.every(p=>set.has(p)));}
