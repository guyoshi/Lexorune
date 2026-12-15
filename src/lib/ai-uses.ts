// Where each AI model is used. Keep in sync with supabase/functions (owner-facing map in the Studio).
export type AiUse={purpose:string;pt:string;en:string};
export type AiModel={id:string;name:string;provider:string;short:readonly [string,string];uses:AiUse[]};
export const aiModels:AiModel[]=[
 {id:"openai/gpt-oss-20b",short:["Chat, saudação e perguntas do Lexo","Lexo chat, greeting and questions"],name:"GPT-OSS 20B",provider:"Groq",uses:[
  {purpose:"chat",pt:"Chat com o Lexo (cada mensagem enviada)",en:"Lexo chat (each message sent)"},
  {purpose:"daily_greeting",pt:"Saudação do dia do Lexo",en:"Lexo daily greeting"},
  {purpose:"memory_question",pt:"Pergunta de memória após desafio",en:"Memory question after a challenge"},
  {purpose:"lesson_help",pt:"Ajuda dentro da aula",en:"In-lesson help"},
  {purpose:"phrase_feedback",pt:"Feedback de frase",en:"Phrase feedback"},
  {purpose:"oral_feedback",pt:"Feedback oral",en:"Oral feedback"},
  {purpose:"prepare_world",pt:"Preparar mundo com IA",en:"AI world preparation"},
  {purpose:"question",pt:"Laboratório: pergunta",en:"Lab: question"},
  {purpose:"real_life",pt:"Laboratório: vida real",en:"Lab: real life"},
  {purpose:"create",pt:"Laboratório: criar",en:"Lab: create"}]},
 {id:"openai/gpt-oss-safeguard-20b",short:["Checa cada mensagem do chat","Checks every chat message"],name:"GPT-OSS Safeguard",provider:"Groq",uses:[
  {purpose:"moderation_input",pt:"Checagem da sua mensagem antes de responder (1 por mensagem)",en:"Check of your message before replying (1 per message)"},
  {purpose:"moderation_output",pt:"Checagem da resposta do Lexo antes de mostrar (1 por mensagem)",en:"Check of Lexo's reply before showing it (1 per message)"}]},
 {id:"whisper-large-v3-turbo",short:["Voz no chat e fala no Guardião","Chat voice and Guardian speech"],name:"Whisper V3 Turbo",provider:"Groq",uses:[
  {purpose:"transcription",pt:"Transcrição das mensagens de voz no chat",en:"Voice message transcription in chat"},
  {purpose:"guardian",pt:"Guardião e fases: reconhecer sua fala",en:"Guardian and stages: recognising your speech"}]},
 {id:"whisper-large-v3",short:["Só beta oral do Guardião","Oral Guardian beta only"],name:"Whisper V3",provider:"Groq",uses:[
  {purpose:"guardian-beta",pt:"Só no beta oral do Guardião (comparação de modelos)",en:"Oral Guardian beta only (model comparison)"}]},
 {id:"fish-audio",short:["Voz do Lexo e áudios do curso","Lexo voice and course audio"],name:"Fish Audio S3 Pro",provider:"Fish",uses:[
  {purpose:"chat-voice",pt:"Voz das respostas do Lexo no chat",en:"Voice of Lexo replies in chat"},
  {purpose:"course-audio",pt:"Áudios do curso, jogos e falas fixas do Lexo",en:"Course, game and fixed Lexo audio"}]}
];
export const purposeLabel=(purpose:string,ui:string)=>{for(const m of aiModels){const u=m.uses.find(x=>x.purpose===purpose);if(u)return ui==="en-GB"?u.en:u.pt;}return purpose;};
export const purposeModel=(purpose:string)=>aiModels.find(m=>m.uses.some(x=>x.purpose===purpose))?.name??"";
