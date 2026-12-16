// Dica de navegação do mapa conforme o aparelho: toque usa dois dedos; computador usa a roda do mouse.
export function mapHint(en:boolean){
 const touch=typeof matchMedia==="function"&&matchMedia("(pointer: coarse)").matches;
 return en?(touch?"Drag to explore and pinch with two fingers to zoom.":"Drag to explore and use the mouse wheel to zoom."):(touch?"Arraste para explorar e use dois dedos para ampliar.":"Arraste para explorar e use a roda do mouse para ampliar.");
}
