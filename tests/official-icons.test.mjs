import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {inflateSync} from "node:zlib";

const file = path => readFileSync(new URL("../" + path, import.meta.url));

test("official book-fox icon and valid installation PNGs", () => {
  const svg = file("public/icon.svg").toString();
  assert.match(svg, /<rect[^>]*fill="#247B9A"/);
  assert.match(svg, /livro-raposa/);
  assert.match(svg, /<circle cx="192" cy="269" r="39" fill="#0972D9"\/>/);
  assert.match(svg, /<circle cx="318" cy="269" r="39" fill="#22B73B"\/>/);

  for (const [name, size] of [["icon-192.png", 192], ["icon-512.png", 512],
                              ["icon-maskable-512.png", 512], ["apple-touch-icon.png", 180]]) {
    const png = file("public/" + name);
    assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", name);
    assert.equal(png.readUInt32BE(16), size, name);
    assert.equal(png.readUInt32BE(20), size, name);
    assert.equal(png[24], 8, name); // 8 bits per channel
    assert.equal(png[25], 6, name); // RGBA export of the approved SVG
    const chunks = [];
    for (let i = 8; i < png.length;) {
      const length = png.readUInt32BE(i);
      const type = png.subarray(i + 4, i + 8).toString();
      assert.ok(i + 12 + length <= png.length, `${name}: truncated ${type}`);
      if (type === "IDAT") chunks.push(png.subarray(i + 8, i + 8 + length));
      i += 12 + length;
    }
    assert.ok(chunks.length, `${name}: no image data`);
    const raw = inflateSync(Buffer.concat(chunks));
    const stride = 4 * size;
    assert.equal(raw.length, size * (stride + 1), name);
    for (let y = 0; y < size; y++) {
      const filter = raw[y * (stride + 1)];
      assert.ok(filter <= 4, `${name}: invalid scanline filter`);
    }
  }

  const manifest = JSON.parse(file("public/manifest.webmanifest"));
  assert.equal(manifest.theme_color, "#247B9A");
  const maskable = manifest.icons.find(icon => icon.purpose === "maskable");
  assert.equal(new URL(maskable.src, "https://lexorune.test").pathname, "/icon-maskable-512.png");
  const html = file("index.html").toString();
  assert.match(html, /href="\/icon\.svg(?:\?[^\"]*)?"/);
  assert.match(html, /href="\/apple-touch-icon\.png(?:\?[^\"]*)?"/);
  assert.match(file("src/App.tsx").toString(), /src="\/icon\.svg(?:\?[^\"]*)?"/);
  assert.doesNotMatch(file("src/App.tsx").toString(), /Vers�o de desenvolvimento 0\.0\.7/);
});
