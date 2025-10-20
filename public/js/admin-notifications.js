/**
 * Sistema de Notificaciones en Tiempo Real para Admin Dashboard
 */

(function() {
    'use strict';
    
    let socket = null;
    let unreadCount = 0;
    
    // Inicializar Socket.IO
    function initSocket() {
        if (typeof io !== 'undefined') {
            socket = io();
            
            socket.on('admin_notification', function(data) {
                console.log('📬 Nueva notificación:', data);
                
                if (data.notification) {
                    showNotificationToast(data.notification);
                }
                
                if (data.unread_count !== undefined) {
                    updateNotificationBadge(data.unread_count);
                }
            });
            
            console.log('✓ Socket.IO notifications initialized');
        }
    }
    
    // Cargar contador inicial
    function loadUnreadCount() {
        fetch('/admin/notifications/count')
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    updateNotificationBadge(data.unread_count);
                }
            })
            .catch(error => console.error('Error loading count:', error));
    }
    
    // Actualizar badge
    function updateNotificationBadge(count) {
        unreadCount = count;
        
        const badge = document.getElementById('notification-badge');
        const countElement = document.getElementById('notification-count');
        
        if (badge) {
            if (count > 0) {
                badge.style.display = 'inline-block';
                if (countElement) {
                    countElement.textContent = count > 99 ? '99+' : count;
                }
            } else {
                badge.style.display = 'none';
            }
        }
        
        if (count > 0) {
            document.title = `(${count}) JoltCab Admin`;
        } else {
            document.title = 'JoltCab Admin';
        }
    }
    
    // Mostrar toast
    function showNotificationToast(notification) {
        let container = document.getElementById('notification-toast-container');
        
        if (!container) {
            container = document.createElement('div');
            container.id = 'notification-toast-container';
            container.style.cssText = 'position:fixed;top:70px;right:20px;z-index:9999;max-width:400px;';
            document.body.appendChild(container);
        }
        
        const toast = document.createElement('div');
        toast.style.cssText = 'background:white;border-left:4px solid #4CAF50;box-shadow:0 4px 12px rgba(0,0,0,0.15);border-radius:4px;padding:15px;margin-bottom:10px;cursor:pointer;';
        
        const icons = {
            'new_user': '👤',
            'new_provider': '🚗',
            'new_trip': '🗺️',
            'provider_approved': '✅',
            'provider_rejected': '❌',
            'trip_cancelled': '🚫',
            'payment_received': '💰',
            'document_uploaded': '📄',
            'problem_reported': '⚠️',
            'trip_completed': '✔️',
            'provider_offline': '📴',
            'low_wallet_balance': '💳'
        };
        
        const icon = icons[notification.type] || '📬';
        
        toast.innerHTML = `
            <div style="display:flex;align-items:start;">
                <div style="font-size:24px;margin-right:12px;">${icon}</div>
                <div style="flex:1;">
                    <div style="font-weight:bold;color:#333;margin-bottom:4px;">${notification.title}</div>
                    <div style="color:#666;font-size:14px;">${notification.message}</div>
                    <div style="color:#999;font-size:12px;margin-top:4px;">${formatTime(notification.created_at)}</div>
                </div>
            </div>
        `;
        
        toast.addEventListener('click', function() {
            markAsRead(notification._id);
            toast.remove();
            redirectByType(notification);
        });
        
        container.appendChild(toast);
        
        setTimeout(() => toast.remove(), 10000);
    }
    
    function formatTime(dateString) {
        const diff = Math.floor((new Date() - new Date(dateString)) / 1000);
        if (diff < 60) return 'Just now';
        if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
        if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
        return `${Math.floor(diff / 86400)} days ago`;
    }
    
    function markAsRead(id) {
        fetch(`/admin/notifications/${id}/read`, { method: 'POST' })
            .then(r => r.json())
            .then(data => {
                if (data.success) updateNotificationBadge(data.unread_count);
            });
    }
    
    function redirectByType(notification) {
        const routes = {
            'new_user': '/user_list',
            'new_provider': '/pending_for_approvel',
            'new_trip': '/request_list',
            'provider_approved': '/approved_providers',
            'provider_rejected': '/provider_list',
            'trip_cancelled': '/request_list',
            'payment_received': '/transaction_history',
            'document_uploaded': '/pending_for_approvel',
            'problem_reported': '/request_list',
            'trip_completed': '/request_list',
            'provider_offline': '/online_providers',
            'low_wallet_balance': '/user_list'
        };
        window.location.href = routes[notification.type] || '/dashboard';
    }
    
    // Inicializar cuando el DOM esté listo
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function() {
            initSocket();
            loadUnreadCount();
        });
    } else {
        initSocket();
        loadUnreadCount();
    }
    
    // Exponer funciones globales
    window.adminNotifications = {
        markAsRead: markAsRead,
        loadUnreadCount: loadUnreadCount
    };
})();
