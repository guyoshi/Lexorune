import {createContext,useContext,useState,useEffect} from "react";
import type {ReactNode} from "react";
import {normaliseUi,detectUiLocale} from "./locale";
import type {UiLocale} from "./locale";
import {translate} from "./translations";
export {normaliseUi,translate};
export type {UiLocale};
const UiContext=createContext<{locale:UiLocale;setLocale:(locale:UiLocale)=>void;t:(key:string)=>string}>({locale:"pt-BR",setLocale:()=>{},t:key=>key});
export function UiProvider({children}:{children:ReactNode}){
 const [locale,setLocale]=useState<UiLocale>(()=>{const detected=detectUiLocale(typeof navigator==="undefined"?[]:navigator.languages?.length?navigator.languages:[navigator.language]);try{const saved=localStorage.getItem("lexorune:ui-locale");return saved==="pt-BR"||saved==="en-GB"?saved:detected;}catch{return detected;}});
 useEffect(()=>{document.documentElement.lang=locale;try{localStorage.setItem("lexorune:ui-locale",locale);}catch{}},[locale]);
 return <UiContext.Provider value={{locale,setLocale,t:key=>translate(locale,key)}}>{children}</UiContext.Provider>;
}
// Studio-only scoped language preview: does not change account, document or browser preference.
export function UiPreviewScope({locale,children}:{locale:UiLocale;children:ReactNode}){
 return <UiContext.Provider value={{locale,setLocale:()=>{},t:key=>translate(locale,key)}}>{children}</UiContext.Provider>;
}
export const useUi=()=>useContext(UiContext);
