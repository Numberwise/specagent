import { test, expect, _electron as electron, ElectronApplication, Page } from '@playwright/test';
import path from 'path';

let app: ElectronApplication;
let page: Page;

test.beforeAll(async () => {
  // Launch electron app
  app = await electron.launch({
    args: [path.join(__dirname, '../packages/main/dist/main.cjs')]
  });
  
  // Get the first window
  page = await app.firstWindow();
  
  // Wait for app to be ready
  await page.waitForLoadState('domcontentloaded');
});

test.afterAll(async () => {
  await app.close();
});

test.describe('SpecAgent Smoke Tests', () => {
  test('main window should load', async () => {
    const title = await page.title();
    expect(title).toBe('SpecAgent');
  });
  
  test('preload API should be exposed', async () => {
    const hasApi = await page.evaluate(() => {
      return typeof window.api !== 'undefined';
    });
    expect(hasApi).toBe(true);
  });
  
  test('IPC roundtrip should work', async () => {
    // Test settings IPC
    const settings = await page.evaluate(async () => {
      return await window.api.settings.get();
    });
    
    expect(settings).toHaveProperty('theme');
    expect(['light', 'dark']).toContain(settings.theme);
  });
  
  test('file API should be accessible', async () => {
    const hasFileApi = await page.evaluate(() => {
      return typeof window.api.files === 'object' &&
             typeof window.api.files.list === 'function' &&
             typeof window.api.files.read === 'function';
    });
    expect(hasFileApi).toBe(true);
  });
  
  test('UI components should render', async () => {
    // Check for main UI elements
    await expect(page.locator('text=SpecAgent')).toBeVisible();
    
    // Check for route tabs
    await expect(page.locator('text=Story Definition')).toBeVisible();
    await expect(page.locator('text=Agent Competition')).toBeVisible();
    
    // Check for view switcher
    await expect(page.locator('text=Constraints')).toBeVisible();
    await expect(page.locator('text=Files')).toBeVisible();
  });
});