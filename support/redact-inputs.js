// Playwright includes literal input values in the HTML report's action titles.
export default class RedactInputs {
  onStepBegin(test, result, step) {
    if (step.category === 'pw:api') step.title = step.title.replace(/^Fill ".*"/s, 'Fill');
  }
}
