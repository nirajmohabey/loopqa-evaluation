import { existsSync } from 'node:fs';
import { isIPv4 } from 'node:net';
import { defineConfig } from '@playwright/test';

const envFile = new URL('./.env', import.meta.url);
if (existsSync(envFile)) process.loadEnvFile(envFile);

const baseURL = 'https://create-asana-like-pr-39y5.bolt.host/';
const demoIP = process.env.DEMO_IPV4;
if (demoIP && !isIPv4(demoIP)) throw new Error('DEMO_IPV4 must be a single IPv4 address.');

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: 2,
  forbidOnly: Boolean(process.env.CI),
  reporter: [['./support/redact-inputs.js'], ['list'], ['html', { open: 'never' }]],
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
