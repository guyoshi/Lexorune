// Public cultural references, not a biography. No remote AI or external runtime fetch.
type Era={id:string;year:number;topic:"games"|"music"|"study"|"technology";title:string;source:string;pt:string;en:string;es:string};
const nintendo="https://press.nintendo.com/CompanyHistory";
export const eraReferences:readonly Era[]=[
 {id:"lego-minifigure",year:1978,topic:"games",title:"LEGO minifigure",source:"https://www.lego.com/en-ie/history/articles/f-role-play",pt:"Os bonequinhos LEGO surgiram em 1978. Você já brincou com eles?",en:"LEGO minifigures appeared in 1978. Have you ever played with them?",es:"Las minifiguras de LEGO aparecieron en 1978. ¿Has jugado con ellas?"},
 {id:"game-boy",year:1989,topic:"games",title:"Game Boy",source:nintendo,pt:"O Game Boy chegou em 1989. Você já jogou em um?",en:"The Game Boy arrived in 1989. Have you ever played on one?",es:"La Game Boy llegó en 1989. ¿Has jugado alguna vez?"},
 {id:"web-public",year:1993,topic:"technology",title:"World Wide Web",source:"https://home.cern/science/computing/the-birth-of-the-web",pt:"Em 1993, o CERN tornou a Web livre para uso público. Você lembra de como conheceu a internet?",en:"In 1993, CERN made the Web freely available. Do you remember how you discovered the internet?",es:"En 1993, el CERN liberó la Web. ¿Recuerdas cómo conociste internet?"},
 {id:"ipod",year:2001,topic:"music",title:"iPod",source:"https://www.apple.com/newsroom/2001/10/23Apple-Presents-iPod/",pt:"O iPod apareceu em 2001. Você lembra de algum aparelho que usava para ouvir música?",en:"The iPod appeared in 2001. Do you remember any device you used to listen to music?",es:"El iPod apareció en 2001. ¿Recuerdas algún aparato que usabas para escuchar música?"},
 {id:"nintendo-ds",year:2004,topic:"games",title:"Nintendo DS",source:nintendo,pt:"O Nintendo DS chegou em 2004. Você conhece algum jogo dele?",en:"The Nintendo DS arrived in 2004. Do you know any of its games?",es:"La Nintendo DS llegó en 2004. ¿Conoces alguno de sus juegos?"},
 {id:"iphone",year:2007,topic:"technology",title:"iPhone",source:"https://www.apple.com/newsroom/2007/01/09Apple-Reinvents-the-Phone-with-iPhone/",pt:"O primeiro iPhone foi apresentado em 2007. Você lembra de como eram os celulares antes?",en:"The first iPhone was introduced in 2007. Do you remember what mobile phones were like before?",es:"El primer iPhone se presentó en 2007. ¿Recuerdas cómo eran los móviles antes?"}
];
export function eraCandidates(birthDate:string|null|undefined,consent:boolean,interest:string|null|undefined,now:Date){
 if(!consent||!birthDate||!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)||!Number.isFinite(Date.parse(birthDate)))return [];
 const b=new Date(birthDate+"T00:00:00Z");if(b.toISOString().slice(0,10)!==birthDate)return [];
 const adult=new Date(now);adult.setUTCFullYear(adult.getUTCFullYear()-18);if(b>adult)return [];
 const topic=interest==="games"?"games":interest==="music"?"music":interest==="study"?"technology":null;
 if(!topic)return [];
 return eraReferences.filter(r=>r.topic===topic&&r.year-b.getUTCFullYear()>=7&&r.year-b.getUTCFullYear()<=25&&r.year<=now.getUTCFullYear());
}
export function eraLines(birthDate:string|null|undefined,consent:boolean,interest:string|null|undefined,ui:string,target:string,now:Date){
 return eraCandidates(birthDate,consent,interest,now).map(r=>({id:"personal:era:"+r.id,text:ui==="en-GB"?r.en:r.pt,targetText:target.startsWith("es")?r.es:r.en}));
}
