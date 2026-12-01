
// Draws the login form FROM STATE.
const renderLoginView = (container) => {
  const { username, errors, message, submitting } = getState().login;

  container.innerHTML = `
    <section class="login-card">
      <h1>Login</h1>
      <form id="login-form" novalidate>
        <div class="form-row">
          <label for="login-username">Username</label>
          <input id="login-username" type="text"
                 autocomplete="username"
                 value="${escapeHTML(username)}">
          <p class="field-error">${escapeHTML(errors.username || '')}</p>
        </div>

        <div class="form-row">
          <label for="login-password">Password</label>
          <input id="login-password" type="password"
                 autocomplete="current-password">
          <p class="field-error">${escapeHTML(errors.password || '')}</p>
        </div>

        <button type="submit" ${submitting ? 'disabled' : ''}>
          ${submitting ? 'Logging in...' : 'Log in'}
        </button>

        <p class="field-error">${escapeHTML(message)}</p>
      </form>

      <p class="hint">Test account: emilys / emilyspass</p>
    </section>
  `;
};

// Checks both fields before sending the request.
const validateLoginFields = (username, password) => {
  const errors = {};

  if (!isValidUsername(username)) {
    errors.username = 'Use 3 to 20 letters, numbers, or underscores.';
  }

  if (!isValidPassword(password)) {
    errors.password = 'Password must be at least 6 characters.';
  }

  return errors;
};

// Saves the user and tokens after successful login.
const finishLogin = (data) => {
  const { accessToken, refreshToken, ...user } = data;
  const destination = getState().redirectAfterLogin;

  setState({
    auth: { user, accessToken, refreshToken },
    login: {
      username: '',
      errors: {},
      message: '',
      submitting: false
    },
    redirectAfterLogin: '/'
  });

  window.location.hash = `#${destination}`;
};

// Handles form submission.
const handleLoginSubmit = async (event) => {
  event.preventDefault();

  if (event.target.id !== 'login-form') {
    return;
  }

  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value;

  const errors = validateLoginFields(username, password);

  if (Object.keys(errors).length > 0) {
    setState({
      login: { ...getState().login, username, errors, message: '' }
    });
    return;
  }

  setState({
    login: {
      ...getState().login,
      username,
      errors: {},
      message: '',
      submitting: true
    }
  });

  try {
    const data = await loginUser(username, password);
    finishLogin(data);
  } catch (error) {
    setState({
      login: {
        ...getState().login,
        submitting: false,
        message: error.message
      }
    });
  }
};

// Attaches the submit listener.
const mountLoginView = (container) => {
  container.addEventListener('submit', handleLoginSubmit);
};

const loginView = {
  render: renderLoginView,
  mount: mountLoginView
};
