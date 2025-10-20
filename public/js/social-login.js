/**
 * Social Login Handler - Google, Facebook, Apple
 * Modernized implementation with Firebase Authentication
 */

// Initialize Firebase Auth
let auth;
if (typeof firebase !== 'undefined' && firebase.auth) {
    auth = firebase.auth();
}

/**
 * Google Sign In - Using Firebase Auth
 */
async function googleSignIn() {
    try {
        if (!auth) {
            throw new Error('Firebase not initialized');
        }

        const provider = new firebase.auth.GoogleAuthProvider();
        provider.addScope('profile');
        provider.addScope('email');

        const result = await auth.signInWithPopup(provider);
        const user = result.user;
        
        // Get ID token
        const idToken = await user.getIdToken();
        
        // Send to backend
        const response = await fetch('/user_social_login_web', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                id_token: idToken,
                social_unique_id: user.uid,
                email: user.email,
                first_name: user.displayName?.split(' ')[0] || '',
                last_name: user.displayName?.split(' ').slice(1).join(' ') || '',
                login_by: 'google',
                device_type: 'web',
                type: 1
            })
        });

        const data = await response.json();
        
        if (data.success) {
            // Restore ride data if exists
            const rideData = localStorage.getItem('pendingRideData');
            if (rideData) {
                localStorage.removeItem('pendingRideData');
                window.location.href = '/fare-estimate';
            } else {
                window.location.href = data.url || '/create_trip';
            }
        } else {
            alert(data.error_message || 'Login failed. Please try again.');
        }
        
    } catch (error) {
        console.error('Google Sign In Error:', error);
        
        if (error.code === 'auth/popup-closed-by-user') {
            // User closed popup, do nothing
            return;
        }
        
        alert('Google Sign In failed: ' + (error.message || 'Unknown error'));
    }
}

/**
 * Facebook Login
 */
function facebookLogin() {
    if (typeof FB === 'undefined') {
        alert('Facebook SDK not loaded');
        return;
    }

    FB.login(function(response) {
        if (response.authResponse) {
            FB.api('/me?fields=id,name,email', function(profile) {
                const nameParts = (profile.name || '').split(' ');
                
                $.ajax({
                    type: 'POST',
                    url: '/user_social_login_web',
                    data: {
                        social_unique_id: profile.id,
                        email: profile.email || '',
                        first_name: nameParts[0] || '',
                        last_name: nameParts.slice(1).join(' ') || '',
                        device_type: 'web',
                        login_by: 'facebook',
                        type: 1
                    },
                    dataType: 'json',
                    success: function(res) {
                        if (res.success) {
                            // Restore ride data if exists
                            const rideData = localStorage.getItem('pendingRideData');
                            if (rideData) {
                                localStorage.removeItem('pendingRideData');
                                window.location.href = '/fare-estimate';
                            } else {
                                window.location.href = res.url || '/create_trip';
                            }
                        } else {
                            alert(res.error_message || 'Login failed');
                        }
                    },
                    error: function() {
                        alert('Connection error. Please try again.');
                    }
                });
            });
        }
    }, {scope: 'public_profile,email'});
}

/**
 * Apple Sign In
 */
async function appleSignIn() {
    try {
        if (typeof AppleID === 'undefined') {
            throw new Error('Apple Sign In not available');
        }

        const response = await AppleID.auth.signIn();
        
        // Apple returns: authorization.id_token, authorization.code, user (only first time)
        const idToken = response.authorization.id_token;
        const appleUser = response.user; // Only available on first sign in
        
        // Decode JWT to get user info
        const tokenParts = idToken.split('.');
        const payload = JSON.parse(atob(tokenParts[1]));
        
        const userData = {
            social_unique_id: payload.sub, // Apple user ID
            email: payload.email || appleUser?.email || '',
            first_name: appleUser?.name?.firstName || '',
            last_name: appleUser?.name?.lastName || '',
            login_by: 'apple',
            device_type: 'web',
            type: 1,
            id_token: idToken
        };

        // Send to backend
        const backendResponse = await fetch('/user_social_login_web', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });

        const data = await backendResponse.json();
        
        if (data.success) {
            // Restore ride data if exists
            const rideData = localStorage.getItem('pendingRideData');
            if (rideData) {
                localStorage.removeItem('pendingRideData');
                window.location.href = '/fare-estimate';
            } else {
                window.location.href = data.url || '/create_trip';
            }
        } else {
            alert(data.error_message || 'Login failed. Please try again.');
        }
        
    } catch (error) {
        console.error('Apple Sign In Error:', error);
        
        if (error.error === 'popup_closed_by_user') {
            // User closed popup, do nothing
            return;
        }
        
        alert('Apple Sign In failed: ' + (error.message || 'Unknown error'));
    }
}

// Export functions
window.googleSignIn = googleSignIn;
window.facebookLogin = facebookLogin;
window.appleSignIn = appleSignIn;
