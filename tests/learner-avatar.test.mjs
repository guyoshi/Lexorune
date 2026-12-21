import test from "node:test";import assert from "node:assert/strict";import {existsSync} from "node:fs";import {avatarFaces,avatarPath,avatarAtlasCell,avatarColours,parseAvatar,avatarDefault,avatarKey} from "../src/lib/learner-avatar.ts";
test("all approved avatar choices reference existing portraits and no arbitrary URL",()=>{for(const face of avatarFaces)assert.ok(existsSync("public"+avatarPath(face)),face);assert.deepEqual(parseAvatar({face:"https://bad",colour:"url(foo)"}),avatarDefault);assert.deepEqual(parseAvatar({face:"rabbit",colour:avatarColours[2]}),{face:"rabbit",colour:avatarColours[2]});assert.notEqual(avatarKey("one"),avatarKey("two"));});

test("illustrated atlas covers all other avatars and the dedicated portraits are separate",()=>{const cells=avatarFaces.filter(face=>face!=="lexo"&&face!=="butterfly").map(face=>avatarAtlasCell(face));assert.equal(cells.length,14);assert.equal(new Set(cells.map(cell=>cell.join(","))).size,14);for(const [column,row] of cells){assert.ok(column>=0&&column<5);assert.ok(row>=0&&row<3);}assert.equal(avatarAtlasCell("lexo"),null);assert.equal(avatarAtlasCell("butterfly"),null);assert.equal(avatarPath("rabbit"),"/worlds/02-village/lexovila/npc/faces/portrait-atlas.webp");});

test("dedicated portraits use independent assets for Lexo and the butterfly",()=>{
 assert.equal(avatarAtlasCell("lexo"),null);assert.equal(avatarAtlasCell("butterfly"),null);
 assert.match(avatarPath("lexo"),/lexo-profile\.webp$/);assert.match(avatarPath("butterfly"),/butterfly-portrait\.webp$/);
});
