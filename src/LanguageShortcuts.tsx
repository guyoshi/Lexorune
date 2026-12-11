import {useUi} from "./lib/i18n";
import {shortcutsFor,shortcutsForChunk} from "./lib/language-shortcuts";
import {RuneIcon} from "./RuneIcon";
export function LessonShortcut({variant,chunk}:{variant:string;chunk:string}){
 const {locale}=useUi(),en=locale==="en-GB",tips=shortcutsForChunk(variant,chunk);
 if(!tips.length)return null;
 return <details className="language-shortcut"><summary>{en?"Language shortcut":"Atalho do idioma"}</summary>{tips.map(t=><div key={t.id}><strong lang={variant}>{t.hear}</strong><small>{t.tip[en?1:0]}</small></div>)}</details>;
}
export function ShortcutLibrary({variant,known}:{variant:string;known:ReadonlySet<string>}){
 const {locale}=useUi(),en=locale==="en-GB",tips=shortcutsFor(variant,known);
 if(!tips.length)return null;
 return <details className="extra-library language-shortcut"><summary><RuneIcon name="bolt"/> {en?"Language shortcuts":"Atalhos do idioma"}</summary>{tips.map(t=><div key={t.id}><strong lang={variant}>{t.hear}</strong><small>{t.tip[en?1:0]}</small></div>)}</details>;
}
