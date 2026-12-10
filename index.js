const puppeteer = require('puppeteer');
const axios = require('axios');
const Tesseract = require('tesseract.js');
const fs = require('fs');

const FIREBASE_URL = process.env.FIREBASE_URL;

async function scrapeRobloxWithOCR() {
  console.log("1. Headless browser start kar raha hu...");
  
  const browser = await puppeteer.launch({
    headless: "new",
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  });
  
  const page = await browser.newPage();
  
  try {
    await page.setViewport({ width: 1280, height: 2000 });
    console.log("2. Website open kar raha hu...");
    
    await page.goto('https://status.roblox.com/pages/59db90dbcdeb2f04dadcf16d', { 
      waitUntil: 'networkidle2', 
      timeout: 60000 
    });

    console.log("3. Data render hone ka wait kar raha hu...");
    await new Promise(r => setTimeout(r, 5000));

    console.log("4. Screenshot le raha hu...");
    const screenshotPath = 'roblox_status.png';
    await page.screenshot({ path: screenshotPath, fullPage: true });

    await browser.close();

    console.log("5. OCR (Image to Text) chalu ho raha hai...");
    const { data: { text } } = await Tesseract.recognize(
      screenshotPath,
      'eng',
      { logger: m => console.log(m.status, Math.round(m.progress * 100) + '%') }
    );

    console.log("6. Text mil gaya, Firebase me save kar raha hu...");

    await axios.put(`${FIREBASE_URL}/roblox_status.json`, {
      lastUpdated: Date.now(),
      rawText: text
    });
    
    console.log("✅ Data successfully Firebase me save ho gaya!");

  } catch (error) {
    console.error("❌ Error aaya bhai:", error.message);
    if (browser) await browser.close();
    process.exit(1);
  }
}

scrapeRobloxWithOCR();
