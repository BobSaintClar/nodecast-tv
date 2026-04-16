/**
 * Icon generator script for NodeCast TV Electron app.
 *
 * Requires: npm install sharp (run once to generate icons)
 * Usage: node electron/generate-icon.js
 *
 * Generates:
 *   electron/icon.png  (256x256 - used by Electron window & tray, and electron-builder auto-converts to .ico)
 */

const fs = require('fs');
const path = require('path');

async function generateIcon() {
    let sharp;
    try {
        sharp = require('sharp');
    } catch {
        console.error('sharp is required to generate icons. Run: npm install sharp --save-dev');
        console.error('Then re-run: node electron/generate-icon.js');
        process.exit(1);
    }

    const svgPath = path.join(__dirname, '..', 'public', 'favicon.svg');
    const svg = fs.readFileSync(svgPath);

    // Generate 256x256 PNG (electron-builder auto-converts to .ico for Windows)
    await sharp(svg)
        .resize(256, 256)
        .png()
        .toFile(path.join(__dirname, 'icon.png'));

    console.log('Generated electron/icon.png (256x256)');
}

generateIcon().catch(console.error);
