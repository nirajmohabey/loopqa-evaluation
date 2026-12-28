# LoopQA board evaluation

Six JavaScript tests check task placement and tags in the Web Application and Mobile Application boards. They run against the [assigned demo](https://create-asana-like-pr-39y5.bolt.host/).

## Run on Windows

Open [LoopQA.code-workspace](LoopQA.code-workspace) in VS Code and start a Command Prompt terminal. Use Node.js 22.12 or newer. Run the setup commands once per checkout.

```bat
npm ci
npx playwright install chromium
if not exist .env copy .env.example .env
```

Open `.env` and enter `DEMO_USERNAME` and `DEMO_PASSWORD` from the assessment. The Playwright config loads this file for npm, the Playwright CLI and the VS Code Testing panel. Existing environment variables take precedence. Run all six cases in one visible browser worker, then open the report.

```bat
npm run test:headed
npm run report
```

In VS Code, **Tasks → Run Test Task** runs the same headed suite. For a headless run, use `npm test`. To run a single case, use `npm test -- --grep "Offline mode"`. Leave the report terminal running while viewing the results.

Run `npm run test:checks` for offline regression tests of visible tag text, incomplete cases and login error redaction. They use local Chromium and leave the live test reports untouched.

## How a scenario works

Each entry in [board-cases.json](data/board-cases.json) defines a project, column, task title, and expected tags. [board.spec.js](tests/board.spec.js) registers a separate test for each entry. Each gets a fresh browser context and signs in through the login form.

[board.js](support/board.js) opens the requested project and verifies the active board heading. It finds the task inside the named column, then checks the badges on that specific card. The badges must all be visible and match the full list of labels, in any order.

To cover another task, add one object to the JSON array with the same four fields. Its project, column, and task title appear in the test name and HTML report.

## Reading failures

Open the failed case in the HTML report to find the first failed step and its screenshot. A connection error at `page.goto('/')` means the browser could not load the login page. No card or tag assertion has run at that point.

If every case shows `ERR_SSL_PROTOCOL_ERROR` or `ERR_CONNECTION_REFUSED`, open the [demo login page](https://create-asana-like-pr-39y5.bolt.host/) in a browser on the same computer. If a network filter blocks the site, switch to a trusted connection where the login page loads, then rerun the suite. Keep certificate checks enabled.

If an authorized VPN resolves only the demo hostname to `127.0.0.1`, you can set `DEMO_IPV4` in the ignored `.env` to a verified current address for that hostname. The override applies only to the assigned host in Playwright's Chromium browser. The URL and TLS certificate checks stay unchanged. Remove the setting when normal DNS works again, or update it if the address changes.

`npm run test:headed` and `npm test` refresh both `playwright-report/index.html` and `test-results/.last-run.json`. A filtered CLI run records only the selected cases. Rerun the full suite before using these files as submission evidence.

The VS Code Testing panel and Playwright UI mode write to `playwright-interactive/report/index.html`. Their test server does not update the CLI's `.last-run.json`. Test discovery with `--list` leaves saved reports alone. GitHub Actions keeps a separate copy of its own results.

## Offline CI

The [offline checks workflow](.github/workflows/checks.yml) runs `npm run test:checks` on every pull request and on each push to `main`. It uses no login details and never opens the demo site.

## Windows CI

The [Windows assessment workflow](https://github.com/nirajmohabey/loopqa-evaluation/actions/workflows/assessment.yml) runs the same six tests headlessly against the assigned demo. To run it in your own copy, set the repository Actions secrets `LOOPQA_DEMO_USERNAME` and `LOOPQA_DEMO_PASSWORD`, then select **Run workflow**. This live run starts only by hand. The job log shows each scenario and the final result.

Successful runs publish `loopqa-windows-report` for 14 days. Download and extract it to a separate folder to view the hosted HTML report and last-run file. Before upload, the workflow checks the expected scenario names and pass count, the last-run status and the embedded report data for login credentials.
