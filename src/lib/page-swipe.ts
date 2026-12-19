import {mainTabs,type MainTab} from "./main-navigation.ts";
export const tabs=mainTabs;
export type SwipeTab=MainTab;
export function swipeDestination(current:string,dx:number,dy:number,elapsed:number,width:number):SwipeTab|null{
 const i=tabs.indexOf(current as SwipeTab);
 if(i<0||elapsed<0||elapsed>1200||Math.abs(dx)<Math.max(65,Math.min(110,width*.16))||Math.abs(dx)<Math.abs(dy)*1.6)return null;
 return tabs[i+(dx<0?1:-1)]??null;
}
// Explicitly excluded surfaces: maps, any controls or editable/selectable content, dialogs, horizontal scrollers.
export const swipeExcluded='button,a,input,select,textarea,label,summary,details,form,[role="button"],[role="menu"],[role="dialog"],[role="alertdialog"],[contenteditable],[data-no-page-swipe],.world-map,.world-viewport,.world-atlas,.atlas-frame,.archipelago-viewport,.map-actions,.rune-nav,.confirm-backdrop,.tip,.bag-item,p,h1,h2,h3,h4,small,strong,span,li,pre,code,img,svg';
export function neutralSwipeTarget(target:EventTarget|null,root:Element){
 if(!(target instanceof Element)||!root.contains(target)||target.closest(swipeExcluded))return false;
 for(let el:Element|null=target;el&&root.contains(el);el=el.parentElement){const css=getComputedStyle(el);if(el.scrollWidth>el.clientWidth+4&&/auto|scroll/.test(css.overflowX))return false;}
 return true;
}
