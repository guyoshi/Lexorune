import {firstJourney} from "./journey-map.ts";

export const lexolandSize={width:1672,height:941} as const;
export type WorldPoint={x:number;y:number};
// Anchors are measured against the authored background, never against the viewport.
export const worldLandmarks:Readonly<Record<string,WorldPoint>>=Object.freeze({
 island:{x:170,y:668},village:{x:215,y:398},forest:{x:175,y:235},city:{x:560,y:150},
 desert:{x:905,y:150},mountains:{x:1235,y:105},future:{x:1515,y:130},
 ocean:{x:1505,y:388},kingdom:{x:1128,y:385},crossroads:{x:795,y:385},
 ruins:{x:500,y:375},harbour:{x:730,y:610},workshop:{x:1100,y:595},
 debate:{x:1112,y:765},observatory:{x:1515,y:745}
});

export type WorldRoute={from:string;to:string;kind:"land"|"sea";d:string};
// Curves trace the roads and ferry links in worlds/atlas/map.webp.
// They are presentation only: a visible route never grants access to a world.
export const worldRoutes:readonly WorldRoute[]=[
 {from:"island",to:"village",kind:"sea",d:"M170 668 C135 620 130 560 160 520 Q190 490 214 470 Q222 430 215 398"},
 {from:"village",to:"forest",kind:"land",d:"M215 398 C228 345 232 310 262 275 Q215 262 175 235"},
 {from:"forest",to:"city",kind:"land",d:"M175 235 C230 262 280 230 330 222 C390 212 430 235 500 222 Q545 205 560 150"},
 {from:"city",to:"desert",kind:"land",d:"M560 150 C610 225 700 230 760 215 C830 200 870 190 905 150"},
 {from:"desert",to:"mountains",kind:"land",d:"M905 150 C960 215 1060 230 1120 215 Q1210 200 1235 105"},
 {from:"mountains",to:"future",kind:"land",d:"M1235 105 Q1260 190 1330 215 C1400 235 1460 215 1480 190 Q1500 160 1515 130"},
 {from:"future",to:"ocean",kind:"land",d:"M1515 130 C1590 170 1620 230 1570 290 Q1530 340 1505 388"},
 {from:"ocean",to:"kingdom",kind:"land",d:"M1505 388 C1450 415 1390 425 1330 435 C1250 450 1180 450 1128 385"},
 {from:"kingdom",to:"crossroads",kind:"land",d:"M1128 385 C1090 435 940 445 880 420 Q830 400 795 385"},
 {from:"crossroads",to:"ruins",kind:"land",d:"M795 385 C740 420 650 430 600 400 Q540 385 500 375"},
 {from:"ruins",to:"harbour",kind:"land",d:"M500 375 C470 440 490 500 540 535 C600 570 680 600 730 610"},
 {from:"harbour",to:"workshop",kind:"land",d:"M730 610 C820 650 900 640 960 625 C1020 615 1060 600 1100 595"},
 {from:"workshop",to:"debate",kind:"sea",d:"M1100 595 Q1075 650 1065 690 C1015 720 1010 770 1060 785 Q1090 790 1112 765"},
 {from:"debate",to:"observatory",kind:"sea",d:"M1112 765 Q1170 800 1232 778 Q1300 790 1400 797 Q1470 790 1515 745"}
];

export const firstJourneyIds=firstJourney.map(w=>w.id);
export function cameraPosition(point:WorldPoint,scale:number,viewportWidth:number,viewportHeight:number){
 const width=lexolandSize.width*scale,height=lexolandSize.height*scale;
 return {left:Math.max(0,Math.min(width-viewportWidth,point.x*scale-viewportWidth*.42)),
  top:Math.max(0,Math.min(height-viewportHeight,point.y*scale-viewportHeight*.5))};
}
