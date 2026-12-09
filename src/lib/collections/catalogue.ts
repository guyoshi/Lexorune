import type {Book,Film,Game,CollectionItem} from "./model.ts";
// Add reviewed, rights-cleared items here. Never publish placeholder titles.
export const books:readonly Book[]=[];
export const films:readonly Film[]=[];
export const games:readonly Game[]=[];
export const collectionCatalogue:readonly CollectionItem[]=[...books,...films,...games];
