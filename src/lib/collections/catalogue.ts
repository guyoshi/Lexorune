import {soundHuntGames} from "./sound-hunt.ts";
import type {Book,Film,Game,CollectionItem} from "./model.ts";
// Add reviewed, rights-cleared items here. Never publish placeholder titles.
import {lostTravellerBooks} from "./lost-traveller.ts";
export const books:readonly Book[]=lostTravellerBooks;
export const films:readonly Film[]=[];
export const games:readonly Game[]=soundHuntGames;
export const collectionCatalogue:readonly CollectionItem[]=[...books,...films,...games];
