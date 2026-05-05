'use strict';

/* ─── DOM References ──────────────────────────────────── */
const cardSignup  = document.getElementById('card-signup');
const cardLogin   = document.getElementById('card-login');
const switchLinks = document.querySelectorAll('.switch-link');

const signupEmail    = document.getElementById('signup-email');
const signupPassword = document.getElementById('signup-password');
const signupConfirm  = document.getElementById('signup-confirm');
const signupError    = document.getElementById('signup-error');
const btnSignup      = document.getElementById('btn-signup');

const loginEmail    = document.getElementById('login-email');
const loginPassword = document.getElementById('login-password');
const loginError    = document.getElementById('login-error');
const btnLogin      = document.getElementById('btn-login');

const toast = document.getElementById('toast');

/* ─── Simple in-memory "database" ────────────────────── */
const users = {};   // { email: hashedPassword }

/* ─── Utility: simple hash (not for production!) ─────── */
async function hashPassword(password) {
  const msgBuffer = new TextEncoder().encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray  = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

/* ─── Utility: show toast ─────────────────────────────── */
let toastTimer;
function showToast(message, type = 'success') {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.style.color = type === 'error' ? '#fca5a5' : '#86efac';
  toast.classList.add('show');
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
}

/* ─── Utility: validate email / phone ────────────────── */
function isValidEmailOrPhone(value) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^\+?[\d\s\-()]{7,15}$/;
  return emailRegex.test(value) || phoneRegex.test(value);
}

/* ─── Card Switch ─────────────────────────────────────── */
function showCard(which) {
  if (which === 'login') {
    cardSignup.classList.add('hidden-card');
    cardLogin.classList.remove('hidden-card');
    // Re-trigger animation
    cardLogin.style.animation = 'none';
    requestAnimationFrame(() => {
      cardLogin.style.animation = '';
    });
    clearErrors();
  } else {
    cardLogin.classList.add('hidden-card');
    cardSignup.classList.remove('hidden-card');
    cardSignup.style.animation = 'none';
    requestAnimationFrame(() => {
      cardSignup.style.animation = '';
    });
    clearErrors();
  }
}

switchLinks.forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    showCard(link.dataset.show);
  });
});

/* ─── Clear Errors ────────────────────────────────────── */
function clearErrors() {
  signupError.textContent = '';
  loginError.textContent  = '';
}

/* ─── Eye Toggle (password visibility) ───────────────── */
document.querySelectorAll('.eye-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = document.getElementById(btn.dataset.target);
    const isHidden = target.type === 'password';
    target.type = isHidden ? 'text' : 'password';
    btn.querySelector('.eye-open').classList.toggle('hidden', isHidden);
    btn.querySelector('.eye-closed').classList.toggle('hidden', !isHidden);
  });
});

/* ─── Sign Up Handler ─────────────────────────────────── */
btnSignup.addEventListener('click', async () => {
  clearErrors();
  const email    = signupEmail.value.trim();
  const password = signupPassword.value;
  const confirm  = signupConfirm.value;

  // Validation
  if (!email) {
    signupError.textContent = 'Please enter your email or phone number.';
    signupEmail.focus();
    return;
  }
  if (!isValidEmailOrPhone(email)) {
    signupError.textContent = 'Enter a valid email or phone number.';
    signupEmail.focus();
    return;
  }
  if (users[email]) {
    signupError.textContent = 'This account already exists. Log in instead.';
    return;
  }
  if (password.length < 6) {
    signupError.textContent = 'Password must be at least 6 characters.';
    signupPassword.focus();
    return;
  }
  if (password !== confirm) {
    signupError.textContent = 'Passwords do not match.';
    signupConfirm.focus();
    return;
  }

  // Simulate async operation
  btnSignup.classList.add('loading');
  btnSignup.textContent = 'Creating account';

  await new Promise(r => setTimeout(r, 1000));

  const hashed = await hashPassword(password);
  users[email] = hashed;

  btnSignup.classList.remove('loading');
  btnSignup.textContent = 'Sign up';

  // Clear fields
  signupEmail.value    = '';
  signupPassword.value = '';
  signupConfirm.value  = '';

  showToast('✓ Account created! You can now log in.');
  showCard('login');
});

/* ─── Log In Handler ──────────────────────────────────── */
btnLogin.addEventListener('click', async () => {
  clearErrors();
  const email    = loginEmail.value.trim();
  const password = loginPassword.value;

  if (!email) {
    loginError.textContent = 'Please enter your email or phone number.';
    loginEmail.focus();
    return;
  }
  if (!isValidEmailOrPhone(email)) {
    loginError.textContent = 'Enter a valid email or phone number.';
    loginEmail.focus();
    return;
  }
  if (!password) {
    loginError.textContent = 'Please enter your password.';
    loginPassword.focus();
    return;
  }
  if (!users[email]) {
    loginError.textContent = 'No account found. Please sign up first.';
    return;
  }

  // Simulate async operation
  btnLogin.classList.add('loading');
  btnLogin.textContent = 'Logging in';

  await new Promise(r => setTimeout(r, 1000));

  const hashed = await hashPassword(password);
  btnLogin.classList.remove('loading');
  btnLogin.textContent = 'Login';

  if (users[email] !== hashed) {
    loginError.textContent = 'Incorrect password. Please try again.';
    return;
  }

  loginEmail.value    = '';
  loginPassword.value = '';

  showToast(`✓ Welcome back, ${email}!`);
});

/* ─── Forgot Password (placeholder) ──────────────────── */
document.querySelector('.forgot-link').addEventListener('click', e => {
  e.preventDefault();
  showToast('Password reset link sent to your email.', 'success');
});

/* ─── Allow Enter key to submit ───────────────────────── */
[signupEmail, signupPassword, signupConfirm].forEach(el => {
  el.addEventListener('keydown', e => {
    if (e.key === 'Enter') btnSignup.click();
  });
});

[loginEmail, loginPassword].forEach(el => {
  el.addEventListener('keydown', e => {
    if (e.key === 'Enter') btnLogin.click();
  });
});
