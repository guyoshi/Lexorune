// A single documentary renderer. FilmPlayer owns the audio clock and controls.
(() => {
 const lines=window.FILM.lines;let frames=[],shown=-1;
 window.LexoFilm={duration:()=>lines.at(-1).end,mount(el){
 shown=-1;
 frames=lines.map(line=>{
 const layer=document.createElement("div"),image=new Image(),backdrop=new Image();
 layer.style.cssText="position:absolute;inset:0;display:grid;place-items:center;overflow:hidden;background:#142326;opacity:0";
 if(!matchMedia("(prefers-reduced-motion: reduce)").matches)layer.style.transition="opacity .28s";
 image.alt="";backdrop.alt="";image.src=backdrop.src=line.src;
 backdrop.style.cssText="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:blur(16px) brightness(.46);transform:scale(1.09)";
 image.style.cssText="position:absolute;width:100%;height:100%;object-fit:contain";
 image.onerror=()=>{layer.textContent="📷";};
 layer.append(backdrop,image);return layer;
 });
 el.replaceChildren(...frames);
 },render(t){if(!frames.length)return;const found=lines.findIndex(line=>t<line.end),next=found<0?lines.length-1:found;if(next===shown)return;if(shown>=0)frames[shown].style.opacity="0";frames[next].style.opacity="1";shown=next;}};
})();
