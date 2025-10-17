// auth.js
const provider = new firebase.auth.GoogleAuthProvider();

function signInWithGoogle() {
    auth.signInWithPopup(provider)
        .then((result) => {
            const user = result.user;
            console.log('تم التسجيل:', user.displayName);
            updateUI(user);
        })
        .catch((error) => {
            console.error('خطأ في التسجيل:', error);
            alert('حدث خطأ: ' + error.message);
        });
}

function signOut() {
    auth.signOut().then(() => {
        console.log('تم تسجيل الخروج');
        updateUI(null);
    });
}

function updateUI(user) {
    const loginBtn = document.getElementById('loginBtn');
    const mobileLoginBtn = document.getElementById('mobileLoginBtn');
    
    if (user) {
        loginBtn.textContent = `مرحباً، ${user.displayName}`;
        loginBtn.onclick = signOut;
        mobileLoginBtn.textContent = `تسجيل الخروج`;
        mobileLoginBtn.onclick = signOut;
    } else {
        loginBtn.textContent = 'تسجيل الدخول';
        loginBtn.onclick = signInWithGoogle;
        mobileLoginBtn.textContent = 'تسجيل الدخول';
        mobileLoginBtn.onclick = signInWithGoogle;
    }
}

auth.onAuthStateChanged(updateUI);