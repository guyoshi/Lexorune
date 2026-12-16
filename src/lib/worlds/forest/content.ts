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
    "Um colega pergunta seu horário de despertar; responda sete.",
    "A classmate asks when you wake up; answer seven.",
    "Em uma ficha de rotina, registre o horário de acordar.",
    "On a routine form, record your wake-up time."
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
    "Uma amiga pergunta quando você começa o dia de trabalho; responda nove.",
    "A friend asks when your work day starts; answer nine.",
    "Na ficha de rotina, anote o horário de ir ao trabalho.",
    "On the routine form, note your time for going to work."
   ],
   [
    "f-study",
    "I study in the afternoon.",
    "Estudio por la tarde.",
    "Eu estudo à tarde.",
    "Routine: studying in the afternoon",
    "Diga que você estuda à tarde.",
    "Say that you study in the afternoon.",
    "Um professor pergunta quando você estuda; responda à tarde.",
    "A teacher asks when you study; answer in the afternoon.",
    "Na ficha, registre o período de estudo.",
    "On the form, record your study time of day."
   ],
   [
    "f-lunch",
    "I eat lunch at one.",
    "Como a la una.",
    "Eu almoço à uma.",
    "Routine: lunch at one",
    "Diga a que horas você almoça (uma hora).",
    "Say when you eat lunch (one o'clock).",
    "Um colega convida para almoçar; explique que seu almoço é à uma.",
    "A colleague invites you; explain your lunch is at one.",
    "Anote o horário do almoço na ficha.",
    "Note your lunch time on the form."
   ],
   [
    "f-dont-night",
    "I don't work at night.",
    "No trabajo por la noche.",
    "Eu não trabalho à noite.",
    "Negative routine: not working at night",
    "Diga que você não trabalha à noite.",
    "Say that you don't work at night.",
    "Alguém oferece um turno noturno; recuse explicando sua rotina.",
    "Someone offers a night shift; decline and explain your routine.",
    "Na ficha, marque o que você não faz à noite.",
    "On the form, mark what you don't do at night."
   ],
   [
    "f-home",
    "I go home in the evening.",
    "Vuelvo a casa por la noche.",
    "Eu volto para casa à noite.",
    "Routine: going home in the evening",
    "Diga quando você volta para casa (à noite).",
    "Say when you go home (in the evening).",
    "Uma amiga pergunta quando você volta; responda à noite.",
    "A friend asks when you come back; answer in the evening.",
    "Registre quando termina o dia fora de casa.",
    "Record when your day away from home ends."
   ],
   [
    "f-shower",
    "I take a shower in the morning.",
    "Me ducho por la mañana.",
    "Eu tomo banho de manhã.",
    "Routine: showering in the morning",
    "Diga que você toma banho de manhã.",
    "Say that you take a shower in the morning.",
    "Em uma pousada, explique quando usa o chuveiro.",
    "At a guesthouse, explain when you use the shower.",
    "Na ficha de hábitos, anote o banho.",
    "On the habits form, note your shower time."
   ],
   [
    "f-bed",
    "I go to bed at ten.",
    "Me acuesto a las diez.",
    "Eu vou dormir às dez.",
    "Routine: going to bed at ten",
    "Diga a que horas você vai dormir (dez).",
    "Say when you go to bed (ten).",
    "Um colega pergunta até que horas você fica acordado; responda dez.",
    "A roommate asks how late you stay up; answer ten.",
    "Na ficha, registre a hora de dormir.",
    "On the form, record your bedtime."
   ],
   [
    "f-sequence",
    "First I eat, then I study.",
    "Primero como y luego estudio.",
    "Primeiro eu como, depois estudo.",
    "Sequence words: first, then",
    "Conte duas ações em ordem: comer e estudar.",
    "Tell two actions in order: eating and studying.",
    "Explique a um colega sua ordem de tarefas depois do almoço.",
    "Explain your order of tasks after lunch to a colleague.",
    "Complete o plano do dia com duas ações em sequência.",
    "Complete the day plan with two actions in sequence."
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
    "Descreva a rotina de Ana para um visitante.",
    "Describe Ana's routine to a visitor.",
    "Na ficha da equipe, anote quando Ana começa.",
    "On the team sheet, note when Ana starts."
   ],
   [
    "f3-school",
    "He goes to school at eight.",
    "Él va a la escuela a las ocho.",
    "Ele vai para a escola às oito.",
    "Third person: he goes to school",
    "Diga que ele vai à escola às oito.",
    "Say that he goes to school at eight.",
    "Um vizinho pergunta pelo filho; informe o horário da escola.",
    "A neighbour asks about the boy; give his school time.",
    "Complete a agenda do menino.",
    "Complete the boy's schedule."
   ],
   [
    "f3-no-milk",
    "She doesn't drink milk.",
    "Ella no toma leche.",
    "Ela não bebe leite.",
    "Third person negative: doesn't drink",
    "Diga que ela não bebe leite.",
    "Say that she doesn't drink milk.",
    "Em um café, avise o garçom sobre a escolha dela.",
    "At a café, tell the waiter about her choice.",
    "Na ficha de hábitos, registre o que ela não bebe.",
    "On the habits sheet, record what she doesn't drink."
   ],
   [
    "f3-bus",
    "He takes the bus.",
    "Él coge el autobús.",
    "Ele pega o ônibus.",
    "Third person: takes the bus",
    "Diga que ele pega o ônibus.",
    "Say that he takes the bus.",
    "Explique a um turista como seu colega chega ao trabalho.",
    "Explain to a tourist how your colleague gets to work.",
    "Anote o transporte dele na ficha.",
    "Note his transport on the sheet."
   ],
   [
    "f3-lunch",
    "She makes lunch at one.",
    "Ella prepara el almuerzo a la una.",
    "Ela faz o almoço à uma.",
    "Third person: makes lunch",
    "Diga que ela faz o almoço à uma.",
    "Say that she makes lunch at one.",
    "Diga a um convidado quando sai o almoço dela.",
    "Tell a guest when her lunch is ready.",
    "Registre a hora do almoço dela.",
    "Record her lunch time."
   ],
   [
    "f3-q-night",
    "Does he study at night?",
    "¿Estudia de noche?",
    "Ele estuda à noite?",
    "Question: does he...?",
    "Pergunte se ele estuda à noite.",
    "Ask whether he studies at night.",
    "Em uma entrevista rápida, pergunte sobre os hábitos dele.",
    "In a quick interview, ask about his habits.",
    "Complete a pergunta da entrevista.",
    "Complete the interview question."
   ],
   [
    "f3-answer",
    "Yes, he does. No, he doesn't.",
    "Sí, estudia. No, no estudia.",
    "Sim, ele estuda. Não, ele não estuda.",
    "Short answers: does / doesn't",
    "Responda sim e depois não, de forma curta.",
    "Answer yes and then no, in short form.",
    "Responda duas vezes a perguntas sobre a rotina dele.",
    "Answer two questions about his routine.",
    "Complete duas respostas curtas na ficha.",
    "Complete two short answers on the sheet."
   ],
   [
    "f3-q-what",
    "What does he do at night?",
    "¿Qué hace él por la noche?",
    "O que ele faz à noite?",
    "Open question: what does he do?",
    "Pergunte o que ele faz à noite.",
    "Ask what he does at night.",
    "Pergunte a uma vizinha sobre o vizinho.",
    "Ask a neighbour about the other neighbour.",
    "Complete a pergunta aberta.",
    "Complete the open question."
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
    "Um estranho pede as horas; responda sete e meia.",
    "A stranger asks the time; answer half past seven.",
    "Anote a hora ouvida em um compromisso.",
    "Note the time you heard for an appointment."
   ],
   [
    "f-quarter",
    "It's a quarter to nine.",
    "Son las nueve menos cuarto.",
    "São quinze para as nove.",
    "Telling time: quarter to",
    "Diga a hora: quinze para as nove.",
    "Say the time: a quarter to nine.",
    "Alguém pergunta se ainda dá tempo; informe a hora.",
    "Someone asks if there is still time; give the time.",
    "Complete o relógio da agenda.",
    "Complete the agenda clock."
   ],
   [
    "f-open",
    "What time does the shop open?",
    "¿A qué hora abre la tienda?",
    "A que horas a loja abre?",
    "Asking opening time",
    "Pergunte a que horas a loja abre.",
    "Ask what time the shop opens.",
    "Pergunte ao guarda do parque o horário de abertura.",
    "Ask the park keeper for opening time.",
    "Complete a pergunta sobre o horário.",
    "Complete the question about the time."
   ],
   [
    "f-day",
    "The meeting is on Monday.",
    "La reunión es el lunes.",
    "A reunião é na segunda-feira.",
    "Days: on Monday",
    "Diga que a reunião é na segunda.",
    "Say that the meeting is on Monday.",
    "Confirme o dia da reunião ao colega.",
    "Confirm the day of the meeting to a colleague.",
    "Anote o dia do compromisso.",
    "Note the day of the appointment."
   ],
   [
    "f-month",
    "My birthday is in May.",
    "Mi cumpleaños es en mayo.",
    "Meu aniversário é em maio.",
    "Months: in May",
    "Diga que seu aniversário é em maio.",
    "Say that your birthday is in May.",
    "Uma amiga anota aniversários; responda o seu mês.",
    "A friend is noting birthdays; answer your month.",
    "Registre o mês do aniversário.",
    "Record the birthday month."
   ],
   [
    "f-date",
    "It's the second of June.",
    "Es el dos de junio.",
    "É dois de junho.",
    "Dates: ordinal numbers",
    "Diga a data: dois de junho.",
    "Say the date: the second of June.",
    "Na recepção, confirme a data da reserva.",
    "At reception, confirm the date of the booking.",
    "Escreva a data em um formulário.",
    "Write the date on a form."
   ],
   [
    "f-appointment",
    "The appointment is at three thirty.",
    "La cita es a las tres y media.",
    "A consulta é às três e meia.",
    "Appointment time",
    "Diga o horário da consulta: três e meia.",
    "Say the appointment time: three thirty.",
    "Marque o compromisso com a recepcionista.",
    "Arrange the appointment with the receptionist.",
    "Anote o horário ouvido na agenda.",
    "Write the time you heard in the diary."
   ],
   [
    "f-tomorrow",
    "I have a meeting tomorrow.",
    "Tengo una reunión mañana.",
    "Tenho uma reunião amanhã.",
    "Tomorrow: a meeting",
    "Diga que tem uma reunião amanhã.",
    "Say that you have a meeting tomorrow.",
    "Recuse um convite explicando seu compromisso de amanhã.",
    "Decline an invitation by explaining tomorrow's meeting.",
    "Registre o compromisso de amanhã.",
    "Record tomorrow's appointment."
   ],
   [
    "f-price-number",
    "The ticket costs a hundred and twenty.",
    "El billete cuesta ciento veinte.",
    "O bilhete custa cento e vinte.",
    "Numbers: hundreds",
    "Diga o preço do bilhete: cento e vinte.",
    "Say the ticket price: a hundred and twenty.",
    "Informe o preço a um visitante.",
    "Tell the price to a visitor.",
    "Anote o valor ouvido.",
    "Note the amount you heard."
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
    "Responda a uma pesquisa sobre refeições.",
    "Answer a survey about meals.",
    "Marque 'sempre' na ficha.",
    "Mark 'always' on the form."
   ],
   [
    "f-usually",
    "She usually works on Monday.",
    "Ella normalmente trabaja los lunes.",
    "Ela geralmente trabalha às segundas.",
    "Frequency: usually",
    "Diga que ela geralmente trabalha na segunda.",
    "Say that she usually works on Monday.",
    "Explique o hábito dela a uma visita.",
    "Explain her habit to a visitor.",
    "Complete a frase de hábito na ficha.",
    "Complete the habit sentence on the sheet."
   ],
   [
    "f-never",
    "He never drinks coffee at night.",
    "Él nunca toma café por la noche.",
    "Ele nunca toma café à noite.",
    "Frequency: never",
    "Diga que ele nunca toma café à noite.",
    "Say that he never drinks coffee at night.",
    "Avise a garçonete sobre o hábito dele.",
    "Warn the waitress about his habit.",
    "Marque 'nunca' na ficha.",
    "Mark 'never' on the form."
   ],
   [
    "f-sometimes",
    "We sometimes study on Saturday.",
    "A veces estudiamos el sábado.",
    "Às vezes estudamos no sábado.",
    "Frequency: sometimes",
    "Diga que vocês às vezes estudam no sábado.",
    "Say that you sometimes study on Saturday.",
    "Responda a um colega que pergunta sobre o fim de semana.",
    "Answer a colleague asking about the weekend.",
    "Complete a ficha do grupo.",
    "Complete the group sheet."
   ],
   [
    "f-how-often",
    "How often do you study?",
    "¿Con qué frecuencia estudias?",
    "Com que frequência você estuda?",
    "Asking frequency",
    "Pergunte com que frequência a pessoa estuda.",
    "Ask how often the person studies.",
    "Entreviste um colega sobre seus hábitos.",
    "Interview a classmate about habits.",
    "Complete a pergunta da pesquisa.",
    "Complete the survey question."
   ],
   [
    "f-once",
    "Once a week.",
    "Una vez por semana.",
    "Uma vez por semana.",
    "Frequency: once a week",
    "Responda: uma vez por semana.",
    "Answer: once a week.",
    "Responda a quem pergunta com que frequência você corre.",
    "Answer someone asking how often you run.",
    "Anote a frequência na ficha.",
    "Note the frequency on the form."
   ],
   [
    "f-every-day",
    "I go to the park every day.",
    "Voy al parque todos los días.",
    "Eu vou ao parque todos os dias.",
    "Frequency: every day",
    "Diga que vai ao parque todos os dias.",
    "Say that you go to the park every day.",
    "Conte seu hábito ao guarda do parque.",
    "Tell the park keeper your habit.",
    "Escreva seu hábito diário.",
    "Write your daily habit."
   ],
   [
    "f-before",
    "I read before bed.",
    "Leo antes de dormir.",
    "Eu leio antes de dormir.",
    "Order words: before",
    "Diga que você lê antes de dormir.",
    "Say that you read before bed.",
    "Explique sua rotina noturna a uma amiga.",
    "Explain your night routine to a friend.",
    "Complete a rotina da noite.",
    "Complete the night routine."
   ],
   [
    "f-after",
    "After lunch, I walk.",
    "Después de comer, camino.",
    "Depois do almoço, eu caminho.",
    "Order words: after",
    "Diga que caminha depois do almoço.",
    "Say that you walk after lunch.",
    "Conte a um colega seu intervalo de almoço.",
    "Tell a colleague about your lunch break.",
    "Complete a rotina da tarde.",
    "Complete the afternoon routine."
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
    "Um colega pergunta o que você curte; responda música.",
    "A colleague asks what you enjoy; answer music.",
    "Complete uma lista de gostos.",
    "Complete a likes list."
   ],
   [
    "f-dont-like",
    "I don't like football.",
    "No me gusta el fútbol.",
    "Eu não gosto de futebol.",
    "Dislikes: don't like",
    "Diga que não gosta de futebol.",
    "Say that you don't like football.",
    "Recuse educadamente um convite para o jogo.",
    "Politely decline an invitation to the match.",
    "Marque um desgosto na lista.",
    "Mark a dislike on the list."
   ],
   [
    "f-love-dancing",
    "She loves dancing.",
    "A ella le encanta bailar.",
    "Ela adora dançar.",
    "Likes: love + -ing",
    "Diga que ela adora dançar.",
    "Say that she loves dancing.",
    "Sugira uma atividade para Ana à noite.",
    "Suggest an activity for Ana tonight.",
    "Complete a frase sobre o hobby dela.",
    "Complete the sentence about her hobby."
   ],
   [
    "f-hate-early",
    "He hates getting up early.",
    "Odia madrugar.",
    "Ele odeia acordar cedo.",
    "Dislikes: hate + -ing",
    "Diga que ele odeia acordar cedo.",
    "Say that he hates getting up early.",
    "Explique por que ele chega tarde às reuniões.",
    "Explain why he arrives late to meetings.",
    "Registre o que ele não suporta.",
    "Record what he can't stand."
   ],
   [
    "f-do-you-like",
    "Do you like hiking?",
    "¿Te gusta hacer senderismo?",
    "Você gosta de fazer trilhas?",
    "Question: do you like...?",
    "Pergunte se a pessoa gosta de fazer trilhas.",
    "Ask whether the person likes hiking.",
    "Convide alguém para uma caminhada perguntando antes.",
    "Ask before inviting someone for a hike.",
    "Complete a pergunta do convite.",
    "Complete the invitation question."
   ],
   [
    "f-free-time",
    "What do you like to do in your free time?",
    "¿Qué te gusta hacer en tu tiempo libre?",
    "O que você gosta de fazer no tempo livre?",
    "Open question: free time",
    "Pergunte o que a pessoa gosta de fazer no tempo livre.",
    "Ask what the person likes to do in their free time.",
    "Conheça um vizinho novo e puxe conversa.",
    "Meet a new neighbour and start a chat.",
    "Complete a pergunta de abertura.",
    "Complete the opening question."
   ],
   [
    "f-prefer",
    "I prefer tea to coffee.",
    "Prefiero el té al café.",
    "Eu prefiro chá a café.",
    "Preference: prefer",
    "Diga que prefere chá a café.",
    "Say that you prefer tea to coffee.",
    "Escolha a bebida em um café.",
    "Choose a drink at a café.",
    "Complete a frase de preferência.",
    "Complete the preference sentence."
   ],
   [
    "f-me-too",
    "Me too!",
    "¡A mí también!",
    "Eu também!",
    "Agreeing: me too",
    "Concorde com alguém que gosta de música.",
    "Agree with someone who likes music.",
    "Reaja a um colega que adora caminhar.",
    "React to a colleague who loves walking.",
    "Complete uma resposta de concordância.",
    "Complete an agreement reply."
   ],
   [
    "f-favourite",
    "My favourite sport is basketball.",
    "Mi deporte favorito es el baloncesto.",
    "Meu esporte favorito é o basquete.",
    "Favourite: sport",
    "Diga qual é seu esporte favorito: basquete.",
    "Say your favourite sport: basketball.",
    "Responda a uma pesquisa de lazer.",
    "Answer a leisure survey.",
    "Complete a ficha de favoritos.",
    "Complete the favourites sheet."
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
    "Um amigo liga e pergunta o que você faz; responda.",
    "A friend calls and asks what you're doing; answer.",
    "Descreva a imagem de agora.",
    "Describe the picture of right now."
   ],
   [
    "f-wearing",
    "She's wearing a red coat.",
    "Ella lleva un abrigo rojo.",
    "Ela está de casaco vermelho.",
    "Now: wearing",
    "Diga que ela está com um casaco vermelho.",
    "Say that she is wearing a red coat.",
    "Descreva uma pessoa no parque para um guarda.",
    "Describe a person in the park to a keeper.",
    "Complete a descrição da cena.",
    "Complete the scene description."
   ],
   [
    "f-walking",
    "They're walking in the park.",
    "Están caminando por el parque.",
    "Eles estão caminhando no parque.",
    "Now: they're walking",
    "Diga que eles estão caminhando no parque.",
    "Say that they are walking in the park.",
    "Conte a um amigo o que vê da janela.",
    "Tell a friend what you see from the window.",
    "Complete a frase da imagem.",
    "Complete the picture sentence."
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
    "Mostre a um visitante onde seu amigo está.",
    "Show a visitor where your friend is.",
    "Complete a frase da cena.",
    "Complete the scene sentence."
   ],
   [
    "f-contrast",
    "Usually I work, but today I'm at the park.",
    "Normalmente trabajo, pero hoy estoy en el parque.",
    "Normalmente trabalho, mas hoje estou no parque.",
    "Habit versus now",
    "Compare seu hábito com o que faz hoje.",
    "Contrast your habit with what you do today.",
    "Explique a um colega por que hoje é diferente.",
    "Explain to a colleague why today is different.",
    "Complete a comparação entre rotina e agora.",
    "Complete the comparison of routine and now."
   ],
   [
    "f-waiting",
    "I'm waiting for the bus.",
    "Estoy esperando el autobús.",
    "Estou esperando o ônibus.",
    "Now: waiting",
    "Diga que está esperando o ônibus.",
    "Say that you are waiting for the bus.",
    "Avise que vai se atrasar, explicando onde está.",
    "Warn that you'll be late and say where you are.",
    "Complete a mensagem de espera.",
    "Complete the waiting message."
   ],
   [
    "f-not-running",
    "She isn't running; she's walking.",
    "No está corriendo; está caminando.",
    "Ela não está correndo; está caminhando.",
    "Correcting what is happening",
    "Corrija: ela não corre, ela caminha.",
    "Correct it: she isn't running, she is walking.",
    "Corrija um colega que descreveu errado a cena.",
    "Correct a colleague who described the scene wrongly.",
    "Complete a correção da imagem.",
    "Complete the picture correction."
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
    "Responda a quem pergunta sobre o dia.",
    "Answer someone asking about the day.",
    "Complete a previsão.",
    "Complete the forecast."
   ],
   [
    "f-raining",
    "It's raining.",
    "Está lloviendo.",
    "Está chovendo.",
    "Weather: raining",
    "Diga que está chovendo.",
    "Say that it's raining.",
    "Avise um amigo sobre o tempo lá fora.",
    "Warn a friend about the weather outside.",
    "Complete a frase do clima.",
    "Complete the weather sentence."
   ],
   [
    "f-cold-windy",
    "It's cold and windy.",
    "Hace frío y viento.",
    "Está frio e ventoso.",
    "Weather: cold and windy",
    "Diga que está frio e ventoso.",
    "Say that it's cold and windy.",
    "Descreva o dia para quem vai sair.",
    "Describe the day to someone going out.",
    "Complete a previsão do dia.",
    "Complete the day's forecast."
   ],
   [
    "f-what-weather",
    "What's the weather like?",
    "¿Qué tiempo hace?",
    "Como está o tempo?",
    "Question: weather",
    "Pergunte como está o tempo.",
    "Ask what the weather is like.",
    "Ligue para um amigo antes de uma trilha.",
    "Call a friend before a hike.",
    "Complete a pergunta sobre o tempo.",
    "Complete the weather question."
   ],
   [
    "f-summer",
    "It's warm in summer.",
    "En verano hace calor.",
    "No verão é quente.",
    "Seasons: summer",
    "Diga que o verão é quente.",
    "Say that it's warm in summer.",
    "Fale do clima da sua região.",
    "Talk about the weather where you live.",
    "Complete a frase das estações.",
    "Complete the seasons sentence."
   ],
   [
    "f-umbrella",
    "Take an umbrella.",
    "Lleva un paraguas.",
    "Leve um guarda-chuva.",
    "Advice: take an umbrella",
    "Aconselhe levar um guarda-chuva.",
    "Advise taking an umbrella.",
    "Ajude um amigo a se preparar para a chuva.",
    "Help a friend get ready for the rain.",
    "Complete o conselho.",
    "Complete the advice."
   ],
   [
    "f-raincoat",
    "I wear a raincoat when it rains.",
    "Llevo impermeable cuando llueve.",
    "Eu uso capa de chuva quando chove.",
    "Clothes for weather",
    "Diga o que você veste quando chove.",
    "Say what you wear when it rains.",
    "Explique sua escolha de roupa a um colega.",
    "Explain your clothing choice to a colleague.",
    "Complete a lista de roupas.",
    "Complete the clothes list."
   ],
   [
    "f-snow",
    "It's snowy in winter.",
    "En invierno nieva.",
    "No inverno neva.",
    "Seasons: winter",
    "Diga que neva no inverno.",
    "Say that it's snowy in winter.",
    "Compare o inverno com o verão.",
    "Compare winter with summer.",
    "Complete a frase do inverno.",
    "Complete the winter sentence."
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
    "Diferencie 'walk' de 'walks' em uma frase curta.",
    "Tell 'walk' from 'walks' in a short sentence.",
    "Escolha a forma ouvida.",
    "Choose the form you heard."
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
    "Diferencie as idades ouvidas.",
    "Tell the ages you heard apart.",
    "Escolha o número ouvido.",
    "Choose the number you heard."
   ],
   [
    "f-fifteen-fifty",
    "It costs fifteen, not fifty.",
    "",
    "Custa quinze, não cinquenta.",
    "Numbers: fifteen vs fifty",
    "Ouça e repita: fifteen e fifty.",
    "Listen and repeat: fifteen and fifty.",
    "Confirme o preço ouvido.",
    "Confirm the price you heard.",
    "Escolha o preço ouvido.",
    "Choose the price you heard."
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
    "Responda a um colega que pergunta seu horário.",
    "Answer a colleague asking your time.",
    "Complete a rotina de manhã.",
    "Complete the morning routine."
   ],
   [
    "f-r-ducha",
    "She showers in the morning.",
    "Ella se ducha por la mañana.",
    "Ela toma banho de manhã.",
    "Reflexive: se ducha",
    "Diga que ela se ducha de manhã.",
    "Say that she showers in the morning.",
    "Explique a rotina dela a um visitante.",
    "Explain her routine to a visitor.",
    "Complete a frase sobre a rotina dela.",
    "Complete the sentence about her routine."
   ],
   [
    "f-r-acostamos",
    "We go to bed early.",
    "Nos acostamos temprano.",
    "Nós nos deitamos cedo.",
    "Reflexive: nos acostamos",
    "Diga que vocês se deitam cedo.",
    "Say that you go to bed early.",
    "Explique o hábito do grupo a uma amiga.",
    "Explain the group's habit to a friend.",
    "Complete a rotina do grupo.",
    "Complete the group's routine."
   ],
   [
    "f-r-infinitivo",
    "I want to shower now.",
    "Quiero ducharme ahora.",
    "Quero tomar banho agora.",
    "Reflexive with infinitive: ducharme",
    "Diga que quer tomar banho agora.",
    "Say that you want to shower now.",
    "Peça a vez no chuveiro de uma pousada.",
    "Ask for a turn in a guesthouse shower.",
    "Complete a frase com o verbo reflexivo.",
    "Complete the sentence with the reflexive verb."
   ],
   [
    "f-r-pregunta",
    "What time do you go to bed?",
    "¿A qué hora te acuestas?",
    "A que horas você se deita?",
    "Reflexive question: te acuestas",
    "Pergunte a que horas a pessoa se deita.",
    "Ask what time the person goes to bed.",
    "Compare rotinas com um colega.",
    "Compare routines with a colleague.",
    "Complete a pergunta sobre a rotina.",
    "Complete the routine question."
   ],
   [
    "f-r-nunca",
    "He never gets up late.",
    "Él nunca se levanta tarde.",
    "Ele nunca se levanta tarde.",
    "Reflexive with never",
    "Diga que ele nunca se levanta tarde.",
    "Say that he never gets up late.",
    "Compare o hábito dele com o seu.",
    "Compare his habit with yours.",
    "Complete a comparação de rotinas.",
    "Complete the routine comparison."
   ],
   [
    "f-r-despiertan",
    "They wake up at six.",
    "Se despiertan a las seis.",
    "Eles acordam às seis.",
    "Reflexive plural: se despiertan",
    "Diga que eles acordam às seis.",
    "Say that they wake up at six.",
    "Conte a um hóspede o horário dos vizinhos.",
    "Tell a guest the neighbours' time.",
    "Complete a frase da rotina deles.",
    "Complete their routine sentence."
   ],
   [
    "f-r-diferencia",
    "I get up at seven, but she gets up at six.",
    "Yo me levanto a las siete, pero ella se levanta a las seis.",
    "Eu me levanto às sete, mas ela se levanta às seis.",
    "Contrasting two routines",
    "Compare duas rotinas com horários diferentes.",
    "Compare two routines with different times.",
    "Explique a diferença a um amigo.",
    "Explain the difference to a friend.",
    "Complete a comparação com horários.",
    "Complete the comparison with times."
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
    "Organize a tarde de um colega.",
    "Organise a colleague's afternoon.",
    "Complete o plano da agenda.",
    "Complete the agenda plan."
   ],
   [
    "f-opens",
    "The park opens at nine.",
    "El parque abre a las nueve.",
    "O parque abre às nove.",
    "Reading a notice: opening time",
    "Leia o aviso: o parque abre às nove.",
    "Read the notice: the park opens at nine.",
    "Informe o horário do parque a um turista.",
    "Tell a tourist the park's opening time.",
    "Complete o aviso do portão.",
    "Complete the gate notice."
   ],
   [
    "f-not-four",
    "The meeting is at three, not four.",
    "La reunión es a las tres, no a las cuatro.",
    "A reunião é às três, não às quatro.",
    "Correcting a time",
    "Corrija: a reunião é às três.",
    "Correct it: the meeting is at three.",
    "Corrija a hora que um colega entendeu errado.",
    "Correct the time a colleague misunderstood.",
    "Complete a correção da agenda.",
    "Complete the agenda correction."
   ],
   [
    "f-class-starts",
    "The class starts at half past two.",
    "La clase empieza a las dos y media.",
    "A aula começa às duas e meia.",
    "Schedule: class start",
    "Diga que a aula começa às duas e meia.",
    "Say that the class starts at half past two.",
    "Avise um colega do horário da aula.",
    "Tell a classmate the class time.",
    "Registre o horário na agenda.",
    "Record the time in the diary."
   ],
   [
    "f-now-friday",
    "The visit is now on Friday.",
    "La visita es ahora el viernes.",
    "A visita agora é na sexta.",
    "Change: now on Friday",
    "Anuncie que a visita mudou para sexta.",
    "Announce that the visit moved to Friday.",
    "Ouça uma mudança e repasse a um colega.",
    "Hear a change and pass it on to a colleague.",
    "Atualize a agenda com a mudança.",
    "Update the diary with the change."
   ],
   [
    "f-tell-ana",
    "Ana, the lesson is at five now.",
    "Ana, la clase es ahora a las cinco.",
    "Ana, a aula agora é às cinco.",
    "Passing on a change",
    "Avise Ana da nova hora da aula.",
    "Tell Ana the new lesson time.",
    "Repasse o recado ouvido sem repetir a conversa inteira.",
    "Pass on the message you heard without repeating the whole conversation.",
    "Escreva o recado para Ana.",
    "Write the message for Ana."
   ],
   [
    "f-finish",
    "What time does it finish?",
    "¿A qué hora termina?",
    "A que horas termina?",
    "Question: finishing time",
    "Pergunte a que horas termina.",
    "Ask what time it finishes.",
    "Pergunte ao guarda do parque quando fecha a trilha.",
    "Ask the park keeper when the trail closes.",
    "Complete a pergunta sobre o fim.",
    "Complete the question about the end."
   ],
   [
    "f-order",
    "First breakfast, then work, and finally lunch.",
    "Primero el desayuno, luego el trabajo y por último el almuerzo.",
    "Primeiro o café da manhã, depois o trabalho e por fim o almoço.",
    "Sequence: first, then, finally",
    "Conte a ordem do dia com três etapas.",
    "Tell the order of the day in three steps.",
    "Explique o dia a um recém-chegado.",
    "Explain the day to a newcomer.",
    "Complete a agenda com três etapas.",
    "Complete the diary with three steps."
   ]
  ]
 }
];
export const forestPhaseIds=(variant:TargetLocale)=>forestBanks.filter(b=>variant.startsWith("es")?b.id!=="forest.pronunciation":b.id!=="forest.reflexive").map(b=>b.id);
