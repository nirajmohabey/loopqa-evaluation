# LoopQA project board tests

Six independent Playwright tests cover the Web Application and Mobile Application boards. Each row in the JSON file specifies a project, column, task title, and complete set of expected tags.

## Run the suite

Use Node.js 22.12 or newer. From the project folder, install the dependencies and Chromium.

```sh
npm ci
npx playwright install chromium
```

On Linux systems that need browser libraries, use `npx playwright install --with-deps chromium`.

Copy `.env.example` to `.env` and set the demo username and password from the evaluation brief. On Windows PowerShell, use `Copy-Item .env.example .env`. On macOS or Linux, use `cp .env.example .env`. The same variables can also be set in your shell.

```sh
npm test
npm run report
```

To run one case, use `npm test -- --grep "Offline mode"`. To run with a visible browser, use `npm test -- --headed`.

## What each test verifies

1. Sign in through the login form in a fresh browser context. The Logout button confirms that authentication succeeded.
2. Choose the project in the navigation and check the active board heading.
3. Find the named column in the main board. Its heading includes the current card count.
4. Find the exact task heading inside that column. Count the badges on its card and check each expected label for visibility. Badge order may change.

## Add a case

Add one object to `data/board-cases.json`. The loop in `tests/board.spec.js` creates a separately reported test for each object. The board interactions and assertions live in `support/board.js`.

The HTML report groups the login, navigation, and card checks into named steps. Failed tests include a screenshot. Local credentials, screenshots, and generated reports are excluded from Git.

## Verification

On December 5, 2026, all six cases passed against the hosted demo in headless Chromium 143 using Playwright 1.57.0, two workers, and zero retries. The run took 24.5 seconds.
