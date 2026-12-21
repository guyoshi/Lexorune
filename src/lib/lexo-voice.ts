// Voz do Lexo — registro ÚNICO das reações do app (aprovou, tentar de novo, chegada, espera, revisão).
// Regra permanente: nenhum texto de reação genérico ("Parabéns!", "Muito bem!", "Vamos conhecer alguém!").
// Toda reação de qualquer aula ou mundo novo vem daqui, com humor seco e uma expressão da cabeça do Lexo
// (public/mascot/lexo-head-<face>.webp). Para uma reação nova: adicione um momento abaixo; não escreva texto solto.
export type LexoFace="angry"|"excited"|"happy"|"sarcastic"|"scared"|"surprised"|"thinking";
export const lexoFaces:readonly LexoFace[]=["angry","excited","happy","sarcastic","scared","surprised","thinking"];
type Pair=readonly [string,string];
export type LexoMoment="stage.apply"|"stage.passed"|"stage.retry"|"challenge.passed"|"challenge.allgood"|"meet"|"retention.intro"|"challenge.waiting"|"review.complete"|"map.welcome"|"answer.correct"|"speech.recognised"|"speech.understood";
export type LexoVoiceEntry={face:LexoFace;lines:readonly Pair[]};
// Cada linha é [PT-BR, EN-GB]. Seco, curto, sem exclamação de animador de auditório, e sempre dizendo o que acontece a seguir.
export const lexoVoiceMoments:Readonly<Record<LexoMoment,LexoVoiceEntry>>=Object.freeze({
 "stage.apply":{face:"happy",lines:[["Aula concluída. Agora vem a parte em que você usa de verdade.","Lesson done. Now comes the part where you actually use it."]]},
 "stage.passed":{face:"sarcastic",lines:[["Passou. Eu nunca duvidei. Quase nunca.","Passed. I never doubted you. Almost never."],["Isso funcionou. Vou fingir que não me surpreendi.","That worked. I'll pretend I'm not surprised."]]},
 "stage.retry":{face:"thinking",lines:[["Ainda não colou. Reforçamos e você tenta de novo.","Not sticking yet. We reinforce, then you try again."],["Quase. Mais uma volta pelas expressões e você tenta outra vez.","Close. One more lap through the phrases, then try again."]]},
 "challenge.passed":{face:"sarcastic",lines:[["Passou. Sem drama.","Passed. No drama."],["Esse foi limpo.","That was a clean one."]]},
 "challenge.allgood":{face:"sarcastic",lines:[["Foi bem em tudo. Isso quase me deixa sem o que corrigir.","You did well across the board. That nearly leaves me with nothing to correct."]]},
 "meet":{face:"thinking",lines:[["Tem alguém logo ali. Prometo que é simpático.","Someone's just over there. I promise they're friendly."],["Alguém quer trocar uma palavra com você. Eu ficaria nervoso, mas sou uma raposa.","Someone wants a word with you. I'd be nervous, but I'm a fox."]]},
 "retention.intro":{face:"thinking",lines:[["Hora de ver o que ficou na memória. Sem colar.","Time to see what stuck. No peeking."],["Vamos ver o que sobrou na memória. Sem consultar.","Let's see what's left in memory. No notes."]]},
 "challenge.waiting":{face:"sarcastic",lines:[["Desafio feito. Volte em 24 horas e veja o que sobrou na memória. Spoiler: sempre sobra menos do que a gente acha.","Challenge done. Come back in 24 hours and see what's left in memory. Spoiler: there's always less than we think."]]},
 "review.complete":{face:"happy",lines:[["Revisão feita. A aventura continua.","Review done. The adventure goes on."]]},
 "answer.correct":{face:"sarcastic",lines:[["Certo. Sem surpresa.","Correct. No surprise."],["É isso.","That's it."]]},
 "speech.recognised":{face:"sarcastic",lines:[["Reconheci a frase. Pelo visto, a pronúncia aguenta.","I recognised the phrase. Looks like the pronunciation holds up."]]},
 "speech.understood":{face:"happy",lines:[["Entendi você. É o que importa.","I understood you. That's what counts."]]},
 "map.welcome":{face:"thinking",lines:[["Essa é a praça. Cada frase que você usa abre o próximo caminho. Eu só olho.","This is the square. Every phrase you use opens the next path. I just watch."]]}
});
function hash(s:string){let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h);}
/** Texto e expressão do Lexo para um momento. `seed` (ex.: id da tentativa) escolhe a variação de forma estável, sem piscar entre renders. */
export function lexoVoice(moment:LexoMoment,locale:string,seed:number|string=0){
 const entry=lexoVoiceMoments[moment],n=typeof seed==="number"?Math.abs(Math.trunc(seed)):hash(seed),line=entry.lines[n%entry.lines.length];
 return {say:locale==="en-GB"?line[1]:line[0],face:entry.face};
}
// Reações genéricas que não podem voltar a aparecer como texto solto na interface (usado pelo teste de regressão).
export const genericPraisePatterns:readonly RegExp[]=[/(?<!\p{L})Parabéns!/u,/(?<!\p{L})Muito bem!/u,/(?<!\p{L})Excelente!/u,/(?<!\p{L})Ótimo!/u,/(?<!\p{L})Well done!/u,/(?<!\p{L})Congratulations!/u,/(?<!\p{L})Great job!/u,/(?<!\p{L})Nice work!/u,/(?<!\p{L})Vamos conhecer alguém!/u,/(?<!\p{L})Let's meet someone!/u];
