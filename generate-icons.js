const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

function createIcon(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  // Create gradient background
  const gradient = ctx.createLinearGradient(0, 0, size, size);
  gradient.addColorStop(0, '#4285f4');
  gradient.addColorStop(1, '#3367d6');
  
  // Fill background
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  // Draw shield shape
  ctx.fillStyle = '#34a853';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(1, size / 32);
  
  const shieldWidth = size * 0.6;
  const shieldHeight = size * 0.7;
  const shieldX = (size - shieldWidth) / 2;
  const shieldY = size * 0.15;
  
  ctx.beginPath();
  ctx.moveTo(shieldX + shieldWidth * 0.5, shieldY);
  ctx.lineTo(shieldX + shieldWidth, shieldY + shieldHeight * 0.15);
  ctx.lineTo(shieldX + shieldWidth, shieldY + shieldHeight * 0.6);
  ctx.quadraticCurveTo(shieldX + shieldWidth * 0.5, shieldY + shieldHeight, shieldX, shieldY + shieldHeight * 0.6);
  ctx.lineTo(shieldX, shieldY + shieldHeight * 0.15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Draw arrows
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#ffffff';
  
  // Left arrow (incoming)
  const arrowSize = size * 0.15;
  const leftArrowX = size * 0.2;
  const leftArrowY = size * 0.45;
  
  ctx.beginPath();
  ctx.moveTo(leftArrowX, leftArrowY);
  ctx.lineTo(leftArrowX + arrowSize, leftArrowY);
  ctx.lineTo(leftArrowX + arrowSize, leftArrowY - arrowSize * 0.3);
  ctx.lineTo(leftArrowX + arrowSize * 1.5, leftArrowY + arrowSize * 0.2);
  ctx.lineTo(leftArrowX + arrowSize, leftArrowY + arrowSize * 0.7);
  ctx.lineTo(leftArrowX + arrowSize, leftArrowY + arrowSize * 0.4);
  ctx.lineTo(leftArrowX, leftArrowY + arrowSize * 0.4);
  ctx.closePath();
  ctx.fill();

  // Right arrow (outgoing)
  const rightArrowX = size * 0.8;
  const rightArrowY = size * 0.55;
  
  ctx.beginPath();
  ctx.moveTo(rightArrowX, rightArrowY);
  ctx.lineTo(rightArrowX - arrowSize, rightArrowY);
  ctx.lineTo(rightArrowX - arrowSize, rightArrowY + arrowSize * 0.3);
  ctx.lineTo(rightArrowX - arrowSize * 1.5, rightArrowY - arrowSize * 0.2);
  ctx.lineTo(rightArrowX - arrowSize, rightArrowY - arrowSize * 0.7);
  ctx.lineTo(rightArrowX - arrowSize, rightArrowY - arrowSize * 0.4);
  ctx.lineTo(rightArrowX, rightArrowY - arrowSize * 0.4);
  ctx.closePath();
  ctx.fill();

  // Center dot
  ctx.beginPath();
  ctx.arc(size * 0.5, size * 0.45, size * 0.04, 0, 2 * Math.PI);
  ctx.fill();

  // Add "API" text for larger icons
  if (size >= 48) {
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${size * 0.12}px Arial`;
    ctx.textAlign = 'center';
    ctx.fillText('API', size * 0.5, size * 0.75);
  }

  return canvas.toBuffer('image/png');
}

// Generate icons for all required sizes
const sizes = [16, 48, 128];

sizes.forEach(size => {
  const iconPath = path.join(__dirname, 'icons', `icon${size}.png`);
  const iconBuffer = createIcon(size);
  fs.writeFileSync(iconPath, iconBuffer);
  console.log(`Created ${iconPath} (${size}x${size})`);
});

console.log('\n✅ All icons generated successfully!');
console.log('The extension is now ready to be loaded into Chrome.');
