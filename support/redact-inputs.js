// Failed fills can also include the raw value in the call log and stack.
function redactError(error) {
  if (!error) return;
  for (const value of [process.env.DEMO_USERNAME, process.env.DEMO_PASSWORD]) {
    if (!value) continue;
    for (const key of ['message', 'stack', 'value']) {
      if (typeof error[key] === 'string') error[key] = error[key].replaceAll(value, '[redacted]');
    }
  }
  redactError(error.cause);
}

export default class RedactInputs {
  onStepBegin(test, result, step) {
    if (step.category === 'pw:api') step.title = step.title.replace(/^Fill ".*"/s, 'Fill');
  }

  onStepEnd(test, result, step) {
    redactError(step.error);
  }

  onTestEnd(test, result) {
    result.errors.forEach(redactError);
  }
}
