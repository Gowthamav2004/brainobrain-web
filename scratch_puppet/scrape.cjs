const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');
const url = require('url');

const targetUrl = 'http://www.brainobrain.com/gallery.html';
const outputDir = path.resolve(__dirname, '../public/images/gallery');

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

(async () => {
  console.log('Launching browser...');
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  
  console.log(`Navigating to ${targetUrl}...`);
  await page.goto(targetUrl, { waitUntil: 'networkidle2' });
  
  // wait for images to load
  await new Promise(r => setTimeout(r, 3000));
  
  // scroll down multiple times
  for (let i = 0; i < 5; i++) {
    await page.evaluate(() => window.scrollBy(0, 1000));
    await new Promise(r => setTimeout(r, 1000));
  }

  // Get image URLs
  const imageUrls = await page.evaluate(() => {
    const images = Array.from(document.querySelectorAll('img'));
    return images.map(img => img.src).filter(src => src && !src.startsWith('data:'));
  });
  
  console.log(`Found ${imageUrls.length} images.`);
  
  await browser.close();
  
  let count = 0;
  
  // Filter for unique, jpg/png and download up to 15
  const uniqueUrls = [...new Set(imageUrls)].filter(u => u.toLowerCase().match(/\.(jpg|jpeg|png)$/));
  
  console.log(`Downloading ${Math.min(15, uniqueUrls.length)} images...`);
  
  for (const imgUrl of uniqueUrls.slice(0, 15)) {
    const filename = path.basename(new url.URL(imgUrl).pathname);
    if (!filename) continue;
    const dest = path.join(outputDir, filename);
    
    const file = fs.createWriteStream(dest);
    const client = imgUrl.startsWith('https') ? https : http;
    
    await new Promise((resolve, reject) => {
      client.get(imgUrl, (response) => {
        response.pipe(file);
        file.on('finish', () => {
          file.close();
          console.log(`Downloaded ${filename}`);
          resolve();
        });
      }).on('error', (err) => {
        fs.unlink(dest, () => {});
        console.error(`Error downloading ${imgUrl}: ${err.message}`);
        resolve(); // Continue with next
      });
    });
  }
  
  console.log('Done!');
})();
