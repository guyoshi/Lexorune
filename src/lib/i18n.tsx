import {createContext,useContext,useState,useEffect} from "react";
import type {ReactNode} from "react";
import {normaliseUi} from "./locale";
import type {UiLocale} from "./locale";
import {translate} from "./translations";
export {normaliseUi,translate};
export type {UiLocale};
const UiContext=createContext<{locale:UiLocale;setLocale:(locale:UiLocale)=>void;t:(key:string)=>string}>({locale:"pt-BR",setLocale:()=>{},t:key=>key});
export function UiProvider({children}:{children:ReactNode}){
 const [locale,setLocale]=useState<UiLocale>(()=>{try{return normaliseUi(localStorage.getItem("lexorune:ui-locale"));}catch{return "pt-BR";}});
 useEffect(()=>{document.documentElement.lang=locale;try{localStorage.setItem("lexorune:ui-locale",locale);}catch{}},[locale]);
 return <UiContext.Provider value={{locale,setLocale,t:key=>translate(locale,key)}}>{children}</UiContext.Provider>;
}
export const useUi=()=>useContext(UiContext);
