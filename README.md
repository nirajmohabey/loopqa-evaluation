# LoopQA board evaluation

Six JavaScript tests check task placement and tags in the Web Application and Mobile Application boards. They run against the [assigned demo](https://create-asana-like-pr-39y5.bolt.host/).

## Run on Windows

Open this folder in VS Code and start a Command Prompt terminal. Use Node.js 22.12 or newer.

```bat
npm ci
npx playwright install chromium
copy .env.example .env
```

Open `.env` and enter `DEMO_USERNAME` and `DEMO_PASSWORD` from the assessment. You may also supply them as environment variables. Run all six cases in one visible browser worker, then open the report.

```bat
npm test -- --headed --workers=1
npm run report
```

For a headless run, use `npm test`. To run a single case, use `npm test -- --grep "Offline mode"`. Leave the report terminal running while viewing the results.

## How a scenario works

Each entry in [board-cases.json](data/board-cases.json) defines a project, column, task title, and expected tags. [board.spec.js](tests/board.spec.js) registers a separate test for each entry. Each gets a fresh browser context and signs in through the login form.

[board.js](support/board.js) opens the requested project and verifies the active board heading. It finds the task inside the named column, then checks the badges on that specific card. The badges must all be visible and match the full list of labels, in any order.

To cover another task, add one object to the JSON array with the same four fields. Its project, column, and task title appear in the test name and HTML report.

## Reading failures

Open the failed case in the HTML report to find the first failed step and its screenshot. A connection error at `page.goto('/')` means the browser could not load the login page. No card or tag assertion has run at that point.

## Windows CI

The [Windows assessment workflow](https://github.com/nirajmohabey/loopqa-evaluation/actions/workflows/assessment.yml) runs the same six tests headlessly against the assigned demo. To run it in your own copy, set the repository Actions secrets `LOOPQA_DEMO_USERNAME` and `LOOPQA_DEMO_PASSWORD`, then select **Run workflow**. The job log shows each scenario and the final result.
