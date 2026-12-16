// Introdução padrão dos jogos: aparece sozinha na primeira vez; depois só pelo botão "Como jogar".
export type HowToSlide={art:string;title:readonly [string,string];text:readonly [string,string]};
export const howToKey=(engine:string)=>"lexorune:howto:v1:"+engine;
export function howToSeen(engine:string){try{return localStorage.getItem(howToKey(engine))==="1";}catch{return false;}}
export function markHowToSeen(engine:string){try{localStorage.setItem(howToKey(engine),"1");}catch{/* preferência local opcional */}}
export const howToSlides:Readonly<Record<string,readonly HowToSlide[]>>={
 "sound-hunt":[
  {art:"🔊",title:["Ouça","Listen"],text:["Cada rodada toca uma palavra ou frase em áudio.","Each round plays a word or phrase."]},
  {art:"👆",title:["Toque no objeto","Tap the object"],text:["Toque no objeto que você ouviu. Preste atenção em cor e tamanho.","Tap the object you heard. Listen for colour and size."]},
  {art:"📖",title:["Precisa de ajuda?","Need help?"],text:["O botão de texto mostra a frase escrita. Acertar sem ele vale mais estrelas.","The text button shows the written phrase. Answering without it earns more stars."]}
 ],
 "mercado-encantado":[
  {art:"🛒",title:["Ouça o pedido","Hear the order"],text:["Os clientes pedem itens em voz alta. Toque no cliente para ouvir de novo.","Customers ask for items aloud. Tap a customer to hear it again."]},
  {art:"🤲",title:["Prepare o item","Prepare the item"],text:["Toque nas estações para pegar e preparar o que foi pedido.","Tap the stations to pick up and prepare what was asked."]},
  {art:"✅",title:["Entregue","Deliver"],text:["Toque no cliente que pediu aquele item. Cliente com ✓ em tudo vai embora feliz.","Tap the customer who ordered it. A customer with ✓ on everything leaves happy."]}
 ]
};
