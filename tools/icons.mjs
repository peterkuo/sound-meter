// Original dial with a warm needle, drawn in normalized coordinates.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}
function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length),input,number(crc32(input))]);
}
mkdirSync('icons',{recursive:true});
for (const n of [180,192,512]) {
  const data = Buffer.alloc((n*3+1)*n);
  for (let y=0;y<n;y++) for (let x=0;x<n;x++) {
    const dx = (x+.5)/n-.5, dy = .68-(y+.5)/n;
    const a = Math.atan2(dx,dy), r = Math.hypot(dx,dy);
    let color = 0xf5f3eb;
    if (Math.abs(a)<1.22 && r>.32 && r<.405)
      color = a<0 ? 0x497362 : a<.49 ? 0xdaa04b : 0xca6447;
    if (Math.abs(a)<1.23 && Math.abs(Math.sin(a*13))<.22 && r>.25 && r<.3) color=0x343931;
    if (Math.abs(a-.38)*r < .042-.09*r && r<.35) color=0xe35925;
    if (r<.08) color=0x343931;
    data.writeUIntBE(color, y*(n*3+1)+1+x*3, 3);
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a','hex'),
    chunk('IHDR',Buffer.concat([number(n),number(n),Buffer.from([8,2,0,0,0])])),
    chunk('IDAT',deflateSync(data)),chunk('IEND',Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-'+n+'.png',png);
}
