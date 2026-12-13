import { existsSync } from 'node:fs';
import { isIPv4 } from 'node:net';
import { defineConfig } from '@playwright/test';

const envFile = new URL('./.env', import.meta.url);
if (existsSync(envFile)) process.loadEnvFile(envFile);

const baseURL = 'https://create-asana-like-pr-39y5.bolt.host/';
const demoIP = process.env.DEMO_IPV4;
if (demoIP && !isIPv4(demoIP)) throw new Error('DEMO_IPV4 must be a single IPv4 address.');

// The VS Code test server and UI mode don't write the CLI's .last-run.json.
const interactive = process.argv[2] === 'test-server' ||
  process.argv.some(arg => /^--ui(?:-host|-port)?(?:=|$)/.test(arg));
const reportFolder = interactive ? 'playwright-interactive/report' : 'playwright-report';

export default defineConfig({
  testDir: './tests',
  outputDir: interactive ? 'playwright-interactive/results' : 'test-results',
  fullyParallel: true,
  workers: 2,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.argv.includes('--list') ? [['list']] : [
    ['./support/redact-inputs.js'],
    ['list'],
    ['html', { open: 'never', outputFolder: reportFolder }]
  ],
  use: {
    baseURL,
    browserName: 'chromium',
    launchOptions: {
      args: demoIP ? [`--host-resolver-rules=MAP ${new URL(baseURL).hostname} ${demoIP}`] : []
    },
    viewport: { width: 1440, height: 900 },
    screenshot: 'only-on-failure'
  }
});
