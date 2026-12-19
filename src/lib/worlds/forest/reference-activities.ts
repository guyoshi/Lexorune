// Forest (world 3) configuration for the shared reference-activity
// factory. Isolated multimodal candidate for Studio; legacy fixed-v1 IDs
// stay intact. Sequencing/distractor/prompt logic lives in
// ../shared/reference-activities.ts; this file declares only Forest data.
import type {Bilingual} from "../../study/core.ts";
import {forestActivities,forestAssessmentPrompt} from "../../forest-study.ts";
import {makeReferenceActivities} from "../shared/reference-activities.ts";
const b=(pt:string,en:string):Bilingual=>({pt,en});
const reference=makeReferenceActivities({
 revision:"forest-reference-preview-1",
 scenes:{"forest.routine":"home","forest.thirdperson":"meetup","forest.time":"clock","forest.frequency":"meetup","forest.likes":"meetup","forest.now":"street","forest.weather":"information","forest.pronunciation":"information","forest.reflexive":"home","forest.schedule":"note"},
 assessmentChunks:(phase,mode)=>forestActivities(phase,mode).map(a=>a.chunk),
 assessmentPrompt:(id,chunkId,_v,mode,ui)=>forestAssessmentPrompt(id,chunkId,mode,ui),
 // Contrast notes written for the actual functions, not a generic translation rubric.
 confusionNotes:es=>({
 "f-wake":b("Hora exata de acordar: "+(es?"me despierto a las…":"at + hora."),"Exact waking time: "+(es?"me despierto a las…":"at + time.")),
 "f-dont-night":b("Negação de rotina: "+(es?"no + verbo.":"don't + verbo base."),"Routine negative: "+(es?"no + verb.":"don't + base verb.")),
 "f-sequence":b("Ordem de ações: "+(es?"primero… luego…":"first… then…"),"Order of actions: "+(es?"primero… luego…":"first… then…")),
 "f3-starts":b(es?"A terceira pessoa muda o verbo: empieza.":"Terceira pessoa singular leva -s: starts.",es?"Third person changes the verb: empieza.":"Third person singular takes -s: starts."),
 "f3-no-milk":b(es?"Negue com no antes do verbo.":"Com she, use doesn't + verbo base, sem -s.",es?"Negate with no before the verb.":"With she, use doesn't + base verb, no -s."),
 "f3-q-night":b(es?"A pergunta mantém a mesma forma verbal da afirmação.":"Does + sujeito + verbo base; não use studies.",es?"The question keeps the verb form of the statement.":"Does + subject + base verb; do not use studies."),
 "f3-answer":b("Responda curto e repita o auxiliar: "+(es?"sí, estudia.":"yes, he does."),"Answer briefly and repeat the helper: "+(es?"sí, estudia.":"yes, he does.")),
 "f-half":b(es?"Y media = meia hora depois.":"Half past = meia hora depois, não antes.",es?"Y media = thirty minutes after.":"Half past = thirty minutes after, not before."),
 "f-quarter":b(es?"Menos cuarto = faltam quinze minutos.":"A quarter to = faltam quinze minutos.",es?"Menos cuarto = fifteen minutes to go.":"A quarter to = fifteen minutes to go."),
 "f-open":b("Pergunte a hora de abertura, não o dia.","Ask for the opening time, not the day."),
 "f-day":b(es?"Dia da semana sem artigo extra: el lunes.":"Dia da semana usa on: on Monday.",es?"Weekday uses el: el lunes.":"Weekday uses on: on Monday."),
 "f-month":b(es?"Mês usa en: en mayo.":"Mês usa in: in May.",es?"Month uses en: en mayo.":"Month uses in: in May."),
 "f-price-number":b("Diga o valor com o número certo, sem trocar dezena por centena.","Say the value with the right number; do not swap tens and hundreds."),
 "f-always":b("Siga a posição natural do advérbio: "+(es?"siempre desayuno.":"I always have."),"Follow natural adverb placement: "+(es?"siempre desayuno.":"I always have.")),
 "f-never":b(es?"Em espanhol, nunca pode vir antes do verbo sem outro no.":"Em inglês, never já é negativo; não use don't.",es?"In Spanish, nunca can precede the verb without another no.":"In English, never is already negative; do not add don't."),
 "f-how-often":b("Pergunte frequência, não duração.","Ask about frequency, not duration."),
 "f-once":b("Frequência: "+(es?"una vez por semana.":"once a week."),"Frequency: "+(es?"una vez por semana.":"once a week.")),
 "f-like-music":b(es?"Gostar em espanhol: me gusta + coisa.":"Gostar: like + coisa, sem to.",es?"Liking in Spanish: me gusta + thing.":"Liking: like + thing, no to."),
 "f-dont-like":b(es?"Negue antes de gusta: no me gusta.":"Use don't like, não not like.",es?"Negate before gusta: no me gusta.":"Use don't like, not not like."),
 "f-prefer":b("Compare duas coisas: "+(es?"prefiero X a Y.":"prefer X to Y."),"Compare two things: "+(es?"prefiero X a Y.":"prefer X to Y.")),
 "f-me-too":b(es?"Concordância com gosto positivo: a mí también.":"Concorde com gosto positivo: me too.",es?"Agreement with a positive like: a mí también.":"Agree with a positive like: me too."),
 "f-reading":b(es?"Ação agora: estoy + gerúndio.":"Ação agora: be + verbo-ing.",es?"Action now: estoy + gerund.":"Action now: be + verb-ing."),
 "f-contrast":b("Contraste rotina e agora: "+(es?"normalmente… pero hoy…":"usually… but today…"),"Contrast routine and now: "+(es?"normalmente… pero hoy…":"usually… but today…")),
 "f-not-running":b("Negue a ação atual e afirme a outra.","Deny the current action and state the other."),
 "f-sunny":b(es?"Tempo: hace sol, não es sol.":"Tempo: it's sunny, não it has sun.",es?"Weather: hace sol, not es sol.":"Weather: it's sunny, not it has sun."),
 "f-raining":b(es?"Chuva agora: está lloviendo.":"Chuva agora: it's raining.",es?"Rain now: está lloviendo.":"Rain now: it's raining."),
 "f-umbrella":b("Dê um conselho curto no imperativo.","Give brief advice with the imperative."),
 "f-s-sound":b("Termine em /s/, não em /z/.","End with /s/, not /z/."),
 "f-z-sound":b("Termine em /z/, não em /s/.","End with /z/, not /s/."),
 "f-iz-sound":b("Pronuncie a sílaba extra /ɪz/ no fim.","Pronounce the extra /ɪz/ syllable at the end."),
 "f-teen-ty":b("-teen tem acento no fim; -ty no começo.","-teen is stressed at the end; -ty at the start."),
 "f-fifteen-fifty":b("Compare fifteen e fifty pelo acento e pela vogal final.","Compare fifteen and fifty by stress and final vowel."),
 "f-r-levanto":b("Reflexivo: me + levanto, não só levanto.","Reflexive: me + levanto, not just levanto."),
 "f-r-ducha":b("Terceira pessoa reflexiva: se ducha.","Third-person reflexive: se ducha."),
 "f-r-infinitivo":b("Com infinitivo, o pronome pode colar: ducharme.","With an infinitive, the pronoun can attach: ducharme."),
 "f-first-then":b("Marque a ordem com "+(es?"primero… luego…":"first… then…"),"Mark order with "+(es?"primero… luego…":"first… then…")),
 "f-not-four":b("Corrija a hora com "+(es?"no a las cuatro.":"not four."),"Correct the time with "+(es?"no a las cuatro.":"not four.")),
 "f-now-friday":b("Informe a mudança com now/ahora.","Announce the change with now/ahora."),
 "f-tell-ana":b("Fale com Ana pelo nome e dê a nova hora.","Address Ana by name and give the new time.")
 })
});
export const forestReference=reference;
export const forestReferenceRevision=reference.revision;
export const forestReferenceScene=reference.scene;
export const forestReferenceActivities=reference.activities;
export const forestReferencePrompt=reference.prompt;
export const forestConfusion=reference.confusion;
