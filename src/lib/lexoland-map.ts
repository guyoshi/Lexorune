import {firstJourney} from "./journey-map.ts";

export const lexolandSize={width:1672,height:941} as const;
export type WorldPoint={x:number;y:number};
// Anchors are measured against the authored background, never against the viewport.
export const worldLandmarks:Readonly<Record<string,WorldPoint>>=Object.freeze({
 island:{x:268,y:680},village:{x:460,y:332},forest:{x:263,y:245},city:{x:715,y:210},
 desert:{x:920,y:139},mountains:{x:1110,y:104},future:{x:1520,y:128},
 ocean:{x:1508,y:340},kingdom:{x:1150,y:330},crossroads:{x:922,y:365},
 ruins:{x:694,y:472},harbour:{x:944,y:583},workshop:{x:1467,y:565},
 debate:{x:1456,y:760},observatory:{x:392,y:90}
});

export type WorldRoute={from:string;to:string;kind:"land"|"sea";d:string};
// Curves trace the roads, bridges and ferry links in lexoland-map.webp.
// They are presentation only: a visible route never grants access to a world.
export const worldRoutes:readonly WorldRoute[]=[
 {from:"island",to:"village",kind:"sea",d:"M211 828 C290 870 375 890 414 745 C430 660 330 570 239 548 C202 475 295 435 402 409"},
 {from:"village",to:"forest",kind:"land",d:"M459 333 C415 348 343 343 300 303 Q280 278 263 245"},
 {from:"forest",to:"city",kind:"land",d:"M263 245 C330 289 389 254 438 274 C507 298 535 276 603 269 Q666 273 715 210"},
 {from:"city",to:"desert",kind:"land",d:"M715 210 C791 267 818 264 875 180 Q895 146 920 139"},
 {from:"desert",to:"mountains",kind:"land",d:"M920 139 C974 163 1008 226 1090 228 Q1127 214 1110 104"},
 {from:"mountains",to:"future",kind:"land",d:"M1110 104 Q1160 173 1190 214 C1300 245 1420 225 1468 175 Q1500 150 1520 128"},
 {from:"future",to:"ocean",kind:"land",d:"M1520 128 C1470 190 1590 250 1560 300 Q1545 335 1508 340"},
 {from:"ocean",to:"kingdom",kind:"land",d:"M1508 340 C1540 425 1383 416 1294 433 Q1200 451 1150 330"},
 {from:"kingdom",to:"crossroads",kind:"land",d:"M1150 330 C1111 409 1015 443 951 414 Q928 391 922 365"},
 {from:"crossroads",to:"ruins",kind:"land",d:"M922 365 C860 428 799 449 760 428 Q722 397 694 472"},
 {from:"ruins",to:"harbour",kind:"land",d:"M694 472 C756 500 730 565 815 586 Q879 575 944 583"},
 {from:"harbour",to:"workshop",kind:"land",d:"M944 583 C1050 573 1133 542 1200 596 Q1327 638 1467 565"},
 {from:"workshop",to:"debate",kind:"sea",d:"M1467 565 Q1359 635 1220 729 Q1275 778 1379 763 Q1426 784 1456 760"},
 {from:"debate",to:"observatory",kind:"land",d:"M1456 760 C1622 740 1619 590 1590 496 Q1655 408 1614 293 C1650 200 1640 90 1570 48 C1250 14 700 30 460 58 Q405 72 392 90"}
];

export const firstJourneyIds=firstJourney.map(w=>w.id);
export function cameraPosition(point:WorldPoint,scale:number,viewportWidth:number,viewportHeight:number){
 const width=lexolandSize.width*scale,height=lexolandSize.height*scale;
 return {left:Math.max(0,Math.min(width-viewportWidth,point.x*scale-viewportWidth*.42)),
  top:Math.max(0,Math.min(height-viewportHeight,point.y*scale-viewportHeight*.5))};
}
