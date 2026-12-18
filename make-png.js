// SVG -> PNG (sharp იდგმება @capacitor/assets-თან ერთად)
const sharp = require('sharp');
const jobs = [
  ['icon-only', 1024], ['icon-foreground', 1024], ['icon-background', 1024],
  ['splash', 2732], ['splash-dark', 2732]
];
(async () => {
  for (const [n, s] of jobs) {
    const src = n === 'splash-dark' ? 'splash' : n;
    await sharp(`assets/${src}.svg`, { density: 300 }).resize(s, s).png().toFile(`assets/${n}.png`);
  }
  console.log('PNG ready');
})();
