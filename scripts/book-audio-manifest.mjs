import {lostTravellerBooks} from "../src/lib/collections/lost-traveller.ts";
import {bookAudioManifest} from "../src/lib/collections/book-audio.ts";
console.log(JSON.stringify(lostTravellerBooks.flatMap(bookAudioManifest).map(row=>({...row,output:"public"+row.path})),null,2));
