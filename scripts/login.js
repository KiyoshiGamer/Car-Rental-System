(() => {
  'use strict';

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

      setLoading(true);
      showFeedback('Signing in...', 'info');

      try {
        if (typeof window.handleLoginSubmit === 'function') {
          await window.handleLoginSubmit({
            username: username.trim(),
            password,
          });
        }
        showFeedback('Login successful.', 'success');
      } catch (err) {
        const message = err && err.message ? err.message : 'Unable to log in. Please try again.';
        showFeedback(message, 'error');
      } finally {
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
