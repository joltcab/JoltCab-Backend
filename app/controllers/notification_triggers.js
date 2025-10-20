/**
 * Notification triggers for system events
 * Import this file in controllers where needed
 */

const adminNotifications = require('./admin_notifications');

/**
 * Notify when a new user registers
 */
exports.notifyNewUser = async function(user) {
    try {
        await adminNotifications.createNotification({
            type: 'new_user',
            title: 'New User Registered',
            message: `${user.first_name} ${user.last_name} has registered on the platform`,
            user_id: user._id
        });
        console.log(`✓ Notification sent: New user ${user.first_name} ${user.last_name}`);
    } catch (error) {
        console.error('Error sending new user notification:', error);
    }
};

/**
 * Notify when a new provider/driver registers
 */
exports.notifyNewProvider = async function(provider) {
    try {
        await adminNotifications.createNotification({
            type: 'new_provider',
            title: 'New Driver Registered',
            message: `${provider.first_name} ${provider.last_name} has registered as a driver`,
            provider_id: provider._id
        });
        console.log(`✓ Notification sent: New provider ${provider.first_name} ${provider.last_name}`);
    } catch (error) {
        console.error('Error sending new provider notification:', error);
    }
};

/**
 * Notify when a new trip is created
 */
exports.notifyNewTrip = async function(trip, user) {
    try {
        await adminNotifications.createNotification({
            type: 'new_trip',
            title: 'New Trip Requested',
            message: `${user.first_name} ${user.last_name} has requested a trip`,
            trip_id: trip._id,
            user_id: user._id
        });
        console.log(`✓ Notification sent: New trip from ${user.first_name}`);
    } catch (error) {
        console.error('Error sending new trip notification:', error);
    }
};

/**
 * Notify when a provider is approved
 */
exports.notifyProviderApproved = async function(provider) {
    try {
        await adminNotifications.createNotification({
            type: 'provider_approved',
            title: 'Driver Approved',
            message: `${provider.first_name} ${provider.last_name} has been approved as a driver`,
            provider_id: provider._id
        });
        console.log(`✓ Notification sent: Provider approved ${provider.first_name}`);
    } catch (error) {
        console.error('Error sending provider approved notification:', error);
    }
};

/**
 * Notify when a provider is rejected
 */
exports.notifyProviderRejected = async function(provider) {
    try {
        await adminNotifications.createNotification({
            type: 'provider_rejected',
            title: 'Driver Rejected',
            message: `${provider.first_name} ${provider.last_name} has been rejected`,
            provider_id: provider._id
        });
        console.log(`✓ Notification sent: Provider rejected ${provider.first_name}`);
    } catch (error) {
        console.error('Error sending provider rejected notification:', error);
    }
};

/**
 * Notify when a trip is cancelled
 */
exports.notifyTripCancelled = async function(trip, cancelledBy, reason) {
    try {
        await adminNotifications.createNotification({
            type: 'trip_cancelled',
            title: 'Trip Cancelled',
            message: `Trip cancelled by ${cancelledBy}. Reason: ${reason || 'Not specified'}`,
            trip_id: trip._id,
            user_id: trip.user_id,
            provider_id: trip.provider_id
        });
        console.log(`✓ Notification sent: Trip cancelled`);
    } catch (error) {
        console.error('Error sending trip cancelled notification:', error);
    }
};

/**
 * Notify when a payment is received
 */
exports.notifyPaymentReceived = async function(payment, user) {
    try {
        await adminNotifications.createNotification({
            type: 'payment_received',
            title: 'Payment Received',
            message: `Payment of $${payment.amount} received from ${user.first_name} ${user.last_name}`,
            user_id: user._id,
            trip_id: payment.trip_id
        });
        console.log(`✓ Notification sent: Payment received $${payment.amount}`);
    } catch (error) {
        console.error('Error sending payment received notification:', error);
    }
};

/**
 * Notify when a document is uploaded
 */
exports.notifyDocumentUploaded = async function(document, provider) {
    try {
        await adminNotifications.createNotification({
            type: 'document_uploaded',
            title: 'Document Uploaded',
            message: `${provider.first_name} ${provider.last_name} has uploaded a document for review`,
            provider_id: provider._id
        });
        console.log(`✓ Notification sent: Document uploaded by ${provider.first_name}`);
    } catch (error) {
        console.error('Error sending document uploaded notification:', error);
    }
};

/**
 * Notify when a problem is reported
 */
exports.notifyProblemReported = async function(problem, reportedBy, reporterType) {
    try {
        await adminNotifications.createNotification({
            type: 'problem_reported',
            title: 'Problem Reported',
            message: `${reportedBy.first_name} ${reportedBy.last_name} (${reporterType}) has reported a problem`,
            user_id: reporterType === 'user' ? reportedBy._id : null,
            provider_id: reporterType === 'provider' ? reportedBy._id : null
        });
        console.log(`✓ Notification sent: Problem reported by ${reportedBy.first_name}`);
    } catch (error) {
        console.error('Error sending problem reported notification:', error);
    }
};

/**
 * Notify when a trip is completed
 */
exports.notifyTripCompleted = async function(trip, user, provider) {
    try {
        await adminNotifications.createNotification({
            type: 'trip_completed',
            title: 'Trip Completed',
            message: `Trip completed. ${user.first_name} → ${provider.first_name}. Total: $${trip.total}`,
            trip_id: trip._id,
            user_id: user._id,
            provider_id: provider._id
        });
        console.log(`✓ Notification sent: Trip completed`);
    } catch (error) {
        console.error('Error sending trip completed notification:', error);
    }
};

/**
 * Notify when a provider disconnects unexpectedly during a trip
 */
exports.notifyProviderOffline = async function(provider, trip) {
    try {
        await adminNotifications.createNotification({
            type: 'provider_offline',
            title: 'Driver Offline',
            message: `${provider.first_name} ${provider.last_name} went offline during an active trip`,
            provider_id: provider._id,
            trip_id: trip ? trip._id : null
        });
        console.log(`✓ Notification sent: Provider offline ${provider.first_name}`);
    } catch (error) {
        console.error('Error sending provider offline notification:', error);
    }
};

/**
 * Notify when wallet balance is low
 */
exports.notifyLowWalletBalance = async function(user, balance) {
    try {
        await adminNotifications.createNotification({
            type: 'low_wallet_balance',
            title: 'Low Wallet Balance',
            message: `${user.first_name} ${user.last_name} has a low balance: $${balance}`,
            user_id: user._id
        });
        console.log(`✓ Notification sent: Low wallet balance for ${user.first_name}`);
    } catch (error) {
        console.error('Error sending low wallet balance notification:', error);
    }
};
