// Only one unrevealed eligible clue may be visible per learner map. A reveal
// never grants learning evidence; previously discovered eligible locations remain.
export function visibleSecretClues<T extends {id:string}>(eligible:readonly T[],known:readonly string[],revealing=false):T[]{
 const seen=new Set(known),next=revealing?undefined:eligible.find(s=>!seen.has(s.id))?.id;
 return eligible.filter(s=>seen.has(s.id)||s.id===next);
}
