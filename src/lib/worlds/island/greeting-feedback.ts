import type {Bilingual,EarlyActivity,TargetLocale} from "../../study/core.ts";
const p=(pt:string,en:string):Bilingual=>({pt,en});
type Confusion={trigger:Bilingual;feedback:Bilingual;retry:Bilingual};
const entry=(trigger:Bilingual,feedback:Bilingual):Confusion=>({trigger,feedback,retry:p("Observe a situação na próxima tentativa.","Notice the situation on your next attempt.")});
const catalogue:Record<string,Confusion>={
 hello:entry(p("Cumprimento geral e horário.","General and time-specific greetings."),p("Para um cumprimento geral, não é preciso indicar o horário.","A general greeting need not refer to the time.")),
 morning:entry(p("Chegada de manhã e desejo de bom dia.","Morning arrival and wishing someone a good day."),p("Na chegada de manhã, cumprimente pelo horário. Ao sair, você pode desejar um bom dia.","On arrival in the morning, greet for the time. On leaving, you can wish someone a good day.")),
 "greet-afternoon":entry(p("Manhã e tarde.","Morning and afternoon."),p("Observe o horário: aqui é tarde, não manhã.","Notice the time: it is afternoon, not morning.")),
 "greet-evening":entry(p("Chegada e despedida à noite.","Arrival and departure at night."),p("Good evening é para a chegada; good night normalmente é despedida.","Good evening is for arrival; good night is normally a farewell.")),
 "greet-night":entry(p("Chegada e despedida à noite.","Arrival and departure at night."),p("Good night normalmente é despedida, não cumprimento na chegada.","Good night is normally a farewell, not an arrival greeting.")),
 bye:entry(p("Cumprimento e despedida.","Greeting and farewell."),p("Aqui a conversa terminou: use uma despedida geral.","The conversation has ended: use a general farewell.")),
 "greet-day":entry(p("Cumprimento de manhã e desejo de bom dia.","Morning greeting and wishing someone a good day."),p("Ao sair, você quer desejar que a pessoa tenha um bom dia.","On leaving, you want to wish the person a good day."))
};
export function greetingConfusion(chunkId:string,variant:TargetLocale):Confusion|undefined{
 const c=catalogue[chunkId];if(!c)return;
 if(chunkId==="greet-night"&&variant.startsWith("es"))return {...c,feedback:p("Buenas noches funciona na chegada e na despedida à noite.","Buenas noches works for both arrival and departure at night.")};
 return c;
}
// Receipt is authoritative. Select explanation only, never re-grade.
export function greetingFeedback(a:EarlyActivity,variant:TargetLocale,answer:string,receipt:{result:"correct"|"incorrect"|"ungraded";feedback_note?:string|null;observed_modality?:string;assessment?:{verdict:string}}):Bilingual|undefined{
 if(receipt.assessment?.verdict==="inconclusive")return p("Não foi possível verificar esta resposta. Compare com o modelo; isso não significa que você errou.","This response could not be verified. Compare it with the example; that does not mean you were wrong.");
 if(receipt.feedback_note==="spelling")return p("A expressão foi reconhecida. Observe a grafia e os acentos no modelo.","The phrase was recognised. Notice the spelling and accents in the model.");
 if(receipt.result==="correct"&&receipt.observed_modality==="reading"&&a.kind==="listen")return p("Você reconheceu pelo texto; a escuta ainda não foi verificada.","You recognised the text; listening has not been checked.");
 if(receipt.result!=="incorrect")return;
 if(a.kind==="recall")return p("Não foi possível confirmar esta forma. Compare com o modelo e a situação.","This form could not be confirmed. Compare it with the model and the situation.");
 if((a.kind==="choose"||a.kind==="listen")&&a.options.some(o=>o.id===answer)&&answer!==a.chunk.id)return greetingConfusion(a.chunk.id,variant)?.feedback;
}
export const greetingGuideLines={
 intro:p("Vamos conhecer alguém! Primeiro, observe e ouça; depois, experimente falar.","Let's meet someone! First, look and listen; then try speaking."),
 apply:p("Agora vamos usar essas expressões numa conversa.","Now let's use these phrases in a conversation."),
 practiceDone:p("Boa! Você praticou cumprimentos e despedidas. Vamos experimentar sem modelo.","Nice! You've practised greetings and farewells. Let's try without a model."),
 verified:p("Você já consegue cumprimentar e se despedir sozinho!","You can now greet people and say goodbye on your own!"),
 partial:p("Cada tentativa ajuda. Continue praticando o que ainda falta verificar.","Every attempt helps. Keep practising what still needs checking."),
 preview:p("Este teste mostra o percurso, não comprova domínio real.","This preview shows the journey; it does not establish real mastery.")
} as const;
type Observation={result:string;observed_modality?:string;chunkId:string;matched:boolean};
export function greetingAchievement(observations:readonly Observation[],authority:"official"|"practice"|"preview"):Bilingual{
 if(authority==="preview")return greetingGuideLines.preview;
 if(authority!=="official")return greetingGuideLines.partial;
 const verified=observations.filter(o=>o.matched&&o.result==="correct"&&o.observed_modality==="speaking");
 return verified.some(o=>["hello","morning","greet-afternoon","greet-evening"].includes(o.chunkId))&&verified.some(o=>["bye","greet-day"].includes(o.chunkId))?greetingGuideLines.verified:greetingGuideLines.partial;
}
