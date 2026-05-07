// Toggle password visibility
function togglePass(inputId, btn) {
    const input = document.getElementById(inputId);
    if (input.type === 'password') {
        input.type = 'text';
        btn.innerHTML = '<i class="fas fa-eye-slash"></i>';
    } else {
        input.type = 'password';
        btn.innerHTML = '<i class="fas fa-eye"></i>';
    }
}

// Switch between Login / Sign Up tabs
function switchTab(tab) {
    document.getElementById('form-login').style.display  = tab === 'login'  ? '' : 'none';
    document.getElementById('form-signup').style.display = tab === 'signup' ? '' : 'none';
    document.getElementById('form-verify').style.display = tab === 'verify' ? '' : 'none';
    document.getElementById('form-forgot').style.display = tab === 'forgot' ? '' : 'none';
    document.getElementById('tab-login').classList.toggle('active', tab === 'login');
    document.getElementById('tab-signup').classList.toggle('active', tab === 'signup');
}

document.addEventListener('DOMContentLoaded', () => {

    // Hamburger
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('nav-links');
    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('open');
            navLinks.classList.toggle('open');
        });
        navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
            hamburger.classList.remove('open');
            navLinks.classList.remove('open');
        }));
    }

    // Navbar scroll
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        navbar.style.background = window.scrollY > 60 ? 'rgba(4,4,8,0.99)' : 'rgba(7,7,14,0.92)';
    });

    // Support Sidebar
    const supportTrigger = document.getElementById('support-trigger');
    const supportSidebar = document.getElementById('support-sidebar');
    const closeSidebarBtn = document.getElementById('close-sidebar');
    const supportOverlay = document.getElementById('support-overlay');
    function openSupport() { if (supportSidebar) { supportSidebar.style.width = '280px'; } if (supportOverlay) { supportOverlay.classList.add('active'); } document.body.style.overflow = 'hidden'; }
    function closeSupport() { if (supportSidebar) { supportSidebar.style.width = '0'; } if (supportOverlay) { supportOverlay.classList.remove('active'); } document.body.style.overflow = ''; }
    if (supportTrigger) supportTrigger.addEventListener('click', e => { e.stopPropagation(); openSupport(); });
    if (closeSidebarBtn) closeSidebarBtn.addEventListener('click', closeSupport);
    if (supportOverlay) supportOverlay.addEventListener('click', closeSupport);

    // Toast
    const toast = document.getElementById('login-toast');
    function showToast(msg, isError = false) {
        toast.textContent = msg;
        toast.style.background = isError
            ? 'linear-gradient(135deg,#ff416c,#ff4b2b)'
            : 'linear-gradient(135deg,#00d2ff,#3a7bd5)';
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3500);
    }

    // Check if Firebase is configured
    const isConfigured = () => {
        try {
            const app = firebase.app();
            const config = app.options;
            return config.apiKey && config.apiKey !== 'YOUR_API_KEY';
        } catch (e) {
            return false;
        }
    };

    const loginCard = document.getElementById('login-card');
    const loggedinCard = document.getElementById('loggedin-card');
    const btnSignout = document.getElementById('btn-signout');

    if (!isConfigured()) {
        showToast('Firebase not configured. Please set up firebase-config.js.', true);
        // Still allow UI to work but disable buttons
        ['btn-login', 'btn-signup'].forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.style.opacity = '0.5';
                el.style.pointerEvents = 'none';
            }
        });
        return;
    }

    const auth = firebase.auth();
    const db = firebase.firestore();

    // Show logged-in state
    function showLoggedIn(user) {
        loginCard.style.display = 'none';
        loggedinCard.style.display = 'block';
        document.getElementById('loggedin-name').textContent = user.displayName || user.email || 'Player';
        document.getElementById('loggedin-email').textContent = user.email || '';
        const avatarEl = document.getElementById('loggedin-avatar');
        if (user.photoURL) {
            avatarEl.innerHTML = `<img src="${user.photoURL}" alt="Avatar">`;
        } else {
            const initials = (user.displayName || user.email || 'P').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
            avatarEl.textContent = initials;
        }
    }

    // Save user data to Firestore
    async function saveUserToFirestore(user, username) {
        try {
            const userRef = db.collection('users').doc(user.uid);
            const docSnap = await userRef.get();
            const userData = {
                uid: user.uid,
                displayName: username || user.displayName || '',
                email: user.email || '',
                photoURL: user.photoURL || '',
                lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
            };
            if (!docSnap.exists) {
                userData.createdAt = firebase.firestore.FieldValue.serverTimestamp();
                userData.provider = 'email';
            }
            await userRef.set(userData, { merge: true });
        } catch (err) {
            console.error('Firestore error:', err);
        }
    }

    // Auth state observer
    auth.onAuthStateChanged(user => {
        if (user && user.emailVerified) {
            localStorage.setItem('sg_user', JSON.stringify({
                uid: user.uid,
                displayName: user.displayName || user.email,
                email: user.email,
                photoURL: user.photoURL,
                loginTime: new Date().toISOString()
            }));
            showLoggedIn(user);
        } else if (user && !user.emailVerified) {
            auth.signOut();
            localStorage.removeItem('sg_user');
            loginCard.style.display = 'block';
            loggedinCard.style.display = 'none';
        } else {
            localStorage.removeItem('sg_user');
            loginCard.style.display = 'block';
            loggedinCard.style.display = 'none';
        }
    });

    // ===== LOGIN =====
    const btnLogin = document.getElementById('btn-login');
    if (btnLogin) {
        btnLogin.addEventListener('click', async () => {
            const email = document.getElementById('login-email').value.trim();
            const password = document.getElementById('login-password').value;
            if (!email || !password) { showToast('Please enter email and password.', true); return; }

            btnLogin.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing in...';
            btnLogin.disabled = true;

            try {
                const result = await auth.signInWithEmailAndPassword(email, password);
                const user = result.user;

                if (!user.emailVerified) {
                    window._unverifiedUser = user;
                    document.getElementById('resend-verify-box').style.display = 'block';
                    await auth.signOut();
                    showToast('Email not verified. Check your inbox or resend the link.', true);
                    btnLogin.innerHTML = '<i class="fas fa-sign-in-alt"></i> Sign In';
                    btnLogin.disabled = false;
                    return;
                }
                document.getElementById('resend-verify-box').style.display = 'none';

                await saveUserToFirestore(user, user.displayName);
                localStorage.setItem('sg_user', JSON.stringify({
                    uid: user.uid,
                    displayName: user.displayName || user.email,
                    email: user.email,
                    photoURL: user.photoURL,
                    loginTime: new Date().toISOString()
                }));
                showToast(`Welcome back!`);
                setTimeout(() => window.location.href = 'index.html', 1200);
            } catch (err) {
                let msg = 'Sign-in failed. Please try again.';
                if (err.code === 'auth/invalid-email') {
                    msg = 'Invalid email address.';
                } else if (err.code === 'auth/too-many-requests') {
                    msg = 'Too many failed attempts. Try again later or reset your password.';
                } else if (err.code === 'auth/user-not-found') {
                    msg = 'No account found with this email.';
                } else if (err.code === 'auth/wrong-password') {
                    msg = 'Wrong password. Please try again.';
                } else if (err.code === 'auth/invalid-credential') {
                    // Firebase now returns this for both wrong email & wrong password.
                    // Check if email exists to give a precise message.
                    try {
                        const methods = await auth.fetchSignInMethodsForEmail(email);
                        if (methods && methods.length > 0) {
                            msg = 'Wrong password. Please try again.';
                        } else {
                            msg = 'No account found with this email.';
                        }
                    } catch (_) {
                        msg = 'Incorrect email or password.';
                    }
                }
                showToast(msg, true);
                btnLogin.innerHTML = '<i class="fas fa-sign-in-alt"></i> Sign In';
                btnLogin.disabled = false;
            }
        });

        // Enter key for login
        document.getElementById('login-password').addEventListener('keydown', e => {
            if (e.key === 'Enter') btnLogin.click();
        });
    }

    // ===== SIGN UP =====
    const btnSignup = document.getElementById('btn-signup');
    if (btnSignup) {
        btnSignup.addEventListener('click', async () => {
            const username = document.getElementById('signup-username').value.trim();
            const email = document.getElementById('signup-email').value.trim();
            const password = document.getElementById('signup-password').value;
            const confirm = document.getElementById('signup-confirm').value;

            if (!username) { showToast('Please enter a username.', true); return; }
            if (!email) { showToast('Please enter your email.', true); return; }
            if (!password) { showToast('Please enter a password.', true); return; }
            if (password.length < 6) { showToast('Password must be at least 6 characters.', true); return; }
            if (password !== confirm) { showToast('Passwords do not match.', true); return; }

            btnSignup.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating Account...';
            btnSignup.disabled = true;

            try {
                const result = await auth.createUserWithEmailAndPassword(email, password);
                const user = result.user;

                // Set display name
                await user.updateProfile({ displayName: username });

                // Send verification email with redirect back to login
                const actionSettings = { url: window.location.origin + '/login.html', handleCodeInApp: false };
                await user.sendEmailVerification(actionSettings);

                // Save to Firestore
                await saveUserToFirestore(user, username);

                // Sign out until verified
                await auth.signOut();

                // Show verification message
                document.getElementById('form-signup').style.display = 'none';
                document.getElementById('form-verify').style.display = '';
                document.getElementById('tab-login').classList.remove('active');
                document.getElementById('tab-signup').classList.remove('active');
                document.getElementById('verify-msg').innerHTML =
                    `We've sent a verification link to <strong>${email}</strong>.<br><br>
                    <span style="color:#ffb347;"><i class="fas fa-exclamation-triangle"></i> Check your <strong>Spam / Junk</strong> folder too — it sometimes lands there.</span><br><br>
                    Click the link in the email to verify, then come back here and sign in.`;

                btnSignup.innerHTML = '<i class="fas fa-user-plus"></i> Create Account';
                btnSignup.disabled = false;

            } catch (err) {
                let msg = 'Sign-up failed. Please try again.';
                if (err.code === 'auth/email-already-in-use') msg = 'This email is already registered. Try signing in.';
                if (err.code === 'auth/invalid-email') msg = 'Invalid email address.';
                if (err.code === 'auth/weak-password') msg = 'Password is too weak. Use at least 6 characters.';
                showToast(msg, true);
                btnSignup.innerHTML = '<i class="fas fa-user-plus"></i> Create Account';
                btnSignup.disabled = false;
            }
        });
    }

    // ===== FORGOT PASSWORD =====
    const btnForgot = document.getElementById('btn-forgot');
    if (btnForgot) {
        btnForgot.addEventListener('click', async () => {
            const email = document.getElementById('forgot-email').value.trim();
            if (!email) { showToast('Please enter your email address.', true); return; }

            btnForgot.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
            btnForgot.disabled = true;

            try {
                await auth.sendPasswordResetEmail(email);
                showToast('Reset link sent! Check your inbox.');
                btnForgot.innerHTML = '<i class="fas fa-check"></i> Email Sent!';
                setTimeout(() => {
                    btnForgot.innerHTML = '<i class="fas fa-paper-plane"></i> Send Reset Link';
                    btnForgot.disabled = false;
                    document.getElementById('forgot-email').value = '';
                    switchTab('login');
                }, 3000);
            } catch (err) {
                let msg = 'Could not send reset email. Try again.';
                if (err.code === 'auth/user-not-found') msg = 'No account found with this email.';
                if (err.code === 'auth/invalid-email') msg = 'Invalid email address.';
                showToast(msg, true);
                btnForgot.innerHTML = '<i class="fas fa-paper-plane"></i> Send Reset Link';
                btnForgot.disabled = false;
            }
        });

        document.getElementById('forgot-email').addEventListener('keydown', e => {
            if (e.key === 'Enter') btnForgot.click();
        });
    }

    // ===== RESEND VERIFICATION =====
    const btnResend = document.getElementById('btn-resend-verify');
    if (btnResend) {
        btnResend.addEventListener('click', async () => {
            const email = document.getElementById('login-email').value.trim();
            const password = document.getElementById('login-password').value;
            if (!email || !password) { showToast('Enter your email and password above first.', true); return; }
            btnResend.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
            btnResend.disabled = true;
            try {
                const result = await auth.signInWithEmailAndPassword(email, password);
                const user = result.user;
                const actionSettings = { url: window.location.origin + '/login.html', handleCodeInApp: false };
                await user.sendEmailVerification(actionSettings);
                await auth.signOut();
                showToast('Verification email resent! Also check Spam folder.');
                btnResend.innerHTML = '<i class="fas fa-check"></i> Email Sent!';
                setTimeout(() => {
                    btnResend.innerHTML = '<i class="fas fa-paper-plane"></i> Resend Verification Email';
                    btnResend.disabled = false;
                }, 4000);
            } catch (err) {
                showToast('Could not resend email. Check your credentials.', true);
                btnResend.innerHTML = '<i class="fas fa-paper-plane"></i> Resend Verification Email';
                btnResend.disabled = false;
            }
        });
    }

    // ===== SIGN OUT =====
    if (btnSignout) {
        btnSignout.addEventListener('click', async () => {
            try {
                await auth.signOut();
                localStorage.removeItem('sg_user');
                showToast('Signed out successfully.');
                setTimeout(() => window.location.href = 'index.html', 1200);
            } catch (err) {
                showToast('Error signing out.', true);
            }
        });
    }

});
