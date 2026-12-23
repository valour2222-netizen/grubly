let toastTimeout = null;
let authMode = 'signin';

// Theme Toggle (Pure-black #000000 default + Light Mode toggle)
function toggleTheme() {
  const html = document.documentElement;
  const isDark = html.classList.toggle('dark');
  const sunIcon = document.getElementById('sunIcon');
  const moonIcon = document.getElementById('moonIcon');
  const themeLabel = document.getElementById('themeLabel');
  const header = document.getElementById('topHeader');

  if (isDark) {
    sunIcon.classList.add('hidden');
    moonIcon.classList.remove('hidden');
    themeLabel.textContent = 'Light Mode';
    header.classList.remove('border-gray-200', 'bg-white/90');
    header.classList.add('border-[#1E1E24]', 'bg-[#000000]/90');
  } else {
    sunIcon.classList.remove('hidden');
    moonIcon.classList.add('hidden');
    themeLabel.textContent = 'Dark Mode';
    header.classList.remove('border-[#1E1E24]', 'bg-[#000000]/90');
    header.classList.add('border-gray-200', 'bg-white/90');
  }
}

// Switch between Sign In and Full Register View
function toggleAuthMode(targetMode) {
  authMode = targetMode || (authMode === 'signin' ? 'register' : 'signin');
  const signInForm = document.getElementById('signInForm');
  const fullRegForm = document.getElementById('fullRegisterForm');
  const titleEl = document.getElementById('authCardTitle');
  const subtitleEl = document.getElementById('authCardSubtitle');
  const pillBtn = document.getElementById('modeSwitchPill');

  if (authMode === 'register') {
    signInForm.classList.add('hidden');
    fullRegForm.classList.remove('hidden');
    titleEl.textContent = 'Create Your Vellora Account';
    subtitleEl.innerHTML = 'Already have an account? <button type="button" onclick="toggleAuthMode(\'signin\')" class="font-semibold text-[#FF5A1F] underline-offset-2 hover:underline">Sign In</button>';
    pillBtn.textContent = 'Sign In';
  } else {
    fullRegForm.classList.add('hidden');
    signInForm.classList.remove('hidden');
    titleEl.textContent = 'Sign In to Vellora';
    subtitleEl.innerHTML = 'Don\'t have an account? <button type="button" onclick="toggleAuthMode(\'register\')" class="font-semibold text-[#FF5A1F] underline-offset-2 hover:underline">Create an Account</button>';
    pillBtn.textContent = 'Create Account';
  }
}

function focusSignIn() {
  toggleAuthMode('signin');
  const emailInput = document.getElementById('loginEmail');
  emailInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
  setTimeout(() => emailInput.focus(), 250);
}

// Password Visibility Toggle
function togglePasswordVisibility(inputId, iconId) {
  const input = document.getElementById(inputId);
  const icon = document.getElementById(iconId);
  const isPassword = input.type === 'password';
  input.type = isPassword ? 'text' : 'password';
  icon.classList.toggle('text-[#FF5A1F]', isPassword);
}

function setSubmitState(button, isBusy, busyLabel, normalLabel) {
  button.disabled = isBusy;
  button.textContent = isBusy ? busyLabel : normalLabel;
}

function getSubmitButton(event) {
  return event.submitter || event.target.querySelector('button[type="submit"]');
}

function showAuthError(error) {
  console.error('Authentication request failed:', error.message);
  showBanner(error.message || 'Authentication could not be completed. Please try again.');
}

function goToAuthenticatedDestination() {
  window.location.assign(window.VelloraAuth.getPostAuthDestination());
}

async function handleSignIn(event) {
  event.preventDefault();
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  const btn = document.getElementById('signInSubmitBtn');
  const btnText = document.getElementById('signInBtnText');
  btn.disabled = true;
  btnText.textContent = 'Signing in...';
  try {
    if (!window.VelloraAuth) throw new Error('Authentication is not available. Reload the page and try again.');
    await window.VelloraAuth.createEmailSession(email, password);
    await window.VelloraAuth.establishServerSession();
    goToAuthenticatedDestination();
  } catch (error) {
    showAuthError(error);
    btn.disabled = false;
    btnText.textContent = 'Sign In';
  }
}

async function registerAndSignIn(name, email, password, button) {
  const normalLabel = button.textContent;
  setSubmitState(button, true, 'Creating account...', normalLabel);
  try {
    if (!window.VelloraAuth) throw new Error('Authentication is not available. Reload the page and try again.');
    await window.VelloraAuth.createAccount(name, email, password);
    try {
      await window.VelloraAuth.createEmailSession(email, password);
    } catch (error) {
      throw new Error(`Your account was created, but automatic sign-in failed: ${error.message}`);
    }
    await window.VelloraAuth.establishServerSession();
    goToAuthenticatedDestination();
  } catch (error) {
    showAuthError(error);
    setSubmitState(button, false, '', normalLabel);
  }
}

function handleFullRegister(event) {
  event.preventDefault();
  const firstName = document.getElementById('regFullFirst').value.trim();
  const lastName = document.getElementById('regFullLast').value.trim();
  const email = document.getElementById('regFullEmail').value.trim();
  const password = document.getElementById('regFullPassword').value;
  registerAndSignIn(`${firstName} ${lastName}`.trim(), email, password, getSubmitButton(event));
}

function handleQuickRegister(event) {
  event.preventDefault();
  const firstName = document.getElementById('quickFirstName').value.trim();
  const email = document.getElementById('quickEmail').value.trim();
  const password = document.getElementById('quickPassword').value;
  registerAndSignIn(firstName, email, password, getSubmitButton(event));
}

// OAuth Provider Action
function handleOAuth(provider) {
  if (!window.VelloraAuth) {
    showBanner('Google sign-in is still loading. Please try again.');
    return;
  }
  window.VelloraAuth.signIn(provider);
}

// Forgot Password Modal Controls
function openForgotPasswordModal() {
  const loginEmailVal = document.getElementById('loginEmail').value.trim();
  const resetInput = document.getElementById('resetEmail');
  if (loginEmailVal) {
    resetInput.value = loginEmailVal;
  }
  document.getElementById('resetFeedback').classList.add('hidden');
  const modal = document.getElementById('forgotModal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeForgotPasswordModal() {
  const modal = document.getElementById('forgotModal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

async function handleForgotSubmit(event) {
  event.preventDefault();
  const email = document.getElementById('resetEmail').value.trim();
  const feedback = document.getElementById('resetFeedback');
  const button = getSubmitButton(event);
  const normalLabel = button.textContent;
  setSubmitState(button, true, 'Sending...', normalLabel);
  feedback.classList.add('hidden');
  try {
    if (!window.VelloraAuth) throw new Error('Password recovery is not available. Please try again.');
    await window.VelloraAuth.createRecovery(email);
    feedback.textContent = 'If an account matches that email, password reset instructions will be sent.';
    feedback.classList.remove('hidden');
    showToast('Check your email for password reset instructions.');
  } catch (error) {
    showAuthError(error);
  } finally {
    setSubmitState(button, false, '', normalLabel);
  }
}

async function handleResetCompletion(event) {
  event.preventDefault();
  const params = new URLSearchParams(window.location.search);
  const userId = params.get('userId');
  const secret = params.get('secret');
  const password = document.getElementById('newPassword').value;
  const confirmPassword = document.getElementById('confirmNewPassword').value;
  const button = getSubmitButton(event);
  const normalLabel = button.textContent;
  if (password !== confirmPassword) {
    showBanner('The passwords do not match.');
    return;
  }
  setSubmitState(button, true, 'Updating password...', normalLabel);
  try {
    if (!window.VelloraAuth || !userId || !secret) {
      throw new Error('This password reset link is incomplete. Request a new one and try again.');
    }
    await window.VelloraAuth.completeRecovery(userId, secret, password);
    document.getElementById('resetCompletionForm').classList.add('hidden');
    document.getElementById('signInForm').classList.remove('hidden');
    showBanner('Your password has been updated. Sign in with your new password.');
    document.getElementById('loginEmail').focus();
    window.history.replaceState(null, '', '/sign-in.html');
  } catch (error) {
    showAuthError(error);
    setSubmitState(button, false, '', normalLabel);
  }
}

function initializeAuthPage() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('userId') && params.get('secret')) {
    document.getElementById('signInForm').classList.add('hidden');
    document.getElementById('fullRegisterForm').classList.add('hidden');
    document.getElementById('quickCreateForm').classList.add('hidden');
    document.getElementById('resetCompletionForm').classList.remove('hidden');
    document.getElementById('oauthDivider').classList.add('hidden');
    document.getElementById('oauthButtons').classList.add('hidden');
    document.getElementById('modeSwitchPill').classList.add('hidden');
    document.getElementById('authCardTitle').textContent = 'Choose a New Password';
    document.getElementById('authCardSubtitle').textContent = 'Enter and confirm your new account password.';
    return;
  }

  fetch('/api/auth/session', { credentials: 'same-origin' })
    .then((response) => {
      if (response.ok) goToAuthenticatedDestination();
    })
    .catch((error) => console.error('Could not check the current sign-in session:', error.message));
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeAuthPage, { once: true });
} else {
  initializeAuthPage();
}

// Partner / Help Modal Controls
function showInfoModal(title, body) {
  document.getElementById('infoModalTitle').textContent = title;
  document.getElementById('infoModalBody').textContent = body;
  const modal = document.getElementById('infoModal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeInfoModal() {
  const modal = document.getElementById('infoModal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

// Banner & Toast Helpers
function showBanner(message) {
  const banner = document.getElementById('statusBanner');
  document.getElementById('statusBannerText').textContent = message;
  banner.classList.remove('hidden');
}

function hideBanner() {
  document.getElementById('statusBanner').classList.add('hidden');
}

function showToast(message) {
  const toast = document.getElementById('toastNotification');
  document.getElementById('toastMessage').textContent = message;
  toast.classList.remove('hidden');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.add('hidden');
  }, 3200);
}
