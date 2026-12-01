// Makes text safe to put inside HTML.
// Without this, text like <b>hi</b> would be treated as real HTML (a security risk).
const escapeHTML = (text) => {
  const safeText = String(text);
  return safeText
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

// Turns a number into a price string. Example: 9.5 becomes "$9.50".
const formatPrice = (amount) => {
  return `$${Number(amount).toFixed(2)}`;
};

// Debounce: waits until the user stops typing before running a function.
// This is a CLOSURE: the inner function remembers "timerId" between calls.
const debounce = (callback, delay) => {
  let timerId = null;

  return (...args) => {
    clearTimeout(timerId);
    timerId = setTimeout(() => {
      callback(...args);
    }, delay);
  };
};

// Adds up any number of numbers. Example: sumNumbers(1, 2, 3) returns 6.
// "...numbers" is the REST syntax: it gathers all inputs into one array.
const sumNumbers = (...numbers) => {
  return numbers.reduce((total, number) => total + number, 0);
};

// Validators: each returns true if the text is valid, false if not.
const isValidUsername = (text) => {
  return /^[a-zA-Z0-9_]{3,20}$/.test(text);
};

const isValidPassword = (text) => {
  return text.length >= 6;
};