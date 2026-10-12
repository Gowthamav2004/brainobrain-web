const { Jimp } = require('jimp');

async function removeBackground() {
  try {
    const image = await Jimp.read('src/assets/franchising.jpg');
    
    // We want to loop through every pixel
    image.scan(0, 0, image.bitmap.width, image.bitmap.height, function (x, y, idx) {
      // Get the RGBA values of the current pixel
      const r = this.bitmap.data[idx + 0];
      const g = this.bitmap.data[idx + 1];
      const b = this.bitmap.data[idx + 2];
      
      // If the pixel is very light/white, make it transparent
      if (r > 240 && g > 240 && b > 240) {
        this.bitmap.data[idx + 3] = 0; // Set alpha to 0 (transparent)
      }
    });

    await image.write('src/assets/franchising.png');
    console.log('Successfully saved to src/assets/franchising.png');
  } catch (error) {
    console.error('Error:', error);
  }
}

removeBackground();
