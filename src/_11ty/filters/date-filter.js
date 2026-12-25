// Post dates are date-only values, which JavaScript parses as midnight UTC.
// Formatting in UTC keeps the day correct regardless of the build machine.
const formatter = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'long',
  timeZone: 'UTC',
});

module.exports = value => formatter.format(new Date(value));
