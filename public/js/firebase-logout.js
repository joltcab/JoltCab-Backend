// Firebase Logout Handler
// Este script maneja el logout de Google en el admin panel

(function() {
    'use strict';
    
    // Verificar si existe el botón de logout
    const logoutButton = document.getElementById('logout-btn') || 
                        document.querySelector('[href="/sign_out"]') ||
                        document.querySelector('a[href*="sign_out"]');
    
    if (logoutButton) {
        // Interceptar el click del botón de logout
        logoutButton.addEventListener('click', function(e) {
            e.preventDefault();
            handleLogout();
        });
    }
    
    async function handleLogout() {
        try {
            console.log('🔓 Logging out...');
            
            // 1. Llamar al endpoint de logout del backend
            const response = await fetch('/admin/auth/logout', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            
            const data = await response.json();
            
            if (data.success) {
                console.log('✓ Backend session destroyed');
            }
            
            // 2. Limpiar localStorage
            localStorage.removeItem('firebaseToken');
            localStorage.removeItem('adminUser');
            console.log('✓ LocalStorage cleared');
            
            // 3. Sign out de Firebase si está disponible
            if (typeof firebase !== 'undefined' && firebase.auth) {
                try {
                    await firebase.auth().signOut();
                    console.log('✓ Firebase session cleared');
                } catch (firebaseError) {
                    console.log('ℹ️ Firebase not initialized or already signed out');
                }
            }
            
            // 4. Redirigir al login
            console.log('✓ Logout complete, redirecting...');
            window.location.href = '/admin';
            
        } catch (error) {
            console.error('❌ Logout error:', error);
            // Redirigir al login de todas formas
            window.location.href = '/admin';
        }
    }
    
    // Función global para logout programático
    window.adminLogout = handleLogout;
    
    console.log('✓ Firebase logout handler initialized');
})();
