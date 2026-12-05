import {useId} from "react";
// Original vector landscape and characters, drawn for Lexorune.
export function IslandArt({variant="en-GB"}:{variant?:string}){
 const uid=useId().replace(/:/g,""),sky=uid+"sky",grass=uid+"grass",water=uid+"water",portal=uid+"portal";
 const warm=variant.startsWith("es"),roof=warm?"#bf694a":variant==="en-US"?"#587caa":"#7766ad",wall=warm?"#fff0cc":"#f5e9d8";
 return <svg className="island-art" viewBox="0 0 760 460" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
 <defs>
 <linearGradient id={sky} x2="0" y2="1"><stop stopColor="#d7ddff"/><stop offset="1" stopColor="#a5dce2"/></linearGradient>
 <linearGradient id={water} x2="0" y2="1"><stop stopColor="#7bc9d5"/><stop offset="1" stopColor="#529ab9"/></linearGradient>
 <linearGradient id={grass} x2=".5" y2="1"><stop stopColor="#b6dca1"/><stop offset="1" stopColor="#70b58c"/></linearGradient>
 <linearGradient id={portal} x2="1" y2="1"><stop stopColor="#fff3d4"/><stop offset=".45" stopColor="#b09af8"/><stop offset="1" stopColor="#7950be"/></linearGradient>
 </defs>
 <rect width="760" height="460" fill={"url(#"+sky+")"}/>
 <circle cx="640" cy="69" r="44" fill="#ffe5ae"/>
 <g fill="#fff" opacity=".66"><path d="M37 70q24-29 48-9 24-37 62-4 30-7 47 20H37z"/><path d="M459 40q16-26 40-9 27-32 58 7 28-8 43 14H459z"/><path d="M268 104q18-20 33-5 24-25 43 0 17-6 28 11H268z"/></g>
 <path d="M0 164 92 116 153 145 224 98 315 156 416 113 501 152 589 112 760 163V460H0Z" fill="#a6b9da" opacity=".65"/>
 <path d="M0 189Q115 158 235 194T480 184T760 176V460H0Z" fill={"url(#"+water+")"}/>
 <g fill="none" stroke="#dcf7ee" opacity=".65" strokeWidth="3" strokeLinecap="round"><path d="M24 229q22-10 45 0m-29 9h20M631 216q32-8 66 0M75 366q23-7 55 0M616 396q35-9 71 0M204 411q29-8 52 0M565 310q14-5 27 0M20 306h39M690 283h29"/></g>
 <ellipse cx="381" cy="357" rx="283" ry="76" fill="#276e8c" opacity=".25"/>
 <path d="M92 256 176 181 291 154 365 103 470 132 568 178 650 214 677 278 624 341 518 397 376 419 242 387 130 333Z" fill="#9b7c63"/>
 <path d="M92 256 176 181 291 154 365 103 470 132 568 178 650 214 677 262 624 316 518 365 376 387 242 357 130 310Z" fill="#f1d7a2" stroke="#dfbd91" strokeWidth="3"/>
 <path d="M112 251 189 191 302 164 371 119 465 147 559 191 631 224 655 260 607 303 509 350 378 369 251 343 147 298Z" fill={"url(#"+grass+")"}/>
 <path d="M187 192 302 164 371 119 465 147 412 198 317 217 239 223Z" fill="#a9d399"/>
 <path d="M252 203 312 114 349 161 370 113 432 211 366 229Z" fill="#769d9d"/><path d="M312 114 327 135 311 129 295 138Z M370 113 390 143 372 136 355 145Z" fill="#f1f1e4"/>
 <path d="M430 174Q404 212 454 234T437 287Q402 312 454 341L480 354 462 359Q390 333 408 304T430 251Q381 213 420 166Z" fill="#67b6cf" stroke="#e0e8c7" strokeWidth="5"/>
 <path d="M155 285Q188 296 218 283T287 260Q311 250 340 274T414 272Q447 260 491 245T548 201" fill="none" stroke="#c4a36f" strokeWidth="22" strokeLinecap="round"/><path d="M155 281Q188 292 218 279T287 256Q311 246 340 270T414 268Q447 256 491 241T548 197" fill="none" stroke="#fae8ba" strokeWidth="16" strokeLinecap="round"/>
 <path d="M388 271l46-13 9 10-46 14z" fill="#9a7155" stroke="#6b554d" strokeWidth="2"/><path d="M398 270l7 7m4-10 7 7m4-10 7 7" stroke="#e0b789" strokeWidth="2"/>
 {[[175,231],[210,207],[222,248],[264,193],[148,262],[566,263],[594,246],[546,300],[486,317],[327,321],[286,310],[500,187],[582,207],[363,185]].map(([x,y],j)=><g key={j} transform={"translate("+x+" "+y+")"}><ellipse cy="15" rx="23" ry="9" fill="#386650" opacity=".22"/><rect x="-4" y="-2" width="8" height="22" rx="3" fill="#8f6d54"/><ellipse cy="-11" rx="19" ry="25" fill={j%3===0?"#497e72":"#528e6c"}/><ellipse cx="-6" cy="-19" rx="12" ry="15" fill="#91c48a"/><ellipse cx="7" cy="-9" rx="8" ry="12" fill="#6ba77d"/></g>)}
 {[[277,236,1],[336,225,.8],[510,271,.85]].map(([x,y,k],j)=><g key={j} transform={"translate("+x+" "+y+") scale("+k+")"}><ellipse cy="30" rx="45" ry="12" fill="#355b52" opacity=".2"/><path d="M-34 -12L2 -30 38 -9V26L2 44 -34 22Z" fill={wall} stroke="#bfa88f" strokeWidth="2"/><path d="M2 5V44L38 26V-9Z" fill="#d4bda4"/><path d="M-42 -12L-7 -50 39 -19 47 -8 2 14Z" fill={roof} stroke="#6b536b" strokeWidth="2"/><path d="M-7 -50L39 -19 47 -8 2 14Z" fill={roof} opacity=".7"/><path d="M-12 9v20l13 7V14Z" fill="#775c52"/><path d="M16 11l11-6v12l-11 6Z" fill="#83b9cc" stroke="#fff1d2" strokeWidth="2"/><path d="M-26 0l11 6v11l-11-6Z" fill="#8dbdcd" stroke="#fff1d2" strokeWidth="2"/></g>)}
 <g transform="translate(550 190)"><ellipse cy="28" rx="50" ry="15" fill="#558870" opacity=".4"/><path d="M-46 20 -28 0 26 0 45 19 25 37 -23 37Z" fill="#b9aacb" stroke="#786c9d" strokeWidth="2"/><ellipse cy="-21" rx="29" ry="47" fill="#6957a0" stroke="#66518a" strokeWidth="8"/><ellipse cy="-21" rx="21" ry="38" fill={"url(#"+portal+")"} stroke="#d7c3ff" strokeWidth="3"/><path d="M0 -46 13 -21 0 4 -13 -21Z" fill="#fff1d5" opacity=".9"/><g stroke="#fff1be" strokeWidth="3" strokeLinecap="round"><path d="M-42 -65v14m-7-7h14M42 -35v14m-7-7h14M12 -82v10m-5-5h10"/></g></g>
 <g transform="translate(162 294)"><path d="M-12 0 33 0 35 23 0 40 -39 31Z" fill="#927158" stroke="#6f5c53" strokeWidth="2"/><path d="M-32 32 30 3M-21 36 39 8M-10 40 43 15" stroke="#d8ae79" strokeWidth="3"/><path d="M-36 28v-22m68 11v-24" stroke="#715846" strokeWidth="6" strokeLinecap="round"/></g>
 <g fill="#fff0b0">{[[205,303],[260,333],[480,289],[594,286],[345,296]].map(([x,y],j)=><path key={j} d={"M"+x+" "+(y-5)+"l2 3 4 2-4 2-2 3-2-3-4-2 4-2Z"}/>)}</g>
 <g transform="translate(693 69)" stroke="#62557d" fill="none"><circle r="24" strokeWidth="1.5"/><path d="M0 -30 7 -6 30 0 7 6 0 30 -7 6 -30 0 -7 -6Z" fill="#fff3d9"/><path d="M0 -30 7 -6 0 0 -7 -6Z" fill="#8d70c4"/></g>
 </svg>;
}
export function GuidePortrait(){return <svg viewBox="0 0 100 110" className="guide-portrait" aria-hidden="true" focusable="false"><circle cx="50" cy="50" r="46" fill="#dcd4f8"/><path d="M9 110q5-35 26-38h30q22 4 26 38Z" fill="#7660b1"/><path d="M37 65h26v16L50 95 37 81Z" fill="#bb8465"/><ellipse cx="50" cy="44" rx="25" ry="31" fill="#e2ac85"/><path d="M25 51Q13 4 52 8Q84 7 77 51L66 25Q49 39 27 32Z" fill="#634d49"/><path d="M21 25Q34 3 65 9L86 23 69 28 19 32Z" fill="#4a8272"/><path d="M33 18l31-5 5 7-35 6Z" fill="#d2b369"/><circle cx="41" cy="45" r="2.8" fill="#493834"/><circle cx="59" cy="45" r="2.8" fill="#493834"/><path d="M41 59q9 7 18 0" fill="none" stroke="#995a4a" strokeWidth="2.5" strokeLinecap="round"/><path d="M28 80l22 17 22-17" stroke="#e6c278" strokeWidth="4" fill="none"/><path d="M50 93l8 7-8 7-8-7Z" fill="#ffe5a0"/></svg>;}
export function RuneMedal(){return <svg viewBox="0 0 120 120" className="rune-medal" aria-hidden="true"><circle cx="60" cy="60" r="53" fill="#e6d9fc"/><path d="M36 72 26 114 50 99 60 111 70 99 94 114 84 72Z" fill="#7760bb"/><path d="M60 10 101 34 101 80 60 104 19 80 19 34Z" fill="#e5b960" stroke="#ac7d3b" strokeWidth="3"/><path d="M60 25 88 41 88 72 60 88 32 72 32 41Z" fill="#fff0bd"/><path d="M60 36 72 56 60 76 48 56Z" fill="#805fc4"/><path d="M60 36v40" stroke="#e8d2ff" strokeWidth="2"/></svg>;}
