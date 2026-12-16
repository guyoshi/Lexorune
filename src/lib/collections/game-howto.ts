// Introdução padrão dos jogos: aparece sozinha na primeira vez; depois só pelo botão "Como jogar".
export type HowToSlide={art:string;title:readonly [string,string];text:readonly [string,string]};
export const howToKey=(engine:string)=>"lexorune:howto:v1:"+engine;
export const howToSlides:Readonly<Record<string,readonly HowToSlide[]>>={
 "sound-hunt":[
  {art:"🔊",title:["Ouça","Listen"],text:["Cada rodada toca uma palavra ou frase em áudio.","Each round plays a word or phrase."]},
  {art:"👆",title:["Toque no objeto","Tap the object"],text:["Toque no objeto que você ouviu. Preste atenção em cor e tamanho.","Tap the object you heard. Listen for colour and size."]},
  {art:"📖",title:["Precisa de ajuda?","Need help?"],text:["O botão de texto mostra a frase escrita. Acertar sem ele vale mais estrelas.","The text button shows the written phrase. Answering without it earns more stars."]}
 ],
 "sound-hunt-3":[
  {art:"👂",title:["Palavras parecidas","Words that sound alike"],text:["Ouça a palavra e toque na figura certa. Algumas soam quase igual.","Hear the word and tap the right picture. Some sound almost the same."]},
  {art:"🔁",title:["Combinações","Combinations"],text:["Depois ouça uma frase e escolha a ordem certa das duas figuras.","Then hear a phrase and pick the right order of the two pictures."]},
  {art:"📖",title:["Precisa de ajuda?","Need help?"],text:["O botão de texto mostra a palavra escrita. Acertar sem ele vale mais estrelas.","The text button shows the written word. Answering without it earns more stars."]}
 ],
 "forest-doors":[
  {art:"🚪",title:["Dia, hora e cor","Day, time and colour"],text:["Cada porta mostra um dia e uma hora e tem uma cor.","Each door shows a day and a time and has a colour."]},
  {art:"🔊",title:["Ouça as pistas","Hear the clues"],text:["Ouça todas as pistas antes de escolher. Algumas dizem o que a porta não é.","Hear every clue before choosing. Some say what the door is not."]},
  {art:"❤️",title:["Três corações","Three hearts"],text:["Cada erro custa um coração. Acertar sem texto vale mais estrelas.","Each mistake costs a heart. Answering without text earns more stars."]}
 ],
 "mercado-encantado":[
  {art:"🛒",title:["Ouça o pedido","Hear the order"],text:["Os clientes pedem itens em voz alta. Toque no cliente para ouvir de novo.","Customers ask for items aloud. Tap a customer to hear it again."]},
  {art:"🤲",title:["Prepare o item","Prepare the item"],text:["Toque nas estações para pegar e preparar o que foi pedido.","Tap the stations to pick up and prepare what was asked."]},
  {art:"✅",title:["Entregue","Deliver"],text:["Toque no cliente que pediu aquele item. Cliente com ✓ em tudo vai embora feliz.","Tap the customer who ordered it. A customer with ✓ on everything leaves happy."]}
 ]
};
