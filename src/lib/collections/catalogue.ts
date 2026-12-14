import {soundHuntGames,soundHunt2Games} from "./sound-hunt.ts";
import type {Book,Film,Game,CollectionItem} from "./model.ts";
// Add reviewed, rights-cleared items here. Never publish placeholder titles.
import {lostTravellerBooks} from "./lost-traveller.ts";
import {whoseBagBooks} from "./whose-bag.ts";
import {glassOfWaterFilms} from "./glass-of-water.ts";
import {welcomeVillageFilms} from "./welcome-to-our-village.ts";
export const books:readonly Book[]=[...lostTravellerBooks,...whoseBagBooks];
export const films:readonly Film[]=[...glassOfWaterFilms,...welcomeVillageFilms];
export const games:readonly Game[]=[...soundHuntGames,...soundHunt2Games];
export const collectionCatalogue:readonly CollectionItem[]=[...books,...films,...games];
