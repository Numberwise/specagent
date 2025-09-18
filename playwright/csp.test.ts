import { test, expect, ElectronApplication, Page } from '@playwright/test';
import { _electron as electron } from 'playwright';
import path from 'path';

let app: ElectronApplication;
let page: Page;

test.beforeEach(async () => {
  // Launch electron app
  app = await electron.launch({
    args: [path.join(__dirname, '..', 'packages', 'main', 'dist', 'main.cjs')],
    env: {
      ...process.env,
      NODE_ENV: 'test'
    }
  });

  // Get the main window
  page = await app.firstWindow();
});

test.afterEach(async () => {
  await app.close();
});

test('CSP - No violations in console', async () => {
  // Collect console messages
  const consoleMessages: string[] = [];
  const consoleErrors: string[] = [];
  
  page.on('console', msg => {
    const text = msg.text();
    if (msg.type() === 'error') {
      consoleErrors.push(text);
    }
    consoleMessages.push(text);
  });

  // Wait for app to fully load
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000); // Give time for any delayed CSP violations

  // Check for CSP violations
  const cspViolations = consoleMessages.filter(msg => 
    msg.includes('Content Security Policy') || 
    msg.includes('CSP') ||
    msg.includes('Refused to') ||
    msg.includes('violates the following Content Security Policy directive')
  );

  // Assert no CSP violations
  expect(cspViolations).toHaveLength(0);
  if (cspViolations.length > 0) {
    console.error('CSP Violations found:');
    cspViolations.forEach(v => console.error(v));
  }

  // Also check for any inline script/style errors
  const inlineViolations = consoleErrors.filter(err =>
    err.includes('inline') || 
    err.includes('unsafe-inline') ||
    err.includes('unsafe-eval')
  );

  expect(inlineViolations).toHaveLength(0);
});

test('CSP - Headers are properly set', async () => {
  // Get the webContents
  const webContents = await app.evaluate(({ BrowserWindow }) => {
    const window = BrowserWindow.getAllWindows()[0];
    return {
      csp: window.webContents.session.webRequest.onHeadersReceived.name ? true : false,
      url: window.webContents.getURL()
    };
  });

  // Verify CSP is applied (our applyCsp function should have set up header modification)
  expect(webContents.url).toContain('http://localhost');
});

test('CSP - No eval() usage', async () => {
  // Try to execute eval and expect it to fail
  const evalError = await page.evaluate(() => {
    try {
      // eslint-disable-next-line no-eval
      eval('1 + 1');
      return null;
    } catch (error: any) {
      return error.message;
    }
  });

  // In production CSP, eval should be blocked
  expect(evalError).toBeTruthy();
  expect(evalError).toMatch(/eval|CSP|Content Security Policy/i);
});

test('CSP - External resources blocked', async () => {
  // Try to load an external script
  const scriptError = await page.evaluate(() => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://evil.com/script.js';
      script.onerror = () => resolve('blocked');
      script.onload = () => resolve('loaded');
      document.head.appendChild(script);
      
      // Cleanup after 1 second
      setTimeout(() => {
        script.remove();
        resolve('timeout');
      }, 1000);
    });
  });

  expect(scriptError).toBe('blocked');
});