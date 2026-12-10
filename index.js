const puppeteer = require('puppeteer');
const axios = require('axios');

const FIREBASE_URL = process.env.FIREBASE_URL;

async function scrapeRobloxText() {
  console.log("1. Headless browser start kar raha hu...");
  
  const browser = await puppeteer.launch({
    headless: "new",
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  });
  
  const page = await browser.newPage();
  
  try {
    console.log("2. Website open kar raha hu...");
    await page.goto('https://status.roblox.com/pages/59db90dbcdeb2f04dadcf16d', { 
      waitUntil: 'networkidle2', 
      timeout: 60000 
    });

    console.log("3. Text ko load hone ka wait kar raha hu...");
    // Thoda wait taaki JavaScript load hokar text render kar de
    await new Promise(r => setTimeout(r, 4000)); 

    console.log("4. Page se saara text nikaal raha hu (innerText)...");
    
    // YEH HAI ASLI JAADU: document.body.innerText se screen ka saaf text milta hai, 
    // HTML tags (<div>, <script> etc.) nahi aate.
    const pageText = await page.evaluate(() => {
        // Status page ka main content dhoondhne ke liye (optional, par achha hai)
        const mainContent = document.querySelector('main') || document.body;
        return mainContent.innerText;
    });

    await browser.close();

    console.log("5. Text mil gaya! Firebase me save kar raha hu...");

    // Firebase mein data bhej rahe hain
    await axios.put(`${FIREBASE_URL}/roblox_status.json`, {
      lastUpdated: Date.now(),
      rawText: pageText
    });
    
    console.log("✅ Data successfully Firebase me save ho gaya!");

  } catch (error) {
    console.error("❌ Error aaya bhai:", error.message);
    if (browser) await browser.close();
    process.exit(1);
  }
}

scrapeRobloxText();
