import {doorGames} from "./enchanted-doors.ts";
import {forestDoorGames} from "./forest-doors.ts";
import {soundHunt3Games} from "./sound-hunt-3.ts";
import {mercadoPreviewGames,mercadoPhase2Games} from "./mercado-encantado.ts";
import {soundHuntGames,soundHunt2Games} from "./sound-hunt.ts";
import type {Book,Film,Game,CollectionItem} from "./model.ts";
// Add reviewed, rights-cleared items here. Never publish placeholder titles.
import {lostTravellerBooks} from "./lost-traveller.ts";
import {whoseBagBooks} from "./whose-bag.ts";
import {hazelBooks} from "./hazel-books.ts";
import {glassOfWaterFilms} from "./glass-of-water.ts";
import {welcomeVillageFilms} from "./welcome-to-our-village.ts";
export const books:readonly Book[]=[...lostTravellerBooks,...whoseBagBooks,...hazelBooks];
export const films:readonly Film[]=[...glassOfWaterFilms,...welcomeVillageFilms];
export const games:readonly Game[]=[...soundHuntGames,...soundHunt2Games,...soundHunt3Games,...doorGames,...forestDoorGames];
export const collectionCatalogue:readonly CollectionItem[]=[...books,...films,...games];

// Editorial previews remain separate from learner release.
export const collectionPreviewCatalogue:readonly CollectionItem[]=[...collectionCatalogue,...mercadoPreviewGames,...mercadoPhase2Games];
