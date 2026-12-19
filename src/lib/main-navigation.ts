// Single source of truth for the learner's four main destinations.
export const mainNavigation=[
 {view:"home",id:"home",label:"Aventura",glyph:"home"},
 {view:"map",id:"map",label:"Mapa",glyph:"map"},
 {view:"sanctuary",id:"sanctuary",label:null,glyph:"town"},
 {view:"review",id:"bag",label:"Mochila",glyph:"bag"},
] as const;
export type MainTab=typeof mainNavigation[number]["view"];
export type MainNavId=typeof mainNavigation[number]["id"];
export const mainTabs:readonly MainTab[]=mainNavigation.map(tab=>tab.view);
export function isMainTab(view:string):view is MainTab{return mainTabs.some(tab=>tab===view);}
