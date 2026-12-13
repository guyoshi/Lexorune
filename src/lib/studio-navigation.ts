// Studio navigation is organised by creator goals, independent of server permissions.
export const studioGroups=[
 {id:"home",icon:"home",pt:"Início",en:"Home",landing:"overview"},
 {id:"learning",icon:"book",pt:"Aprendizagem",en:"Learning",landing:"learning-home"},
 {id:"worlds",icon:"map",pt:"Mundos",en:"Worlds",landing:"worlds-home"},
 {id:"system",icon:"settings",pt:"Sistema",en:"System",landing:"system-home"}
] as const;
export type StudioGroup=typeof studioGroups[number]["id"];
export const studioTools=[
 {id:"oral",group:"learning",icon:"mic",pt:"Avaliação oral",en:"Oral assessment",hintPt:"Testar reconhecimento e compreensão",hintEn:"Test speech and understanding"},
 {id:"greetings",group:"learning",icon:"play",pt:"Cumprimentos",en:"Greetings",hintPt:"Experimentar a nova aula",hintEn:"Try the new lesson"},
 {id:"exercises",group:"learning",icon:"list",pt:"Biblioteca de exercícios",en:"Exercise library",hintPt:"Experimentar e revisar modelos",hintEn:"Try and review templates"},
 {id:"lessons",group:"learning",icon:"book",pt:"Aulas",en:"Lessons",hintPt:"Testar atividades e desafios",hintEn:"Test activities and challenges"},
 {id:"voice",group:"learning",icon:"wave",pt:"Pronúncia",en:"Pronunciation",hintPt:"Calibrar o motor de voz",hintEn:"Calibrate the speech engine"},
 {id:"guardian",group:"learning",icon:"shield",pt:"Guardião",en:"Guardian",hintPt:"Testar a avaliação escrita",hintEn:"Test written assessment"},
 {id:"review",group:"learning",icon:"repeat",pt:"Revisão",en:"Review",hintPt:"Simular retenção e FSRS",hintEn:"Simulate retention and FSRS"},
 {id:"quality",group:"learning",icon:"check",pt:"Qualidade das aulas",en:"Lesson quality",hintPt:"Verificar conteúdo e lacunas",hintEn:"Check content and gaps"},
 {id:"curriculum",group:"learning",icon:"list",pt:"Currículo",en:"Curriculum",hintPt:"Cobertura por idioma",hintEn:"Coverage by language"},
 {id:"world-two",group:"worlds",icon:"map",pt:"Mundo 2",en:"World 2",hintPt:"Mapa, fases e descobertas",hintEn:"Map, stages and discoveries"},
 {id:"world-previews",group:"worlds",icon:"globe",pt:"Mundos 3 a 5",en:"Worlds 3 to 5",hintPt:"Explorar mapas e rotas",hintEn:"Explore maps and routes"},
 {id:"sanctuary",group:"worlds",icon:"town",pt:"Lexovila",en:"Lexoville",hintPt:"Configurar e abrir a prévia",hintEn:"Configure and open preview"},
 {id:"npc",group:"worlds",icon:"user",pt:"Personagens",en:"Characters",hintPt:"Testar NPCs e diálogos",hintEn:"Test NPCs and dialogue"},
 {id:"lexo",group:"worlds",icon:"chat",pt:"Falas do Lexo",en:"Lexo dialogue",hintPt:"Pesquisar o catálogo editorial",hintEn:"Search the editorial catalogue"},
 {id:"spaces",group:"worlds",icon:"bag",pt:"Biblioteca, cinema e jogos",en:"Library, cinema and games",hintPt:"Entrar nos espaços opcionais",hintEn:"Enter optional spaces"},
 {id:"examples",group:"worlds",icon:"cinema",pt:"Exemplos e vídeos",en:"Examples and videos",hintPt:"Gerenciar mídia de aprendizagem",hintEn:"Manage learning media"},
 {id:"media",group:"worlds",icon:"sound",pt:"Áudio e mídia",en:"Audio and media",hintPt:"Acervo e administração de áudio",hintEn:"Audio library and administration"},
 {id:"quotas",group:"system",icon:"bolt",pt:"IA: cotas e custos",en:"AI: quotas and costs",hintPt:"Consumo, limites e histórico",hintEn:"Usage, limits and history"},
 {id:"ai",group:"system",icon:"plug",pt:"Testar IA",en:"Test AI",hintPt:"Conversa, dúvidas e voz",hintEn:"Chat, questions and voice"},
 {id:"ai-lab",group:"system",icon:"brain",pt:"Laboratório de IA",en:"AI lab",hintPt:"Validar respostas e packs",hintEn:"Validate replies and packs"},
 {id:"personalisation",group:"system",icon:"heart",pt:"Personalização",en:"Personalisation",hintPt:"Catálogo e perguntas",hintEn:"Catalogue and questions"},
 {id:"authoring",group:"system",icon:"check",pt:"Contrato de autoria",en:"Authoring contract",hintPt:"Manifesto e checklist das aulas",hintEn:"Lesson manifest and checklist"},
 {id:"validation",group:"system",icon:"check",pt:"Validação",en:"Validation",hintPt:"Checklist e abertura do jogo",hintEn:"Checklist and game opening"},
 {id:"feedback",group:"system",icon:"chat",pt:"Feedback dos alunos",en:"Learner feedback",hintPt:"Revisar relatos do produto",hintEn:"Review product reports"},
 {id:"releases",group:"system",icon:"list",pt:"Novidades",en:"Announcements",hintPt:"Prévia de anúncios de versão",hintEn:"Preview release announcements"},
 {id:"diagnostics",group:"system",icon:"settings",pt:"Diagnóstico",en:"Diagnostics",hintPt:"Aparelho, rede e desempenho",hintEn:"Device, network and performance"}
] as const satisfies readonly {id:string;group:Exclude<StudioGroup,"home">;icon:string;pt:string;en:string;hintPt:string;hintEn:string}[];
export type StudioTool=typeof studioTools[number]["id"];
export type StudioPage=StudioTool|typeof studioGroups[number]["landing"];
export const studioShortcuts=["oral","greetings","sanctuary","quotas","quality","validation"] as const satisfies readonly StudioTool[];
export function studioGroupFor(page:StudioPage):StudioGroup{return studioGroups.find(g=>g.landing===page)?.id??studioTools.find(t=>t.id===page)?.group??"home";}
