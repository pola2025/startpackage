// icon.svg → app.ico (16~256). 아이콘을 바꿀 때만 실행한다: node make-icon.mjs
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const here = new URL("./", import.meta.url);
const svg = await readFile(new URL("icon.svg", here));
const sizes = [16, 20, 24, 32, 40, 48, 64, 128, 256];
const images = await Promise.all(
  sizes.map((s) => sharp(svg, { density: 300 }).resize(s, s).png().toBuffer()),
);
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(sizes.length, 4);
let offset = head.length;
sizes.forEach((s, i) => {
  const at = 6 + 16 * i;
  head.writeUInt8(s % 256, at);
  head.writeUInt8(s % 256, at + 1);
  head.writeUInt16LE(1, at + 4);
  head.writeUInt16LE(32, at + 6);
  head.writeUInt32LE(images[i].length, at + 8);
  head.writeUInt32LE(offset, at + 12);
  offset += images[i].length;
});
await writeFile(new URL("app.ico", here), Buffer.concat([head, ...images]));
