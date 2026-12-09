import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {createHash} from "node:crypto";
import {phaseScenes} from "../src/lib/phase-scenes.ts";
import {applicationScenes} from "../src/lib/application-scenes.ts";
const file=p=>new URL("../"+p,import.meta.url);
const gitBlob=bytes=>createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");
const originalScenes={
  "island.greet": {
    "light": "/worlds/01-island/backgrounds/praca-das-boas-vindas-light.webp",
    "dark": "/worlds/01-island/backgrounds/praca-das-boas-vindas-dark.webp",
    "lightBase": "#fde8d7",
    "darkBase": "#a692a6"
  },
  "island.courtesy": {
    "light": "/worlds/01-island/backgrounds/praca-das-boas-vindas-light.webp",
    "dark": "/worlds/01-island/backgrounds/praca-das-boas-vindas-dark.webp",
    "lightBase": "#fde8d7",
    "darkBase": "#a692a6"
  },
  "island.name": {
    "light": "/worlds/01-island/backgrounds/orchard-light.webp",
    "dark": "/worlds/01-island/backgrounds/orchard-dark.webp",
    "lightBase": "#a6e3fa",
    "darkBase": "#537c92"
  },
  "island.repair": {
    "light": "/worlds/01-island/backgrounds/pier-light.webp",
    "dark": "/worlds/01-island/backgrounds/pier-dark.webp",
    "lightBase": "#aedfe0",
    "darkBase": "#5f73af"
  },
  "island.state": {
    "light": "/worlds/01-island/backgrounds/orchard-light.webp",
    "dark": "/worlds/01-island/backgrounds/orchard-dark.webp",
    "lightBase": "#a6e3fa",
    "darkBase": "#537c92"
  },
  "island.identify": {
    "light": "/worlds/01-island/backgrounds/market-light.webp",
    "dark": "/worlds/01-island/backgrounds/market-dark.webp",
    "lightBase": "#bcd6b6",
    "darkBase": "#656c9b"
  },
  "island.have": {
    "light": "/worlds/01-island/backgrounds/market-light.webp",
    "dark": "/worlds/01-island/backgrounds/market-dark.webp",
    "lightBase": "#bcd6b6",
    "darkBase": "#656c9b"
  },
  "island.need": {
    "light": "/worlds/01-island/backgrounds/market-light.webp",
    "dark": "/worlds/01-island/backgrounds/market-dark.webp",
    "lightBase": "#bcd6b6",
    "darkBase": "#656c9b"
  },
  "island.location": {
    "light": "/worlds/01-island/backgrounds/crossroads-light.webp",
    "dark": "/worlds/01-island/backgrounds/crossroads-dark.webp",
    "lightBase": "#addcf0",
    "darkBase": "#5878a6"
  },
  "island.help": {
    "light": "/worlds/01-island/backgrounds/lighthouse-light.webp",
    "dark": "/worlds/01-island/backgrounds/lighthouse-dark.webp",
    "lightBase": "#bbe6fd",
    "darkBase": "#48688f"
  },
  "island.book": {
    "light": "/worlds/01-island/backgrounds/book-light.webp",
    "dark": "/worlds/01-island/backgrounds/book-dark.webp",
    "lightBase": "#bfdbc4",
    "darkBase": "#536d96"
  },
  "island.boss": {
    "light": "/worlds/01-island/backgrounds/guardian-light.webp",
    "dark": "/worlds/01-island/backgrounds/guardian-dark.webp",
    "lightBase": "#a7d4bc",
    "darkBase": "#5371b2"
  }
};
const originalSources=[
  [
    "assets/worlds/01-island/backgrounds/book-dark.png",
    "4377619777d6d3f29c99fa5633f73419a94a749f"
  ],
  [
    "assets/worlds/01-island/backgrounds/book-light.png",
    "dd041bdbd8bf1b1142c5f9e96cf47a4910d28dfa"
  ],
  [
    "assets/worlds/01-island/backgrounds/crossroads-dark.png",
    "644a3e6696cfae2e71fadd1c51003d487d2adea7"
  ],
  [
    "assets/worlds/01-island/backgrounds/crossroads-light.png",
    "c6338c0c6dca3b65475735d5254a3451d2e72512"
  ],
  [
    "assets/worlds/01-island/backgrounds/guardian-dark.png",
    "e6181be22bfd255b28bca900097e03ff1db8e756"
  ],
  [
    "assets/worlds/01-island/backgrounds/guardian-light.png",
    "13e9819094c4c64ed000f6b0afcb6dfcead8c7af"
  ],
  [
    "assets/worlds/01-island/backgrounds/lighthouse-dark.png",
    "7daf00c4715b8532a430f6549ebc14afbf5e054d"
  ],
  [
    "assets/worlds/01-island/backgrounds/lighthouse-light.png",
    "16b9e58ede14e45ea9b5f1de5b4600f0834ec435"
  ],
  [
    "assets/worlds/01-island/backgrounds/market-dark.png",
    "11d78bb6d91e9f2ea77417c99d3902bd8620e937"
  ],
  [
    "assets/worlds/01-island/backgrounds/market-light.png",
    "dc7c061f272e05923a894da009bd018ce1d66e97"
  ],
  [
    "assets/worlds/01-island/discoveries/coast-postcard-dark.png",
    "4806a80ef68950bfc620b9219f6ecd52be6b570f"
  ],
  [
    "assets/worlds/01-island/discoveries/coast-postcard-light.png",
    "bd53c17fed0a7ddb4719e4e74f09e10b06999703"
  ],
  [
    "assets/worlds/01-island/discoveries/hidden-greeting-dark.png",
    "862b8732c06ac9bbc4d819bfcefd5c8336b12dd7"
  ],
  [
    "assets/worlds/01-island/discoveries/hidden-greeting-light.png",
    "d320bd7f01be57c26436b3c81b016af5ca029b00"
  ],
  [
    "assets/worlds/01-island/discoveries/kindness-fountain-dark.png",
    "0211c9be45468189d479eca96d20b556f4df3a8d"
  ],
  [
    "assets/worlds/01-island/discoveries/kindness-fountain-light.png",
    "ec4814eca37ef0c0e79311a989437b082b13dc2a"
  ],
  [
    "assets/worlds/01-island/discoveries/visit-postcard-dark.png",
    "68336fa97f6ee647d7367d00058aa10c401901ec"
  ],
  [
    "assets/worlds/01-island/discoveries/visit-postcard-light.png",
    "1f1b8e68c9602e0cb2a0ef512ccef41eaf74b81f"
  ],
  [
    "assets/worlds/01-island/backgrounds/orchard-dark.png",
    "eb3a223b19c13c9be665f3d21b074f461bbc1789"
  ],
  [
    "assets/worlds/01-island/backgrounds/orchard-light.png",
    "8313c36b60b8df83148a27a002b2f71c486769d9"
  ],
  [
    "assets/worlds/01-island/backgrounds/pier-dark.png",
    "69909a7a460aa35968fcbfbb16fb167eedc6767d"
  ],
  [
    "assets/worlds/01-island/backgrounds/pier-light.png",
    "20896d0f9068ec76cb9d670ed6107d503de39625"
  ]
];
const previousPublic=[
  [
    "public/worlds/arquipelago-primeiras-palavras.webp",
    "public/worlds/01-island/map/map.webp",
    "5de96a06532dbd34cacee03a20bc3a1fbc98c52a"
  ],
  [
    "public/worlds/city-map.webp",
    "public/worlds/04-city/map/map.webp",
    "77ae7fc4319045dc1749aa048dc86546ecc884bd"
  ],
  [
    "public/worlds/desert-map.webp",
    "public/worlds/05-desert/map/map.webp",
    "30e22c763e4b5c8e60ed79643d77dd4b1f173ccc"
  ],
  [
    "public/worlds/fase-1-praca-das-boas-vindas-claro.webp",
    "public/worlds/01-island/backgrounds/praca-das-boas-vindas-light.webp",
    "ef3b19b6fd40e37706b7d88aecb4537e114be435"
  ],
  [
    "public/worlds/fase-1-praca-das-boas-vindas-escuro.webp",
    "public/worlds/01-island/backgrounds/praca-das-boas-vindas-dark.webp",
    "db8fb0408b4ee4f2f8797dbe4514cc104f2fa420"
  ],
  [
    "public/worlds/fase-1-praca-das-boas-vindas.webp",
    "public/worlds/01-island/backgrounds/praca-das-boas-vindas-dark.webp",
    "db8fb0408b4ee4f2f8797dbe4514cc104f2fa420"
  ],
  [
    "public/worlds/fase-book-claro.webp",
    "public/worlds/01-island/backgrounds/book-light.webp",
    "89bd786722894463e40b4b593a71c6e5aee7a088"
  ],
  [
    "public/worlds/fase-book-escuro.webp",
    "public/worlds/01-island/backgrounds/book-dark.webp",
    "aa5cbb29e7b685cea8ffdb21d3803fdfecdd74d9"
  ],
  [
    "public/worlds/fase-crossroads-claro.webp",
    "public/worlds/01-island/backgrounds/crossroads-light.webp",
    "6342ed7c2e5cb95e67cb8c2a2a54c284f6742d55"
  ],
  [
    "public/worlds/fase-crossroads-escuro.webp",
    "public/worlds/01-island/backgrounds/crossroads-dark.webp",
    "5dc3e153bbc846cc05428abbbb464a92fbfbca86"
  ],
  [
    "public/worlds/fase-guardian-claro.webp",
    "public/worlds/01-island/backgrounds/guardian-light.webp",
    "0960dd483b24b77669fdee1c02ad726639745e32"
  ],
  [
    "public/worlds/fase-guardian-escuro.webp",
    "public/worlds/01-island/backgrounds/guardian-dark.webp",
    "20f42634468adf62b20fd0db65a3ea85d8372175"
  ],
  [
    "public/worlds/fase-lighthouse-claro.webp",
    "public/worlds/01-island/backgrounds/lighthouse-light.webp",
    "74eed32d2eb661157dac5e8123a015b266c4cf32"
  ],
  [
    "public/worlds/fase-lighthouse-escuro.webp",
    "public/worlds/01-island/backgrounds/lighthouse-dark.webp",
    "1ceda788775edb9b23a57a29e79d4fb1e5d0861a"
  ],
  [
    "public/worlds/fase-market-claro.webp",
    "public/worlds/01-island/backgrounds/market-light.webp",
    "65e8dbcbff5e2461cbf072e60f3e650d472fe3ba"
  ],
  [
    "public/worlds/fase-market-escuro.webp",
    "public/worlds/01-island/backgrounds/market-dark.webp",
    "bbe9aa583578aeac57ead314e8e5ddd1fc1291b5"
  ],
  [
    "public/worlds/fase-orchard-claro.webp",
    "public/worlds/01-island/backgrounds/orchard-light.webp",
    "5b50a1392cd52852bb8542c025fc363755ba5f70"
  ],
  [
    "public/worlds/fase-orchard-escuro.webp",
    "public/worlds/01-island/backgrounds/orchard-dark.webp",
    "340def59c6a30f825171782b011954dd4fe47ee6"
  ],
  [
    "public/worlds/fase-pier-claro.webp",
    "public/worlds/01-island/backgrounds/pier-light.webp",
    "766b9079d8fe8b35df3450554df6ab17941130d1"
  ],
  [
    "public/worlds/fase-pier-escuro.webp",
    "public/worlds/01-island/backgrounds/pier-dark.webp",
    "8445ace19d2d87e65d9c7ba20ac05f3f85797326"
  ],
  [
    "public/worlds/forest-map.webp",
    "public/worlds/03-forest/map/map.webp",
    "f6e7f461fb58a3a62b62c347fca2b4cab3ecbd9f"
  ],
  [
    "public/worlds/optional/world1/coast-postcard-dark.webp",
    "public/worlds/01-island/discoveries/coast-postcard-dark.webp",
    "5fe06aaf065aa5c35655d3ea3c9880541e4cfd83"
  ],
  [
    "public/worlds/optional/world1/coast-postcard-light.webp",
    "public/worlds/01-island/discoveries/coast-postcard-light.webp",
    "fca52baf643df434d0097743e524ca6143e86d50"
  ],
  [
    "public/worlds/optional/world1/hidden-greeting-dark.webp",
    "public/worlds/01-island/discoveries/hidden-greeting-dark.webp",
    "f6f6985bd5257d9dfefd712f9dcf6bd2f78b6cc6"
  ],
  [
    "public/worlds/optional/world1/hidden-greeting-light.webp",
    "public/worlds/01-island/discoveries/hidden-greeting-light.webp",
    "86579247a3ad589dca704dad88014a5f92f6313c"
  ],
  [
    "public/worlds/optional/world1/kindness-fountain-dark.webp",
    "public/worlds/01-island/discoveries/kindness-fountain-dark.webp",
    "31cff850889db460f439b0c75ffdd745acd389c0"
  ],
  [
    "public/worlds/optional/world1/kindness-fountain-light.webp",
    "public/worlds/01-island/discoveries/kindness-fountain-light.webp",
    "c1e908e6f71e8b41800d7f4b1c3d9fd2fab9a21b"
  ],
  [
    "public/worlds/optional/world1/visit-postcard-dark.webp",
    "public/worlds/01-island/discoveries/visit-postcard-dark.webp",
    "46961991bbe2b8d1ae50cdc57e5cebe25ef2da9b"
  ],
  [
    "public/worlds/optional/world1/visit-postcard-light.webp",
    "public/worlds/01-island/discoveries/visit-postcard-light.webp",
    "2321a162808387c80dd37541f70acc71e1796ce1"
  ],
  [
    "public/worlds/vila-das-conexoes.svg",
    "public/worlds/02-village/map/map.svg",
    "e3acd968f954d9dc7d4e42df383ce7f0e67aa620"
  ]
];
test("Island scene catalog is equivalent to pre-migration phase images and canonical URLs and theme colours",()=>{
 assert.deepEqual(phaseScenes,originalScenes);
 assert.equal(Object.keys(phaseScenes).length,12);
 assert.equal(new Set(Object.values(phaseScenes).map(s=>s.light)).size,8);
 for(const a of Object.values(phaseScenes))for(const url of [a.light,a.dark])assert.ok(existsSync(file("public"+url)),url);
});
test("Island original PNGs are preserved byte-for-byte in the world folder",()=>{
 for(const [path,sha] of originalSources)assert.equal(gitBlob(readFileSync(file(path))),sha,path);
 assert.ok(!existsSync(file("assets/backgrounds/world1")));
});

test("each old public URL resolves to the same artwork via an exact Cloudflare redirect",()=>{
 const redirects=readFileSync(file("public/_redirects"),"utf8").split(/\r?\n/).filter(l=>l.trim()&&!l.startsWith("#")).map(l=>l.trim().split(/\s+/));
 const canonical=new Map();
 for(const [oldPath,newPath,sha] of previousPublic){
  assert.ok(!existsSync(file(oldPath)),oldPath+" no obsolete duplicate");
  assert.deepEqual(redirects.find(r=>r[0]===oldPath.slice(6)),[oldPath.slice(6),newPath.slice(6),"302"]);
  assert.equal(gitBlob(readFileSync(file(newPath))),sha,newPath);
  canonical.set(newPath,sha);
 }
 assert.equal(previousPublic.length,30);
 assert.equal(canonical.size,29);
 assert.equal(new Set(canonical.values()).size,29);
 assert.equal(redirects.length,30);
});
test("all oral mission backgrounds retain their original image identities",()=>{
 for(const [id,pair] of Object.entries({
  "bakery": [
    "ef3b19b6fd40e37706b7d88aecb4537e114be435",
    "db8fb0408b4ee4f2f8797dbe4514cc104f2fa420"
  ],
  "street": [
    "ef3b19b6fd40e37706b7d88aecb4537e114be435",
    "db8fb0408b4ee4f2f8797dbe4514cc104f2fa420"
  ],
  "meetup": [
    "5b50a1392cd52852bb8542c025fc363755ba5f70",
    "340def59c6a30f825171782b011954dd4fe47ee6"
  ],
  "information": [
    "766b9079d8fe8b35df3450554df6ab17941130d1",
    "8445ace19d2d87e65d9c7ba20ac05f3f85797326"
  ],
  "walk": [
    "5b50a1392cd52852bb8542c025fc363755ba5f70",
    "340def59c6a30f825171782b011954dd4fe47ee6"
  ],
  "map": [
    "65e8dbcbff5e2461cbf072e60f3e650d472fe3ba",
    "bbe9aa583578aeac57ead314e8e5ddd1fc1291b5"
  ],
  "trail": [
    "5b50a1392cd52852bb8542c025fc363755ba5f70",
    "340def59c6a30f825171782b011954dd4fe47ee6"
  ],
  "cafe": [
    "766b9079d8fe8b35df3450554df6ab17941130d1",
    "8445ace19d2d87e65d9c7ba20ac05f3f85797326"
  ],
  "station": [
    "6342ed7c2e5cb95e67cb8c2a2a54c284f6742d55",
    "5dc3e153bbc846cc05428abbbb464a92fbfbca86"
  ],
  "help": [
    "74eed32d2eb661157dac5e8123a015b266c4cf32",
    "1ceda788775edb9b23a57a29e79d4fb1e5d0861a"
  ],
  "note": [
    "89bd786722894463e40b4b593a71c6e5aee7a088",
    "aa5cbb29e7b685cea8ffdb21d3803fdfecdd74d9"
  ],
  "city": [
    "6342ed7c2e5cb95e67cb8c2a2a54c284f6742d55",
    "5dc3e153bbc846cc05428abbbb464a92fbfbca86"
  ]
})){
  const s=applicationScenes[id];assert.ok(s,id);
  assert.deepEqual([s.light,s.dark].map(url=>gitBlob(readFileSync(file("public"+url)))),pair,id);
 }
});
