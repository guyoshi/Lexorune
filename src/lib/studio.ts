export const buildId=import.meta.env?.VITE_BUILD_ID||"dev";
export const devices=["desktop","android-browser","android-pwa","ios-browser","ios-pwa"] as const;
export const variants=["all","en-GB","en-US","es-ES","es-MX"] as const;
export const statuses=["pending","passed","failed","blocked"] as const;
export type Device=typeof devices[number];
export type Variant=typeof variants[number];
export type TestStatus=typeof statuses[number];
export type Validation={build_id:string;test_key:string;device:Device;variant:Variant;status:TestStatus;note:string;updated_at:string};
export type Metrics={profiles:number;onboarded:number;active7:number;started7:number;completed7:number;review7:number;daily:{day:string;active:number;reviews:number}[]};
export type Snapshot={admin:true;metrics:Metrics;validations:Validation[];asOf:string};
type Bilingual=readonly [string,string];
type Case={id:string;title:Bilingual;steps:Bilingual};
export const studioTests:readonly Case[]=[
 {id:"account",title:["Cadastro e primeira aventura","Registration and first adventure"],steps:["Use conta de teste nova: escolha variante e objetivo, conclua perfil e abra a Ilha sem erro.","Use a new test account: choose a variety and goal, complete the profile and open the Island."]},
 {id:"journey",title:["Jornada diária e 12 fases","Daily journey and 12 stages"],steps:["Jogue com conta de teste; revisão + aula, desafios, transferência e Guardião. Verifique que não há aprovação sem evidência.","Play with a test account; review + lesson, challenges, transfer and Guardian. Confirm no approval without evidence."]},
 {id:"audio",title:["Modelo de áudio, volume e reprodução","Audio model, volume and playback"],steps:["Ouça os modelos da variante, grave/reproduza sua voz, ajuste e restaure volume; confira o fallback.","Listen to regional models, record/play your voice, adjust and restore volume; check fallback."]},
 {id:"pronunciation",title:["Pronúncia e permissões","Pronunciation and permissions"],steps:["No laboratório, repita corretamente, omita uma palavra e teste silêncio/ruído. Negue o microfone; continue sem pontuação indevida.","In the lab, repeat correctly, omit a word, test silence/noise. Deny microphone; continue without an unfair grade."]},
 {id:"cache",title:["Pacote local e desempenho","Local package and performance"],steps:["Primeira gravação, nova gravação e reabertura; registre tempo, travamento ou novo download. Modelo em cache, áudio não persistido.","First recording, repeat and reopen; record time, freezes or another download. Model cached, voice not retained."]},
 {id:"pwa",title:["Instalação e atualização","Installation and update"],steps:["Instale pelo navegador, feche/reabra, atualize e confira progresso. Não confunda fallback offline com curso offline.","Install from browser, close/reopen, update and verify progress. Offline fallback is not a full offline course."]},
 {id:"sync",title:["Sincronização de dois aparelhos","Two-device sync"],steps:["Estude em um aparelho e entre com a mesma conta no outro; compare progresso, aventura e jornada.","Study on one device and sign into the same account on another; compare progress, adventure and journey."]},
 {id:"retention",title:["Retenção após 24 horas reais","Retention after 24 real hours"],steps:["Estude hoje e retorne após 24 horas; verifique fila, erros e recuperação, não apenas relógio simulado.","Study today and return after 24 hours; check queue, mistakes and recall, not only simulated time."]},
 {id:"extras",title:["Descobertas ambientais","Environmental discoveries"],steps:["Verifique os quatro encontros opcionais, brilho discreto, toque de revelação, som e retorno, sem pista obrigatória.","Check four optional encounters, subtle glow, reveal tap, sound and return, without a compulsory hint."]},
 {id:"no-ai",title:["Aprendizagem sem IA","Learning without AI"],steps:["Escolha preparação padrão; avance, revise e retome. Nenhuma IA externa deve ser requisito.","Choose standard preparation; advance, review and resume. External AI must not be required."]},
 {id:"ai",title:["Personalização e importação IA","AI personalisation and import"],steps:["Teste o pack com escolhas validadas, rejeição de JSON inválido e fallback sem mudar gabarito ou gate.","Test validated pack choices, rejection of invalid JSON and fallback without changing answers or gates."]},
 {id:"layout",title:["Interface e temas","Interface and themes"],steps:["Teste telas estreitas, desktop, teclado e modo claro/escuro. Sem cortes, controles junto à borda ou texto desnecessário.","Test narrow screens, desktop, keyboard and light/dark themes. No clipping, edge-hugging controls or unnecessary text."]},
 {id:"accessibility",title:["Acessibilidade","Accessibility"],steps:["Teclado, foco, leitores de tela, movimento reduzido e dicas sob demanda; sem penalizar limitações de áudio.","Keyboard, focus, screen readers, reduced motion and on-demand hints; no audio limitation penalty."]},
 {id:"recovery",title:["Recuperação da conta","Account recovery"],steps:["Em conta de teste, redefina senha via e-mail, entre e confirme o progresso preservado.","On a test account, reset password by email, sign in and confirm progress is preserved."]},
 {id:"isolation",title:["Isolamento de contas","Account isolation"],steps:["Duas contas de teste; nenhuma consegue ver histórico privado ou funções administrativas da outra.","Two test accounts; neither can see the other's private history or administrative functions."]},
 {id:"curriculum",title:["Cobertura e aprendizagem real","Coverage and real learning"],steps:["Valide 100 unidades receptivas/60 produtivas distintas, tarefas inéditas e pelo menos dois alunos. 100 formas frequentes não provam Pre-A1.","Validate 100 distinct receptive/60 productive units, unseen tasks and at least two learners. 100 frequent forms do not establish Pre-A1."]}
];
export function validationFor(rows:readonly Validation[],build:string,test:string,device:Device,variant:Variant){return rows.find(r=>r.build_id===build&&r.test_key===test&&r.device===device&&r.variant===variant);}
export function countPassed(rows:readonly Validation[],build:string,device:Device,variant:Variant){return studioTests.filter(t=>validationFor(rows,build,t.id,device,variant)?.status==="passed").length;}
