import {villageCoreExpressions} from "./natural-expressions.ts";
// World 2 editorial preview. Never an authority for progression, assessment or FSRS.
export type VillageLocale="en-GB"|"en-US"|"es-ES"|"es-MX";
type Pair=readonly [string,string];
type Example={target:string;pt:string;context:Pair};
type Phase={id:string;name:Pair;xy:readonly [number,number];en:readonly Example[];es:readonly Example[]};
const ex=(target:string,pt:string,contextPt:string,contextEn:string):Example=>({target,pt,context:[contextPt,contextEn]});
export const villagePhases:readonly Phase[]=[
{id:"village.identity",name:["Portão dos Vizinhos","Neighbours' Gate"],xy:[8.8,77.3],en:[ex("I'm from Brazil.","Sou do Brasil.","Apresente sua origem.","Introduce where you are from."),ex("She's twenty years old.","Ela tem vinte anos.","Apresente a idade de uma moradora fictícia.","Introduce a fictional resident's age."),ex("Are you a teacher?","Você é professor(a)?","Pergunte a profissão.","Ask about someone's job.")],es:[ex("Soy de Brasil.","Sou do Brasil.","Apresente sua origem.","Introduce where you are from."),ex("Tiene veinte años.","Ele/ela tem vinte anos.","Apresente a idade de uma pessoa.","Introduce someone's age."),ex("¿Eres profesor?","Você é professor?","Pergunte a profissão.","Ask about someone's job.")]},
{id:"village.alphabet",name:["Correio dos Nomes","Name Post Office"],xy:[16.4,59.7],en:[ex("How do you spell your name?","Como se soletra seu nome?","Confirme o nome para uma ficha.","Confirm a name for a form."),ex("My number is two, five, nine.","Meu número é dois, cinco, nove.","Dite um código fictício.","Dictate a fictional code."),ex("This is my email address.","Este é meu endereço de e-mail.","Indique o contato.","Point out your contact details.")],es:[ex("¿Cómo se escribe tu nombre?","Como se escreve seu nome?","Confirme o nome para uma ficha.","Confirm a name for a form."),ex("Mi número es dos, cinco, nueve.","Meu número é dois, cinco, nove.","Dite um código fictício.","Dictate a fictional code."),ex("¿Cuál es tu correo electrónico?","Qual é seu e-mail?","Pergunte o contato.","Ask for contact details.")]},
{id:"village.people",name:["Jardim das Famílias","Family Garden"],xy:[24.9,67.1],en:[ex("This is my sister.","Esta é minha irmã.","Apresente alguém da família.","Introduce a family member."),ex("I have a brother.","Tenho um irmão.","Fale da sua família fictícia.","Talk about your fictional family."),ex("That's Ana's dog.","Aquele é o cachorro da Ana.","Identifique o animal e seu dono.","Identify a pet and its owner.")],es:[ex("Esta es mi hermana.","Esta é minha irmã.","Apresente alguém da família.","Introduce a family member."),ex("Tengo un hermano.","Tenho um irmão.","Fale da sua família fictícia.","Talk about your fictional family."),ex("Ese es el perro de Ana.","Aquele é o cachorro da Ana.","Identifique o animal e seu dono.","Identify a pet and its owner.")]},
{id:"village.description",name:["Praça dos Retratos","Portrait Square"],xy:[35.4,54.2],en:[ex("He is tall.","Ele é alto.","Descreva um personagem.","Describe a character."),ex("She has brown hair.","Ela tem cabelo castanho.","Identifique uma pessoa.","Identify a person."),ex("They are young.","Eles são jovens.","Descreva um grupo.","Describe a group.")],es:[ex("Él es alto.","Ele é alto.","Descreva um personagem.","Describe a character."),ex("Tiene el pelo castaño.","Ele/ela tem cabelo castanho.","Identifique uma pessoa.","Identify a person."),ex("Son jóvenes.","Eles/elas são jovens.","Descreva um grupo.","Describe a group.")]},
{id:"village.objects",name:["Oficina dos Achados","Lost and Found Workshop"],xy:[44,76.8],en:[ex("Is this your bag?","Esta é sua mochila?","Procure o dono da mochila.","Find the owner of the bag."),ex("These books are mine.","Estes livros são meus.","Identifique seus objetos.","Identify your belongings."),ex("That's a red phone.","Aquele é um telefone vermelho.","Descreva um objeto.","Describe an object.")],es:[ex("¿Esta mochila es tuya?","Esta mochila é sua?","Procure o dono da mochila.","Find the owner of the bag."),ex("Estos libros son míos.","Estes livros são meus.","Identifique seus objetos.","Identify your belongings."),ex("Ese teléfono es rojo.","Aquele telefone é vermelho.","Descreva um objeto.","Describe an object.")]},
{id:"village.home",name:["Rua das Janelas","Window Lane"],xy:[58.4,44.1],en:[ex("There is a table in the room.","Há uma mesa no quarto.","Descreva uma planta simples.","Describe a simple floor plan."),ex("The bag is under the chair.","A mochila está debaixo da cadeira.","Localize um objeto.","Locate an object."),ex("Are there any shops near here?","Há lojas aqui perto?","Pergunte sobre a vizinhança.","Ask about the neighbourhood.")],es:[ex("Hay una mesa en la habitación.","Há uma mesa no quarto.","Descreva uma planta simples.","Describe a simple floor plan."),ex("La mochila está debajo de la silla.","A mochila está debaixo da cadeira.","Localize um objeto.","Locate an object."),ex("¿Hay tiendas cerca de aquí?","Há lojas aqui perto?","Pergunte sobre a vizinhança.","Ask about the neighbourhood.")]},
{id:"village.ability",name:["Casa dos Ofícios","House of Skills"],xy:[63.6,71.2],en:[ex("I can read.","Sei ler.","Diga uma habilidade.","Say what you can do."),ex("Can you cook?","Você sabe cozinhar?","Pergunte uma habilidade.","Ask about a skill."),ex("I can't drive.","Não sei dirigir.","Diga o que não sabe fazer.","Say what you cannot do.")],es:[ex("Sé leer.","Sei ler.","Diga uma habilidade.","Say what you can do."),ex("¿Sabes cocinar?","Você sabe cozinhar?","Pergunte uma habilidade.","Ask about a skill."),ex("No sé conducir.","Não sei dirigir.","Diga o que não sabe fazer.","Say what you cannot do.")]},
{id:"village.questions",name:["Ponte das Perguntas","Question Bridge"],xy:[76.3,44.4],en:[ex("Where do you live?","Onde você mora?","Pergunte o local de residência.","Ask where someone lives."),ex("What does she do?","O que ela faz?","Pergunte a profissão.","Ask about someone's job."),ex("Who is he?","Quem é ele?","Identifique a pessoa.","Identify a person.")],es:[]},
{id:"village.agreement",name:["Ponte dos Encontros","Meeting Bridge"],xy:[76.3,44.4],en:[],es:[ex("Soy de México.","Sou do México.","Indique origem.","State where you are from."),ex("Estoy en casa.","Estou em casa.","Indique localização.","State your location."),ex("¿Cómo está usted?","Como o(a) senhor(a) está?","Cumprimente formalmente.","Greet someone formally.")]},
{id:"village.presentforms",name:["Torre das Vozes","Tower of Voices"],xy:[83.3,76.4],en:[],es:[ex("Trabajo aquí.","Trabalho aqui.","Fale do seu trabalho.","Talk about your work."),ex("Ella vive en Madrid.","Ela mora em Madrid.","Diga onde outra pessoa mora.","Say where someone else lives."),ex("¿Hablan español?","Vocês falam espanhol?","Pergunte a um grupo.","Ask a group a question.")]},
{id:"village.profile",name:["Salão dos Moradores","Residents' Hall"],xy:[92.8,42.5],en:[ex("My name is Leo and I live here.","Meu nome é Leo e moro aqui.","Apresente um morador fictício.","Introduce a fictional resident."),ex("I speak English but I don't speak Spanish.","Falo inglês, mas não falo espanhol.","Descreva idiomas.","Describe languages."),ex("Welcome to our village!","Bem-vindo à nossa vila!","Escreva uma mensagem de boas-vindas.","Write a welcome message.")],es:[ex("Me llamo Leo y vivo aquí.","Meu nome é Leo e moro aqui.","Apresente um morador fictício.","Introduce a fictional resident."),ex("Hablo inglés, pero no hablo español.","Falo inglês, mas não falo espanhol.","Descreva idiomas.","Describe languages."),ex("¡Bienvenido a nuestro pueblo!","Bem-vindo à nossa vila!","Escreva uma mensagem de boas-vindas.","Write a welcome message.")]}
];
export function villageRoute(locale:VillageLocale){const es=locale.startsWith("es");return villagePhases.filter(p=>(es?p.es:p.en).length>0);}
export function villageExamples(phase:Phase,locale:VillageLocale):readonly Example[]{
 const list=locale.startsWith("es")?phase.es:phase.en;
 return [...list,...villageCoreExpressions(phase.id,locale).map(x=>ex(x.phrase,x.meaning[0],...x.context))].map(e=>{let target=e.target;if(locale==="en-GB"&&target==="I have a brother.")target="I've got a brother.";if(locale==="es-MX"&&target==="No sé conducir.")target="No sé manejar.";if(locale==="es-ES"&&target==="¿Hablan español?")target="¿Habláis español?";return {...e,target};});
}
export const villageSpaces=[
{id:"village.secret.phonetics.01",parent:"village.description",xy:[50.4,50.4],kind:"phonetics"},
{id:"village.extra.01",parent:"village.identity",xy:[16.2,34.1],kind:"expression"},
{id:"village.extra.02",parent:"village.home",xy:[57.5,24.2],kind:"expression"},
{id:"village.postcard.01",parent:"village.identity",xy:[10.7,85.5],kind:"postcard"},
{id:"village.postcard.02",parent:"village.home",xy:[58.9,86],kind:"postcard"},
{id:"village.library",parent:"village.identity",xy:[15.7,22.8],kind:"library"},
{id:"village.cinema",parent:"village.ability",xy:[47.25,23.7],kind:"cinema"}
] as const;
// Painted-world cartography, expressed in the same percentage viewBox as the
// existing marker overlay. Discontinuous subpaths deliberately hide the trail
// behind buildings/arches instead of painting it across a roof. Only the
// already-visible adjacent curriculum stages reach villageRoutePath.
const villageRouteTrails:Readonly<Record<string,string>>=Object.freeze({
 "village.identity>village.alphabet":"M8.8 77.3 Q8.3 73 8.6 70.6 M11.4 61.9 Q13.4 60.2 16.4 59.7",
 "village.alphabet>village.people":"M16.4 59.7 Q20.2 60.2 24.9 67.1",
 "village.people>village.description":"M24.9 67.1 C27.4 67.2 28.9 54.6 35.4 54.2",
 "village.description>village.objects":"M35.4 54.2 Q40.3 55 41.9 59.4 M48.9 67.4 Q49.3 75.2 44 76.8",
 "village.objects>village.home":"M44 76.8 Q49.5 76.4 48.9 67.4 C49.9 60.8 55.3 47.7 58.4 44.1",
 "village.home>village.ability":"M58.4 44.1 Q62.6 45.5 66.2 49.8 M68.6 65.5 Q68.2 71.8 63.6 71.2",
 "village.ability>village.questions":"M63.6 71.2 Q67.6 71.6 68.6 65.5 M68.4 52.3 Q72 45.6 76.3 44.4",
 "village.ability>village.agreement":"M63.6 71.2 Q67.6 71.6 68.6 65.5 M68.4 52.3 Q72 45.6 76.3 44.4",
 "village.questions>village.profile":"M76.3 44.4 Q81.6 48.5 85.2 46.2 Q88.8 43.1 92.8 42.5",
 "village.agreement>village.presentforms":"M76.3 44.4 Q81.6 48.5 85.2 46.2 Q88.6 49.5 87.6 55.8 Q87.1 61.8 89 66.2 Q90.2 73.7 83.3 76.4",
 "village.presentforms>village.profile":"M83.3 76.4 Q90.2 73.7 89 66.2 Q87.1 61.8 87.6 55.8 Q88 47.1 92.8 42.5"
});
const villageSideTrails:Readonly<Record<string,string>>=Object.freeze({
 "village.secret.phonetics.01":"M51.8 55.2 Q51.1 52.8 50.4 50.4",
 "village.extra.01":"M11.4 57.6 Q11.8 44 15.3 38 Q16.9 36.3 16.2 34.1",
 "village.extra.02":"M54.5 28.1 Q55.3 25.2 57.5 24.2",
 "village.postcard.01":"M8.8 77.3 Q9.3 81.4 10.7 85.5",
 "village.postcard.02":"M44 76.8 Q48.2 82.4 51.9 87.4 Q55.3 89.6 58.9 86",
 "village.library":"M16.2 34.1 Q15.5 27.1 15.7 22.8",
 "village.cinema":"M51.4 32.6 Q49.1 25.4 47.25 23.7"
});
export function villageRoutePath(phases:readonly {id:string}[]){
 return phases.slice(1).map((phase,i)=>villageRouteTrails[phases[i].id+">"+phase.id]??"").filter(Boolean).join(" ");
}
export function villageSidePath(id:string){return villageSideTrails[id]??"";}
export const villageGuardianPoint=Object.freeze({xy:[92.6,23.5] as const});

export function villageEligible(parent:string,completed:readonly string[],validPack:boolean){return validPack&&completed.includes(parent);}
export const villageLibrary={id:"village.library",parent:"village.identity",books:[] as readonly never[],status:"shell-only"} as const;

