export type UiLocale="pt-BR"|"en-GB";
export function normaliseUi(value:unknown):UiLocale{return value==="en-GB"?"en-GB":"pt-BR";}
export function resolveAccountLocale(saved:unknown,requested:UiLocale|null,browser:UiLocale):UiLocale{
 return requested??(saved==="pt-BR"||saved==="en-GB"?saved:browser);
}
