import { BrowserWindow } from 'electron';

const CSP_POLICY = [
  "default-src 'self';",
  "script-src 'self';", // Remove 'unsafe-inline' for better security
  "style-src 'self' 'unsafe-inline';", // Keep for now due to Mantine
  "img-src 'self' data: blob:;",
  "font-src 'self' data:;",
  "connect-src 'self' ws://localhost:* http://localhost:*;",
  "worker-src 'none';",
  "object-src 'none';",
  "frame-src 'none';"
].join(' ');

export function applyCsp(window: BrowserWindow) {
  const isDev = process.env.NODE_ENV === 'development';
  
  // In development, we need to allow Vite's inline scripts
  const cspPolicy = isDev ? [
    "default-src 'self';",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval';", // Vite needs these in dev
    "style-src 'self' 'unsafe-inline';",
    "img-src 'self' data: blob:;",
    "font-src 'self' data:;",
    "connect-src 'self' ws://localhost:* http://localhost:*;",
    "worker-src 'none';",
    "object-src 'none';",
    "frame-src 'none';"
  ].join(' ') : CSP_POLICY;
  
  window.webContents.session.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [cspPolicy]
      }
    });
  });
  
  // Monitor CSP violations
  window.webContents.on('console-message', (event, level, message) => {
    if (message.includes('Content Security Policy') || message.includes('Refused to')) {
      console.warn('CSP Violation:', message);
      if (!isDev) {
        // In production, you might want to send this to a logging service
        console.error('Production CSP violation detected!');
      }
    }
  });
}
