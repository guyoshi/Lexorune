// Studio navigation is organised by creator goals, independent of server permissions.
export const studioGroups=[
 {id:"home",icon:"home",pt:"Início",en:"Home",landing:"overview"},
 {id:"learning",icon:"book",pt:"Aprendizagem",en:"Learning",landing:"learning-home"},
 {id:"worlds",icon:"map",pt:"Mundos",en:"Worlds",landing:"worlds-home"},
 {id:"system",icon:"settings",pt:"Sistema",en:"System",landing:"system-home"}
] as const;
export type StudioGroup=typeof studioGroups[number]["id"];
export const studioTools=[
 {id:"oral",group:"learning",icon:"mic",pt:"Voz e avaliação",en:"Voice and assessment",hintPt:"Reconhecimento, pronúncia e calibração",hintEn:"Recognition, pronunciation and calibration"},
 {id:"greetings",group:"learning",icon:"play",pt:"Aulas",en:"Lessons",hintPt:"Prévia moderna por mundo e aula",hintEn:"Modern preview by world and lesson"},
 {id:"exercises",group:"learning",icon:"list",pt:"Biblioteca de exercícios",en:"Exercise library",hintPt:"Experimentar e revisar modelos",hintEn:"Try and review templates"},
 {id:"lessons",group:"learning",icon:"book",pt:"Laboratório legado",en:"Legacy lab",hintPt:"Testes específicos do motor anterior",hintEn:"Specific tests of the previous engine"},
 {id:"voice",group:"learning",icon:"wave",pt:"Pronúncia",en:"Pronunciation",hintPt:"Calibrar o motor de voz",hintEn:"Calibrate the speech engine"},
 {id:"guardian",group:"learning",icon:"shield",pt:"Guardião",en:"Guardian",hintPt:"Prévia de interação e leitura",hintEn:"Interaction and reading preview"},
 {id:"review",group:"learning",icon:"repeat",pt:"Revisão",en:"Review",hintPt:"Simular retenção e FSRS",hintEn:"Simulate retention and FSRS"},
 {id:"quality",group:"learning",icon:"check",pt:"Qualidade das aulas",en:"Lesson quality",hintPt:"Verificar conteúdo e lacunas",hintEn:"Check content and gaps"},
 {id:"curriculum",group:"learning",icon:"list",pt:"Currículo",en:"Curriculum",hintPt:"Cobertura por idioma",hintEn:"Coverage by language"},
 {id:"world-two",group:"worlds",icon:"map",pt:"Catálogo de mundos",en:"World catalogue",hintPt:"Mapas, fases e descobertas",hintEn:"Maps, stages and discoveries"},
 {id:"world-previews",group:"worlds",icon:"globe",pt:"Mundos 3 a 5",en:"Worlds 3 to 5",hintPt:"Explorar mapas e rotas",hintEn:"Explore maps and routes"},
 {id:"sanctuary",group:"worlds",icon:"town",pt:"Lexovila",en:"Lexoville",hintPt:"Configurar e abrir a prévia",hintEn:"Configure and open preview"},
 {id:"npc",group:"worlds",icon:"user",pt:"Personagens",en:"Characters",hintPt:"Testar NPCs e diálogos",hintEn:"Test NPCs and dialogue"},
 {id:"lexo",group:"worlds",icon:"chat",pt:"Falas do Lexo",en:"Lexo dialogue",hintPt:"Pesquisar o catálogo editorial",hintEn:"Search the editorial catalogue"},
 {id:"spaces",group:"worlds",icon:"bag",pt:"Biblioteca, cinema e jogos",en:"Library, cinema and games",hintPt:"Entrar nos espaços opcionais",hintEn:"Enter optional spaces"},
 {id:"examples",group:"worlds",icon:"cinema",pt:"Vídeos e exemplos",en:"Videos and examples",hintPt:"Material de falantes nativos",hintEn:"Native speaker material"},
 {id:"voice-cast",group:"worlds",icon:"wave",pt:"Elenco de vozes",en:"Voice cast",hintPt:"Ouvir, comparar e escolher",hintEn:"Listen, compare and choose"},
 {id:"media-images",group:"worlds",icon:"check",pt:"Imagens externas",en:"External images",hintPt:"Verificar imagens",hintEn:"Check images"},
 {id:"fixed-lexo",group:"worlds",icon:"chat",pt:"Gravações do Lexo",en:"Lexo recordings",hintPt:"Produção futura · 0.8–0.9",hintEn:"Future production · 0.8–0.9"},
 {id:"media",group:"worlds",icon:"sound",pt:"Áudios do curso e jogos",en:"Course and game audio",hintPt:"Gerar e ouvir gravações",hintEn:"Generate and listen"},
 {id:"quotas",group:"system",icon:"bolt",pt:"IA: cotas e custos",en:"AI: quotas and costs",hintPt:"Consumo, limites e histórico",hintEn:"Usage, limits and history"},
 {id:"ai",group:"system",icon:"plug",pt:"Laboratório de IA",en:"AI lab",hintPt:"Conversa, dúvidas, voz e validadores",hintEn:"Chat, questions, voice and validators"},
 {id:"ai-lab",group:"system",icon:"brain",pt:"Validadores de packs",en:"Pack validators",hintPt:"Validar respostas e packs JSON",hintEn:"Validate JSON replies and packs"},
 {id:"personalisation",group:"system",icon:"heart",pt:"Personalização",en:"Personalisation",hintPt:"Catálogo e perguntas",hintEn:"Catalogue and questions"},
 {id:"authoring",group:"system",icon:"check",pt:"Contrato de autoria",en:"Authoring contract",hintPt:"Manifesto e checklist das aulas",hintEn:"Lesson manifest and checklist"},
 {id:"validation",group:"system",icon:"check",pt:"Validação",en:"Validation",hintPt:"Checklist e abertura do jogo",hintEn:"Checklist and game opening"},
 {id:"feedback",group:"system",icon:"chat",pt:"Feedback dos alunos",en:"Learner feedback",hintPt:"Revisar relatos do produto",hintEn:"Review product reports"},
 {id:"releases",group:"system",icon:"list",pt:"Novidades",en:"Announcements",hintPt:"Prévia de anúncios de versão",hintEn:"Preview release announcements"},
 {id:"diagnostics",group:"system",icon:"settings",pt:"Diagnóstico",en:"Diagnostics",hintPt:"Aparelho, rede e desempenho",hintEn:"Device, network and performance"}
] as const satisfies readonly {id:string;group:Exclude<StudioGroup,"home">;icon:string;pt:string;en:string;hintPt:string;hintEn:string}[];
export type StudioTool=typeof studioTools[number]["id"];
export type StudioPage=StudioTool|typeof studioGroups[number]["landing"];
export const studioShortcuts=["greetings","voice-cast","media","oral","sanctuary","quotas"] as const satisfies readonly StudioTool[];
export function studioGroupFor(page:StudioPage):StudioGroup{return studioGroups.find(g=>g.landing===page)?.id??studioTools.find(t=>t.id===page)?.group??"home";}

// Existing page IDs remain addressable. Consolidate discovery, not permissions or data.
export const studioModuleChildren={
 greetings:["greetings","lessons"],
 oral:["oral","voice"],
 "world-two":["world-two","world-previews"],
 ai:["ai","ai-lab"]
} as const satisfies Partial<Record<StudioTool,readonly StudioTool[]>>;
export function studioModuleFor(id:StudioPage):StudioPage{
 for(const [parent,children] of Object.entries(studioModuleChildren))if((children as readonly string[]).includes(id))return parent as StudioTool;
 return id;
}
export function studioPrimaryTools(group:StudioGroup){return studioTools.filter(t=>t.group===group&&studioModuleFor(t.id)===t.id);}
export function studioModuleTabs(id:StudioPage):readonly StudioTool[]{
 const parent=studioModuleFor(id);return studioModuleChildren[parent as keyof typeof studioModuleChildren]??[];
}
export function studioTabLabel(id:StudioTool){
 switch(id){case "greetings":return {pt:"Prévia moderna",en:"Modern preview"};case "oral":return {pt:"Reconhecimento oral",en:"Speech recognition"};case "world-two":return {pt:"Mundo 2",en:"World 2"};case "examples":return {pt:"Vídeos e exemplos",en:"Videos and examples"};case "ai":return {pt:"IA nativa",en:"Native AI"};default:{const t=studioTools.find(t=>t.id===id)!;return {pt:t.pt,en:t.en};}}
}
