const { Jimp } = require('jimp');
const path = require('path');
const fs = require('fs');

const assets = 'C:/Users/Admin/.cursor/projects/g-Code-brainobrain-web/assets';
const outDir = path.join(__dirname, '../public/intro');

const frames = [
  ['greeny-step-a.jpg', 'walk-1.png'],
  ['greeny-step-knee2.jpg', 'walk-2.png'],
  ['greeny-step-c.jpg', 'walk-3.png'],
  ['greeny-step-knee.jpg', 'walk-4.png']
];

function isMagenta(r, g, b) {
  return r > 145 && b > 80 && g < 160 && r - g > 45 && b - g > 15;
}

async function cutFrame(srcName, destName) {
  const image = await Jimp.read(path.join(assets, srcName));
  const { width, height, data } = image.bitmap;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    if (isMagenta(r, g, b)) {
      data[i + 3] = 0;
    }
  }

  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const alpha = data[(y * width + x) * 4 + 3];
      if (alpha > 24) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  image.crop({ x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 });
  image.resize({ h: 720 });

  const canvas = new Jimp({ width: 560, height: 720, color: 0x00000000 });
  const offsetX = Math.round((560 - image.bitmap.width) / 2);
  canvas.composite(image, Math.max(0, offsetX), 720 - image.bitmap.height);

  const dest = path.join(outDir, destName);
  await canvas.write(dest);
  console.log('wrote', dest);
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  for (const [src, dest] of frames) {
    await cutFrame(src, dest);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
