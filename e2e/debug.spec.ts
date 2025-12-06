import { test, expect } from '@playwright/test';

test('debug app', async ({ page }) => {
  // Listen for console logs
  page.on('console', msg => console.log(`BROWSER LOG: ${msg.type()}: ${msg.text()}`));
  page.on('pageerror', err => console.log(`BROWSER ERROR: ${err}`));
  page.on('requestfailed', request => console.log(`REQUEST FAILED: ${request.url()} ${request.failure()?.errorText}`));

  console.log('Navigating to home page...');
  await page.goto('/');
  
  console.log('Waiting for grid...');
  // Allow some time for app to load
  await page.waitForTimeout(5000);
  
  // Take a screenshot
  await page.screenshot({ path: 'debug-screenshot.png', fullPage: true });
  console.log('Screenshot taken');

  // Check for grid
  const grid = page.locator('ag-grid-angular');
  await expect(grid).toBeVisible();
  
  // Check if any rows
  const rows = page.locator('.ag-center-cols-container .ag-row');
  const count = await rows.count();
  console.log(`Found ${count} rows`);
});

