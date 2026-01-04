const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  try {
    // Login
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'testuser@example.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button:has-text("Login")');
    await page.waitForNavigation();
    
    console.log('✓ Logged in');
    
    // Check profile name
    await page.goto('http://localhost:5173/profile');
    const username = await page.inputValue('input[value*="testuser"]');
    console.log('✓ Profile username:', username);
    
    // Go to attractions
    await page.goto('http://localhost:5173/attractions');
    await page.waitForTimeout(2000);
    
    // Create new attraction
    await page.click('button:has-text("+ New")');
    await page.waitForNavigation();
    
    await page.fill('input[placeholder*="name" i]', 'Test Attraction');
    await page.fill('input[placeholder*="address" i]', 'Test Address');
    await page.fill('input[placeholder*="description" i]', 'Test Description');
    
    await page.click('button:has-text("Add")');
    await page.waitForTimeout(2000);
    
    console.log('✓ Created new attraction');
    
    // Go to itineraries
    await page.goto('http://localhost:5173/itineraries');
    await page.waitForTimeout(2000);
    
    // Create new itinerary
    await page.click('button:has-text("+ New")');
    await page.waitForNavigation();
    
    await page.fill('input[placeholder*="itinerary" i]', 'Test Itinerary');
    await page.fill('input[type="date"]', '2025-01-15');
    const endDateInputs = await page.$$('input[type="date"]');
    if (endDateInputs.length > 1) {
      await endDateInputs[1].fill('2025-01-20');
    }
    
    await page.click('button:has-text("Create")');
    await page.waitForTimeout(2000);
    
    console.log('✓ Created new itinerary');
    
    // Add attraction to itinerary
    await page.click('button:has-text("Add Attraction")');
    await page.waitForTimeout(1000);
    
    const attractionSelect = await page.$('select');
    if (attractionSelect) {
      await attractionSelect.selectOption({ label: 'Test Attraction' });
      await page.fill('input[placeholder*="day" i]', '1');
      await page.click('button:has-text("Add")');
      await page.waitForTimeout(2000);
      console.log('✓ Added attraction to itinerary');
    } else {
      console.log('✗ Could not find attraction select');
    }
    
    // Check if attraction appears
    const attractionTitle = await page.textContent('p:has-text("Test Attraction")');
    if (attractionTitle) {
      console.log('✓ Attraction displayed in itinerary');
    } else {
      console.log('✗ Attraction not displayed');
    }
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await browser.close();
  }
})();
