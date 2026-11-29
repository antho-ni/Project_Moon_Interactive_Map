const fs = require('fs');
const c = fs.readFileSync('map_src.txt', 'utf8');
// strip 'MAP_SRC = "' prefix and '";' suffix
const s = c.replace(/^MAP_SRC = "/, '').replace(/";$/, '');
const ts = `export const MAP_SRC = "${s}";\n`;
fs.writeFileSync('src/mapTexture.ts', ts);
console.log('wrote src/mapTexture.ts', ts.length, 'chars');
fs.unlinkSync('map_src.txt');
fs.unlinkSync('extract.cjs');
