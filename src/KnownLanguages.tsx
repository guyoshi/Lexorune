import {useUi} from "./lib/i18n";
import {knownLanguageOptions,knownLevels,parseKnown,formatKnown,nativeChoices,nativeFromBase} from "./lib/onboarding";
import {countryCode} from "./lib/countries";
// Outros idiomas: só o idioma (sem sotaque), bandeira e nível. `native` oculta o idioma nativo.
export function KnownLanguages({value,native,exclude,onChange}:{value:string[];native:string;exclude?:string;onChange:(value:string[])=>void}){
 const {locale}=useUi(),en=locale==="en-GB",list=parseKnown(value),base=native.split("-")[0];
 const toggle=(code:string)=>onChange(formatKnown(list.some(x=>x.code===code)?list.filter(x=>x.code!==code):[...list,{code,level:"basic"}]));
 const level=(code:string,lv:string)=>onChange(formatKnown(list.map(x=>x.code===code?{...x,level:lv}:x)));
 const name=(o:typeof knownLanguageOptions[number])=>en?o[3]:o[1];
 return <div className="known-languages"><div className="choices known-grid" role="group">{knownLanguageOptions.filter(x=>x[0]!==base&&x[0]!==exclude).map(o=>{const on=list.some(x=>x.code===o[0]);return <button type="button" key={o[0]} className={"choice "+(on?"selected":"")} aria-pressed={on} onClick={()=>toggle(o[0])}><span aria-hidden="true">{o[2]}</span> {name(o)}</button>;})}</div>
 {list.some(x=>x.code!==exclude)&&<div className="known-levels">{list.filter(x=>x.code!==exclude).map(x=>{const o=knownLanguageOptions.find(y=>y[0]===x.code)!;return <label key={x.code}><span><span aria-hidden="true">{o[2]}</span> {name(o)}</span><select value={x.level} onChange={e=>level(x.code,e.target.value)}>{knownLevels.map(v=><option key={v[0]} value={v[0]}>{en?v[2]:v[1]}</option>)}</select></label>;})}</div>}</div>;
}
// Língua nativa: assumida pelo país de origem; só perguntada quando o país tem mais de uma língua comum.
export function NativeAsk({origin,native,onChange}:{origin:string;native:string;onChange:(value:string)=>void}){
 const {locale}=useUi(),en=locale==="en-GB",code=countryCode(origin),codes=nativeChoices(code);
 if(codes.length<2)return null;
 return <div className="fields"><label>{en?"Which is your first language?":"Qual é sua língua nativa?"}</label><div className="choices" role="group">{codes.map(c=>{const o=knownLanguageOptions.find(x=>x[0]===c)!,v=nativeFromBase(c,code);return <button type="button" key={c} className={"choice "+(native===v?"selected":"")} aria-pressed={native===v} onClick={()=>onChange(v)}><span aria-hidden="true">{o[2]}</span> {en?o[3]:o[1]}</button>;})}</div></div>;
}
