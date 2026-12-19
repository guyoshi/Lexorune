// Authored Forest bank (World 3). Original examples; draft for review under WQC-09, not yet wired to the learner route.
// EN pronunciation rows have no ES model and ES reflexive rows have no EN model (EN/ES do not share phase lists).
import type {TargetLocale} from "../../study/core.ts";
type Pair=readonly [string,string];
export type Row=readonly [id:string,en:string,es:string,pt:string,meaningEn:string,taskPt:string,taskEn:string,transferPt:string,transferEn:string,retentionPt:string,retentionEn:string];
export type Bank={id:string;title:Pair;objective:Pair;rows:readonly Row[]};
export const forestBanks:readonly Bank[]=[
 {
  "id": "forest.routine",
  "title": [
   "Rotina e ações diárias",
   "Daily routine and actions"
  ],
  "objective": [
   "Descrever o próprio dia em sequência.",
   "Describe your own day in order."
  ],
  "rows": [
   [
    "f-wake",
    "I wake up at seven.",
    "Me despierto a las siete.",
    "Eu acordo às sete.",
    "Routine: waking up at seven",
    "Diga a que horas você acorda (sete).",
    "Say what time you wake up (seven).",
    "Você acorda às sete horas. Informe seu horário de acordar.",
    "You wake up at seven. State your waking time.",
    "Na revisão, Você acorda às sete horas. Informe seu horário de acordar.",
    "In the review, You wake up at seven. State your waking time."
   ],
   [
    "f-breakfast",
    "I have breakfast at home.",
    "Desayuno en casa.",
    "Tomo café da manhã em casa.",
    "Routine: breakfast at home",
    "Diga onde você toma café da manhã.",
    "Say where you have breakfast.",
    "Uma vizinha pergunta onde você come de manhã; responda em casa.",
    "A neighbour asks where you eat in the morning; say at home.",
    "Complete a ficha de rotina: café da manhã em casa.",
    "Fill the routine form: breakfast at home."
   ],
   [
    "f-work",
    "I go to work at nine.",
    "Voy al trabajo a las nueve.",
    "Eu vou trabalhar às nove.",
    "Routine: going to work at nine",
    "Diga a que horas você sai para trabalhar (nove).",
    "Say when you go to work (nine).",
    "Você vai trabalhar às nove horas. Informe a que horas vai ao trabalho.",
    "You go to work at nine. State what time you go to work.",
    "Na revisão, Você vai trabalhar às nove horas. Informe a que horas vai ao trabalho.",
    "In the review, You go to work at nine. State what time you go to work."
   ],
   [
    "f-study",
    "I study in the afternoon.",
    "Estudio por la tarde.",
    "Eu estudo à tarde.",
    "Routine: studying in the afternoon",
    "Diga que você estuda à tarde.",
    "Say that you study in the afternoon.",
    "Você estuda à tarde. Informe em que período estuda.",
    "You study in the afternoon. State when you study.",
    "Na revisão, Você estuda à tarde. Informe em que período estuda.",
    "In the review, You study in the afternoon. State when you study."
   ],
   [
    "f-lunch",
    "I eat lunch at one.",
    "Como a la una.",
    "Eu almoço à uma.",
    "Routine: lunch at one",
    "Diga a que horas você almoça (uma hora).",
    "Say when you eat lunch (one o'clock).",
    "Você almoça à uma hora. Informe seu horário de almoço.",
    "You eat lunch at one o'clock. State your lunchtime.",
    "Na revisão, Você almoça à uma hora. Informe seu horário de almoço.",
    "In the review, You eat lunch at one o'clock. State your lunchtime."
   ],
   [
    "f-dont-night",
    "I don't work at night.",
    "No trabajo por la noche.",
    "Eu não trabalho à noite.",
    "Negative routine: not working at night",
    "Diga que você não trabalha à noite.",
    "Say that you don't work at night.",
    "Você não trabalha à noite. Explique essa parte da sua rotina.",
    "You do not work at night. Explain that part of your routine.",
    "Na revisão, Você não trabalha à noite. Explique essa parte da sua rotina.",
    "In the review, You do not work at night. Explain that part of your routine."
   ],
   [
    "f-home",
    "I go home in the evening.",
    "Vuelvo a casa por la noche.",
    "Eu volto para casa à noite.",
    "Routine: going home in the evening",
    "Diga quando você volta para casa (à noite).",
    "Say when you go home (in the evening).",
    "Você volta para casa à noite. Informe quando volta para casa.",
    "You return home in the evening. Say when you go home.",
    "Na revisão, Você volta para casa à noite. Informe quando volta para casa.",
    "In the review, You return home in the evening. Say when you go home."
   ],
   [
    "f-shower",
    "I take a shower in the morning.",
    "Me ducho por la mañana.",
    "Eu tomo banho de manhã.",
    "Routine: showering in the morning",
    "Diga que você toma banho de manhã.",
    "Say that you take a shower in the morning.",
    "Você toma banho pela manhã. Informe quando toma banho.",
    "You shower in the morning. Say when you take a shower.",
    "Na revisão, Você toma banho pela manhã. Informe quando toma banho.",
    "In the review, You shower in the morning. Say when you take a shower."
   ],
   [
    "f-bed",
    "I go to bed at ten.",
    "Me acuesto a las diez.",
    "Eu vou dormir às dez.",
    "Routine: going to bed at ten",
    "Diga a que horas você vai dormir (dez).",
    "Say when you go to bed (ten).",
    "Você vai dormir às dez. Informe a que horas vai dormir.",
    "You go to bed at ten. State your bedtime.",
    "Na revisão, Você vai dormir às dez. Informe a que horas vai dormir.",
    "In the review, You go to bed at ten. State your bedtime."
   ],
   [
    "f-sequence",
    "First I eat, then I study.",
    "Primero como y luego estudio.",
    "Primeiro eu como, depois estudo.",
    "Sequence words: first, then",
    "Conte duas ações em ordem: comer e estudar.",
    "Tell two actions in order: eating and studying.",
    "Seu dia tem duas atividades nessa ordem: primeiro comer, depois estudar. Conte isso em primeira pessoa.",
    "Your day has two activities in this order: eating first and then studying. Describe it in the first person.",
    "Na revisão, Seu dia tem duas atividades nessa ordem: primeiro comer, depois estudar. Conte isso em primeira pessoa.",
    "In the review, Your day has two activities in this order: eating first and then studying. Describe it in the first person."
   ]
  ]
 },
 {
  "id": "forest.thirdperson",
  "title": [
   "Rotina de outras pessoas",
   "Other people's routines"
  ],
  "objective": [
   "Falar da rotina de outras pessoas e perguntar horários.",
   "Talk about other people's routines and ask times."
  ],
  "rows": [
   [
    "f3-starts",
    "She starts work at six.",
    "Ella empieza a trabajar a las seis.",
    "Ela começa a trabalhar às seis.",
    "Third person: she starts work",
    "Diga que ela começa o trabalho às seis.",
    "Say that she starts work at six.",
    "Ana começa a trabalhar às seis. Diga a que horas ela começa o trabalho.",
    "Ana starts work at six. Say when she starts work.",
    "Na revisão, Ana começa a trabalhar às seis. Diga a que horas ela começa o trabalho.",
    "In the review, Ana starts work at six. Say when she starts work."
   ],
   [
    "f3-school",
    "He goes to school at eight.",
    "Él va a la escuela a las ocho.",
    "Ele vai para a escola às oito.",
    "Third person: he goes to school",
    "Diga que ele vai à escola às oito.",
    "Say that he goes to school at eight.",
    "O filho do vizinho vai à escola às oito. Diga a que horas ele vai para a escola.",
    "The neighbour's son goes to school at eight. Say when he goes to school.",
    "Na revisão, O filho do vizinho vai à escola às oito. Diga a que horas ele vai para a escola.",
    "In the review, The neighbour's son goes to school at eight. Say when he goes to school."
   ],
   [
    "f3-no-milk",
    "She doesn't drink milk.",
    "Ella no toma leche.",
    "Ela não bebe leite.",
    "Third person negative: doesn't drink",
    "Diga que ela não bebe leite.",
    "Say that she doesn't drink milk.",
    "Ana não bebe leite. Informe ao garçom o que ela não bebe.",
    "Ana does not drink milk. Tell the waiter what she does not drink.",
    "Na revisão, Ana não bebe leite. Informe ao garçom o que ela não bebe.",
    "In the review, Ana does not drink milk. Tell the waiter what she does not drink."
   ],
   [
    "f3-bus",
    "He takes the bus.",
    "Él coge el autobús.",
    "Ele pega o ônibus.",
    "Third person: takes the bus",
    "Diga que ele pega o ônibus.",
    "Say that he takes the bus.",
    "Seu colega pega o ônibus. Diga como ele vai ao trabalho.",
    "Your colleague takes the bus. Say how he goes to work.",
    "Na revisão, Seu colega pega o ônibus. Diga como ele vai ao trabalho.",
    "In the review, Your colleague takes the bus. Say how he goes to work."
   ],
   [
    "f3-lunch",
    "She makes lunch at one.",
    "Ella prepara el almuerzo a la una.",
    "Ela faz o almoço à uma.",
    "Third person: makes lunch",
    "Diga que ela faz o almoço à uma.",
    "Say that she makes lunch at one.",
    "Ana faz o almoço à uma hora. Informe a que horas ela faz o almoço.",
    "Ana makes lunch at one. Say when she makes lunch.",
    "Na revisão, Ana faz o almoço à uma hora. Informe a que horas ela faz o almoço.",
    "In the review, Ana makes lunch at one. Say when she makes lunch."
   ],
   [
    "f3-q-night",
    "Does he study at night?",
    "¿Estudia de noche?",
    "Ele estuda à noite?",
    "Question: does he...?",
    "Pergunte se ele estuda à noite.",
    "Ask whether he studies at night.",
    "Você não sabe se um rapaz estuda à noite. Pergunte a outra pessoa se ele estuda à noite.",
    "You do not know whether a boy studies at night. Ask someone if he studies at night.",
    "Na revisão, Você não sabe se um rapaz estuda à noite. Pergunte a outra pessoa se ele estuda à noite.",
    "In the review, You do not know whether a boy studies at night. Ask someone if he studies at night."
   ],
   [
    "f3-answer",
    "Yes, he does. No, he doesn't.",
    "Sí, estudia. No, no estudia.",
    "Sim, ele estuda. Não, ele não estuda.",
    "Short answers: does / doesn't",
    "Responda sim e depois não, de forma curta.",
    "Answer yes and then no, in short form.",
    "Pratique as duas respostas curtas à pergunta se ele estuda à noite: primeiro sim, depois não.",
    "Practise both short replies to whether he studies at night: first yes, then no.",
    "Na revisão, Pratique as duas respostas curtas à pergunta se ele estuda à noite: primeiro sim, depois não.",
    "In the review, Practise both short replies to whether he studies at night: first yes, then no."
   ],
   [
    "f3-q-what",
    "What does he do at night?",
    "¿Qué hace él por la noche?",
    "O que ele faz à noite?",
    "Open question: what does he do?",
    "Pergunte o que ele faz à noite.",
    "Ask what he does at night.",
    "Você quer saber o que o vizinho faz à noite. Pergunte à vizinha sobre isso.",
    "You want to know what the neighbour does at night. Ask someone about his evening activities.",
    "Na revisão, Você quer saber o que o vizinho faz à noite. Pergunte à vizinha sobre isso.",
    "In the review, You want to know what the neighbour does at night. Ask someone about his evening activities."
   ]
  ]
 },
 {
  "id": "forest.time",
  "title": [
   "Horas, datas e números",
   "Times, dates and numbers"
  ],
  "objective": [
   "Entender horários e marcar compromissos.",
   "Understand times and book appointments."
  ],
  "rows": [
   [
    "f-half",
    "It's half past seven.",
    "Son las siete y media.",
    "São sete e meia.",
    "Telling time: half past",
    "Diga a hora: sete e meia.",
    "Say the time: half past seven.",
    "O relógio marca 7h30. Diga que horas são.",
    "The clock shows 7:30. Say what time it is.",
    "Na revisão, O relógio marca 7h30. Diga que horas são.",
    "In the review, The clock shows 7:30. Say what time it is."
   ],
   [
    "f-quarter",
    "It's a quarter to nine.",
    "Son las nueve menos cuarto.",
    "São quinze para as nove.",
    "Telling time: quarter to",
    "Diga a hora: quinze para as nove.",
    "Say the time: a quarter to nine.",
    "O relógio marca 8h45. Diga que horas são usando a ideia de quinze minutos para a próxima hora.",
    "The clock shows 8:45. Say the time using a quarter to the next hour.",
    "Na revisão, O relógio marca 8h45. Diga que horas são usando a ideia de quinze minutos para a próxima hora.",
    "In the review, The clock shows 8:45. Say the time using a quarter to the next hour."
   ],
   [
    "f-open",
    "What time does the shop open?",
    "¿A qué hora abre la tienda?",
    "A que horas a loja abre?",
    "Asking opening time",
    "Pergunte a que horas a loja abre.",
    "Ask what time the shop opens.",
    "Você quer entrar numa loja e não sabe a hora de abertura. Pergunte a que horas a loja abre.",
    "You want to visit a shop and do not know when it opens. Ask its opening time.",
    "Na revisão, Você quer entrar numa loja e não sabe a hora de abertura. Pergunte a que horas a loja abre.",
    "In the review, You want to visit a shop and do not know when it opens. Ask its opening time."
   ],
   [
    "f-day",
    "The meeting is on Monday.",
    "La reunión es el lunes.",
    "A reunião é na segunda-feira.",
    "Days: on Monday",
    "Diga que a reunião é na segunda.",
    "Say that the meeting is on Monday.",
    "A reunião foi marcada para segunda-feira. Informe o dia da reunião.",
    "The meeting is scheduled for Monday. State the meeting day.",
    "Na revisão, A reunião foi marcada para segunda-feira. Informe o dia da reunião.",
    "In the review, The meeting is scheduled for Monday. State the meeting day."
   ],
   [
    "f-month",
    "My birthday is in May.",
    "Mi cumpleaños es en mayo.",
    "Meu aniversário é em maio.",
    "Months: in May",
    "Diga que seu aniversário é em maio.",
    "Say that your birthday is in May.",
    "Imagine que seu aniversário é em maio. Informe o mês do seu aniversário.",
    "Imagine your birthday is in May. State your birthday month.",
    "Na revisão, Imagine que seu aniversário é em maio. Informe o mês do seu aniversário.",
    "In the review, Imagine your birthday is in May. State your birthday month."
   ],
   [
    "f-date",
    "It's the second of June.",
    "Es el dos de junio.",
    "É dois de junho.",
    "Dates: ordinal numbers",
    "Diga a data: dois de junho.",
    "Say the date: the second of June.",
    "A data é 2 de junho. Informe a data.",
    "The date is 2 June. State the date.",
    "Na revisão, A data é 2 de junho. Informe a data.",
    "In the review, The date is 2 June. State the date."
   ],
   [
    "f-appointment",
    "The appointment is at three thirty.",
    "La cita es a las tres y media.",
    "A consulta é às três e meia.",
    "Appointment time",
    "Diga o horário da consulta: três e meia.",
    "Say the appointment time: three thirty.",
    "Sua consulta está marcada para 3h30. Informe o horário da consulta.",
    "Your appointment is at 3:30. State its time.",
    "Na revisão, Sua consulta está marcada para 3h30. Informe o horário da consulta.",
    "In the review, Your appointment is at 3:30. State its time."
   ],
   [
    "f-tomorrow",
    "I have a meeting tomorrow.",
    "Tengo una reunión mañana.",
    "Tenho uma reunião amanhã.",
    "Tomorrow: a meeting",
    "Diga que tem uma reunião amanhã.",
    "Say that you have a meeting tomorrow.",
    "Você tem uma reunião amanhã. Informe seu compromisso.",
    "You have a meeting tomorrow. State your commitment.",
    "Na revisão, Você tem uma reunião amanhã. Informe seu compromisso.",
    "In the review, You have a meeting tomorrow. State your commitment."
   ],
   [
    "f-price-number",
    "The ticket costs a hundred and twenty.",
    "El billete cuesta ciento veinte.",
    "O bilhete custa cento e vinte.",
    "Numbers: hundreds",
    "Diga o preço do bilhete: cento e vinte.",
    "Say the ticket price: a hundred and twenty.",
    "A passagem custa 120. Informe o preço por extenso.",
    "The ticket costs 120. State the price in words.",
    "Na revisão, A passagem custa 120. Informe o preço por extenso.",
    "In the review, The ticket costs 120. State the price in words."
   ]
  ]
 },
 {
  "id": "forest.frequency",
  "title": [
   "Frequência e organização",
   "Frequency and organisation"
  ],
  "objective": [
   "Contar a frequência dos seus hábitos.",
   "Report how often you do things."
  ],
  "rows": [
   [
    "f-always",
    "I always have breakfast.",
    "Siempre desayuno.",
    "Eu sempre tomo café da manhã.",
    "Frequency: always",
    "Diga que você sempre toma café da manhã.",
    "Say that you always have breakfast.",
    "Você toma café da manhã sempre. Diga esse hábito em primeira pessoa.",
    "You always have breakfast. Describe this habit in the first person.",
    "Na revisão, Você toma café da manhã sempre. Diga esse hábito em primeira pessoa.",
    "In the review, You always have breakfast. Describe this habit in the first person."
   ],
   [
    "f-usually",
    "She usually works on Monday.",
    "Ella normalmente trabaja los lunes.",
    "Ela geralmente trabalha às segundas.",
    "Frequency: usually",
    "Diga que ela geralmente trabalha na segunda.",
    "Say that she usually works on Monday.",
    "Ana geralmente trabalha às segundas-feiras. Diga esse hábito dela.",
    "Ana usually works on Mondays. Describe her habit.",
    "Na revisão, Ana geralmente trabalha às segundas-feiras. Diga esse hábito dela.",
    "In the review, Ana usually works on Mondays. Describe her habit."
   ],
   [
    "f-never",
    "He never drinks coffee at night.",
    "Él nunca toma café por la noche.",
    "Ele nunca toma café à noite.",
    "Frequency: never",
    "Diga que ele nunca toma café à noite.",
    "Say that he never drinks coffee at night.",
    "Leo nunca toma café à noite. Diga esse hábito dele.",
    "Leo never drinks coffee at night. Describe his habit.",
    "Na revisão, Leo nunca toma café à noite. Diga esse hábito dele.",
    "In the review, Leo never drinks coffee at night. Describe his habit."
   ],
   [
    "f-sometimes",
    "We sometimes study on Saturday.",
    "A veces estudiamos el sábado.",
    "Às vezes estudamos no sábado.",
    "Frequency: sometimes",
    "Diga que vocês às vezes estudam no sábado.",
    "Say that you sometimes study on Saturday.",
    "Você e seus colegas estudam no sábado às vezes. Fale pelo grupo.",
    "Your group sometimes studies on Saturdays. Speak for the group.",
    "Na revisão, Você e seus colegas estudam no sábado às vezes. Fale pelo grupo.",
    "In the review, Your group sometimes studies on Saturdays. Speak for the group."
   ],
   [
    "f-how-often",
    "How often do you study?",
    "¿Con qué frecuencia estudias?",
    "Com que frequência você estuda?",
    "Asking frequency",
    "Pergunte com que frequência a pessoa estuda.",
    "Ask how often the person studies.",
    "Pergunte a um colega com que frequência ele estuda.",
    "Ask a classmate how often they study.",
    "Na revisão, Pergunte a um colega com que frequência ele estuda.",
    "In the review, Ask a classmate how often they study."
   ],
   [
    "f-once",
    "Once a week.",
    "Una vez por semana.",
    "Uma vez por semana.",
    "Frequency: once a week",
    "Responda: uma vez por semana.",
    "Answer: once a week.",
    "Perguntam quantas vezes por semana você corre. Responda: uma vez por semana.",
    "Someone asks how often you run. Answer: once a week.",
    "Na revisão, Perguntam quantas vezes por semana você corre. Responda: uma vez por semana.",
    "In the review, Someone asks how often you run. Answer: once a week."
   ],
   [
    "f-every-day",
    "I go to the park every day.",
    "Voy al parque todos los días.",
    "Eu vou ao parque todos os dias.",
    "Frequency: every day",
    "Diga que vai ao parque todos os dias.",
    "Say that you go to the park every day.",
    "Você vai ao parque todos os dias. Informe seu hábito.",
    "You go to the park every day. State your habit.",
    "Na revisão, Você vai ao parque todos os dias. Informe seu hábito.",
    "In the review, You go to the park every day. State your habit."
   ],
   [
    "f-before",
    "I read before bed.",
    "Leo antes de dormir.",
    "Eu leio antes de dormir.",
    "Order words: before",
    "Diga que você lê antes de dormir.",
    "Say that you read before bed.",
    "Você lê antes de dormir. Informe esse hábito.",
    "You read before bed. State this habit.",
    "Na revisão, Você lê antes de dormir. Informe esse hábito.",
    "In the review, You read before bed. State this habit."
   ],
   [
    "f-after",
    "After lunch, I walk.",
    "Después de comer, camino.",
    "Depois do almoço, eu caminho.",
    "Order words: after",
    "Diga que caminha depois do almoço.",
    "Say that you walk after lunch.",
    "Você caminha depois do almoço. Informe esse hábito.",
    "You walk after lunch. State this habit.",
    "Na revisão, Você caminha depois do almoço. Informe esse hábito.",
    "In the review, You walk after lunch. State this habit."
   ]
  ]
 },
 {
  "id": "forest.likes",
  "title": [
   "Gostos, interesses e lazer",
   "Likes, interests and free time"
  ],
  "objective": [
   "Descobrir interesses em comum e sugerir uma atividade.",
   "Find shared interests and suggest an activity."
  ],
  "rows": [
   [
    "f-like-music",
    "I like music.",
    "Me gusta la música.",
    "Eu gosto de música.",
    "Likes: like + noun",
    "Diga que você gosta de música.",
    "Say that you like music.",
    "Você gosta de música. Diga isso a um amigo.",
    "You like music. Tell a friend.",
    "Na revisão, Você gosta de música. Diga isso a um amigo.",
    "In the review, You like music. Tell a friend."
   ],
   [
    "f-dont-like",
    "I don't like football.",
    "No me gusta el fútbol.",
    "Eu não gosto de futebol.",
    "Dislikes: don't like",
    "Diga que não gosta de futebol.",
    "Say that you don't like football.",
    "Você não gosta de futebol. Diga isso a um amigo.",
    "You do not like football. Tell a friend.",
    "Na revisão, Você não gosta de futebol. Diga isso a um amigo.",
    "In the review, You do not like football. Tell a friend."
   ],
   [
    "f-love-dancing",
    "She loves dancing.",
    "A ella le encanta bailar.",
    "Ela adora dançar.",
    "Likes: love + -ing",
    "Diga que ela adora dançar.",
    "Say that she loves dancing.",
    "Ana adora dançar. Diga o que ela adora fazer.",
    "Ana loves dancing. Say what she loves doing.",
    "Na revisão, Ana adora dançar. Diga o que ela adora fazer.",
    "In the review, Ana loves dancing. Say what she loves doing."
   ],
   [
    "f-hate-early",
    "He hates getting up early.",
    "Odia madrugar.",
    "Ele odeia acordar cedo.",
    "Dislikes: hate + -ing",
    "Diga que ele odeia acordar cedo.",
    "Say that he hates getting up early.",
    "Leo odeia acordar cedo. Diga o que ele não suporta.",
    "Leo hates getting up early. Say what he cannot stand.",
    "Na revisão, Leo odeia acordar cedo. Diga o que ele não suporta.",
    "In the review, Leo hates getting up early. Say what he cannot stand."
   ],
   [
    "f-do-you-like",
    "Do you like hiking?",
    "¿Te gusta hacer senderismo?",
    "Você gosta de fazer trilhas?",
    "Question: do you like...?",
    "Pergunte se a pessoa gosta de fazer trilhas.",
    "Ask whether the person likes hiking.",
    "Você quer convidar um amigo para uma trilha. Pergunte se ele gosta de fazer trilhas.",
    "You want to invite a friend on a hike. Ask whether they like hiking.",
    "Na revisão, Você quer convidar um amigo para uma trilha. Pergunte se ele gosta de fazer trilhas.",
    "In the review, You want to invite a friend on a hike. Ask whether they like hiking."
   ],
   [
    "f-free-time",
    "What do you like to do in your free time?",
    "¿Qué te gusta hacer en tu tiempo libre?",
    "O que você gosta de fazer no tempo livre?",
    "Open question: free time",
    "Pergunte o que a pessoa gosta de fazer no tempo livre.",
    "Ask what the person likes to do in their free time.",
    "Você conhece um vizinho. Pergunte o que ele gosta de fazer no tempo livre.",
    "You meet a neighbour. Ask what they like doing in their free time.",
    "Na revisão, Você conhece um vizinho. Pergunte o que ele gosta de fazer no tempo livre.",
    "In the review, You meet a neighbour. Ask what they like doing in their free time."
   ],
   [
    "f-prefer",
    "I prefer tea to coffee.",
    "Prefiero el té al café.",
    "Eu prefiro chá a café.",
    "Preference: prefer",
    "Diga que prefere chá a café.",
    "Say that you prefer tea to coffee.",
    "Você prefere chá a café. Diga sua preferência.",
    "You prefer tea to coffee. State your preference.",
    "Na revisão, Você prefere chá a café. Diga sua preferência.",
    "In the review, You prefer tea to coffee. State your preference."
   ],
   [
    "f-me-too",
    "Me too!",
    "¡A mí también!",
    "Eu também!",
    "Agreeing: me too",
    "Concorde com alguém que gosta de música.",
    "Agree with someone who likes music.",
    "Seu amigo diz que gosta de caminhar. Você também gosta. Responda concordando brevemente.",
    "Your friend says they like walking. So do you. Give a brief reply agreeing with them.",
    "Na revisão, Seu amigo diz que gosta de caminhar. Você também gosta. Responda concordando brevemente.",
    "In the review, Your friend says they like walking. So do you. Give a brief reply agreeing with them."
   ],
   [
    "f-favourite",
    "My favourite sport is basketball.",
    "Mi deporte favorito es el baloncesto.",
    "Meu esporte favorito é o basquete.",
    "Favourite: sport",
    "Diga qual é seu esporte favorito: basquete.",
    "Say your favourite sport: basketball.",
    "Imagine que seu esporte favorito é basquete. Diga qual é seu esporte favorito.",
    "Imagine basketball is your favourite sport. Say what your favourite sport is.",
    "Na revisão, Imagine que seu esporte favorito é basquete. Diga qual é seu esporte favorito.",
    "In the review, Imagine basketball is your favourite sport. Say what your favourite sport is."
   ]
  ]
 },
 {
  "id": "forest.now",
  "title": [
   "O que está acontecendo",
   "What is happening"
  ],
  "objective": [
   "Comparar o que acontece agora com a rotina.",
   "Compare what is happening now with the routine."
  ],
  "rows": [
   [
    "f-reading",
    "I'm reading a book right now.",
    "Ahora estoy leyendo un libro.",
    "Agora estou lendo um livro.",
    "Now: present continuous",
    "Diga que está lendo um livro agora.",
    "Say that you are reading a book right now.",
    "Um amigo pergunta o que você está fazendo agora. Você está lendo um livro. Responda.",
    "A friend asks what you are doing now. You are reading a book. Answer.",
    "Na revisão, Um amigo pergunta o que você está fazendo agora. Você está lendo um livro. Responda.",
    "In the review, A friend asks what you are doing now. You are reading a book. Answer."
   ],
   [
    "f-wearing",
    "She's wearing a red coat.",
    "Ella lleva un abrigo rojo.",
    "Ela está de casaco vermelho.",
    "Now: wearing",
    "Diga que ela está com um casaco vermelho.",
    "Say that she is wearing a red coat.",
    "Ana está usando um casaco vermelho. Descreva o que ela está vestindo.",
    "Ana is wearing a red coat. Describe what she is wearing.",
    "Na revisão, Ana está usando um casaco vermelho. Descreva o que ela está vestindo.",
    "In the review, Ana is wearing a red coat. Describe what she is wearing."
   ],
   [
    "f-walking",
    "They're walking in the park.",
    "Están caminando por el parque.",
    "Eles estão caminhando no parque.",
    "Now: they're walking",
    "Diga que eles estão caminhando no parque.",
    "Say that they are walking in the park.",
    "Duas pessoas estão caminhando no parque. Diga o que elas estão fazendo.",
    "Two people are walking in the park. Say what they are doing.",
    "Na revisão, Duas pessoas estão caminhando no parque. Diga o que elas estão fazendo.",
    "In the review, Two people are walking in the park. Say what they are doing."
   ],
   [
    "f-what-doing",
    "What are you doing?",
    "¿Qué estás haciendo?",
    "O que você está fazendo?",
    "Question: what are you doing?",
    "Pergunte o que a pessoa está fazendo.",
    "Ask what the person is doing.",
    "Atenda uma chamada e pergunte o que o amigo faz agora.",
    "Answer a call and ask what your friend is doing now.",
    "Complete a pergunta da chamada.",
    "Complete the call question."
   ],
   [
    "f-sitting",
    "He's sitting under a tree.",
    "Está sentado bajo un árbol.",
    "Ele está sentado debaixo de uma árvore.",
    "Now: sitting",
    "Diga que ele está sentado debaixo de uma árvore.",
    "Say that he is sitting under a tree.",
    "Leo está sentado debaixo de uma árvore. Diga onde ele está sentado.",
    "Leo is sitting under a tree. Say where he is sitting.",
    "Na revisão, Leo está sentado debaixo de uma árvore. Diga onde ele está sentado.",
    "In the review, Leo is sitting under a tree. Say where he is sitting."
   ],
   [
    "f-contrast",
    "Usually I work, but today I'm at the park.",
    "Normalmente trabajo, pero hoy estoy en el parque.",
    "Normalmente trabalho, mas hoje estou no parque.",
    "Habit versus now",
    "Compare seu hábito com o que faz hoje.",
    "Contrast your habit with what you do today.",
    "Você normalmente trabalha, mas hoje está no parque. Explique essa diferença.",
    "You usually work, but today you are at the park. Explain this contrast.",
    "Na revisão, Você normalmente trabalha, mas hoje está no parque. Explique essa diferença.",
    "In the review, You usually work, but today you are at the park. Explain this contrast."
   ],
   [
    "f-waiting",
    "I'm waiting for the bus.",
    "Estoy esperando el autobús.",
    "Estou esperando o ônibus.",
    "Now: waiting",
    "Diga que está esperando o ônibus.",
    "Say that you are waiting for the bus.",
    "Você está esperando o ônibus. Explique o que está fazendo agora.",
    "You are waiting for the bus. Explain what you are doing now.",
    "Na revisão, Você está esperando o ônibus. Explique o que está fazendo agora.",
    "In the review, You are waiting for the bus. Explain what you are doing now."
   ],
   [
    "f-not-running",
    "She isn't running; she's walking.",
    "No está corriendo; está caminando.",
    "Ela não está correndo; está caminhando.",
    "Correcting what is happening",
    "Corrija: ela não corre, ela caminha.",
    "Correct it: she isn't running, she is walking.",
    "Ana não está correndo: está caminhando. Corrija a informação sobre o que ela está fazendo.",
    "Ana is not running: she is walking. Correct the information about what she is doing.",
    "Na revisão, Ana não está correndo: está caminhando. Corrija a informação sobre o que ela está fazendo.",
    "In the review, Ana is not running: she is walking. Correct the information about what she is doing."
   ]
  ]
 },
 {
  "id": "forest.weather",
  "title": [
   "Clima, estações e roupas",
   "Weather, seasons and clothes"
  ],
  "objective": [
   "Entender uma previsão e escolher roupa e atividade.",
   "Understand a forecast and choose clothes and an activity."
  ],
  "rows": [
   [
    "f-sunny",
    "It's sunny today.",
    "Hoy hace sol.",
    "Hoje está ensolarado.",
    "Weather: sunny",
    "Diga que hoje está ensolarado.",
    "Say that it's sunny today.",
    "Hoje está ensolarado. Diga como está o tempo.",
    "Today is sunny. Describe the weather.",
    "Na revisão, Hoje está ensolarado. Diga como está o tempo.",
    "In the review, Today is sunny. Describe the weather."
   ],
   [
    "f-raining",
    "It's raining.",
    "Está lloviendo.",
    "Está chovendo.",
    "Weather: raining",
    "Diga que está chovendo.",
    "Say that it's raining.",
    "Está chovendo agora. Avise um amigo sobre o tempo.",
    "It is raining now. Tell a friend about the weather.",
    "Na revisão, Está chovendo agora. Avise um amigo sobre o tempo.",
    "In the review, It is raining now. Tell a friend about the weather."
   ],
   [
    "f-cold-windy",
    "It's cold and windy.",
    "Hace frío y viento.",
    "Está frio e ventoso.",
    "Weather: cold and windy",
    "Diga que está frio e ventoso.",
    "Say that it's cold and windy.",
    "Está frio e ventando. Descreva o tempo para quem vai sair.",
    "It is cold and windy. Describe the weather to someone going out.",
    "Na revisão, Está frio e ventando. Descreva o tempo para quem vai sair.",
    "In the review, It is cold and windy. Describe the weather to someone going out."
   ],
   [
    "f-what-weather",
    "What's the weather like?",
    "¿Qué tiempo hace?",
    "Como está o tempo?",
    "Question: weather",
    "Pergunte como está o tempo.",
    "Ask what the weather is like.",
    "Você vai sair, mas não sabe como está o tempo. Pergunte a um amigo.",
    "You are going out but do not know what the weather is like. Ask a friend.",
    "Na revisão, Você vai sair, mas não sabe como está o tempo. Pergunte a um amigo.",
    "In the review, You are going out but do not know what the weather is like. Ask a friend."
   ],
   [
    "f-summer",
    "It's warm in summer.",
    "En verano hace calor.",
    "No verão é quente.",
    "Seasons: summer",
    "Diga que o verão é quente.",
    "Say that it's warm in summer.",
    "No verão faz calor. Diga como é o tempo nessa estação.",
    "It is hot in summer. Describe that season's weather.",
    "Na revisão, No verão faz calor. Diga como é o tempo nessa estação.",
    "In the review, It is hot in summer. Describe that season's weather."
   ],
   [
    "f-umbrella",
    "Take an umbrella.",
    "Lleva un paraguas.",
    "Leve um guarda-chuva.",
    "Advice: take an umbrella",
    "Aconselhe levar um guarda-chuva.",
    "Advise taking an umbrella.",
    "Vai chover e seu amigo precisa sair. Aconselhe que leve um guarda-chuva.",
    "Rain is expected and your friend needs to leave. Advise them to take an umbrella.",
    "Na revisão, Vai chover e seu amigo precisa sair. Aconselhe que leve um guarda-chuva.",
    "In the review, Rain is expected and your friend needs to leave. Advise them to take an umbrella."
   ],
   [
    "f-raincoat",
    "I wear a raincoat when it rains.",
    "Llevo impermeable cuando llueve.",
    "Eu uso capa de chuva quando chove.",
    "Clothes for weather",
    "Diga o que você veste quando chove.",
    "Say what you wear when it rains.",
    "Você usa capa de chuva quando chove. Informe esse hábito.",
    "You wear a raincoat when it rains. State that habit.",
    "Na revisão, Você usa capa de chuva quando chove. Informe esse hábito.",
    "In the review, You wear a raincoat when it rains. State that habit."
   ],
   [
    "f-snow",
    "It's snowy in winter.",
    "En invierno nieva.",
    "No inverno neva.",
    "Seasons: winter",
    "Diga que neva no inverno.",
    "Say that it's snowy in winter.",
    "No inverno neva. Diga como é o tempo no inverno.",
    "It snows in winter. Describe the weather in winter.",
    "Na revisão, No inverno neva. Diga como é o tempo no inverno.",
    "In the review, It snows in winter. Describe the weather in winter."
   ]
  ]
 },
 {
  "id": "forest.pronunciation",
  "title": [
   "Terminações do presente e compreensão rápida",
   "Present endings and fast listening"
  ],
  "objective": [
   "Ouvir e repetir terminações de forma inteligível.",
   "Hear and repeat endings clearly."
  ],
  "rows": [
   [
    "f-s-sound",
    "She walks to work.",
    "",
    "Ela anda até o trabalho.",
    "Final -s as /s/",
    "Ouça e repita: o final de 'walks'.",
    "Listen and repeat the ending of 'walks'.",
    "Diga que ela vai a pé ao trabalho.",
    "Say she walks to work.",
    "Descreva como ela vai ao trabalho: a pé.",
    "Describe how she gets to work: on foot."
   ],
   [
    "f-z-sound",
    "He studies at night.",
    "",
    "Ele estuda à noite.",
    "Final -s as /z/",
    "Ouça e repita: o final de 'studies'.",
    "Listen and repeat the ending of 'studies'.",
    "Diferencie 'study' de 'studies'.",
    "Tell 'study' from 'studies'.",
    "Escolha a forma ouvida.",
    "Choose the form you heard."
   ],
   [
    "f-iz-sound",
    "She watches the film.",
    "",
    "Ela assiste ao filme.",
    "Final -es as /ɪz/",
    "Ouça e repita: o final de 'watches'.",
    "Listen and repeat the ending of 'watches'.",
    "Diferencie 'watch' de 'watches'.",
    "Tell 'watch' from 'watches'.",
    "Escolha a forma ouvida.",
    "Choose the form you heard."
   ],
   [
    "f-contraction",
    "I don't like rain.",
    "",
    "Eu não gosto de chuva.",
    "Contraction: don't",
    "Ouça e repita 'don't' sem separar as palavras.",
    "Listen and repeat 'don't' without splitting the words.",
    "Responda a uma frase rápida com contração.",
    "Answer a quick sentence with a contraction.",
    "Escolha a frase ouvida.",
    "Choose the sentence you heard."
   ],
   [
    "f-does-weak",
    "What does he do?",
    "",
    "O que ele faz?",
    "Weak form: does",
    "Ouça e repita: 'does' fraco, sem destaque.",
    "Listen and repeat: a weak 'does', not stressed.",
    "Ouça uma pergunta rápida e repita com ritmo natural.",
    "Hear a quick question and repeat with natural rhythm.",
    "Escolha a pergunta ouvida.",
    "Choose the question you heard."
   ],
   [
    "f-teen-ty",
    "I'm thirteen, not thirty.",
    "",
    "Tenho treze, não trinta.",
    "Numbers: -teen vs -ty",
    "Ouça e repita: thirteen e thirty.",
    "Listen and repeat: thirteen and thirty.",
    "Corrija a idade: você tem treze anos, não trinta.",
    "Correct the age: you are thirteen, not thirty.",
    "Diga que tem treze anos, não trinta.",
    "Say you are thirteen, not thirty."
   ],
   [
    "f-fifteen-fifty",
    "It costs fifteen, not fifty.",
    "",
    "Custa quinze, não cinquenta.",
    "Numbers: fifteen vs fifty",
    "Ouça e repita: fifteen e fifty.",
    "Listen and repeat: fifteen and fifty.",
    "Corrija o preço: custa quinze, não cinquenta.",
    "Correct the price: it costs fifteen, not fifty.",
    "Informe que custa quinze, não cinquenta.",
    "Say it costs fifteen, not fifty."
   ]
  ]
 },
 {
  "id": "forest.reflexive",
  "title": [
   "Verbos reflexivos na rotina",
   "Reflexive verbs in the routine"
  ],
  "objective": [
   "Explicar diferenças entre duas rotinas, com horários.",
   "Explain differences between two routines, with times."
  ],
  "rows": [
   [
    "f-r-levanto",
    "I get up at seven.",
    "Me levanto a las siete.",
    "Eu me levanto às sete.",
    "Reflexive: me levanto",
    "Diga a que horas você se levanta (sete).",
    "Say what time you get up (seven).",
    "Você se levanta às sete. Diga a que horas se levanta.",
    "You get up at seven. State what time you get up.",
    "Na revisão, Você se levanta às sete. Diga a que horas se levanta.",
    "In the review, You get up at seven. State what time you get up."
   ],
   [
    "f-r-ducha",
    "She showers in the morning.",
    "Ella se ducha por la mañana.",
    "Ela toma banho de manhã.",
    "Reflexive: se ducha",
    "Diga que ela se ducha de manhã.",
    "Say that she showers in the morning.",
    "Ana toma banho de manhã. Diga quando ela toma banho.",
    "Ana showers in the morning. Say when she showers.",
    "Na revisão, Ana toma banho de manhã. Diga quando ela toma banho.",
    "In the review, Ana showers in the morning. Say when she showers."
   ],
   [
    "f-r-acostamos",
    "We go to bed early.",
    "Nos acostamos temprano.",
    "Nós nos deitamos cedo.",
    "Reflexive: nos acostamos",
    "Diga que vocês se deitam cedo.",
    "Say that you go to bed early.",
    "Você e sua família se deitam cedo. Fale pelo grupo.",
    "You and your family go to bed early. Speak for the group.",
    "Na revisão, Você e sua família se deitam cedo. Fale pelo grupo.",
    "In the review, You and your family go to bed early. Speak for the group."
   ],
   [
    "f-r-infinitivo",
    "I want to shower now.",
    "Quiero ducharme ahora.",
    "Quero tomar banho agora.",
    "Reflexive with infinitive: ducharme",
    "Diga que quer tomar banho agora.",
    "Say that you want to shower now.",
    "Você quer tomar banho agora. Diga o que quer fazer.",
    "You want to shower now. Say what you want to do.",
    "Na revisão, Você quer tomar banho agora. Diga o que quer fazer.",
    "In the review, You want to shower now. Say what you want to do."
   ],
   [
    "f-r-pregunta",
    "What time do you go to bed?",
    "¿A qué hora te acuestas?",
    "A que horas você se deita?",
    "Reflexive question: te acuestas",
    "Pergunte a que horas a pessoa se deita.",
    "Ask what time the person goes to bed.",
    "Você não sabe a hora em que seu colega se deita. Pergunte a ele.",
    "You do not know when your colleague goes to bed. Ask them.",
    "Na revisão, Você não sabe a hora em que seu colega se deita. Pergunte a ele.",
    "In the review, You do not know when your colleague goes to bed. Ask them."
   ],
   [
    "f-r-nunca",
    "He never gets up late.",
    "Él nunca se levanta tarde.",
    "Ele nunca se levanta tarde.",
    "Reflexive with never",
    "Diga que ele nunca se levanta tarde.",
    "Say that he never gets up late.",
    "Leo nunca se levanta tarde. Diga esse hábito dele.",
    "Leo never gets up late. Describe his habit.",
    "Na revisão, Leo nunca se levanta tarde. Diga esse hábito dele.",
    "In the review, Leo never gets up late. Describe his habit."
   ],
   [
    "f-r-despiertan",
    "They wake up at six.",
    "Se despiertan a las seis.",
    "Eles acordam às seis.",
    "Reflexive plural: se despiertan",
    "Diga que eles acordam às seis.",
    "Say that they wake up at six.",
    "Os vizinhos acordam às seis. Informe a hora em que eles acordam.",
    "The neighbours wake up at six. Say when they wake up.",
    "Na revisão, Os vizinhos acordam às seis. Informe a hora em que eles acordam.",
    "In the review, The neighbours wake up at six. Say when they wake up."
   ],
   [
    "f-r-diferencia",
    "I get up at seven, but she gets up at six.",
    "Yo me levanto a las siete, pero ella se levanta a las seis.",
    "Eu me levanto às sete, mas ela se levanta às seis.",
    "Contrasting two routines",
    "Compare duas rotinas com horários diferentes.",
    "Compare two routines with different times.",
    "Você se levanta às sete, mas Ana se levanta às seis. Compare os dois horários.",
    "You get up at seven, but Ana gets up at six. Compare the two times.",
    "Na revisão, Você se levanta às sete, mas Ana se levanta às seis. Compare os dois horários.",
    "In the review, You get up at seven, but Ana gets up at six. Compare the two times."
   ]
  ]
 },
 {
  "id": "forest.schedule",
  "title": [
   "Agenda e leitura de avisos",
   "Schedules and reading notices"
  ],
  "objective": [
   "Ler uma agenda, ouvir uma mudança e transmiti-la.",
   "Read a schedule, hear a change and pass it on."
  ],
  "rows": [
   [
    "f-first-then",
    "First, I study; then, I go to the park.",
    "Primero estudio; luego voy al parque.",
    "Primeiro estudo; depois vou ao parque.",
    "Sequence: first, then",
    "Conte seu plano em duas etapas.",
    "Tell your plan in two steps.",
    "Seu plano é estudar primeiro e depois ir ao parque. Diga a ordem das ações.",
    "Your plan is to study first and then go to the park. State the order.",
    "Na revisão, Seu plano é estudar primeiro e depois ir ao parque. Diga a ordem das ações.",
    "In the review, Your plan is to study first and then go to the park. State the order."
   ],
   [
    "f-opens",
    "The park opens at nine.",
    "El parque abre a las nueve.",
    "O parque abre às nove.",
    "Reading a notice: opening time",
    "Leia o aviso: o parque abre às nove.",
    "Read the notice: the park opens at nine.",
    "O parque abre às nove. Informe a hora de abertura.",
    "The park opens at nine. State its opening time.",
    "Na revisão, O parque abre às nove. Informe a hora de abertura.",
    "In the review, The park opens at nine. State its opening time."
   ],
   [
    "f-not-four",
    "The meeting is at three, not four.",
    "La reunión es a las tres, no a las cuatro.",
    "A reunião é às três, não às quatro.",
    "Correcting a time",
    "Corrija: a reunião é às três.",
    "Correct it: the meeting is at three.",
    "Seu colega acha que a reunião é às quatro, mas é às três. Corrija a hora.",
    "Your colleague thinks the meeting is at four, but it is at three. Correct the time.",
    "Na revisão, Seu colega acha que a reunião é às quatro, mas é às três. Corrija a hora.",
    "In the review, Your colleague thinks the meeting is at four, but it is at three. Correct the time."
   ],
   [
    "f-class-starts",
    "The class starts at half past two.",
    "La clase empieza a las dos y media.",
    "A aula começa às duas e meia.",
    "Schedule: class start",
    "Diga que a aula começa às duas e meia.",
    "Say that the class starts at half past two.",
    "A aula começa às duas e meia. Informe o horário de início.",
    "Class starts at half past two. State the starting time.",
    "Na revisão, A aula começa às duas e meia. Informe o horário de início.",
    "In the review, Class starts at half past two. State the starting time."
   ],
   [
    "f-now-friday",
    "The visit is now on Friday.",
    "La visita es ahora el viernes.",
    "A visita agora é na sexta.",
    "Change: now on Friday",
    "Anuncie que a visita mudou para sexta.",
    "Announce that the visit moved to Friday.",
    "A visita mudou de dia e agora é na sexta-feira. Informe a mudança.",
    "The visit has moved to Friday. State the change.",
    "Na revisão, A visita mudou de dia e agora é na sexta-feira. Informe a mudança.",
    "In the review, The visit has moved to Friday. State the change."
   ],
   [
    "f-tell-ana",
    "Ana, the lesson is at five now.",
    "Ana, la clase es ahora a las cinco.",
    "Ana, a aula agora é às cinco.",
    "Passing on a change",
    "Avise Ana da nova hora da aula.",
    "Tell Ana the new lesson time.",
    "A aula de Ana mudou de horário e agora é às cinco. Fale diretamente com Ana e avise.",
    "Ana's class has moved to five. Address Ana directly and tell her.",
    "Na revisão, A aula de Ana mudou de horário e agora é às cinco. Fale diretamente com Ana e avise.",
    "In the review, Ana's class has moved to five. Address Ana directly and tell her."
   ],
   [
    "f-finish",
    "What time does it finish?",
    "¿A qué hora termina?",
    "A que horas termina?",
    "Question: finishing time",
    "Pergunte a que horas termina.",
    "Ask what time it finishes.",
    "Você não sabe a que horas a atividade termina. Pergunte a hora de término.",
    "You do not know what time the activity ends. Ask when it finishes.",
    "Na revisão, Você não sabe a que horas a atividade termina. Pergunte a hora de término.",
    "In the review, You do not know what time the activity ends. Ask when it finishes."
   ],
   [
    "f-order",
    "First breakfast, then work, and finally lunch.",
    "Primero el desayuno, luego el trabajo y por último el almuerzo.",
    "Primeiro o café da manhã, depois o trabalho e por fim o almoço.",
    "Sequence: first, then, finally",
    "Conte a ordem do dia com três etapas.",
    "Tell the order of the day in three steps.",
    "As três ações do seu dia são, nesta ordem: café da manhã, trabalho e almoço. Conte a sequência.",
    "Your three activities in order are breakfast, work and lunch. Describe the sequence.",
    "Na revisão, As três ações do seu dia são, nesta ordem: café da manhã, trabalho e almoço. Conte a sequência.",
    "In the review, Your three activities in order are breakfast, work and lunch. Describe the sequence."
   ]
  ]
 }
];
export const forestPhaseIds=(variant:TargetLocale)=>forestBanks.filter(b=>variant.startsWith("es")?b.id!=="forest.pronunciation":b.id!=="forest.reflexive").map(b=>b.id);
