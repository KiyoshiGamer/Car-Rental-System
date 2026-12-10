(() => {
  'use strict';

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const REQUEST_TIMEOUT_MS = 10000;
  const AUTH_ERROR_MESSAGE = 'Invalid email/username or password.';
  const SERVER_ERROR_MESSAGE = 'Server error. Please try again.';
  const NETWORK_ERROR_MESSAGE = 'Network error. Please check your connection and try again.';
  const TIMEOUT_ERROR_MESSAGE = 'Request timed out. Please try again.';
  const GENERIC_ERROR_MESSAGE = 'Unable to log in. Please try again.';

  /**
   * Validate login form fields.
   * @param {string} username
   * @param {string} password
   * @returns {{ valid: boolean, errors: string[], invalidFields: string[] }}
   */
  function validateLoginFields(username, password) {
    const errors = [];
    const invalidFields = [];
    const trimmedUsername = username.trim();

    if (!trimmedUsername) {
      errors.push('Please enter your email or username.');
      invalidFields.push('username');
    } else if (trimmedUsername.includes('@') && !EMAIL_REGEX.test(trimmedUsername)) {
      errors.push('Please enter a valid email address.');
      invalidFields.push('username');
    }

    if (!password) {
      errors.push('Please enter your password.');
      invalidFields.push('password');
    }

    return {
      valid: errors.length === 0,
      errors,
      invalidFields,
    };
  }

  /**
   * Submit login credentials to the authentication endpoint with timeout handling.
   * @param {{ username: string, password: string }} credentials
   * @returns {Promise<{ redirectUrl?: string, authenticated?: boolean }>}
   */
  async function submitLoginRequest(credentials) {
    if (typeof window.handleLoginSubmit === 'function') {
      const result = await window.handleLoginSubmit(credentials);
      return result && typeof result === 'object' ? result : {};
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch('/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        credentials: 'same-origin',
        body: JSON.stringify(credentials),
        signal: controller.signal,
      });

      if (response.status === 401 || response.status === 403) {
        throw new Error(AUTH_ERROR_MESSAGE);
      }

      if (response.status >= 500) {
        throw new Error(SERVER_ERROR_MESSAGE);
      }

      if (!response.ok) {
        throw new Error(GENERIC_ERROR_MESSAGE);
      }

      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        try {
          const data = await response.json();
          return data && typeof data === 'object' ? data : {};
        } catch {
          return {};
        }
      }

      return {};
    } catch (err) {
      if (err && err.name === 'AbortError') {
        throw new Error(TIMEOUT_ERROR_MESSAGE);
      }
      if (err instanceof TypeError) {
        throw new Error(NETWORK_ERROR_MESSAGE);
      }
      throw err;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  function initLoginForm() {
    const form = document.getElementById('login-form');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const feedbackEl = document.getElementById('form-feedback');

    if (!form || !usernameInput || !passwordInput || !feedbackEl) {
      return;
    }

    const submitButton = form.querySelector('button[type="submit"]');
    const defaultButtonText = submitButton ? submitButton.textContent : 'Log In';
    let isSubmitting = false;

    function showFeedback(message, status) {
      feedbackEl.textContent = message;
      feedbackEl.hidden = false;
      feedbackEl.dataset.status = status;
    }

    function clearFeedback() {
      feedbackEl.textContent = '';
      feedbackEl.hidden = true;
      delete feedbackEl.dataset.status;
      usernameInput.removeAttribute('aria-invalid');
      passwordInput.removeAttribute('aria-invalid');
    }

    function setLoading(isLoading) {
      if (!submitButton) {
        return;
      }
      submitButton.disabled = isLoading;
      submitButton.textContent = isLoading ? 'Logging in...' : defaultButtonText;
    }

    usernameInput.addEventListener('input', clearFeedback);
    passwordInput.addEventListener('input', clearFeedback);

    form.addEventListener('submit', async (event) => {
      event.preventDefault();

      if (isSubmitting) {
        return;
      }

      clearFeedback();

      const username = usernameInput.value;
      const password = passwordInput.value;
      const validation = validateLoginFields(username, password);

      if (!validation.valid) {
        if (validation.invalidFields.includes('username')) {
          usernameInput.setAttribute('aria-invalid', 'true');
        }
        if (validation.invalidFields.includes('password')) {
          passwordInput.setAttribute('aria-invalid', 'true');
        }

        showFeedback(validation.errors.join(' '), 'error');

        const firstInvalid = validation.invalidFields[0] === 'password'
          ? passwordInput
          : usernameInput;
        firstInvalid.focus();
        return;
      }

      isSubmitting = true;
      setLoading(true);
      showFeedback('Signing in...', 'info');

      try {
        const result = await submitLoginRequest({
          username: username.trim(),
          password,
        });

        showFeedback('Login successful.', 'success');

        if (
          result &&
          typeof result.redirectUrl === 'string' &&
          result.redirectUrl.startsWith('/') &&
          !result.redirectUrl.startsWith('//')
        ) {
          window.location.assign(result.redirectUrl);
        }
      } catch (err) {
        const message = err && typeof err.message === 'string' && err.message
          ? err.message
          : GENERIC_ERROR_MESSAGE;
        showFeedback(message, 'error');
      } finally {
        isSubmitting = false;
        setLoading(false);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLoginForm);
  } else {
    initLoginForm();
  }
})();
